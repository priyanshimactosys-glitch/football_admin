import React, { useState } from "react";
import { Modal } from "react-bootstrap";
import { AppLabels } from "../helper/AppLabels";
import { Utilities } from "Utilities/Utilities";
import _ from 'lodash';
import Images from "components/images";
import WSManager from "WSHelper/WSManager";
import * as WSC from "WSHelper/WSConstants";
import * as Constants from "helper/Constants";
import Slider from "react-rangeslider";
import LazyImage from "LazyImage";
const API = {
  CANCEL_TRADE: WSC.oTradeURL + "trade/lobby/cancel_trade",
}
const CancelOrderModal = (props) => {
  const [is_swipe, setSwipe] = useState(false);
  const [is_cancel_all] = useState(props.isCancelAll);
  const [contestItem] = useState(props.contestItem);
  const [entervalue, setEntervalue] = useState(is_cancel_all ? "1" : props.contestItem.qty);
  const [QuestionData] = useState(props.QuestionData);
  const [selectedTradeData] = useState(props.selectedTradeData);
  const [is_open, setOpen] = useState(props.IsShow);
  const [is_api_calling, setIsApiCalling] = useState(false);
  const [yesCheckBox, setIsYesCheckBox] = useState(true);
  const [noCheckBox, setIsNoCheckBox] = useState(true);
  const {isResponsive} = props;
  const refundValue = () => {
    let val = 0;
    if (is_cancel_all) {
      if(yesCheckBox)
      val =  parseFloat(calculate('entry_fee', 1))
      if(noCheckBox)
      val = parseFloat(val) + parseFloat(calculate('entry_fee',2))
    } else {
      val = parseFloat(entervalue || 0)* parseFloat(contestItem.entry_fee)
    }
    return parseFloat(val).toFixed(1);
  }
  const cancelTradeApiCall = () => {
    setIsApiCalling(true);
    const params = { type: is_cancel_all?'3':contestItem.answer, event_id: QuestionData.event_id, request_id: is_cancel_all ? "" : contestItem.request_id, quantity: is_cancel_all ? "" : entervalue }
    if(is_cancel_all){
    if(yesCheckBox && noCheckBox){
      params.type='3';
    }else if(yesCheckBox && !noCheckBox){
      params.type='1';
    }else if(!yesCheckBox && noCheckBox){
      params.type='2';
    }
  }
    WSManager.Rest(API.CANCEL_TRADE, params).then(({ response_code, message, data, ...res }) => {
      setIsApiCalling(false);
      if (response_code == WSC.successCode) {
        props.updateTrade(QuestionData.event_id)
        Utilities.showToast(message, 4000);
        props.BtnClose()
        setOpen(false)
      } else {
        Utilities.showToast(message, 5000);
        setOpen(false)
      }
    });
  }
  const calculate = (key,answer) => {
    if(!is_cancel_all){
      if (key == 'entry_fee') {
           return parseFloat(contestItem[key]) * parseFloat(contestItem['qty']);
      } else {
          return parseFloat(contestItem[key]);
      }
    }
    if(is_cancel_all && props.isLiveTrade && selectedTradeData && parseInt(selectedTradeData.no_unmatch_trade)>0 && answer==2){
        if(key == 'entry_fee')
        return selectedTradeData.no_unmatch_amount;
        else return selectedTradeData.no_unmatch_trade
    }
    if(is_cancel_all && props.isLiveTrade && selectedTradeData && parseInt(selectedTradeData.yes_unmatch_trade)>0 && answer==1){
      if(key == 'entry_fee')
      return selectedTradeData.yes_unmatch_amount;
      else return selectedTradeData.yes_unmatch_trade
  }
    const filteredArray = props.sortDetailsList.filter(item => item.answer == answer && item.t_status == "unmatched")
    if (key == 'entry_fee') {
      return filteredArray.map(item => {
        return parseFloat(item[key]) * parseFloat(item['qty']);
      }).reduce((acc, current) => acc + current, 0);
    } else {
      return filteredArray.map(item => {
        return parseFloat(item[key]);
      }).reduce((acc, current) => acc + current, 0);
    }
  }
  const isShowYes = () =>{
    const tradeList = props.sortDetailsList? props.sortDetailsList.filter(item => item.answer == '1' && item.t_status == "unmatched"): []
      const yesArray= tradeList.filter(item=>item.answer==1 && !props.isLiveTrade)
     if(is_cancel_all && yesArray.length>0)
      return true;
    else if(props.isLiveTrade && selectedTradeData && parseInt(selectedTradeData.yes_unmatch_trade)>0){
      return true
    }
    else if(!is_cancel_all){
         return false;       
    }
  }
  const isShowNO = () =>{
    const tradeList = props.sortDetailsList? props.sortDetailsList.filter(item => item.answer == '2' && item.t_status == "unmatched"): []
    const noArray= tradeList.filter(item=>item.answer==2)
    if(is_cancel_all && noArray.length>0 && !props.isLiveTrade)
     return true;
    else if(is_cancel_all && props.isLiveTrade && selectedTradeData && parseInt(selectedTradeData.no_unmatch_trade)>0){
      return true
    }
   else if(!is_cancel_all){
        return false;       
   }
  }
  const onChangeYesEvent=(e)=>{
    if(contestItem){
      return
    }
      setIsYesCheckBox(e.target.checked);
  }
  const onChangeNoEvent=(e)=>{
    setIsNoCheckBox(e.target.checked);
  }
  const onQuantityChange = (qvalue) => {
    setEntervalue(qvalue);
  };
  const Qhandle = _.debounce(onQuantityChange, 10);
  const OnQuantChange = (qvalue) => {
    if(parseInt(contestItem.qty)>1)
     Qhandle(qvalue);
  };
  const isCancelAllDsChck = () =>{
    if(!is_cancel_all)
      return true;
    else{
      if((isShowYes() && yesCheckBox) || (isShowNO() && noCheckBox)){
        return true;
      }
    }
  }
  return (
    <div>
      <Modal
        show={is_open}
        onHide={() => {
          setOpen(false); 
          props.BtnClose();
        }}
        dialogClassName="custom-modal Contest-Details-Modal opinion-modal cancel-order-modal ot-order-modal"
        className="center-modal "
        bsClass={`${Constants.SELECTED_GAMET == Constants.GameType.OpinionTradeFantasy ? 'op_trade-backdrop' : ''} ${isResponsive ? 'responsive-modal' : ''}  modal`}>
        <Modal.Body className={is_swipe ? "pointer-events-none padding" : "pointer-events-auto padding"}>
          <div onClick={(e)=> {e.stopPropagation();props.BtnClose()}} className="modal-close">
            <i className="icon-close"></i>
          </div>
          <div className="ot-team-info">
            <div className="ot-question-row">
              <div className="name">{QuestionData.title}</div>
              <div className="ot-flag">
                <LazyImage 
                src={
                  QuestionData.image_name
                        ? Utilities.OT_IMG_URL(QuestionData.image_name, 'trade/event/')
                        : (Images.default_opinion) 
                }
                 alt="" />
              </div>
            </div>
          <div className='quantity-view'>
       { !is_cancel_all &&
         <div className="ot-range-cancel-view">
            <div className="flex-row">
            <span className="quantity-text">{AppLabels.QUANTITY_TEXT}</span>
            <span className="quantity-text">{entervalue}</span>
            </div>
                <Slider
                  min={parseInt(contestItem.qty)>1?1:0}
                  step={1}
                  max={contestItem.qty}
                  value={entervalue}
                  onChange={OnQuantChange}
                />
              </div>}
        {!is_cancel_all &&
          <div className="dashed-container">
          <div className='row yes-row'>
            <div className='col-ot-rgt single-view'>
            <span className="ys-text new-ds">{contestItem.answer==1?AppLabels.YES:AppLabels.NO}</span>
              <div className='colgrp'>
                <span className='label'>{AppLabels.INVESTMENT}</span>
                <span className='value'>{QuestionData.currency_type == 2? <img style={{width:'12px',height:'12px',marginLeft:'3px',marginRight:'2px',marginBottom:'2px'}} alt="" src={Images.IC_COIN}/>:Utilities.getMasterData().currency_code}{calculate('entry_fee', 1)}</span>
              </div>
              <div className='colgrp last'>
              <span className='label'>{AppLabels.QUANTITY_TEXT}</span>
                <span className='value'>{calculate('qty', 1)}</span>
              </div>
              <div className='colgrp last'>
              <span className='label'>{AppLabels.BUY_PRICE}</span>
                <span className='value'>{calculate('entry_fee', 1)}</span>
              </div>
            </div>
          </div>
          </div>  }
         {is_cancel_all && 
         <div className='row yes-row'>
            <span className="select-order-cancel-text">{AppLabels.SELECT_ORDER_TO_CANCEL}</span>
            </div> }
          {isShowYes() && 
          <div className='row yes-row'>
            <div className='col-ot-lf'>
              <label className='header'>
                <input type="checkbox" disabled={contestItem?true:false} onChange={onChangeYesEvent} className="yes-no-checkbox" defaultChecked={yesCheckBox} value={yesCheckBox}/>
                <span className="ys-text">{AppLabels.YES}</span>
              </label>
            </div>
            <div className='col-ot-rgt'>
              <div className='colgrp'>
                <span className='value'>{QuestionData.currency_type == 2? <img style={{width:'12px',height:'12px',marginLeft:'3px',marginRight:'2px',marginBottom:'2px'}} alt="" src={Images.IC_COIN}/>:Utilities.getMasterData().currency_code}{calculate('entry_fee', 1)}</span>
                <span className='label'>{AppLabels.INVESTMENT}</span>
              </div>
              <div className='colgrp last'>
                <span className='value'>{calculate('qty', 1)}</span>
                <span className='label'>Qty</span>
              </div>
            </div>
          </div>}
          {isShowNO() && 
          <div className='row no-row'>
          <div className='col-ot-lf'>
            <label className='header'>
              <input onChange={onChangeNoEvent} disabled={contestItem?true:false} type="checkbox" className="yes-no-checkbox"  defaultChecked={noCheckBox}   value={noCheckBox}/>
              <span className="no-text">{AppLabels.NO}</span>
            </label>
            </div>
            <div className='col-ot-rgt'>
              <div className='colgrp'>
                <span className='value'>{QuestionData.currency_type == 2? <img style={{width:'12px',height:'12px',marginLeft:'3px',marginRight:'2px',marginBottom:'2px'}} alt="" src={Images.IC_COIN}/>:Utilities.getMasterData().currency_code}{calculate('entry_fee', 2)}</span>
                <span className='label'>{AppLabels.INVESTMENT}</span>
              </div>
              <div className='colgrp last'>
                <span className='value'>{calculate('qty', 2)}</span>
                <span className='label'>Qty</span>
              </div>
            </div>
          </div>}
        </div>
          </div>
            <div className={`ot-bttm-bx ${is_cancel_all?'':'is-single'}`}>            
            <button disabled={!isCancelAllDsChck() || is_api_calling || Number(entervalue)==0 || entervalue=="" || (!is_cancel_all && Number(entervalue) > Number(contestItem.qty))} onClick={() => { cancelTradeApiCall() }} className="sell-btn">{is_cancel_all ? AppLabels.CANCEL_ORDERS : AppLabels.CANCEL_ORDER}</button>
          </div>
          <div className="refund-view new-changes">
              <span>
                {AppLabels.ON_CANCELLING} {QuestionData.currency_type == 2? <img style={{width:'12px',height:'12px',marginLeft:'3px',marginRight:'2px',marginBottom:'2px'}} alt="" src={Images.IC_COIN}/>:Utilities.getMasterData().currency_code}{refundValue()} {AppLabels.WILL_BE_REFUNDED}
              </span>
            </div>
        </Modal.Body>
      </Modal>
    </div>
  );
};
export default CancelOrderModal;
