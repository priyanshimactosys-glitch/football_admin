import React from 'react';
import { Modal } from 'react-bootstrap';
import { Utilities } from '../../Utilities/Utilities';
import  { AL } from "../../helper/AppLabels";
import LazyImage from 'LazyImage';

class ViewProofFPPModal extends React.Component {
    constructor(props, context) {
        super(props, context);
        this.state = {
        };
    }

    render() {

        const { mShow, mHide, viewProofData, correctAns} = this.props.data;

        return (
                    <Modal
                        show={mShow}
                        onHide={mHide}
                        dialogClassName="custom-modal view-proof-modal"
                        className="center-modal"
                    >
                        <div className="modal-header">
                            <div className="que">
                                {viewProofData.desc}
                            </div>
                            <div className="ans">
                                {correctAns}
                            </div>
                            <div className="correct-ans-text">
                                {AL.CORRECT_ANS}
                            </div>
                        </div>    
                        <div className="modal-body">
                            <div className="proof-text">
                                {AL.PROOF}
                            </div>
                            <div className="proof-section">
                                <p>{viewProofData.proof_desc}</p>
                                <LazyImage src={Utilities.getOpenPredURL(viewProofData.proof_image)} alt=""/>
                            </div>
                        </div> 
                    </Modal>
        );
    }
}

export default ViewProofFPPModal;