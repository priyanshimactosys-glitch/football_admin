import React from 'react';
import { Modal } from 'react-bootstrap';
import  { AppLabels } from "../helper/AppLabels";

export default class MyAlert extends React.Component {
    constructor(props, context) {
        super(props, context);
        this.state = {
        };

    }

    componentDidMount() {
    }

    render() {

        const { isMyAlertShow, onMyAlertHide, message, hidemodal,isFrom, isResponsive, fromBench } = this.props;
        const isMessage = fromBench ? `${AppLabels.ARE_YOU_SURE_TO_EXIT}` : message
        return (
                    <Modal
                        show={isMyAlertShow}
                        dialogClassName="custom-modal thank-you-modal confirmation-modal confirmation-modal-contestlist"
                        className={`center-modal ${this.props.isPropsDark ?'dark-modal':''}`}
                        bsClass={` ${isResponsive ? 'responsive-modal' : ''} modal`}
                    >
                        <Modal.Header >
                            <div className='Confirm-header'> {AppLabels.ALERT} </div>
                        </Modal.Header>

                        <Modal.Body>
                            <React.Fragment>
                                <div className="my-alert-message-text">
                                    <span>{isMessage}</span>
                                </div>
                            </React.Fragment>
                        </Modal.Body>
                        <Modal.Footer className={"custom-modal-footer " + ((isFrom == 'contest-listing' || isFrom == 'TimeOutAlert') ? 'single-btn-footer' : 'dual-btn-footer')}>
                            {
                                (isFrom == 'contest-listing' || isFrom == 'TimeOutAlert') ?
                                <a className='my-alert-button-text' onClick={() => hidemodal()}>{AppLabels.OK}</a>
                                :
                                <>
                                    <a className='my-alert-button-text' onClick={() => onMyAlertHide()}>{AppLabels.OK}</a>
                                    <a className='my-alert-button-text' onClick={() => hidemodal()}>{AppLabels.CANCEL}</a>
                                </>
                            }
                        </Modal.Footer>

                    </Modal>
        );
    }
}