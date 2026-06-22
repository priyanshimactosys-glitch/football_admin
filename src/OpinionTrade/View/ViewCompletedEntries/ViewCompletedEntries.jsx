import React, { useState, useEffect, useRef } from "react";
import * as WSC from "WSHelper/WSConstants";
import WSManager from "WSHelper/WSManager";
import { useHistory, useParams } from "react-router-dom";
import { Images } from "OpinionTrade/Lib";
import CustomHeader from "components/CustomHeader";
import { DARK_THEME_ENABLE } from "helper/Constants";
import { EmptyScreen } from "OpinionTrade/Components";
import InfiniteScroll from "react-infinite-scroll-component";
import { isResponsiveModule, Utilities } from "Utilities/Utilities";
import { AppLabels } from "helper/AppLabels";
import ls from "local-storage";
import LazyImage from "LazyImage";
import { GET_USER_QUESTION_TRADE } from "WSHelper/WSCallings";
import CancelExitOrder from "Modals/CancelExitOrder";
import Dropdown from 'react-dropdown';
import 'react-dropdown/style.css';

const API = {
  GET_COMPLETED_LIST: WSC.oTradeURL + "trade/lobby/get_completed_list",
  GET_CLOSED_TRADE: WSC.oTradeURL + "trade/lobby/get_closed_trade",
  GET_LIVE_TRADE: WSC.oTradeURL + "trade/lobby/get_live_trade",
};
const ViewCompletedEntries = (props) => {
  let history = useHistory();
  const [completedList, setCompletedList] = useState([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [isLoading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const [page, setPageNo] = useState(1);
  const [activeTab, setActiveTab] = useState(ls.get("activeTab") || 0);
  const [isArchiveStage, setArchiveStage] = useState(ls.get("is_archive") || 0);
  const [isVisble, setVisible] = useState((ls.get("is_archive") || 0) == 1);
  const [questionData, setQuestionData] = useState();
  const [RawQuestionTrade, setRawQuestionTrade] = useState([])
  const [infoData, setInfoData] = useState({
    today_real_invest: 0,
    today_real_winning: 0,
    total_real_invest: 0,
    total_real_winning: 0,
    today_coin_invest: 0,
    today_coin_winning: 0,
    total_coin_invest: 0,
    total_coin_winning: 0,
    currency_coin: 0,
    currency_real: 0,
  });
  const { sports_id } = useParams();
  const [cancelOrderModal, setCancelOrderModal] = useState(false);
  const [headerOption, setHeaderOption] = useState({
    menu: false,
    back: false,
    notification: true,
    filter: false,
    MLogo: false,
    checkTitle: AppLabels.MY_PORTFOLIO,
    title: AppLabels.MY_PORTFOLIO,
    isPrimary: DARK_THEME_ENABLE ? false : true,
  });
  const cancelAllRef = useRef(null);
  useEffect(() => {
    function handleClickOutside(event) {
      if (cancelAllRef.current && !cancelAllRef.current.contains(event.target)) {
        setCancelOrderModal(false)
      }
    }
    if (cancelOrderModal) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [cancelOrderModal]);
  const navigateDetails = (tradeItem, status) => {
    if (WSManager.loggedIn()) {
      history.push({
        pathname: `/question-details/${`${tradeItem.slug}`
          }/${tradeItem.event_id}`,
        state: { itemFixture: tradeItem, fixture: tradeItem, status },
      });
    } else {
      history.push({ pathname: `/signup` });
    }
  };
  const nFormatter = (num) => {
    if (num >= 1000000000) {
      return (num / 1000000000).toFixed(1).replace(/\.0$/, "") + "G";
    }
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1).replace(/\.0$/, "") + "K";
    }
    return num;
  };
  useEffect(() => {
    if (ls.get("activeTab")) {
        if (props.location.state && props.location.state.from == "notification") {
            setActiveTab(0);
        }else{
          setActiveTab(ls.get("activeTab") || 0);
        }
    }
  }, []);
  useEffect(() => {
  
    setLoading(true);
    setPageNo(1);
    if (activeTab == 1) {
      let params = { sports_id: sports_id, limit: "10", page: 1 };
      WSManager.Rest((isArchiveStage == 1 ? API.GET_CLOSED_TRADE : API.GET_COMPLETED_LIST), params).then(
        ({ response_code, data, ...res }) => {
          if (response_code == WSC.successCode) {
            setLoading(false);
            setHasMore(data.result.length < parseInt(data.total));
            setTotalRecords(data.total)
            setCompletedList(data.result);
            const report = data.report;
            const currencyCoin = report.find(item => item.currency == 2);
            const currencyReal = report.find(item => item.currency == 1);

            let info = {
              today_real_invest: 0,
              today_real_winning: 0,
              total_real_invest: currencyReal ? parseFloat(currencyReal.investment) : 0,
              total_real_winning: currencyReal ? parseFloat(currencyReal.winning) : 0,
              today_coin_invest: 0,
              today_coin_winning: 0,
              total_coin_invest: currencyCoin ? parseFloat(currencyCoin.investment) : 0,
              total_coin_winning: currencyCoin ? parseFloat(currencyCoin.winning) : 0,
              currency_coin: currencyCoin ? 1 : 0,
              currency_real: currencyReal ? 1 : 0,
            }; 
            setInfoData(info);

            if (data.result.length == 0 && isArchiveStage == 0 && !isVisble) {
              setArchiveStage(1)
            } else if (data.result.length > 0 && !isVisble) {
              setVisible(true)
            }
          }
        }
      );
    } else if (activeTab == 0) {
      let params = { sports_id: sports_id, limit: "10", page: 1 };
      WSManager.Rest(API.GET_LIVE_TRADE, params).then(
        ({ response_code, data, ...res }) => {
          if (response_code == WSC.successCode) {
            setLoading(false);
            setHasMore(data.result.length < parseInt(data.total));
            setTotalRecords(data.total)
            setCompletedList(data.result);
            const report = data.report;
            const currencyCoin = report.find(item => item.currency == 2);
            const currencyReal = report.find(item => item.currency == 1);
            let info = {
              today_real_invest: 0,
              today_real_winning: 0,
              total_real_invest: currencyReal ? parseFloat(currencyReal.investment) : 0,
              total_real_winning: currencyReal ? parseFloat(currencyReal.current) : 0,
              today_coin_invest: 0,
              today_coin_winning: 0,
              total_coin_invest: currencyCoin ? parseFloat(currencyCoin.investment) : 0,
              total_coin_winning: currencyCoin ? parseFloat(currencyCoin.current) : 0,
              currency_coin: currencyCoin ? 1 : 0,
              currency_real: currencyReal ? 1 : 0,
            };
            setInfoData(info);
          }
        }
      );
    }
  }, [activeTab, isArchiveStage]);
  useEffect(() => {
    if (page > 1) {
      let params = { sports_id: sports_id, limit: "10", page: page };
      if (activeTab == 1) {
        WSManager.Rest(isArchiveStage == 1 ? API.GET_CLOSED_TRADE : API.GET_COMPLETED_LIST, params).then(
          ({ response_code, data, ...res }) => {
            if (response_code == WSC.successCode) {
              setHasMore(
                [...completedList, ...data.result].length <
                parseInt(totalRecords)
              );
              setCompletedList([...completedList, ...data.result]);
            }
          }
        );
      } else {
        WSManager.Rest(API.GET_LIVE_TRADE, params).then(
          ({ response_code, data, ...res }) => {
            if (response_code == WSC.successCode) {
              setHasMore([...completedList, ...data.result].length < parseInt(totalRecords));
              setCompletedList([...completedList, ...data.result]);
            }
          }
        );
      }
    }
  }, [page]);
  const fetchMoreData = () => {
    if (completedList.length > 0) {
      setPageNo(parseInt(page) + 1);
    }
  };

  const refreshLiveTab = () => {
    let params = { sports_id: sports_id, limit: "10", page: 1 };
    WSManager.Rest(API.GET_LIVE_TRADE, params).then(
      ({ response_code, data, ...res }) => {
        if (response_code == WSC.successCode) {
          setLoading(false);
          setHasMore(data.result.length < parseInt(data.total));
          setCompletedList(data.result);
          setTotalRecords(data.total)
          const report = data.report;
          const currencyCoin = report.find(item => item.currency == 2);
          const currencyReal = report.find(item => item.currency == 1);
          let info = {
            today_real_invest: 0,
            today_real_winning: 0,
            total_real_invest: currencyReal ? parseFloat(currencyReal.investment) : 0,
            total_real_winning: currencyReal ? parseFloat(currencyReal.current) : 0,
            today_coin_invest: 0,
            today_coin_winning: 0,
            total_coin_invest: currencyCoin ? parseFloat(currencyCoin.investment) : 0,
            total_coin_winning: currencyCoin ? parseFloat(currencyCoin.current) : 0,
            currency_coin: currencyCoin ? 1 : 0,
            currency_real: currencyReal ? 1 : 0,
          };
          setInfoData(info);
        }
      }
    );
  };
  const convertDataToOutput = (array) => {
    let output = [
      {
        "name": "yes",
        "list": [
          { "name": "unmatched", "list": [] },
          { "name": "matched", "list": [] },
          { "name": "sold", "list": [] },
        ]
      },
      {
        "name": "no",
        "list": [
          { "name": "unmatched", "list": [] },
          { "name": "matched", "list": [] },
          { "name": "sold", "list": [] }
        ]
      }
    ];
    array.forEach(item => {
      let answerCategory = item.answer === "1" ? "yes" : "no";
      let tStatusCategory;
      if (item.t_status === "unmatched" || item.t_status === "cancel") {
        tStatusCategory = "unmatched";
      } else if (item.t_status === "matched" || item.t_status === "sell") {
        tStatusCategory = "matched";
      } else if (item.t_status === "sold") {
        tStatusCategory = "sold";
      } else {
        tStatusCategory = "";
      }
      if (tStatusCategory) {
        let answerList = output.find(o => o.name === answerCategory).list;
        let statusList = answerList.find(l => l.name === tStatusCategory).list;
        statusList.push(item);
      }
    });
    return output;
  }
  const getUserQuestionTrade = (item) => {
    const params = {
      "event_id": item.event_id
    }
    GET_USER_QUESTION_TRADE(params).then(({ response_code, data, ...res }) => {
      if (response_code == WSC.successCode) {
        let output = convertDataToOutput(data);
        setRawQuestionTrade(data)
      }
    })
  }
  const handleChange = (e) => {
    const value = (e && e.target) ? e.target.value : e;
    setArchiveStage(value);
    ls.set("is_archive", value)
  };
const scrollPositionRef = useRef(0);

useEffect(() => {
    if(!isResponsiveModule(1)){
      if (cancelOrderModal) {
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
}, [cancelOrderModal]);
  const { currency_code } = Utilities.getMasterData()
  return (
    <div
      className={`web-container web-container-fixed ot-entries-wrap ${isResponsiveModule(
        1
      )}`}
    >
      <CustomHeader {...props}  HeaderOption={headerOption} />
      <div className="right-container otmy-portfolio">
        {isResponsiveModule(1) ? (
          <>
            <div className="container-list ot-portfolio-list-desktop">
              <div className="view-question-completed">
                <div
                  onClick={() => {
                    ls.set("activeTab", 0);
                    setActiveTab(0);
                  }}
                  className={"item-completed-view "}
                >
                  <span className={activeTab == 0 ? "active-clr" : ""}>
                    {AppLabels.ACTIVE_TRADES}
                  </span>
                  {activeTab == 0 && <div className="brder-white" />}
                </div>
                <div
                  onClick={() => {
                    ls.set("activeTab", 1);
                    setActiveTab(1);
                  }}
                  className={"item-completed-view "}
                >
                  <span className={activeTab == 0 ? "" : "active-clr"}>
                    {AppLabels.CLOSE_TRADES}
                  </span>
                  {activeTab == 1 && <div className="brder-white" />}
                </div>
              </div>
              <div className="container-total-trades">
                <div className="ot-portfolio-trades">
                  <div className="ot-portfolio-upper">
                    <div className="ot-port-label">
                      {activeTab == 0
                        ? AppLabels.CURRENT_Value
                        : AppLabels.RETURNS}
                    </div>
                    <div className="invest-value-container winnigs">
                      {
                        infoData.currency_real == 1 &&
                        <>
                          {isLoading ? (
                            <span>--</span>
                          ) : (
                            <span>{currency_code}{nFormatter(infoData.total_real_winning)}</span>
                          )}
                        </>
                      }
                      {
                        (infoData.currency_coin == 1 && infoData.currency_real == 1) &&
                        <span style={{ marginLeft: '10px', marginRight: '10px' }}>|</span>
                      }
                      {
                        infoData.currency_coin == 1 &&
                        <>
                          {isLoading ? (
                            <span>--</span>
                          ) : (
                            <span><img style={{ width: '34px', height: '34px', marginRight: '-5px' }} alt="" src={Images.IC_COIN} /> {nFormatter(infoData.total_coin_winning)}</span>
                          )}
                        </>
                      }
                    </div>
                  </div>
                  <div className="ot-portfolio-lower">
                    <div className="view-you-investment">
                      <div className="invest-value-container-view">
                        <div
                          className={
                            "invest-value-container " +
                            (infoData.currency_real == 0 ? "hide" : "")
                          }
                        >
                          {
                            infoData.currency_real == 1 &&
                            <>
                              {isLoading ? (
                                <span>--</span>
                              ) : (
                                <span>
                                  {currency_code}{nFormatter(infoData.total_real_invest)}
                                </span>
                              )}
                            </>
                          }
                          {
                            (infoData.currency_coin == 1 && infoData.currency_real == 1) &&
                            <span style={{ marginLeft: '10px', marginRight: '10px' }}>|</span>
                          }
                          {
                            infoData.currency_coin == 1 &&
                            <>
                              {isLoading ? (
                                <span>--</span>
                              ) : (
                                <span>
                                  <img style={{ width: '24px', height: '24px', marginBottom: '3px' }} alt="" src={Images.IC_COIN} /> {nFormatter(infoData.total_coin_invest)}
                                </span>
                              )}
                            </>
                          }
                        </div>
                      </div>
                      <div className="text-investment">{AppLabels.INVESTMENT}</div>
                    </div>
                  </div>
                  {
                    (isResponsiveModule(1) && activeTab == 1 && isVisble) &&
                        <div className={`ot-archive-show-by`}>
                          <Dropdown
                            options={[{label:AppLabels["Last 30 days"],value:0},{label:AppLabels["Historical Data"],value:1}]}
                            onChange={handleChange}
                            value={isArchiveStage == 0?AppLabels["Last 30 days"]:AppLabels["Historical Data"]}
                          />
                        </div>
                    
                  }
                </div>
              </div>
              <>
                <div className="ot-portfolio-label-row">
                  <div className="ot-portfolio-lf">
                    {activeTab == 0
                      ? AppLabels.ACTIVE_TRADES
                      : AppLabels.CLOSE_TRADES}
                  </div>
                  <div className="ot-portfolio-rt">
                    <span className="ot-cl-cmn ot-in-lbl">
                      {AppLabels.INVESTMENT}
                    </span>
                    <span className="ot-cl-cmn ot-ret-lbl">
                      {activeTab == 0 ? AppLabels.Gains : AppLabels.RETURNS}
                    </span>
                    <span className="ot-cl-cmn ot-act-lbl">
                      {AppLabels.ACTION}
                    </span>
                  </div>
                </div>
                {completedList.length > 0 && !isLoading ? (
                  <div className="item-completed-container">
                    <InfiniteScroll
                      style={{ overflowX: 'hidden', minHeight: "100vh" }}
                      dataLength={completedList.length}
                      next={fetchMoreData}
                      hasMore={hasMore}
                      scrollableTarget="scrollableDiv"
                    >
                      {completedList.map((item, idx) => {
                        let imagee = Utilities.OT_IMG_URL(
                          item.image_name, 'trade/event/');
                        return (
                          <div
                            key={idx}
                            className={
                              "item-container ot-portfolio-repeat " +
                              (activeTab == 1 ? "click-cursor" : "")
                            }
                          >
                            <div className="ot-port-item-lf">
                              {!isLoading && (
                                <div className="item-txt-question-new-container">
                                  <LazyImage
                                    src={item.image_name ? imagee : Images.default_opinion}
                                  />
                                  <div
                                    onClick={() => navigateDetails(item)}
                                    className="item-txt-question"
                                  >
                                    {item.title}
                                  </div>
                                </div>
                              )}
                              {activeTab == 3 && !isLoading && (
                                <div className="item-txt-question-new-container">
                                  <LazyImage
                                    src={
                                      item.image_name && item.image_name != ""
                                        ? imagee
                                        : Images.default_opinion
                                    }
                                  />
                                  <div
                                    onClick={() =>
                                      navigateDetails(item, "isCompleted")
                                    }
                                    className="item-txt-question"
                                  >
                                    {item.title}
                                  </div>
                                </div>
                              )}
                            </div>
                            <div className={"investment-container ot-port-item-rt "}>
                              {
                                <>
                                  {item.currency == 1 ? (
                                    <div className="text-investment ot-cl-cmn ot-in-lbl">
                                      <span className="investment-clr">
                                        {Utilities.getMasterData().currency_code}{Utilities.numberWithCommas(item.investment)}
                                      </span>
                                    </div>
                                  ) : (
                                    <div className="text-investment ot-cl-cmn ot-in-lbl">
                                      <LazyImage
                                        className="img-coin"
                                        alt=""
                                        src={Images.IC_COIN}
                                      />{" "}
                                      <span className="investment-clr">
                                        {Utilities.numberWithCommas(item.investment)}
                                      </span>
                                    </div>
                                  )}
                                </>
                              }
                              {activeTab == 0 && !isLoading && (
                                <>
                                  {
                                    <>
                                      {item.currency == 1 ? (
                                        <div className="text-investment ot-cl-cmn ot-ret-lbl">
                                          <span
                                            className={`${parseInt(item.current - item.investment) > 0
                                              ? "active-clr"
                                              : parseInt(item.current - item.investment) < 0
                                                ? "active-red-clr"
                                                : "normal-clr"
                                              }`}
                                          >
                                            {
                                              Utilities.getMasterData()
                                                .currency_code
                                            }
                                            {
                                              item.investment > 0 ?
                                                <>
                                                  {Utilities.numberWithCommas((item.current - item.investment).toFixed(1))} {` (${(item.current - item.investment) == 0?0:(((item.current - item.investment) / item.investment) * 100).toFixed(1)}%)`}
                                                </>
                                              :
                                              `0.0 (0%)`
                                            }
                                          </span>
                                        </div>
                                      ) : (
                                        <div className="text-investment active-clr ot-cl-cmn ot-ret-lbl">
                                          <LazyImage
                                            className="img-coin"
                                            alt=""
                                            src={Images.IC_COIN}
                                          />
                                          {Utilities.numberWithCommas(item.current)}
                                        </div>
                                      )}
                                      <div
                                        onClick={() => {
                                          setQuestionData(item);
                                          getUserQuestionTrade(item)
                                          // setSelectedTradeData({
                                          //   ...tradeData[item.event_id],
                                          //   no_unmatch_amount:
                                          //     item.no_unmatch_amount,
                                          //   no_unmatch_trade:
                                          //     item.no_unmatch_trade,
                                          //   yes_unmatch_trade:
                                          //     item.yes_unmatch_trade,
                                          //   yes_unmatch_amount:
                                          //     item.yes_unmatch_amount,
                                          // });
                                          setCancelOrderModal(true);
                                        }}
                                        className={`ot-exit ot-cl-cmn ot-act-lbl btn-ext ${parseInt(item.unmatched) > 0
                                          ? "ot-exit-disable"
                                          : ""
                                          }`}
                                      >
                                        <span className="exit-txt">
                                          {" "}
                                          {parseInt(item.unmatched) >
                                            0 ? (
                                            <>{AppLabels.CANCEL}</>
                                          ) : (
                                            <>{AppLabels.EXIT}</>
                                          )}{" "}
                                          {parseInt(item.unmatched) >
                                            0 ? (
                                            <i className="icon-ot-cancel" />
                                          ) : (
                                            <i className="icon-exit-disabled" />
                                          )}{" "}
                                        </span>
                                      </div>
                                    </>
                                  }
                                </>
                              )}
                              {activeTab == 1 && !isLoading && (
                                <>
                                  {item.currency == 1 ? (
                                    <div className="text-investment ot-cl-cmn ot-ret-lbl">
                                      <span
                                        className={`${parseInt(item.winning) > 0
                                          ? "active-clr"
                                          : parseInt(item.winning) < 0
                                            ? "active-red-clr"
                                            : "normal-clr"
                                          }`}
                                      >
                                        {
                                          Utilities.getMasterData()
                                            .currency_code
                                        }
                                        {Utilities.numberWithCommas(item.winning)}
                                      </span>
                                    </div>
                                  ) : (
                                    <div className="text-investment ot-cl-cmn ot-ret-lbl">
                                      {" "}
                                      <span
                                        className={`${parseInt(item.winning) > 0
                                          ? "active-clr"
                                          : parseInt(item.winning) < 0
                                            ? "active-red-clr"
                                            : "normal-clr"
                                          }`}
                                      >
                                        <LazyImage
                                          className="img-coin"
                                          alt=""
                                          src={Images.IC_COIN}
                                        />
                                        {Utilities.numberWithCommas(item.winning)}
                                      </span>
                                    </div>
                                  )}
                                  <div className="ot-view ot-cl-cmn ot-act-lbl">
                                    <span
                                      onClick={() =>
                                        navigateDetails(item, "isCompleted")
                                      }
                                      className="ot-view-btn"
                                    >
                                      {AppLabels.VIEW}{" "}
                                      <i className="icon-nextArrow" />
                                    </span>
                                  </div>
                                </>
                              )}
                            </div>
                            {
                              (cancelOrderModal && isResponsiveModule(1) && questionData.event_id == item.event_id) &&
                              <div ref={cancelAllRef} class="style_event__card__action__sheet___yMCC">
                                <CancelExitOrder
                                  sortDetailsList={RawQuestionTrade}
                                  IsShow={cancelOrderModal}
                                  BtnClose={() => { setCancelOrderModal(!cancelOrderModal) }}
                                  QuestionData={questionData}
                                  updateTrade={(event_id) => { refreshLiveTab() }}
                                  isResponsive={isResponsiveModule()}
                                />
                              </div>
                            }
                          </div>
                        );
                      })}
                    </InfiniteScroll>
                  </div>
                ) : (
                  !isLoading && (
                    <EmptyScreen title={AppLabels["There is no record available"]} desc={activeTab == 1?"Your close trades will appear here" : "Your close trades will appear here"} />
                  )
                )}
              </>
            </div>
          </>
        ) : (
          <>
            <div className="container-list">
              <div className="view-question-completed">
                <div
                  onClick={() => {
                    ls.set("activeTab", 0);
                    setActiveTab(0);
                  }}
                  className={"item-completed-view "}
                >
                  <span className={activeTab == 0 ? "active-clr" : ""}>
                    {AppLabels.ACTIVE}
                  </span>
                  {activeTab == 0 && <div className="brder-white" />}
                </div>
                <div
                  onClick={() => {
                    ls.set("activeTab", 1);
                    setActiveTab(1);
                  }}
                  className={"item-completed-view "}
                >
                  <span className={activeTab == 0 ? "" : "active-clr"}>
                    {AppLabels.CLOSED}
                  </span>
                  {activeTab == 1 && <div className="brder-white" />}
                </div>
              </div>
              {
                (!isResponsiveModule(1) && activeTab == 1 && isVisble) &&
                <div className={`ot-archive-show-by full-width`}>
                    <Dropdown
                      options={[{label:AppLabels["Last 30 days"],value:0},{label:AppLabels["Historical Data"],value:1}]}
                      onChange={handleChange}
                      value={isArchiveStage != 1?AppLabels["Last 30 days"]:AppLabels["Historical Data"]}
                    />
                </div>
              }
              <div className="container-total-trades">
                <div className="view-total-trades view-completed-entries">
                  <div className="text-view-total-trades">
                    <i className="icon-trases-ic" />{" "}
                    <span>{AppLabels.PORTFOLIO}</span>
                  </div>
                  <div className="view-investment-container">
                    <div className="view-investment">
                      <div className="view-you-investment">
                        <div className="invest-value-container-view">
                          <div
                            className={
                              "invest-value-container " +
                              (infoData.currency_real == 0 ? "hide" : "")
                            }
                          >
                            {isLoading ? (
                              <span>--</span>
                            ) : (
                              <span>
                                {currency_code}{nFormatter(infoData.total_real_invest)}
                              </span>
                            )}
                          </div>
                          {infoData.currency_real == 1 &&
                            infoData.currency_coin == 1 && (
                              <div className="verticle-line" />
                            )}
                          <div
                            className={
                              "invest-value-container " +
                              (infoData.currency_coin == 0 ? "hide" : "")
                            }
                          >
                            <LazyImage
                              className="img-rupee"
                              alt=""
                              src={Images.cash_img}
                            />
                            {isLoading ? (
                              <span>--</span>
                            ) : (
                              <span>
                                {nFormatter(infoData.total_coin_invest)}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-investment">{AppLabels.INVESTMENT}</div>
                      </div>
                      <div className="line-verticle" />
                      <div className="view-you-investment">
                        <div className="invest-value-container-view">
                          <div
                            className={
                              "invest-value-container winnigs " +
                              (infoData.currency_real == 0 ? "hide" : "")
                            }
                          >
                            {isLoading ? (
                              <span>--</span>
                            ) : (
                              <span>
                                {currency_code}{nFormatter(infoData.total_real_winning)}
                              </span>
                            )}
                          </div>
                          {infoData.currency_real == 1 &&
                            infoData.currency_coin == 1 && (
                              <div className="verticle-line" />
                            )}
                          <div
                            className={
                              "invest-value-container winnigs " +
                              (infoData.currency_coin == 0 ? "hide" : "")
                            }
                          >
                            {isLoading ? (
                              <span>--</span>
                            ) : (
                              <span>
                                {nFormatter(infoData.total_coin_winning)}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-investment ">
                          {activeTab == 0
                            ? AppLabels.CURRENT_Value
                            : AppLabels.RETURNS}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div></div>
                  {activeTab == 1 && (
                    <div className="total-winning-container">
                      <div className="view-today">
                        <span>{AppLabels.Today}</span>
                      </div>

                      {infoData.currency_real == 1 &&
                        infoData.currency_coin == 1 ? (
                        <span>
                          {`Investment: ${currency_code}${infoData.today_real_invest} | `}{" "}
                          <LazyImage
                            className="img-coin"
                            alt=""
                            src={Images.IC_COIN}
                          />
                          {infoData.today_coin_invest} <br />
                          {`Winnings: ${currency_code}${infoData.today_real_winning || 0} | `}
                          <LazyImage
                            className="img-coin"
                            alt=""
                            src={Images.IC_COIN}
                          />
                          {infoData.total_coin_winning || 0}
                        </span>
                      ) : infoData.currency_real == 1 ? (
                        <span>
                          {`${AppLabels.INVESTMENT}: ${currency_code}${infoData.today_real_invest} | `}{" "}
                          {`${AppLabels.WINNINGS}: ${currency_code}${infoData.today_real_winning || 0} `}
                        </span>
                      ) : (
                        <span>
                          {`${AppLabels.INVESTMENT}: `}{" "}
                          {
                            infoData.currency_coin ?
                              <>
                                <LazyImage
                                  className="img-coin"
                                  alt=""
                                  src={Images.IC_COIN}
                                />
                                {infoData.today_coin_invest + " | "}
                              </>
                              :
                              '-- | '
                          }
                          {`${AppLabels.WINNINGS}: `}
                          {
                            infoData.currency_coin ?
                              <>
                                <LazyImage
                                  className="img-coin"
                                  alt=""
                                  src={Images.IC_COIN}
                                />
                                {infoData.total_coin_winning || 0}
                              </>
                              :
                              '--'
                          }
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
              <>
                <div class="ot-text-active-trd">
                  <span>
                    {activeTab == 0
                      ? AppLabels.ACTIVE_TRADES
                      : AppLabels.CLOSE_TRADES}
                  </span>
                </div>
                {completedList.length > 0 && !isLoading ? (
                  <div className="item-completed-container">
                    <InfiniteScroll
                      style={{ overflowX: 'hidden'}}
                      dataLength={completedList.length}
                      next={fetchMoreData}
                      hasMore={hasMore}
                      scrollableTarget="scrollableDiv"
                    >
                      {completedList.map((item, idx) => {
                        let imagee = Utilities.OT_IMG_URL(item.image_name,"trade/event/");
                        let img2 = Utilities.OT_IMG_URL(item.image_name,"trade/event/");
                        return (
                          <div
                            key={idx}
                            className={
                              "item-container " +
                              (activeTab == 1 ? "click-cursor" : "")
                            }
                          >
                            {activeTab == 0 &&
                              parseInt(item.unmatched_trade) > 0 && (
                                <div className="unmatch-ched-live-top-ct">
                                  <div className="unmatch-ched-live-text">
                                    {AppLabels.UN_MATCHED}
                                  </div>
                                </div>
                              )}
                            {activeTab == 0 && !isLoading && (
                              <div className="item-txt-question-new-container">
                                <LazyImage
                                  src={img2 ? img2 : Images.default_opinion}
                                />
                                <div
                                  onClick={() => navigateDetails(item)}
                                  className="item-txt-question"
                                >
                                  {item.title}
                                </div>
                              </div>
                            )}
                            {activeTab == 1 && !isLoading && (
                              <div className="item-txt-question-new-container">
                                <LazyImage
                                  src={
                                    imagee && imagee != ""
                                      ? imagee
                                      : Images.default_opinion
                                  }
                                />
                                <div
                                  onClick={() => navigateDetails(item)}
                                  className="item-txt-question"
                                >
                                  {item.title}
                                </div>
                              </div>
                            )}
                            <div className={"investment-container "} >
                              {activeTab == 0 &&
                                parseInt(item.unmatched_trade) > 0 ? (
                                <>
                                  <div className="unmatched-quantity-txt">
                                    <i className="icon-zigzag-arrow" />
                                    {`${AppLabels.UN_MATCHED} ${AppLabels.QTY_AT?AppLabels.QTY_AT.toLowerCase():''}: ${item.unmatched_trade}`}
                                  </div>
                                </>
                              ) : (
                                <>
                                  {item.currency == 1 ? (
                                    <div className="text-investment">
                                      {`${AppLabels.INVESTMENT} `}
                                      <span className="investment-clr">
                                        {currency_code}{Utilities.numberWithCommas(item.investment)}
                                      </span>
                                    </div>
                                  ) : (
                                    <div className="text-investment">
                                      {`${AppLabels.INVESTMENT}: `}
                                      <LazyImage
                                        className="img-coin"
                                        alt=""
                                        src={Images.IC_COIN}
                                      />{" "}
                                      <span className="investment-clr">
                                        {Utilities.numberWithCommas(item.investment)}
                                      </span>
                                    </div>
                                  )}
                                </>
                              )}
                              {activeTab == 0 && !isLoading && (
                                <div className="line-verticle" />
                              )}
                              {activeTab == 0 && !isLoading && (
                                <>
                                  {parseInt(item.unmatched) > 0 ? (
                                    <>
                                      <div
                                        onClick={() => {
                                          setQuestionData(item);
                                          getUserQuestionTrade(item)
                                          // setSelectedTradeData({
                                          //   ...tradeData[item.event_id],
                                          //   no_unmatch_amount:
                                          //     item.no_unmatch_amount,
                                          //   no_unmatch_trade:
                                          //     item.no_unmatch_trade,
                                          //   yes_unmatch_trade:
                                          //     item.yes_unmatch_trade,
                                          //   yes_unmatch_amount:
                                          //     item.yes_unmatch_amount,
                                          // });
                                          setCancelOrderModal(true);
                                        }}
                                        className="cancel-trade-ctr"
                                      >
                                        <span className="text">
                                          {AppLabels.CANCEL}
                                        </span>
                                      </div>
                                    </>
                                  ) : (
                                    <>
                                      {item.currency == 1 ? (
                                        <div className="text-investment right">
                                          <span>{AppLabels.RETURNS}</span>{" "}
                                          <span
                                            className={`${parseInt(item.current) > 0
                                              ? "active-clr"
                                              : parseInt(item.current) < 0
                                                ? "active-red-clr"
                                                : "normal-clr"
                                              }`}
                                          >
                                            {
                                              Utilities.getMasterData()
                                                .currency_code
                                            }
                                            {Utilities.numberWithCommas(item.current)}
                                          </span>
                                        </div>
                                      ) : (
                                        <div className="text-investment active-clr">
                                          {`${AppLabels.RETURNS}: `}
                                          <LazyImage
                                            className="img-coin"
                                            alt=""
                                            src={Images.IC_COIN}
                                          />
                                          {Utilities.numberWithCommas(item.current)}
                                        </div>
                                      )}
                                    </>
                                  )}
                                </>
                              )}
                              {activeTab == 1 && !isLoading && (
                                <>
                                  {item.currency == 1 ? (
                                    <div className="text-investment right">
                                      <span>{AppLabels.RETURNS}</span>{" "}
                                      <span
                                        className={`${parseInt(item.winning) > 0
                                          ? "active-clr"
                                          : parseInt(item.winning) < 0
                                            ? "active-red-clr"
                                            : "normal-clr"
                                          }`}
                                      >
                                        {
                                          Utilities.getMasterData()
                                            .currency_code
                                        }
                                        {Utilities.numberWithCommas(item.winning)}
                                      </span>
                                    </div>
                                  ) : (
                                    <div className="text-investment right">
                                      <span>{AppLabels.RETURNS}</span>{" "}
                                      <span
                                        className={`${parseInt(item.winning) > 0
                                          ? "active-clr"
                                          : parseInt(item.winning) < 0
                                            ? "active-red-clr"
                                            : "normal-clr"
                                          }`}
                                      >
                                        <LazyImage
                                          className="img-coin"
                                          alt=""
                                          src={Images.IC_COIN}
                                        />
                                        {Utilities.numberWithCommas(item.winning)}
                                      </span>
                                    </div>
                                  )}
                                </>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </InfiniteScroll>
                  </div>
                ) : (
                  !isLoading && (
                    <EmptyScreen title={AppLabels["There is no record available"]} desc={activeTab == 0?"Your active trades will appear here":"Your close trades will appear here"} />
                  )
                )}
              </>
            </div>
          </>
        )}
      </div>
      {/* {
        (cancelOrderModal && !isResponsiveModule(1)) &&
       
      } */}
      {
        (cancelOrderModal && !isResponsiveModule(1)) &&
            <div style={{position:'fixed',width:'100vw',height:'100vh',backgroundColor:'rgba(0,0,0,0.5)',zIndex:9,bottom:'0px',left:'0px'}}>
               <div
                  className="ot-lobby-pane"
                  isOpen={cancelOrderModal}
                  title=""
                  onRequestClose={(e) => { setCancelOrderModal(!cancelOrderModal) }}>
                  <div className="pane-close" onClick={(e) => { setCancelOrderModal(!cancelOrderModal) }}></div>
                  <div className="ot-lobby-pane-cnt" ref={cancelAllRef}>
                    <div ref={cancelAllRef} class="style_event__card__action__sheet___yMCC is_responsive">
                      <CancelExitOrder
                        sortDetailsList={RawQuestionTrade}
                        IsShow={cancelOrderModal}
                        BtnClose={() => { setCancelOrderModal(!cancelOrderModal) }}
                        QuestionData={questionData}
                        updateTrade={(event_id) => { refreshLiveTab() }}
                        isResponsive={isResponsiveModule()}
                      />
                    </div>
                  </div>
                </div>
            </div>
      }
    </div>
  );
};
export default ViewCompletedEntries;
