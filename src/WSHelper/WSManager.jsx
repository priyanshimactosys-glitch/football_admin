import ReactGA from 'react-ga';
import cookie from 'react-cookies';
import * as WSC from "./WSConstants";
import ls from 'local-storage';
import { Utilities, _isUndefined, _mergeWith, _isNull, _isEmpty, _filter, sendMessageToApp } from "../Utilities/Utilities";
import { setValue } from '../helper/Constants';
import firebase from "firebase";
import store from '../ReduxLib/store';
import { Actions } from '../ReduxLib/reducers';
import CryptoJS from 'crypto-js';
import { getAccessToken, post, get, restS3Api,  setSessionToken } from './api';
import { getToken, getRefreshToken, setToken, setRefreshToken, removeToken, removeRefreshToken } from '../Utilities/auth';
require('es6-promise').polyfill();
require('isomorphic-fetch');
var md5 = require('md5');
let socketInstance = null;

const {
    REACT_APP_PUBLIC_KEY,
    REACT_APP_SECRET_SALT,
    REACT_APP_SECRET_IV
} = process.env
const setApiCache = (url, param, responseJson) => {
    if (process.env.NODE_ENV === 'development' && ls.get('iscapi')) {
        sessionStorage.setItem((url + '?' + btoa(JSON.stringify(param))), JSON.stringify(responseJson));
    }
}
const getApiCache = (url, param) => {
    const cachedResponse = sessionStorage.getItem((url + '?' + btoa(JSON.stringify(param))));
    if (cachedResponse && process.env.NODE_ENV === 'development' && ls.get('iscapi')) {
        return new Promise((resolve) => {
            resolve(JSON.parse(cachedResponse))
        })
    }
    return false
}
export default class WSManager {
    constructor() {
        this.getToken = this.getToken.bind(this)
    }
    static manageSecurityData = (param = {}, api_url = null) => {
        if (process.env.REACT_APP_KEY_F1 == undefined || process.env.REACT_APP_KEY_F1 == '' || process.env.REACT_APP_KEY_F2 == undefined || process.env.REACT_APP_KEY_F2 == '' || process.env.REACT_APP_PUBLIC_KEY == undefined || process.env.REACT_APP_PUBLIC_KEY == '') {
            return true
        }
        let keyFormat = process.env.REACT_APP_KEY_F1 + process.env.REACT_APP_KEY_F2;
        let strParamsL = (WSManager.isNotEnc(api_url) ? JSON.stringify(param) : JSON.stringify({ "data": WSManager.dataEncrypt(JSON.stringify(param)) })).length
        var hostName = window.location.host;
        let UtcDate = new Date().toUTCString()
        let timeStamp = new Date(UtcDate).getTime() / 1000
        let dataObj = {
            KEY: process.env.REACT_APP_PUBLIC_KEY,
            TIMESTAMP: timeStamp,
            REFID: Utilities.getRandomRefrenceId(),
            CONTENT: strParamsL,
            LANGUAGE: this.getAppLang(),
            ORIGIN: window.location.protocol + '//' + hostName,
            UTCDATE: UtcDate,
        }
        let token = '';
        let spliKeys = keyFormat.split("_");
        spliKeys.map((item, idx) => {
            token = token + (idx == 0 ? '' : '_') + dataObj[item]
        });
        let md5Token = md5(token)
        let subC = strParamsL % 2 == 1 ? 13 : 14
        var firstPart = md5Token.substring(0, subC);
        var secondPart = md5Token.substring(subC, md5Token.length);
        var UserToken = ''; var cookies = '';
        if (strParamsL % 2 == 1) {
            UserToken = firstPart
            cookies = secondPart
        }
        else {
            UserToken = secondPart
            cookies = firstPart
        }
        let headerObject = {
            UserToken: UserToken,
            Date: dataObj.UTCDATE,
            GA_TOKEN: cookies,
            UserRefID: dataObj.REFID
        }
        return headerObject;
    }
    static isNotEnc = (url) => {
        const whitelisted = ['get_app_master_list', 'user/', 'fantasy/']
        let isWhite = _filter(whitelisted, o => url.includes(o))
        let allow_enc = Utilities.getMasterData() && Utilities.getMasterData().d_enc || 0;
        return allow_enc != 1 || isWhite.length <= 0
    }
    
