import React, { useEffect, useMemo, useState } from 'react';
import Style from './onb.module.css'
import OnbHOC from './OnbHOC';
import { _handleWKeyDown, _isEmpty, _isUndefined } from 'Utilities/Utilities';
import { Button, Col, Row } from 'react-bootstrap';
import { withRedux } from 'ReduxLib';
import { successCode } from 'WSHelper/WSConstants';
import { changePassword, resetForgotPassword } from 'WSHelper/WSCallings';
import FloatingInput from './FloatingInput';
import Validation from 'helper/Validation';
import _ from 'lodash'
import SuccessModal from './SuccessModal';
import { useLocation } from 'react-router-dom';

var md5 = require('md5');

const ResetPassword = ({ t, history, actions, ...props }) => {
    const { search  } = useLocation()
    const initialFormData = {
        key: '',
        password: '',
        confirm_password: '',
    }
    const [formData, setFormData] = useState(initialFormData)
    const [posting, setPosting] = useState(false);
    const [isShowPopup, setShowPopup] = useState(false);

    const handleChange = (e) => {
        if(e.clear == 1) {
            setFormData(prev => ({ ...prev, [e.name]: '' }))
            return
        }
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }))
    }

    const onSubmit = (e) => {
        e.preventDefault();
        setPosting(true)
        const params = {
            ...formData,
            "password": md5(formData.password)
        }
        resetForgotPassword(params).then((responseJson) => {
            setPosting(true)
            if (responseJson.response_code == successCode) {
                setShowPopup(true)
            }
        })
    }

    const OnbHOCProps = {
        title: t('Reset Password'),
        // subtitle: t('Min 8 chars, incl. 1 symbol & number'),
        onBack: () => history.goBack()
    }

    const HideSuccessModal = () => {
        setShowPopup(false)
        history.push('/signup')
    }

    const ValidateForm = useMemo(() => {
        const isPasswardValid = Validation.validate('password', formData.password) === 'success';
        const isConfimPasswardValid = formData.password == formData.confirm_password;

        return !(isPasswardValid && isConfimPasswardValid);
    }, [formData]);

    useEffect(() => {
        const searchParams = new URLSearchParams(search);
        const key = searchParams.get("key");
        if (key) {
            setFormData((prev) => {
                const updated = {
                    ...prev,
                    "key": key || ''
                }
                return updated;
            })
        } else {
            history.push('/signup')
        }
    }, [search])

    return (
        <OnbHOC {...OnbHOCProps}>
            <>
                <form onSubmit={onSubmit} id='resetPawdForm'>
                    <Row>
                        <Col xs={12}>
                            <FloatingInput
                                className='m-0'
                                name="password"
                                id="password"
                                label={t("New Password")}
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
                            <Button type="submit" bsStyle="primary" className={`${Style.btn} m-t-10 m-b-15`} block tabIndex={3} disabled={ValidateForm || posting}>{t("Reset")}</Button>
                        </Col>

                    </Row>
                </form>
                {
                    isShowPopup &&
                    <SuccessModal show={isShowPopup} onHide={HideSuccessModal} title={t('Congratulations!')} subtitle={t("You've successfully changed your password")} icon='icon-thumbs-up' btnText={t("Back to Login")} />
                }
            </>
        </OnbHOC>
    )
}
export default withRedux(ResetPassword)