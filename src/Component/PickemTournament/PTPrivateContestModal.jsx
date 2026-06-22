import React from 'react'
import { Modal } from 'react-bootstrap';
import { AppLabels } from "../../helper/AppLabels";
import { Utilities } from '../../Utilities/Utilities';
import { Trans } from 'react-i18next';

const PTPrivateContestModal = (props) => {
  const { ShowPrivate, isResponsive, MHide } = props
  return (
    <Modal
      show={ShowPrivate}
      onHide={MHide}
      dialogClassName="thank-you-modal Pt-contest-Modal"
      className="center-modal"
      bsClass={`${isResponsive ? 'responsive-modal' : ''} modal`} >
      <Modal.Header closeButton>
      </Modal.Header>
      <Modal.Body>
        <div className='banner-container'>
          <div className="banner-text-new">
            <Trans>Wondering</Trans><br/>
            <Trans>What's a Private Tournament?</Trans>
          </div>
        </div>
        <div className='bottom-container'>
          <div className='bg-bar-container bg-bar-container-new'></div>
          <div className='banifits-list'>
            <div className='banifits-container first-child-txt'>
              <div className="private-contest-shadow">  <i className='icon-friends'/></div>
              <div className='banifits-label'>{AppLabels.PLAY_WITH_FRIENDS}</div>
            </div>
            <div className='banifits-container second-child-txt'>
              <div className='banifits-label'><Trans>Send Personal Invites</Trans></div>
              <div className="private-contest-shadow"><i className='icon-email-plus'/></div>
            </div>
            {
              Utilities.getMasterData().a_free_to_play == 1 ?
                <div className='banifits-container third-child-txt'>
                  <div className="private-contest-shadow"><i className='icon-trophy'></i></div>
                  <div className='banifits-label'>{AppLabels.WIN} {AppLabels.PRIZES}</div>
                </div>
                :
                <div className='banifits-container third-child-txt'>
                  <div className="private-contest-shadow"><i className='icon-prize-breakup'></i></div>
                  <div className='banifits-label'>{AppLabels.EARN_COMMISION}</div>
                </div>

            }
          </div>
        </div>
        <div className='bttm-last'>
          <div className="btn-create" onClick={() => props.gotoPrivateContest()}>
            <span><Trans>Create Tournament</Trans></span>
          </div>
          <div className='terms-text'><Trans>By tap/click on Create Tournament you agree to the</Trans>
            <span>
              <a className='primary' target='_blank' href="/terms-condition"> {AppLabels.TC} </a>
            </span>
          </div>
        </div>
      </Modal.Body>
    </Modal>
  );
}

export default PTPrivateContestModal