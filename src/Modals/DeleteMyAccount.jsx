import React from 'react';
import { Modal,  Button, FormGroup, Row, Col, Checkbox } from 'react-bootstrap';
import { DELETE_MY_ACCOUNT } from 'WSHelper/WSCallings';
import * as WSC from "WSHelper/WSConstants";
import WSManager from 'WSHelper/WSManager';
import { logoutUser } from "WSHelper/WSCallings";
import { Trans } from 'react-i18next';
import { Utilities } from 'Utilities/Utilities';
class DeleteMyAccount extends React.Component {
    constructor(props, context) {
        super(props, context);
        this.state = {
            isLoading: false,
            isChecked: false,
            isDeleted: false
        };
    }
    onDelete = () => {
        this.props.onLoad({
            isLoading: true
        });
        DELETE_MY_ACCOUNT().then((responseJson) => {
            if (responseJson && responseJson.response_code == WSC.successCode) {
                this.setState({ isChecked: false });
                Utilities.gtmEventFire('delete_account', {
                    'delete_account': "Yes"
                }, false)
                this.props.onLoad({
                    isLoading: false
                });
                this.setState({ isDeleted: true });
            }
        })
    }
    onLogOff = () => {
        this.props.onLoad({
            isLoading: true
        });
        let param = {
            Sessionkey: WSManager.getToken()
        }
        logoutUser(param).then((responseJson) => {
            if (responseJson.response_code == WSC.successCode) {
                WSManager.logout();
            }
            setTimeout(() => {
                this.props.onLoad({
                    isLoading: false
                });
            }, 200);
        })
    }
    handleValidation = () => {
        this.setState({
            isChecked: !this.state.isChecked
        })
    }
    render() {
        const { isChecked, isDeleted } = this.state;
        return (
            <>
            {!isDeleted && <Modal
                    show={this.props.mShow}
                    onHide={this.props.IsConfirmationPopupHide}
                    dialogClassName="custom-modal thank-you-modal confirmation-modal confirmation-modal-contestlist header-circular-modal "
                    className="center-modal confirm-new delete-modal-new"
                >
                    <Modal.Header closeButton onHide={this.props.IsConfirmationPopupHide}>
                        <div className="modal-img-wrap">
                            <div className="wrap d-flex">
                                <i className="icon-warning"></i>
                            </div>
                        </div>
                        <div className='Confirm-header '>
                        <Trans>Delete Account?</Trans>
                        </div>
                    </Modal.Header>
                    <Modal.Body>
                        <div className='txt delete-modal'><Trans>This is permanent!</Trans></div>
                        <div className='text delete-modal'>
                        <Trans>When you delete your account, you won`t be able to retrive the account details, game data.Your Deposit balance and Winning balance will be lost once the account is deleted. Please ensure you have all the winnings and deposits withdrawn. The account will be deleted in the coming 45 days and all the data will be wiped out. You cannot login or sign-up with the same details after account deletion on this platform.</Trans>
                           </div>
                        <Row className='align-items-baseline mt-4'>
                            <Col xs={1}>
                                <FormGroup>
                                    <Checkbox
                                        name='validate'
                                        className="custom-validate-check text-right"
                                        onChange={this.handleValidation}
                                        checked={isChecked}
                                    >
                                    </Checkbox>
                                </FormGroup>
                            </Col>
                            <Col xs={11}>
                                <p className="auth-txt delete-modal" onClick={this.handleValidation} style={{ marginTop: 0, padding: 0 , fontSize: 12 }}>
                                <Trans>I agree to delete my account and acknowlege to clear all my data from the platform.</Trans>  </p>
                            </Col>
                        </Row>
                        <Button className={`btn-view-order ${isChecked ? " dcolo" : ' dcolo-disable'} `} disabled={!isChecked} type='submit' onClick={() => this.onDelete()}><Trans>Delete Account</Trans></Button>
                    </Modal.Body>
                </Modal>}

                {isDeleted && <Modal
                    show={isDeleted}
                    dialogClassName="custom-modal thank-you-modal confirmation-modal confirmation-modal-contestlist header-circular-modal delete-modal"
                    className="center-modal confirm-new"
                >
                    <Modal.Header>
                        <div className="modal-img-wrap">
                            <div className="wrap">
                                <i className="ic icon-delete"></i>
                            </div>
                        </div>
                        <div className='Confirm-header '>
                        <Trans>Account is Deleted Successfully</Trans>
                        </div>
                    </Modal.Header>

                    <Modal.Body>

                        <div className='text delete-modal mt-2'>
                        <Trans>We have permanently deleted your account. We're sorry to see you leave. You are always welcome to come back again and enjoy</Trans>
                        </div>
                        <Button className="btn-view-order" bsStyle="primary" type='submit' onClick={() => this.onLogOff()}><Trans>GOT IT!</Trans></Button>
                    </Modal.Body>
                </Modal>}
            </>
        );
    }
}
export default DeleteMyAccount