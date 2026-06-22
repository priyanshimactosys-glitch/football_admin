import React from 'react'
import { Modal } from 'react-bootstrap';
import { isResponsiveModule } from 'Utilities/Utilities';
import  { AppLabels } from "helper/AppLabels";
import { Trans } from 'react-i18next';
function ResetTeamModal(props) {
    const { MShow, MHide, isResponsive, onYesCallback, from } = props;
  return (
    <div>
        <Modal
            show={MShow}
            onHide={MHide}
            dialogClassName="custom-modal reset-team-modal"
            className="center-modal"
            bsClass={`${isResponsiveModule(1) ? 'responsive-modal' : 'moduleft-modal'} modal`}
        >
            <Modal.Header >
                {from == 'bench' ? AppLabels.ALERT : `${AppLabels.CLEAR} ${AppLabels.TEAM}`}            
            </Modal.Header>
            <Modal.Body>
            <div className='reset-para'>{from == 'bench' ? `${AppLabels.ARE_YOU_SURE_TO_EXIT}` : <Trans>Are you sure you want to clear your player selections?</Trans>}</div>
            <div className='reset-bttm-btns'>
                <a href className="btn btn-primary btnno" onClick={()=>{MHide()}}>
                    <Trans>no</Trans>
                </a>  
                <a href className="btn btnyes" onClick={()=>{onYesCallback()}}>
                    <Trans>yes</Trans>
                </a>  
            </div>
            </Modal.Body>             
        </Modal>
    </div>
  )
}
export default ResetTeamModal