import React from 'react';
import { Modal } from 'react-bootstrap';
import  { AppLabels } from "../../helper/AppLabels";
import { isResponsiveModule } from '../../Utilities/Utilities';

export default class QuitQuizAlert extends React.Component {
    constructor(props, context) {
        super(props, context);
        this.state = {
        };

    }

    render() {

        const { isShow, isHide, close } = this.props;

        return (
                    <Modal
                        show={isShow}
                        dialogClassName="custom-bg-modal custom-modal thank-you-modal confirmation-modal confirmation-modal-contestlist quiz-alert quiz-alert-modal"
                        className="center-modal custom-bg-modal-dialog"
                        backdropClassName="moreZindex"
                    bsClass={`${isResponsiveModule() ? 'responsive-modal' : ''} modal`}
                    >
                        <Modal.Header >
                            <div className='Confirm-header'> {AppLabels.ALERT} </div>
                        </Modal.Header>

                        <Modal.Body>
                            <React.Fragment>
                                <div className="my-alert-message-text">
                                    <span>{AppLabels.QUIZ_MSG_ALERT}</span>
                                </div>
                                <div className="dual-btn-sec">
                                    <a className='my-alert-button-text' onClick={() => close()}>{AppLabels.YES}</a>
                                    <a className='my-alert-button-text' onClick={() => isHide()}>{AppLabels.NO}</a>
                                </div>
                            </React.Fragment>
                        </Modal.Body>
                    </Modal>
        );
    }
}