    static async Rest(url, param = {}, cacheResponse = false) {
        return await post(url, param)
    }

    static async RestGet(url, param) {
        return await get(url, param);
    }
    
    static RestS3ApiCall = async (s3_api_data_url, api_url, param) => {
        return await restS3Api(s3_api_data_url, api_url, param);
    }

    static loggedIn(key = null) {
        return getToken(key) != null || getRefreshToken(key) != null;
    }
    static clearLineup() {
        ls.remove('home_player_count');
        ls.remove('away_player_count');
        ls.remove('Lineup_data')
    }
    static clearAuthSession = (key = null) => {
        removeToken(key);
        removeRefreshToken(key);
        localStorage.removeItem('id_temp_token');
        localStorage.removeItem('id_temp_token_refresh');
        localStorage.removeItem('id_temp_token_days');
        localStorage.removeItem('id_temp_token_days_refresh');
    }
    static logout() {
        let singularData = {};
        if (process.env.REACT_APP_SINGULAR_ENABLE == 1) {
            for (var key in localStorage) {
                if (key.includes("singular") || key.includes(process.env.REACT_APP_SINGULAR_API)) {
                    singularData[key] = localStorage[key];
                }
            }
        }
        let def_lang = this.getAppLang()
        if (window.ReactNativeWebView) {
            let data = {
                action: 'back',
                locale: def_lang,
                targetFunc: 'handleLogoutReceived'
            }
            window.ReactNativeWebView.postMessage(JSON.stringify(data));
        }
        let admin_id_token = localStorage.getItem('admin_id_token');
        let ALLOW_COIN_MODULE = localStorage.getItem('ALLOW_COIN_MODULE');
        let LF_PRIVATE_CONTEST = localStorage.getItem('LF_PRIVATE_CONTEST');
        let module_access = localStorage.getItem('module_access');
        let role = localStorage.getItem('role');
        let defSports = ls.get('selectedSports');
        let defPFSports = ls.get('PFSSport');
        let gameType = WSManager.getPickedGameType();
        let xpModal = ls.get('xpModal');
        let guruFiledViewCheck = ls.get('guruFiledViewCheck');
        let guruRosterCheck = ls.get('guruRosterCheck');
        let profileData = ls.get('profile')
        WSManager.clearAuthSession()

        sessionStorage.clear();
        localStorage.clear();
        this.removeCookie('_id');
        this.removeCookie('_nm');
        ls.clear();
        this.setAppLang(def_lang);
        ls.set('selectedSports', defSports);
        ls.set('PFSSport', defPFSports);
        ls.set('xpModal', xpModal);
        ls.set('guruFiledViewCheck', guruFiledViewCheck);
        ls.set('guruRosterCheck', guruRosterCheck);
        ls.set('user_id', profileData && profileData.user_unique_id);
        if (admin_id_token) {
            localStorage.setItem('admin_id_token', admin_id_token);
        }
        if (ALLOW_COIN_MODULE) {
            localStorage.setItem('ALLOW_COIN_MODULE', ALLOW_COIN_MODULE);
        }
        if (LF_PRIVATE_CONTEST) {
            localStorage.setItem('LF_PRIVATE_CONTEST', LF_PRIVATE_CONTEST);
        }
        if (module_access) {
            localStorage.setItem('module_access', module_access);
        }
        if (role) {
            localStorage.setItem('role', role);
        }
        setValue.setAppSelectedSport(defSports);
        if (gameType) {
            WSManager.setPickedGameType(gameType);
        }
        if (process.env.REACT_APP_SINGULAR_ENABLE == 1) {
            for (var key in singularData) {
                if (key.includes("singular") || key.includes(process.env.REACT_APP_SINGULAR_API)) {
                    localStorage.setItem(key, singularData[key]);
                }
            }
        }
        setTimeout(() => {
            //alert(Cookies.get("accessToken"))
            if (navigator.userAgent.match(/(Mobile)/) || navigator.userAgent.match(/(mobile)/) || window.ReactNativeWebView) {
                window.location.assign('/signup');
            }
             else if (gameType == 'allow_sl') {
                WSManager.setPickedGameType(null);
                window.location.assign('/sports-hub');
            }
            else {
                window.location.assign('/');
            }
        }, 300);
    }
    static setIsMobileApp(isMobileApp) {
        localStorage.setItem('isMobileApp', isMobileApp)
    }
    static getIsMobileApp() {
        const isMobileApp = localStorage.getItem('isMobileApp')
        return isMobileApp ? JSON.parse(localStorage.isMobileApp) : false
    }
    static setIsIOSApp(isIOSApp) {
        setValue.setAllowRedeem(isIOSApp ? false : true)
        localStorage.setItem('isIOSApp', isIOSApp)
    }
    static getIsIOSApp() {
        const isIOSApp = localStorage.getItem('isIOSApp')
        return isIOSApp ? JSON.parse(localStorage.isIOSApp) : false
    }
    static setProfile(profile) {
        try {
            if (window.ReactNativeWebView) {
                const gprofile = this.getProfile();
                const tmpProfile = _mergeWith({}, gprofile, profile, (o, s) => _isNull(s) ? o : s)
                localStorage.setItem('referral_code', tmpProfile.referral_code)
                localStorage.setItem('profile', JSON.stringify(tmpProfile))
            } else {
                localStorage.setItem('referral_code', profile.referral_code)
                localStorage.setItem('profile', JSON.stringify(profile))
            }
        }
        catch (error) {
            localStorage.setItem('referral_code', profile.referral_code)
        }
    }
    static getProfile() {
        const profile = localStorage.getItem('profile')
        return profile ? JSON.parse(localStorage.profile) : {}
    }
    static updateProfile(aadharData) {
        let updatedProfile = localStorage.getItem('profile')
        updatedProfile = JSON.parse(updatedProfile)
        updatedProfile['aadhar_status'] = aadharData.aadhar_status
        updatedProfile['aadhar_detail']['aadhar_id'] = aadharData.aadhar_id
        return localStorage.setItem('profile', JSON.stringify(updatedProfile))
    }
    static getUserReferralCode() {
        return localStorage.getItem('referral_code')
    }
    static setToken(idToken) {
        setSessionToken(idToken)
    }
    static getToken = () => {
        return getAccessToken()
    }
    static setTempToken(idToken) {
        setSessionToken(idToken, 'id_temp_token')
    }
    static getTempToken() {
        return getAccessToken('id_temp_token')
    }

