
import React, { Suspense, lazy } from 'react';
import { Row, Col, Modal, ModalBody, ModalHeader, ModalFooter } from 'react-bootstrap';
import { Helmet } from "react-helmet";
import CustomHeader from '../../components/CustomHeader';
import MetaData from "../../helper/MetaData";
import { AppLabels } from "../../helper/AppLabels";
import { CommonLabels } from '../../helper/AppLabels';
import { Utilities, _isUndefined, isResponsiveModule, getPrizeAmountLabel, sendMessageToApp, _Map } from '../../Utilities/Utilities';
import { SELECTED_GAMET, GameType, DARK_THEME_ENABLE } from "../../helper/Constants";
import CustomLoader from '../../helper/CustomLoader';
import WSManager from '../../WSHelper/WSManager';
import { commonPaymentDeposite,nowPaymentDeposite, joinContest, joinContestWithMultiTeam, callBuyCoins, joinContestNetworkfantasy, joinContestWithMultiTeamNF, joinDFSTour, stockJoinContest, joinStockContestWithMultiTeam, joinContestH2H, joinContestLF, GetPFJoinGame, LSFJoinContest, getPTJoinTour, propsSaveTeam, commonPaymentCallback, joinQuizLive, getDFSJoinTour, paymentCallback, acosCallback } from '../../WSHelper/WSCallings';
import * as WSC from "../../WSHelper/WSConstants";
import { createBrowserHistory } from 'history';
import ls from 'local-storage';
import Thankyou from '../../Modals/Thankyou';
import EditStateAndCityModal from '../../Modals/EditStateAndCityModal';
import { NowPaymentsPG, QrCodeCryptoModal } from '.';
import UnableJoinContest from '../../Modals/UnableJoinContest';
import _ from "lodash";
import { Trans } from 'react-i18next';
import UpiGatway from './UpiGatway';
import LazyImage from 'LazyImage';
import { QRCodeSVG } from 'qrcode.react';
import { configAirpay } from './configAirpay';
import { encode as base64_encode } from 'base-64';
import {EditMobileModal} from "../../Modals";

