import React, { useMemo, useState } from 'react';
import Style from './onb.module.css'
import OnbHOC from './OnbHOC';
import { _handleWKeyDown, _isEmpty, _isUndefined } from 'Utilities/Utilities';
import { Button, Col, Row } from 'react-bootstrap';
import { withRedux } from 'ReduxLib';
import { successCode } from 'WSHelper/WSConstants';
import { changePassword } from 'WSHelper/WSCallings';
import FloatingInput from './FloatingInput';
import Validation from 'helper/Validation';
import _ from 'lodash'
import SuccessModal from './SuccessModal';

var md5 = require('md5');

const ChangePassword = ({ t, history, actions, ...props }) => {
    const initialFormData = {
        old_password: '',
        password: ''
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
        const params = {
            ...formData,
            "old_password": md5(formData.old_password),
            "password": md5(formData.password)
        }
        changePassword(params).then((responseJson) => {
            setPosting(true)
            if (responseJson.response_code == successCode) {
                setShowPopup(true)
            }
        })
    }

    const OnbHOCProps = {
        title: t('Reset Password'),
        subtitle: t('Min 8 chars, incl. 1 symbol & number'),
        onBack: () => history.goBack()
    }

    const HideSuccessModal = () => {
        setShowPopup(false)
        history.push('/signup')
    }

    const ValidateForm = useMemo(() => {
        return !(formData.old_password != '' && Validation.validate('password', formData.password) === 'success');
    }, [formData]);

    return (
        <OnbHOC {...OnbHOCProps}>
            <>
                <form onSubmit={onSubmit} id='changePwdForm'>
                    <Row>
                        <Col xs={12}>
                            <FloatingInput
                                className='m-0'
                                name="old_password"
                                id="old_password"
                                label={t("Current password")}
                                type="password"
                                value={formData.old_password}
                                onChange={handleChange}
                                iconClass='icon-eye-cancel'
                            />
                        </Col>
                        <Col xs={12}>
                            <FloatingInput
                                className='m-0'
                                name="password"
                                id="password"
                                label={t("New password")}
                                type="password"
                                value={formData.password}
                                onChange={handleChange}
                                iconClass='icon-eye-cancel'
                                password={formData.old_password}
                            />
                        </Col>

                        <Col xs={12}>
                            <Button type="submit" bsStyle="primary" className={`${Style.btn} m-t-10 m-b-15`} block tabIndex={3} disabled={ValidateForm || posting}>{t("Reset")}</Button>
                        </Col>

                    </Row>
                </form>
                {
                    isShowPopup &&
                    <SuccessModal show={isShowPopup} onHide={HideSuccessModal} title={t('Congratulations!')} subtitle={t("You've successfully changed your password")} icon='icon-thumbs-up' btnText={t("Back to Login")}/>
                }
            </>
        </OnbHOC>
    )
}
export default withRedux(ChangePassword)