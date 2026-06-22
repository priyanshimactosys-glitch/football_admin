import React, { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import Style from './onb.module.css'
import OnbHOC from './OnbHOC';
import { checkFlow, sendMessageToApp, SessionStorage, Utilities } from 'Utilities/Utilities';
import { Button, Col, OverlayTrigger, Row, Tooltip } from 'react-bootstrap';
import _ from 'lodash'
import ls from 'local-storage';

import PhoneInput from 'react-phone-input-2'
import { withRedux } from 'ReduxLib';
import { deviceID, DeviceToken, successCode, UserLatLong } from 'WSHelper/WSConstants';

import { useLocation } from 'react-router-dom';
import WSManager from 'WSHelper/WSManager';
import { getBannedStats, userLogin } from 'WSHelper/WSCallings';
import { setValue } from 'helper/Constants';
import SocialLogin from './SocialLogin';
import { Trans } from 'react-i18next';
import Validation from 'helper/Validation';
import FloatingInput from './FloatingInput';
import { firebase, firebaseApp } from 'helper/firebaseConfig';

const ReactCaptcha = lazy(() => import('Component/CustomComponent/ReactCaptcha'));

const Login = ({ t, ...props }) => {
    const { REACT_APP_CAPTCHA_ENABLE, REACT_APP_NAME } = process.env
    const location = useLocation();

    const masterData = Utilities.getMasterData();
    const { login_data, bs_a, bs_tm, a_age_limit, login_flow } = masterData;
    const [single_country, country_code, country_initial] = login_data.split('_');  // [SingleCountry]_[CountryCode]_[CountryIni]_[CountryID]
    const CountryInitial = _.lowerCase(country_initial)
    const isWebView = !!window.ReactNativeWebView;

    const [isWelcomeOff, setWelcomeOff] = useState(SessionStorage.get('get_started') == 1 ? '1' : '0')
    const [posting, setPosting] = useState(false)
    const [isChecked, setChecked] = useState((a_age_limit == 1 || bs_a == 1) ? false : true)
    const [isNotSocial, setIsSocial] = useState(true);
    const [socialData, setSocialData] = useState([]);
    const [BannedState, setBannedState] = useState(null);

    const recaptchaVerifierRef = useRef(null);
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
            recaptchaRenderedRef.current = true; // Mark as rendered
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
    };
    useEffect(() => {
        if (login_flow == 0) {
            setupRecaptcha();
        }

        return () => {
            if (window.recaptchaVerifier) {
                try {
                    window.recaptchaVerifier.clear();
                } catch (e) {
                    console.log("Cleanup error", e);
                }
                window.recaptchaVerifier = null;
                recaptchaRenderedRef.current = false;
            }
        };
    }, [login_flow]); 

    const initialFormData = {
        email: '',
        phone_no: '',
        phone_code: '',
        device_type: Utilities.getDeviceType(),
        device_id: isWebView ? DeviceToken.getDeviceId() : deviceID,
        otp_hash: ls.get('otp_hash') || '',
        ...Utilities.getCpSession(),
    }
    const [form, setForm] = useState(initialFormData)


    // Method(s)
    const handleChange = (e, country) => {
        if (login_flow == 0) {
            setForm(prev => ({ ...prev, phone_no: e, phone_code: country.dialCode }))
        } else if (e.target) {
            const { name, value } = e.target;
            setForm(prev => ({ ...prev, [name]: value }))
        }
    }

    const handleClear = () => {
        setForm(prev => {
            const updated = { ...prev, 'phone_no': prev.phone_code }
            return updated
        })
    }
    const clearPhoneNo = (phone_no) => {
        if (!phone_no || !form.phone_code) return phone_no;
        return phone_no.startsWith(form.phone_code)
            ? phone_no.slice(form.phone_code.length)
            : phone_no;
    };
    const setUserLatLongTrigerDuration = (data) => {
        const currentTime = Math.round(Date.now() / 1000);
        const latlongtimeMain = ls.get('latlongtimeMain');

        const shouldUpdate = latlongtimeMain == null || parseFloat(currentTime) > parseFloat(latlongtimeMain);

        if (shouldUpdate) {
            const nextTriggerTime = bs_tm ? parseInt(bs_tm, 10) : 0;
            const expiredTime = currentTime + (nextTriggerTime * 60);

            ls.set('latlongtimeMain', expiredTime);

            const latlong = data.lat + ',' + data.longi;
            const encodedData = btoa(latlong);
            UserLatLong.setLatLONG(encodedData);
            ls.set('encodedLatLong', encodedData);
        }
    };
    const getUserLatLongWeb = () => {
        if (!navigator.geolocation) {
            return;
        }
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const data = {
                    lat: position.coords.latitude,
                    longi: position.coords.longitude
                };
                setUserLatLongTrigerDuration(data);
            },
            (error) => {
                ls.set('encodedLatLong', 0);
            },
            {
                enableHighAccuracy: true,
                timeout: 20000,
                maximumAge: 1000
            }
        );
    };
    const gotoDetails = (data, flow_type) => {

        data['next_step'] = login_flow == 0 ? 'verify' : data.next_step == 'otp' ? 'verify' : 'password';
        data['flow_type'] = flow_type;

        let nextStepData = {
            data: data || '',
            email: form.email,
            facebook_data: socialData.facebook_data || null,
            google_data: socialData.google_data || null,
            phone_code: form.phone_code != '' ? form.phone_code : country_code
        };

        if (location.state) {
            const {
                lineupPath,
                FixturedContest,
                LobyyData,
                joinContest,
                sportsId,
                isReverseF,
                isSecIn,
                isPlayingAnnounced
            } = location.state;

            nextStepData = {
                data: data || '',
                phone_code: form.phone_code || '',
                email: form.email || '',
                facebook_data: socialData.facebook_data || null,
                google_data: socialData.google_data || null,
                joinContest: joinContest || '',
                lineupPath: lineupPath || '',
                FixturedContest: FixturedContest || '',
                LobyyData: LobyyData || '',
                sportsId: sportsId,
                isReverseF: isReverseF || false,
                isSecIn: isSecIn,
                isShare: true,
                isPlayingAnnounced: isPlayingAnnounced
            };
        }
        props.history.push(checkFlow(nextStepData));
    };

    const handelNativeData = (e) => {
        const data = e.data;
        if (!data) return;

        const { action, type, token } = data;
        if (action === 'push' && type === 'deviceid') {
            DeviceToken.setDeviceId(token);
        } else if (action === 'latLong' && type === 'deviceLatLong') {
            setUserLatLongTrigerDuration(data);
        }
    }

    const getBannedStateList = () => {
        const bsList = ls.get('bslist');
        const bslistTime = ls.get('bslistTime');
        const minutes = bslistTime ? Utilities.minuteDiffValue(bslistTime) : 0;
        const hours = Math.floor(minutes / 60);

        const updateBanState = (bannedData) => {
            setBannedState(bannedData)

            masterData['banned_state'] = bannedData;
            const banStates = Object.keys(bannedData || {});
            setValue.setBanStateEnabled(banStates.length > 0);

            Utilities.setMasterData(masterData);
        };

        if (bsList && hours < 2) {
            updateBanState(bsList);
        } else {
            getBannedStats().then((responseJson) => {
                if (responseJson.response_code === successCode) {
                    const bannedData = responseJson.data;

                    updateBanState(bannedData);

                    ls.set('bslist', bannedData);
                    ls.set('bslistTime', { date: Date.now() });
                }
            }).catch(() => {

            });
        }
    }

    const onCaptchaChange = (value) => {
        setForm(prev => ({ ...prev, token: value }))
    }

    // const onSubmit = async (e) => {
    //     e.preventDefault();
    //     if (posting) return;
    //     // ... basic validation checks ...

    //     setPosting(true);
    //     try {
    //         const fullPhoneNumber = `+${form.phone_code}${clearPhoneNo(form.phone_no)}`;

    //         // Ensure appVerifier exists before calling signIn
    //         const appVerifier = await setupRecaptcha();
    //         if (!appVerifier) {
    //             throw new Error("Recaptcha could not be initialized");
    //         }

    //         const confirmationResult = await firebaseApp
    //             .auth()
    //             .signInWithPhoneNumber(fullPhoneNumber, appVerifier);

    //         window.confirmationResult = confirmationResult;
    //         // ... success flow ...
    //         gotoDetails({ firebase_phone: fullPhoneNumber, is_user_exist: 1 }, "login");

    //     } catch (error) {
    //         console.error("OTP Error:", error);
    //         Utilities.showToast(error.message || "OTP send failed", 5000);

    //         // CRITICAL: Reset recaptcha on error so user can try again
    //         resetRecaptcha();
    //     } finally {
    //         setPosting(false);
    //     }
    // };
    const onSubmit = async (e) => {
        e.preventDefault();
        if (posting) return;

        if (!form.phone_code || !clearPhoneNo(form.phone_no)) {
            Utilities.showToast("Please enter valid phone number", 3000);
            return;
        }

        setPosting(true);

        const params = {
            ...form,
            phone_no: clearPhoneNo(form.phone_no),
            phone_code: form.phone_code,
        };

        const { phone_no, phone_code, otp_hash, ...emailParams } = form;

        try {
            const responseJson = await userLogin(login_flow == 0 ? params : emailParams);

            if (responseJson.response_code !== successCode) {
                Utilities.showToast(responseJson.global_error || responseJson.message, 5000);
                setPosting(false);
                return;
            }

            const fullPhoneNumber = `+${form.phone_code}${clearPhoneNo(form.phone_no)}`;

            const appVerifier = await setupRecaptcha();
            if (!appVerifier) {
                throw new Error("Recaptcha could not be initialized");
            }

            const confirmationResult = await firebaseApp
                .auth()
                .signInWithPhoneNumber(fullPhoneNumber, appVerifier);

            window.confirmationResult = confirmationResult;

            let flow_type =
                responseJson.data && responseJson.data.is_user_exist == 0
                    ? "signup"
                    : "login";

            Utilities.gtmEventFire("otp_sent");

            gotoDetails(
                {
                    ...responseJson.data,
                    firebase_phone: fullPhoneNumber,
                },
                flow_type
            );
        } catch (error) {
            console.error("OTP/Login Error:", error);
            Utilities.showToast(error.message || "Something went wrong", 5000);

            resetRecaptcha();
        } finally {
            setPosting(false);
        }
    };
    const gotoTnC = () => {
        SessionStorage.set('_mbn', form.phone_no)
        props.history.push('/terms-condition')
    }

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const affcd = params.get('affcd');
        const referral = params.get('referral');

        if (affcd) WSManager.setAffiliatCode(affcd);
        if (referral) WSManager.setReferralCode(referral);

        Utilities.setScreenName('signup')


        // Webview Trigger 
        if (isWebView) {
            sendMessageToApp({
                action: 'back',
                targetFunc: 'back',
                type: true
            });

            setTimeout(() => {
                sendMessageToApp({
                    action: 'push',
                    targetFunc: 'push',
                    type: 'deviceid'
                });
            }, 300);
        }

    }, [location.search]);

    useEffect(() => {
        const isBsEnabled = bs_a && bs_a == '1';

        // 1. If not WebView and bs_a is enabled
        if (!isWebView && isBsEnabled) {
            getUserLatLongWeb();
        }

        // 2. Handle iOS app logout locale
        if (WSManager.getIsIOSApp() && isWebView) {
            const defLang = WSManager.getAppLang();
            sendMessageToApp({
                action: 'back',
                locale: defLang,
                targetFunc: 'handleLogoutReceived'
            })
        }

        // 3. Handle native data (if WebView)
        if (isWebView) {
            window.addEventListener('message', handelNativeData);
        }

        // 4. Fetch banned state list
        getBannedStateList();

        return () => {
            if (isWebView) {
                window.removeEventListener('message', handelNativeData)
                sendMessageToApp({
                    action: 'back',
                    type: false,
                })
            }
        }
    }, []);

    useEffect(() => {
        setIsSocial(_.isEmpty(socialData))
    }, [socialData]);
    useEffect(() => {
        if (location.state) {
            getStarted()
        }
    }, [location.state]);

    const bannedStates = useMemo(() => {
        if (!BannedState) return []
        const banStates = Object.values(BannedState || {});
        return banStates;
    }, [BannedState])

    const isFormValid = useMemo(() => {
        return login_flow == 0 ? (Utilities.isValidPhoneNumber('+' + form.phone_no) || false) : Validation.validate('email', form.email) === 'success'
    }, [form])

    const getStarted = () => {
        setWelcomeOff(true)
        SessionStorage.set('get_started', 1)
    }


    const OnbHOCProps = {
        isWelcomeOff: isWelcomeOff,
        setWelcomeOff: getStarted,
        title: isNotSocial ? t('Login/Register') : t('Your Mobile Number'),
        subtitle: isNotSocial ? t("Let's get you started") : t("Mobile number used for contact"),
        isNotSocial,
        // onBack: () => [setWelcomeOff(false), SessionStorage.remove('get_started')]
    }
    return (
        <OnbHOC {...OnbHOCProps}>
            <form onSubmit={onSubmit} id='mobileLoginForm'>
                <Row>
                    {
                        login_flow == 0 &&
                        <Col xs={12}>
                            <label className={Style['form-control']}>
                                <PhoneInput
                                    inputProps={{
                                        name: 'phone',
                                        required: true,
                                        tabIndex: 1
                                    }}
                                    country={CountryInitial}
                                    preferredCountries={[country_code]}
                                    enableSearch={true}
                                    disableSearchIcon={true}
                                    countryCodeEditable={false}
                                    autoFormat={false}
                                    disableDropdown={single_country == 1}
                                    placeholder=' '
                                    specialLabel=""
                                    inputClass="input gray_phone_input"
                                    containerClass="phone_input"
                                    dropdownClass="onb-flag-dropdown"

                                    value={form.phone_no}
                                    onChange={handleChange}
                                />
                                <span className={`${Style['lbl']} ${Style.up} `}>{t('Mobile Number')}</span>
                                {
                                    clearPhoneNo(form.phone_no).length > 0 ?
                                        <i className={`icon-ot-cancel ${Style.clear_icn} ${Style.shown}`} onClick={handleClear} />
                                        :
                                        <i className={`icon-mobile ${Style.in_icon}`} />
                                }
                            </label>
                            <div id="recaptcha-container" style={{ marginBottom: 12 }} />
                        </Col>

                    }
                    {
                        login_flow == 1 &&
                        <Col xs={12}>
                            <FloatingInput
                                className='m-0'
                                name="email"
                                id="email"
                                label={`${t("Email Address")}`}
                                type="email"
                                value={form.email}
                                onChange={handleChange}
                                iconClass='icon-mail'
                                isGray
                            />
                        </Col>
                    }
                    {
                        isNotSocial && (a_age_limit == 1 || bs_a == 1) &&
                        <Col xs={12}>
                            <div className={`${Style.Consent} ${login_flow == 0 ? '' : 'mt-0'}`}>
                                <input id="ConsentCheckbox" type="checkbox" value={isChecked} onChange={() => setChecked(prev => !prev)} tabIndex={2} />
                                <label htmlFor="ConsentCheckbox" className={Style.checkbox} />
                                <abbr>
                                    <label htmlFor="ConsentCheckbox" className='d-inline'>
                                        {
                                            a_age_limit == 1 ?
                                                <>
                                                    {t('I certify that I am above {{AGE_LIMIT}} years', { AGE_LIMIT: 18 })}
                                                    {
                                                        (bs_a == 1 && bannedStates.length > 0) &&
                                                        <>{' '}{t('and')}{' '}</>
                                                    }
                                                </>
                                                :
                                                <>
                                                    {
                                                        (bs_a == 1 && bannedStates.length > 0) &&
                                                        <>{t('I')}{' '}</>
                                                    }
                                                </>
                                        }
                                        {
                                            (bs_a == 1 && bannedStates.length > 0) &&
                                            <>
                                                {t('confirm that I am not a resident of')}{' '}
                                                {bannedStates.slice(0, bannedStates.length > 5 ? 5 : bannedStates.length).join(', ')}
                                            </>
                                        }
                                    </label>
                                    {
                                        (bs_a == 1 && bannedStates.length > 0) &&
                                        <>
                                            {bannedStates.length > 5 && <OverlayTrigger rootClose trigger={['click']} placement="bottom" overlay={
                                                <Tooltip id="tooltip" className="tooltip-featured">
                                                    <strong>{bannedStates.slice(5, bannedStates.length).join(', ')}</strong>
                                                </Tooltip>
                                            }><i style={{ padding: 3, fontSize: 12 }} className="icon-info" onClick={(event) => event.stopPropagation()} /></OverlayTrigger>}
                                        </>
                                    }
                                </abbr>
                            </div>
                        </Col>
                    }
                    <Col xs={12}>
                        <Button type="submit" bsStyle="primary" className={`${Style.btn} m-t-30 m-b-15`} block
                            disabled={
                                !(isFormValid && (isChecked || !isNotSocial)) ||
                                posting
                            }
                            tabIndex={3}>{t('Continue')}</Button>
                    </Col>
                </Row>
            </form>
            {
                isNotSocial &&
                <Row>
                    <Col xs={12} className="text-center col-666 mt-2">
                        <Trans
                            i18nKey="agreementText"
                            values={{ APP_NAME: REACT_APP_NAME }}
                            components={[
                                <a onClick={gotoTnC} className={Style.link_style} />
                            ]}
                        />
                    </Col>
                    <Col xs={12} className="text-center">
                        <SocialLogin {...{ ...props, setSocialData }} />
                    </Col>
                    {/* 
                    <Col xs={12}>
                        {
                            REACT_APP_CAPTCHA_ENABLE == 1 && <Suspense fallback={<div />} ><ReactCaptcha
                                verifyCallback={onCaptchaChange}
                            /></Suspense>
                        }
                    </Col> */}

                    {/* <Col xs={12}>
                        <FloatingInput
                            id="phone_no"
                            label="Mobile Number"
                            type="number"
                            value={form.phone_no}
                            onChange={(val) => handleChange(val, 'phone_no')}
                        />
                    </Col> */}
                </Row>
            }
        </OnbHOC>
    )
}

export default withRedux(Login);