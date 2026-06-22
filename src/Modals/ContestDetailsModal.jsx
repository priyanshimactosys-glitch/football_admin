import React, { useState, useEffect } from "react";
import ReactSwipeButton from "react-swipe-button";
import { Modal } from "react-bootstrap";
import { AppLabels } from "../helper/AppLabels";
import { CommonLabels } from "../helper/AppLabels";
import { Images } from "OpinionTrade/Lib";
import * as WSC from "WSHelper/WSConstants";
import WSManager from 'WSHelper/WSManager';
import Slider from "react-rangeslider";
import { Utilities } from "Utilities/Utilities";
import _ from 'lodash';
import ls from 'local-storage';
import dicord from '../OpinionTrade/Lib/coin.wav'
import { getUserBalance } from "WSHelper/WSCallings";
import * as Constants from "helper/Constants";
import OrderbookComponent from "OpinionTrade/View/OrderbookComponent";
import { Trans } from "react-i18next";
import { socketConnect } from "socket.io-react";
import LazyImage from "LazyImage";
import moment from "moment";
import AdvancedSettings from "./AdvancedSettings";
import BidSubmitedComponent from "Component/BidSubmitedComponent";
const API = {
  GET_QUESTION_DETAILS: WSC.oTradeURL + "trade/lobby/get_event_detail",
  SAVE_TEAM: WSC.oTradeURL + "trade/lobby/save_team",
}
const ContestDetailsModal = (props) => {
  const [value, setValue] = useState(1);
  const [status, setStatus] = useState(props.status);
  const outcomes = JSON.parse(props.contestDetail.outcomes);
  const [option1_val, setOption1Val] = useState(outcomes[1] ? parseFloat(outcomes[1].val).toFixed(1) : 0);
  const [option2_val, setOption2Val] = useState(outcomes[2] ? parseFloat(outcomes[2].val).toFixed(1) : 0);
  const [pricevalue, setPricevalue] = useState(props.status == 'yes' ? parseFloat(outcomes[1] ? outcomes[1].val : 0).toFixed(1) : parseFloat(outcomes[2] ? outcomes[2].val : 0).toFixed(1));
  const [entervalue, setEntervalue] = useState("1");
  const [quantity, setQuantity] = useState("1");
  const [is_swipe, setSwipe] = useState(false);
  const [is_open, setOpen] = useState(props.IsShow);
  const [detailQuestion, setQuestionDetails] = useState(undefined);
  const [myBalance, setBalance] = useState(props.contestDetail.currency == 1 ? (parseFloat(WSManager.getBalance().real_amount) + parseFloat(WSManager.getBalance().winning_amount) + parseFloat(WSManager.getBalance().cb_balance)) : parseFloat(WSManager.getBalance().point_amount));
  const [audio] = useState(new Audio(dicord));
  const [isLoading, setIsLoading] = useState(false);
  const [isOrderPlaced, setIsOrderPlaced] = useState(false);
  const [isTradeSubmitting, setIsTradeSubmitting] = useState(false);

  const [objAdvanceSetting, setAdvanceSettings] = useState({
    profit: {
      expand: false,
      price: props.status == 'yes' ? parseFloat(Number(option1_val) + Number(option1_val == 9.5 ? 0 : 0.5)).toFixed(1) : parseFloat(Number(option1_val) + Number(option1_val == 9.5 ? 0 : 0.5)).toFixed(1),
      quantity: 1
    },
    stop_loss: {
      expand: false,
      price: props.status == 'yes' ? parseFloat(Number(option1_val) - Number(option1_val == 1 ? 0 : option1_val == 1 ? 0.5 : 1)).toFixed(1) : parseFloat(Number(option1_val) - Number(option1_val == 1 ? 0 : option1_val == 1 ? 0.5 : 1)).toFixed(1),
      quantity: 1
    },
    auto_cancel: {
      expand: false,
      quantity: 1
    },
  })

  const { isResponsive } = props;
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

  const updatePriceValues = (data) => {
    if (data && returnArray(data.order_book).filter((e) => (e.answer == (status == 'yes' ? "1" : "2") && e.type != 2) || (e.answer == (status == 'yes' ? "2" : "1") && e.type == 2)).length > 0) {
      let arrOfQuantity = returnArray(data.order_book).filter((e) => (e.answer == (status == 'yes' ? "1" : "2") && e.type != 2) || (e.answer == (status == 'yes' ? "2" : "1") && e.type == 2));
      let quantity = 0;
      let price = 0;
      if (arrOfQuantity.length > 0) {
        const sortArray = arrOfQuantity.sort((a, b) =>
          (a.type != 2 ? parseFloat(a.entry_fee) : parseFloat(10 - a.entry_fee)) >
            (b.type != 2 ? parseFloat(b.entry_fee) : parseFloat(10 - b.entry_fee)) ? 1 : -1
        );
        quantity = sortArray[0].total
        price = sortArray[0].type == 2 ? 10 - sortArray[0].entry_fee : sortArray[0].entry_fee
      }
      if (Number(quantity) > 0) {
        const valuePrice = price;
        setPricevalue(valuePrice);
        setAdvanceSettings((prev) => ({
          ...prev,
          profit: {
            ...prev.profit,
            price: parseFloat(valuePrice + (valuePrice < 9.5 ? 0.5 : 0)).toFixed(1)
          },
          stop_loss: {
            ...prev.stop_loss,
            price: parseFloat(valuePrice - (valuePrice == 0.5 ? 0 : valuePrice == 1 ? 0.5 : 1)).toFixed(1)
          }
        }));
      }
      else {
        const valuePrice = status == 'yes' ? parseFloat(data.option1_val).toFixed(1) : parseFloat(data.option2_val).toFixed(1);
        setPricevalue(valuePrice)
        setAdvanceSettings((prev) => ({
          ...prev,
          profit: {
            ...prev.profit,
            price: parseFloat(Number(valuePrice) + (valuePrice < 9.5 ? 0.5 : 0)).toFixed(1)
          },
          stop_loss: {
            ...prev.stop_loss,
            price: parseFloat(Number(valuePrice) - Number(valuePrice == 0.5 ? 0 : valuePrice == 1 ? 0.5 : 1)).toFixed(1)
          }
        }));
      }
    }
  }
  const updateListFromSocket = (obj, QuestionDataV) => {
    if (obj.question_id && obj.price && obj.question_id === QuestionDataV.question_id) {
      const tempItem = {
        ...QuestionDataV,
        option1_val: obj.price.opt1,
        option2_val: obj.price.opt2,
      };

      setOption1Val(obj.price.opt1);
      setOption2Val(obj.price.opt2);
      updatePriceValues(tempItem);
    }
  };

  const addSocketListner = (QuestionData) => {
    const { socket } = props;
    if (ls.get('profile')) {
      let { user_id } = ls.get('profile');
      socket.emit('JoinOpinonTrade', { user_id: user_id });
      socket.on('UpdateQestnTradeOT', (obj) => {
        updateListFromSocket(obj, QuestionData)
      })
    }
  }
  useEffect(() => {
    let params = { "event_id": props.contestDetail.event_id }
    WSManager.Rest(API.GET_QUESTION_DETAILS, params).then(({ response_code, data, ...res }) => {
      if (response_code == WSC.successCode) {
        updatePriceValues(data);
        if (Number(data.status) > 0) {
          props.BtnClose()
          Utilities.showToast(AppLabels.QUESTION_CLOSED_MESSAGE, 5000);
          setTimeout(() => {
            props.navigationBack();
          }, 500);
        } else {
          setQuestionDetails(data)
          addSocketListner(data);
        }
      }
    });
  }, [])
  useEffect(() => {
    if (detailQuestion && detailQuestion.order_book.filter((e) => e.answer == (status == 'yes' ? "2" : "1")).length > 0)
      updatePriceValues(detailQuestion);
  }, [status])
  const applySaveTeam = () => {
    setSwipe(true);
    let params = {
      "sports_id": props.contestDetail.sports_id,
      "event_id": props.contestDetail.event_id,
      "option_id": status == 'yes' ? 1 : 2,
      "entry_fee": pricevalue, "quantity": value,
      "txn_type": Number(status == 'yes' ? option1_val : option1_val) == Number(pricevalue) ? "2" : "1",
      ...((detailQuestion.advanced == 1 && (objAdvanceSetting.profit.expand || objAdvanceSetting.stop_loss.expand || objAdvanceSetting.auto_cancel.expand)) && {
        "advanced": {
          ...(objAdvanceSetting.auto_cancel.expand && { "auto_cancel": objAdvanceSetting.auto_cancel.quantity }),
          ...(objAdvanceSetting.profit.expand && { "profit": { "price": objAdvanceSetting.profit.price, "qty": objAdvanceSetting.profit.quantity } }),
          ...(objAdvanceSetting.stop_loss.expand && { "stop_loss": { "price": objAdvanceSetting.stop_loss.price, "qty": objAdvanceSetting.stop_loss.quantity } }),
        }
      })

    }
    Utilities.gtmEventFire("Bet place - Opinion", params)
    WSManager.Rest(API.SAVE_TEAM, params).then(({ response_code, message, data, ...res }) => {
      if (response_code == WSC.successCode) {
        Utilities.showToast(res.message, 1000);
        getUserBalance().then((responseJson) => {
          if (responseJson && responseJson.response_code == WSC.successCode) {
            WSManager.setAllowedBonusPercantage(responseJson.data.allowed_bonus_percantage)
            WSManager.setBalance(responseJson.data.user_balance);
          }
        })
        setIsTradeSubmitting(true);
        setTimeout(() => {
          setIsTradeSubmitting(false);
          setIsLoading(true);
          setIsLoading(false);
          setIsOrderPlaced(true);
          setTimeout(() => {
            setOpen(false)
            props.initialize_questionList()
            props.BtnClose()
            if (props.setTradeStatus)
              props.setTradeStatus(status);
            if (!props.isDetailed) {
              props.setTradeItem(props.contestDetail)
            }
          }, 200)
        }, 1700);
        // setOpen(false)
        // props.initialize_questionList()
        // props.BtnClose()
        // if (props.setTradeStatus)
        //   props.setTradeStatus(status);
        // props.setTradeSuccess(true)
        // if (!props.isDetailed) {
        //    props.setTradeItem(props.contestDetail)
        // }
        // Utilities.showToast(message, 5000);

      } else {
        Utilities.showToast(message, 5000);
        setOpen(false)
        props.initialize_questionList()
        props.BtnClose()
      }
    });
  }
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
    setAdvanceSettings((prev) => ({
      ...prev,
      profit: {
        ...prev.profit,
        quantity: value
      },
      stop_loss: {
        ...prev.stop_loss,
        quantity: value
      }
    }));
  };
  const handleChange = (value) => {
    setValue(value);
    handleValueChange(value)
  };
  const onPriceChange = (pricevalue) => {
    setPricevalue(pricevalue);

  };
  useEffect(() => {
    setAdvanceSettings((prev) => ({
      ...prev,
      profit: {
        ...prev.profit,
        price: parseFloat(pricevalue + (pricevalue < 9.5 ? 0.5 : 0)).toFixed(1)
      },
      stop_loss: {
        ...prev.stop_loss,
        price: parseFloat(pricevalue - (pricevalue == 0.5 ? 0 : pricevalue == 1 ? 0.5 : 1)).toFixed(1)
      }
    }));
  }, [pricevalue])
  const Pricehandle = _.debounce(onPriceChange, 10);
  const PricehandleChange = (pricevalue) => {
    Pricehandle(pricevalue);
  };
  const navigateWallet = (amount) => {
    ls.set('fromOpinion', { params: { amount: amount }, url: window.location.pathname })
    props.navigateWallet()
  }
  const returnQuantities = () => {
    let arrOfQuantity = [];
    if (status == 'yes') {
      arrOfQuantity = returnArray((detailQuestion.order_book || []).filter((e) => (e.answer == "1" && e.type != 2) || (e.answer == "2" && e.type == 2)))
    } else {
      arrOfQuantity = returnArray((detailQuestion.order_book || []).filter((e) => (e.answer == "2" && e.type != 2) || (e.answer == "1" && e.type == 2)));
    }
    if (detailQuestion && arrOfQuantity.length > 0) {
      let total = arrOfQuantity.filter((e) => parseFloat(e.type == 2 ? 10 - e.entry_fee : e.entry_fee).toFixed(1) <= parseFloat(pricevalue).toFixed(1)).reduce((sum, a) => Number(a.total) + sum, 0);
      return total
    }
    return '0';
  }
  const exceptThisSymbols = ["e", "E", "+", "-", "."];
  let WCount = (Utilities.numberWithCommas(Utilities.kFormatter((myBalance).length || 0)))
  const increment = () => {
    setPricevalue((prev) => parseFloat(prev) + .5);
    setAdvanceSettings((prev) => ({
      ...prev,
      profit: {
        ...prev.profit,
        price: parseFloat((parseFloat(prev.profit.price) + .5) + ((parseFloat(prev.profit.price) + .5) < 9.5 ? 0.5 : 0)).toFixed(1)
      },
      stop_loss: {
        ...prev.stop_loss,
        price: parseFloat((parseFloat(prev.profit.price) + .5) - ((parseFloat(prev.profit.price) + .5) == 0.5 ? 0 : (parseFloat(prev.profit.price) + .5) == 1 ? 0.5 : 1)).toFixed(1)
      }
    }));
  };
  const decrement = () => {
    setPricevalue((prev) => parseFloat(prev) - .5);
    setAdvanceSettings((prev) => ({
      ...prev,
      profit: {
        ...prev.profit,
        price: parseFloat((parseFloat(prev.profit.price) - .5) + ((parseFloat(prev.profit.price) - .5) < 9.5 ? 0.5 : 0)).toFixed(1)
      },
      stop_loss: {
        ...prev.stop_loss,
        price: parseFloat((parseFloat(prev.profit.price) - .5) - ((parseFloat(prev.profit.price) - .5) == 0.5 ? 0 : (parseFloat(prev.profit.price) - .5) == 1 ? 0.5 : 1)).toFixed(1)
      }
    }));
  };
  const { currency_code } = Utilities.getMasterData()

  return (
    <div>
      <Modal
        show={is_open}
        onHide={() => {
          setOpen(false);
          props.BtnClose();
        }}
        dialogClassName="custom-modal Contest-Details-Modal opinion-modal"
        className="center-modal "
        bsClass={`drawer-modal ${Constants.SELECTED_GAMET == Constants.GameType.OpinionTradeFantasy ? 'op_trade-backdrop' : ''} ${isResponsive ? 'responsive-modal' : ''} modal`}
      >
        {!isTradeSubmitting &&
          <>
            <a href onClick={props.BtnClose} className="modal-close">
              <i className="icon-close"></i>
            </a>
            <Modal.Body className={is_swipe ? "pointer-events-none" : "pointer-events-auto"}>
              <div style={{ overflow: 'hidden', width: '100%' }}>
                <div className="ot-team-info">
                  <div className="ot-team-up-text">
                    {props.contestDetail.title}
                    {detailQuestion && <LazyImage src={
                      Utilities.OT_IMG_URL(detailQuestion.image_name, 'trade/event/')
                    } />}
                  </div>
                  <div className="ot-team-view-toggle">
                    <div
                      onClick={() => setStatus('yes')}
                      className={`ot-item ${status == "yes" ? " active-back-yes" : ""
                        }`}>
                      {
                        props.contestDetail.currency == '1' ?
                          <span>{`${outcomes[1] ? outcomes[1].key : '--'} ${currency_code}${option1_val}`}</span>
                          :
                          <>
                            <span>{`${outcomes[1] ? outcomes[1].key : '--'}`}</span>
                            <LazyImage alt="" src={Images.IC_COIN} />
                            <span>{`${option1_val}`}</span>
                          </>
                      }
                    </div>
                    <div
                      onClick={() => setStatus('no')}
                      className={`ot-item ${status == "no" ? " active-back-no" : ""
                        }`}>
                      {
                        props.contestDetail.currency == '1' ?
                          <span>{`${outcomes[2] ? outcomes[2].key : '--'} ${currency_code}${option2_val}`}</span>
                          :
                          <>
                            <span>{`${outcomes[2] ? outcomes[2].key : '--'} `}</span>
                            <LazyImage alt="" src={Images.IC_COIN} />
                            <span>{`${option2_val}`}</span>
                          </>
                      }
                    </div>
                  </div>
                </div>
                <div className="ot-price-body">
                  <div className="upper-box">
                    <div className="ot-lf-rgt-group">
                      <div className="ot-lft lbl">
                        <span className="lbl"> {AppLabels.Price}</span>
                      </div>
                      <div className="ot-rgt">
                        <i className="icon-lock-outline ic-up" />{" "}
                        <span className="lbl">{props.contestDetail.currency == 1 ? currency_code : <LazyImage alt="" src={Images.IC_COIN} />}{parseFloat(pricevalue).toFixed(1)}</span>
                        {
                          detailQuestion &&
                          <div className="qnt-availability ot-sm-text">{`${returnQuantities()} ${CommonLabels.QUANTITIES_AT_TEXT} `}
                          </div>
                        }
                      </div>
                    </div>
                    <div className="ot-range-custom">
                      <i className="ot-btn-range icon-remove" onClick={() => { if (pricevalue > 0.5) decrement() }} />
                      <Slider
                        min={0.5}
                        step={0.5}
                        max={9.5}
                        value={pricevalue}
                        onChange={PricehandleChange}
                      />
                      <i className="ot-btn-range icon-plus" onClick={() => { if (pricevalue < 9.5) increment() }} />
                    </div>
                    <div className="ot-range-text">
                      <span className="ot-sm-text">{props.contestDetail.currency == 1 ? currency_code : <LazyImage alt="" src={Images.IC_COIN} />}0.5</span>
                      <span className="ot-sm-text">{props.contestDetail.currency == 1 ? currency_code : <LazyImage alt="" src={Images.IC_COIN} />}9.5</span>
                    </div>
                  </div>
                  <div className="low-box">
                    <div className="ot-lf-rgt-group">
                      <div className="ot-lft lbl">
                        <span className="lbl"> {CommonLabels.QUANTITY_TEXT}</span>
                      </div>
                      <div className="ot-rgt enter-qnt">
                        <input
                          type="number"
                          onKeyDown={e => exceptThisSymbols.includes(e.key) && e.preventDefault()}
                          onChange={(e) => handleValueChange(e.target.value)}
                          className="form-control"
                          value={entervalue} />
                        <div className="ot-sm-text">
                          {CommonLabels.ENTER_QUANTITY_TEXT}
                        </div>
                      </div>
                    </div>
                    <div className="ot-range-custom quantity">
                      <Slider
                        min={quantity == 1 ? 1 : quantity == 2 ? 51 : quantity == 3 ? 501 : 2001}
                        max={quantity == 1 ? 50 : quantity == 2 ? 500 : quantity == 3 ? 2000 : 5000}
                        step={5}
                        value={value}
                        onChange={handleChange}
                      />
                    </div>
                    <div className="ot-range-text">
                      <span className="ot-sm-text"> {quantity == 1 ? 1 : quantity == 2 ? 51 : quantity == 3 ? 501 : 2001}</span>
                      <span className="ot-sm-text"> {quantity == 1 ? 50 : quantity == 2 ? 500 : quantity == 3 ? 2000 : 5000}</span>
                    </div>
                    <div className="ot-price-button">
                      <button onClick={() => { setQuantity(1); setValue(1); handleValueChange(1) }} className={"btn " + (quantity == 1 ? "active" : "")}>1-50</button>
                      <button onClick={() => { setQuantity(2); setValue(51); handleValueChange(51) }} className={"btn " + (quantity == 2 ? "active" : "")}>51-500</button>
                      <button onClick={() => { setQuantity(3); setValue(501); handleValueChange(501) }} className={"btn " + (quantity == 3 ? "active" : "")}>501-2000</button>
                      <button onClick={() => { setQuantity(4); setValue(2001); handleValueChange(2001) }} className={"btn " + (quantity == 4 ? "active" : "")}>2001-5000</button>
                    </div>
                  </div>
                  <div className="ot-bottom-box">
                    <div className="invest">
                      <div>
                        <span>
                          {props.contestDetail.currency == 1 ? currency_code : <LazyImage style={{ width: '16px', height: '16px', marginBottom: '3px' }} alt="" src={Images.IC_COIN} />}{parseFloat(pricevalue * value).toFixed(1)}
                        </span>
                      </div>
                      <span className="ot-sm-text">{CommonLabels.YOU_INVEST_TEXT}</span>
                    </div>
                    <div className="invest">
                      <div>
                        <span className="inv-get">
                          {props.contestDetail.currency == 1 ? currency_code : <LazyImage style={{ width: '16px', height: '16px', marginBottom: '3px' }} alt="" src={Images.IC_COIN} />}{detailQuestion ? detailQuestion.cap * value : '-'}
                        </span>
                      </div>
                      <span className="ot-sm-text"> {AppLabels.YOU_GET}</span>
                    </div>
                  </div>
                </div>
                <OrderbookComponent detailQuestion={detailQuestion} event_id={props.contestDetail.event_id} />
                {
                  detailQuestion && detailQuestion.advanced == 1 &&
                  <AdvancedSettings pricevalue={pricevalue} entervalue={entervalue} contestDetail={props.contestDetail} objAdvanceSetting={objAdvanceSetting} setAdvanceSettings={setAdvanceSettings} />
                }
              </div>
            </Modal.Body>
            <Modal.Footer style={{ pointerEvents: (((objAdvanceSetting.profit.expand && objAdvanceSetting.profit.quantity == '') || (objAdvanceSetting.stop_loss.expand && objAdvanceSetting.stop_loss.quantity == '') || (objAdvanceSetting.auto_cancel.expand && objAdvanceSetting.auto_cancel.quantity == '')) || (pricevalue * value == 0)) ? "none" : "auto", opacity: (((objAdvanceSetting.profit.expand && objAdvanceSetting.profit.quantity == '') || (objAdvanceSetting.stop_loss.expand && objAdvanceSetting.stop_loss.quantity == '') || (objAdvanceSetting.auto_cancel.expand && objAdvanceSetting.auto_cancel.quantity == '')) || (pricevalue * value == 0)) ? 0.4 : 1 }} className={"opinion-footer ot-swipe-button " + ` ${is_swipe ? `swipe-${status}-done` : `${status}-bg`} ${myBalance >= parseFloat(pricevalue * value) ? '' : ' add-fund '}`}>
              {!(myBalance >= parseFloat(pricevalue * value)) &&
                <div className="insufficient-balance-container">
                  <div className="insufficient-left-row">
                    <LazyImage src={Images.INSUFFICIENT_ICON} />
                    <div className="insufficient-left-col">
                      <span className="insufficient-balance-text"><Trans>Insufficient balance</Trans></span>
                      <span className="learn-more-text"><Trans>Learn more</Trans></span>
                    </div>
                  </div>
                  <div className="add-balance-btn" onClick={() => navigateWallet(parseFloat(pricevalue * value) - myBalance)}>
                    <Trans>Add Balance</Trans>
                  </div>
                </div>}
              <div className={"swipe-btn"} onClick={applySaveTeam}>{isLoading ? AppLabels.Processing : AppLabels.Place_order}</div>

              {/* <ReactSwipeButton
            text={status == 'yes' ? CommonLabels.SWIP_RIGHT_FOR_YES : CommonLabels.SWIP_RIGHT_FOR_NO}
            text_unlocked={
              isLoading ? (
                <div className="animation-wrapper">
                  <span className="dot"></span>
                  <span className="dot"></span>
                  <span className="dot"></span>
                </div>
              ) : isOrderPlaced ? (
                <div className="ot-success-animation">
                  <span className="ot-check-lf">
                    <svg viewBox="0 0 26 26" xmlns="http://www.w3.org/2000/svg">
                      <g
                        stroke="currentColor"
                        strokeWidth="2"
                        fill="none"
                        fillRule="evenodd"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path
                          className="circle"
                          d="M13 1C6.372583 1 1 6.372583 1 13s5.372583 12 12 12 12-5.372583 12-12S19.627417 1 13 1z"
                        />
                        <path className="tick" d="M6.5 13.5L10 17l8.808621-8.308621" />
                      </g>
                    </svg>
                  </span>
                  <span className="ot-check-rt"><Trans>Order Placed</Trans></span>
                </div>
              ) : (
                <div>{status === 'yes' ? "Swipe Right for Yes" : "Swipe Right for No"}</div>
              )
            }
            color="#fff"
            onSuccess={() => applySaveTeam()} /> */}
            </Modal.Footer>
            <div className="bal-footer">{AppLabels.AVAIL_BAL} <span className={"backspan " + (WCount > 5 && " WCount")}>
              {props.contestDetail.currency == 1 ? currency_code : <LazyImage className="coin-img" src={Images.IC_COIN} alt="" />} {parseFloat(myBalance).toFixed(2)}</span></div>
          </>}
        <BidSubmitedComponent isShow={isTradeSubmitting} />
      </Modal>
    </div>
  );
};
export default socketConnect(ContestDetailsModal);


