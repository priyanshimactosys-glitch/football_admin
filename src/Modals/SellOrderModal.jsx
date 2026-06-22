import React, { useState } from "react";
import { Modal } from "react-bootstrap";
import { AppLabels } from "../helper/AppLabels";
import { CommonLabels } from "../helper/AppLabels";
import { Images } from "OpinionTrade/Lib";
import * as WSC from "WSHelper/WSConstants";
import WSManager from 'WSHelper/WSManager';
import Slider from "react-rangeslider";
import { Utilities } from "Utilities/Utilities";
import _ from 'lodash';
import * as Constants from "helper/Constants";
import LazyImage from "LazyImage";
const API = {
  SELL_TRADE: WSC.oTradeURL + "trade/lobby/sell_trade",
  SELL_CANCEL: WSC.oTradeURL + "trade/lobby/sell_cancel",
  CANCEL_TRADE: WSC.oTradeURL + "trade/lobby/cancel_trade",
}
const SellOrderModal = (props) => {
  const exceptThisSymbols = ["e", "E", "+", "-", "."];
  const { currency_code } = Utilities.getMasterData()
  const [contestItem] = useState(props.contestItem);
  const [QuestionData] = useState(props.QuestionData);
  const [entervalue, setEntervalue] = useState(props.contestItem.qty);
  const [is_open, setOpen] = useState(props.IsShow);
  const [is_api_calling, setIsApiCalling] = useState(false);
  const [toggleSwitch, setToggleSwitch] = useState(false);
  const [quantity, setQuantity] = useState("1");
  const [value, setValue] = useState(1);
  const [pricevalue, setPricevalue] = useState(contestItem.answer == '1' ? parseFloat(QuestionData.option1_val).toFixed(1) : parseFloat(QuestionData.option2_val).toFixed(1));
  const handleQtyValueChange = (value) => {
    if (value.length && value.length > 5) { return }
    setEntervalue(value);
  };
  const {isResponsive} = props;
  const handleValueChange = (value) => {
    if (value > 5000) {
      return false
    }
    setEntervalue(value);
    if (value <= 50) {
      setQuantity(1)
    } else if (value <= 500) {
      setQuantity(2)
    } else if (value <= 2000) {
      setQuantity(3)
    } else {
      setQuantity(4)
    }
    setValue(value);
  };
  const onPriceChange = (pricevalue) => {
    setPricevalue(pricevalue);
  };
  const Pricehandle = _.debounce(onPriceChange, 10);
  const PricehandleChange = (pricevalue) => {
    Pricehandle(pricevalue);
  };
  const returnValue = () => {
    const val = pricevalue*parseFloat(contestItem.qty || 0).toFixed(1) - parseFloat(contestItem.qty || 0).toFixed(1)*parseFloat(contestItem.entry_fee || 0).toFixed(1)
    return val;
  }
  const yes_no_text = () => (contestItem.answer == '1') ? AppLabels.YES.toUpperCase() : AppLabels.NO.toUpperCase()
  const sellingTradeApiCall = () => {
    setIsApiCalling(true);
    const params = { type: contestItem.answer, question_id: contestItem.question_id, request_id: contestItem.request_id, quantity: entervalue, price: pricevalue }
    WSManager.Rest(API.SELL_TRADE, params).then(({ response_code, message, data, ...res }) => {
      if (response_code == WSC.successCode) {
        props.updateTrade(contestItem.question_id)
        Utilities.showToast(message, 1000);
        props.BtnClose()
        setOpen(false)       
      } else {
        Utilities.showToast(message, 5000);
        setOpen(false)
      }
    });
  }
  
  return (
    <div>
      <Modal
        show={is_open}
        dialogClassName="custom-modal Contest-Details-Modal opinion-modal cancel-order-modal ot-order-modal "
        className="center-modal "
        bsClass={`${Constants.SELECTED_GAMET == Constants.GameType.OpinionTradeFantasy ? 'op_trade-backdrop' : ''} ${isResponsive ? 'responsive-modal' : ''}  modal`}
      >
        <Modal.Header className="opinion-header">

          <Modal.Title>{`${AppLabels.SELL} ‘’ ${yes_no_text()}” ${AppLabels.ORDER}`}</Modal.Title>
          <a href onClick={props.BtnClose} className="modal-close pr-close">
            <i className="icon-close"></i>
          </a>
        </Modal.Header>
        {QuestionData && contestItem &&
          <Modal.Body className={is_api_calling ? "pointer-events-none" : "pointer-events-auto"}>
            <div className="ot-team-info">
              <div className="ot-question-row">
                <span className="name">{QuestionData.question}</span>
              </div>
              <div className='quantity-view sell-order'>
                <div className='col-view'>
                  <span className='label'>{AppLabels.QUANTITY_TEXT}</span>
                  <span className='value'>{contestItem.qty}</span>
                </div>
                <div className='col-view'>
                  <span className='label'>{AppLabels.INVESTMENT}</span>
                  <span className='value'>{currency_code.currency_code}{parseFloat(contestItem.entry_fee)*parseFloat(contestItem.qty)}</span>
                </div>
                <div className='col-view'>
                  <span className='label'>{AppLabels.RETURN}</span>
                  <div className="value-row">
                    <span className={`value ${returnValue() > 0 ? 'earn' : returnValue() < 0 ? 'loss' : ''}`}>{currency_code.currency_code}{returnValue()}</span>
                    {returnValue()!==0 && <i className={`icon-down-arrow ${returnValue() > 0 ? 'earn' : returnValue() < 0 ? 'loss' : ''}`}/>}
                  </div>
                </div>
              </div>
            </div>
            <div className="ot-price-body border-none">
              <div className="upper-box">
                <div className="ot-lf-rgt-group">
                  <div className="ot-lft lbl">
                    <span className="lbl"> {AppLabels.Price}</span>
                  </div>
                  <div className="ot-rgt">
                    <span className="lbl">{QuestionData.currency_type == 1 ? currency_code : <LazyImage alt="" src={Images.IC_COIN} />}{parseFloat(pricevalue).toFixed(1)}</span>
                  </div>
                </div>
                <div className="ot-range-custom">
                <i className="ot-btn-range icon-remove" />
                  <Slider
                    min={0.5}
                    step={0.5}
                    max={9.5}
                    value={pricevalue}
                    onChange={PricehandleChange}
                  />
                  <i className="ot-btn-range icon-plus" />
                </div>
                <div className="ot-range-text">
                  <span className="ot-sm-text">{true == 1 ? currency_code : <LazyImage alt="" src={Images.IC_COIN} />}0.5</span>
                  <span className="ot-sm-text">{true == 1 ? currency_code : <LazyImage alt="" src={Images.IC_COIN} />}9.5</span>
                </div>
              </div>
              {Number(contestItem.qty) > 0 &&
            <div className="cancel-low-box">
              <div className="cancel-ot-lf-rgt-group">
                <div className="ot-lft lbl">
                  <span className="cancel-lbl"> {CommonLabels.QUANTITY_TEXT}</span>
                </div>
                <div className="cancel-ot-rgt cancel-enter-qnt">
                  <input
                    type="number"
                    onKeyDown={e => exceptThisSymbols.includes(e.key) && e.preventDefault()}
                    onChange={(e) => handleQtyValueChange(e.target.value)}
                    className="form-control"
                    value={entervalue}
                    maxLength={5}
                  />
                  <div className="cancel-ot-sm-text">
                    {CommonLabels.ENTER_QUANTITY_TEXT}
                  </div>
                </div>
              </div>
            </div>}
            </div>
            <button disabled={is_api_calling || Number(entervalue)==0 || entervalue=="" || (Number(entervalue) > Number(contestItem.qty))} onClick={() => { sellingTradeApiCall() }} className="sell-btn">{`${AppLabels.SELL_ORDER_OF}${" "}${yes_no_text()}`}</button>
          </Modal.Body>}
      </Modal>
    </div>
  );
};

export default SellOrderModal;
