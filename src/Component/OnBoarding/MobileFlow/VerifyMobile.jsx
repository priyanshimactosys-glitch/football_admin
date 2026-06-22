import React from 'react';
import { Row, Col, FormGroup } from 'react-bootstrap';
import { Helmet } from "react-helmet";
import { Utilities, _handleWKeyDown, _isUndefined, getDashboardPath, headerProfileUpdate, isDesktop } from '../../../Utilities/Utilities';
import { inputStyle } from '../../../helper/input-style';
import ls from 'local-storage';
import FloatingLabel from 'floating-label-react';
import OtpInput from 'react-otp-input';
import WSManager from "../../../WSHelper/WSManager";
import Countdown from 'react-countdown-now';
import MetaData from "../../../helper/MetaData";
import * as WSC from "../../../WSHelper/WSConstants";
import { AppLabels } from "../../../helper/AppLabels";
import { setValue, OTPSIZE } from '../../../helper/Constants';
import { validatePhoneOTP, resendPhoneOTP } from '../../../WSHelper/WSCallings';
import Images from '../../../components/images';
import { autoReadSMS } from './autoReadSMS';
import { withRedux } from 'ReduxLib';
import * as Constants from "../../../helper/Constants";
import LazyImage from 'LazyImage';
import { polymarketHandling } from 'PolyMarket/PolyUtils';

