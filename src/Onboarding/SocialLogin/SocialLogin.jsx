import React, { useEffect } from 'react';
import Style from '../onb.module.css'
import { withRedux } from 'ReduxLib';
import SocialButton from "./SocialButton";
import { GoogleOAuthProvider } from '@react-oauth/google';
import { checkFlow, sendMessageToApp, Utilities } from 'Utilities/Utilities';
import GoogleButton from './GoogleButton';
import Images from 'components/images';
import { socialLogin } from 'WSHelper/WSCallings';
import { deviceID, DeviceToken, successCode } from 'WSHelper/WSConstants';
import WSManager from 'WSHelper/WSManager';


const SocialLogin = ({ t, setSocialData, ...props }) => {
    const { REACT_APP_GOOGLE_CLIENT_ID, REACT_APP_FB_APP_ID } = process.env
    const masterData = Utilities.getMasterData();
    const { allow_google = 0, allow_fb = 0, login_flow } = masterData;
    const isWebView = !!window.ReactNativeWebView;

    const handelNativeData = (e) => {
        const data = e.data;
        if (!data) return;

        const { action, type, response } = data;

        if (action === 'login') {
            if (type === 'google') {
                const email = response && response.user && response.user.email
                    ? response.user.email
                    : (response && response.email) || '';

                const tokenId = response && response.auth && response.auth.idToken
                    ? response.auth.idToken
                    : (response && response.idToken) || '';

                const googleId = response && response.user && response.user.uid
                    ? response.user.uid
                    : (response && response.uid) || '';

                const user = {
                    email: email || '',
                    accessToken: tokenId || '',
                    id: googleId || ''
                };

                onSubmit({ ...user, provider: 'google' })

            } else if (type === 'facebook') {
                let fbUser = {};
                try {
                    fbUser = JSON.parse(response._bodyText || '{}');
                } catch (err) {
                    console.error('Invalid Facebook response:', err);
                }

                const user = {
                    email: fbUser.email || '',
                    accessToken: response && response.token || '',
                    id: fbUser.id || ''
                };

                onSubmit({ ...user, provider: 'facebook' })
            }
        }
    }

    const onSubmit = (param) => {
        socialLogin({
            ...(param.provider === "facebook" ? {
                "facebook_id": param.id,
                "facebook_access_token": param.accessToken,
            } : {}),
            ...(param.provider === "google" ? {
                "google_id": param.id,
                "google_access_token": param.accessToken,
            } : {}),
            ...(param.provider === "apple" ? {
                "apple_id": param.id,
                "apple_access_token": param.accessToken,
            } : {}),
            "device_type": Utilities.getDeviceType(),
            "device_id": isWebView ? DeviceToken.getDeviceId() : deviceID,
            "email": param.email,
            "password": "",
            ...Utilities.getCpSession()
        }).then(({ data, response_code }) => {
            if (response_code === successCode) {
                if(data.Sessionkey != '') {
                    WSManager.setTempToken(data.Sessionkey);
                }
                if (login_flow == 0 && data.next_step === 'set_password') {
                    data.next_step = 'set-password'
                }
                let nextStepData = {
                    data: data,
                    ...(param.provider === "facebook" ? {
                        "facebook_data": param,
                    } : { "facebook_data": null }),
                    ...(param.provider === "google" ? {
                        "google_data": param,
                    } : { "google_data": null }),
                    ...( login_flow == 0 ? {
                        nextStep: data.next_step
                    } : {
                        nextStep: data.next_step === 'set-password' ? '' : data.next_step
                    })
                };
                sendMessageToApp({
                    action: 'back',
                    targetFunc: 'handleLoginReceived',
                    type: false
                })
                if(login_flow == 0 && data.next_step === 'phone') {
                    setSocialData(nextStepData);
                } else {
                    props.history.push(checkFlow(nextStepData))
                }
            }
        }).catch(err => {
            console.log(err)
        })
    }

    const appNativeLogin = (type) => {
        sendMessageToApp({
            action: 'login',
            type: type,
        })
    }

    useEffect(() => {
        //  Handle native data (if WebView)
        if (isWebView) {
            window.addEventListener('message', handelNativeData);
        }

        return () => {
            if (isWebView) {
                window.removeEventListener('message', handelNativeData)
            }
        }
    }, []);

    return ((allow_google != 0 && REACT_APP_GOOGLE_CLIENT_ID != '') || (allow_fb != 0 && REACT_APP_FB_APP_ID != '')) && (
        <div className={Style['social-wraper']}>
            <div className={Style.sw_text}>{t('Or continue with')}</div>
            {
                isWebView ?
                <nav className={Style.social_list}>
                    {
                        allow_google != 0 && REACT_APP_GOOGLE_CLIENT_ID != '' &&
                            <label className={Style.social_btn} onClick={() => appNativeLogin('google')}>
                                <img src={Images.IC_GOOGLE} />
                            </label>
                    }
                    {
                        allow_fb != 0 && REACT_APP_FB_APP_ID != '' &&
                            <label className={Style.social_btn} onClick={() => appNativeLogin('facebook')}>
                                <img src={Images.IC_FACEBOOK} />
                            </label>
                    }

                    {/* <label className={Style.social_btn} onClick={() => appNativeLogin('apple')}>
                        <img src={Images.IC_APPLE} />
                    </label> */}

                </nav>
                :
                <nav className={Style.social_list}>
                    {
                        allow_google != 0 && REACT_APP_GOOGLE_CLIENT_ID != '' &&
                        <GoogleOAuthProvider clientId={REACT_APP_GOOGLE_CLIENT_ID}>
                            <GoogleButton {...{ onSubmit: onSubmit }} />
                        </GoogleOAuthProvider>
                    }
                    {
                        allow_fb != 0 && REACT_APP_FB_APP_ID != '' &&
                        <SocialButton
                            provider="facebook"
                            appId={REACT_APP_FB_APP_ID}
                            onLoginSuccess={(user) => {
                                onSubmit({ ...user._profile, ...user._token, provider: user._provider })
                            }}
                            onLoginFailure={console.log}
                            className={Style.social_btn}
                        ><img src={Images.IC_FACEBOOK} /></SocialButton>
                    }

                    {/* <label className={Style.social_btn}>
                        <img src={Images.IC_APPLE} />
                    </label> */}

                </nav>
            }
        </div>
    )
}
export default withRedux(SocialLogin)