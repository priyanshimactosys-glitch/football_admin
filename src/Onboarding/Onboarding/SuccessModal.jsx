import React from 'react';
import { Modal } from 'react-bootstrap';
import { AppLabels } from "helper/AppLabels";
import { isResponsiveModule } from 'Utilities/Utilities';
import { withRedux } from 'ReduxLib';

const SuccessModal = ({ onHide, show, title, subtitle, btnText = AppLabels.OK, icon = 'icon-tick' }) => {
    return (
        <Modal
            show={show}
            onHide={onHide}
            dialogClassName="custom-modal thank-you-modal link-send-success-modal small-show-modal"
            className="center-modal"
            bsClass={`${isResponsiveModule() ? 'responsive-modal' : ''} modal`}
        >
            <Modal.Header closeButton>
                <div className="header-modalbg">
                    <div className="md-icn-wrap">
                        <i className={`${icon} primary-icon`}></i>
                    </div>
                </div>
            </Modal.Header>
            <div>
                <Modal.Body>
                    <div className="thank-you-body">
                        <h4 className="text-bold">{title}</h4>
                        <p>{subtitle}</p>
                    </div>
                </Modal.Body>
                <Modal.Footer>
                    <a
                        href
                        onClick={onHide}
                        className="btn-single"
                    >
                        <span>{btnText}</span>
                    </a>
                </Modal.Footer>
            </div>
        </Modal>
    );
}
export default withRedux(SuccessModal);