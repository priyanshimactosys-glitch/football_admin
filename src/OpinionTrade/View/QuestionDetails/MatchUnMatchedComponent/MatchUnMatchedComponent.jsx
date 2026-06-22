import React, { useState, useEffect, useMemo, useRef } from 'react';
import * as WSC from "WSHelper/WSConstants";
import WSManager from 'WSHelper/WSManager';
import moment from 'moment';
import { Utilities, _Map, _isEmpty, _times, isResponsiveModule } from 'Utilities/Utilities';
import { AL, AppLabels } from "../../../../helper/AppLabels";
import CancelOrderModal from 'Modals/CancelOrderModal';
import Images from 'components/images';
import ContestDetailsModal from 'Modals/ContestDetailsModal';
import HistoryModal from 'Modals/HistoryModal';
import { MoreVertical } from 'lucide-react';
import SlidingPane from "react-sliding-pane";
import ExitPriceModal from 'Modals/ExitPriceModal';
import CancelQtyModel from 'Modals/CancelQtyModel';
import CancelExitOrder from 'Modals/CancelExitOrder';

const API = {
      SELL_CANCEL: WSC.oTradeURL + "trade/lobby/sell_cancel",

}

const MatchUnMatchedComponent = ({
      trade_list = [],
      raw_list = [],
      QuestionData = {},
      tradeStatus = "",
      completedStatus = '',
      setTradeStatus, setTradeSuccess, setTradeItem, initialize_questionList, navigationBack, selectedFixtureList,
      history,
      ...props }) => {
      const [activeTab, setActiveTab] = useState('');
      const [activeMatchUnMatchedTab, setActiveMatchedTab] = useState('all');
      const [isCancelAllOrder, setCancelAllOrder] = useState(false);
      const [sellingOrderModal, setSellingOrderModal] = useState(false);
      const [cancelOrderModal, setCancelOrderModal] = useState(false);
      const [contestItem, setContestItem] = useState(null);
      const [is_api_calling, setIsApiCalling] = useState(false);
      const [mainTradeList, setMainTradeList] = useState(trade_list);
      const [unmatchCount, setUnmatchCount] = useState(0);
      const [contestDeatailModal, setContestDeatailModal] = useState(false);
      const [contestDetail, setContestDetail] = useState([])
      const [status, setStatus] = useState()
      const TABS = [
            { name: AL.All, id: 'all', emptyText: '' },
            { name: AL.PENDING, id: "pending", emptyText: AppLabels.UNMATCHED_ORDER_EMPTY_MESSAGE },
            { name: AL.MATCHED, id: "matched", emptyText: AppLabels.MATCHED_ORDER_EMPTY_MESSAGE },
            { name: AL.EXITED, id: "exited", emptyText: AppLabels.EXITED_ORDER_EMPTY_MESSAGE },
            { name: AL.CANCELED, id: 'cancel', emptyText: AppLabels.CANCELED_ORDER_EMPTY_MESSAGE }
      ];
      const TABS1 = [
            { name: AL.All, id: 'all', emptyText: '' },
            { name: AppLabels.Settled, id: "settled", emptyText: AppLabels["Your settled orders will appear here"] },
            { name: AL.CANCELED, id: 'cancel', emptyText: AppLabels.CANCELED_ORDER_EMPTY_MESSAGE }
      ];

      const fixtureData = selectedFixtureList[0];

      const [isDivVisible, setIsDivVisible] = useState(false);
      const [paneState, setPaneState] = useState(undefined);
      const paneRef = useRef(null);
      const exitRef = useRef(null);
      const cancelRef = useRef(null);
      const cancelAllRef = useRef(null);

      const openPane = (item, e, key) => {
            e.preventDefault()
            if (item) {
                  setPaneState({ ...item, ...(key != undefined && { focusIdx: key }) })
            } else {
                  setPaneState(undefined)
            }
            e.stopPropagation()
      }
      useEffect(() => {
            function handleClickOutside(event) {
                  if (paneRef.current && !paneRef.current.contains(event.target)) {
                        setPaneState(undefined)
                  }
                  if (exitRef.current && !exitRef.current.contains(event.target)) {
                        handleCancelOrderhide()
                  }
                  if (cancelRef.current && !cancelRef.current.contains(event.target)) {
                        handleCancelQTYhide()
                  }
                  if (cancelAllRef.current && !cancelAllRef.current.contains(event.target)) {
                        handleCancelQTYhide()
                  }
            }
            if (paneState || isCancelAllOrder || contestItem) {
                  document.addEventListener("mousedown", handleClickOutside);
            } else {
                  document.removeEventListener("mousedown", handleClickOutside);
            }
            return () => {
                  document.removeEventListener("mousedown", handleClickOutside);
            };
      }, [paneState, isCancelAllOrder, contestItem]);

      useEffect(() => {
            // setUnmatchCount(trade_list.filter((item) => item.t_status == 'unmatched').length).reduce((acc, current) => acc + current, 0);;
            setUnmatchCount(trade_list.filter((item) => item.t_status == 'unmatched').map(item => {
                  return parseFloat(item['qty']);
            }).reduce((acc, current) => acc + current, 0));
            if (activeMatchUnMatchedTab) {
                  if (activeMatchUnMatchedTab == 'all') {
                        setMainTradeList([...trade_list]);
                  } else if (activeMatchUnMatchedTab == 'pending') {
                        setMainTradeList(trade_list.filter((item) => (item.t_status == 'unmatched' || item.t_status == 'bp' || item.t_status == 'sell')));
                  }
                  else if (activeMatchUnMatchedTab == 'matched') {
                        setMainTradeList(trade_list.filter((item) => item.t_status == 'matched'));
                  }
                  else if (activeMatchUnMatchedTab == 'exited') {
                        setMainTradeList(trade_list.filter((item) => item.t_status == 'sold'));
                  }
                  else if (activeMatchUnMatchedTab == 'cancel') {
                        setMainTradeList(trade_list.filter((item) => item.t_status == 'cancel'));
                  } else if (activeMatchUnMatchedTab == 'settled') {
                        setMainTradeList([...trade_list.filter((item) => (item.t_status == 'unmatched' || item.t_status == 'sell' || item.t_status == 'matched' || item.t_status == 'bp'))]);

                  }
            }

      }, [activeMatchUnMatchedTab, trade_list])
      const { currency_code } = Utilities.getMasterData()


      const calculate = (data, key) => {
            if (key == 'entry_fee') {
                  return data.map(item => {
                        return parseFloat(item[key]) * parseFloat(item['qty']);
                  }).reduce((acc, current) => acc + current, 0);
            } else {
                  return data.map(item => {
                        return parseFloat(item[key]);
                  }).reduce((acc, current) => acc + current, 0);
            }
      }

      const canCancelAll = () => {
            const filteredArray = mainTradeList.filter(item => item.t_status == "unmatched")
            return filteredArray.length > 0 && QuestionData.status == 0;
      }
      const canExit = () => {
            const filteredArray = mainTradeList.filter(item => item.t_status == "matched")
            return filteredArray.length > 0 && QuestionData.status == 0;
      }
      const handleCancelOrderhide = () => { setContestItem(null); setSellingOrderModal(false) };
      const handleCancelQTYhide = () => { setContestItem(null); setCancelOrderModal(false); setCancelAllOrder(false) };

      const returnValue = (contestItem, isCurrentValue) => {
            const questionPrice = contestItem.answer == '1' ? parseFloat(getOptions1(QuestionData, 'val')).toFixed(1) : parseFloat(getOptions2(QuestionData, 'val')).toFixed(1);
            let val = 0;
            //unmatched/cancel
            if ((contestItem.t_status == 'unmatched' || contestItem.t_status == 'cancel')) {
                  if (isCurrentValue && contestItem.t_status == 'unmatched') {
                        val = Number(contestItem.entry_fee);
                  } else {
                        val = contestItem && contestItem.entry_fee ? parseFloat(Number(contestItem.qty) * Number(contestItem.entry_fee)) : 0;
                  }
            }
            // settled
            else if (contestItem.t_status == 'matched' && contestItem.q_status == '3') {
                  val = parseFloat(contestItem.winning).toFixed(1) - (parseFloat(contestItem.entry_fee).toFixed(1) * contestItem.qty)
            }
            // matched open
            else if (contestItem.t_status == 'matched' && contestItem.q_status == '0') {
                  if (isCurrentValue)
                        val = (parseFloat(questionPrice).toFixed(1) * contestItem.qty)
                  else
                        val = (parseFloat(questionPrice).toFixed(1) * contestItem.qty) - (parseFloat(contestItem.entry_fee).toFixed(1) * contestItem.qty)
            }
            else if (contestItem.t_status == 'sell' && contestItem.q_status == '0') {
                  val = (parseFloat(contestItem.sell_price).toFixed(1) * contestItem.qty) - (parseFloat(contestItem.entry_fee).toFixed(1) * contestItem.qty)
            }
            else if (contestItem.t_status == 'sold' && contestItem.status == '5') {
                  val = parseFloat(contestItem.winning).toFixed(1) - (parseFloat(contestItem.entry_fee).toFixed(1) * contestItem.qty)
            }
            else if (contestItem.t_status == 'matched' && Number(contestItem.q_status) > 0) {
                  val = (parseFloat(contestItem.winning).toFixed(1)) - (parseFloat(contestItem.entry_fee).toFixed(1) * contestItem.qty)
            }
            return val ? val.toFixed(1) : 0;
      }
      const emytyArray = {
            'unmatched': AppLabels.NO_UN_MATCH_ORDER_AVAILABLE,
            'matched': AppLabels.NO_MATCH_ORDER_AVAILABLE,
            'sold': AppLabels.NO_MATCH_ORDER_AVAILABLE,
      }
      const emptyTextValue = (tradeList, sortDetailsList) => {
            let listCount = 0;
            _Map(tradeList.list, (item) => {
                  listCount = listCount + item.length;
            })
            if (listCount == 0) {
                  return AppLabels.NO_CURRENT_ACTIVE_ORDER;
            } else {
                  const emptyString = emytyArray[activeMatchUnMatchedTab];
                  return emptyString || AppLabels.NO_CURRENT_ACTIVE_ORDER;
            }
      }
      const exitedReturnTotalValue = () => {
            // const matchTrades = trade_list.filter((item) => (item.t_status == 'exited' || item.t_status == 'sold') || (QuestionData.status == 3 && (item.t_status == 'unmatched' || item.t_status == 'sell' || item.t_status == 'matched' || item.t_status == 'bp')))
            const matchTrades = trade_list.filter((item) => (item.t_status == 'exited' || item.t_status == 'sold'))
            let val = 0;
            _Map(matchTrades, (item, index) => {
                  let sellPrice = parseFloat(item.sell_price || 0) * item.bp_qty - parseFloat(item.entry_fee || 0) * item.bp_qty
                  val = val + parseFloat(sellPrice)
            })
            if (val == 0) {
                  return '----';
            } else {
                  return parseFloat(val).toFixed(2);
            }
      }
      const openModal = (item, status) => {
            if (WSManager.loggedIn()) {
                  setContestDeatailModal(true);
                  setContestDetail(item)
                  setStatus(status)
            } else {
                  history.push({ pathname: `/signup` })
            }
      };
      const BtnClose = () => {
            setContestDeatailModal(false);
            setContestDetail()
            setStatus()
      };
      const is_exist_live_tag = (item) => {
            var start_time = new Date(moment.utc(item.scheduled_date).local()).getTime();
            var end_time = new Date().getTime();

            return end_time >= start_time && item.status == 0;
      }
      const navigateWallet = () => {
            if (WSManager.loggedIn()) {
                  history.push({ pathname: `/my-wallet` })
            } else {
                  history.push({ pathname: `/signup` })
            }
      }
      const liveReturnTotalValue = () => {
            var return_val = QuestionData.status == '3' ? getCurrentValue() : parseFloat(getCurrentValue()).toFixed(1) - parseFloat(calculate(trade_list.filter(item => item.t_status != 'cancel' && item.t_status != 'sold'), 'entry_fee')).toFixed(1);
            return return_val;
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
      const returnSingleValue = (contestItem) => {
            const questionPrice = contestItem.answer == '1' ? parseFloat(getOptions1(QuestionData, 'val')).toFixed(1) : parseFloat(getOptions2(QuestionData, 'val')).toFixed(1);

            let val = 0;
            //unmatched/cancel
            if ((contestItem.t_status == 'unmatched')) {
                  val = (contestItem && contestItem.entry_fee) ? parseFloat(Number(contestItem.qty) * Number(contestItem.entry_fee)) : 0;
            }
            else if (contestItem.t_status == 'matched' && contestItem.q_status == '3') {
                  val = parseFloat(contestItem.winning).toFixed(1) - (parseFloat(contestItem.entry_fee).toFixed(1) * contestItem.qty)
            }
            else if (contestItem.t_status == 'matched' && contestItem.q_status == '0') {
                  val = (parseFloat(questionPrice).toFixed(1) * contestItem.qty)
            } else if (contestItem.t_status == 'bp' && contestItem.q_status == '0') {
                  val = (parseFloat(questionPrice).toFixed(1) * contestItem.qty)
            }
            else if (contestItem.t_status == 'sell' && contestItem.q_status == '0') {
                  val = (parseFloat(contestItem.sell_price).toFixed(1) * contestItem.qty) - (parseFloat(contestItem.entry_fee).toFixed(1) * contestItem.qty)
            }
            else if (contestItem.t_status == 'sold' && contestItem.status == '5') {
                  val = parseFloat(contestItem.winning).toFixed(1) - (parseFloat(contestItem.entry_fee).toFixed(1) * contestItem.qty)
            }
            else if (contestItem.t_status == 'matched' && Number(contestItem.q_status) > 0) {
                  val = (parseFloat(contestItem.winning).toFixed(1)) - (parseFloat(contestItem.entry_fee).toFixed(1) * contestItem.qty)
            }
            return parseFloat(val).toFixed(1);
      }
      const getCurrentValue = () => {
            const matchTrades = QuestionData.status == 3 ? trade_list.filter((item) => item.t_status != 'cancel') : trade_list.filter((item) => (item.t_status != 'cancel' && item.t_status != 'sold'));
            let currentValue = 0;
            _Map(matchTrades, (item, index) => {
                  let rtVal = returnSingleValue(item);
                  currentValue = parseFloat(currentValue) + parseFloat(rtVal);
            })
            return parseFloat(currentValue).toFixed(1);
      }

      const handleButtonClick = () => {
            setIsDivVisible(!isDivVisible); // Toggles the visibility of the div
      };
      const scrollPositionRef = useRef(0);
      useEffect(() => {
            if (!isResponsiveModule(1)) {
                  if (paneState || isCancelAllOrder || (sellingOrderModal && contestItem) || (cancelOrderModal && contestItem)) {
                        scrollPositionRef.current = window.pageYOffset;
                        document.body.style.position = 'fixed';
                        document.body.style.top = `-${scrollPositionRef.current}px`;
                        document.body.style.width = '100%';
                  } else {
                        document.body.style.position = '';
                        document.body.style.top = '';
                        document.body.style.width = '';
                        window.scrollTo(0, scrollPositionRef.current);
                  }
            }
      }, [paneState, sellingOrderModal, cancelOrderModal, isCancelAllOrder, contestItem]);
      const matchUnMatchedComponent = useMemo(() => {
            const val = liveReturnTotalValue();
            function isValidNumberString(input) {
                  try {
                        const parsed = JSON.parse(input);
                        return typeof parsed === "number" && !isNaN(parsed);
                  } catch (e) {
                        return false;
                  }
            }
            return (<div className='container-list-question'>
                  {isResponsiveModule(1) ?
                        <>
                              {
                                    trade_list && !_isEmpty(trade_list) &&
                                    <>
                                          <div className='ot-port-big-card'>
                                                <>
                                                      {(completedStatus == 'isCompleted' || QuestionData.status == "3") ?
                                                            <>
                                                                  <div className='ot-settled-upper'>
                                                                        <div className='ot-value-show ot-settled-val'>{currency_code}{Utilities.numberWithCommas(parseFloat(Number(calculate(trade_list.filter(item => item.t_status != 'cancel'), 'entry_fee')) + Number(getCurrentValue())).toFixed(1))}</div>
                                                                        <span className='live-return-lbl'>{AppLabels["Settled value"]}</span>
                                                                  </div>
                                                                  <div className='ot-row-up-status'>
                                                                        <div className='ot-grp-detail'>
                                                                              <span className='ot-value-show'>                                          {
                                                                                    QuestionData.currency == '1' ?
                                                                                          <div className='txt-quantity-val'>
                                                                                                {currency_code}{Utilities.numberWithCommas(calculate(trade_list.filter(item => item.t_status != 'cancel'), 'entry_fee'))}
                                                                                          </div>
                                                                                          :
                                                                                          <div className='txt-quantity-val'><img alt='' src={Images.IC_COIN} />{Utilities.numberWithCommas(calculate(trade_list, 'entry_fee'))}</div>
                                                                              }
                                                                              </span>
                                                                              <span className='live-return-lbl'>{AL.INVESTED}</span>
                                                                        </div>
                                                                        <div className='ot-grp-detail'>
                                                                              <span className='ot-value-show'>
                                                                                    {currency_code}{Utilities.numberWithCommas(parseFloat(getCurrentValue()).toFixed(1))}
                                                                              </span>
                                                                              <span className='live-return-lbl'>{AppLabels.Settled} {AppLabels.RETURN}</span>
                                                                        </div>
                                                                  </div>
                                                            </>
                                                            :
                                                            <>
                                                                  <div className='ot-row-up-status'>
                                                                        <div className='ot-grp-detail'>
                                                                              <span className='ot-value-show'>                                          {
                                                                                    QuestionData.currency == '1' ?
                                                                                          <div className='txt-quantity-val'>
                                                                                                {currency_code}{Utilities.numberWithCommas(calculate(trade_list.filter(item => item.t_status != 'cancel' && item.t_status != 'sold'), 'entry_fee'))}
                                                                                          </div>
                                                                                          :
                                                                                          <div className='txt-quantity-val'><img alt='' src={Images.IC_COIN} />{Utilities.numberWithCommas(calculate(trade_list.filter(item => item.t_status != 'cancel' && item.t_status != 'sold'), 'entry_fee'))}</div>
                                                                              }
                                                                              </span>
                                                                              <span className='live-return-lbl'>{AL.INVESTED}</span>
                                                                        </div>
                                                                        <div className='ot-grp-detail'>
                                                                              <span className='ot-value-show'>
                                                                                    {currency_code}{Utilities.numberWithCommas(parseFloat(getCurrentValue()).toFixed(1))}
                                                                              </span>
                                                                              <span className='live-return-lbl'>{AppLabels.CURRENT_Value}</span>
                                                                        </div>
                                                                        <div className='ot-grp-detail'>
                                                                              <span className={`ot-value-show ${val > 0 ? 'positive-color' : val < 0 ? 'loss-color' : ''}`}>{currency_code}{Utilities.numberWithCommas(val)}</span>
                                                                              <span className='live-return-lbl'>{AppLabels.LIVE_RETURN}</span>
                                                                        </div>
                                                                        <div className='ot-grp-detail ot-invest-exited-btns'>
                                                                              {fixtureData && fixtureData.status == 0 &&
                                                                                    <div className='ot-ivt-ext-btns'>
                                                                                          <button style={{ pointerEvents: false ? "none" : "auto" }} onClick={() => {
                                                                                                openModal(fixtureData, "yes")
                                                                                          }} className='btn btn-invest'>
                                                                                                {AppLabels.INVEST_TEXT} <i className='icon-plus-circled' />
                                                                                          </button>
                                                                                          {/* <button className='btn btn-exit'>
                                                            {AppLabels.EXIT}
                                                </button> */}
                                                                                    </div>
                                                                              }
                                                                        </div>
                                                                  </div>
                                                                  <div style={{ position: 'relative', padding: '20px 16px 0', margin: '15px -16px 0', display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTop: 'dashed 1px rgba(153, 153, 153, 0.5)' }}>
                                                                        <div style={{ borderTopWidth: 0, margin: 0, padding: 0 }} className='ot-exited-return-bttm'>
                                                                              <i className='icon-exited-return' />
                                                                              <span>{AppLabels.EXITED_RETURNS}</span>
                                                                              <span style={exitedReturnTotalValue() != "----" ? { color: exitedReturnTotalValue() >= 0 ? "green" : "red" } : {}}>{exitedReturnTotalValue() != "----" ? currency_code : ""}{exitedReturnTotalValue()}</span>
                                                                        </div>
                                                                        <div>
                                                                              {
                                                                                    unmatchCount > 0 && canCancelAll(trade_list) &&
                                                                                    <div style={{ cursor: 'pointer' }} className='unmatched-box'>
                                                                                          <span className='count-text'>{unmatchCount}</span>
                                                                                          <span className='unmatch-text'>{AppLabels.UN_MATCHED}</span>
                                                                                          <div className='seprator' />
                                                                                          <i className='icon-ot-cancel' onClick={() => {
                                                                                                setContestItem(undefined);
                                                                                                setCancelAllOrder(true);
                                                                                          }} />
                                                                                    </div>
                                                                              }
                                                                        </div>
                                                                        {
                                                                              (isCancelAllOrder && isResponsiveModule(1)) &&
                                                                              <div ref={cancelAllRef} class="style_event__card__action__sheet___yMCC">
                                                                                    <CancelExitOrder
                                                                                          IsShow={isCancelAllOrder}
                                                                                          sortDetailsList={trade_list}
                                                                                          BtnClose={() => { setCancelAllOrder(!isCancelAllOrder) }}
                                                                                          QuestionData={QuestionData}
                                                                                          updateTrade={props.updateTrade}
                                                                                          isResponsive={isResponsiveModule()}
                                                                                    />
                                                                              </div>
                                                                        }
                                                                  </div>
                                                            </>
                                                      }
                                                </>
                                          </div>
                                    </>
                              }
                        </>
                        :
                        <>
                              {
                                    trade_list && !_isEmpty(trade_list) &&
                                    <div className='view-join-trades-question'>
                                          {
                                                QuestionData.status == "3" ?
                                                      <>
                                                            <div className='live-return-container'>
                                                                  <span className='live-return-lbl'>{AppLabels["Settled value"]}</span>
                                                                  <span className={`live-return-value`}>{currency_code}{Utilities.numberWithCommas(parseFloat(Number(calculate(trade_list.filter(item => item.t_status != 'cancel'), 'entry_fee')) + Number(getCurrentValue())).toFixed(1))}</span>
                                                            </div>
                                                            <div className={'view-total-records ' + (activeMatchUnMatchedTab == 'unmatched' ? "btn-brder" : "")}>
                                                                  <div className='item-total-records'>
                                                                        <span>{AppLabels.INVESTMENT}</span>
                                                                        {
                                                                              QuestionData.currency == '1' ?
                                                                                    <div className='txt-quantity-val'>
                                                                                          {currency_code}{Utilities.numberWithCommas(calculate(trade_list.filter(item => item.t_status != 'cancel'), 'entry_fee'))}
                                                                                    </div>
                                                                                    :
                                                                                    <div className='txt-quantity-val'><img alt='' src={Images.IC_COIN} />{Utilities.numberWithCommas(calculate(trade_list.filter(item => item.t_status != 'cancel'), 'entry_fee'))}</div>
                                                                        }
                                                                  </div>
                                                                  <div className='item-total-records flex-endd'>
                                                                        <span>{AppLabels.Settled} {AppLabels.RETURN}</span>
                                                                        <div className='txt-quantity-val'>{currency_code}{Utilities.numberWithCommas(parseFloat(getCurrentValue()).toFixed(1))}</div>
                                                                  </div>
                                                            </div>
                                                      </>
                                                      :
                                                      <>
                                                            <div className='live-return-container'>
                                                                  <span className='live-return-lbl'>{AppLabels.LIVE_RETURN}</span>
                                                                  <span className={`live-return-value ${val > 0 ? 'positive-color' : val < 0 ? 'loss-color' : ''}`}>{currency_code}{Utilities.numberWithCommas(val)}</span>
                                                            </div>
                                                            <div className={'view-total-records ' + (activeMatchUnMatchedTab == 'unmatched' ? "btn-brder" : "")}>
                                                                  <div className='item-total-records'>
                                                                        <span>{AppLabels.INVESTMENT}</span>
                                                                        {
                                                                              QuestionData.currency == '1' ?
                                                                                    <div className='txt-quantity-val'>
                                                                                          {currency_code}{Utilities.numberWithCommas(calculate(trade_list.filter(item => item.t_status != 'cancel' && item.t_status != 'sold'), 'entry_fee'))}
                                                                                    </div>
                                                                                    :
                                                                                    <div className='txt-quantity-val'><img alt='' src={Images.IC_COIN} />{Utilities.numberWithCommas(calculate(trade_list.filter(item => item.t_status != 'cancel' && item.t_status != 'sold'), 'entry_fee'))}</div>
                                                                        }
                                                                  </div>
                                                                  <div className='item-total-records flex-endd'>
                                                                        <span>{AppLabels.CURRENT_Value}</span>
                                                                        <div className='txt-quantity-val'>{currency_code}{Utilities.numberWithCommas(getCurrentValue())}</div>
                                                                  </div>
                                                            </div>
                                                      </>
                                          }
                                          {fixtureData && fixtureData.status == 0 &&
                                                <div className='view-cancel-container'>
                                                      <div style={{ pointerEvents: false ? "none" : "auto" }} onClick={() => {
                                                            openModal(fixtureData, "yes")
                                                      }} className='cancel-view invest'>
                                                            <div className='txt-cancel-view invest'>
                                                                  {AppLabels.INVEST_TEXT}
                                                            </div>
                                                      </div>
                                                      {/* <div style={{ pointerEvents: false ? "none" : "auto" }} onClick={() => {
                                                            setSellingOrderModal(true);
                                                            setSellingOrderModal(true)
                                                      }} className={`cancel-view  ${canExit()?' exit ':'disabled'}`}>
                                                            <div className='txt-cancel-view exit'>
                                                                  {AppLabels.EXIT}
                                                            </div>
                                                      </div> */}
                                                </div>
                                          }
                                          {
                                                QuestionData.status != "3" &&
                                                <div className='exited-return'>
                                                      <div>
                                                            <img src={Images.EXITED_RETURN_IMG} />
                                                            <span>{AppLabels.EXITED_RETURNS}</span>
                                                      </div>
                                                      <span style={exitedReturnTotalValue() != "----" ? { color: exitedReturnTotalValue() >= 0 ? "green" : "red" } : {}}>{exitedReturnTotalValue() != "----" ? currency_code : ""}{exitedReturnTotalValue()}</span>

                                                </div>
                                          }
                                          <div>
                                                {
                                                      unmatchCount > 0 && canCancelAll(trade_list) &&
                                                      <div className='unmatched-box'>
                                                            <span className='count-text'>{unmatchCount}</span>
                                                            <span className='unmatch-text'>{AppLabels.UN_MATCHED}</span>
                                                            <div className='seprator' />
                                                            <i className='icon-ot-cancel' onClick={() => {
                                                                  setContestItem(undefined);
                                                                  setCancelAllOrder(true);
                                                            }} />
                                                      </div>

                                                }

                                          </div>
                                    </div>
                              }
                        </>
                  }
                  <div className='container-total-trades'>
                        <div className={`tab-container-option ${isResponsiveModule(1) ? 'tab-container-option-desk' : ''}`}>
                              {isResponsiveModule(1) &&
                                    <div className='ot-port-lf-txt'>
                                          {AppLabels.ORDERS}
                                    </div>
                              }
                              {
                                    _Map((QuestionData.status == 3 ? TABS1 : TABS), (item, j) => {
                                          return (
                                                <div key={j} onClick={() => setActiveMatchedTab(item.id)} className={'tab-view ' + (activeMatchUnMatchedTab == item.id ? 'active-indiactor' : '')}>
                                                      <span className={`${isResponsiveModule(1) ? 'tv-desk' : ''} ${activeMatchUnMatchedTab == item.id ? 'active-clr' : ''}`}>{item.name}</span>
                                                </div>
                                          )
                                    })
                              }
                        </div>


                        {isResponsiveModule(1) ?
                              <>
                                    {
                                          _Map(mainTradeList, (item, key) => {
                                                return (
                                                      <div className='ot-status-data-row' key={key}>

                                                            {/* <div className={`bought-view ${activeTab} ${item.t_status == "sold" ? 'pending' : ''}`}>{AppLabels.BOUGHT} @ {currency_code}{item.entry_fee}</div> */}

                                                            <div className={`ot-sts-dcol yn-col ${item.answer == '2' ? 'no' : ''}`}>{item.answer == '2' ? getOptions2(QuestionData, 'key') : getOptions1(QuestionData, 'key')}</div>

                                                            <div className='ot-sts-dcol text-center'>
                                                                  <span className='value'>{currency_code}{Utilities.numberWithCommas(Number(item.qty) * Number(item.entry_fee))}</span>
                                                                  <span className='label'>{AppLabels.INVESTMENT}</span>
                                                            </div>
                                                            {
                                                                  QuestionData.status == 3 && item.t_status != 'cancel' ?
                                                                        <div className='ot-sts-dcol text-center'>
                                                                              <span className={`value ${(returnValue(item, true) > 0 && Number(item.q_status) > 0) ? 'earn' : returnValue(item, true) < 0 ? 'loss' : ''}`}>{currency_code}{returnValue(item, true)}</span>
                                                                              <span className='label'>{AppLabels.RETURN}</span>
                                                                        </div>
                                                                        :
                                                                        <>
                                                                              {(item.t_status == 'bp') &&
                                                                                    <div className='ot-sts-dcol text-center'>
                                                                                          <span style={{ color: 'rgb(7, 121, 76)' }} className={`value`}>{currency_code}{Utilities.numberWithCommas(item.book_profit * item.bp_qty)}</span>
                                                                                          <span className='label'>{AppLabels.EXIT_VALUE}</span>
                                                                                    </div>}
                                                                              {(item.t_status == 'unmatched' || item.t_status == 'cancel') &&
                                                                                    <div className='ot-sts-dcol text-center'>
                                                                                          <span className={`value`}>{currency_code}{item.entry_fee}</span>
                                                                                          <span className='label'>{AppLabels.BUY_PRICE}</span>
                                                                                    </div>}
                                                                              {item.t_status == 'matched' &&
                                                                                    <div className='ot-sts-dcol text-center'>
                                                                                          <span className={`value ${(returnValue(item, true) > 0 && Number(item.q_status) > 0) ? 'earn' : returnValue(item, true) < 0 ? 'loss' : ''}`}>{currency_code}{Utilities.numberWithCommas(returnValue(item, true))}</span>
                                                                                          <span className='label'>{item.q_status == 0 ? AppLabels.CURRENT_Value : AppLabels.RETURN}</span>
                                                                                    </div>}

                                                                              {(item.t_status == 'sell' || item.t_status == 'sold') &&
                                                                                    <div className='ot-sts-dcol text-center'>
                                                                                          <span className={`value`}>{currency_code}{item.sell_price || '-'}</span>
                                                                                          <span className='label'>{item.t_status == 'sold' ? AppLabels.EXIT_PRICE : AppLabels.SELL_PRICE}</span>
                                                                                    </div>}
                                                                        </>
                                                            }
                                                            <div className='ot-sts-dcol text-center'>
                                                                  {
                                                                        !(isValidNumberString(item.book_profit) || isValidNumberString(item.stop_loss) || isValidNumberString(item.auto_cancel)) ?
                                                                              <span className={`value`}>{'--'}</span>
                                                                              :
                                                                              <span class="style_event__card__advanced__options__XOEAM">
                                                                                    {
                                                                                          isValidNumberString(item.book_profit) &&
                                                                                          <img class="style_event__card__advanced__option__7xH6W" src={Images.BOOK_PROFIT} alt="BP" />
                                                                                    }
                                                                                    {
                                                                                          isValidNumberString(item.stop_loss) &&
                                                                                          <img class="style_event__card__advanced__option__7xH6W" src={Images.STOP_LOSS} alt="SL" />
                                                                                    }
                                                                                    {
                                                                                          isValidNumberString(item.auto_cancel) &&
                                                                                          <img class="style_event__card__advanced__option__7xH6W" src={Images.AUTO_CANCEL} alt="AC" />
                                                                                    }
                                                                              </span>
                                                                  }
                                                                  <span className='label'>{AppLabels.Advanced_Options}</span>
                                                            </div>
                                                            <div className='ot-sts-dcol cl-col text-center'>
                                                                  {
                                                                        (item.t_status == "matched" || item.t_status == "bp" || item.t_status == 'sell') && item.q_status == 0 &&
                                                                        <button onClick={() => {
                                                                              if (!contestItem || contestItem.focusIdx != key) {
                                                                                    setContestItem({ ...item, focusIdx: key })
                                                                                    setSellingOrderModal(true)
                                                                              }
                                                                        }} style={{ pointerEvents: false ? "none" : "auto" }} className={`btn cancel-view ${(item.t_status == "matched" && is_api_calling) ? ' disabled' : ''}`}>
                                                                              {(item.t_status == "bp" || item.t_status == 'sell') ? AppLabels.EXITING : AppLabels.EXIT} <i className='icon-exit-disabled' />
                                                                        </button>
                                                                  }
                                                                  {
                                                                        item.t_status == "unmatched" && (item.t_status != "cancel") &&
                                                                        <div className='unmatched-box btn-unmatched-big'>
                                                                              <span className='count-text'>{item.qty}</span>
                                                                              <span className='unmatch-text'>{AppLabels.UN_MATCHED}</span>
                                                                              <div className='seprator' />
                                                                              <i className='icon-ot-cancel' onClick={() => {
                                                                                    setContestItem({ ...item, focusIdx: key })
                                                                                    setCancelOrderModal(true)
                                                                              }} />
                                                                        </div>
                                                                  }
                                                                  {completedStatus == 'isCompleted' && false &&
                                                                        <button
                                                                              className="btn cancel-view bt-view-detail"
                                                                              onClick={handleButtonClick}
                                                                        >{AppLabels["View details"]}<i className="icon-nextArrow" />
                                                                              {/* {isDivVisible ? "Hide details" : "View details"} <i className="icon-nextArrow" /> */}
                                                                        </button>
                                                                  }
                                                                  {/* {item.t_status == 'sell' &&
                                                                        <button
                                                                              className="btn cancel-view bt-view-detail"
                                                                              onClick={()=> cancelSellApiCall(item)}> 
                                                                              {AppLabels.SELL_CANCEL}
                                                                        </button>
                                                                  } */}


                                                                  <button className="text-gray-400" onClick={(e) => { if (!paneState || paneState.focusIdx != key) { openPane(item, e, key) } }}>
                                                                        <MoreVertical size={16} />
                                                                  </button>
                                                            </div>
                                                            {
                                                                  (paneState && paneState.focusIdx == key && isResponsiveModule(1)) &&
                                                                  <div ref={paneRef} className='style_portfolio__card__info__bottomsheet__BqMqm'>
                                                                        <HistoryModal returnValue={returnValue} QuestionData={QuestionData} openPane={openPane} paneState={paneState} updateTrade={props.updateTrade} />
                                                                  </div>
                                                            }
                                                            {
                                                                  (sellingOrderModal && contestItem && contestItem.focusIdx == key && (item.t_status == "matched" || item.t_status == "bp" || item.t_status == "sell") && isResponsiveModule(1)) &&
                                                                  <div ref={exitRef} class="style_event__card__action__sheet__2IQYz">
                                                                        <ExitPriceModal contestItem={contestItem} QuestionData={QuestionData} updateTrade={props.updateTrade} handleCancelOrderhide={handleCancelOrderhide} />
                                                                  </div>
                                                            }
                                                            {
                                                                  (cancelOrderModal && contestItem && contestItem.focusIdx == key && (item.t_status == "unmatched") && isResponsiveModule(1)) &&
                                                                  <div ref={cancelRef} class="style_event__card__action__sheet__2IQYz">
                                                                        <CancelQtyModel contestItem={contestItem} QuestionData={QuestionData} updateTrade={props.updateTrade} handleCancelQTYhide={handleCancelQTYhide} />
                                                                  </div>
                                                            }
                                                      </div>
                                                )
                                          })
                                    }
                              </>
                              :
                              <>



                                    {
                                          _Map(mainTradeList, (item, key) => {
                                                return (
                                                      <div onClick={(e) => openPane(item, e)} className='trading-main-bought-view' key={key}>
                                                            <div className='trading-bought-view' >
                                                                  <div className='tb-top-row'>

                                                                        {/* <div className={`bought-view ${activeTab} ${item.t_status == "sold" ? 'pending' : ''}`}>{AppLabels.BOUGHT} @ {currency_code}{item.entry_fee}</div> */}
                                                                        <div className={`yesno-text ${item.answer == '2' ? 'no' : ''}`}>{item.answer == '2' ? getOptions2(QuestionData, 'key') : getOptions1(QuestionData, 'key')}</div>
                                                                        {
                                                                              item.t_status == "unmatched" && (item.t_status != "cancel") &&
                                                                              <div className='unmatched-box'>
                                                                                    <span className='count-text'>{item.qty}</span>
                                                                                    <span className='unmatch-text'>{AppLabels.UN_MATCHED}</span>
                                                                                    <div className='seprator' />
                                                                                    <i className='icon-ot-cancel' onClick={(e) => {
                                                                                          e.stopPropagation()
                                                                                          setContestItem(item);
                                                                                          setCancelAllOrder(false);
                                                                                          setCancelOrderModal(true)
                                                                                    }} />
                                                                              </div>
                                                                        }
                                                                        {
                                                                              (item.t_status == "matched" || item.t_status == "bp" || item.t_status == 'sell') && item.q_status == 0 &&
                                                                              <div onClick={(e) => {
                                                                                    e.stopPropagation()
                                                                                    setContestItem(item)
                                                                                    setSellingOrderModal(true)
                                                                              }} style={{ pointerEvents: false ? "none" : "auto" }} className={`cancel-view ${(item.t_status == "matched" && is_api_calling) ? ' disabled' : ''}`}>
                                                                                    <span className='txt-cancel-view'>{(item.t_status == "bp" || item.t_status == 'sell') ? AppLabels.EXITING : AppLabels.EXIT}</span>
                                                                              </div>
                                                                        }
                                                                        {/* {
                                                                              item.t_status == "sell"&&
                                                                              <div onClick={() => {
                                                                                    cancelSellApiCall(item)
                                                                              }} style={{ pointerEvents: false ? "none" : "auto" }} className={`cancel-view ${(item.t_status == "matched" && is_api_calling) ? ' disabled' : ''}`}>
                                                                                    <span className='txt-cancel-view'>{AppLabels.SELL_CANCEL}</span>
                                                                              </div>
                                                                        } */}
                                                                  </div>
                                                                  <div className='bottom-view'>

                                                                        <div className='col-view'>
                                                                              <span className='label'>{AppLabels.INVESTMENT}</span>
                                                                              <span className='value'>{currency_code}{Utilities.numberWithCommas(Number(item.qty) * Number(item.entry_fee))}</span>
                                                                        </div>
                                                                        {
                                                                              QuestionData.status == 3 && item.t_status != 'cancel' ?
                                                                                    <div className='col-view flex-endd'>
                                                                                          <span className='label'>{AppLabels.RETURN}</span>
                                                                                          <span className={`value ${(returnValue(item, true) > 0 && Number(item.q_status) > 0) ? 'earn' : returnValue(item, true) < 0 ? 'loss' : ''}`}>{currency_code}{Utilities.numberWithCommas(returnValue(item, true))}</span>
                                                                                    </div>
                                                                                    :
                                                                                    <>
                                                                                          {(item.t_status == 'bp') &&
                                                                                                <div className='col-view flex-endd'>
                                                                                                      <span className='label'>{AppLabels.EXIT_VALUE}</span>
                                                                                                      <span style={{ color: 'rgb(7, 121, 76)' }} className={`value`}>{currency_code}{Utilities.numberWithCommas(item.book_profit * item.bp_qty)}</span>
                                                                                                </div>}
                                                                                          {(item.t_status == 'unmatched' || item.t_status == 'cancel') &&
                                                                                                <div className='col-view flex-endd'>
                                                                                                      <span className='label'>{AppLabels.BUY_PRICE}</span>
                                                                                                      <span className={`value`}>{currency_code}{item.entry_fee}</span>
                                                                                                </div>}
                                                                                          {item.t_status == 'matched' &&
                                                                                                <div className='col-view flex-endd'>
                                                                                                      <span className='label'>{item.q_status == 0 ? AppLabels.CURRENT_Value : AppLabels.RETURN}</span>
                                                                                                      <span className={`value ${returnValue(item, true) > 0 ? 'earn' : returnValue(item, true) < 0 ? 'loss' : ''}`}>{currency_code}{Utilities.numberWithCommas(returnValue(item, true))}</span>
                                                                                                </div>}
                                                                                          {item.t_status == 'sell' || item.t_status == 'sold' &&
                                                                                                <div className='col-view flex-endd'>
                                                                                                      <span className='label'>{item.t_status == 'sold' ? AppLabels.EXIT_PRICE : AppLabels.SELL_PRICE}</span>
                                                                                                      <span className={`value`}>{item.sell_price || '-'}</span>
                                                                                                </div>}
                                                                                    </>
                                                                        }

                                                                        <div className='col-view flex-endd'>
                                                                              <span className='label'>{AppLabels.Advanced_Options}</span>
                                                                              {
                                                                                    !(isValidNumberString(item.book_profit) || isValidNumberString(item.stop_loss) || isValidNumberString(item.auto_cancel)) ?
                                                                                          <span className={`value`}>{'--'}</span>
                                                                                          :
                                                                                          <span class="style_event__card__advanced__options__XOEAM">
                                                                                                {
                                                                                                      isValidNumberString(item.book_profit) &&
                                                                                                      <img class="style_event__card__advanced__option__7xH6W" src={Images.BOOK_PROFIT} alt="BP" />
                                                                                                }
                                                                                                {
                                                                                                      isValidNumberString(item.stop_loss) &&
                                                                                                      <img class="style_event__card__advanced__option__7xH6W" src={Images.STOP_LOSS} alt="SL" />
                                                                                                }
                                                                                                {
                                                                                                      isValidNumberString(item.auto_cancel) &&
                                                                                                      <img class="style_event__card__advanced__option__7xH6W" src={Images.AUTO_CANCEL} alt="AC" />
                                                                                                }
                                                                                          </span>
                                                                              }
                                                                        </div>
                                                                  </div>

                                                            </div>

                                                      </div>
                                                )
                                          })
                                    }
                              </>
                        }
                        {_isEmpty(mainTradeList) &&
                              <div className='empty-container-props op-trade question-detail'>
                                    <img src={Images.EMPTY_ICON_OPTRADE} alt='' />
                                    <span className='title'>{AppLabels.NOTHING_TO_SEE_HERE_YET}</span>
                                    {<span className='sub-title'>{TABS.find(item => item.id == activeMatchUnMatchedTab) ? TABS.find(item => item.id == activeMatchUnMatchedTab).emptyText : ""}</span>}
                              </div>
                        }
                  </div>
                  {
                        (paneState && !isResponsiveModule(1)) &&
                        <div style={{ position: 'fixed', width: '100vw', height: '100vh', backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 9, bottom: '0px',left:'0px' }}>
                              <div
                                    className="ot-lobby-pane"
                                    isOpen={paneState}
                                    title=""
                                    onRequestClose={(e) => { openPane(undefined, e) }}>
                                    <div className="pane-close" onClick={(e) => { openPane(undefined, e) }}></div>
                                    <div className="ot-lobby-pane-cnt" ref={paneRef}>
                                          <HistoryModal returnValue={returnValue} QuestionData={QuestionData} openPane={openPane} paneState={paneState} updateTrade={props.updateTrade} />
                                    </div>
                              </div>
                        </div>
                  }
                  {
                        (sellingOrderModal && contestItem && !isResponsiveModule(1)) &&
                        <div style={{ position: 'fixed', width: '100vw', height: '100vh', backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 9, bottom: '0px',left:'0px' }}>
                              <div
                                    className="ot-lobby-pane"
                                    isOpen={sellingOrderModal}
                                    title=""
                                    onRequestClose={(e) => { handleCancelOrderhide() }}>
                                    <div className="pane-close" onClick={(e) => { handleCancelOrderhide() }}></div>
                                    <div className="ot-lobby-pane-cnt" ref={exitRef}>
                                          <div ref={exitRef} class="style_event__card__action__sheet__2IQYz is_responsive">
                                                <ExitPriceModal contestItem={contestItem} QuestionData={QuestionData} updateTrade={props.updateTrade} handleCancelOrderhide={handleCancelOrderhide} />
                                          </div>
                                    </div>
                              </div>
                        </div>
                  }
                  {
                        (cancelOrderModal && contestItem && !isResponsiveModule(1)) &&
                        <div style={{ position: 'fixed', width: '100vw', height: '100vh', backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 9, bottom: '0px',left:'0px' }}>
                              <div
                                    className="ot-lobby-pane"
                                    isOpen={cancelOrderModal}
                                    title=""
                                    onRequestClose={(e) => { handleCancelQTYhide() }}>
                                    <div className="pane-close" onClick={(e) => { handleCancelQTYhide() }}></div>
                                    <div className="ot-lobby-pane-cnt" ref={cancelRef}>
                                          <div ref={cancelRef} class="style_event__card__action__sheet__2IQYz is_responsive">
                                                <CancelQtyModel contestItem={contestItem} QuestionData={QuestionData} updateTrade={props.updateTrade} handleCancelQTYhide={handleCancelQTYhide} />
                                          </div>
                                    </div>
                              </div>
                        </div>
                  }
                  {
                        (isCancelAllOrder && !isResponsiveModule(1)) &&
                        <div style={{ position: 'fixed', width: '100vw', height: '100vh', backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 9, bottom: '0px',left:'0px' }}>
                              <div
                                    className="ot-lobby-pane"
                                    isOpen={isCancelAllOrder}
                                    title=""
                                    onRequestClose={(e) => { setCancelAllOrder(!isCancelAllOrder) }}>
                                    <div className="pane-close" onClick={(e) => { setCancelAllOrder(!isCancelAllOrder) }}></div>
                                    <div className="ot-lobby-pane-cnt" ref={cancelAllRef}>
                                          <div ref={cancelAllRef} class="style_event__card__action__sheet___yMCC is_responsive">
                                                <CancelExitOrder
                                                      sortDetailsList={trade_list}
                                                      IsShow={isCancelAllOrder}
                                                      BtnClose={() => { setCancelAllOrder(!isCancelAllOrder) }}
                                                      QuestionData={QuestionData}
                                                      updateTrade={props.updateTrade}
                                                      isResponsive={isResponsiveModule()}
                                                />
                                          </div>
                                    </div>
                              </div>
                        </div>
                  }

                  {contestDeatailModal && (
                        <ContestDetailsModal
                              isDetailed={true}
                              setTradeStatus={setTradeStatus}
                              setTradeSuccess={setTradeSuccess}
                              setTradeItem={setTradeItem}
                              initialize_questionList={initialize_questionList}
                              navigateWallet={navigateWallet} status={status}
                              IsShow={contestDeatailModal}
                              contestDetail={contestDetail} BtnClose={BtnClose}
                              navigationBack={navigationBack}
                              isResponsive={isResponsiveModule()} />
                  )}

            </div>)
      }, [activeTab, paneState, activeMatchUnMatchedTab, mainTradeList, sellingOrderModal, cancelOrderModal, trade_list, contestItem, QuestionData, tradeStatus, selectedFixtureList, contestDeatailModal, completedStatus, isCancelAllOrder])

      return matchUnMatchedComponent;

}
export default MatchUnMatchedComponent;
