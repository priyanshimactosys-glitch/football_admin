import React from 'react';
import {  Modal } from 'react-bootstrap';
import  { AppLabels } from "../helper/AppLabels";
import { isResponsiveModule } from '../Utilities/Utilities';

export default class SuccessModal extends React.Component {
    constructor(props, context) {
        super(props, context);
        this.state = {
            
        };
    }

    handleClick=()=>{
        this.props.HideSuccessModal();
    }

    render() {

        const { IsSuccessModalShow} = this.props;
        return (
                    <Modal
                        show={IsSuccessModalShow}
                        dialogClassName="custom-modal thank-you-modal link-send-success-modal small-show-modal" 
                        className="center-modal"
                        bsClass={`${isResponsiveModule() ? 'responsive-modal' : ''} modal`}
                    >
                        <Modal.Header closeButton>
                            <div className="header-modalbg">
                                <i className="icon-tick-circular primary-icon"></i>
                            </div>
                        </Modal.Header>
                        <div>
                            <Modal.Body>
                                <div className="thank-you-body">
                                    <h4 className="text-bold">{AppLabels.SUCCESS}</h4>
                                    <p>{AppLabels.EMAIL_SEND_SUCCESS_MESSAGE}</p>
                                </div>
                            </Modal.Body>
                            <Modal.Footer>
                                    <a 
                                        href
                                        onClick={()=>this.handleClick()}
                                        className="btn-single"
                                    >
                                        <span>{AppLabels.OK}</span>
                                    </a>
                            </Modal.Footer>
                        </div>
                    </Modal>
        );
    }
}