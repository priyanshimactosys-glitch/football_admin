import React from 'react';
import { Modal } from 'react-bootstrap';
import { withRouter } from 'react-router-dom';
import { AppLabels } from "../../../../helper/AppLabels";
import { CommonLabels } from "../../../../helper/AppLabels";
import Images from '../../../../components/images';
import { Utilities } from '../../../../Utilities/Utilities';
import LazyImage from 'LazyImage';

const RefundModal = ({
  isResponsive,
  allow_props = {},
  entryfeeType,
  remaining_coin = 0,
  isShow = false,
  defined = () => { },
  confirm = () => { },
  ...props }) => {    

  return (
    <Modal
      show={isShow}
      onHide={defined}
      dialogClassName="custom-modal rules-scoring-modal header-circular-modal overflow-hidden"
      className="center-modal props-rl"
      bsClass={`${isResponsive ? 'responsive-modal' : ''} modal`}
    >
      <Modal.Header closeButton onHide={defined}>
        <div className="modal-img-wrap">
          <div className="wrap">
            <i className="icon-card-ic"></i>
          </div>
        </div>
        <div className="modal-img-wrap">
          <div className="wrap">
            <i className="icon-note"></i>
          </div>
        </div>
      </Modal.Header>
      <Modal.Body>
      <div>
         <h4 className='modal-title-h4'>
            {CommonLabels.REFUND_TXT1} <br />
            {
              (entryfeeType.value == 2) ?
                <>
                  <LazyImage className="coin-img" src={Images.IC_COIN} alt="" />{" "}
                  {remaining_coin}{" "}
                  {AppLabels.coins}{" "}
                </>
                :
                <>
                  {Utilities.getMasterData().currency_code}{" "}
                  {remaining_coin}{" "}
                </>
            }
            {CommonLabels.REFUND_TXT2}
          </h4>
          </div>
        <div className="round-btn-footer">
          <a onClick={confirm}>{AppLabels.CONFIRM}</a>
        </div>
      </Modal.Body>
    </Modal>)
};

export default withRouter(RefundModal);