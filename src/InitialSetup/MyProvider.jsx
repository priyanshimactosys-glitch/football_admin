import React, { Suspense, lazy } from 'react';
import Cookies from 'universal-cookie';
import moment from 'moment';
import {
    getMasterData,
    loadLanguageResource,
    setAdsgraphyTrackingID,
    activateAccount,
    getBannedStats,
} from "../WSHelper/WSCallings";
import { withTranslation } from "react-i18next";
import { changeLanguageString } from "../helper/AppLabels";
import { _Map, _isNull, Utilities, sendMessageToApp, _isUndefined, _filter, insertCSSRule, SessionStorage, _isEmpty } from '../Utilities/Utilities';
import { LANGUAGE_OBJ, setValue, GameType, ALLOW_LANG, SELECTED_GAMET } from '../helper/Constants';
import { createBrowserHistory } from 'history';
import CustomLoader from '../helper/CustomLoader';
import Routing from './Routing';
import ls from 'local-storage';
import WSManager from '../WSHelper/WSManager';
import * as WSC from "../WSHelper/WSConstants";
import { SetFantasyList } from '../JsonFiles/Sports';
import withGeoFencing from '../WSHelper/GeoFencing';
import { store, withRedux } from 'ReduxLib';
import { polymarketInit } from 'PolyMarket/PolyUtils';
import { dbFetchHandler } from 'indexDB';
import WSClearCache from 'WSHelper/WSClearCache';
import { Actions } from 'ReduxLib/reducers';
export const MyContext = React.createContext()
const CustomToast = lazy(() => import('../Component/CustomComponent/Toast'));
const history = createBrowserHistory();
const location = history.location;
const queryString = require('query-string');
const parsed = queryString.parse(location.search);
const cookies = new Cookies();
var globalThis = null;
class MyProvider extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            AppDataPosting: false,
            geoLoca: false
        }
    }
    getLanguageCode() {
        let lsLang = WSManager.getAppLang();
        let lang = lsLang ? lsLang.split('-') : (this.props.i18n && this.props.i18n.language) ? this.props.i18n.language.split('-') : ['en'];
        return lang[0];
    }
    loadResources = async (masterData) => {
        var l_code = this.getLanguageCode();
        let isCodeExist = false;
        _Map(masterData.l_list, (item) => {
            if (item == l_code && !isCodeExist) {
                isCodeExist = true;
            }
        })
        var param = { lang_code: isCodeExist ? l_code : masterData.default_lang };
        this.props.i18n.changeLanguage(param.lang_code);
        var api_response_data = await loadLanguageResource(param)
        if (api_response_data) {
            _Map(Object.keys(api_response_data), (key) => {
                LANGUAGE_OBJ[key] = api_response_data[key];
            })
        }
        else {
            import("../assets/i18n/translations/" + param.lang_code + ".json").then(data => {
                _Map(Object.keys(data), (key) => {
                    LANGUAGE_OBJ[key] = data[key];
                })
                changeLanguageString();
            });
        }
    }
    checkAppISLoggedIn(flag) {
        if (window.ReactNativeWebView) {
            let data = {
                action: 'back',
                type: flag,
                targetFunc: 'handleLoginReceived'
            }
            sendMessageToApp(data);
        }
    }
    getHash = () => {
        if (window.ReactNativeWebView) {
            let data = {
                action: 'otpHash',
                targetFunc: 'getHash'
            }
            sendMessageToApp(data);
        }
    }
    loadLangLocally() {
        var l_code = this.getLanguageCode();
        import("../assets/i18n/translations/" + l_code + ".json").then(data => {
            _Map(Object.keys(data), (key) => {
                LANGUAGE_OBJ[key] = data[key];
            })
            changeLanguageString();
        });
    }
    checkForAdsgraphyTrackingID = () => {
        var trackData = cookies.get('_adsgtd');
        if (!trackData && !_isUndefined(parsed)) {
            var trackingValue = parsed.t1 || parsed.t2;
            trackingValue = trackingValue ? trackingValue : (parsed.t3 || parsed.t4);
            trackingValue = trackingValue ? trackingValue : parsed.t5;
            trackingValue = (trackingValue instanceof Array) ? trackingValue[0] : trackingValue;
            if (trackingValue) {
                let param = {
                    affiliate_reference_id: trackingValue
                }
                setAdsgraphyTrackingID(param).then((responseJson) => {
                    if (responseJson.response_code == WSC.successCode) {
                        let expiryDate = new Date(moment().add(7, 'days'));
                        trackData = {
                            affiliate_reference_id: trackingValue,
                            user_track_id: responseJson.data.user_track_id
                        }
                        cookies.set('_adsgtd', JSON.stringify(trackData), { expires: expiryDate });
                    }
                })
            }
        }
    }
    getSportNLangLocalList = async (apiDATA) => {
        let FList = [{
            ben: "বৈশিষ্ট্যযুক্ত",
            en: "FEATURED",
            es: "Presentada",
            fr: "Mis en exergue",
            guj: "ફીચર્ડ",
            hi: "फीचर्ड",
            id: "Unggulan",
            kn: "ವೈಶಿಷ್ಟ್ಯಗೊಳಿಸಲಾಗಿದೆ",
            pun: "ਫੀਚਰਡ",
            ru: "Избранное",
            sports_id: "0",
            sports_name: "FEATURED",
            tam: "இடம்பெற்றது",
            team_player_count: "",
            th: "แนะนำ",
            tl: "Itinatampok",
            zh: "精选",
            si: 'විශේෂාංගගත'
        }]
        
        FList = [...FList, ...apiDATA.fantasy_list]
        if (FList) {
            let data = {
                default_sport: parseInt(apiDATA.default_sport || '7'),
                url: {}
            };
            _Map(FList, (item) => {
                let spID = parseInt(item.sports_id || '0');
                let spName = ((item.en || item.sports_name) || '').toLowerCase();
                data[spName] = spID;
                data.url[spID] = spName;
                _Map(apiDATA.l_list, (lObj) => {
                    data.url[spID + (lObj || '')] = item[lObj];
                })
            })

            const woFeature = FList.filter(o => o.sports_id != 0);
            try {
                if(apiDATA.fantasy_list.length > 0) {
                    store.dispatch(Actions.setSportsList({ game_key: SELECTED_GAMET, list: {...data, list: woFeature} }));
                }
            } catch (error) { }
            SetFantasyList.FantasyList({...data, list: woFeature})
        }
       
        if (apiDATA.l_list) {
            let tmpAL = []
            _Map(ALLOW_LANG, (lObj) => {
                if (apiDATA.l_list.includes(lObj.value)) {
                    tmpAL.push(lObj);
                }
            })
            setValue.setLanguage(tmpAL);
        }
    }
    componentDidMount() {
        this.userAccountActivitaion();
    }
    userAccountActivitaion() {
        if (parsed && parsed.activation_key) {
            this.callUserAccountActivitaion(parsed.activation_key)
        }
    }
    getUserLatLongWeb = (data) => {
        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition((position) => {
                let data = {
                    'lat': position.coords.latitude,
                    'longi': position.coords.longitude,
                };
                this.setUserLatLongTrigerDuration(data)
            }, (error) => {
                ls.set('encodedLatLong', 0)
            }, {
                enableHighAccuracy: true,
                timeout: 20000,
                maximumAge: 1000
            });
        } else {
        }
    }
    callUserAccountActivitaion(activeKey) {
        let param = {
            "key": activeKey,
        }
        activateAccount(param).then((responseJson) => {
            if (responseJson.response_code == WSC.successCode) {
                Utilities.showToast(responseJson.message, 3000);
            } else {
                Utilities.showToast(responseJson.global_error, 3000);
            }
        })
    }
    getBannedStateList() {
        let bsList = ls.get('bslist');
        let bslistTime = ls.get('bslistTime');
        let minuts = bslistTime ? Utilities.minuteDiffValue(bslistTime) : 0;
        let hours = Math.floor(minuts / 60);
        if (bsList && hours < 2) {
            let Data = Utilities.getMasterData() || {};
            Data['banned_state'] = bsList;
            let banStates = Object.keys(Data.banned_state || {});
            setValue.setBanStateEnabled(banStates.length > 0 && Data.allow_tp != 1);
            Utilities.setMasterData(Data);
        } else {
            getBannedStats().then((responseJson) => {
                if (responseJson.response_code == WSC.successCode) {
                    let Data = Utilities.getMasterData();
                    Data['banned_state'] = responseJson.data;
                    let banStates = Object.keys(responseJson.data || {});
                    setValue.setBanStateEnabled(banStates.length > 0);
                    Utilities.setMasterData(Data);
                    ls.set('bslist', responseJson.data);
                    ls.set('bslistTime', { date: Date.now() });
                }
            })
        }
    }


    async getMasterDB(gameType) {
        const now = new Date().getTime();
        const API = {
            'GET_SPORTS_LIST': `${WSC.fantasyURL}fantasy/lobby/get_sports_list`
        }

        const { data } = gameType == GameType.DFS ? await WSManager.Rest(API.GET_SPORTS_LIST) : { data: [] }
        if (data.length > 0) {
            SessionStorage.set('DFSSportList', data)
            SessionStorage.set('DFSSportListTimestamp', now);
        }
        
        const masterConfigHandler = (response_data) => {
            const p_color = process.env.REACT_APP_PRIMARY_COLOR;
            const base_theme = {
                b_color: p_color,
                b_text: "#ffffff",
                font_family: "",
                p_color: p_color,
                p_text: "#ffffff",
                s_color: p_color,
                s_text: p_color
            }
            const api_response_data = {
                ...response_data,
                ...(WSManager.loggedIn() && parsed.tp_allow && parsed.tp_allow == 1 ? { allow_tp: '1' } : {}),
                fantasy_list: data || [],
                ...(_isEmpty(response_data.theming) ? {"theming": base_theme} : response_data.theming)
            }
            
            if (api_response_data) {
                if (WSManager.getAppLang() != null && !api_response_data.l_list.includes(WSManager.getAppLang())) {
                    WSManager.setAppLang(api_response_data.l_list[0]);
                    window.location.reload(true);
                }
                this.getSportNLangLocalList(api_response_data)
                if (api_response_data.leaderboard && api_response_data.leaderboard.length > 0) {
                    let dfsSelected = true
                    setValue.setDFSL(dfsSelected, api_response_data.allow_social);
                }
                if (process.env.REACT_APP_SERVE_LANG_LOCALLY != '1') {
                    this.loadResources(api_response_data).then(() => {
                        changeLanguageString();
                    });
                }
                const Data = { ...api_response_data, dfs_multi: 1 };
                let _SHD = Data.sports_hub
                if (process.env.REACT_APP_TEMP_DFS == '1') {
                }
                const SHD = _SHD ? _SHD : []
                const selectedGameKey = ls.get("SELECTED_GAMET_VALUE");
                const foundItem = SHD.find(item => item.game_key == selectedGameKey);
                const resultGameKey = foundItem ? foundItem.sports_hub_id : null;
                WSManager.setPickedGameTypeID(resultGameKey);
                setValue.setCountryCodeData(Data.login_data);
                setValue.setOnlyCoinFlow(Data.coin_only);
                if (SHD.length > 1) {
                    setValue.setSportsHubAllow(true);
                } else {
                    setValue.setSportsHubAllow(false)
                }
                if (Data.allow_tp == 1) {
                    setValue.changeFooterTabWhileTP(true);
                } else {
                    setValue.changeFooterTabWhileTP(false)
                }
                if (Data.otp_size) {
                    setValue.setOtpSize(Data.otp_size);
                }
                let banStates = Object.keys(Data.banned_state || {});
                setValue.setBanStateEnabled(banStates.length > 0);
                let appCacheVersion = WSManager.getLS('acv');
                if(!_isEmpty(Data.theming)) {
                    insertCSSRule(Data.theming)
                }
                if (appCacheVersion && appCacheVersion != Data.app_cache_version) {
                    WSManager.logout();
                } else {
                    ls.set('acv', Data.app_cache_version);
                    let apV = Data.app_version;
                    if (!apV || apV.length === 0) {
                        Data['app_version'] = '';
                        apV = ''
                    }
                    let downloadlinkData = apV && apV.android ? apV.android : {};
                    setValue.setAppDownloadLink(downloadlinkData.app_url)
                    let selectedSports = Utilities.getUrlSports();

                    polymarketInit(Data.sports_hub);

                    Utilities.setMasterData(Data);
                    if (!window.ReactNativeWebView && Data.bs_a && Data.bs_a == '1' && WSManager.loggedIn()) {
                        this.getUserLatLongWeb()
                    }
                    if ((SHD.length === 1 || SHD.length === 2) && !WSManager.getPickedGameType()) {
                        WSManager.setPickedGameType(SHD[0].game_key);
                        setValue.setGameTypesEnable(SHD[0].game_key);
                        WSManager.setPickedGameTypeID(SHD[0].sports_hub_id);
                    } else if (gameType) {
                        let isGameAllowed = false;
                        _Map(SHD, (item) => {
                            setValue.setGameTypesEnable(item.game_key);
                            if (item.game_key == gameType) {
                                isGameAllowed = true
                            }
                        })
                        if (!isGameAllowed) {
                            WSManager.removeLSItem('SHGT');
                        }
                    } else {
                        _Map(SHD, (item) => {
                            setValue.setGameTypesEnable(item.game_key);
                        })
                    }
                    if (selectedSports == "null") {
                        selectedSports = Data.default_sport;
                    }
                    this.setState({
                        AppDataPosting: true
                    }, () => {
                        changeLanguageString();
                    });
                    let webL = {
                        action: 'crash_version',
                        targetFunc: 'crash_version',
                        web_ver: api_response_data.web_ver,
                        primary_color: api_response_data.theming
                    }
                    sendMessageToApp(webL)
                    if (window.ReactNativeWebView && api_response_data.bs_a == 1) {
                        let dataLoc = { "bs_a": api_response_data.bs_a, "bs_fs": api_response_data.bs_fs, "bs_tm": api_response_data.bs_tm, "bs_sa": api_response_data.bs_sa }
                        let data = {
                            action: 'location',
                            targetFunc: 'recalllocation',
                            locationData: dataLoc
                        }
                        window.ReactNativeWebView.postMessage(JSON.stringify(data));
                    }
                    if (_isNull(selectedSports) || selectedSports == Data.default_sport) {
                        ls.set('selectedSports', Data.default_sport);
                        setValue.setAppSelectedSport(Data.default_sport);
                    } else {
                        setValue.setAppSelectedSport(selectedSports);
                    }
                    let app_download = {
                        action: 'app_download',
                        targetFunc: 'app_download',
                        type: 'android',
                        data: apV.android || {}
                    }
                    setTimeout(() => {
                        sendMessageToApp(app_download)
                    }, 5)
                    let app_version = {
                        action: 'app_version',
                        targetFunc: 'app_version',
                        type: 'android'
                    }
                    setTimeout(() => {
                        sendMessageToApp(app_version)
                    }, 5)
                    this.getHash();
                    this.handelNativeData();
                    if (WSManager.loggedIn()) {
                        this.getBannedStateList();
                        this.props.actions.setAuth(true)
                    }
                    if ((WSManager.loggedIn() || WSManager.getTempToken('id_temp_token')) && Data.bs_a == 1) {
                        this.props.navigatorCheck();
                    }
                    if (window.ReactNativeWebView && (WSManager.loggedIn())) {
                        let data = {
                            action: 'login',
                            targetFunc: 'login'
                        }
                        window.ReactNativeWebView.postMessage(JSON.stringify(data));
                    }
                }
            }
        }
        dbFetchHandler({ fetchHandler: getMasterData, callback: masterConfigHandler })
    }

    UNSAFE_componentWillMount() {
        this.checkForAdsgraphyTrackingID()
        this.checkAppISLoggedIn(false);
        let webL = {
            action: 'web_loaded',
            targetFunc: 'web_loaded',
        }
        sendMessageToApp(webL)
        this.loadLangLocally()
        let gameType = WSManager.getPickedGameType();
         setValue.setSelectedGameType(gameType || '');
        let whref = window.location.href;
        if (whref.includes('/dfs')) {
            WSManager.setPickedGameType(GameType.DFS);
            setValue.setGameTypesEnable(GameType.DFS);
            gameType = GameType.DFS;
        }
        if (whref.includes('#prediction')) {
            WSManager.setPickedGameType(GameType.Pred);
            setValue.setGameTypesEnable(GameType.Pred);
            gameType = GameType.Pred;
        }
        if (whref.includes('#multigame')) {
            WSManager.setPickedGameType(GameType.MultiGame);
            setValue.setGameTypesEnable(GameType.MultiGame);
            gameType = GameType.MultiGame;
        }
        if (window.ReactNativeWebView) {
            let webL = {
              action: 'web_loaded',
              targetFunc: 'web_loaded',
          }
          sendMessageToApp(webL)
          }
        if (whref.includes('#pickem-tournament')) {
            WSManager.setPickedGameType(GameType.PickemTournament);
            setValue.setGameTypesEnable(GameType.PickemTournament);
            gameType = GameType.PickemTournament;
        }
        if (whref.includes('#tournament')) {
            WSManager.setPickedGameType(GameType.Tournament);
            setValue.setGameTypesEnable(GameType.Tournament);
            gameType = GameType.Tournament;
        }
        if (whref.includes('#freeToPlay')) {
            WSManager.setPickedGameType(GameType.Free2Play);
            setValue.setGameTypesEnable(GameType.Free2Play);
            gameType = GameType.Free2Play;
        }
        if (whref.includes('#open-predictor')) {
            WSManager.setPickedGameType(GameType.OpenPred);
            setValue.setGameTypesEnable(GameType.OpenPred);
            gameType = GameType.OpenPred;
        }
        if (whref.includes('#open-predictor-leaderboard')) {
            WSManager.setPickedGameType(GameType.OpenPredLead);
            setValue.setGameTypesEnable(GameType.OpenPredLead);
            gameType = GameType.OpenPredLead;
        }
        if (whref.includes('#stock-fantasy')) {
            WSManager.setPickedGameType(GameType.StockFantasy);
            setValue.setGameTypesEnable(GameType.StockFantasy);
            gameType = GameType.StockFantasy;
        }
        if (whref.includes('#stock-fantasy-equity')) {
            WSManager.setPickedGameType(GameType.StockFantasyEquity);
            setValue.setGameTypesEnable(GameType.StockFantasyEquity);
            gameType = GameType.StockFantasyEquity;
        }
        if (whref.includes('#live-stock-fantasy')) {
            WSManager.setPickedGameType(GameType.LiveStockFantasy);
            setValue.setGameTypesEnable(GameType.LiveStockFantasy);
            gameType = GameType.LiveStockFantasy;
        }
        if (whref.includes('#pick-fantasy')) {
            WSManager.setPickedGameType(GameType.PickFantasy);
            setValue.setGameTypesEnable(GameType.PickFantasy);
            gameType = GameType.PickFantasy;
        }
        if (whref.includes('#props')) {
            WSManager.setPickedGameType(GameType.PropsFantasy);
            setValue.setGameTypesEnable(GameType.PropsFantasy);
            gameType = GameType.PropsFantasy;
        }
        if (whref.includes('#LiveFantasy')) {
            WSManager.setPickedGameType(GameType.LiveFantasy);
            setValue.setGameTypesEnable(GameType.LiveFantasy);
            gameType = GameType.LiveFantasy;
        }
        if (whref.includes('#casual')) {
            WSManager.setPickedGameType(GameType.CasualGames);
            setValue.setGameTypesEnable(GameType.CasualGames);
            gameType = GameType.CasualGames;
        }
        if (whref.includes('#opinion-trade')) {
            WSManager.setPickedGameType(GameType.OpinionTradeFantasy);
            setValue.setGameTypesEnable(GameType.OpinionTradeFantasy);
            gameType = GameType.OpinionTradeFantasy;
        }
        if (parsed.sgmty) {
            let urlGT = atob(parsed.sgmty)
            WSManager.setPickedGameType(urlGT);
            setValue.setGameTypesEnable(urlGT);
            gameType = urlGT;
        }
        this.getMasterDB(gameType)

    }
    handelNativeData() {
        window.ReactNativeWebView && window.addEventListener('message', (e) => {
            if (e.data == null) { return }
            if (e.data.action == 'upiApps') {
                ls.set('UPIAPPS', e.data.data);
            }
            if (e.data.action === 'app_version') {
                Utilities.setAndroidAppVersion('' + e.data.version)
            }
            if (e.data.locale) {
                WSManager.setAppLang(e.data.locale);
            }
            if (e.data.UserProfile) {
                WSManager.setProfile(e.data.UserProfile);
            }
            if (e.data.LoginSessionKey) {
                WSManager.setToken(e.data.LoginSessionKey);
            }
            if (e.data.action === 'web_loaded') {
                if (e.data.isMobileApp) {
                    WSManager.setIsMobileApp(e.data.isMobileApp);
                }
                if (e.data.isIOSApp) {
                    WSManager.setIsIOSApp(e.data.isIOSApp);
                }
            }
            if (e.data.action === 'latLong' && e.data.type === 'deviceLatLong') {
                this.setUserLatLongTrigerDuration(e.data)
            }
            if (e.data.action === 'otpHash') {
                if (ls.get('otp_hash') == null) {
                    ls.set('otp_hash', e.data.otp_hash)
                }
            }
            if (e.data.action === 'geo_location') {
                if (e.data.res == '1') {
                }
            }
        });
    }
    setUserLatLongTrigerDuration = (data) => {
        var currentTime = Math.round((new Date()).getTime() / 1000);
        let latlongtimeMain = ls.get('latlongtimeMain');
        if (latlongtimeMain == null) {
            let nextTrigerTime = Utilities.getMasterData().bs_tm ? Utilities.getMasterData().bs_tm : 0
            var mininmilsecond = parseInt(nextTrigerTime) * 60;
            var expiredTime = parseInt(currentTime) + parseInt(mininmilsecond);
            ls.set('latlongtimeMain', expiredTime)
            let latlong = data.lat + ',' + data.longi
            var encodedData = btoa(latlong)
            ls.set('encodedLatLong', encodedData)
            WSC.UserLatLong.setLatLONG(encodedData);
        }
        else if (parseFloat(currentTime) > parseFloat(latlongtimeMain)) {
            let nextTrigerTime = Utilities.getMasterData().bs_tm ? Utilities.getMasterData().bs_tm : 0
            var mininmilsecond = parseInt(nextTrigerTime) * 60;
            var expiredTime = parseInt(currentTime) + parseInt(mininmilsecond);
            ls.set('latlongtimeMain', expiredTime)
            let latlong = data.lat + ',' + data.longi
            var encodedData = btoa(latlong)
            WSC.UserLatLong.setLatLONG(encodedData);
            ls.set('encodedLatLong', encodedData)
        }
    }
    web_loaded(web_ver) {
        let webL = {
            action: 'web_loaded',
            targetFunc: 'web_loaded',
            web_ver : web_ver
        }
        sendMessageToApp(webL)
    }
    appLoader = () => {
        if (WSManager.getIsIOSApp()) {
            return (
                <CustomLoader />
            )
        } else {
            return null
        }
    }
    render() {
        const {
            AppDataPosting,
        } = this.state;
        return (
            <MyContext.Provider>
                {
                    AppDataPosting &&
                    <Suspense fallback={<div />}>
                        <CustomToast style={{ zIndex: 999999 }} />
                    </Suspense>
                }
                {
                    !AppDataPosting ?
                        <></>
                        :
                        <>
                            {
                                (AppDataPosting)
                                    ? <>{this.props.children}
                                        <Routing {...this.props} />
                                    </>
                                    : window.ReactNativeWebView ? this.appLoader()
                                        : <div className={"web-container white-bg"}><CustomLoader /></div>
                            }
                        </>
                }
            </MyContext.Provider>
        )
    }
}
const MyProviderWrap = withTranslation()(withGeoFencing(MyProvider))
export default withRedux(MyProviderWrap)
