import React from 'react';
import { Modal } from 'react-bootstrap';
import { Utilities, isResponsiveModule } from 'Utilities/Utilities';
import { AppLabels } from "../../helper/AppLabels";
import { Trans } from 'react-i18next';
import LazyImage from 'LazyImage';
import Images from 'components/images';


const CheckWinningsBreakup = ({ MShow, MHide, isResponsive, GPlusData }) => {
  return (
    <Modal
      show={MShow}
      onHide={MHide}
      dialogClassName=" custom-modal bench-intro-modal ad-backup-modal guaranteed-plus-modal checkWB-plus-modal"
      className="center-modal"
      bsClass={`${isResponsive ? 'responsive-modal' : ''} modal`}
    >
      <div className={`close-container close-WB-container ${isResponsiveModule(1)}`} onClick={MHide}>
        <i className="icon-close" />
      </div>
      <Modal.Body>
        <div className="checkWB-plus-header-view">
        <div className='checkWB-plus-header-container'>
          <div className="checkWB-plus-header">
            <i className="icon-guranteed-ic" />
            {AppLabels.GUARANTEED} <span className="plus-icon"><Trans>plus⁺</Trans></span> <Trans>better hai!</Trans>
          </div>
          <div className='get-ready-text'>
            <Trans>Get ready to play an all-new contest</Trans>
          </div>
          </div>

          <div className='image-container-CWB'>
            <img src={Images.CHECKWINNINGBREAKUP} alt="" />
          </div>
        </div>
        <div className='know-more-gPlusdetails-view'>
          <div className="checkWB-sub"><Trans>Bigger prize pool and more winners</Trans></div>
          <ul>
            <li><Trans>The Guaranteed Prize Pool and Rank 1 Winnings* keep increasing as more teams keep joining</Trans></li>
            <li><Trans>Number of winners increases as the contest keeps getting bigger</Trans></li>
          </ul>
          <div className="comparison-section">
            <div className="box current-checkWB">
              <div className="title"><i className="icon-guranteed-ic" /><Trans>Current Prize Pool</Trans></div>
              <div className="amount">{Utilities.getMasterData().currency_code}5 Crores</div>
              <div className="stat"><i className="icon-first_pos" />{Utilities.getMasterData().currency_code}27 Lakhs</div>
              <div className="stat stat-regular"><i className="icon-ic-trophy" />8,88,131 {AppLabels.WINNERS}</div>
            </div>

            <div className="middle-arrow checkWB-middle-arrow">
              <span className="circle">
                <i className="icon-left-arrow" />
              </span>
            </div>

            <div className="box max-checkWB">
              <div className="title"><Trans>Max Prize Pool</Trans></div>
              <div className="amount">{Utilities.getMasterData().currency_code}6 Crores</div>
              <div className="stat"><i className="icon-first_pos" />{Utilities.getMasterData().currency_code}32.4 Lakhs</div>
              <div className="stat stat-regular"><i className="icon-ic-trophy" />10,91,111 {AppLabels.WINNERS}</div>
            </div>
          </div>
          <div className='bottom-textWB-view'>
            <Trans>*Rank 1 winnings can only go up to a maximum of ₹1 Crore for a Guaranteed Plus contest.</Trans>
          </div>
        </div>


      </Modal.Body>

    </Modal>
  );
};

export default CheckWinningsBreakup;


