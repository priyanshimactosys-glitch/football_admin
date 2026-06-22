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
import { firebase, firebaseApp } from 'helper/firebaseConfig';

const Verify = ({ t, history, actions, ...props }) => {
    const otpRef = useRef(null);
    const { state = {} } = useLocation()
    console.log('==>state', (state && state.nextStepData && state.nextStepData.data) ? state.nextStepData.data.firebase_phone : 'No Data');
    const isWebView = !!window.ReactNativeWebView;
    const masterData = Utilities.getMasterData();
    const { allow_referral, bs_a, login_flow } = masterData;
    const recaptchaRenderedRef = useRef(false);
    const setupRecaptcha = async () => {
        if (typeof window === "undefined") return null;

        if (window.recaptchaVerifier && recaptchaRenderedRef.current) {
            return window.recaptchaVerifier;
        }

        const container = document.getElementById("recaptcha-container");
        if (!container) return null;

        try {
            window.recaptchaVerifier = new firebase.auth.RecaptchaVerifier(
                "recaptcha-container",
                {
                    size: "normal",
                    callback: () => { console.log("Solved!"); },
                    "expired-callback": () => { resetRecaptcha(); }
                }
            );

            await window.recaptchaVerifier.render();
            recaptchaRenderedRef.current = true;
            return window.recaptchaVerifier;
        } catch (e) {
            console.error("Recaptcha Init Error:", e);
            return null;
        }
    };
    const resetRecaptcha = () => {
        if (window.recaptchaVerifier) {
            try {
                window.recaptchaVerifier.clear();
            } catch (e) { }
            window.recaptchaVerifier = null;
            recaptchaRenderedRef.current = false;
        }
        const container = document.getElementById("recaptcha-container");
        if (container) container.innerHTML = "";
        setupRecaptcha();
    }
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
    const OTPSIZE = 6;
    const [formData, setFormData] = useState(initialFormData)
    const [isCompleted, setIsCompleted] = useState(false)
    const [dateNow, setDateNow] = useState(Date.now());
    const [posting, setPosting] = useState(false);

    const handleClear = () => {
        setFormData(prev => ({ ...prev, otp: '' }))
        setTimeout(() => {

        }, 0);
    };

    const handleOtpChange = (otp) => {
        const regex = /^[0-9\b]+$/;
        if ((otp === '' || regex.test(otp)) && otp.length <= OTPSIZE) {
            setFormData((prev) => ({
                ...prev,
                otp: otp
            }));
        }
    };

    const formatInternationalPhone = (phoneNumber) => {
        phoneNumber = phoneNumber.replace(/\D/g, "");
        if (phoneNumber.length > 10) {
            return phoneNumber.replace(/(\d{2})(\d{5})(\d{5})/, "+$1 $2 $3");
        }
        return phoneNumber.replace(/(\d{3})(\d{3})(\d{4})/, "($1) $2 $3");
    }

    const ResendOtp = async () => {
        if (posting) return;

        resetRecaptcha();

        setPosting(true);
        try {
            const fullPhoneNumber = `+${formData.phone_code.replace('+', '')}${formData.phone_no}`;

            const appVerifier = await setupRecaptcha();
            if (!appVerifier) {
                throw new Error("Recaptcha could not be initialized");
            }

            const confirmationResult = await firebaseApp.auth().signInWithPhoneNumber(fullPhoneNumber, appVerifier);

            window.confirmationResult = confirmationResult;

            setPosting(false);
            setDateNow(Date.now());
            setIsCompleted(false);
            setFormData(prev => ({ ...prev, otp: '' }));

            Utilities.showToast(t("OTP Resent Successfully"), 5000, Images.MOBILE_ICON);

        } catch (error) {
            console.error("Firebase Resend Error:", error);
            setPosting(false);

            resetRecaptcha();

            if (error.code === 'auth/unauthorized-domain') {
                Utilities.showToast("Domain not authorized in Firebase Console!", 5000);
            } else {
                Utilities.showToast(error.message || "Failed to resend OTP", 3000);
            }
        }
    };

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
    const onSubmit = async (e = false) => {
        if (e) e.preventDefault();

        if (posting || formData.otp.length !== OTPSIZE) return;

        setPosting(true);

        try {
            if (login_flow == 0) {
                if (!window.confirmationResult) {
                    Utilities.showToast("Session expired. Please request OTP again.", 3000);
                    setPosting(false);
                    return;
                }
                await window.confirmationResult.confirm(formData.otp);
            }

            const API = login_flow == 0 ? validatePhoneOTP : validateEmailOTP;

            const safeStatePhone = (state && state.nextStepData && state.nextStepData.data)
                ? state.nextStepData.data.firebase_phone
                : '';

            const payload = {
                ...formData,
                phone_no: formData.phone_no || safeStatePhone,
                otp: formData.otp
            };

            const { data, response_code, message } = await API(payload);

            if (response_code === successCode) {
                WSManager.setCookie('_id', data.user_profile.user_unique_id);
                WSManager.setCookie('_nm', data.user_profile.user_name);

                if (data.is_profile_complete === 1) {
                    WSManager.setProfile(data.user_profile);
                    WSManager.setToken(data.Sessionkey);
                    setTimeout(() => { headerProfileUpdate(); }, 10);

                    if (data.next_step === "login_success") {
                        history.push(getDashboardPath('lobby', SELECTED_GAMET));
                    } else {
                        gotoDetails("/" + data.next_step, data);
                    }
                    actions.setAuth(true);
                } else {
                    WSManager.setTempToken(data.Sessionkey);
                    gotoDetails("/" + data.next_step, data);
                }
            } else {
                handleClear();
                Utilities.showToast(message, 3000);
            }
        } catch (error) {
            console.error("Verify Error:", error);
            handleClear();
            Utilities.showToast(error.message || "Invalid OTP", 3000);
        } finally {
            setPosting(false);
        }
    };
    useEffect(() => {
        if (formData.otp.length === OTPSIZE) {
            onSubmit()
        }
    }, [formData.otp])
    const onMessageReceive = (event) => {
        if (event.data == null) { return }
        const message = event.data;
        if (message.action == 'otp_receiver') {
            setFormData((prev) => ({
                ...prev,
                otp: message.otp
            }))

        }
    }
    useEffect(() => {
        Utilities.setScreenName('verifymobile')
        document.addEventListener("keydown", _handleWKeyDown, false);
        window.addEventListener('message', onMessageReceive, false)
        return () => {
            document.removeEventListener("keydown", _handleWKeyDown);
            window.removeEventListener('message', onMessageReceive, false)
        }
    }, [])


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
        subtitle: t("enterOtp", { mobile: login_flow == 0 ? (formatInternationalPhone(formData.phone_code + formData.phone_no) || '--') : t('Email') }),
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
                            containerStyle={"otp-inputs" + (OTPSIZE > 6 ? ' otp-inputs-xsm' : '')}
                            value={formData.otp}
                            onChange={handleOtpChange}
                            numInputs={OTPSIZE}
                            focusStyle={'onb-focus-otp'}
                            placeholder="----"
                            isDisabled={posting}
                        />
                    </div>
                    <div className='mt-3' id="recaptcha-container"></div>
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