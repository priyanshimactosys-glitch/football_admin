import React, { useEffect, useState } from "react";
import { AppLabels } from "../helper/AppLabels";
import { Utilities } from "Utilities/Utilities";
import _ from 'lodash';
import Images from "components/images";
import WSManager from "WSHelper/WSManager";
import * as WSC from "WSHelper/WSConstants";
const API = {
  CANCEL_TRADE: WSC.oTradeURL + "trade/lobby/cancel_trade",
}
const CancelExitOrder = (props) => {
  const [contestItem] = useState(undefined);
  const [QuestionData] = useState(props.QuestionData);
  const [selectedTradeData] = useState(props.selectedTradeData);
  const [is_api_calling, setIsApiCalling] = useState(false);
  const [yesCheckBox, setIsYesCheckBox] = useState(true);
  const [noCheckBox, setIsNoCheckBox] = useState(true);
  
  const cancelTradeApiCall = () => {
    setIsApiCalling(true);
    const params = { type: '3', event_id: QuestionData.event_id, request_id:'', quantity: '' }
    if (yesCheckBox && noCheckBox) {
      params.type = '3';
    } else if (yesCheckBox && !noCheckBox) {
      params.type = '1';
    } else if (!yesCheckBox && noCheckBox) {
      params.type = '2';
    }
    WSManager.Rest(API.CANCEL_TRADE, params).then(({ response_code, message, data, ...res }) => {
      setIsApiCalling(false);
      if (response_code == WSC.successCode) {
        props.updateTrade(QuestionData.event_id)
        Utilities.showToast(message, 4000);
        props.BtnClose()
      } else {
        Utilities.showToast(message, 5000);
      }
    });
  }
  useEffect(() => {
    if(props.IsShow){
      const el = document.querySelector(".style_event__card__action__sheet___yMCC");
      var rect = el && el.getBoundingClientRect();
      if (rect && window.innerHeight - rect.bottom < 150 && rect.top > 600) {
        el.classList.add("bottom-sheet-up");
      }
    }
  }, [props.IsShow]);

  const calculate = (key, answer) => {
    if (props.isLiveTrade && selectedTradeData && parseInt(selectedTradeData.no_unmatch_trade) > 0 && answer == 2) {
      if (key == 'entry_fee')
        return selectedTradeData.no_unmatch_amount;
      else return selectedTradeData.no_unmatch_trade
    }
    if (props.isLiveTrade && selectedTradeData && parseInt(selectedTradeData.yes_unmatch_trade) > 0 && answer == 1) {
      if (key == 'entry_fee')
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
  const isShowYes = () => {
    const tradeList = props.sortDetailsList ? props.sortDetailsList.filter(item => item.answer == '1' && item.t_status == "unmatched") : []
    const yesArray = tradeList.filter(item => item.answer == 1 && !props.isLiveTrade)
    if (yesArray.length > 0)
      return true;
    else if (props.isLiveTrade && selectedTradeData && parseInt(selectedTradeData.yes_unmatch_trade) > 0) {
      return true
    }
  }
  const isShowNO = () => {
    const tradeList = props.sortDetailsList ? props.sortDetailsList.filter(item => item.answer == '2' && item.t_status == "unmatched") : []
    const noArray = tradeList.filter(item => item.answer == 2)
    if (noArray.length > 0 && !props.isLiveTrade)
      return true;
    else if (props.isLiveTrade && selectedTradeData && parseInt(selectedTradeData.no_unmatch_trade) > 0) {
      return true
    }
  }
  const onChangeYesEvent = (e) => {
    if (contestItem) {
      return
    }
    setIsYesCheckBox(e.target.checked);
  }
  const onChangeNoEvent = (e) => {
    setIsNoCheckBox(e.target.checked);
  }
  const isCancelAllDsChck = () => {
    if ((isShowYes() && yesCheckBox) || (isShowNO() && noCheckBox)) {
      return true;
    }
  }
  return (
      <div className="style_bottom__sheet__wrapper__LAc70">
        <div className="style_bottom__sheet__info__container__EFUu7">
          {
            isShowYes() &&
              <div>
                <div className="style_bottom__sheet__info__order__item__Il8ZG">
                  <div className="style_bottom__sheet__info__order__left__GQwk5">
                    <label className="MuiFormControlLabel-root MuiFormControlLabel-labelPlacementEnd css-1jaw3da">
                      <span className="MuiButtonBase-root MuiCheckbox-root MuiCheckbox-colorPrimary MuiCheckbox-sizeMedium PrivateSwitchBase-root MuiCheckbox-root MuiCheckbox-colorPrimary MuiCheckbox-sizeMedium Mui-checked MuiCheckbox-root MuiCheckbox-colorPrimary MuiCheckbox-sizeMedium css-b0u13e" style={{ color: "rgb(38, 38, 38)" }}>
                          <input type="checkbox" disabled={contestItem ? true : false} onChange={onChangeYesEvent} className="yes-no-checkbox" defaultChecked={yesCheckBox} value={yesCheckBox} />
                      </span>
                      <span className="MuiTypography-root MuiTypography-body1 MuiFormControlLabel-label css-9l3uo3">{AppLabels.YES}</span>
                    </label>
                  </div>
                  <div className="style_bottom__sheet__info__order__middle__FjsAQ">
                    <div className="style_bottom__sheet__info__order__value__OXgzI" style={{ color: "#00cb0e" }}>{QuestionData.currency_type == 2 ? <img style={{ width: '12px', height: '12px', marginLeft: '3px', marginRight: '2px', marginBottom: '2px' }} alt="" src={Images.IC_COIN} /> : Utilities.getMasterData().currency_code}{calculate('entry_fee', 1)}</div>
                    <div className="style_bottom__sheet__info__order__label__5zUwe">{AppLabels.INVESTMENT}</div>
                  </div>
                  <div className="style_bottom__sheet__info__order__right__hMM99">
                    <div className="style_bottom__sheet__info__order__value__OXgzI">{calculate('qty', 1)}</div>
                    <div className="style_bottom__sheet__info__order__label__5zUwe">{AppLabels.Qty}</div>
                  </div>
                </div>
              </div>
          }
          {
            isShowNO() &&
              <div>
                <div className="style_bottom__sheet__info__order__item__Il8ZG">
                  <div className="style_bottom__sheet__info__order__left__GQwk5">
                    <label className="MuiFormControlLabel-root MuiFormControlLabel-labelPlacementEnd css-1jaw3da">
                      <span className="MuiButtonBase-root MuiCheckbox-root MuiCheckbox-colorPrimary MuiCheckbox-sizeMedium PrivateSwitchBase-root MuiCheckbox-root MuiCheckbox-colorPrimary MuiCheckbox-sizeMedium Mui-checked MuiCheckbox-root MuiCheckbox-colorPrimary MuiCheckbox-sizeMedium css-b0u13e" style={{ color: "rgb(38, 38, 38)" }}>
                          <input type="checkbox" disabled={contestItem ? true : false} onChange={onChangeNoEvent} className="yes-no-checkbox" defaultChecked={noCheckBox} value={noCheckBox} />
                      </span>
                      <span className="MuiTypography-root MuiTypography-body1 MuiFormControlLabel-label css-9l3uo3 deacitve">{AppLabels.NO}</span>
                    </label>
                  </div>
                  <div className="style_bottom__sheet__info__order__middle__FjsAQ">
                    <div className="style_bottom__sheet__info__order__value__OXgzI" style={{ color: "#EF4048" }}>{QuestionData.currency_type == 2 ? <img style={{ width: '12px', height: '12px', marginLeft: '3px', marginRight: '2px', marginBottom: '2px' }} alt="" src={Images.IC_COIN} /> : Utilities.getMasterData().currency_code}{calculate('entry_fee', 2)}</div>
                    <div className="style_bottom__sheet__info__order__label__5zUwe">{AppLabels.INVESTMENT}</div>
                  </div>
                  <div className="style_bottom__sheet__info__order__right__hMM99">
                    <div className="style_bottom__sheet__info__order__value__OXgzI">{calculate('qty', 2)}</div>
                    <div className="style_bottom__sheet__info__order__label__5zUwe">{AppLabels.Qty}</div>
                  </div>
                </div>
              </div>
          }
        </div>
        <div className={`style_bottom__sheet__action__container__Yq1Pr`}>
          <button onClick={() => { cancelTradeApiCall() }} disabled={!isCancelAllDsChck() || is_api_calling} className={`style_btn___yYMT style_bottom__sheet__action__button__0lih5 ${(!isCancelAllDsChck() || is_api_calling)?"disbale":""}`} type="button" style={{ color: "rgb(255, 255, 255)" }}>{AppLabels.CANCEL}</button>
        </div>
      </div>
  )
            
};
export default CancelExitOrder;
