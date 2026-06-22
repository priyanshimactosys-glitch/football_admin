import React from 'react'
import { Modal } from 'react-bootstrap';
import { isResponsiveModule } from 'Utilities/Utilities';
import  { AppLabels } from "helper/AppLabels";
import { Trans } from 'react-i18next';
function DeadlinePassedModal(props) {
    const { MShow, MHide } = props;
  return (
    <div>
        <Modal
            show={MShow}
            onHide={MHide}
            dialogClassName="custom-modal reset-team-modal deadline-modal"
            className="center-modal"
            bsClass={`${isResponsiveModule(1) ? 'responsive-modal' : 'moduleft-modal'} modal`}
        >
            <Modal.Header >
                <div className='modal-img-wrap'>
                    <Trans>Deadline Passed!</Trans>           
                    <span className='wrap'>
                        <i  className='icon-warning' />
                    </span>
                </div>
            </Modal.Header>
            <Modal.Body>
            <div className='reset-para'><Trans>You can’t join contests for this match anymore. Select another match to play.</Trans></div>            
                <div className='reset-bttm-btns deadline-wrap'>
                    <a href className="btn btn-deadline" onClick={()=>{MHide()}}>
                        <Trans>View Upcoming Matches</Trans>
                    </a>  
                </div>
            </Modal.Body>             
        </Modal>
    </div>
  )
}
export default DeadlinePassedModal