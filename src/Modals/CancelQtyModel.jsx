
import React, { useEffect, useState } from "react";
import './ExitPriceModal.scss'
import { Utilities } from "Utilities/Utilities";
import WSManager from "WSHelper/WSManager";
import * as WSC from "WSHelper/WSConstants";
import { AppLabels } from "helper/AppLabels";
const API = {
  CANCEL_TRADE: WSC.oTradeURL + "trade/lobby/cancel_trade",
}
const CancelQtyModel = ({ socket, contestItem, QuestionData, handleCancelQTYhide, updateTrade,isCancelAll }) => {
  const { currency_code } = Utilities.getMasterData()
  const [quantity, setQuantity] = useState("1")
  const cancelTradeApiCall = () => {
    const params = { type: contestItem.answer, event_id: QuestionData.event_id, request_id: contestItem.request_id, quantity: quantity }
    WSManager.Rest(API.CANCEL_TRADE, params).then(({ response_code, message, data, ...res }) => {
      if (response_code == WSC.successCode) {
        updateTrade(QuestionData.event_id)
        Utilities.showToast(message, 4000);
        handleCancelQTYhide()
      } else {
        Utilities.showToast(message, 5000);
        handleCancelQTYhide()
      }
    });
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
  return (
    <div className="style_bottom__sheet__wrapper__Gs1EF">
      <div className="style_bottom__sheet__container__7MQxb">
        {
            <div className="style_bottom__sheet__info__container__ANvmf">
              <div className="style_bottom__sheet__overflow__wrapper__9_qOn">
                <div className="style_bottom__sheet__overflow__container__qCeT0">
                  <div className="style_bottom__sheet__order__details__X3ls0">
                    <div className="style_bottom__sheet__order__details__item__2ECGQ">
                      <div className="style_bottom__sheet__order__details__label__snYaL">{AppLabels.INVESTMENT}</div>
                      <div className="style_bottom__sheet__order__details__value__W3VTw">{currency_code}{parseFloat(contestItem.entry_fee) * parseFloat(contestItem.qty)}</div>
                    </div>
                    <div className="style_bottom__sheet__order__details__item__2ECGQ">
                      <div className="style_bottom__sheet__order__details__label__snYaL">{AppLabels.QUANTITY_TEXT}</div>
                      <div className="style_bottom__sheet__order__details__value__W3VTw">{contestItem.qty}</div>
                    </div>
                    <div className="style_bottom__sheet__order__details__item__2ECGQ">
                      <div className="style_bottom__sheet__order__details__label__snYaL">{AppLabels.BUY_PRICE}</div>
                      <div className="style_bottom__sheet__order__details__value__W3VTw">{currency_code}{parseFloat(contestItem.entry_fee)}</div>
                    </div>
                  </div>
                  <div className="style_bottom__sheet__quantity__R5_fW">
                    <div className="style_bottom__sheet__exit__item__CKMaF">
                      <div className="style_bottom__sheet__quantity__info__label__yO9Tb">{AppLabels.QUANTITY_TEXT}</div>
                      <div className="style_bottom__sheet__quantity__slider__container__L0NAg">
                        <button onClick={() => setQuantity((prev) => Number(prev || 0) - Number(1))} disabled={(quantity || 0) <= 1} className="style_slider__action__n9tKb">
                          <img src={`https://d39axbyagw7ipf.cloudfront.net/icons/${(quantity || 0) <= 1 ? "minus_gray" : "minus"}.svg`} alt='' />
                        </button>
                        <input
                          className="style_bottom__sheet__quantity__info__value__TCnOh"
                          type="number"
                          value={quantity}
                          onChange={(e) => {
                            const newValue = (e.target.value || "");
                            if (newValue == 0 && newValue != '') { return }
                            setQuantity(Number(newValue) > Number(contestItem.qty) ? contestItem.qty : newValue)
                          }}
                        />
                        <button onClick={() => setQuantity((prev) => Number(prev || 0) + Number(1))} disabled={(quantity || 0) >= contestItem.qty} className="style_slider__action__n9tKb">
                          <img src={`https://d39axbyagw7ipf.cloudfront.net/icons/${(quantity || 0) >= contestItem.qty ? "plus_gray" : "plus"}.svg`} alt='' />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
        }
        <div>
          <div className="style_bottom__sheet__swipe__action__DDdmk">
            <button onClick={cancelTradeApiCall} className={`style_btn___yYMT style_btn__primary__Y7wc1 style_bottom__sheet__swipe__btn__kfiJA ${quantity && quantity>0?'':' style_bottom__sheet__confirm__button__disabled__1VZAj'}`}>{AppLabels.CANCEL}</button>
          </div>
        </div>
        <div className="style_bottom__sheet__refund__info__s9rC2">{AppLabels.CANCEL_DESC.replace("--",`${currency_code}${parseFloat(contestItem.entry_fee)*quantity}`)}</div>
      </div>
    </div>
  )
};
export default CancelQtyModel;
