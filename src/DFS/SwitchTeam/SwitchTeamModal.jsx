import React, { useEffect, useRef, useState } from 'react'
import SwitchTeam from './SwitchTeam';
import { Modal } from "react-bootstrap";
import { isResponsiveModule } from 'Utilities/Utilities';



const SwitchTeamModal = ({ mShow, mHide, state, history, refreshModal }) => {
    return (
       <div>
        <Modal
            show={mShow}
            onHide={mHide}
            bsSize="large"
            dialogClassName="switch-team-modal-new"
            className="stock-f"
            bsClass={`${isResponsiveModule(1) ? 'responsive-modal' : 'moduleft-modal'} modal`}
        >
            <Modal.Body>
              
                <SwitchTeam state={state} is_modal={true} history={history} closeModal={()=>{refreshModal()}}/>
            </Modal.Body>
            <a href className="modal-close" onClick={mHide}>
                    <i className="icon-close" style={{ color: "#FFFFFF" }}></i>
                </a>   
        </Modal>
       
    </div>
    )
}
export default SwitchTeamModal;