const ReactHTMLParser = lazy(() => import('../CustomComponent/ReactHTMLParser'));
const queryString = require('query-string');
const history = createBrowserHistory();
const location = history.location;
const parsed = queryString.parse(location.search);
const getcp = window.ReactNativeWebView ? '' : ((Utilities.getCpSessionPath() != 'null') ? Utilities.getCpSessionPath().replace('?', '&') : '');
var hostName = window.location.host;
var fUrl = window.location.protocol + '//' + hostName + "/payment-method?status=failure" + getcp
var sUrl = window.location.protocol + '//' + hostName + "/payment-method?status=success" + getcp
var pUrl = window.location.protocol + '//' + hostName + "/payment-method?status=pending" + getcp
class PaymentMethod extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            masterPG: Utilities.getMasterData().pg_list,
            isCMounted: false,
            amount: this.props.location.state ? this.props.location.state.amount : '',
            amountActual: this.props.location.state ? this.props.location.state.amountActual : '',
            GSTNumber: this.props.location.state ? this.props.location.state.GSTNumber : '',
            selectedDeal: this.props.location.state ? this.props.location.state.selectedDeal : "",
            mPromoCode: this.props.location.state ? this.props.location.state.promoCode : '',
            profileData: this.props.location.state ? this.props.location.state.profileData : '',
            PageContent: '',
            isLoading: false,
            commonPayDep: [],
            bn_state: localStorage.getItem('banned_on'),
            isStockPF: this.props.location && this.props.location.state ? this.props.location.state.isStockPF : false,
            isDFSTour: this.props && this.props.location && this.props.location.state && this.props.location.state.isDFSTour ? this.props.location.state.isDFSTour : false,
            isDFSTournamentJoin: this.props && this.props.location && this.props.location.state && this.props.location.state.isDFSTournamentJoin ? this.props.location.state.isDFSTournamentJoin : false,
            isStockF: this.props.location && this.props.location.state ? this.props.location.state.isStockF : false,
            showThankYouModal: false,
            showStateTagModal: false,
            showQrCodeModal: false,
            showUJC: false,
            disableMode: false,
            isUpiGatwayShow: false,
            UPIGatwayData: '',
            isAirpayShow: false,
            errorsHandle: {},
            errorPopup: false,
            pgName : "",
            isNowPaymentsPGShow : false,
            nowPaymentsData : '',
            showEditMobileModal: false,
            beWalletItem: null,
        }
        this.depositHandler = _.debounce(this.depositHandler.bind(this), 500)
    }
    getLocation = function (href) {
        var l = document.createElement("a");
        l.href = href;
        return l;
    };
    isAccountVerified = (data) => {
        let m_e_p_b = Utilities.getMasterData().m_e_p_b;
        let tmpArray = m_e_p_b.split('_');
        let mobOptional = tmpArray.length > 0 ? parseInt(tmpArray[0]) : 1;
        let emailOptional = tmpArray.length > 1 ? parseInt(tmpArray[1]) : 1;
        let panOptional = tmpArray.length > 2 ? parseInt(tmpArray[2]) : 1;
        let bankOptional = tmpArray.length > 3 ? parseInt(tmpArray[3]) : 1;
        return ((data.pan_verified == "1" || panOptional === 0)
            && (data.is_bank_verified == "1" || bankOptional === 0)
            && (data.email_verified == "1" || emailOptional === 0)
            && (data.phone_verfied == "1" || mobOptional === 0))
            ? true : false
    }
    depositHandler = (item) => {
        if(item.pg_key == "allow_bewallet" && (this.state.profileData.phone_no == null || this.state.profileData.phone_verfied=='0' || Utilities.getMasterData().login_flow == 1 || (Utilities.getMasterData().login_flow == 0 && this.state.profileData.phone_code.length<=3))){
            this.setState({ showEditMobileModal: true, beWalletItem: item, isLoading: false, disableMode: false })
        }
        else {
            this.setState({ disableMode: true, isLoading: true }, () => {
                if (item.pg_key == "allow_airpay") {
                    const upiAppsData = ls.get('UPIAPPS') || [];
                    if (upiAppsData.length > 0) {
                        this.handleClickPG(item)
                    } else{
                        if (window.ReactNativeWebView) {
                            Utilities.showToast(<Trans>UPI app not found.</Trans>, 3000);
                        }
                        else {
                            Utilities.showToast(<Trans>This action can be performed only via mobile application.</Trans>, 3000);
                        }
                        this.props.history.goBack()
                    }
                }else
                if (item.pg_key == "allow_acos" && window.ReactNativeWebView) {
                    const upiAppsData = ls.get('UPIAPPS') || [];
                    if (upiAppsData.length > 0) {
                        this.handleClickPG(item)
                    } else if(upiAppsData.length == "0" && window.ReactNativeWebView){
                        Utilities.showToast(<Trans>UPI app not found.</Trans>, 3000);
                        this.props.history.goBack()
                    }
                }
                else {
                    this.handleClickPG(item)
                }
            })
        }
    }
    handleClickPG(item) {
        this.setState({ disableMode: true, isLoading: true })
        const profileDta = JSON.parse(localStorage.getItem('profile'))
        WSManager.setFromFundsOnly(true);
        localStorage.setItem('singular_dep_amt', this.state.amount);
        WSManager.setIsFromPayment(true);
        ls.set('back_history', this.props.history.length)
        const replacedKey = item.pg_key.replace(/allow_/gi, '');
        const param = {
            "amount": this.state.amount,
            "gateway": replacedKey,
            "promo_code": this.state.mPromoCode,
            "deal_id": this.state.selectedDeal ? this.state.selectedDeal.deal_id : "",
            ...(window.ReactNativeWebView ? {
                "is_mobile": 1,
                "device_type": WSManager.getIsIOSApp() ? "ios" : "android"
            } : {}),
            "gst": this.state.GSTNumber,
            "furl": fUrl + `&amount=${this.state.amount}`,
            "surl": sUrl + `&amount=${this.state.amount}`,
            "purl": pUrl + `&amount=${this.state.amount}`,
            "source": null
        }
        let nowPayParam = {}
        if (replacedKey == 'nowpayments') {
            nowPayParam = {
                currency_to : 'USDTBSC'
            }
            this.setState({ disableMode: false })
        }
        let vpayParam = {}
        if (window.ReactNativeWebView && replacedKey == 'vpay') {
            const getcp_vpay = `&platform_app=${Utilities.getDeviceType() == 1 ? 'android' : 'ios'}`;
            var fUrl_vpay = window.location.protocol + '//' + hostName + "/payment-method?status=failure" + getcp_vpay + `&amount=${this.state.amount}`
            var sUrl_vpay = window.location.protocol + '//' + hostName + "/payment-method?status=success" + getcp_vpay + `&amount=${this.state.amount}`
            var pUrl_vpay = window.location.protocol + '//' + hostName + "/payment-method?status=pending" + getcp_vpay + `&amount=${this.state.amount}`
            vpayParam = {
                "furl": fUrl_vpay,
                "surl": sUrl_vpay,
                "purl": pUrl_vpay,
            }
            this.setState({ disableMode: false })
        }
        if (replacedKey == 'stripe' && Utilities.getMasterData().allow_stripe_type == 'sdk') {
            this.props.history.push({ pathname: '/stripe', state: param })
        } if(replacedKey == 'nowpayments'){
              nowPaymentDeposite({...param, ...nowPayParam}).then((responseJson) => {
                let api_responseData = responseJson.data;
                if (responseJson.response_code == WSC.successCode) {
                    Utilities.gtmEventFire('payment_method_selected');
                    this.setState({ commonPayDep: api_responseData, disableMode: true })     
                        this.setState({
                            isNowPaymentsPGShow : true,
                            nowPaymentsData : api_responseData
                        })  
                }
                if (responseJson.response_code == WSC.BannedStateCode) {
                    Utilities.bannedStateToast(this.state.bn_state)
                } else {
                    var errorMsg = responseJson.message != '' ? responseJson.message : responseJson.global_error;
                    Utilities.showToast(errorMsg, 3000);
                }
                setTimeout(() => {
                    this.setState({ isLoading: false })
                }, 500);
            })
        }
        else {
            commonPaymentDeposite({ ...param, ...vpayParam }).then((responseJson) => {
                let api_responseData = responseJson.data;
                if (responseJson.response_code == WSC.successCode) {
                    Utilities.gtmEventFire('payment_method_selected');
                    this.setState({ commonPayDep: api_responseData, disableMode: true })
                    if (window.ReactNativeWebView && api_responseData.is_sdk == 1 && api_responseData.res_type != 3) {
                        let paymentData = {
                            action: 'payment_request',
                            targetFunc: 'payment_request',
                            data: responseJson.data,
                            param: param,
                        }
                        window.ReactNativeWebView.postMessage(JSON.stringify(paymentData));
                    }
                    else if (api_responseData.res_type == 1) {// FORM
                        if (window.ReactNativeWebView && replacedKey == 'vpay') {
                            this.vpayHandler(api_responseData, param)
                        } else {
                            this.formSubmit(api_responseData);
                        }
                    } else if (api_responseData.res_type == 2) {
                        if (api_responseData.pg_name == 'stripe') {
                            window.location.href = api_responseData.url;
                        } else if (api_responseData.pg_name == 'bewallet') {
                            window.location.href = api_responseData.payload.payment_url;
                        } else {
                            window.location.href = api_responseData.payload;
                        }
                    } else if (api_responseData.res_type == 3) { // DATA
                        switch (api_responseData.pg_name) {
                            case 'cashfree':
                                this.props.history.push({ pathname: '/cashfree', state: api_responseData })
                                break;
                            case 'directpay':
                                this.props.history.push({ pathname: '/directpay', state: { ...api_responseData, "purl": pUrl + `&amount=${this.state.amount}` } })

                                break;
                            case 'razorpay':
                                this.razorPayDeposite(api_responseData);
                                break;
                            case 'upigateway':
                                this.setState({ isUpiGatwayShow: true, UPIGatwayData: api_responseData.payload,  pgName: api_responseData.pg_name })
                                break;
                            case 'acos':
                                if(window.ReactNativeWebView){
                                    let webAcos = {
                                        payload: api_responseData.payload ,
                                        action: 'acos_pay',
                                        targetFunc: 'acos_pay',
                                    }
                                    sendMessageToApp(webAcos)
                                }else{
                                    this.setState({ isUpiGatwayShow: true, UPIGatwayData: api_responseData.payload , pgName: api_responseData.pg_name});
                                }
                                
                                
                                break;
                            case 'airpay':
                                let params = {
                                    'mercid': configAirpay.merc_id,
                                    'privatekey': api_responseData.payload.privateKey,
                                    'buyerEmail': profileDta.email || '',
                                    'buyerPhone': profileDta.phone_no || '',
                                    'buyerFirstName': profileDta.first_name || '',
                                    'buyerLastName': profileDta.last_name || profileDta.first_name || '',
                                    'buyerAddress': profileDta.address || '',
                                    'buyerCity': profileDta.city || '',
                                    'buyerState': profileDta.state_name,
                                    'buyerCountry': profileDta.country_name,
                                    'buyerPinCode': profileDta.zip_code,
                                    'orderid': api_responseData.payload.txn_id,
                                    'amount': this.state.amount,
                                    'txnsubtype': '',
                                    'checksum': api_responseData.payload.checksum,
                                    'finalChecksum': api_responseData.payload.checksum,
                                    'currency': Utilities.getMasterData().currency_code,
                                    'isocurrency': Utilities.getMasterData().currency,
                                    'upi_intent': api_responseData.payload.qr_code,
                                    'success_url': sUrl != '' ? (sUrl) : '',
                                    'mer_dom': WSC.baseURL != '' ? base64_encode('http://qa.vinfotech.org') : '',
                                    'failure_url': fUrl != '' ? (fUrl) : '',
                                    'UID': profileDta.user_unique_id,
                                    'token': WSManager.getToken(),
                                    api_res: api_responseData.payload
                                }
                                let webL = {
                                    payload: params,
                                    action: 'air_pay',
                                    targetFunc: 'air_pay',
                                    type: 'deviceid',
                                }
                                sendMessageToApp(webL)
                                break;
                            default:
                                break;
                        }
                    } 
                    else {
                        var errorMsg = responseJson.message != '' ? responseJson.message : responseJson.global_error;
                        Utilities.showToast(errorMsg, 3000);
                    }
                }
                if (responseJson.response_code == WSC.BannedStateCode) {
                    Utilities.bannedStateToast(this.state.bn_state)
                } else {
                    var errorMsg = responseJson.message != '' ? responseJson.message : responseJson.global_error;
                    Utilities.showToast(errorMsg, 3000);
                }
                setTimeout(() => {
                    this.setState({ isLoading: false })
                }, 500);
            })
        }
    }
    loadScript = (src) => {
        return new Promise((resolve) => {
            const script = document.createElement("script");
            script.src = src;
            script.onload = () => {
                resolve(true);
            };
            script.onerror = () => {
                resolve(false);
            };
            document.body.appendChild(script);
        });
    }
    razorPayDeposite = async (api_responseData) => {
        const res = await this.loadScript(
            "https://checkout.razorpay.com/v1/checkout.js"
        );
        if (!res) {
            Utilities.showToast("Razorpay SDK failed to load. Are you online?", 3000);
            return;
        }
        var pg_data = api_responseData.payload;
        var options = {
            "key": pg_data.key,
            "amount": pg_data.amount,
            "name": pg_data.site_name,
            "description": pg_data.amount,
            "image": pg_data.image,
            "order_id": pg_data.order_id,
            "shopping_order_id": pg_data.merchant_order_id,
            "callback_url": pg_data.action,
            "redirect": true,
            "handler": function (response) {
            },
            "prefill": {
                "name": pg_data.prefill.name,
                "email": pg_data.prefill.email,
                "contact": pg_data.prefill.contact
            },
            "theme": {
                "color": "#15b8f3"
            }
        };
        const paymentObject = new window.Razorpay(options);
        paymentObject.open();
    }
    formSubmit = async (api_responseData) => {
        this.setState({
            PageContent: api_responseData.payload
        }, () => {
            var paymentForm = document.forms.paymentForm;
            paymentForm.submit();
        })
    }
    vpayHandler = (api_responseData, param) => {
        this.setState({
            PageContent: api_responseData.payload
        }, () => {
            function jsonToQueryString(json) {
                return Object.keys(json)
                    .map(key => encodeURIComponent(key) + '=' + encodeURIComponent(json[key]))
                    .join('&');
            }
            const form = document.getElementById('paymentForm');
            const formInputs = form.querySelectorAll('input');
            const formData = {};
            formInputs.forEach(input => {
                const name = input.getAttribute('name');
                const value = input.value;
                formData[name] = value;
            });
            const queryString = jsonToQueryString(formData);
            const urlWithQuery = `https://cricketme.in/vpay.html?${queryString}`;
            let paymentData = {
                action: 'vpay_intent',
                targetFunc: 'vpay_intent',
                data: urlWithQuery,
            }
            window.ReactNativeWebView.postMessage(JSON.stringify(paymentData));
        })
    }
    onMessageReceive = (event) => {
        if (event.data == null) { return }
        const message = event.data;
        if (message.action == 'air_pay_response') {
            this.setState({ isLoading: true }, () => {
                let resData = message.res;
                let param = {
                    "orderId": resData.orderid,
                    "gateway": "airpay"
                }
                setTimeout(() => {
                    paymentCallback(param).then((response) => {
                        const { data, response_code } = response;
                        if (response_code == WSC.successCode) {
                            const urlParams = queryString.extract(data.url)
                            const queryParams = queryString.parseUrl(data.url)
                            parsed['status'] = queryParams.query.status
                            window.history.replaceState("", "", '?' + urlParams);
                            this.checkTransactionFlow("airpay");
                            this.setState({ isLoading: false })
                        }
                        else if (response_code == WSC.BannedStateCode) {
                            Utilities.bannedStateToast(this.state.bn_state)
                            this.setState({ isLoading: false })
                        }
                        else {
                            this.setState({ isLoading: false })
                        }
                    })
                }, 2000);
            })
        }
        if (message.action == 'acos_pay_response') {
            let resData = message.res;
            const param = {
                "orderid" : resData.txn_id,
                "gateway": "acos"
             }
            setTimeout(() => {
                try{
                    acosCallback(param).then((response) => {
                        const { data, response_code } = response;
                        if (response_code == WSC.successCode) {
                            const urlParams = queryString.extract(data.url)
                            const queryParams = queryString.parseUrl(data.url)
                            parsed['status'] = queryParams.query.status
                            window.history.replaceState("", "", '?' + urlParams);
                            this.checkTransactionFlow();
                        }
                        else if (response_code == WSC.BannedStateCode) {
                            Utilities.bannedStateToast(this.state.bn_state)
                        }
                        else {
                            this.setState({ isLoading: false })
                        }
                    }) 
                }catch{
                    console.log("Error in setTimeout: " + message);
                }
             
        }, 2000)
        }
        if (message.action == 'payment_response') {
            let resData = message.res;
            let param = {
                "txnid": resData.txnid,
                "orderId": resData.txnid
            }
            commonPaymentCallback(param).then((response) => {
                const { data, response_code } = response;
                if (response_code == WSC.successCode) {
                    const urlParams = queryString.extract(data.url)
                    const queryParams = queryString.parseUrl(data.url)
                    parsed['status'] = queryParams.query.status
                    window.history.replaceState("", "", '?' + urlParams);
                    this.checkTransactionFlow();
                }
                else if (response_code == WSC.BannedStateCode) {
                    Utilities.bannedStateToast(this.state.bn_state)
                }
                else {
                    this.setState({ isLoading: false })
                }
            })
        }
        if (message.action == 'vpay_callback') {
            let resData = message;
            window.location.href = _.replace(resData.notif, '"')
        }
    }
    checkTransactionFlow = (method) => {
        if (parsed) {
            let tempIsAddFundsClicked = WSManager.getFromFundsOnly();
            let contestData = WSManager.getContestFromAddFundsAndJoin()
            let FromConfirmPopupAddFunds = WSManager.getFromConfirmPopupAddFunds();
            let calledFrom = WSManager.getPaymentCalledFrom();
            let contestCoinData = WSManager.getContestFromAddCoinAndJoin();
            let isDFSTourEnable = WSManager.getDFSTourEnabel();
            if (isDFSTourEnable) {
                this.setState({
                    isDFSTour: isDFSTourEnable
                })
            }
            setTimeout(() => {
                function _updateStatus() {
                    Utilities.gtmEventFire('Paymentgateway', {
                        'payment_status': parsed.status
                    })
                    try {
                        Utilities.gtmEventFire('deposit_processed', {
                            'amount': parsed.amount,
                            'payment_status': parsed.status,
                            'pg_name': method || "common_pg",
                            'email': WSManager.getProfile().email,
                            'phone_no': WSManager.getProfile().phone_no,
                            'user_name': WSManager.getProfile().user_name
                        })

                    } catch (e) {
                        console.log('Error in gtmEventFire', e)
                    }
                }
                if (tempIsAddFundsClicked != 'true' && (!this.props.location.state || !this.props.location.state.amount)) {
                    window.location.assign('/my-wallet')
                }
                else {
                    if (tempIsAddFundsClicked == 'true') {
                        if (parsed.status == "success") {
                            if (process.env.REACT_APP_SINGULAR_ENABLE > 0) {
                                let singular_data = {};
                                let singular_dep_amt = localStorage.getItem('singular_dep_amt');
                                singular_data.amount = singular_dep_amt;
                                singular_data.user_unique_id = WSManager.getProfile().user_unique_id;
                                singular_data.user_name = WSManager.getProfile().user_name;
                                singular_data.email = WSManager.getProfile().email;
                                singular_data.phone_no = WSManager.getProfile().phone_no;
                                singular_data.currency = Utilities.getMasterData().currency;
                                if (window.ReactNativeWebView) {
                                    let data = {
                                        action: 'singular_event',
                                        targetFunc: 'onSingularEventTrack',
                                        type: 'Funds_deposited',
                                        args: singular_data,
                                    }
                                    window.ReactNativeWebView.postMessage(JSON.stringify(data));
                                }
                                else {
                                    window.SingularEvent("Funds_deposited", singular_data);
                                }
                            }
                            Utilities.showToast(AppLabels.Your_payment_successful, 1500);
                            _updateStatus()
                        } else if (parsed.status == "failure") {
                            Utilities.showToast(AppLabels.Your_payment_failed, 1500);
                            _updateStatus()
                            Utilities.gtmEventFire('deposit_failed');
                        } else if (parsed.status == "pending") {
                            if(method=='airpay'){
                                Utilities.showToast(AppLabels.Your_payment_process, 1500);
                            }else{
                                Utilities.showToast(AppLabels.Your_payment_pending, 1500);
                            }
                            _updateStatus()
                        }
                        WSManager.setFromFundsOnly(false);
                        this.callOnlyAfterTransactions(contestData, FromConfirmPopupAddFunds, calledFrom, contestCoinData, isDFSTourEnable)
                    }
                }
            }, 1000);
        }
    }
    componentDidMount() {
        if (!window.ReactNativeWebView && (parsed.platform_app && (parsed.platform_app == 'ios' || parsed.platform_app == 'android'))) { return }
        this.setState({
            isCMounted: true
        })
        window.addEventListener('message', this.onMessageReceive, false)
        if (process.env.REACT_APP_STATE_TAGGING_ENABLE > 0 && (!WSManager.getProfile().master_state_id || !WSManager.getProfile().city)) {
            this.setState({
                showStateTagModal: true
            })
        }
    }
    UNSAFE_componentWillMount() {
        if (!window.ReactNativeWebView && parsed.platform_app && (parsed.platform_app == 'ios' || parsed.platform_app == 'android')) {
            window.location.replace(`${process.env.REACT_APP_DEEPLINK_SCHEMA}://${hostName}/payment-method?status=${parsed.status}&amount=${parsed.amount}`)
        } else {
            if (this.props.location.state && this.props.location.state.from_stripe_pg) {
                parsed['status'] = this.props.location.state.stripe_status ? 'success' : 'pending'
                this.checkTransactionFlow('STRIPE')
            } else {
                this.checkTransactionFlow('WILLMOUNT')
            }
            Utilities.setScreenName('transactions')
        }
    }
    componentWillUnmount() {
        this.setState = () => {
            return;
        };
        window.removeEventListener('message', this.onMessageReceive, false)
    }
    callOnlyAfterTransactions(contestData, FromConfirmPopupAddFunds, calledFrom, contestCoinData) {
        setTimeout(() => {
            this.setState({
                isDFSTour: contestData.isDFSTour || false
            })
            if (parsed.status == "success") {
                if (FromConfirmPopupAddFunds == 'true') {
                    if (contestData.is_dfs) {
                        this.gotoContestListingClass(contestData.FixturedContestItem, contestData.lobbyDataItem)
                        return;
                    }
                    if (calledFrom == "SelectCaptainList" || calledFrom == "ContestListing" || calledFrom == "mycontest" || calledFrom == "contestList") {
                        if (SELECTED_GAMET == GameType.Tournament) {
                            this.gotoContestListingClass(contestData.FixturedContestItem, contestData.lobbyDataItem)
                        }
                        else {
                            this.CallJoinGameApi(contestData)
                        }
                    }
                    else if (calledFrom == "ContestJoinBuyCoins" || calledFrom == 'BuyCoins') {
                        this.callBuyCoinsApi(contestData, contestCoinData)
                    }
                    else {
                        this.gotoContestListingClass(contestData.FixturedContestItem, contestData.lobbyDataItem)
                    }
                }
                else if (calledFrom == 'BuyCoins') {
                    this.goToBuyCoinsScreen(contestData)
                }
                else if (SELECTED_GAMET == GameType.OpinionTradeFantasy) {
                    if (ls.get('fromOpinion')) {
                        window.location.assign(ls.get('fromOpinion').url)
                    } else {
                        this.props.history.push("/opinion-trade/lobby/7")
                    }
                }
                else {
                    let mHist = parseInt(ls.get('back_history') || 0);
                    let newHistory = this.props.history.length;
                    let updatedHistory = (newHistory - mHist) + 2;
                    setTimeout(() => {
                        this.props.history.push('/my-wallet')
                    }, 1500)
                }
            }
            else if (parsed.status == "failure" || parsed.status == "pending") {
                if (SELECTED_GAMET == GameType.OpinionTradeFantasy) {
                    if (ls.get('fromOpinion')) {
                        window.location.assign(ls.get('fromOpinion').url)
                    } else {
                        this.props.history.push("/opinion-trade/lobby/7")
                    }
                } else if (SELECTED_GAMET == GameType.PickemTournament) {
                    this.props.history.push("/lobby#" + Utilities.getSelectedSportsForUrl() + Utilities.getGameTypeHash())
                }
                else {
                    if (FromConfirmPopupAddFunds == 'true') {
                        if (calledFrom == "SelectCaptainList") {
                            if (SELECTED_GAMET == GameType.Tournament) {
                                this.gotoContestListingClass(contestData.FixturedContestItem, contestData.lobbyDataItem)
                            }
                            else {
                                WSManager.setFromConfirmPopupAddFunds(false)
                                this.props.history.replace({ pathname: '/' })
                            }
                        } else if (calledFrom == "mycontest") {
                            this.seeMyContest()
                        } else {
                            this.gotoContestListingClass(contestData.FixturedContestItem, contestData.lobbyDataItem)
                        }
                    } else {
                        let mHist = parseInt(ls.get('back_history') || 0);
                        let newHistory = this.props.history.length;
                        let updatedHistory = (newHistory - mHist) + 2;
                        setTimeout(() => {
                            this.props.history.push('/my-wallet')
                        }, 1500)
                    }
                }
            }
        }, 1000)
    }
    goToBuyCoinsScreen() {
        let mHist = parseInt(ls.get('back_history') || 0);
        let newHistory = this.props.history.length;
        let updatedHistory = (newHistory - mHist) + 2;
        this.props.history.go(-updatedHistory)
    }
    gotoContestListingClass(data, lobbyItem) {
        let contestData = WSManager.getContestFromAddFundsAndJoin()
        if (SELECTED_GAMET == GameType.Tournament) {
            setTimeout(() => {
                let mHist = parseInt(ls.get('back_history') || 0);
                let newHistory = this.props.history.length;
                let updatedHistory = (newHistory - mHist) + 2;
                this.props.history.go(-updatedHistory)
            }, 500);
        }
        else if ((SELECTED_GAMET == GameType.DFS && this.state.isDFSTour) || (SELECTED_GAMET == GameType.StockPredict) || (SELECTED_GAMET == GameType.PickFantasy) || (SELECTED_GAMET == GameType.LiveStockFantasy) || SELECTED_GAMET == GameType.PickemTournament) {
            this.props.history.push({ pathname: '/' });
        }
        else {
            if ((SELECTED_GAMET == GameType.StockFantasyEquity) || (SELECTED_GAMET == GameType.StockFantasy)) {
                data['collection_master_id'] = data.collection_id;
                let name = data.category_id.toString() === "1" ? 'Daily' : data.category_id.toString() === "2" ? 'Weekly' : 'Monthly';

                let mpath = SELECTED_GAMET == GameType.StockFantasy ? "/stock-fantasy/contest/" : '/stock-fantasy-equity/contest/';
                let contestListingPath = mpath + data.collection_id + "/" + name;
                let CLPath = contestListingPath.toLowerCase() + "?sgmty=" + btoa(SELECTED_GAMET)
                this.props.history.push({
                    pathname: CLPath,
                    state: { LobyyData: data, lineupPath: CLPath },
                });
            }
            if (SELECTED_GAMET == GameType.LiveQuiz) {
                this.props.history.push({
                    pathname: "/live-quiz-contests",
                    state: { ...data, ...lobbyItem }
                });
            } if (contestData.isDFSTournament) {
                this.props.history.push({
                    pathname: '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/dfs-tournament-list'
                })
            }
            else {
                let dateformaturl = Utilities.getUtcToLocal(data.season_scheduled_date);
                dateformaturl = new Date(dateformaturl);
                let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
                let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
                let home = data.home || lobbyItem.home;
                let away = data.away || lobbyItem.away;
                dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();
                let contestListingPath = Utilities.getSelectedSportsForUrl().toLowerCase() + '/contest-listing/' + data.collection_master_id + '/' + home + "-vs-" + away + "-" + dateformaturl;
                let cLPath = contestListingPath.toLowerCase() + "?sgmty=" + btoa(SELECTED_GAMET);
                this.setState({ LobyyData: data })
                if(data.is_h2h_join == 1) {
                    this.props.history.push({
                        pathname: `/${Utilities.getSelectedSportsForUrl().toLowerCase()}/h2h-detail/${data.collection_master_id}`,
                        state: {
                            FixturedContest: data,
                            LobyyData: data,
                        }
                    })
                } else {
                    this.props.history.push({ pathname: cLPath, state: { FixturedContest: this.state.FixtureData, LobyyData: lobbyItem, isFromPM: true } })
                }
            }
        }
    }
    CallJoinGameApi(dataFromConfirmPopUp) {
        let isH2h = dataFromConfirmPopUp.FixturedContestItem.contest_template_id ? true : false;
        let IsNetworkContest = dataFromConfirmPopUp.FixturedContestItem.is_network_contest && dataFromConfirmPopUp.FixturedContestItem.is_network_contest == 1;
        let ApiAction = '';
        let contestUid = '';
        let contestAccessType = '';
        let isPrivate = '';
        let isLF = SELECTED_GAMET == GameType.LiveFantasy ? true : false
        let StockLF = SELECTED_GAMET == GameType.LiveStockFantasy ? true : false
        let quizLive = SELECTED_GAMET == GameType.LiveQuiz ? true : false
        if (dataFromConfirmPopUp.isDFSTour) {
            ApiAction = joinDFSTour;
            var param = {
                "tournament_season_id": dataFromConfirmPopUp.lobbyDataItem.tournament_season_id,
                "tournament_id": dataFromConfirmPopUp.FixturedContestItem.tournament_id,
                "tournament_team_id": dataFromConfirmPopUp.selectedTeam.tournament_team_id ? dataFromConfirmPopUp.selectedTeam.tournament_team_id : dataFromConfirmPopUp.selectedTeam.value.tournament_team_id
            }
            contestUid = dataFromConfirmPopUp.FixturedContestItem.tournament_id
            contestAccessType = dataFromConfirmPopUp.FixturedContestItem.contest_access_type;
            isPrivate = dataFromConfirmPopUp.FixturedContestItem.is_private;
        }
        else if (SELECTED_GAMET == GameType.PickemTournament) {
            ApiAction = getPTJoinTour;
            var param = {
                "tournament_id": dataFromConfirmPopUp.FixturedContestItem.tournament_id,
            }
        }
        else if (SELECTED_GAMET == GameType.PickFantasy) {
            ApiAction = GetPFJoinGame;
            var param = {
                "contest_id": dataFromConfirmPopUp.FixturedContestItem.contest_id,
                'user_team_id': dataFromConfirmPopUp.selectedTeam.value.user_team_id
            }
            contestUid = dataFromConfirmPopUp.FixturedContestItem.contest_unique_id
            contestAccessType = dataFromConfirmPopUp.FixturedContestItem.contest_access_type;
            isPrivate = dataFromConfirmPopUp.FixturedContestItem.is_private;
        }
        else if (SELECTED_GAMET == GameType.StockFantasy) {
            ApiAction = stockJoinContest
            var param = {
                "contest_id": isH2h ? dataFromConfirmPopUp.FixturedContestItem.contest_template_id : dataFromConfirmPopUp.FixturedContestItem.contest_id,
                "promo_code": dataFromConfirmPopUp.promoCode,
                "device_type": window.ReactNativeWebView ? WSC.deviceTypeAndroid : WSC.deviceType,
                "lineup_master_id": dataFromConfirmPopUp && dataFromConfirmPopUp.selectedTeam && dataFromConfirmPopUp.selectedTeam.value && dataFromConfirmPopUp.selectedTeam.value.lineup_master_id ? dataFromConfirmPopUp.selectedTeam.value.lineup_master_id : dataFromConfirmPopUp.selectedTeam.lineup_master_id
            }
        }
        else if (SELECTED_GAMET == GameType.PropsFantasy) {
            ApiAction = propsSaveTeam;
            param = ls.get('in_params') ? ls.get('in_params') : this.props.location.params
        }
        else {
            if (isLF) {
                WSManager.setH2hMessage(false);
            }
            ApiAction = isLF ? joinContestLF : IsNetworkContest ? joinContestNetworkfantasy : isH2h ? joinContestH2H : joinContest;
            var param = {
                "contest_id": isH2h ? dataFromConfirmPopUp.FixturedContestItem.contest_template_id : dataFromConfirmPopUp.FixturedContestItem.contest_id,
                "promo_code": dataFromConfirmPopUp.promoCode,
                "device_type": window.ReactNativeWebView ? WSC.deviceTypeAndroid : WSC.deviceType
            }
            contestUid = dataFromConfirmPopUp.FixturedContestItem.contest_unique_id
            contestAccessType = dataFromConfirmPopUp.FixturedContestItem.contest_access_type;
            isPrivate = dataFromConfirmPopUp.FixturedContestItem.is_private;
            if (quizLive) {
                ApiAction = joinQuizLive;
                let resultLineup = dataFromConfirmPopUp.FixturedContestItem.contest_id;
                param['contest_id'] = resultLineup
            }
            if (!isLF && !StockLF) {
                this.setState({ isLoaderShow: true })
                if (dataFromConfirmPopUp.lineUpMasterIdArray && dataFromConfirmPopUp.lineUpMasterIdArray.length > 1) {
                    ApiAction = IsNetworkContest ? joinContestWithMultiTeamNF : joinContestWithMultiTeam;
                    let resultLineup = dataFromConfirmPopUp.lineUpMasterIdArray.map(a => a.lineup_master_id);
                    param['lineup_master_id'] = resultLineup
                } else if (dataFromConfirmPopUp.isDFSTournament) {
                    ApiAction = getDFSJoinTour
                    var param = {
                        "tournament_id": dataFromConfirmPopUp.FixturedContestItem.tournament_id,
                    }
                } else if (!quizLive) {
                    param['lineup_master_id'] = dataFromConfirmPopUp.selectedTeam.lineup_master_id ? dataFromConfirmPopUp.selectedTeam.lineup_master_id : dataFromConfirmPopUp.selectedTeam.value.lineup_master_id
                }
            }
        }
        if (this.state.isStockF || dataFromConfirmPopUp.isStockPF || SELECTED_GAMET == GameType.StockFantasyEquity) {
            ApiAction = dataFromConfirmPopUp.lineUpMasterIdArray && dataFromConfirmPopUp.lineUpMasterIdArray.length > 1 ? joinStockContestWithMultiTeam : stockJoinContest
        }
        if (dataFromConfirmPopUp.isStockLF) {
            ApiAction = LSFJoinContest
        }
        ApiAction(param).then((responseJson) => {
            if (responseJson.response_code == WSC.successCode) {
                if (isH2h) {
                    Utilities.setH2hData(dataFromConfirmPopUp, responseJson.data.contest_id)
                }
                if (process.env.REACT_APP_SINGULAR_ENABLE > 0) {
                    let singular_data = {};
                    if (dataFromConfirmPopUp.isDFSTour) {
                        singular_data.user_unique_id = WSManager.getProfile().user_unique_id;
                        singular_data.contest_id = dataFromConfirmPopUp.FixturedContestItem.tournament_id;
                        singular_data.contest_date = dataFromConfirmPopUp.lobbyDataItem.season_scheduled_date;
                        singular_data.fixture_name = dataFromConfirmPopUp.FixturedContestItem.tournament_name;
                        singular_data.entry_fee = dataFromConfirmPopUp.FixturedContestItem.entryFee;
                        singular_data.tournament_name = dataFromConfirmPopUp.FixturedContestItem.tournament_name;
                    }
                    else {
                        let SSd = dataFromConfirmPopUp.lobbyDataItem && dataFromConfirmPopUp.lobbyDataItem.season_scheduled_date ? dataFromConfirmPopUp.lobbyDataItem.season_scheduled_date : dataFromConfirmPopUp.FixturedContestItem.season_scheduled_date
                        let CollName = dataFromConfirmPopUp.lobbyDataItem && dataFromConfirmPopUp.lobbyDataItem.collection_name ? dataFromConfirmPopUp.lobbyDataItem.collection_name : dataFromConfirmPopUp.FixturedContestItem.collection_name
                        singular_data.user_unique_id = WSManager.getProfile().user_unique_id;
                        singular_data.contest_id = dataFromConfirmPopUp.FixturedContestItem.contest_id;
                        singular_data.contest_date = SSd;
                        singular_data.fixture_name = CollName;
                        singular_data.entry_fee = dataFromConfirmPopUp.FixturedContestItem.entryFeeOfContest;
                        singular_data.entry_fee = dataFromConfirmPopUp.FixturedContestItem.tournament_season_id;
                    }

                    if (window.ReactNativeWebView) {
                        let event_data = {
                            action: 'singular_event',
                            targetFunc: 'onSingularEventTrack',
                            type: dataFromConfirmPopUp.isDFSTour ? 'tournament_contest_joined' : 'Contest_joined',
                            args: singular_data,
                        }
                        window.ReactNativeWebView.postMessage(JSON.stringify(event_data));
                    }
                    else {
                        window.SingularEvent(dataFromConfirmPopUp.isDFSTour ? 'tournament_contest_joined' : "Contest_joined", singular_data);
                    }
                    let leagueName = dataFromConfirmPopUp.lobbyDataItem && dataFromConfirmPopUp.lobbyDataItem.league_name ? dataFromConfirmPopUp.lobbyDataItem.league_name :
                        dataFromConfirmPopUp.FixturedContestItem && dataFromConfirmPopUp.FixturedContestItem.league_name ? dataFromConfirmPopUp.FixturedContestItem.league_name : '';
                    let EntryFee = dataFromConfirmPopUp.lobbyDataItem && dataFromConfirmPopUp.lobbyDataItem.entry_fee ? dataFromConfirmPopUp.lobbyDataItem.entry_fee :
                        dataFromConfirmPopUp.FixturedContestItem && dataFromConfirmPopUp.FixturedContestItem.entry_fee ? dataFromConfirmPopUp.FixturedContestItem.entry_fee : '';
                    Utilities.gtmEventFire('join_contest', {
                        fixture_name: singular_data.fixture_name,
                        contest_name: dataFromConfirmPopUp.FixturedContestItem.contest_title != '' ? dataFromConfirmPopUp.FixturedContestItem.contest_title : getPrizeAmountLabel(dataFromConfirmPopUp.FixturedContestItem),
                        league_name: leagueName,
                        entry_fee: EntryFee,
                        fixture_scheduled_date: Utilities.getFormatedDateTime(singular_data.contest_date, 'YYYY-MM-DD HH:mm:ss'),
                        contest_joining_date: Utilities.getFormatedDateTime(new Date(), 'YYYY-MM-DD HH:mm:ss'),
                    })
                }
                setTimeout(() => {
                    WSManager.googleTrack(WSC.GA_PROFILE_ID, dataFromConfirmPopUp.isDFSTour ? 'tournamentcontestjoined' : 'contestjoin');
                    WSManager.googleTrackDaily(WSC.GA_PROFILE_ID, 'contestjoindaily');
                    this.ThankYouModalShow()
                }, 300);
                if (contestAccessType == '1' || isPrivate == '1') {
                    let deviceIds = [];
                    deviceIds = responseJson.data.user_device_ids;
                    WSManager.updateFirebaseUsers(contestUid, deviceIds);
                }
                WSManager.setFromConfirmPopupAddFunds(false);
            }
            else if (responseJson.response_code == WSC.BannedStateCode) {
                Utilities.bannedStateToast(this.state.bn_state)
            }
            else {
                var errorMsg = responseJson.message != '' ? responseJson.message : responseJson.global_error

                if (errorMsg == '') {
                    for (var key in responseJson.error) {
                        errorMsg = responseJson.error[key];
                    }
                }
                if (responseJson.response_code == WSC.sessionExpireCode) {
                    this.logout();
                }
                Utilities.showToast(errorMsg, 3000);

                setTimeout(() => {
                    if (dataFromConfirmPopUp.isDFSTour || dataFromConfirmPopUp.isStockPF || SELECTED_GAMET == GameType.StockFantasyEquity || SELECTED_GAMET == GameType.LiveStockFantasy) {
                        this.props.history.push({ pathname: '/' });
                    }
                    else if (responseJson.data.self_exclusion_limit == 1) {
                        this.setState({
                            showUJC: true,
                        });
                    }
                    else {
                        let mHist = parseInt(ls.get('back_history') || 0);
                        let newHistory = this.props.history.length;
                        let updatedHistory = (newHistory - mHist) + 2;
                        this.props.history.go(-updatedHistory)
                    }
                }, 500);
            }
        })
    }
    callBuyCoinsApi(contestData, id) {
        let param = {
            "package_id": id
        }
        callBuyCoins(param).then((responseJson) => {
            if (responseJson.response_code == WSC.successCode) {
                Utilities.showToast('You have successfully Buy Coins', 2000);
            }
            else if (responseJson.response_code == WSC.BannedStateCode) {
                Utilities.bannedStateToast(this.state.bn_state)
            }
            else {
                Utilities.showToast(responseJson.global_error != "" ? responseJson.global_error : responseJson.message, 2000);
            }
            if (contestData != '') {
                this.CallJoinGameApi(contestData)
            }
            else {
                let mHist = parseInt(ls.get('back_history') || 0);
                let newHistory = this.props.history.length;
                let updatedHistory = (newHistory - mHist) + 3;
                this.props.history.go(-updatedHistory)
            }
        })
    }
    ThankYouModalShow = (data) => {
        this.setState({
            showThankYouModal: true,
        });
    }
    ThankYouModalHide = () => {
        this.setState({
            showThankYouModal: false,
        });
    }
    goToLobby = () => {
        let contestData = WSManager.getContestFromAddFundsAndJoin()
        let calledFrom = WSManager.getPaymentCalledFrom();
        if (SELECTED_GAMET == GameType.LiveFantasy || SELECTED_GAMET == GameType.PickFantasy || SELECTED_GAMET == GameType.PickemTournament || SELECTED_GAMET == GameType.PropsFantasy) {
            this.props.history.push({ pathname: '/lobby' })
            return;
        } else if (contestData.isDFSTournament) {
            this.props.history.push({
                pathname: '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/dfs-tournament-list'
            })
        }
        if (!contestData.isDFSTournament) {
            setTimeout(() => {
                this.gotoContestListingClass(contestData.FixturedContestItem, contestData.lobbyDataItem)
            }, 500);
        }
    }
    seeMyContest = () => {
        let contestData = WSManager.getContestFromAddFundsAndJoin()
        if (SELECTED_GAMET == GameType.LiveQuiz) {
            this.props.history.push({ pathname: '/my-contests/live-quiz', state: contestData.FixturedContestItem });
        } if (contestData.isDFSTournament) {
            this.props.history.push({
                pathname: '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/dfs-tournament-detail/' + contestData.FixturedContestItem.tournament_id,
                state: {
                    tourId: contestData.FixturedContestItem.tournament_id,
                    completedItem: contestData.FixturedContestItem.status == 3 ? true : false,
                    isFrom: 'ndfs-tour'
                }
            })
        } else {
            this.props.history.push({ pathname: '/my-contests', state: { from: 'SelectCaptain' } });
        }
    }
    hideStateTagModal = () => {
        this.setState({
            showStateTagModal: false,
        });
    }
    showQrCodeModal = () => {
        this.setState({
            showQrCodeModal: true
        })
    }
    hideQrCodeModal = (value) => {
        this.setState({
            showQrCodeModal: false
        }, () => {
            this.props.history.replace({ pathname: '/my-wallet' });
        })
    }
    showUJC = () => {
        this.setState({
            showUJC: true,
        });
    }
    hideUJC = () => {
        this.setState({
            showUJC: false,
        }, () => {
            this.props.history.push({ pathname: '/' });
        });
    }
    goBackPrevious = () => {
        this.props.history.goBack();
    }
    hideUpiGatway = () => {
        this.setState({
            isUpiGatwayShow: false
        })
    }
    hideAirpay() {
        this.setState({
            isAirpayShow: !this.state.isAirpayShow
        }, () => {
            if (!this.state.isAirpayShow) {
                window.location.replace(pUrl);
            }
        })
    }

     nowPaymentHide = () => {
        this.setState({
            isNowPaymentsPGShow: false,
            disableMode: true,
        })
    }
    EditMobileModalShow = () => {
        this.setState({
            showEditMobileModal: true,
        });
    }
    EditMobileModalHide = () => {
        this.setState({ showEditMobileModal: false, isLoading: false, disableMode: false, }, () => {
            if (this.state.beWalletItem) {
                this.handleClickPG(this.state.beWalletItem);
                this.setState({ beWalletItem: null }); // Clear the stored item
            }
        });
        // this.callProfileDetail();
    }
   
    render() {
        const HeaderOption = {
            back: true,
            title: AppLabels.SELECT_PAYMENT_METHOD,
            hideShadow: true,
            isPrimary: DARK_THEME_ENABLE ? false : true
        }
        const { amount, PageContent, showThankYouModal, showStateTagModal, isCMounted, showUJC, amountActual, disableMode, isUpiGatwayShow, UPIGatwayData, isAirpayShow, errorPopup, isNowPaymentsPGShow , nowPaymentsData} = this.state;
        const UpiGatwayPGProps = {
            isShow: isUpiGatwayShow,
            onHide: () => this.hideUpiGatway(),
            amount: (Utilities.getMasterData().allow_gst == 1 && Utilities.getMasterData().gst_mode != 'inclusive') ? amountActual : amount,
            UPIGatwayData,
            pgName : this.state.pgName,
            ...this.props
        }
        const DFSTournamentData = WSManager.getContestFromAddFundsAndJoin()
         
        const NowPaymentsPGProps = {
            isShow: isNowPaymentsPGShow,
            onHide: () => this.nowPaymentHide(),
            amount: amount,
            nowPaymentsData,
            ...this.props
        }
        return (
            <>
                <div className={`web-container pay-method-wrap two-column-row ${isResponsiveModule(1)}`}>
                    {isResponsiveModule(1) && <div className={`desk-page-heading ${isResponsiveModule(1)} `}>
                        <h1><span className="btnback-pre" onClick={this.goBackPrevious}>
                            <Trans>Back</Trans>
                        </span>
                            {AppLabels.SELECT_PAYMENT_METHOD}
                        </h1>
                    </div>}
                    <div className="web-column-md">
                        <div className="content-dtmain">
                            <div className='hide'>{isCMounted && <Suspense fallback={<div />}><ReactHTMLParser content={PageContent} /></Suspense>}</div>
                            {
                                this.state.isLoading && <CustomLoader />
                            }
                            <Helmet titleTemplate={`${MetaData.template} | %s`}>
                                <title>{MetaData.transactions.title}</title>
                                <meta name="description" content={MetaData.transactions.description} />
                                <meta name="keywords" content={MetaData.transactions.keywords}></meta>
                            </Helmet>
                            <CustomHeader {...this.props} HeaderOption={HeaderOption} />
                            <div className='payment-method-body'>
                                <Row>
                                    <Col sm={12}>
                                        <div className="payable-amt">
                                            {AppLabels.TO_PAY}
                                            <div className='payable-amt-view'>
                                                <i className="font-style-normal">{Utilities.getMasterData().currency_code}</i>
                                                <span>{(Utilities.getMasterData().allow_gst == 1 && Utilities.getMasterData().gst_mode != 'inclusive') ? amountActual : amount}</span>
                                            </div>

                                        </div>
                                    </Col>
                                </Row>
                                <div className="how-would-you-view">{CommonLabels.HOW_WOULD_YOU_LIKE_TO_PAY}</div>
                                <div className="payment-method-container">
                                    <div className="payment-card-row">
                                        {Utilities.getMasterData().pg_list && Utilities.getMasterData().pg_list.length > 0 &&
                                            Utilities.getMasterData().pg_list.map((item, idx) => {
                                                const replacedKey = item.pg_key.replace(/allow_/gi, '');
                                                return (
                                                    <div className={`payment-card ${disableMode ? " payment-card-cursor" : ''}`} key={"depositHandler" + idx} onClick={() => this.depositHandler(item)}>
                                                        {item.image_name && <div className='c-image'>
                                                            <LazyImage alt='' className='img-fluid' src={Utilities.getPaymentImg(item.image_name)} />
                                                        </div>}
                                                        {(item.title || item.description) && <div className='payment-content'>
                                                            {item.title && <div className='payments-name'>{item.title}</div>}
                                                            {item.description && <div className='payements-desc'>{item.description}</div>}
                                                        </div>}
                                                    </div>
                                                )
                                            })
                                        }
                                    </div>
                                </div>
                            </div>
                            {showThankYouModal &&
                                <Thankyou
                                    ThankyouModalShow={this.ThankYouModalShow}
                                    ThankYouModalHide={this.ThankYouModalHide}
                                    goToLobbyClickEvent={this.goToLobby}
                                    seeMyContestEvent={this.seeMyContest}
                                    isDFSTour={this.state.isDFSTour}
                                    isFrom={'paymentMethod'}
                                    gotoDetails={() => this.goToLobby}
                                    isDFSTournament={DFSTournamentData.isDFSTournament}
                                />
                            }
                            {
                                showStateTagModal &&
                                <EditStateAndCityModal
                                    {...this.props}
                                    mShow={showStateTagModal}
                                    mHide={this.hideStateTagModal}
                                />
                            }
                            {
                                this.state.showQrCodeModal && <QrCodeCryptoModal {...this.props} preData={{
                                    mShow: this.state.showQrCodeModal,
                                    mHide: this.hideQrCodeModal,
                                    cryptoData: this.state.cryptoData,
                                    status: 0
                                }} />
                            }
                            {
                                showUJC &&
                                <UnableJoinContest
                                    showM={showUJC}
                                    hideM={this.hideUJC}
                                />
                            }
                            {
                                isUpiGatwayShow &&
                                <UpiGatway {...UpiGatwayPGProps} />
                            }
                            {isAirpayShow
                                &&
                                <Modal show={isAirpayShow} onHide={() => { this.hideAirpay() }} dialogClassName='wrapper-qr'>
                                    <ModalHeader closeButton />
                                    <ModalBody>
                                        {UPIGatwayData.qr_code != '' ?
                                            <>
                                                <div className='title-for-qr'>
                                                    Scan this QR code for making the payment
                                                </div>
                                                <div className='flex-qr'>
                                                    <QRCodeSVG value={UPIGatwayData.qr_code} size={160} />
                                                </div>
                                            </>
                                            :
                                            <>
                                                <div className='title-for-qr'>
                                                    No QR available for this amount
                                                </div>
                                            </>
                                        }
                                    </ModalBody>
                                </Modal>
                            }
                            {
                                isNowPaymentsPGShow &&
                                <NowPaymentsPG {...NowPaymentsPGProps} />
                            }
                            {
                                this.state.showEditMobileModal &&
                                <EditMobileModal
                                    IsEditMobileShow={this.state.showEditMobileModal}
                                    IsEditMobileHide={this.EditMobileModalHide}
                                    isFrom={'Be_Wallet'}
                                    onHide={() => this.setState({
                                        showEditMobileModal: false,
                                    })}
                                    profileDetail={this.state.profileData} 
                                />
                            }
                        </div>
                    </div>
                    <div>
                    </div>
                </div>
            </>
        );
    }
}
export default PaymentMethod;