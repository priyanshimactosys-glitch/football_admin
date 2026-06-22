
import React, { useState } from "react";
import _ from 'lodash';
import './HistoryModal.scss'
import AdvancedSettings from "./AdvancedSettings";
import { Utilities } from "Utilities/Utilities";
import LazyImage from "LazyImage";
import Images from 'components/images';
import * as WSC from "WSHelper/WSConstants";
import WSManager from 'WSHelper/WSManager';
import { AppLabels } from "helper/AppLabels";

const API = {
  SAVE_BP_SL: WSC.oTradeURL + "trade/lobby/save_bp_sl",
}
const HistoryModal = ({ returnValue,paneState, openPane, updateTrade, QuestionData }) => {
  const [objAdvanceSetting, setAdvanceSettings] = useState({
    profit: {
      expand: false,
      price: isValidNumberString(paneState.book_profit) ? paneState.book_profit : parseFloat(Number(paneState.entry_fee) + Number(paneState.entry_fee == 9.5 ? 0 : 0.5)).toFixed(1),
      quantity: paneState.bp_qty || 1
    },
    stop_loss: {
      expand: false,
      price: isValidNumberString(paneState.stop_loss) ? paneState.stop_loss : parseFloat(Number(paneState.entry_fee) - Number(paneState.entry_fee == 0.5 ? 0 : paneState.entry_fee == 1 ? 0.5 : 1)).toFixed(1),
      quantity: paneState.sl_qty || 1
    },
    auto_cancel: {
      expand: false,
      quantity: isValidNumberString(paneState.auto_cancel) ? paneState.auto_cancel : 1
    },
  })
  function isValidNumberString(input) {
    try {
      const parsed = JSON.parse(input);
      return typeof parsed === "number" && !isNaN(parsed);
    } catch (e) {
      return false;
    }
  }
     const getOptions1 = (data, key) => {
            if (!data.outcomes)
            return 0
            const outcomes = JSON.parse(data.outcomes);
            if (outcomes[1]) {
            return outcomes[1][key];
            }
      }

     const getOptions2 = (data, key) => {
            if (!data.outcomes)
            return 0
            const outcomes = JSON.parse(data.outcomes);
            if (outcomes[2]) {
            return outcomes[2][key];
            }
      }
  const SAVE_BP_SL = (e) => {
    let params = {
      "request_id": paneState.request_id,
      "event_id": paneState.event_id,
      "st": paneState.t_status,
      "advanced": {
        ...(objAdvanceSetting.auto_cancel.expand && { "auto_cancel": objAdvanceSetting.auto_cancel.quantity }),
        ...(objAdvanceSetting.profit.expand && { "profit": { "price": objAdvanceSetting.profit.price, "qty": objAdvanceSetting.profit.quantity } }),
        ...(objAdvanceSetting.stop_loss.expand && { "stop_loss": { "price": objAdvanceSetting.stop_loss.price, "qty": objAdvanceSetting.stop_loss.quantity } }),
      }
    }
    WSManager.Rest(API.SAVE_BP_SL, params).then(({ response_code, data }) => {
      if (response_code == WSC.successCode) {
        updateTrade(paneState.question_id)
        openPane(undefined, e)
      }
    });
  }
  const {currency_code} = Utilities.getMasterData()
  return (
    <div className="style_bottom__sheet__container__MmkY9">
      <div className="style_bottom__sheet__details__kH9DX">
        <div className="style_bottom__sheet__header__container__lxS8T">
          <div className="style_bottom__sheet__header__wrapper__TVe_R">
            <div className="style_bottom__sheet__header__VxL9c" style={{ color: "rgb(51, 51, 51)" }}>
              <div className="style_bottom__sheet__header__title__lO9nF" style={{ color: "rgb(47, 19, 19)" }}>{paneState.answer == 1 ? getOptions1(QuestionData, 'key'): getOptions2(QuestionData, 'key')}</div>
              <div className="style_bottom__sheet__header__info__mz8uC" style={{ color: "rgb(51, 51, 51)" }}>
                <div className="style_bottom__sheet__header__status__NFrAZ" style={{ color: (QuestionData.status == 3 && (paneState.t_status == "sold" || paneState.t_status == 'unmatched' || paneState.t_status == 'sell' || paneState.t_status == 'matched' || paneState.t_status == 'bp')) ? "rgb(25, 123, 255)" : paneState.t_status == "cancel" ? "rgb(89, 89, 89)" : paneState.t_status == "matched" ? "rgb(7, 121, 76)" : (paneState.t_status == "sold" || paneState.t_status == "bp" || paneState.t_status == 'sell') ? "rgb(171, 71, 188)" : (paneState.t_status == "unmatched") ? "rgb(210, 152, 34)" : "", "background": (QuestionData.status == 3 && (paneState.t_status == "sold" || paneState.t_status == 'unmatched' || paneState.t_status == 'sell' || paneState.t_status == 'matched' || paneState.t_status == 'bp')) ? "rgb(232, 242, 255)" : paneState.t_status == "cancel" ? "rgb(237, 237, 237)" : paneState.t_status == "matched" ? "rgb(237, 247, 242)" : (paneState.t_status == "sold" || paneState.t_status == "bp" || paneState.t_status == 'sell' ) ? "rgb(243, 229, 245)" : (paneState.t_status == "unmatched") ? "rgb(255, 247, 229)" : "" }}>{
                  (QuestionData.status == 3 && (paneState.t_status == "sold" || paneState.t_status == 'unmatched' || paneState.t_status == 'sell' || paneState.t_status == 'matched' || paneState.t_status == 'bp')) ? AppLabels["SETTLED"] :
                    paneState.t_status == "sold" ? AppLabels["EXITED"] :
                      (paneState.t_status == "bp" || paneState.t_status == "sell") ? AppLabels["EXITING"] :
                        (paneState.t_status == "unmatched") ? AppLabels["PENDING"] :
                          paneState.t_status == "cancel" ? AppLabels["CANCELLED"] :
                            paneState.t_status == "matched" ? AppLabels["MATCHED"] :
                              ""
                }</div>
                <div className="style_bottom__sheet__header__order___YiA0">{AppLabels["Order ID"]} - {paneState.request_id}</div>
                <div className="style_bottom__sheet__header__date__ji54c">{Utilities.getFormatedDateTime(paneState.added_date, "MMM DD, YYYY HH:mm")}</div>
              </div>
            </div>
          </div>
        </div>
        <div>
          <div className="style_bottom__sheet__info__item__oYtzY">
            <div className="style_bottom__sheet__info__item__value__1buOd">{AppLabels["Order Type"]}</div>
            <div className="style_bottom__sheet__info__item__text__2nEbe">{paneState.txn_type == 2 ?AppLabels["Market"] : AppLabels["Limit"]}</div>
          </div>
          <div className="style_bottom__sheet__info__item__oYtzY">
            <div className="style_bottom__sheet__info__item__value__1buOd">{(paneState.t_status == "bp" || paneState.t_status == "sell")? AppLabels["Total matched Qty"] : AppLabels["Qty"]}</div>
            <div className="style_bottom__sheet__info__item__text__2nEbe">{paneState.qty}</div>
          </div>
          {
            (QuestionData.status == 3 && (paneState.t_status == "sold" || paneState.t_status == 'unmatched' || paneState.t_status == 'sell' || paneState.t_status == 'matched' || paneState.t_status == 'bp'))?
              <>
                <div className="style_bottom__sheet__info__item__oYtzY">
                  <div className="style_bottom__sheet__info__item__value__1buOd">{AppLabels["Price"]}</div>
                  <div className="style_bottom__sheet__info__item__text__2nEbe">{`${currency_code}${paneState.entry_fee}`}</div>
                </div>
                <div className="style_bottom__sheet__info__item__oYtzY">
                  <div className="style_bottom__sheet__info__item__value__1buOd">{AppLabels["Exit Qty"]}</div>
                  <div className="style_bottom__sheet__info__item__text__2nEbe">{`${paneState.qty}`}</div>
                </div>
                 <div className="style_bottom__sheet__info__item__oYtzY">
                  <div className="style_bottom__sheet__info__item__value__1buOd">{AppLabels["Exit Price"]}</div>
                  <div className="style_bottom__sheet__info__item__text__2nEbe">
                      {
                          paneState.currency == '1' ?
                            <span>{`${currency_code}${paneState.t_status == "sold"?(paneState.sell_price):(paneState.t_status == "bp") ? paneState.book_profit : paneState.status == '2'?"10.0":"0.0"}`}</span>
                            :
                            <>
                              <LazyImage alt="" src={Images.IC_COIN} />
                              <span>{`${(paneState.t_status == "bp") ? paneState.book_profit : paneState.status == '2'?"10.0":"0.0" || "-"}`}</span>
                            </>
                        }
                  </div>
                  
                </div>
                <div className="style_bottom__sheet__info__item__oYtzY">
                    <div className="style_bottom__sheet__info__item__value__1buOd">{AppLabels.Profit}</div>
                    <div className="style_bottom__sheet__info__item__text__2nEbe">
                      {
                        paneState.currency == '1' ?
                          <span>{`${currency_code}${parseFloat(paneState.winning-((paneState.trade_price || paneState.entry_fee)*paneState.qty)).toFixed(1)}`}</span>
                          :
                          <>
                            <LazyImage alt="" src={Images.IC_COIN} />
                            <span>{`${parseFloat(paneState.winning-((paneState.trade_price || paneState.entry_fee)*paneState.qty)).toFixed(1)}`}</span>
                          </>
                      }
                    </div>
                </div>
                <div className="style_bottom__sheet__info__item__oYtzY">
                      <div className="style_bottom__sheet__info__item__value__1buOd">{AppLabels["Platform Fee"]}</div>
                      <div className="style_bottom__sheet__info__item__text__2nEbe">
                        {
                          paneState.currency == '1' ?
                            <span>{`${currency_code}${paneState.win_rake}`}</span>
                            :
                            <>
                              <LazyImage alt="" src={Images.IC_COIN} />
                              <span>{`${paneState.win_rake}`}</span>
                            </>
                        }
                      </div>
                    </div>
              </>
              :
              <>
                {
                  paneState.t_status != "matched" &&
                    <>
                        {
                          (paneState.t_status != "bp" && paneState.t_status != "sell") ?
                            <div className="style_bottom__sheet__info__item__oYtzY">
                              <div className="style_bottom__sheet__info__item__value__1buOd">{(paneState.t_status == "cancel" || paneState.t_status == "unmatched") ? AppLabels["Price"] : AppLabels["Buy Price"]}</div>
                              <div className="style_bottom__sheet__info__item__text__2nEbe">
                                {
                                  paneState.currency == '1' ?
                                    <span>{`${currency_code} ${paneState.trade_price || paneState.entry_fee}`}</span>
                                    :
                                    <>
                                      <LazyImage alt="" src={Images.IC_COIN} />
                                      <span>{`${paneState.trade_price || paneState.entry_fee}`}</span>
                                    </>
                                }
                              </div>
                            </div>
                            :
                            <div className="style_bottom__sheet__info__item__oYtzY">
                              <div className="style_bottom__sheet__info__item__value__1buOd">{AppLabels["Pending Qty"]}</div>
                              <div className="style_bottom__sheet__info__item__text__2nEbe">{`${paneState.qty} (${AppLabels["out of --"].replace('--',paneState.qty)})`}</div>
                            </div>
                        }
                    </>
                }
                {
                  ((paneState.t_status != "cancel" && paneState.t_status != "unmatched")) &&
                  <>
                    {
                      (paneState.t_status != "matched") ?
                        <>
                          <div className="style_bottom__sheet__info__item__oYtzY">
                            <div className="style_bottom__sheet__info__item__value__1buOd">{AppLabels["Exit Price"]}</div>
                            <div className="style_bottom__sheet__info__item__text__2nEbe">
                              {
                                paneState.currency == '1' ?
                                  <span>{`${currency_code}${(paneState.t_status == "bp") ? paneState.book_profit : paneState.sell_price}`}</span>
                                  :
                                  <>
                                    <LazyImage alt="" src={Images.IC_COIN} />
                                    <span>{`${(paneState.t_status == "bp") ? paneState.book_profit : paneState.sell_price || "-"}`}</span>
                                  </>
                              }
                            </div>
                          </div>
                          {
                            (paneState.t_status == "bp" || paneState.t_status == "sell") ?
                              <div className="style_bottom__sheet__info__item__oYtzY">
                                <div className="style_bottom__sheet__info__item__value__1buOd">{AppLabels["Current Price"]}</div>
                                <div className="style_bottom__sheet__info__item__text__2nEbe">
                                  {
                                    paneState.currency == '1' ?
                                      <span>{`${currency_code} ${paneState.answer == 1?getOptions1(QuestionData,'val'):getOptions2(QuestionData,'val')}`}</span>
                                      :
                                      <>
                                        <LazyImage alt="" src={Images.IC_COIN} />
                                        <span>{`${paneState.answer == 1?getOptions1(QuestionData,'val'):getOptions2(QuestionData,'val')}`}</span>
                                      </>
                                  }
                                </div>
                              </div>
                              :
                              <div className="style_bottom__sheet__info__item__oYtzY">
                                <div className="style_bottom__sheet__info__item__value__1buOd">{AppLabels.Profit}</div>
                                <div className="style_bottom__sheet__info__item__text__2nEbe">
                                  {
                                    paneState.currency == '1' ?
                                        <>
                                          {
                                            paneState.sell_price?
                                              <span>{`${currency_code}${parseFloat((paneState.sell_price*paneState.qty)-(paneState.entry_fee*paneState.qty)).toFixed(1)}`}</span>
                                            :
                                              <span>{`${currency_code}${parseFloat(paneState.winning-((paneState.trade_price || paneState.entry_fee)*paneState.qty)).toFixed(1)}`}</span>
                                          }
                                        </>
                                      :
                                      <>
                                        <LazyImage alt="" src={Images.IC_COIN} />
                                        {
                                          paneState.sell_price?
                                              <span>{`${(paneState.sell_price*paneState.qty)-(paneState.entry_fee*paneState.qty)}`}</span>
                                            :
                                            <span>{`${paneState.winning-((paneState.trade_price || paneState.entry_fee)*paneState.qty)}`}</span>
                                        }
                                      </>
                                  }
                                </div>
                              </div>
                          }
                          <div className="style_bottom__sheet__info__item__oYtzY">
                            <div className="style_bottom__sheet__info__item__value__1buOd">{AppLabels["Platform Fee"]}</div>
                            <div className="style_bottom__sheet__info__item__text__2nEbe">
                              {
                                paneState.currency == '1' ?
                                  <span>{`${currency_code}${paneState.win_rake}`}</span>
                                  :
                                  <>
                                    <LazyImage alt="" src={Images.IC_COIN} />
                                    <span>{`${paneState.win_rake}`}</span>
                                  </>
                              }
                            </div>
                          </div>
                        </>
                        :!(QuestionData.status == 3 && (paneState.t_status == "sold" || paneState.t_status == 'unmatched' || paneState.t_status == 'sell' || paneState.t_status == 'matched' || paneState.t_status == 'bp')) &&
                        <>
                          <div className="style_bottom__sheet__info__item__oYtzY">
                            <div className="style_bottom__sheet__info__item__value__1buOd">{AppLabels.INVESTMENT}</div>
                            <div className="style_bottom__sheet__info__item__text__2nEbe">
                              {
                                paneState.currency == '1' ?
                                  <span>{`${currency_code}${(paneState.trade_price || paneState.entry_fee) * paneState.qty}`}</span>
                                  :
                                  <>
                                    <LazyImage alt="" src={Images.IC_COIN} />
                                    <span>{`${(paneState.trade_price || paneState.entry_fee) * paneState.qty}`}</span>
                                  </>
                              }
                            </div>
                          </div>
                          <div className="style_bottom__sheet__info__item__oYtzY">
                            <div className="style_bottom__sheet__info__item__value__1buOd">{AppLabels["Current Value"]}</div>
                            <div className="style_bottom__sheet__info__item__text__2nEbe">
                              {
                                paneState.currency == '1' ?
                                  <span>{`${currency_code}${parseFloat(parseFloat(returnValue(paneState, true)).toFixed(1))}`}</span>
                                  :
                                  <>
                                    <LazyImage alt="" src={Images.IC_COIN} />
                                    <span>{`${parseFloat(parseFloat(returnValue(paneState, true)).toFixed(1))}`}</span>
                                  </>
                              }
                            </div>
                          </div>
                        </>
                    }

                  </>
                }
              </>
          }
          <div className="style_bottom__sheet__info__item__oYtzY">
            <div className="style_bottom__sheet__info__item__value__1buOd">{AppLabels["Order Id"]}</div>
            <div className="style_bottom__sheet__info__item__text__2nEbe">{paneState.request_id}</div>
          </div>
          
        </div>
      </div>
      {
        ((paneState.status == 0 || paneState.t_status == "sell") && paneState.t_status != "cancel" && paneState.t_status != "sold") &&
        <>
          <span className="style_bottom__sheet__ao__title___7psO">{AppLabels.Advanced_Options}</span>
          <AdvancedSettings paneState={paneState} inside_view={true} hideAdvance={true} pricevalue={paneState.trade_price || paneState.entry_fee} entervalue={paneState.qty} contestDetail={{ ...paneState, deadline: QuestionData.deadline }} objAdvanceSetting={objAdvanceSetting} setAdvanceSettings={setAdvanceSettings} />
          <div>
            <button style={{opacity:((objAdvanceSetting.profit.expand && (objAdvanceSetting.profit.quantity == '' || objAdvanceSetting.profit.quantity == 0)) || (objAdvanceSetting.stop_loss.expand && (objAdvanceSetting.stop_loss.quantity == '' || objAdvanceSetting.stop_loss.quantity == 0)) || (objAdvanceSetting.auto_cancel.expand && (objAdvanceSetting.auto_cancel.quantity == '' || objAdvanceSetting.auto_cancel.quantity == 0)))?0.4:1,pointerEvents:((objAdvanceSetting.profit.expand && (objAdvanceSetting.profit.quantity == '' || objAdvanceSetting.profit.quantity == 0)) || (objAdvanceSetting.stop_loss.expand && (objAdvanceSetting.stop_loss.quantity == '' || objAdvanceSetting.stop_loss.quantity == 0)) || (objAdvanceSetting.auto_cancel.expand && (objAdvanceSetting.auto_cancel.quantity == '' || objAdvanceSetting.auto_cancel.quantity == 0)))?"none":"auto"}} onClick={(e) => SAVE_BP_SL(e)} className={"style_btn___yYMT style_btn__disabled__p9dVj style_bottom__sheet__confirm__button__dhkvV " + ((objAdvanceSetting.profit.expand || objAdvanceSetting.stop_loss.expand || objAdvanceSetting.auto_cancel.expand) ? "" : "style_bottom__sheet__confirm__button__disabled__1VZAj")} disabled="">{AppLabels["Save changes"]}</button>
          </div>
        </>
      }
    </div>
  );
};
export default HistoryModal;
