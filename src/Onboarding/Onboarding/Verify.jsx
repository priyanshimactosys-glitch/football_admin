import React, { useEffect, useRef, useState } from 'react';
import Style from './onb.module.css'
import OnbHOC from './OnbHOC';
import { OtpInput } from 'reactjs-otp-input';

import { _handleWKeyDown, _isEmpty, _isUndefined, getDashboardPath, headerProfileUpdate, sendMessageToApp, Utilities } from 'Utilities/Utilities';
import { Col, Row } from 'react-bootstrap';
import ls from 'local-storage';
import { withRedux } from 'ReduxLib';
import { deviceID, DeviceToken, successCode } from 'WSHelper/WSConstants';
import { useLocation } from 'react-router-dom';
import WSManager from 'WSHelper/WSManager';
import { resendEmailOTP, resendPhoneOTP, validateEmailOTP, validatePhoneOTP } from 'WSHelper/WSCallings';
import { GameType, SELECTED_GAMET, setValue } from 'helper/Constants';
import Images from 'components/images';
import { polymarketHandling } from 'PolyMarket/PolyUtils';
import Countdown from 'react-countdown-now';
import moment from 'moment';

const Verify = ({ t, history, actions, ...props }) => {
    const otpRef = useRef(null);
    const { state = {} } = useLocation()
    const isWebView = !!window.ReactNativeWebView;
    const masterData = Utilities.getMasterData();
    const { allow_referral, bs_a, login_flow } = masterData;
    const initialFormData = {
        "otp": '',
        "phone_no": '',
        "hash": '',

        "phone_code": '',

        "facebook_access_token": '',
        "facebook_id": '',
        "google_access_token": '',
        "google_id": '',

        "device_type": Utilities.getDeviceType(),
        "device_id": isWebView ? DeviceToken.getDeviceId() : deviceID,
        ...(isWebView ? { "install_date": moment.utc().format('YYYY/MM/DD HH:mm:ss') } : {}),
        ...(WSManager.getAffiliatCode() ? { "affcd": WSManager.getAffiliatCode() } : {})

    }
    const OTPSIZE = 4;
    const [formData, setFormData] = useState(initialFormData)
    const [isCompleted, setIsCompleted] = useState(false)
    const [dateNow, setDateNow] = useState(Date.now());
    const [posting, setPosting] = useState(false);

    const handleClear = () => {
        setFormData(prev => ({...prev, otp: ''}))
        // Focus the first input after a brief delay
        setTimeout(() => {

        }, 0);
    };

    const handleOtpChange = (otp) => {
        const regex = /^[0-9\b]+$/;
        if (otp === '' || regex.test(otp)) {
            setFormData((prev) => ({
                ...prev,
                otp: otp
            }))
        }
    }

    const formatInternationalPhone = (phoneNumber) => {
        phoneNumber = phoneNumber.replace(/\D/g, "");
        if (phoneNumber.length > 10) {
            return phoneNumber.replace(/(\d{2})(\d{5})(\d{5})/, "+$1 $2 $3");
        }
        return phoneNumber.replace(/(\d{3})(\d{3})(\d{4})/, "($1) $2 $3");
    }

    const ResendOtp = () => {
        if (posting) return;
        setPosting(true);
        const {
            facebook_access_token,
            facebook_id,
            google_access_token,
            google_id,

            ...param
        } = formData
        const API = login_flow == 0 ? resendPhoneOTP : resendEmailOTP;
        API({ 
            ...param,
            ...(login_flow == 0 ? {
                phone_code: param.phone_code.replace('+', ''),
                otp_hash: ls.get('otp_hash')
            }: {

            })
            
        }).then(({ response_code, data, message, ...res }) => {
            setPosting(false);
            if (response_code === successCode) {
                setDateNow(Date.now())
                setIsCompleted(false)
                setFormData((prev) => ({
                    ...prev,
                    otp: '',
                    hash: data.hash
                }))
                Utilities.gtmEventFire('otp_sent')
                Utilities.showToast(message, 5000, (login_flow == 0 ? Images.MOBILE_ICON : Images.EMAIL_ICON));
            } else {
                Utilities.showToast(message, 3000, (login_flow == 0 ? Images.MOBILE_ICON : Images.EMAIL_ICON));
            }
        })
    }

    const gotoDetails = (path, data) => {
        if (data.next_step != "create-account") {
            polymarketHandling('login', data.Sessionkey)
        }
        let { lineupPath, FixturedContest, LobyyData, facebook_data, google_data, isReverseF, isSecIn, isPlayingAnnounced, phone_code } = state.nextStepData;
        let nextStepData = {
            data,
            facebook_data: facebook_data,
            google_data: google_data,
            FixturedContest: FixturedContest,
            LobyyData: LobyyData,
            lineupPath: lineupPath,
            isReverseF: isReverseF || false,
            isSecIn: isSecIn,
            isPlayingAnnounced,
            phone_code: phone_code || ''
        };
        history.push({
            pathname: path,
            state: {
                nextStepData: nextStepData
            }
        })
    }
    const generateRandomString = (length) => {
        const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890';
        let randomString = '';
        for (let i = 0; i < length; i++) {
            const randomIndex = Math.floor(Math.random() * characters.length);
            randomString += characters.charAt(randomIndex);
        }
        return randomString;
    };
    const onSubmit = (e = false) => {
        if (e) {
            e.preventDefault();
        }
        setPosting(true)
        const { user_profile } = state.nextStepData.data;

        const API = login_flow == 0 ? validatePhoneOTP : validateEmailOTP;
        const { email, ...params} = formData
        const { phone_no, phone_code, ...emailParams} = formData

        API(login_flow == 0 ? params : emailParams).then(({ data, response_code, message }) => {
            setPosting(false)
            if (response_code === successCode) {
                try {
                    function extractTextBeforeAt(email) {
                        const match = email.match(/^([^@]+)/);
                        return match ? match[1] : null;
                    }

                    if (data.user_profile.is_new == 1) {
                        const user_unique_id = login_flow == 0 ? user_profile.phone_no.substring(4, 10) : extractTextBeforeAt(formData.email);
                        Utilities.gtmEventFire('registration', {
                            'user_unique_id': `${generateRandomString(3)}-${generateRandomString(5)}-${user_unique_id}`
                        })
                    }
                } catch (error) { }
                if (formData.device_id != '') {
                    ls.set('isDeviceTokenUpdated', true);
                }
                WSManager.setCookie('_id', data.user_profile.user_unique_id)
                WSManager.setCookie('_nm', data.user_profile.user_name)
                if (data.is_profile_complete === 1) {
                    WSManager.setProfile(data.user_profile);
                    WSManager.setToken(data.Sessionkey);
                    setTimeout(() => {
                        headerProfileUpdate()
                    }, 10)

                    sendMessageToApp({
                        action: 'login',
                        attribute: data.user_profile,
                        targetFunc: 'login'
                    });
                    Utilities.gtmEventFire('login', {
                        'user_id': data.user_profile.user_unique_id,
                        'user_name': data.user_profile.user_name
                    }, true)

                    const { lineupPath, FixturedContest, LobyyData, joinContest, sportsId, isReverseF, isSecIn, isPlayingAnnounced } = state.nextStepData;
                    const referalCode = WSManager.getUserReferralCode();

                    if (joinContest) {
                        if (SELECTED_GAMET == GameType.LiveQuiz) {
                            history.push('/live-quiz-contest/' + LobyyData.contest_unique_id + (allow_referral == 1 ? "?referral=" + referalCode : '') + "&sgmty=" + btoa(SELECTED_GAMET)
                            )
                        } else {
                            history.push({
                                pathname: lineupPath,
                                state: {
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
                        if (data.next_step == "login_success") {
                            if (localStorage.getItem('renderUrl')) {
                                history.push(localStorage.getItem('renderUrl'))
                            }
                            else {
                                if (user_profile.affiliate_type == "2") {
                                    gotoDetails("/affiliate-program", data);
                                } else {
                                    gotoDetails(getDashboardPath('lobby', SELECTED_GAMET), data);
                                }
                            }
                        } else {
                            if (localStorage.getItem('renderUrl')) {
                                history.push(localStorage.getItem('renderUrl'))
                            }
                            else {
                                gotoDetails("/", data);
                            }
                        }
                    }
                    actions.setAuth(true)
                } else {
                    WSManager.setTempToken(data.Sessionkey);
                    gotoDetails("/" + data.next_step, data);
                }
                if (bs_a == 1) {
                    props.navigatorCheck(true);
                }

            } else {
                handleClear()
                Utilities.showToast(message, 3000);
            }

            if (Utilities.getMasterData().bs_a == 1) {

                props.navigatorCheck(true);
            }
        })
    }

    const onMessageReceive = (event) => {
        if (event.data == null) { return }
        const message = event.data;
        if (message.action == 'otp_receiver') {
            setFormData((prev) => ({
                ...prev,
                otp: message.otp
            }))
            setTimeout(() => {
                onSubmit()
            }, 500);
        }
    }
    // LifeCycle(s)
    useEffect(() => {
        Utilities.setScreenName('verifymobile')
        document.addEventListener("keydown", _handleWKeyDown, false);
        window.addEventListener('message', onMessageReceive, false)
        return () => {
            document.removeEventListener("keydown", _handleWKeyDown);
            window.removeEventListener('message', onMessageReceive, false)
        }
    }, [])
    useEffect(() => {
        if (formData.otp.length === OTPSIZE) {
            onSubmit()
        }
    }, [formData.otp])

    const renderer = ({ seconds, completed }) => {
        if (completed) {
            setIsCompleted(completed)
            return false;
        } else {
            return (
                <>{seconds} {t('Seconds')}</>
            );
        }
    };


    useEffect(() => {
        if (state.nextStepData) {
            const { hash, user_profile = {} } = state.nextStepData.data
            const { facebook_data, google_data, email } = state.nextStepData;

            setFormData((prev) => ({
                ...prev,
                "hash": hash,
                "phone_no": user_profile.phone_no || '',
                "phone_code": user_profile.phone_code || '',
                "email": email,
                "facebook_access_token": facebook_data ? facebook_data.accessToken : '',
                "facebook_id": facebook_data ? facebook_data.id : '',
                "google_access_token": google_data ? google_data.accessToken : '',
                "google_id": google_data ? google_data.id : '',
            }))

        } else {
            history.push('/signup')
        }
    }, [state])

    const OnbHOCProps = {
        title: t('Almost There!'),
        subtitle: t("enterOtp", { mobile: login_flow == 0 ? (formatInternationalPhone(formData.phone_code + formData.phone_no) || '--') : t('Email') } ),
        onBack: () => history.goBack()
    }

    useEffect(() => {
        if (formData.otp.length === OTPSIZE) {
            try {
                otpRef.current.focusInput(0)
            } catch (error) { }
        }
    }, [otpRef, formData.otp])
    
    return (
        <OnbHOC {...OnbHOCProps}>
            <Row>
                <Col xs={12}>
                    <div className="otp-input-wrap onb">
                        <OtpInput ref={otpRef}
                            isInputNum
                            autoComplete='off'
                            shouldAutoFocus={true}
                            containerStyle={"otp-inputs" + (OTPSIZE > 4 ? ' otp-inputs-xsm' : '')}
                            value={formData.otp}
                            onChange={handleOtpChange}
                            numInputs={OTPSIZE}
                            focusStyle={'onb-focus-otp'}
                            placeholder="----"
                            isDisabled={posting}
                        />
                    </div>
                </Col>
                <Col xs={12} className="m-t-30 text-center col-666 ">
                    {t("Didn't receive OTP?")} {' '}
                    {
                        (isCompleted) ?
                            <a className={`${Style.link_style} font-weight-medium`} onClick={ResendOtp}>{t('Resend OTP')}</a>
                            :
                            <>
                               {t('Resent in')} {' '} <b className='col-333'><Countdown date={dateNow + 30000} renderer={renderer} /></b>
                            </>
                    }
                </Col>
                <Col xs={12} className="m-t-60 text-center d-flex justify-content-center align-items-center fs-16 col-333">
                    {
                        posting ?
                            <div className={Style.loader} />
                            :
                            <>
                                {
                                    login_flow == 0 ?
                                    formatInternationalPhone(formData.phone_code + formData.phone_no)
                                    :
                                    formData.email
                                }
                                <i className={`icon-edit-line ${Style.edit_icn}`} onClick={history.goBack} />
                            </>
                    }
                </Col>
            </Row>
        </OnbHOC>
    )
}
export default withRedux(Verify);