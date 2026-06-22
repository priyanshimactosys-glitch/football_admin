import React from 'react';
import { Row, Col, Button, FormGroup } from 'react-bootstrap';
import Validation from '../../../helper/Validation';
import * as WSC from "../../../WSHelper/WSConstants";
import  { AppLabels } from "../../../helper/AppLabels";
import { Helmet } from "react-helmet";
import MetaData from "../../../helper/MetaData";
import CustomLoader from '../../../helper/CustomLoader';
import { inputStyle } from '../../../helper/input-style';
import FloatingLabel from 'floating-label-react';
import CustomHeader from '../../../components/CustomHeader';
import {Utilities, _isUndefined} from '../../../Utilities/Utilities';
import SuccessModal from "../../../Modals/SuccessModal";
import { forgotPassword } from '../../../WSHelper/WSCallings';
import Images from '../../../components/images';
import LazyImage from 'LazyImage';
let error = '';
export default class ForgotEmailPassword extends React.Component {
    constructor(props, context) {
        super(props, context);
        this.state = {
            email: !_isUndefined(this.props.location.state) && !_isUndefined(this.props.location.state.email) ? this.props.location.state.email : '',
            formValid: false,
            isLoading: false,
            error: AppLabels.ENTER_YOUR_REGISTERED_EMAIL,
            showSuccessModal: false
        };
    }
    ShowSuccessModal=()=>{
        this.setState({
            showSuccessModal: true
        })
    }
    HideSuccessModal=()=>{
        this.setState({
            showSuccessModal: false
        },()=>{
            this.props.history.goBack()
        })
    }
    handleChange = (e) => {
        const name = e.target.name;
        const value = e.target.value;
        this.setState({ [name]: value }, this.validateForm);
    }
    validateForm() {
        this.setState({ formValid: this.isValid(false), error: error });
    }
    isValid(notifyAllowed) {
        if (this.state.email == '') {
            if (notifyAllowed)
                Utilities.showToast(AppLabels.ENTER_YOUR_REGISTERED_EMAIL, 3000);
            error = AppLabels.ENTER_YOUR_REGISTERED_EMAIL;
            return false;
        }
        if (Validation.validate('email', this.state.email) != 'success') {
            if (notifyAllowed)
                Utilities.showToast(AppLabels.INVALID_EMAIL_ID, 3000);
            error = AppLabels.INVALID_EMAIL_ID;
            return false;
        }
        error = '';
        return true;
    }
    onSubmit = (e) => {
        e.preventDefault();
        this.setState({ isLoading: true });
        let param = {
            "email": this.state.email
        }
        forgotPassword(param).then((responseJson) => {
            this.setState({ isLoading: false });
            if (responseJson.response_code == WSC.successCode) {
                this.setState({showSuccessModal: true})
            }
        })
    }
    componentDidMount() {
        this.validateForm()
        Utilities.setScreenName('forgotpassword')
    }
    render() {
        const HeaderOption = {
            back: true,
            filter: false,
            hideShadow: true,
            isOnb: true,
        }
        const {
            formValid,
            isLoading,
            showSuccessModal
        } = this.state;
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
                        {isLoading && <CustomLoader />}
                        <Helmet titleTemplate={`${MetaData.template} | %s`}>
                            <title>{MetaData.forgotpassword.title}</title>
                            <meta name="description" content={MetaData.forgotpassword.description} />
                            <meta name="keywords" content={MetaData.forgotpassword.keywords}></meta>
                        </Helmet>
                        <CustomHeader {...this.props} HeaderOption={HeaderOption} />
                        <form onSubmit={this.onSubmit} className="signup-form" id='forgotEmailPwdForm'>
                            <div className='view-center-align'>
                                <div className="verification-block desktop-center-block">
                                    <Row>
                                        <Col>
                                            <div className="onboarding-page-heading-lg">
                                                {AppLabels.FORGOT_YOUR_PASSWORD}
                                            </div>
                                            <div className="onboarding-page-desc">
                                                {AppLabels.FORGOT_YOUR_PASSWORD_TEXT}
                                            </div>
                                        </Col>
                                    </Row>
                                    <Row className="vertically-center-section">
                                        <Col xs={12}>
                                            <FormGroup
                                                className='input-label-center'
                                                controlId="formBasicText">
                                                <FloatingLabel
                                                    autoComplete='off'
                                                    styles={inputStyle}
                                                    id='email'
                                                    name='email'
                                                    value={this.state.email}
                                                    placeholder={AppLabels.EMAIL}
                                                    type='email'
                                                    onChange={this.handleChange}
                                                />
                                            </FormGroup>
                                        </Col>
                                    </Row>
                                    <Row className="text-center btm-fixed-submit">
                                        <Col xs={12}>
                                            <Button className="btn-block btm-action-btn mt30" disabled={!formValid || isLoading} bsStyle="primary" type='submit'>{AppLabels.SUBMIT}</Button>
                                        </Col>
                                    </Row>
                                </div>
                            </div>
                        </form>
                        {showSuccessModal &&
                            <SuccessModal IsSuccessModalShow={showSuccessModal} HideSuccessModal={this.HideSuccessModal} />    
                        }
                    </div>
                    </>
        );
    }
}
