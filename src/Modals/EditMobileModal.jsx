import React, { Suspense, lazy } from 'react';
import { Modal, FormGroup, Row, Col } from 'react-bootstrap';
import  { AppLabels } from "../helper/AppLabels";
import FloatingLabel from 'floating-label-react';
import ls from 'local-storage';
import { inputStyle } from '../helper/input-style';
import OtpInput from 'react-otp-input';
import { editMobile, verifyEditedMobile,getOperatorCodeList,updateOperatorCode,getUserProfile} from '../WSHelper/WSCallings';
import * as WSC from "../WSHelper/WSConstants";
import { Utilities, isResponsiveModule } from '../Utilities/Utilities';
import Images from '../components/images';
import { ONLY_SINGLE_COUNTRY, DEFAULT_COUNTRY_CODE } from '../helper/Constants';
import LazyImage from 'LazyImage';
const CustomPhoneInput = lazy(()=>import('../Component/CustomComponent/CustomPhoneInput'));


export default class EditMobileModal extends React.Component {
    constructor(props, context) {
        super(props, context);
        this.state = {
            code: '',
            phone: '',
            otp: '',
            mUserProfile: ls.get('profile'),
            isOtpShown: true,
            isValidMobileNo: false,
            enableButton: true,
            showSendMsg: false,
            isOtpCorrect: true,
            operatorCodeList: [],
            selectedOperatorCode: '',
            isBeWalletEnabled: false, // New state variable
        };
    }

    componentDidMount() {
        // Check if "allow_bewallet" is in the pg_list
        const masterPGList = Utilities.getMasterData().pg_list;
        const beWalletPG = masterPGList.find(item => item.pg_key === "allow_bewallet");
        if (beWalletPG) {
            this.setState({ isBeWalletEnabled: true });
        }

        if (this.props.isFrom === 'Be_Wallet' || beWalletPG) { // Modified condition
            this.getOperatorCodeList();
        }
    }
    
    checkBrowserISOpera() {
        navigator.userAgent.match(/Opera Mini/i)
        const isOpera = (navigator.userAgent.indexOf("Opera") || navigator.userAgent.indexOf('OPR')) !== -1
        return isOpera;
    }

    handleOnChange = (value, data) => {
        if (ONLY_SINGLE_COUNTRY == 1 && value.startsWith('+' + DEFAULT_COUNTRY_CODE)) {
            this.setState({ code: data.dialCode, phone: value })
        } else if (ONLY_SINGLE_COUNTRY == 0) {
            this.setState({ code: data.dialCode, phone: value })
        } else {
            this.setState({ code: DEFAULT_COUNTRY_CODE, phone: '' })
        }
        this.setState({enableButton:true})
    }

    
    handleOtpChange = otp => {
        this.setState({ otp,
            isOtpCorrect: true });
    };

    
    otpEnter = (evt) => {
        let mOtp = evt.target.value;
        this.setState({ otp: mOtp })
    }
    //BE_Wallet Operator Code List
    getOperatorCodeList = () => {
        let param = {}
        getOperatorCodeList(param).then((responseJson) => {
            if (responseJson && responseJson.response_code === WSC.successCode) {
                this.setState({ operatorCodeList: responseJson.data });
                if (responseJson.data.length > 0) {
                    this.setState({ selectedOperatorCode: responseJson.data[0].operator_code });
                }
            }
        })
    }
  
