import React, { useEffect, useMemo, useState } from 'react';
import Style from './onb.module.css'
import OnbHOC from './OnbHOC';
import { _handleWKeyDown, _isEmpty, _isUndefined, sendMessageToApp, Utilities } from 'Utilities/Utilities';
import { Button, Col, Row } from 'react-bootstrap';
import ls from 'local-storage';
import { withRedux } from 'ReduxLib';
import { successCode } from 'WSHelper/WSConstants';
import { useLocation } from 'react-router-dom';
import WSManager from 'WSHelper/WSManager';
import { getReferralData, updateSaveProfileData, updateSignupData } from 'WSHelper/WSCallings';
import { GameType, SELECTED_GAMET } from 'helper/Constants';
import Images from 'components/images';
import { polymarketHandling } from 'PolyMarket/PolyUtils';
import FloatingInput from './FloatingInput';
import LazyImage from 'LazyImage';
import { AppLabels } from "helper/AppLabels";
import { BonusCaseModal } from 'Modals';
import Validation from 'helper/Validation';
import PhoneInput from 'react-phone-input-2'
import _ from 'lodash'
var md5 = require('md5');

const CreateAccount = ({ t, history, actions, ...props }) => {
    const { state = {} } = useLocation()
    const { a_eml, a_mbl, a_coin, allow_referral, a_free_to_play, sports_hub, login_data, login_flow } = Utilities.getMasterData();
    const [single_country, country_code, country_initial] = login_data.split('_');  // [SingleCountry]_[CountryCode]_[CountryIni]_[CountryID]
    const CountryInitial = _.lowerCase(country_initial)
    const cp = ls.get('cp') ? JSON.parse(ls.get('cp')) : '';

    const initialFormData = {
        "user_name": "",
        "email": "",
        "phone_no": "",
        "phone_code": "",
        "password": "",
        "confirm_password": "",
        "referral_code": localStorage.getItem('referralCode') || "",
        "affcd": WSManager.getAffiliatCode() || '',
        "campaign_code": cp.campaign_code ? cp.campaign_code : '',
        "visit_code": cp.visit_code ? cp.visit_code : ''
    }
    const [formData, setFormData] = useState(initialFormData)
    const [posting, setPosting] = useState(false);
    const [referalData, setReferalData] = useState(false);
    const [withoutReferalData, setWithoutReferalData] = useState(false);
    const [passingData, setPassingData] = useState(null);
    const [isShowPopup, setShowPopup] = useState(false);
    const [isSocialSignup, setSocialSignup] = useState(false);


    const handleChange = (e) => {
        const { name, value } = e.target;        
        setFormData(prev => ({ ...prev, [name]: value }))
    }
    const handlePhoneChange = (value, country) => {
        setFormData(prev => ({ ...prev, phone_no: value, phone_code: country.dialCode }))
    }
    const handleClear = () => {
        setFormData(prev => {
            const updated = { ...prev, 'phone_no': prev.phone_code }
            return updated
        })
    }
    const clearPhoneNo = (phone_no) => {
        return phone_no.replace(formData.phone_code, '')
    }

    const getSignupReferralData = () => {
        setPosting(true)
        getReferralData().then(({ response_code, data }) => {
            setPosting(false)
            if (response_code == successCode) {
                setReferalData(data.referral_data || "")
                setWithoutReferalData(data.without_referral_data || "")
            }
        })
        Utilities.setDefaultSport();
    }

    const SkipStep = () => {
        if (state.nextStepData && state.nextStepData.FixturedContest) {
            history.replace({ pathname: state.nextStepData.lineupPath, state: { FixturedContest: state.nextStepData.FixturedContest, LobyyData: state.nextStepData.LobyyData, lineupPath: state.nextStepData.lineupPath, isReverseF: state.nextStepData.isReverseF } })
        }
        else if (SELECTED_GAMET == GameType.LiveQuiz) {
            let { LobyyData } = state.nextStepData;
            let referalCode = WSManager.getUserReferralCode();
            history.push('/live-quiz-contest/' + LobyyData.contest_unique_id + "?referral=" + referalCode + "&sgmty=" + btoa(SELECTED_GAMET))
        }
        else if (sports_hub.length > 2) {
            if (localStorage.getItem('renderUrl')) {
                history.push(localStorage.getItem('renderUrl'))
            }
            else { history.push('/sports-hub') }
        }
        else {
            if (localStorage.getItem('renderUrl')) {
                history.push(localStorage.getItem('renderUrl'))
            }
            else { history.push('/lobby') }
        }
    }

    const showBonusPopUp = (e) => {
        if (!referalData) {
            SkipStep()
        } else {
            if (e == 0 && withoutReferalData == undefined || withoutReferalData == '') {
                return;
            }
            const passingData = {
                refData: referalData,
                withoutRefData: withoutReferalData,
                isSkip: e,
            };
            try {
                setPassingData(passingData)

                if (e == 0) {
                    const max = Math.max.apply(null, Object.values(withoutReferalData));
                    setShowPopup(max > 0 ? true : false)
                    if (max == 0) {
                        SkipStep()
                    }
                } else {
                    const _max = Math.max.apply(null, Object.values(referalData));
                    setShowPopup(_max > 0 ? true : false)
                    if (_max == 0) {
                        SkipStep()
                    }
                }
            } catch (error) {
                SkipStep()
            }
        }
    }

    const onSubmit = (e) => {
        e.preventDefault();
        
        setPosting(true)

        const {  confirm_password, ...RestParams} = formData
        const { password, ...MobileParams} = RestParams

        const params = {
            ...(login_flow == 0 ? {...MobileParams} : {
                ...RestParams,
                "password": md5(RestParams.password)
            }),
            phone_no: clearPhoneNo(formData.phone_no),
            phone_code: clearPhoneNo(formData.phone_no) == '' ? '' : (formData.phone_code)
        }

        const API = login_flow == 0 ? updateSaveProfileData : updateSignupData;
        API(params).then(({ data, response_code, message, ...responseJson }) => {
            setPosting(false)
            if (response_code == successCode) {
                Utilities.showToast(message, 3000);
                const { token, ...restData } = data;
                ls.set('profile', restData)
                const { user_unique_id, user_name, referral_code_used } = restData;
                Utilities.gtmEventFire('sign_up', {
                    'user_id': user_unique_id,
                    'user_name': user_name,
                    'referral_code': referral_code_used,
                }, true)

                sendMessageToApp({
                    action: 'back',
                    targetFunc: 'handleLoginReceived',
                    type: false
                })

                WSManager.renameSessionCookies(token)
                polymarketHandling('login', WSManager.getTempToken('id_temp_token'))
                showBonusPopUp(formData.referral_code == '' ? 0 : 1)
            } else {
                let errorMsg = message || responseJson.global_error || '';
                if (!errorMsg && responseJson.error) {
                    for (let key in responseJson.error) {
                        errorMsg = responseJson.error[key];
                        break;
                    }
                }
                Utilities.showToast(errorMsg, 5000);
            }
        })
    }

    useEffect(() => {
        if (state.nextStepData) {
            const { user_profile } = state.nextStepData.data
            setFormData((prev) => {
                const updated = {
                    ...prev,
                    "phone_no": (state.nextStepData.phone_code || country_code) + (user_profile ? (user_profile.phone_no || '') : ''),
                    "phone_code": state.nextStepData.phone_code || country_code,
                    ...(state.nextStepData.facebook_data && state.nextStepData.facebook_data.email ? { "email": state.nextStepData.facebook_data.email } : {}),
                    ...(state.nextStepData.google_data && state.nextStepData.google_data.email ? { "email": state.nextStepData.google_data.email } : {}),
                }                
                return updated;
            })

            setSocialSignup(!!(state.nextStepData.google_data && state.nextStepData.google_data.email) || !!state.nextStepData.facebook_data && state.nextStepData.facebook_data.email)

            getSignupReferralData()
        } else {
            history.push('/signup')
        }
    }, [state])

    const OnbHOCProps = {
        title: t('Create Account'),
        onBack: () => history.push("/signup"),
        headerClass: login_flow != 0 ? Style.mbl_flw : Style.email_flw,
        containerClass: login_flow != 0 ? Style.email_flow : '',
    }

    const ValidateForm = useMemo(() => {
        const isUserNameValid = Validation.validate('user_name', formData.user_name) === 'success';

        const isReferralValid = !formData.referral_code || Validation.validate('referral_code', formData.referral_code) === 'success';

        const isEmailRequired = a_eml == 1;

        const isEmailValid = isEmailRequired
            ? Validation.validate('email', formData.email) === 'success'
            : !formData.email || Validation.validate('email', formData.email) === 'success';

        const isMobileRequired = a_mbl == 1;
        
        const isMobileValid = isMobileRequired
        ? Utilities.isValidPhoneNumber('+' + formData.phone_no)
        : !formData.phone_no || Utilities.isValidPhoneNumber('+' + formData.phone_no) || clearPhoneNo(formData.phone_no) == '';

        const isPasswardValid = login_flow == 1 ? Validation.validate('password', formData.password) === 'success' : true;
        const isConfimPasswardValid = login_flow == 1 ? formData.password == formData.confirm_password : true;
        
        return !(isUserNameValid && isReferralValid && isEmailValid && isMobileValid && isPasswardValid && isConfimPasswardValid);
    }, [formData]);
    

    return (
        <OnbHOC {...OnbHOCProps}>
            <>
                <form onSubmit={onSubmit} id='changePwdForm'>
                    <Row>
                        <Col xs={12} className='hide'>
                            {/* <input type="email" name="user_name" id='user_name' className='hidden-input' />
                            <input type="password" name="password" id='password' className='hidden-input' /> */}
                        </Col>
                        <Col xs={12}>
                            <FloatingInput
                                name="user_name"
                                className='m-0'
                                id="user_name"
                                label={t("Username")}
                                type="text"
                                value={formData.user_name}
                                onChange={handleChange}
                                iconClass='icon-admin'
                            />
                        </Col>
                        {
                            login_flow == 0 &&
                            <Col xs={12}>
                                <FloatingInput
                                    className='m-0'
                                    name="email"
                                    id="email"
                                    label={`${t("Email")} ${a_eml == 0 ? t("(Optional)") : ''}`}
                                    type="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    iconClass='icon-mail'
                                    disabled={isSocialSignup}
                                />
                            </Col>
                        }
                        {
                            login_flow == 1 &&
                            <>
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
                                    <FloatingInput
                                        className='m-0'
                                        name="confirm_password"
                                        id="confirm_password"
                                        label={t("Confirm Password")}
                                        type="password"
                                        value={formData.confirm_password}
                                        onChange={handleChange}
                                        iconClass='icon-eye-cancel'
                                        password={formData.password}
                                    />
                                </Col>
                                <Col xs={12}>
                                    <label className={`${Style['form-control']} mb-0`}>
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
                                            inputClass="input"
                                            containerClass="phone_input"
                                            dropdownClass="onb-flag-dropdown"

                                            value={formData.phone_no}
                                            onChange={handlePhoneChange}
                                        />
                                        <span className={`${Style['lbl']} ${Style.up} `}>{`${t('Mobile Number')} ${a_mbl == 0 ? t("(Optional)") : ''}`}</span>
                                        {
                                            clearPhoneNo(formData.phone_no).length > 0 ?
                                                <i className={`icon-ot-cancel ${Style.clear_icn} ${Style.shown}`} onClick={handleClear} />
                                                :
                                                <i className={`icon-mobile ${Style.in_icon}`} />
                                        }
                                    </label>
                                    <div className={Style.floating_input_gap} />
                                </Col>
                            </>
                        }
                        {
                            ((!WSManager.getAffiliatCode() && allow_referral == 1 && a_coin == 1) || (a_free_to_play == 0 && allow_referral == 1)) &&
                            <Col xs={12}>
                                <div className={Style.form_head}>{t("Have a Referral Code?")}</div>
                                <FloatingInput
                                    name="referral_code"
                                    className='m-0'
                                    id="referral_code"
                                    label={t("Referral Code (Optional)")}
                                    type="text"
                                    value={formData.referral_code}
                                    onChange={handleChange}
                                >
                                    {
                                        a_free_to_play == '0' &&
                                        <ReferralCaption {...{ ...props, referalData, withoutReferalData }} />
                                    }
                                </FloatingInput>
                            </Col>
                        }

                        <Col xs={12}>
                            <Button type="submit" bsStyle="primary" className={`${Style.btn} m-t-30 m-b-15`} block tabIndex={3}
                            disabled={ValidateForm || posting}>{t('Submit')}</Button>
                        </Col>

                    </Row>
                </form>
            </>
            {
                isShowPopup && <BonusCaseModal SkipStep={SkipStep} data={passingData} />
            }
        </OnbHOC>
    )
}
export default withRedux(CreateAccount)



