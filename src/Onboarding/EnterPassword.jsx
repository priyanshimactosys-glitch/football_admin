import React, { useEffect, useMemo, useState } from 'react';
import Style from './onb.module.css'
import OnbHOC from './OnbHOC';
import { _handleWKeyDown, _isEmpty, _isUndefined, sendMessageToApp, Utilities } from 'Utilities/Utilities';
import { Button, Col, Row } from 'react-bootstrap';
import { withRedux } from 'ReduxLib';
import { deviceID, DeviceToken, successCode } from 'WSHelper/WSConstants';
import { useLocation } from 'react-router-dom';
import WSManager from 'WSHelper/WSManager';
import { updateSignupData, validateLogin } from 'WSHelper/WSCallings';
import { polymarketHandling } from 'PolyMarket/PolyUtils';
import FloatingInput from './FloatingInput';
import Validation from 'helper/Validation';
import _ from 'lodash'
var md5 = require('md5');

const EnterPassword = ({ t, history, actions, ...props }) => {
    const { state = {} } = useLocation()
    const isWebView = !!window.ReactNativeWebView;
    const initialFormData = {
        step: 'password',
        email: '',
        password: '',
        device_type: Utilities.getDeviceType(),
        device_id: isWebView ? DeviceToken.getDeviceId() : deviceID,
        ...(WSManager.getAffiliatCode() ? { "affcd": WSManager.getAffiliatCode() } : {})
    }
    const [formData, setFormData] = useState(initialFormData)
    const [posting, setPosting] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }))
    }
    const gotoDetails = (path, data) => {
        const { lineupPath, FixturedContest, LobyyData, facebook_data, google_data, isReverseF } = state.nextStepData;
        const mData = { data, facebook_data: facebook_data, google_data: google_data, FixturedContest: FixturedContest, LobyyData: LobyyData, lineupPath: lineupPath, isReverseF: isReverseF };
        history.push({ pathname: path, state: { nextStepData: mData } })
    }

    const parseSubmitResponse = (apiData) => {
        const { joinContest, lineupPath, FixturedContest, LobyyData, isReverseF } = state.nextStepData;
        if (apiData.is_profile_complete == 1) {
            WSManager.setProfile(apiData.user_profile);
            WSManager.setToken(apiData.Sessionkey);
            if (joinContest) {
                const nextStepData = { FixturedContest: FixturedContest, LobyyData: LobyyData, isReverseF: isReverseF };
                history.push({ pathname: lineupPath, state: { nextStepData: nextStepData } })
            }
            else if (localStorage.getItem('renderUrl')) {
                gotoDetails(localStorage.getItem('renderUrl'))
            }
            else {
                if (apiData.user_profile.affiliate_type == "2") {
                    gotoDetails("/affiliate-program", apiData);
                } else {
                    gotoDetails("/", apiData);
                }
            }
        } else {
            WSManager.setTempToken(apiData.Sessionkey);
            gotoDetails("/" + apiData.next_step, apiData);
        }

    }

    const onSubmit = (e) => {
        e.preventDefault();
        setPosting(true)
        const { next_step } = state.nextStepData;
        const params = {
            ...formData,
            "password": md5(formData.password)
        }
        if (next_step === '/set-password') {
            updateSignupData(params).then((responseJson) => {
                if (responseJson.response_code == successCode) {
                    parseSubmitResponse(responseJson.data);
                }
                setPosting(false)
            })
        } else {
            validateLogin(params).then((responseJson) => {
                if (responseJson.response_code == successCode) {
                    WSManager.setCookie('_id', responseJson.data.user_profile.user_unique_id)
                    WSManager.setCookie('_nm', responseJson.data.user_profile.user_name)
                    sendMessageToApp({
                        action: 'login',
                        attribute: responseJson.data.user_profile,
                        targetFunc: 'login'
                    })
                    Utilities.gtmEventFire('login', {
                        'user_id': responseJson.data.user_profile.user_unique_id,
                        'user_name': responseJson.data.user_profile.user_name
                    }, true)
                    parseSubmitResponse(responseJson.data);
                    sendMessageToApp({
                        action: 'back',
                        targetFunc: 'handleLoginReceived',
                        type: false
                    })
                }
                else {
                    Utilities.showToast(responseJson.message, 3000);
                }
                setPosting(false)
            })

        }
    }

    const goToForgotPassword = () => {
        history.push({ pathname: '/enter-email', state: { email: formData.email } })
    }

    const OnbHOCProps = {
        title: t('Enter Password'),
        subtitle: t('Welcome back!'),
        onBack: () => history.goBack()
    }

    useEffect(() => {
        Utilities.setScreenName('passwordlogin')
        if (state.nextStepData) {
            const { email = '' } = state.nextStepData.data
            setFormData((prev) => {
                const updated = {
                    ...prev,
                    "email": email
                }
                return updated;
            })
        } else {
            history.push('/signup')
        }
    }, [state])

    const ValidateForm = useMemo(() => {
        return !(Validation.validate('password', formData.password) === 'success');
    }, [formData]);

    return (
        <OnbHOC {...OnbHOCProps}>
            <form onSubmit={onSubmit} id='changePwdForm'>
                <Row>
                    <Col xs={12}>
                        <FloatingInput
                            className='m-0'
                            name="password"
                            id="password"
                            label={t("Password")}
                            type="password"
                            value={formData.password}
                            onChange={handleChange}
                            iconClass='icon-eye-cancel'
                        />
                    </Col>

                    <Col xs={12}>
                        <Button type="submit" bsStyle="primary" className={`${Style.btn} m-t-10 m-b-15`} block tabIndex={3} disabled={ValidateForm || posting}>{t("Let's Start!")}</Button>
                    </Col>

                    <Col xs={12} className='text-center m-t-10'>
                        <a onClick={goToForgotPassword} className={Style.link_style}>{t('Forgot Password?')}</a>
                    </Col>
                </Row>
            </form>
        </OnbHOC>
    )
}
export default withRedux(EnterPassword)