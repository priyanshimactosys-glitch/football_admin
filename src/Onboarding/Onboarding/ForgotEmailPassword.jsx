import React, { useEffect, useMemo, useState } from 'react';
import Style from './onb.module.css'
import OnbHOC from './OnbHOC';
import { _handleWKeyDown, _isEmpty, _isUndefined, Utilities } from 'Utilities/Utilities';
import { Button, Col, Row } from 'react-bootstrap';
import { withRedux } from 'ReduxLib';
import { successCode } from 'WSHelper/WSConstants';
import { useLocation } from 'react-router-dom';
import { forgotPassword } from 'WSHelper/WSCallings';

import FloatingInput from './FloatingInput';
import Validation from 'helper/Validation';
import _ from 'lodash'
import SuccessModal from './SuccessModal';


const ForgotEmailPassword = ({ t, history, actions, ...props }) => {
    const { state = {} } = useLocation()

    const initialFormData = {
        email: ''
    }
    const [formData, setFormData] = useState(initialFormData)
    const [posting, setPosting] = useState(false);
    const [isShowPopup, setShowPopup] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }))
    }

    const onSubmit = (e) => {
        e.preventDefault();
        setPosting(true)
        forgotPassword(formData).then((responseJson) => {
            setPosting(false)
            if (responseJson.response_code == successCode) {
                setShowPopup(true)
            }
        })
    }
    const HideSuccessModal = () => {
        setShowPopup(false)
        history.push('/signup')
    }
    const OnbHOCProps = {
        title: t('Forgot Password?'),
        subtitle: t('Enter email to get password reset instructions'),
        onBack: () => history.goBack()
    }

    useEffect(() => {
        Utilities.setScreenName('forgotpassword')
        if (state) {
            setFormData((prev) => {
                const updated = {
                    ...prev,
                    "email": state.email || ''
                }
                return updated;
            })
        } else {
            history.push('/signup')
        }
    }, [state])

    const ValidateForm = useMemo(() => {
        return !(Validation.validate('email', formData.email) === 'success');
    }, [formData]);

    return (
        <OnbHOC {...OnbHOCProps}>
            <>
                <form onSubmit={onSubmit} id='forgotEmailPwdForm'>
                    <Row>
                        <FloatingInput
                            className='m-0'
                            name="email"
                            id="email"
                            label={t("Email")}
                            type="email"
                            value={formData.email}
                            onChange={handleChange}
                            iconClass='icon-mail'
                        />

                        <Col xs={12}>
                            <Button type="submit" bsStyle="primary" className={`${Style.btn} m-t-10 m-b-15`} block tabIndex={3} disabled={ValidateForm || posting}>{t('Submit')}</Button>
                        </Col>
                    </Row>
                </form>
                {
                    isShowPopup &&
                    <SuccessModal show={isShowPopup} onHide={HideSuccessModal} title={t('Success')} subtitle={t("Please check your email to reset password.")} />
                }
            </>

        </OnbHOC>
    )
}
export default withRedux(ForgotEmailPassword)