class VerifyMobile extends React.Component {
    constructor(props, context) {
        super(props, context);
        const { hash } = props.location.state.nextStepData.data;
        this.state = {
            otp: '',
            mData: '',
            posting: false,
            dateNow: Date.now(),
            isCompleted: false,
            isOtpShown: true,
            hashValue: hash
        };
        this.desktopObject = isDesktop()
    }
    getCurrentDateTime = () => {
        var date = new Date().getDate();
        var month = new Date().getMonth() + 1;
        var year = new Date().getFullYear();
        var hours = new Date().getHours();
        var min = new Date().getMinutes();
        var sec = new Date().getSeconds();
        var cDate = year + '/' + month + '/' + date
            + ' ' + hours + ':' + min + ':' + sec
        return cDate
    }
    UNSAFE_componentWillMount() {
        const _this = this
        Utilities.setScreenName('verifymobile')
        document.addEventListener("keydown", _handleWKeyDown, false);
        window.addEventListener('message', (e) => {
            if (e.data == null) { return }
            if (e.data.action === 'otpUser') {
                _this.setState({ otp: e.data.otp });
            }
        });
        autoReadSMS()
    }
    onMessageReceive = (event) => {
        if (event.data == null) { return }
        const message = event.data;
        if (message.action == 'otp_receiver') {
          this.setState({otp:message.otp},()=>{
            this.onSubmit()
          })
        }
    }
    componentDidMount() {
        if (window.ReactNativeWebView) { 
            window.addEventListener('message', this.onMessageReceive, false)
         }
        }
    componentWillUnmount() {
        document.removeEventListener("keydown", _handleWKeyDown);
    }
    handleOtpChange = otp => {
        const regex = /^[0-9\b]+$/;
        if (otp === '' || regex.test(otp)) {
            this.setState({ otp });
        }
    };
    otpEnter = (evt) => {
        let mOtp = evt.target.value;
        this.setState({ otp: mOtp })
    }
    generateRandomString = (length) => {
        const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890';
        let randomString = '';
        for (let i = 0; i < length; i++) {
          const randomIndex = Math.floor(Math.random() * characters.length);
          randomString += characters.charAt(randomIndex);
        }
        return randomString;
      };
    onSubmit = (e=false) => {
       if(e){
        e.preventDefault();
       }
        this.setState({ posting: true });
        const { user_profile, flow_type } = this.props.location.state.nextStepData.data;
        const { facebook_data, google_data, } = this.props.location.state.nextStepData;
        let device_id = WSC.DeviceToken.getDeviceId();
        let param = {
            "otp": this.state.otp,
            "phone_no": user_profile.phone_no,
            "phone_code": user_profile.phone_code,
            "facebook_access_token": facebook_data ? facebook_data.accessToken : '',
            "facebook_id": facebook_data ? facebook_data.id : '',
            "google_access_token": google_data ? google_data.tokenId : '',
            "google_id": google_data ? google_data.googleId : '',
            "device_type": Utilities.getDeviceType(),
            "device_id": device_id,
            "hash": this.state.hashValue
        }
        if (window.ReactNativeWebView) {
            param['install_date'] = this.getCurrentDateTime()
        }
        if (WSManager.getAffiliatCode()) {
            param['affcd'] = WSManager.getAffiliatCode();
        }
        validatePhoneOTP(param).then((responseJson) => {
            const { is_desktop = false } = this.desktopObject;
            this.setState({ posting: false });
            Utilities.gtmEventFire('onboarding_flow', {
                flow_type: flow_type,
                screen_no: '2'
            })
            if (responseJson.response_code === WSC.successCode) {
                try {
                    if (responseJson.data.user_profile.is_new == 1) {
                        const user_unique_id = user_profile.phone_no.substring(4, 10);
                        Utilities.gtmEventFire('registration', {
                            'user_unique_id': `${this.generateRandomString(3)}-${this.generateRandomString(5)}-${user_unique_id}`
                        })
                    }
                } catch (error) {}
                if (process.env.REACT_APP_SINGULAR_ENABLE > 0) {
                    let singular_data = {};
                    singular_data.user_unique_id = responseJson.data.user_profile.user_unique_id;
                    singular_data.phone_no = responseJson.data.user_profile.phone_no;
                    singular_data.user_name = responseJson.data.user_profile.user_name;
                    singular_data.email = responseJson.data.user_profile.email;
                    if (window.ReactNativeWebView) {
                        let data = {
                            action: 'singular_event',
                            targetFunc: 'onSingularEventTrack',
                            type: 'Login_completed',
                            args: singular_data,
                        }
                        window.ReactNativeWebView.postMessage(JSON.stringify(data));
                    }
                    else {
                        window.SingularLogin(responseJson.data.user_profile.user_unique_id);
                        window.SingularEvent("Login_completed", singular_data);
                    }
                }
                WSManager.googleTrack(WSC.GA_PROFILE_ID, 'login');
                if (device_id && device_id !== '') {
                    ls.set('isDeviceTokenUpdated', true);
                }
                WSManager.setCookie('_id', responseJson.data.user_profile.user_unique_id)
                WSManager.setCookie('_nm', responseJson.data.user_profile.user_name)
                if (responseJson.data.is_profile_complete === 1) {
                    WSManager.setProfile(responseJson.data.user_profile);
                    WSManager.setToken(responseJson.data.Sessionkey);
                    setTimeout(() => {
                        headerProfileUpdate()
                    }, 10)
                    if (window.ReactNativeWebView) {
                        let data = {
                            action: 'login',
                            attribute: responseJson.data.user_profile,
                            targetFunc: 'login'
                        }
                        window.ReactNativeWebView.postMessage(JSON.stringify(data));
                    }
                    Utilities.gtmEventFire('login', {
                        'user_id': responseJson.data.user_profile.user_unique_id,
                        'user_name': responseJson.data.user_profile.user_name
                    }, true)
                    let { lineupPath, FixturedContest, LobyyData, joinContest, sportsId, isReverseF, isSecIn, isPlayingAnnounced } = this.props.location.state.nextStepData;
                    let referalCode = WSManager.getUserReferralCode();
                    if (joinContest) {
                        if (Constants.SELECTED_GAMET == Constants.GameType.LiveQuiz) {
                            this.props.history.push('/live-quiz-contest/' + LobyyData.contest_unique_id + (Utilities.getMasterData().allow_referral == 1 ? "?referral=" + referalCode : '') + "&sgmty=" + btoa(Constants.SELECTED_GAMET)
                            )
                        } else {
                            this.props.history.push({
                                pathname: lineupPath,
                                state: is_desktop ? {
                                    contestData: LobyyData,
                                    fixtureData: FixturedContest
                                } : {
                                    FixturedContest: FixturedContest, LobyyData: LobyyData, resetIndex: 2, isReverseF: isReverseF || false, isSecIn: isSecIn, isShare: true, isPlayingAnnounced
                                }
                            })
                        }
                        let sportId = FixturedContest.sports_id ? FixturedContest.sports_id : sportsId;
                        if (!_isUndefined(sportId)) {
                            ls.set('selectedSports', sportId);
                        }
                        setValue.setAppSelectedSport(sportId);
                    } else {
                        if (responseJson.data.next_step == "login_success") {
                            if (localStorage.getItem('renderUrl')) {
                                this.props.history.push(localStorage.getItem('renderUrl'))
                            }
                            else { 
                                if(user_profile.affiliate_type == "2"){
                                    this.gotoDetails("/affiliate-program", responseJson.data);
                                }else{
                                    this.gotoDetails(getDashboardPath('lobby', Constants.SELECTED_GAMET), responseJson.data);
                                }
                               
                             }
                        } else {
                            if (localStorage.getItem('renderUrl')) {
                                this.props.history.push(localStorage.getItem('renderUrl'))
                            }
                            else { 
                                this.gotoDetails("/", responseJson.data);
                             }
                        }
                    }
                    this.props.actions.setAuth(true)
                } else {
                    WSManager.setTempToken(responseJson.data.Sessionkey);
                    this.gotoDetails("/" + responseJson.data.next_step, responseJson.data);
                }
                if (Utilities.getMasterData().bs_a == 1) {
                    const { is_desktop = false } = this.desktopObject;
                    if (!is_desktop) {
                        this.props.navigatorCheck(true);
                    }
                }
            }
            else {
                Utilities.showToast(responseJson.message, 3000);
            }
            if (Utilities.getMasterData().bs_a == 1) {
                if (!is_desktop) {
                    this.props.navigatorCheck(true);
                }
            }
        })
    }
    goBack = () => {
        this.props.history.goBack();
    }
    ResendOtp = () => {
        if (!this.state.posting) {
            this.setState({ posting: true });
            const { data } = this.props.location.state.nextStepData;
            let param = {
                "phone_no": data.user_profile.phone_no,
                "phone_code": data.user_profile.phone_code,
                "device_type": Utilities.getDeviceType(),
                "device_id": WSC.deviceID,
                "otp_hash": ls.get('otp_hash'),
                "hash": this.state.hashValue
            }
            resendPhoneOTP(param).then((responseJson) => {
                this.setState({ posting: false });
                if (responseJson.response_code === WSC.successCode) {
                    this.setState({ dateNow: Date.now() })
                    this.setState({ isCompleted: false, otp: '', isOtpShown: false }, () => {
                        this.setState({ isOtpShown: true, hashValue: responseJson.data.hash })
                    })
                    Utilities.gtmEventFire('otp_sent')
                    Utilities.showToast(responseJson.message, 5000, Images.MOBILE_ICON);
                } else {
                    Utilities.showToast(responseJson.message, 3000, Images.MOBILE_ICON);
                }
            })
        }
    }
    gotoDetails = (path, data) => {
        if(data.next_step != "create-account"){
            polymarketHandling('login', data.Sessionkey)
        }
        let { lineupPath, FixturedContest, LobyyData, facebook_data, google_data, isReverseF, isSecIn, isPlayingAnnounced } = this.props.location.state.nextStepData;
        let nextStepData = {
            data,
            facebook_data: facebook_data,
            google_data: google_data,
            FixturedContest: FixturedContest,
            LobyyData: LobyyData,
            lineupPath: lineupPath,
            isReverseF: isReverseF || false,
            isSecIn: isSecIn,
            isPlayingAnnounced
        };
        this.props.history.push({
            pathname: path,
            state: {
                nextStepData: nextStepData
            }
        })
    }
    checkBrowserISOpera() {
        navigator.userAgent.match(/Opera Mini/i)
        const isOpera = (navigator.userAgent.indexOf("Opera") || navigator.userAgent.indexOf('OPR')) !== -1
        return isOpera;
    }
    renderer = ({ minutes, seconds, completed }) => {
        if (completed) {
            this.setState({ isCompleted: completed })
            return false;
        } else {
            return (
                <span className="timer-resend">
                    <small>{AppLabels.RESEND_IN} </small>
                    {minutes}:{seconds}
                </span>
            );
        }
    };
    goBackLogin =()=>{
        this.props.history.goBack();
    }
    getCurrentDateTime = () => {
        var date = new Date().getDate();
        var month = new Date().getMonth() + 1;
        var year = new Date().getFullYear();
        var hours = new Date().getHours();
        var min = new Date().getMinutes();
        var sec = new Date().getSeconds();
        var cDate = year + '/' + month + '/' + date
            + ' ' + hours + ':' + min + ':' + sec
        return cDate
    }
    render() {
        const {
            otp,
            dateNow,
            isCompleted,
            posting,
            isOtpShown
        } = this.state;
        const { data } = this.props.location.state.nextStepData;
        return (
                    <>
                    <div className="onboarding-left-banner" >
                        <LazyImage
                        src={Utilities.getbrandImg('white-brand-logo-header.webp?v=' + (Utilities.getMasterData().web_ver || '1'))}
                        fallbackSrc={Images.WHITE_BRAND_LOGO}
                        alt=""
                        className='onbrd-left-logo'
                    />
                    </div>
                    <div className="onboarding-right-form login-page-flex">
                        <Helmet titleTemplate={`${MetaData.template} | %s`}>
                            <title>{MetaData.verifymobile.title}</title>
                            <meta name="description" content={MetaData.verifymobile.description} />
                            <meta name="keywords" content={MetaData.verifymobile.keywords}></meta>
                        </Helmet>
                        <div className="registration-header header-wrap">
                            <Row>
                                <Col xs={12} className="text-right">
                                    <span className="header-action" onClick={this.goBack}>
                                        <i className="icon-close" />
                                    </span>
                                </Col>
                            </Row>
                        </div>
                        <form onSubmit={this.onSubmit} className="signup-form" id='verifyMobileForm'>
                            <div className="verification-block desktop-center-block">
                                <div className="fixed-ht">
                                    <Row className='ond-row-main'>
                                        <Col>
                                            <div className="onboarding-page-heading">
                                            <span className="backto-login" onClick={this.goBackLogin}>
                                                <i className="icon-left-arrow" />
                                            </span> {AppLabels.VERIFY_MOBILE}
                                            </div>
                                            <div className="onboarding-page-desc">
                                                {AppLabels.VERIFY_MOBILE_TEXT + OTPSIZE + AppLabels.VERIFY_MOBILE_TEXT1}
                                            </div>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col xs={12} className="text-left send-otp-row">
                                            {
                                                isCompleted ?
                                                    <div className="link-txt " onClick={() => this.ResendOtp()}>
                                                        <i className="icon-stop-watch"></i>
                                                        <span>{AppLabels.RESEND}</span>
                                                    </div>
                                                    :
                                                    <div>
                                                        <i className="icon-stop-watch"></i>
                                                        <Countdown date={dateNow + 30000} renderer={this.renderer} />
                                                    </div>
                                            }
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col xs={12} className='phone-number-style registered-otp-block'>
                                            {
                                                !this.checkBrowserISOpera() ?
                                                    <div className="opt-block">
                                                        {
                                                            isOtpShown &&
                                                            <OtpInput
                                                                autoComplete='off'
                                                                shouldAutoFocus={true}
                                                                containerStyle={"otp-inputs" + (OTPSIZE > 4 ? ' otp-inputs-xsm' : '')}
                                                                value={otp}
                                                                onChange={this.handleOtpChange}
                                                                numInputs={OTPSIZE}
                                                            />
                                                        }
                                                    </div>
                                                    :
                                                    <FormGroup className='input-label-center' controlId="formBasicText" >
                                                        <FloatingLabel
                                                            autoComplete='off'
                                                            styles={inputStyle}
                                                            id='otp'
                                                            maxLength={OTPSIZE}
                                                            name='otp'
                                                            placeholder={AppLabels.ENTER_OTP}
                                                            type='text'
                                                            value={otp}
                                                            onChange={this.otpEnter}
                                                        />
                                                    </FormGroup>
                                            }
                                        </Col>
                                    </Row>
                                </div>
                                <Row className="btm-fixed-submit btm-fixed-submit2">
                                    <Col xs={12} className="text-center">
                                        <button className="submit-otp m-b-15" disabled={!otp || posting} type='submit'>
                                            <i className="icon-next-btn" />
                                        </button>
                                    </Col>
                                </Row>
                                <Row>
                                    <Col xs={12}>
                                        <div className="txt-verify-no">
                                            <p>{AppLabels.OTP_SENT_TO}</p>
                                            <span>+{data.user_profile.phone_code} {data.user_profile.phone_no} </span>
                                            <span className="link-icon" onClick={this.goBack}><i className="icon-edit-line" /></span>
                                        </div>
                                    </Col>
                                </Row>
                            </div>
                        </form>
                    </div>
                    </>
        );
    }
}
export default withRedux(VerifyMobile)