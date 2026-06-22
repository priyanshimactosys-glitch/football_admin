
import React, { useEffect, useState } from "react";
import './ExitPriceModal.scss'
import { AppLabels } from "helper/AppLabels";
import { Utilities } from "Utilities/Utilities";
import WSManager from "WSHelper/WSManager";
import * as WSC from "WSHelper/WSConstants";
import { socketConnect } from 'socket.io-react';
import ls from 'local-storage';
const API = {
  GET_ORDER_BOOK: WSC.oTradeURL + "trade/lobby/get_order_book",
  SELL_TRADE: WSC.oTradeURL + "trade/lobby/sell_trade",
  UPDATE_BP: WSC.oTradeURL + "trade/lobby/update_bp",
  UPDATE_SELL: WSC.oTradeURL + "trade/lobby/update_sell",
  BP_CANCEL: WSC.oTradeURL + "trade/lobby/bp_cancel",
  SELL_CANCEL: WSC.oTradeURL + "trade/lobby/sell_cancel",

}
const ExitPriceModal = ({ socket, contestItem, QuestionData, handleCancelOrderhide, updateTrade }) => {
  const { currency_code } = Utilities.getMasterData()
  const [isSellPrice, SetSellPrice] = useState(true)
  const [expandOrderBook, setOrderBookExpand] = useState(false)
  const [exitPrice, setExitPrice] = useState("0.5")
  const [quantity, setQuantity] = useState("1")
  const [orderbook, setOrderBook] = useState([]);
  const [order_book, setOrder] = useState([]);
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
  useEffect(() => {
    if (isSellPrice) {
      setExitPrice("0.5")
    } else {
      setExitPrice(contestItem.answer == 1 ? getOptions1(QuestionData, 'val') : getOptions2(QuestionData, 'val'))
    }
  }, [isSellPrice, contestItem])
  useEffect(() => {
    getOrderbook()
  }, [])
  useEffect(() => {
    if (ls.get('profile')) {
      let { user_id } = ls.get('profile');
      socket.emit('JoinOpinonTrade', { user_id: user_id });
      socket.on('UpdateQestnOrderBook', (obj) => {
        if (obj.event_id == contestItem.event_id) {
          setOrder(obj.order_book)
          setOrderBookAlgo(obj)
        }
      })
    }

  }, [socket])
  const getOrderbook = () => {
    let params = { "event_id": contestItem.event_id }
    WSManager.Rest(API.GET_ORDER_BOOK, params).then(({ response_code, data, ...res }) => {
      if (response_code == WSC.successCode) {
        setOrder(data)
        setOrderBookAlgo({ order_book: data })

      }
    });
  }
  const returnQuantities = () => {
    let arrOfQuantity = [];
    if (contestItem.answer == 1) {
      arrOfQuantity = returnArray((order_book || []).filter((e) => (e.answer == "1" && e.type != 2) || (e.answer == "2" && e.type == 2)))
    } else {
      arrOfQuantity = returnArray((order_book || []).filter((e) => (e.answer == "2" && e.type != 2) || (e.answer == "1" && e.type == 2)));
    }
    if (arrOfQuantity.length > 0) {
      let total = arrOfQuantity.filter((e) => parseFloat(e.type == 2 ? 10 - e.entry_fee : e.entry_fee).toFixed(1) <= parseFloat(exitPrice).toFixed(1)).reduce((sum, a) => Number(a.total) + sum, 0);
      return total
    }
    return '0';
  }
  const returnArray = (data) => {
    let arrOfData = [];
    data.forEach(item => {
      const fee = item.type == 2
        ? parseFloat(10 - item.entry_fee).toFixed(1)
        : parseFloat(item.entry_fee).toFixed(1);

      const findIndex = arrOfData.findIndex(e =>
        (e.type == 2
          ? parseFloat(10 - e.entry_fee).toFixed(1)
          : parseFloat(e.entry_fee).toFixed(1)
        ) == fee
      );

      if (findIndex !== -1) {
        arrOfData[findIndex] = {
          ...arrOfData[findIndex],
          total: Number(arrOfData[findIndex].total) + Number(item.total)
        };
      } else {
        arrOfData.push({ ...item });
      }
    });
    return arrOfData;
  };

  const setOrderBookAlgo = (data) => {
    let arrOrder = [];

    returnArray((data.order_book || [])
      .filter((e) => (e.answer == "2" && e.type != 2) || (e.answer == "1" && e.type == 2))
      .sort((a, b) =>
        (a.type != 2 ? parseFloat(a.entry_fee) : parseFloat(10 - a.entry_fee)) >
          (b.type != 2 ? parseFloat(b.entry_fee) : parseFloat(10 - b.entry_fee)) ? 1 : -1
      ))
      .forEach((itm) => {
        arrOrder.push({
          right_entry_fee: itm.type != 2 ? parseFloat(itm.entry_fee).toFixed(1) : parseFloat(10 - itm.entry_fee).toFixed(1),
          right_total: itm.total,
          right_match: itm.matched,
          right_unmatch: itm.unmatched,
          left_entry_fee: '0',
          left_total: '0',
          left_match: '0',
          left_unmatch: '0'
        });
      });
    returnArray((data.order_book || [])
      .filter((e) => (e.answer == "1" && e.type != 2) || (e.answer == "2" && e.type == 2))
      .sort((a, b) =>
        (a.type != 2 ? parseFloat(a.entry_fee) : parseFloat(10 - a.entry_fee)) >
          (b.type != 2 ? parseFloat(b.entry_fee) : parseFloat(10 - b.entry_fee)) ? 1 : -1
      ))
      .map((itm, idx) => {
        const fee = itm.type != 2 ? parseFloat(itm.entry_fee).toFixed(1) : parseFloat(10 - itm.entry_fee).toFixed(1);
        const match = arrOrder.length > idx ? arrOrder[idx] : undefined;
        if (match) {
          match.left_entry_fee = fee;
          match.left_total = itm.total;
          match.left_match = itm.matched;
          match.left_unmatch = itm.unmatched;
        } else {
          arrOrder.push({
            left_entry_fee: fee,
            left_total: itm.total,
            left_match: itm.matched,
            left_unmatch: itm.unmatched,
            right_entry_fee: '0',
            right_total: '0',
            right_match: '0',
            right_unmatch: '0'
          });
        }
      });
    setOrderBook(arrOrder);
  }
  const cancelSellApiCall = () => {
    const params = { event_id: contestItem.event_id, request_id: contestItem.request_id, price: contestItem.sell_price }
    const params1 = { event_id: contestItem.event_id, request_id: contestItem.request_id }
    WSManager.Rest((contestItem.t_status == "sell" ? API.SELL_CANCEL : API.BP_CANCEL), (contestItem.t_status == "sell" ? params : params1)).then(({ response_code, message, data, ...res }) => {
      if (response_code == WSC.successCode) {
        updateTrade(contestItem.event_id)
        Utilities.showToast(message, 1000);
        handleCancelOrderhide()
      } else {
        Utilities.showToast(message, 5000);
      }
    });
  }
  const sellingTradeApiCall = () => {
    const params = { type: contestItem.answer, event_id: contestItem.event_id, request_id: contestItem.request_id, quantity: quantity, price: exitPrice }
    const params1 = { event_id: contestItem.event_id, request_id: contestItem.request_id, advanced: { profit: { price: exitPrice, qty: quantity } } }
    WSManager.Rest(contestItem.t_status == "sell" ? API.UPDATE_SELL : contestItem.t_status == "bp" ? API.UPDATE_BP : API.SELL_TRADE, (contestItem.t_status == "bp" ? params1 : params)).then(({ response_code, message, data, ...res }) => {
      if (response_code == WSC.successCode) {
        updateTrade(contestItem.event_id)
        Utilities.showToast(message, 1000);
        handleCancelOrderhide()
      } else {
        Utilities.showToast(message, 5000);
      }
    });
  }
  return (
    <div className="style_bottom__sheet__wrapper__Gs1EF">
      <div className="style_bottom__sheet__container__7MQxb">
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
                  <div className="style_bottom__sheet__order__details__label__snYaL">{AppLabels["BUY_PRICE"]}</div>
                  <div className="style_bottom__sheet__order__details__value__W3VTw">{currency_code}{parseFloat(contestItem.entry_fee)}</div>
                </div>
              </div>
              <div className="style_bottom__sheet__exit__container__zdt5M">
                <div className="style_bottom__sheet__exit__tabs__jbye0">
                  <div onClick={() => SetSellPrice(true)} className={`style_bottom__sheet__exit__tab__obapS ${isSellPrice ? "style_bottom__sheet__exit__tab__active__IXRuF" : ""}`}>{AppLabels["Set exit price"]}</div>
                  <div onClick={() => SetSellPrice(false)} className={`style_bottom__sheet__exit__tab__obapS ${!isSellPrice ? "style_bottom__sheet__exit__tab__active__IXRuF" : ""}`}>{AppLabels["Instant Exit"]}</div>
                </div>
                <div className="style_slider__container__GV81J">
                  <div className="style_bottom__sheet__exit__info__container__PRCKf">
                    <div className="style_bottom__sheet__exit__arrow__0unXF" style={{ left: isSellPrice ? "50.5px" : "164.5px" }}></div>
                    <div className="style_bottom__sheet__exit__s8sSM">
                      <div className="style_bottom__sheet__exit__item__CKMaF">
                        <div className="style_bottom__sheet__quantity__info__heC8X">
                          <div className="style_bottom__sheet__quantity__info__label__yO9Tb">{AppLabels["Exit Price"]}<span className="style_bottom__sheet__quantity__info__subtitle__Ie87W">{returnQuantities()} {AppLabels["qty available"]}</span></div>
                        </div>
                        {
                          isSellPrice ?
                            <div className="style_bottom__sheet__quantity__slider__container__L0NAg">
                              <button onClick={() => setExitPrice((prev) => parseFloat(Number(prev) - Number(0.5)).toFixed(1))} disabled={exitPrice == 0.5} className="style_slider__action__n9tKb">
                                <img src={`https://d39axbyagw7ipf.cloudfront.net/icons/${exitPrice == 0.5 ? "minus_gray" : "minus"}.svg`} alt='' />
                              </button>
                              <div className="style_bottom__sheet__market__price__value__S00Tz">{currency_code}{exitPrice}</div>
                              <button onClick={() => setExitPrice((prev) => parseFloat(Number(prev) + Number(0.5)).toFixed(1))} disabled={exitPrice == 9.5} className="style_slider__action__n9tKb">
                                <img src={`https://d39axbyagw7ipf.cloudfront.net/icons/${exitPrice == 9.5 ? "plus_gray" : "plus"}.svg`} alt='' />
                              </button>
                            </div>
                            :
                            <div className="style_bottom__sheet__market__price__value__S00Tz">{currency_code}{exitPrice}</div>
                        }
                      </div>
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
                              const value = e.target.value;
                              setQuantity(Number(value) > Number(contestItem.qty) ? contestItem.qty : value)
                            }}
                          />
                          <button onClick={() => setQuantity((prev) => Number(prev || 0) + Number(1))} disabled={(quantity || 0) >= contestItem.qty} className="style_slider__action__n9tKb">
                            <img src={`https://d39axbyagw7ipf.cloudfront.net/icons/${(quantity || 0) >= contestItem.qty ? "plus_gray" : "plus"}.svg`} alt='' />
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="style_bottom__sheet__exit__bottom__info__H_NI9">
                      <div className="style_bottom__sheet__exit__bottom__info__label__GOzAz">{AppLabels["EXIT_VALUE"]}</div>
                      <div>
                        <span className="style_bottom__sheet__exit__bottom__info__value__6ZAqu">{currency_code}{exitPrice*quantity}</span>
                        <span className={`style_bottom__sheet__exit__bottom__info__value__6ZAqu ${exitPrice >= contestItem.entry_fee ? "style_bottom__sheet__exit__bottom__info__value__gains__iceCk" : "style_bottom__sheet__exit__bottom__info__value__loss__uoxI4"}`}>({`${(exitPrice - contestItem.entry_fee) * quantity >= 0 ? '+' : '-'}${currency_code}${Math.abs((exitPrice - contestItem.entry_fee) * quantity)}`})</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="style_bottom__sheet__order__book__izZDq">
                <div onClick={() => setOrderBookExpand(!expandOrderBook)} className="style_bottom__sheet__order__book__button__6xUUi">
                  <div className="style_bottom__sheet__order__book__title__fOg_Y">
                    <span className="style_image__N2rxN style_bottom__sheet__order__book__icon__MerRN" style={{ maxWidth: "20px" }}>
                      <span style={{ boxSizing: "border-box", display: 'inline-block', overflow: "hidden", width: "initial", height: "initial", background: "none", opacity: 1, border: "0px", margin: "0px", position: "relative", maxWidth: "100%" }}>
                        <span style={{ boxSizing: "border-box", display: 'block', width: "initial", height: "initial", background: "none", opacity: 1, border: "0px", margin: "0px", padding: "0px", maxWidth: "100%" }}>
                          <img alt="" aria-hidden="true" src="data:image/svg+xml,%3csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20version=%271.1%27%20width=%2720%27%20height=%2720%27/%3e" style={{ display: "block", maxWidth: "100%", width: "initial", height: "initial", background: "none", opacity: 1, border: "0px", margin: "0px", padding: "0px" }} />
                        </span>
                        <img alt="Orderbook" srcset="https://d39axbyagw7ipf.cloudfront.net/icons/book_open.svg 1x, https://d39axbyagw7ipf.cloudfront.net/icons/book_open.svg 2x" src="https://d39axbyagw7ipf.cloudfront.net/icons/book_open.svg" decoding="async" data-nimg="intrinsic" className="style_img__dTbha" style={{ position: 'absolute', inset: "0px", boxSizing: "border-box", padding: "0px", border: "none", margin: 'auto', display: "block", width: '0px', height: "0px", minWidth: '100%', maxWidth: "100%", minHeight: '100%', maxHeight: "100%" }} />
                      </span>
                    </span>
                    {AppLabels["Orderbook"]}
                  </div>
                  {
                    expandOrderBook ?
                      <svg className="MuiSvgIcon-root MuiSvgIcon-fontSizeMedium css-vubbuv" focusable="false" aria-hidden="true" viewBox="0 0 24 24" data-testid="ExpandLessIcon">
                        <path d="m12 8-6 6 1.41 1.41L12 10.83l4.59 4.58L18 14z"></path>
                      </svg>
                      :
                      <svg className="MuiSvgIcon-root MuiSvgIcon-fontSizeMedium css-vubbuv" focusable="false" aria-hidden="true" viewBox="0 0 24 24" data-testid="ExpandMoreIcon">
                        <path d="M16.59 8.59 12 13.17 7.41 8.59 6 10l6 6 6-6z"></path>
                      </svg>
                  }
                </div>
                {
                  expandOrderBook &&
                  <div className="style_order__book__container__bR3Zg">
                    <table className="style_order__book__table__VsR1u">
                      <tbody>
                        <tr className="style_order__book__table__row__1Nxaf style_order__book__table__header__JUQNt">
                          <th className="style_order__book__table__left__header__GklTK"><b>{AppLabels["Price"]}</b></th>
                          <th className="style_order__book__table__right__header__t4y5k">{AppLabels.QTY_AT} <b><font color="#5853c3">{getOptions1(QuestionData,'key')}</font></b></th>
                        </tr>
                      </tbody>
                      {
                        [...Array(5).keys()].map((eItem) => {
                          const item = orderbook.length > eItem ? orderbook[eItem] : undefined
                          const maxLeftTotal = Math.max(...orderbook.map(e => Number(e.left_total)));
                          
                          // let left_top = item ? ((parseInt(item.left_total) / (parseInt(maxLeftTotal) / 100)) > 80 ? 80 : (parseInt(item.left_total) / (parseInt(maxLeftTotal) / 100))) : 0;
                          let left_top = item ? (parseInt(item.left_total) / (parseInt(maxLeftTotal) / 100)) : 0;

                          return (
                            <tbody>
                              <tr className="style_order__book__row__container__mYQFF" style={{ backgroundImage: `linear-gradient(to left, rgba(88, 83, 195, 0.1) ${left_top}%, white ${left_top}%)` }}>
                                <td className="style_order__book__table__left__IyL7X">{item ? item.left_entry_fee : (order_book.length == 0 ? "0.0" : 0)}</td>
                                {<td className="style_order__book__table__right__qeoxb">{left_top == 0 ? '0' : item.left_total}</td>}
                              </tr>
                            </tbody>
                          )
                        })
                      }
                    </table>
                    <table className="style_order__book__table__VsR1u">
                      <tbody>
                        <tr className="style_order__book__table__row__1Nxaf style_order__book__table__header__JUQNt">
                          <th className="style_order__book__table__left__header__GklTK"><b>{AppLabels["Price"]}</b></th>
                          <th className="style_order__book__table__right__header__t4y5k">{AppLabels.QTY_AT} <b><font color="#EF4048">{getOptions2(QuestionData,'key')}</font></b></th>
                        </tr>
                      </tbody>
                      {
                        [...Array(5).keys()].map((eItem) => {
                          const item = orderbook.length > eItem ? orderbook[eItem] : undefined
                          const maxRightTotal = Math.max(...orderbook.map(e => Number(e.right_total)));
                          // let right_top = item ? ((parseInt(item.right_total) / (parseInt(maxRightTotal) / 100)) > 80 ? 80 : (parseInt(item.right_total) / (parseInt(maxRightTotal) / 100))) : 0;
                           let right_top = item ? (parseInt(item.right_total) / (parseInt(maxRightTotal) / 100)) : 0;

                          return (
                            <tbody>
                              <tr className="style_order__book__row__container__mYQFF" style={{ backgroundImage: `linear-gradient(to left, rgba(239, 64, 72, 0.1) ${right_top}%, white ${right_top}%)` }}>
                                <td className="style_order__book__table__left__IyL7X">{item ? item.right_entry_fee : (order_book.length == 0 ? "0.0" : 0)}</td>
                                {<td className="style_order__book__table__right__qeoxb">{right_top == 0 ? '0' : item.right_total}</td>}
                              </tr>
                            </tbody>
                          )
                        })
                      }
                    </table>
                  </div>
                }
              </div>
            </div>
          </div>
        </div>
        {
          (contestItem.t_status == "bp" || contestItem.t_status == "sell") ?
            <div>
              <div class="style_bottom__sheet__action__info__X19oG" style={{ color: "rgb(112, 80, 16)", background: "rgb(255, 247, 229)" }}>{AppLabels["Modifying this order will cancel the existing exit order and place a new order"]}</div>
              <div class="style_bottom__sheet__swipe__action__DDdmk">
                <button onClick={() => sellingTradeApiCall()} class="style_btn___yYMT style_btn__primary__Y7wc1 style_bottom__sheet__swipe__btn__kfiJA">{AppLabels["Modify Exit"]}</button>
                <button onClick={() => cancelSellApiCall()} class="style_btn___yYMT style_bottom__sheet__swipe__btn__kfiJA style_bottom__sheet__swipe__btn__link__M8Udz">{AppLabels["Cancel Exiting Qty"]}</button>
              </div>
            </div>
            :
            <div>
              <div className="style_bottom__sheet__swipe__action__DDdmk">
                <button onClick={() => sellingTradeApiCall()} className="style_btn___yYMT style_btn__primary__Y7wc1 style_bottom__sheet__swipe__btn__kfiJA">{AppLabels.EXIT}</button>
              </div>
            </div>
        }
      </div>
    </div>
  );
};
export default socketConnect(ExitPriceModal);