const ReferralCaption = ({ referalData = {}, withoutReferalData = {}, ...props }) => {
    const { a_coin, currency_code } = Utilities.getMasterData();

    var isCoinAllowed = a_coin == "1";
    var coinsAmt = Number(referalData.coins || '0');
    var realAmt = Number(referalData.real_amount || '0');
    var bonusAmt = Number(referalData.bonus_amount || '0');

    var coinsAmtA = Number(withoutReferalData.coins || '0');
    var realAmtA = Number(withoutReferalData.real_amount || '0');
    var bonusAmtA = Number(withoutReferalData.bonus_amount || '0');

    var isRFLBA = (coinsAmt > 0 || realAmt > 0 || bonusAmt > 0)
    var isRFLBAA = (coinsAmtA > 0 || realAmtA > 0 || bonusAmtA > 0)

    return (<div className={Style.ReferralCaption}>
        {
            isRFLBA ? (
                <>
                    {"*" + AppLabels.GET + " "}
                    {
                        isCoinAllowed && (coinsAmt > bonusAmt) && (coinsAmt > realAmt)
                            ?
                            <React.Fragment>
                                <LazyImage src={Images.IC_COIN} alt="" />
                                {coinsAmt}
                                <span> {AppLabels.COINS}</span>
                            </React.Fragment>
                            :
                            (bonusAmt && (bonusAmt > realAmt) ?
                                <React.Fragment>
                                    <i className="icon-bonus icon-top-shift-sm"></i>
                                    {bonusAmt}
                                    <span> {AppLabels.BONUS_CASH}</span>
                                </React.Fragment>
                                :
                                <React.Fragment>
                                    <span>{currency_code}</span>
                                    {realAmt}
                                    <span> {AppLabels.REAL_CASH}</span>
                                </React.Fragment>
                            )
                    }
                    {" " + AppLabels.ON_ENTERING_YOUR_FRIENDS_REFERRAL_CODE}
                </>
            ) :
                isRFLBAA ? (
                    <>
                        <Col xs={12}>
                            {AppLabels.SIGNUP_INFO}
                            {
                                isCoinAllowed && (coinsAmtA > bonusAmtA) && (coinsAmtA > realAmtA)
                                    ?
                                    <React.Fragment>
                                        <LazyImage src={Images.IC_COIN} alt="" />
                                        {coinsAmtA}
                                        <span> {AppLabels.COINS}</span>
                                    </React.Fragment>
                                    :
                                    (bonusAmtA && (bonusAmtA > realAmtA) ?
                                        <React.Fragment>
                                            <i className="icon-bonus icon-top-shift-sm"></i>
                                            {bonusAmtA}
                                            <span> {AppLabels.BONUS_CASH}</span>
                                        </React.Fragment>
                                        :
                                        <React.Fragment>
                                            <span>{currency_code}</span>
                                            {realAmtA}
                                            <span> {AppLabels.REAL_CASH}</span>
                                        </React.Fragment>
                                    )
                            }
                            {AppLabels.SIGNUP_INFO1}
                        </Col>
                    </>
                ) : ''
        }
    </div>)
}