    onSubmit = () => {
        if (!this.state.posting) {
            this.setState({ posting: true });
            let phone_code_str = "+" + this.state.code;
            let phone_no_str = this.state.phone;
            let phone_code_to_remove = phone_code_str;
            if (this.props.isFrom == 'Be_Wallet' || this.state.isBeWalletEnabled) {
                if(this.state.selectedOperatorCode.length > 3){
                    phone_code_to_remove = "+" + this.state.selectedOperatorCode.slice(0, -1);
                } else {
                    phone_code_to_remove = "+" + this.state.selectedOperatorCode;
                }
            }
            let phone_no = phone_no_str.replace(phone_code_to_remove, "");
            if (!Utilities.isValidPhoneNumber(phone_no_str)) {
                Utilities.showToast(AppLabels.INVALID_PHONE_NUMBER, 2000, Images.MOBILE_ICON)
            }
            else {
                let param = {
                    "phone_no": phone_no,
                    "phone_code": (this.props.isFrom == 'Be_Wallet' || this.state.isBeWalletEnabled) ? this.state.selectedOperatorCode : this.state.code
                }
                editMobile(param).then((responseJson) => {
                    this.setState({ posting: false });
                    if (responseJson && responseJson.response_code === WSC.successCode) {
                        Utilities.showToast(responseJson.message, 1000,"success", Images.MOBILE_ICON)
                        if (responseJson.data) {
                            this.setState({ isValidMobileNo: true, enableButton: false, showSendMsg: true }, () => {
                                setTimeout(() => {
                                    this.setState({ enableButton: true })
                                }, 1000 * 30);
                            })
                        }
                    }else{
                        Utilities.showToast(responseJson.message, 1000,"error", Images.MOBILE_ICON)
                    }
                })
            }
        }
    }

    
    varifyOTP = () => {
        let mOTP = this.state.otp;

        if (mOTP) {
            if (!this.state.posting) {
                this.setState({ posting: true });
                let phone_code_str = "+" + this.state.code;
                let phone_no_str = this.state.phone;
                let phone_code_to_remove = phone_code_str;
                if (this.props.isFrom == 'Be_Wallet' || this.state.isBeWalletEnabled) {
                    if(this.state.selectedOperatorCode.length > 3){
                        phone_code_to_remove = "+" + this.state.selectedOperatorCode.slice(0, -1);
                    } else {
                        phone_code_to_remove = "+" + this.state.selectedOperatorCode;
                    }
                }
                let phone_no = phone_no_str.replace(phone_code_to_remove, "");
                let param = {
                    "phone_no": phone_no,
                    "phone_code": (this.props.isFrom == 'Be_Wallet' || this.state.isBeWalletEnabled) ? this.state.selectedOperatorCode : this.state.code, // Modified condition
                    "otp": this.state.otp,
                }
                verifyEditedMobile(param).then((responseJson) => {
                    this.setState({ posting: false });
                    if (responseJson && responseJson.response_code === WSC.successCode) {
                        this.setState({
                            isOtpCorrect: true
                        })
                        if (responseJson.data) {
                            Utilities.showToast(AppLabels.YOUR_MOBILE_NUMBER_HAS_BEEN_UPDATED_SUCCUSSFULLY, 1000, Images.MOBILE_ICON)
                            this.props.IsEditMobileHide()
                        }
                    }
                    else {
                        Utilities.showToast(responseJson.message, 1000,"error", Images.MOBILE_ICON)
                        this.setState({
                            isOtpCorrect: false
                        })
                    }
                })
            }
        }

    }
    getUserProfile = () => {
        let param = {}
        getUserProfile(param).then((responseJson) => {
            if (responseJson && responseJson.response_code === WSC.successCode) {
                ls.set('profile', responseJson.data)
                this.setState({ mUserProfile: ls.get('profile') })
            }
        })
    }
    updateOperatorCode = () => {
        let param = {
            "phone_code": this.state.selectedOperatorCode
        }
        updateOperatorCode(param).then((responseJson) => {
            if (responseJson && responseJson.response_code === WSC.successCode) {
                Utilities.showToast(responseJson.message, 3000,"success")
                this.getUserProfile()
                this.props.IsEditMobileHide()
            }else{
                Utilities.showToast(responseJson.message, 3000,"error")
            }
            
        })
    }
    render() {
        const { isOtpShown } = this.state;
        const { IsEditMobileShow, IsEditMobileHide, onHide } = this.props;
        if ( (this.props.isFrom == 'Be_Wallet' && Utilities.getMasterData().login_flow == 0 && this.state.mUserProfile.phone_code.length<=3) || (Utilities.getMasterData().login_flow == 0 && this.props.isFrom != 'My_Profile' && this.state.mUserProfile.phone_code.length<=3)) {
            return (
                <Modal
                    show={IsEditMobileShow}
                    onHide={onHide || IsEditMobileHide}
                    dialogClassName={"custom-modal edit-input-modal edit-input-modal-lg edit-mobile-no-modal" + (window.ReactNativeWebView ? " pb35" : '')}
                    className="center-modal"
                    bsClass={`${isResponsiveModule() ? 'responsive-modal' : ''} modal`}
                >
                    <Modal.Header>
                        <div className="icon-section">
                            <LazyImage src={Images.MOBILE_ICON_WHITE} alt="" width="20px" />
                        </div>
                        <h2>{AppLabels.SELECT_OPERATOR}</h2>
                        {/* {this.state.mUserProfile.phone_no && <p>  {'+'}{this.state.mUserProfile.phone_code}{' '}{this.state.mUserProfile.phone_no}</p>} */}
                    </Modal.Header>
                    <Modal.Body>
                        <div className="edit-input-form edit-Mobile-form">
                            {(this.props.isFrom == 'Be_Wallet' || this.state.isBeWalletEnabled) &&
                                <div className="dropdown-section mb-4">
                                    <label>{AppLabels.SELECT_OPERATOR}</label>
                                    <select
                                        className="form-control"
                                        value={this.state.selectedOperatorCode}
                                        onChange={(e) => this.setState({ selectedOperatorCode: e.target.value })} >
                                        {this.state.operatorCodeList.map((operator) => (
                                            <option key={operator.config_id} value={operator.operator_code}>
                                                {operator.operator_desc}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            }
                            <div onClick={() => this.updateOperatorCode()} className={"button button-primary button-block btm-fixed" + (this.state.selectedOperatorCode ? ' ' : ' disabled')}>{AppLabels.UPDATE}</div>
                        </div>
                    </Modal.Body>
                </Modal>
            );
        } else {
            return(
                <Modal
                    show={IsEditMobileShow}
                    onHide={onHide || IsEditMobileHide}
                    dialogClassName={"custom-modal edit-input-modal edit-input-modal-lg edit-mobile-no-modal" + (window.ReactNativeWebView ? " pb35" : '')}
                    className="center-modal"
                    bsClass={`${isResponsiveModule() ? 'responsive-modal' : ''} modal`}
                >
                    <Modal.Header>
                        <div className="icon-section">
                            <LazyImage src={Images.MOBILE_ICON_WHITE} alt="" width="20px"/>
                        </div>
                        <h2>{AppLabels.EDIT_MOBILE_NUMBER}</h2>
                        {/* {this.state.mUserProfile.phone_no && <p>  {'+'}{this.state.mUserProfile.phone_code}{' '}{this.state.mUserProfile.phone_no}</p>} */}
                {this.state.mUserProfile.phone_no && (
                    <p>
                        {'+'}
                        {this.state.mUserProfile.phone_code
                            ? this.state.mUserProfile.phone_code.slice(0, 3)
                            : ''}
                        {' '}
                        {this.state.mUserProfile.phone_no}
                    </p>
                )}
                    </Modal.Header>
                    <Modal.Body>
                        <div className="edit-input-form edit-Mobile-form">
                    {(this.props.isFrom == 'Be_Wallet' || this.state.isBeWalletEnabled) && 
                        <div className="dropdown-section mb-4">
                            <label>{AppLabels.SELECT_OPERATOR}</label>
                            <select
                                className="form-control"
                                value={this.state.selectedOperatorCode}
                                onChange={(e) => this.setState({ selectedOperatorCode: e.target.value })} >
                                {/* <option value="">{AppLabels.SELECT_OPERATOR}</option> */}
                                {this.state.operatorCodeList.map((operator) => (
                                    <option key={operator.config_id} value={operator.operator_code}>
                                        {operator.operator_desc}
                                    </option>
                                ))}
                            </select>
                        </div>
                    }
                            <Row>
                                <Col xs={12} className="input-label-spacing z-idx-unset">
                                    <FormGroup
                                        className={'input-label-center input-transparent '}
                                        controlId="formBasicText">
                                        <Suspense fallback={<div />} >
                                            <CustomPhoneInput {...this.props} phone={this.state.phone} handleOnChange={this.handleOnChange} isFormLeft={true} isLabelHide={true} />
                                        </Suspense>
                                    </FormGroup>
                                    <div onClick={() => (this.state.enableButton && Utilities.isValidPhoneNumber(this.state.phone)) ? this.onSubmit() : ''} className={"button button-primary-rounded-sm input-action-btn "+((this.state.enableButton && Utilities.isValidPhoneNumber(this.state.phone))?"":" button-disabled")}>{AppLabels.SEND_OTP}</div>
                                    {this.state.showSendMsg &&
                                        <div className="email-sent-msg">
                                            {AppLabels.OTP_SENT_TO} {this.state.phone}
                                        </div>
                                    }
                                </Col>
                            </Row>
                            <Row>
                                <Col xs={12} className={'phone-number-style ' + (this.state.isValidMobileNo ? ' ' : ' disabled') + (!this.state.isOtpCorrect ? ' show-error-msg' : '')}>
                                    <div className="input-label">{AppLabels.ENTER_OTP}</div>
                                    {!this.checkBrowserISOpera() ?
                                        <div className="opt-block">
                                            {
                                                isOtpShown &&
                                                <OtpInput
                                                    autoComplete='off'
                                                    shouldautofocus={true}
                                                    containerStyle="otp-inputs otp-inputs-sm"
                                                    onChange={this.handleOtpChange}
                                                    value={this.state.otp}
                                                    numInputs={4}
                                                    isDisabled={!this.state.isValidMobileNo}
                                                    isInputNum={true}

                                                />
                                            }
                                        </div>
                                        :
                                        <FormGroup className='input-label-center' controlId="formBasicText" >
                                            <FloatingLabel
                                                autoComplete='off'
                                                styles={inputStyle}
                                                id='otp'
                                                maxLength={4}
                                                name='otp'
                                                placeholder={AppLabels.ENTER_OTP}
                                                type='text'
                                                onChange={this.otpEnter}
                                            />
                                        </FormGroup>
                                    }
                                    <div className="error-text">{AppLabels.WRONG_OTP}</div>
                                </Col>
                            </Row>
                            <div onClick={() => this.varifyOTP()} className={"button button-primary button-block btm-fixed" + ((this.state.otp && Utilities.isValidPhoneNumber(this.state.phone)) ? ' ' : ' disabled')}>{AppLabels.VERIFY_AND_UPDATE}</div>
                        </div>
                    </Modal.Body>
                </Modal>
            )
        }
    }
}