    static renameSessionCookies = (newToken) => {
        const id_temp_token = newToken ? newToken.token : localStorage.getItem('id_temp_token');
        const id_temp_token_days = newToken ? newToken.expires_at : localStorage.getItem('id_temp_token_days');

        const id_temp_token_refresh = localStorage.getItem('id_temp_token_refresh');
        const id_temp_token_days_refresh = localStorage.getItem('id_temp_token_days_refresh');

        setToken(id_temp_token, id_temp_token_days);
        setRefreshToken(id_temp_token_refresh, id_temp_token_days_refresh);
        
        localStorage.removeItem('id_temp_token');
        localStorage.removeItem('id_temp_token_refresh');
        localStorage.removeItem('id_temp_token_days');
        localStorage.removeItem('id_temp_token_days_refresh');
        
        setTimeout(() => {
            sendMessageToApp({
                action: 'back',
                targetFunc: 'handleLoginReceived',
                type: false
            })
        }, 300);
    };
      
    static setBalance(userBalance) {
        localStorage.setItem('userBalance', JSON.stringify(userBalance))
    }
    static getBalance() {
        const userBalance = localStorage.getItem('userBalance')
        return userBalance ? JSON.parse(localStorage.userBalance) : {}
    }
    static setAllowedBonusPercantage(allowed_bonus_percantage) {
        localStorage.setItem('allowed_bonus_percantage', allowed_bonus_percantage)
    }
    static getAllowedBonusPercantage() {
        return localStorage.getItem('allowed_bonus_percantage')
    }
    static setContestFromAddFundsAndJoin(contestData) {
        localStorage.setItem('contestData', JSON.stringify(contestData))
    }
    static getContestFromAddFundsAndJoin() {
        const contestData = localStorage.getItem('contestData')
        return contestData ? JSON.parse(localStorage.contestData) : {}
    }
    static setContestFromAddCoinAndJoin(contestCoinData) {
        localStorage.setItem('contestCoinData', JSON.stringify(contestCoinData))
    }
    static getContestFromAddCoinAndJoin() {
        const contestCoinData = localStorage.getItem('contestCoinData')
        return contestCoinData ? JSON.parse(localStorage.contestCoinData) : {}
    }
    static setFromFundsOnly(isAddFundsClicked) {
        localStorage.setItem('isAddFundsClicked', isAddFundsClicked)
    }
    static getFromFundsOnly() {
        return localStorage.getItem('isAddFundsClicked') != null && !_isUndefined(localStorage.getItem('isAddFundsClicked')) ? localStorage.getItem('isAddFundsClicked') : false
    }
    static setPaymentCalledFrom(PaymentCalledFrom) {
        localStorage.setItem('PaymentCalledFrom', PaymentCalledFrom);
    }
    static getPaymentCalledFrom() {
        return localStorage.getItem('PaymentCalledFrom')
    }
    static setIsFromPayment(status) {
        localStorage.setItem('status', status);
    }
    static getIsFromPayment() {
        return localStorage.getItem('status')
    }
    static setFromConfirmPopupAddFunds(flag) {
        localStorage.setItem('from_confirm_popup_add_funds', flag);
    }
    static getFromConfirmPopupAddFunds() {
        return localStorage.getItem('from_confirm_popup_add_funds')
    }
    static setReferralCode(referralCode) {
        if(Utilities.getMasterData().allow_referral == 1){
        return localStorage.setItem('referralCode', referralCode);
        }
    }
    static getReferralCode() {
        return localStorage.getItem('referralCode')
    }
    static setAffiliatCode(affCode) {
        localStorage.setItem('affcd', affCode);
    }
    static getAffiliatCode() {
        return localStorage.getItem('affcd')
    }
    static setStockSetting(stockset) {
        localStorage.setItem('stockset', JSON.stringify(stockset));
    }
    static getStockSetting() {
        let stockset = localStorage.getItem('stockset')
        return JSON.parse(stockset)
    }
    static setAflcCode(cp) {
        var text = "";
        var possible = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
        for (var i = 0; i < 8; i++) {
            text += possible.charAt(Math.floor(Math.random() * possible.length));
        }
        this.getAflcCode().then(res => {
            if (res == null || (res && res.campaign_code != cp)) {
                localStorage.removeItem('is_cpvisit');
                localStorage.setItem('cp', JSON.stringify({
                    campaign_code: cp,
                    visit_code: text
                }));
            }
        }).catch(err => {
        })
    }
    static getAflcCode(is_direct = false) {
        const cp = localStorage.getItem('cp')
        if (is_direct) {
            if (!cp) {
                return (null)
            }
            const _cp = JSON.parse(cp)
            return _cp
        } else {
            return new Promise((resolve) => {
                if (!cp) {
                    resolve(null)
                }
                const _cp = JSON.parse(cp)
                resolve(_cp)
            })
        }
    }
    static googleTrack(profileId, action) {
        let rcuid = localStorage.getItem('rcuid');
        ReactGA.initialize(WSC.GA_PROFILE_ID);
        ReactGA.event({
            category: rcuid ? rcuid : 'nocampaign',
            action: action
        });
    }
    static googleTrackDaily(profileId, action) {
        var userAnalytic = cookie.load('userAnalytic');
        if (!userAnalytic) {
            let rcuid = localStorage.getItem('rcuid');
            ReactGA.initialize(WSC.GA_PROFILE_ID);
            ReactGA.event({
                category: rcuid ? rcuid : 'nocampaign',
                action: action
            });
            var today = new Date();
            var userAnalytic = today.getFullYear() + '-' + (today.getMonth() + 1) + '-' + today.getDate();
            var date = new Date();
            var midnight = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 29, 29, 59);
            cookie.save('userAnalytic', userAnalytic, { path: '/', expires: midnight })
        }
    }
    static setAppLang(lang) {
        localStorage.setItem('i18nextLng', lang);
        this.setCookie('i18nextLng', lang)
    }
    static getAppLang() {
        let lsLang = localStorage.getItem('i18nextLng');
        let lang = lsLang ? lsLang.split('-') : ['en'];
        if (lang.length > 1) {
            this.setAppLang(lang[0])
        }
        return lang[0];
    }
    static setS3LastTime(data) {
        let strObj = JSON.stringify(data);
        localStorage.setItem('S3LTAC', btoa(strObj));
    }
    static getS3LastTime() {
        let obj = localStorage.getItem('S3LTAC');
        return obj ? JSON.parse(atob(obj)) : {};
    }
    static setBannerData(data) {
        let strObj = JSON.stringify(data);
        localStorage.setItem('abdata', btoa(strObj));
    }
    static getBannerData() {
        let obj = localStorage.getItem('abdata');
        return obj && obj != '[object Object]' ? JSON.parse(atob(obj)) : {};
    }
    static setShareContestJoin(data) {
        let strObj = JSON.stringify(data);
        localStorage.setItem('SCJF', btoa(strObj));
    }
    static getShareContestJoin() {
        let obj = localStorage.getItem('SCJF');
        return obj ? JSON.parse(atob(obj)) : null;
    }
    static setDailyData(data) {
        let todayString = new Date().toDateString();
        data['day_string'] = todayString;
        let strObj = JSON.stringify(data);
        localStorage.setItem('DSBD', btoa(strObj));
    }
    static getDailyData() {
        let obj = localStorage.getItem('DSBD');
        return obj ? JSON.parse(atob(obj)) : {};
    }
    static setWheelData(data) {
        let strObj = JSON.stringify(data);
        localStorage.setItem('S2WW', btoa(strObj));
    }
    static getWheelData() {
        let obj = localStorage.getItem('S2WW');
        return obj ? JSON.parse(atob(obj)) : {};
    }
    static setPickedGameType(value) {
        ls.remove('SHActive')
        setValue.setSelectedGameType(value);
        store.dispatch(Actions.gameTypeHandler(value));
        let strObj = JSON.stringify(value);
        localStorage.setItem('SHGT', btoa(strObj));
    }
    static getPickedGameType() {
        let obj = localStorage.getItem('SHGT');
        store.dispatch(Actions.gameTypeHandler(obj ? JSON.parse(atob(obj)) : ""));
        return obj ? JSON.parse(atob(obj)) : null;
    }
    static setPickedGameTypeID(value) {
        localStorage.setItem('SHGTID', value);
    }
    static getPickedGameTypeID() {
        let obj = localStorage.getItem('SHGTID');
        return obj || null;
    }
    static removeLSItem(key) {
        localStorage.removeItem(key)
    }
    static setPredictionId(seasonId) {
        localStorage.setItem('seasonId', seasonId);
    }
    static getPredictionId() {
        return localStorage.getItem('seasonId')
    }
    static setDFSTourEnabel(flag) {
        localStorage.setItem('isDFSTourEnable', flag);
    }
    static getDFSTourEnabel() {
        return localStorage.getItem('isDFSTourEnable')
    }
    static updateFirebaseUsers(contest_unique_id, mDeviceIdArr) {
            if (!_isUndefined(this.groupMembersRef)) {
            this.groupMembersRef = firebase
                .database()
                .ref()
                .child("group_members")
                .child(contest_unique_id)
                .child(WSManager.getProfile().user_id);
            var newItem = {
                userName: WSManager.getProfile().user_name,
                userId: WSManager.getProfile().user_id,
                userImage: WSManager.getProfile().image !== '' ? Utilities.getThumbURL(WSManager.getProfile().image) : '',
                date: new Date().toDateString(),
                deviceList: mDeviceIdArr != null ? mDeviceIdArr : [],
                deviceType: window.ReactNativeWebView ? WSC.deviceTypeAndroid : WSC.deviceType,
                muteNotification: "0",
            };
            this.groupMembersRef.set(newItem);
        }
    }
    static setCookie = (cname, cvalue, exdays) => {
        var d = new Date();
        d.setTime(d.getTime() + (exdays * 24 * 60 * 60 * 1000));
        var expires = "expires=" + d.toUTCString();
        document.cookie = cname + "=" + cvalue + ";" + expires + ";path=/";
    }
    static getCookie = (cname) => {
        var name = cname + "=";
        var decodedCookie = decodeURIComponent(document.cookie);
        var ca = decodedCookie.split(';');
        for (var i = 0; i < ca.length; i++) {
            var c = ca[i];
            while (c.charAt(0) == ' ') {
                c = c.substring(1);
            }
            if (c.indexOf(name) == 0) {
                return c.substring(name.length, c.length);
            }
        }
        return "";
    }
    static removeCookie = (cname) => {
        document.cookie = cname + '=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
    }
    static setActiveScratch(value) {
        let strObj = JSON.stringify(value);
        localStorage.setItem('actsc', btoa(strObj));
    }
    static getActiveScratch() {
        let obj = localStorage.getItem('actsc');
        return obj ? JSON.parse(atob(obj)) : {};
    }
    static setH2hMessage(value) {
        let strObj = JSON.stringify(value);
        localStorage.setItem('h2hM', btoa(strObj));
    }
    static getH2hMessage() {
        let obj = localStorage.getItem('h2hM');
        return obj ? JSON.parse(atob(obj)) : {};
    }
    static multipartPost(url, body = {}) {
        const auth = this.getToken();
        const token = (!!auth && auth) || null;
        const settings =
            token !== null
                ? {
                    method: "POST",
                    body: body,
                    headers: {
                        Sessionkey: token,
                        'Accept': 'application/json, text/plain, */*',
                        'role': 2
                    }
                }
                : {
                    method: "POST",
                    body: body,
                    headers: {
                        'Accept': 'application/json, text/plain, */*',
                    }
                };
        return fetch(url, settings)
            .then((response) => {
                return response.json()
            })
            .then(responseJson => {
                if (responseJson.response_code != WSC.successCode) {
                    var errorMsg = responseJson.message != '' ? responseJson.message : responseJson.global_error
                    if (errorMsg == '') {
                        for (var key in responseJson.error) {
                            errorMsg = responseJson.error[key];
                        }
                    }
                    if (responseJson.response_code == WSC.sessionExpireCode) {
                    } else {
                        Utilities.showToast(errorMsg, "error", 5000);
                    }
                }
                return responseJson;
            })
    }
    static getLS = (key) => {
        const _key = localStorage.getItem(key);
        if (!_key) {
            return null;
        }
        return JSON.parse(_key);
    }
    static bin2hex = (s) => {
        var i, l, o = "", n;
        s += "";
        for (i = 0, l = s.length; i < l; i++) {
            n = s.charCodeAt(i).toString(16)
            o += n.length < 2 ? "0" + n : n;
        }
        return o;
    }
    static dataEncrypt = (string) => {
        if (!REACT_APP_PUBLIC_KEY) return ''
        let salt = CryptoJS.enc.Utf8.parse(REACT_APP_SECRET_SALT);
        let iv = CryptoJS.enc.Utf8.parse(REACT_APP_SECRET_IV);
        let key = CryptoJS.PBKDF2(REACT_APP_PUBLIC_KEY, salt, {
            hasher: CryptoJS.algo.SHA512,
            keySize: 64 / 8,
            iterations: 999
        });
        let encrypted = CryptoJS.AES.encrypt(string, key, { iv: iv });
        encrypted = CryptoJS.enc.Base64.stringify(encrypted.ciphertext);
        return encrypted;
    }
    static dataDecrypt = (string) => {
        if (!REACT_APP_PUBLIC_KEY) return ''
        let salt = CryptoJS.enc.Hex.parse(WSManager.bin2hex(REACT_APP_SECRET_SALT));
        let iv = CryptoJS.enc.Hex.parse(WSManager.bin2hex(REACT_APP_SECRET_IV));
        let key = CryptoJS.PBKDF2(REACT_APP_PUBLIC_KEY, salt, {
            hasher: CryptoJS.algo.SHA512,
            keySize: 64 / 8,
            iterations: 999
        });
        let decrypted = CryptoJS.AES.decrypt(string, key, { iv: iv });
        return JSON.parse(decrypted.toString(CryptoJS.enc.Utf8));
    }
    static refreshToken = (headers, url) => {
        let ref_token = headers.get('Ref-Token')
        if (ref_token != '' && ref_token != null) {
            WSManager.setToken(ref_token);
        }
    }

    static getDays = (timestamp) => {
        const now = Date.now() / 1000;
        const daysFromNow = (timestamp - now) / (24 * 60 * 60);
        return daysFromNow;
    }



    static setSocket = (socket) => {
        socketInstance = socket;
    }

    static getSocket = () => {
        return socketInstance;
    }

    static formatNumber = (value) => {
        return value % 1 === 0 ? value.toString() : value.toFixed(2);
    }
}
