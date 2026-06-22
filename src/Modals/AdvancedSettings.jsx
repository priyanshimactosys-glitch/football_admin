import React, { useState, useEffect } from "react";
import ReactSwipeButton from "react-swipe-button";
import { AppLabels } from "../helper/AppLabels";
import _ from 'lodash';
import moment from "moment";
import { isResponsiveModule, Utilities } from "Utilities/Utilities";

const AdvancedSettings = ({paneState,objAdvanceSetting ,setAdvanceSettings,contestDetail,pricevalue,entervalue,inside_view,hideAdvance=false}) => {
  const [isAdvanceSettings, setAdvaceSettings] = useState(false);
 const handleIncrease = (objKey,valueKey) => {
    if(objKey == 'stop_loss' && (valueKey !='price' || (valueKey=='price' && objAdvanceSetting[objKey][valueKey] < (Number(pricevalue)-1)))){
      setAdvanceSettings((prev) => ({
        ...prev,
        [objKey]: {
          ...prev[objKey],
          [valueKey]: parseFloat(parseFloat(Number(prev[objKey][valueKey]) + Number(valueKey == 'price'?0.5:1)).toFixed(1))
        }
      }));
    }else if(objKey == 'profit' && (valueKey !='price' || (valueKey=='price' && objAdvanceSetting[objKey][valueKey] <= (valueKey == 'price'?9.5:10)))){
      setAdvanceSettings((prev) => ({
        ...prev,
        [objKey]: {
          ...prev[objKey],
          [valueKey]: parseFloat(parseFloat(Number(prev[objKey][valueKey]) + Number(valueKey == 'price'?0.5:1)).toFixed(1))
        }
      }));
    }else if(objKey == 'auto_cancel'){
      setAdvanceSettings((prev) => ({
        ...prev,
        [objKey]: {
          ...prev[objKey],
          [valueKey]: parseInt(Number(prev[objKey][valueKey]) + 1)
        }
      }));
    }
  };
  const returnMinutes=()=>{
    const givenDate = moment.utc(contestDetail.deadline).local();
    const currentDate = moment();
    const diffInMinutes = givenDate.diff(currentDate, 'minutes');
    return diffInMinutes;
  }
  const handleDecrease = (objKey,valueKey) => {
    if(objKey == 'stop_loss' && objAdvanceSetting[objKey][valueKey] > 0.5){
      setAdvanceSettings((prev) => ({
        ...prev,
        [objKey]: {
          ...prev[objKey],
          [valueKey]: parseFloat(prev[objKey][valueKey] - (valueKey == 'price'?0.5:1)).toFixed(1) >= 0?parseFloat(prev[objKey][valueKey] - (valueKey == 'price'?0.5:1)).toFixed(1):0
        }
      }));
    }else if (objKey == 'profit' && objAdvanceSetting[objKey][valueKey] > (valueKey == 'price'?pricevalue:1)) {
      setAdvanceSettings((prev) => ({
        ...prev,
        [objKey]: {
          ...prev[objKey],
          [valueKey]: parseFloat(prev[objKey][valueKey] - (valueKey == 'price'?0.5:1)).toFixed(1) >= 0?parseFloat(prev[objKey][valueKey] - (valueKey == 'price'?0.5:1)).toFixed(1):0
        }
      }));
    }else if(objKey == 'auto_cancel'){
      setAdvanceSettings((prev) => ({
        ...prev,
        [objKey]: {
          ...prev[objKey],
          [valueKey]: parseInt(prev[objKey][valueKey] - 1) > 0?parseInt(prev[objKey][valueKey] - 1):0
        }
      }));
    }
  };

  const {currency_code} = Utilities.getMasterData()
  return (
    <div className={`advance-settings-container ${inside_view?"mt-0":""}`}>
      {
        (isAdvanceSettings || hideAdvance) &&
        <div className={`view-settings-container ${inside_view?"wd-full":""}`}>
          {
            (!paneState || (paneState && paneState.t_status != "bp"  && paneState.t_status != "sell" && paneState.t_status != "matched")) &&
              <div className="toggle-container">
                <div className="header-container">
                  <div className="div-left-contains">
                    <div className="img-view green">BP</div>
                    <div className="text-view">{AppLabels.Book_Profit}</div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setAdvanceSettings((prev) => ({
                        ...prev,
                        profit: {
                          ...prev.profit,
                          expand: !prev.profit.expand
                        }
                      }));
                    }}
                    role="switch"
                    aria-checked={objAdvanceSetting.profit.expand}
                    data-state={objAdvanceSetting.profit.expand ? "checked" : "unchecked"}
                    value="on"
                    className="btn-switch"
                  >
                    <span data-state={objAdvanceSetting.profit.expand ? "checked" : "unchecked"} />
                  </button>
                </div>
                {
                  objAdvanceSetting.profit.expand &&
                  <div className="value-container">
                    <div className="value-item-container">
                      <div className="text-view">{AppLabels.Price}</div>
                      <div className="decimal-input">
                        <button className={(Number(pricevalue) + Number(pricevalue == 9.5 ? 0 : 0.5)) < objAdvanceSetting.profit.price ? "enable" : ""} onClick={() => handleDecrease('profit', "price")} disabled={(Number(pricevalue) + Number(pricevalue == 9.5 ? 0 : 0.5)) == objAdvanceSetting.profit.price}>–</button>
                        <span>{currency_code}{objAdvanceSetting.profit.price}</span>
                        <button className={objAdvanceSetting.profit.price < 9.5 ? "enable" : ""} disabled={objAdvanceSetting.profit.price == 9.5} onClick={() => handleIncrease('profit', "price")}>+</button>
                      </div>
                    </div>
                    <div className="value-item-container">
                      <div className="text-view">{AppLabels.Quantity}</div>
                      <div className="decimal-input">
                        <button className={Number(objAdvanceSetting.profit.quantity) > 1 ? "enable" : ""} onClick={() => handleDecrease('profit', "quantity")} disabled={Number(objAdvanceSetting.profit.quantity) <= 1}>–</button>
                        <input
                          type="number"
                          value={parseInt(objAdvanceSetting.profit.quantity)}
                          onChange={(e) => {
                            const newValue = (e.target.value || "");
                            if (newValue == 0 && newValue != '') {return}
                            setAdvanceSettings((prev) => ({
                              ...prev,
                              profit:{
                                ...prev.profit,
                                quantity: newValue > Number(entervalue)?entervalue:newValue
                              }
                            }));
                          }}
                        />
                        <button className={Number(entervalue) != Number(objAdvanceSetting.profit.quantity) ? "enable" : ""} disabled={Number(objAdvanceSetting.profit.quantity) == Number(entervalue)} onClick={() => handleIncrease('profit', "quantity")}>+</button>
                      </div>
                    </div>
                  </div>
                }
              </div>
          }
          <div className={"toggle-container " + (returnMinutes() > 1 ? "" : "none-brder")}>
            <div className="header-container">
              <div className="div-left-contains">
                <div className="img-view red">SL</div>
                <div className="text-view">{AppLabels.Stop_Loss}</div>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setAdvanceSettings((prev) => ({
                    ...prev,
                    stop_loss: {
                      ...prev.stop_loss,
                      expand: !prev.stop_loss.expand
                    }
                  }));
                }}
                role="switch"
                aria-checked={objAdvanceSetting.stop_loss.expand}
                data-state={objAdvanceSetting.stop_loss.expand ? "checked" : "unchecked"}
                value="on"
                className="btn-switch"
              >
                <span data-state={objAdvanceSetting.stop_loss.expand ? "checked" : "unchecked"} />
              </button>
            </div>
            {
              objAdvanceSetting.stop_loss.expand &&
              <div className="value-container">
                <div className="value-item-container">
                  <div className="text-view">{AppLabels.Price}</div>
                  <div className="decimal-input">
                    <button className={objAdvanceSetting.stop_loss.price > 0.5 ? "enable" : ""} onClick={() => handleDecrease('stop_loss', "price")} disabled={objAdvanceSetting.stop_loss.price == 0.5}>–</button>
                    <span>{currency_code}{objAdvanceSetting.stop_loss.price}</span>
                    <button className={(pricevalue - Number(1)) > objAdvanceSetting.stop_loss.price ? "enable" : ""} disabled={(pricevalue - Number(1)) <= objAdvanceSetting.stop_loss.price} onClick={() => handleIncrease('stop_loss', "price")}>+</button>
                  </div>
                </div>
                <div className="value-item-container">
                  <div className="text-view">{AppLabels.Quantity}</div>
                  <div className="decimal-input">
                    <button className={Number(objAdvanceSetting.stop_loss.quantity) > 1 ? "enable" : ""} onClick={() => handleDecrease('stop_loss', "quantity")} disabled={Number(objAdvanceSetting.stop_loss.quantity) <= 1}>–</button>
                    <input
                      type="number"
                      value={parseInt(objAdvanceSetting.stop_loss.quantity)}
                      onChange={(e) => {
                        const newValue = (e.target.value || "");
                        if (newValue == 0 && newValue != '') {return}
                        setAdvanceSettings((prev) => ({
                          ...prev,
                          stop_loss:{
                            ...prev.stop_loss,
                            quantity: newValue > Number(entervalue)?entervalue:newValue
                          }
                        }));
                      }}
                    />
                    <button className={Number(entervalue) != Number(objAdvanceSetting.stop_loss.quantity) ? "enable" : ""} disabled={Number(objAdvanceSetting.stop_loss.quantity) == Number(entervalue)} onClick={() => handleIncrease('stop_loss', "quantity")}>+</button>
                  </div>
                </div>
              </div>
            }
          </div>

          {
            ((!paneState || (paneState && paneState.t_status != "matched"  && paneState.t_status != "bp" && paneState.t_status != "sell")) && returnMinutes() > 1) &&
            <div className="toggle-container none-brder">
              <div className="header-container">
                <div className="div-left-contains">
                  <div className="img-view blue">AC</div>
                  <div className="text-view">{AppLabels.Auto_Cancel}</div>
                </div>
                <button
                  type="button"
                  role="switch"
                  onClick={(e) => {
                    e.stopPropagation();
                    setAdvanceSettings((prev) => ({
                      ...prev,
                      auto_cancel: {
                        ...prev.auto_cancel,
                        expand: !prev.auto_cancel.expand
                      }
                    }));
                  }}
                  aria-checked={objAdvanceSetting.auto_cancel.expand}
                  data-state={objAdvanceSetting.auto_cancel.expand ? "checked" : "unchecked"}
                  value="on"
                  className="btn-switch"
                >
                  <span data-state={objAdvanceSetting.auto_cancel.expand ? "checked" : "unchecked"} />
                </button>
              </div>

              {
                objAdvanceSetting.auto_cancel.expand &&
                <div className="value-container">
                  <div className="value-item-container">
                    <div className="text-view">{AppLabels.Minutes}</div>
                    <div className="decimal-input">
                      <button className={objAdvanceSetting.auto_cancel.quantity > 1 ? "enable" : ""} onClick={() => handleDecrease('auto_cancel', "quantity")} disabled={objAdvanceSetting.auto_cancel.quantity <= 1}>–</button>
                      <input
                      type="number"
                      value={parseInt(objAdvanceSetting.auto_cancel.quantity)}
                      onChange={(e) => {
                        const newValue = (e.target.value || "");
                        if (newValue == 0 && newValue != '') {return}
                        setAdvanceSettings((prev) => ({
                          ...prev,
                          auto_cancel:{
                            ...prev.auto_cancel,
                            quantity: newValue > Number(returnMinutes())?returnMinutes():newValue
                          }
                        }));
                      }}
                    />
                      <button className={objAdvanceSetting.auto_cancel.quantity < returnMinutes() ? "enable" : ""} disabled={objAdvanceSetting.auto_cancel.quantity == returnMinutes()} onClick={() => handleIncrease('auto_cancel', "quantity")}>+</button>
                    </div>
                  </div>
                </div>
              }
            </div>
          }
        </div>
      }
      {
        !hideAdvance &&
          <div onClick={() => setAdvaceSettings((prev) => !prev)} className={`label-advance-settings ${(isAdvanceSettings || !isResponsiveModule(1)) ? "expand" : ""}`}>{AppLabels.Advanced_Options} <i className={`icon-arrow-${!isAdvanceSettings ? "down" : "up"}`} /></div>
      }
    </div>
  );
};
export default AdvancedSettings;


