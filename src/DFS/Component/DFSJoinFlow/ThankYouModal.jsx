import React, { useState } from 'react';
import { Modal } from 'react-bootstrap';
import { AppLabels } from "helper/AppLabels";
import WSManager from 'WSHelper/WSManager';
import { GameType, SELECTED_GAMET } from 'helper/Constants';
import { _isEmpty, isResponsiveModule, Utilities } from 'Utilities/Utilities';
import ls from 'local-storage';
import { CommonLabels } from "helper/AppLabels";
import * as Constants from "helper/Constants";
import { withRouter } from 'react-router-dom';
const ThankYouModal = ({
    show = false,
    onHide = () => { },
    isResponsive,
    isChildModal,
    is_from = '',
    gotoEvent,
    ...props }) => {
    const [isH2Hmessage, setH2Hmessage] = useState('')
    return (
        <Modal
            show={show}
            dialogClassName="custom-modal thank-you-modal"
            className="center-modal"
            bsClass={`${isChildModal ? 'is_child' : ''} ${isResponsiveModule() ? 'responsive-modal' : ''} modal`}
        >
            <Modal.Header>
                <div className="header-modalbg">
                    <i className="icon-tick-circular primary-icon"></i>
                </div>
            </Modal.Header>
            <Modal.Body>
                <div className="thank-you-body">
                    <h4>{AppLabels.JOIN_SUCCESS_TITLE}</h4>
                    {
                        <p>
                            {
                                isH2Hmessage && !_isEmpty(isH2Hmessage) ?
                                    AppLabels.THANKU_MESSAGE_H2H :
                                    AppLabels.JOIN_SUCCESS_MESSAGE
                            }
                        </p>
                    }
                </div>
            </Modal.Body>
            <Modal.Footer className='custom-modal-footer'>
                <div className="btn-grops-footer">
                    {
                        <a onClick={() => gotoEvent('1')}>
                            <span>{AppLabels.JOIN_MORE_POPUP} <br></br> {AppLabels.CONTESTS_POPUP}</span>
                        </a>}
                    <a onClick={() => gotoEvent('2')}>
                        {
                            <span>{is_from == 'MyContest' ? AppLabels.DISMISS : AppLabels.SEE_MY_CONTESTS}</span>
                        }
                    </a>
                </div>
            </Modal.Footer>
        </Modal>
    );
}
export default ThankYouModal