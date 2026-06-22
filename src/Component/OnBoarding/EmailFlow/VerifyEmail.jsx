import React from 'react';
import { Row, Col, FormGroup } from 'react-bootstrap';
import { Helmet } from "react-helmet";
import { Utilities } from '../../../Utilities/Utilities';
import { inputStyle } from '../../../helper/input-style';
import ls from 'local-storage';
import FloatingLabel from 'floating-label-react';
import OtpInput from 'react-otp-input';
import WSManager from "../../../WSHelper/WSManager";
import Countdown from 'react-countdown-now';
import MetaData from "../../../helper/MetaData";
import * as WSC from "../../../WSHelper/WSConstants";
import  { AppLabels } from "../../../helper/AppLabels";
import { setValue, OTPSIZE } from '../../../helper/Constants';
import { validateEmailOTP, resendEmailOTP } from '../../../WSHelper/WSCallings';
import Images from '../../../components/images';
import * as Constants from "../../../helper/Constants";
import LazyImage from 'LazyImage';
export default class VerifyEmail extends React.Component {
    constructor(props, context) {
        super(props, context);
        const { hash } = props.location.state.nextStepData.data;
        this.state = {
            otp: '',
            posting: false,
            dateNow: Date.now(),
            isCompleted: false,
            isOtpShown: true,
            hashValue: hash
        };
    }
    UNSAFE_componentWillMount() {
        document.addEventListener("keydown", this._handleKeyDown, false);
        Utilities.setScreenName('verifymobile')
    }
    componentWillUnmount() {
        document.removeEventListener("keydown", this._handleKeyDown);
    }
    _handleKeyDown = (event) => {
        const BACKSPACE = 8;
        const LEFT_ARROW = 37;
        const RIGHT_ARROW = 39;
        const DELETE = 46;
        const ENTER = 13;
        var isValidKey = event.keyCode === ENTER || event.keyCode === BACKSPACE || event.keyCode === LEFT_ARROW || event.keyCode === RIGHT_ARROW || event.keyCode === DELETE;
        if (this && event.target instanceof HTMLInputElement) {
            const regex = /^[0-9\b]+$/;
            if (event.key !== '' && !regex.test(event.key) && !isValidKey) {
                event.preventDefault();
            }
        }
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
    onSubmit = (e) => {
        e.preventDefault();
        this.setState({ posting: true });
        const { facebook_data, google_data, email } = this.props.location.state.nextStepData;
        let device_id = WSC.DeviceToken.getDeviceId();
        let param = {
            "otp": this.state.otp,
            "email": email,
            "facebook_access_token": facebook_data ? facebook_data.accessToken : '',
            "facebook_id": facebook_data ? facebook_data.id : '',
            "google_access_token": google_data ? google_data.getAuthResponse().id_token : '',
            "google_id": google_data ? google_data.getId() : '',
            "device_type": Utilities.getDeviceType(),
            "device_id": device_id,
            "hash": this.state.hashValue
        }
        if (WSManager.getAffiliatCode()) {
            param['affcd'] = WSManager.getAffiliatCode();
        }
        validateEmailOTP(param).then((responseJson) => {
            this.setState({ posting: false });
            if (responseJson.response_code === WSC.successCode) {
                try {
                    function extractTextBeforeAt(email) {
                        const match = email.match(/^([^@]+)/);
                        return match ? match[1] : null;
                    }
                    if (responseJson.data.user_profile.is_new == 1) {
                        const user_unique_id = extractTextBeforeAt(email);
                        Utilities.gtmEventFire('registration', {
                            'user_unique_id': `${this.generateRandomString(3)}-${this.generateRandomString(5)}-${user_unique_id}`
                        })
                    }
                } catch (error) {}
                WSManager.googleTrack(WSC.GA_PROFILE_ID, 'login');
                if (device_id && device_id !== '') {
                    ls.set('isDeviceTokenUpdated', true);
                }
                WSManager.setCookie('_id', responseJson.data.user_profile.user_unique_id)
                WSManager.setCookie('_nm', responseJson.data.user_profile.user_name)
                if (responseJson.data.is_profile_complete === 1) {
                    WSManager.setProfile(responseJson.data.user_profile);
                    WSManager.setToken(responseJson.data.Sessionkey);
                    let { lineupPath, FixturedContest, LobyyData, joinContest, isSecIn, isPlayingAnnounced } = this.props.location.state.nextStepData;
                    let referalCode = WSManager.getUserReferralCode();
                    if (joinContest) {
                        if (Constants.SELECTED_GAMET == Constants.GameType.LiveQuiz) {
                            this.props.history.push('/live-quiz-contest/' + LobyyData.contest_unique_id + (Utilities.getMasterData().allow_referral == 1 ? "?referral=" + referalCode : '') + "&sgmty=" + btoa(Constants.SELECTED_GAMET)
                            )
                        }else{
                        this.props.history.push({
                            pathname: lineupPath,
                            state: {
                                FixturedContest: FixturedContest, LobyyData: LobyyData, resetIndex: 2, isSecIn: isSecIn, isPlayingAnnounced
                            }
                        })
                    }
                        ls.set('selectedSports', FixturedContest.sports_id);
                        setValue.setAppSelectedSport(FixturedContest.sports_id);
                    } else {
                        this.gotoDetails("/", responseJson.data);
                    }
                    this.props.actions.setAuth(true)
                } else {
                    WSManager.setTempToken(responseJson.data.Sessionkey);
                    this.gotoDetails("/" + responseJson.data.next_step, responseJson.data);
                }
            } else {
                Utilities.showToast(responseJson.message, 3000);
            }
        })
    }
    goBack = () => {
        this.props.history.goBack();
    }
    goBackLogin =()=>{
        this.props.history.goBack();
    }
    ResendOtp = () => {
        if (!this.state.posting) {
            const { email } = this.props.location.state.nextStepData;
            let param = {
                "email": email,
                "device_type": Utilities.getDeviceType(),
                "device_id": WSC.deviceID,
                "hash": this.state.hashValue
            }
            this.setState({ posting: true });
            resendEmailOTP(param).then((responseJson) => {
                this.setState({ posting: false });
                if (responseJson.response_code === WSC.successCode) {
                    this.setState({ dateNow: Date.now() })
                    this.setState({ isCompleted: false, otp: '', isOtpShown: false }, () => {
                        this.setState({ isOtpShown: true, hashValue: responseJson.data.hash })
                    })
                    Utilities.showToast(responseJson.message, 5000, Images.EMAIL_ICON);
                }
            })
        }
    }
    gotoDetails = (path, data) => {
        let { lineupPath, FixturedContest, LobyyData, facebook_data, google_data, joinContest, isReverseF } = this.props.location.state.nextStepData;
        if (path === '/create-account') {
            path = '/create-account'
        }
        let nextStepData = {
            data:data,
            facebook_data: facebook_data,
            google_data: google_data,
            FixturedContest: FixturedContest,
            LobyyData: LobyyData,
            lineupPath: lineupPath,
            next_step: path,
            joinContest:joinContest,
            phone_no: data.user_profile.phone_no,
            isReverseF: isReverseF
        }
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
    render() {
        const {
            otp,
            dateNow,
            isCompleted,
            posting,
            isOtpShown
        } = this.state;
        const { data, email } = this.props.location.state.nextStepData;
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
                        <form onSubmit={this.onSubmit} className="signup-form" id='verifyEmailForm'>
                            <div className="verification-block desktop-center-block">
                                <div className="fixed-ht">
                                    <Row className='ond-row-main'>
                                        <Col>
                                            <div className="onboarding-page-heading">
                                            <span className="backto-login" onClick={this.goBackLogin}>
                                                <i className="icon-left-arrow" />
                                            </span>{AppLabels.VERIFY_EMAIL}
                                            </div>
                                            <div className="onboarding-page-desc">
                                                {AppLabels.PASSWORD_TEXT + OTPSIZE + AppLabels.PASSWORD_TEXT1 + AppLabels.PASSWORD_TEXT2}
                                            </div>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col xs={12} className="text-left send-otp-row">
                                            {
                                                isCompleted ?
                                                    <div className="link-txt" onClick={() => this.ResendOtp()}>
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
                                            {!this.checkBrowserISOpera() ?
                                                <div className="opt-block">
                                                    {
                                                        isOtpShown &&
                                                        <OtpInput
                                                            autoComplete='off'
                                                            shouldautofocus={true}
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
                                <Row>
                                    <Col xs={12} className="text-center btm-fixed-submit btm-fixed-submit2">
                                        <button className="submit-otp m-b-15" disabled={!otp || posting} type='submit'>
                                            <i className="icon-next-btn" />
                                        </button>
                                    </Col>
                                </Row>
                                <Row>
                                    <Col xs={12}>
                                        <p className="txt-verify-no">
                                            <p>{AppLabels.OTP_SENT_TO}</p>
                                            <span> {email ? email : (data && data.user_profile) && data.user_profile.phone_no} </span>
                                            <span className="link-icon" onClick={this.goBack}><i className="icon-edit-line" /></span>
                                        </p>
                                    </Col>
                                </Row>
                            </div>
                        </form>
                    </div>
                    </>
        );
    }
}