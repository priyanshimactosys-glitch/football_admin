
import React, { useState, useEffect, useRef, useMemo } from 'react';
import * as WSC from "WSHelper/WSConstants";
import { useHistory, useLocation } from 'react-router-dom';
import { Images } from 'OpinionTrade/Lib';
import CustomHeader from 'components/CustomHeader';
import { DARK_THEME_ENABLE } from 'helper/Constants';
import { EmptyScreen } from 'OpinionTrade/Components';
import moment from 'moment';
import {  getCSSVariable, hexToRgba, isResponsiveModule, isValidURL, Utilities } from 'Utilities/Utilities';
import ls from 'local-storage';
import InfiniteScroll from 'react-infinite-scroll-component';
import OpinionTradeSucess from "Modals/OpinionTradeSucess";
import { getUserBalance, GET_MY_JOINED, GET_MY_QUESTION, GET_TRADE_ACTIVITY, GET_USER_QUESTION_TRADE } from 'WSHelper/WSCallings';
import EventGraph from './EventGraph';
import WSManager from 'WSHelper/WSManager';
import ContestDetailsModal from 'Modals/ContestDetailsModal';
import { Trans } from 'react-i18next';
import LazyImage from 'LazyImage';
import { AppLabels, CommonLabels } from 'helper/AppLabels';
import { MomentDateComponent } from 'Component/CustomComponent';
import OpinionRules from 'Modals/OpinionRules';
import { NavLink, } from "react-router-dom";
import _ from 'Local/Helper/_';
import Slider from "react-rangeslider";
import dicord from '../../Lib/coin.wav';
import ReactSwipeButton from 'react-swipe-button';
import { socketConnect } from 'socket.io-react';
import PullToRefresh from 'react-simple-pull-to-refresh';
import AdvancedSettings from 'Modals/AdvancedSettings';
import { getOptions } from 'highcharts';
import BidSubmitedComponent from 'Component/BidSubmitedComponent';
const API = {
      GET_QUESTION_DETAILS: WSC.oTradeURL + "trade/lobby/get_event_detail",
      SAVE_TEAM: WSC.oTradeURL + "trade/lobby/save_team",
}
const FLAG_URL = process.env.REACT_APP_S3_URL + 'upload/trade/event/';
const FIXTUREIMAGE_URL = process.env.REACT_APP_S3_URL + 'upload/trade/event/'
const Event = (props) => {
      let history = useHistory();
      const primaryColor =  getCSSVariable('--primary-color');
      const { currency_code } = Utilities.getMasterData()
      const [fixtureData, setFixtureData] = useState([])
      const [selectedFixtureList, setSelectedFixtureList] = useState([])
      const [order_book, setOrderBook] = useState([])
      const [showAll, setShowAll] = useState(false);
      const [activityData, setActivity] = useState({
            page_no: 1,
            hasMore: false,
            arrayData: []
      })
      const [joinData, setJoinData] = useState({
            page_no: 1,
            hasMore: false,
            arrayData: [],
            invest_data: undefined
      })
      const [event_id, setEventID] = useState(props.location.state && props.location.state.itemFixture.event_id || '')
      const [is_fixture_detail_page] = useState(props.location.state && props.location.state.is_fixture_detail_page || false)
      const location = useLocation();
      const [activeTab, setActiveTab] = useState(0);
      const [isLoading, setLoading] = useState(true);
      const [contestDeatailModal, setContestDeatailModal] = useState(false);
      const [contestDetail, setContestDetail] = useState([])
      const [status, setStatus] = useState()
      const [tradeSuccess, setTradeSuccess] = useState(false)
      const [tradeItem, setTradeItem] = useState(undefined)
      const [tradeStatus, setTradeStatus] = useState('')
      const [QuestionData, setQuestionData] = useState({})
      const [scheduledDate, setScheduledDate] = useState('')
      const [showRules, setShowRules] = useState(false);
      const [isCirCleImage, setCheckCircleImage] = useState(false);
      const MatchParams = props.match.params
      const headerOption = {
            menu: false,
            back: true,
            notification: true,
            filter: false,
            MLogo: false,
            title: 'Event',
            isAllowLeftAlignContent: true,
            isPrimary: DARK_THEME_ENABLE ? false : true,
      }
      useEffect(() => {
            if(!isLoading && fixtureData && fixtureData.image_name != null){
                  const img = new Image();
                  img.src = FLAG_URL + fixtureData.image_name;
                  img.onload = () => {
                    setCheckCircleImage(img.naturalWidth === img.naturalHeight);
                  };
            }
      }, [fixtureData,isLoading]);

      const updateListFromSocket = (obj, QuestionDataV) => {
            if (obj.event_id && obj.price && obj.event_id == QuestionDataV.event_id) {
                  let tempItem = { ...QuestionDataV }; 
                  let outcomes = typeof tempItem.outcomes === "string"
                        ? JSON.parse(tempItem.outcomes)
                        : { ...tempItem.outcomes };
                  outcomes[1] = { ...outcomes[1], val: obj.price.opt1 };
                  outcomes[2] = { ...outcomes[2], val: obj.price.opt2 };

                  tempItem.outcomes = outcomes;
                  setQuestionData(tempItem);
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
                  socket.on('UpdateQestnOrderBook', (obj) => {
                        if (obj.event_id == event_id) {
                              setOrderBookAlgo(obj)
                        }
                  })
            }
      }
      const hideRulesScoring = () => setShowRules(false);

      const [activeIndex, setActiveIndex] = useState(0);
      const handleClick = (index) => {
            setActiveIndex(index);
      };
      const getQuestionId = () => {
            if (!event_id) {
                  const search = location;
                  if (search) {
                        const pathname = search.pathname;
                        if (pathname) {
                              const splitPath = pathname.split('/')
                              if (splitPath.length > 0) {
                                    setEventID(splitPath[splitPath.length - 1]);
                              }
                        }
                  }
            }
      }
      useEffect(() => {
            if (activeTab == 1 && activityData.arrayData.length == 0) {
                  setLoading(true)
                  setActivity({ page_no: 1, hasMore: false, arrayData: [] })
                  getTradeActivity()
            } else if (activeTab == 2 && joinData.arrayData.length == 0) {
                  setLoading(true)
                  setJoinData({ page_no: 1, hasMore: false, arrayData: [], invest_data: undefined })
                  getMyJoined()
            }
      }, [activeTab])
      useEffect(() => {
            if (event_id != '') {
                  getMyQuestion()
            }
      }, [event_id])
      useEffect(() => {
            getQuestionId();
            ls.remove('fromOpinion')
            if (props.location && props.location.state && props.location.state.fixture) {
                  let fixture = props.location.state.fixture;
                  ls.set('ot-event-fixture', fixture);
            }
      }, []);

      const fetchMoreDataActivity = () => {
            if (activityData.arrayData.length > 0 && activityData.hasMore) {
                  let obj = activityData;
                  obj.page_no = parseInt(activityData.page_no) + 1;
                  setActivity(obj)
                  getTradeActivity()
            }
      };
      const getTradeActivity = () => {
            let params = { "event_id": props.location.state ? props.location.state.itemFixture.event_id : event_id, "limit": "20", "page": activityData.page_no }
            GET_TRADE_ACTIVITY(params).then(({ response_code, data }) => {
                  if (response_code == WSC.successCode) {
                        let arrUser = [];
                        let user_data = data.user_data;
                        (data.result || []).map((itm) => {
                              arrUser.push({
                                    left_name: itm.answer == 1 ? (user_data[itm.user_id] ? user_data[itm.user_id].name : 'Trade') : (user_data[itm.m_user_id] ? user_data[itm.m_user_id].name : 'Trade'),
                                    left_img: itm.answer == 1 ? ((user_data[itm.user_id] && user_data[itm.user_id].image) ? Utilities.getThumbURL(user_data[itm.user_id].image) : Images.DEFAULT_AVATAR) : ((user_data[itm.m_user_id] && user_data[itm.m_user_id].image) ? Utilities.getThumbURL(user_data[itm.m_user_id].image) : Images.DEFAULT_AVATAR),
                                    left_percentage: itm.answer == 1 ? parseFloat(itm.entry_fee).toFixed(1) * 10 : 100 - (parseFloat(itm.entry_fee).toFixed(1) * 10),
                                    right_name: itm.answer == 2 ? (user_data[itm.user_id] ? user_data[itm.user_id].name : 'Trade') : (user_data[itm.m_user_id] ? user_data[itm.m_user_id].name : 'Trade'),
                                    right_img: itm.answer == 2 ? ((user_data[itm.user_id] && user_data[itm.user_id].image) ? Utilities.getThumbURL(user_data[itm.user_id].image) : Images.DEFAULT_AVATAR) : ((user_data[itm.m_user_id] && user_data[itm.m_user_id].image) ? Utilities.getThumbURL(user_data[itm.m_user_id].image) : Images.DEFAULT_AVATAR),
                                    right_percentage: itm.answer == 2 ? parseFloat(itm.entry_fee).toFixed(1) * 10 : 100 - (parseFloat(itm.entry_fee).toFixed(1) * 10),
                                    ...itm,
                              })
                        })
                        let obj = activityData;
                        obj.hasMore = (data.result.length == 20 && [...obj.arrayData, ...arrUser].length < parseInt(data.total))
                        obj.arrayData = [...obj.arrayData, ...arrUser]
                        setActivity({ ...obj, arrayData: [] })
                        setActivity(obj)
                        setLoading(false)
                  }
            });
      }
      const getMyJoined = () => {
            let params = { "event_id": event_id, season_id: selectedFixtureList[0].season_id, "limit": "20", "page": joinData.page_no }
            GET_MY_JOINED(params).then(({ response_code, data }) => {
                  if (response_code == WSC.successCode) {
                        let arrUser = [];
                        let user_data = data.user_data;
                        (data.result || []).map((itm) => {
                              arrUser.push({
                                    left_name: itm.answer == 1 ? (user_data[itm.user_id] ? user_data[itm.user_id].name : 'Trade') : (user_data[itm.m_user_id] ? user_data[itm.m_user_id].name : 'Trade'),
                                    left_img: itm.answer == 1 ? ((user_data[itm.user_id] && user_data[itm.user_id].image) ? Utilities.getThumbURL(user_data[itm.user_id].image) : Images.DEFAULT_AVATAR) : ((user_data[itm.m_user_id] && user_data[itm.m_user_id].image) ? Utilities.getThumbURL(user_data[itm.m_user_id].image) : Images.DEFAULT_AVATAR),
                                    left_percentage: itm.answer == 1 ? parseFloat(itm.entry_fee).toFixed(1) * 10 : 100 - (parseFloat(itm.entry_fee).toFixed(1) * 10),
                                    right_name: itm.answer == 2 ? (user_data[itm.user_id] ? user_data[itm.user_id].name : 'Trade') : (user_data[itm.m_user_id] ? user_data[itm.m_user_id].name : 'Trade'),
                                    right_img: itm.answer == 2 ? ((user_data[itm.user_id] && user_data[itm.user_id].image) ? Utilities.getThumbURL(user_data[itm.user_id].image) : Images.DEFAULT_AVATAR) : ((user_data[itm.m_user_id] && user_data[itm.m_user_id].image) ? Utilities.getThumbURL(user_data[itm.m_user_id].image) : Images.DEFAULT_AVATAR),
                                    right_percentage: itm.answer == 2 ? parseFloat(itm.entry_fee).toFixed(1) * 10 : 100 - (parseFloat(itm.entry_fee).toFixed(1) * 10),
                                    ...itm,
                              })
                        })
                        let obj = joinData;
                        obj.hasMore = (data.result.length == 20 && [...obj.arrayData, ...arrUser].length < parseInt(data.total))
                        obj.arrayData = [...obj.arrayData, ...arrUser]
                        obj.invest_data = data.invest_data
                        setJoinData({ ...obj, arrayData: [] })
                        setJoinData(obj)
                        setLoading(false)
                  }
            });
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
      const getMyQuestion = () => {
            if (location && location.state && location.state.itemFixture && location.state.fixture) {
                  setSelectedFixtureList([location.state.itemFixture])
            }
            let params = { "event_id": event_id }
            WSManager.Rest(API.GET_QUESTION_DETAILS, params).then(({ response_code, data }) => {
                  if (response_code == WSC.successCode) {
                        setSelectedFixtureList([{ sports_id: data.sports_id, ...data }])
                        setLoading(false)
                        setFixtureData(data)
                        setActiveTab(0)
                        setQuestionData(data)
                        setEventID(data.event_id)
                        setScheduledDate(data.deadline)
                        setTradeItem(data.order_book);
                        addSocketListner(data);
                        setOrderBookAlgo(data)
                        setActiveTab(0)
                     

                  }
            });
      }
      const navigateDetails = () => {
            if (WSManager.loggedIn()) {
                  if (props.location && props.location.state && props.location.state.fixture) {
                        let { fixture } = props.location.state;
                        history.push({ pathname: `/question-details/${fixture.season_type == 1 ? fixture.title.replace(/\?/g, "").replace(/ /g, "_") : `${fixture.home}_vs_${fixture.away}`}/${QuestionData.event_id}`, state: { itemFixture: QuestionData, fixture: fixture, isFrom: 'OTLoby', tradeStatus: tradeStatus } })
                        setTradeItem(undefined)
                  } else if (ls.get('ot-event-fixture')) {
                        const fixture = ls.get('ot-event-fixture');
                        history.push({ pathname: `/question-details/${fixture.season_type == 1 ? fixture.title.replace(/\?/g, "").replace(/ /g, "_") : `${fixture.home}_vs_${fixture.away}`}/${QuestionData.event_id}`, state: { itemFixture: QuestionData, fixture: fixture, isFrom: 'OTLoby', tradeStatus: tradeStatus } })
                        setTradeItem(undefined);
                  }
            } else {
                  history.push({ pathname: `/signup` })
            }
      }
      const navigateWallet = () => {
            if (WSManager.loggedIn()) {
                  history.push({ pathname: `/my-wallet` })
            } else {
                  history.push({ pathname: `/signup` })
            }
      }
      const initialize_questionList = () => {
      };
      const handleShowMore = () => {
            setShowAll(!showAll);
      };
      const is_exist_live_tag = (item) => {
            var start_time = new Date(moment.utc(item.deadline).local()).getTime();
            var end_time = new Date().getTime();
            return end_time >= start_time && item.status == 0;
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
      const goBackPrevious = () => {
            props.history.goBack();
      }
      const BtnClose = () => {
            setContestDeatailModal(false);
            setContestDetail()
            setStatus()
      };
      const initialActivity = activityData.arrayData.slice(0, 5);
      const additionalActivity = activityData.arrayData.slice(5, 15);

      const handleRefresh = () => {
            window.location.reload();
      };
      const getOptions1 = (data, key) => {
            if (!data.outcomes)
                  return '--'
            let outcomes = typeof data.outcomes === "string" ? JSON.parse(data.outcomes) : data.outcomes;
            if (outcomes[1]) {
                  return outcomes[1][key];
            }
      }

      const getOptions2 = (data, key) => {
            if (!data.outcomes)
                  return '--'
            let outcomes = typeof data.outcomes === "string" ? JSON.parse(data.outcomes) : data.outcomes;
            if (outcomes[2]) {
                  return outcomes[2][key];
            }
      }
      const isPullable = () => {
            if (!isResponsiveModule(1) && !showRules) {
                  return true;
            } else {
                  return false;
            }
      }
    
      return (
            <div className='event-container'>
                  <div className={`web-container web-container-fixed ot-completed-wrap ot-evt two-column-row ${isResponsiveModule(1)}`}>
                        <CustomHeader isLeftAlign={true} {...props} HeaderOption={headerOption} />
                        {isResponsiveModule(1) &&
                              <>
                                    <div className="breadcrumb-desktop mt-mobile">
                                          <NavLink className='itm itm-home' exact to="/lobby/opinion-trade">{AppLabels.Home}</NavLink>
                                          <i className='itm icon-nextArrow' />

                                          {
                                                is_fixture_detail_page &&
                                                <>
                                                      <span className='itm' onClick={goBackPrevious}>{(props.location.state && props.location.state.fixture && props.location.state.fixture.name)?props.location.state.fixture.name : AppLabels["TOPIC DETAILS"]}</span>
                                                      <i className='itm icon-nextArrow' />

                                                </>
                                          }
                                          <>
                                                <span className='itm itm-active' ><Trans>Event Details</Trans></span>
                                          </>
                                    </div>
                                    <div className={"ot-fixture-team-desktop"}>
                                          {/* {fixtureData.home_flag == null ?
                                                <div className='ot-flaglf'>
                                                      <LazyImage alt="" className='def-img' src={(fixtureData.image != '' || fixtureData.s_image) ? (FIXTUREIMAGE_URL + (fixtureData.image || fixtureData.s_image)) : Images.default_opinion_1} />
                                                </div>
                                                :
                                                <div className="ot-flaglf team-flag-view">
                                                      <LazyImage alt="" src={fixtureData.home_flag != null ? (FLAG_URL + fixtureData.home_flag) : Images.default_opinion} />
                                                </div>
                                          } */}
                                          <div className='ot-flaglf'>
                                                {!isLoading && <LazyImage alt="" className='def-img' src={(fixtureData.image_name != '') ? (FIXTUREIMAGE_URL + (fixtureData.image_name)) : Images.default_opinion_1} />}
                                          </div>
                                          <div className='ot-rt'>
                                                <div className="txt-title-desktop"><span className='ot-txt-que'>{QuestionData.title}</span></div>
                                          </div>
                                    </div>
                                    <ul className="list-unstyled sc-list-desktop">
                                          <li>
                                                <a href="#oderbook-sc" className={activeIndex === 0 ? 'active' : ''} onClick={() => handleClick(0)}> {AppLabels.Orderbook}</a>
                                          </li>
                                          <li>
                                                <a href="#sc-timeline" className={activeIndex === 1 ? 'active' : ''} onClick={() => handleClick(1)}>{AppLabels.Timeline}</a>
                                          </li>
                                          <li>
                                                <a href="#sc-aboutevent" className={activeIndex === 2 ? 'active' : ''} onClick={() => handleClick(2)}>{AppLabels.PICKEM_RULES_HEAD1}</a>
                                          </li>
                                    </ul>
                              </>
                        }

                        <div className={`right-container-view ${isResponsiveModule(1)}`}>

                              <PullToRefresh isPullable={isPullable()} onRefresh={handleRefresh} pullingContent={null} refreshingContent={<div className='pull-loader-cont'><div className="pull-loader"></div></div>}>
                                    {!isLoading && !isResponsiveModule(1) &&
                                          <>
                                                <div className={"ot-fixture-team event-s"}>

                                                      {/* {imgRender} */}
                                                      <div className={`team-flag-view ${!isCirCleImage?"square-box":""}`}>
                                                                  {!isLoading && <LazyImage alt="" src={fixtureData.image_name != null ? (FLAG_URL + fixtureData.image_name) : Images.default_opinion} />}
                                                      </div>
                                                      <div className="title-match-vs new-bg-ot">
                                                            <div className="txt-title">{fixtureData.topic}</div>
                                                      </div>
                                                </div>
                                                <div className="txt-title cent"><span>{QuestionData.title}</span></div>
                                          </>
                                    }
                                    <div className={`ot-oderbook-and-que ${isResponsiveModule(1)}`}>
                                          <div id='orderbook-sc' className='ot-graph'>
                                                {scheduledDate && <EventGraph data={event_id || MatchParams.event_id} scheduledDate={scheduledDate} QuestionData={QuestionData} />}
                                          </div>
                                          <div id='sc-timeline' className='container-list-question remove-extra-margin'>
                                                {
                                                      <div className='container-total-trades ot-tradesmn mobile-fs'>
                                                            <div className='tab-container-option'>
                                                                  <div onClick={() => setActiveTab(1)} className={'tab-view ' + (activeTab == 1 ? 'active-indiactor' : '')}>
                                                                        <span className={activeTab == 1 ? 'active-clr' : ''}><Trans>Activity</Trans></span>
                                                                  </div>
                                                                  <div onClick={() => setActiveTab(0)} className={'tab-view ' + (activeTab == 0 ? 'active-indiactor' : '')}>
                                                                        <span className={activeTab == 0 ? 'active-clr' : ''}><Trans>Order book</Trans></span>
                                                                  </div>
                                                            </div>
                                                            <div className='sparater-line' />
                                                            <div className='view-total-trades-question'>
                                                                  {
                                                                        activeTab == 0 ?
                                                                              <>
                                                                                    {
                                                                                          order_book.length >= 0 ?
                                                                                                <div className='order-book'>
                                                                                                      <div className='view-total-trades-question'>
                                                                                                            <>
                                                                                                                  {
                                                                                                                        order_book.length >= 0 ?
                                                                                                                              <div className='order-container'>
                                                                                                                                    {
                                                                                                                                          selectedFixtureList.length > 0 &&
                                                                                                                                          <div className="toggle-container-outer">
                                                                                                                                                <div className="toggle-container pr-0">
                                                                                                                                                      <div className='toogle-text bold'><Trans>Price</Trans></div>
                                                                                                                                                      <div className='toogle-text'>{AppLabels.QTY_AT} <span className='qty-yes'>{getOptions1(selectedFixtureList[0], 'key')}</span></div>
                                                                                                                                                </div>
                                                                                                                                                <div className="toggle-container pl-2">
                                                                                                                                                      <div className='toogle-text bold'><Trans>Price</Trans></div>
                                                                                                                                                      <div className='toogle-text'>{AppLabels.QTY_AT} <span className='qty-no'>{getOptions2(selectedFixtureList[0], 'key')}</span></div>
                                                                                                                                                </div>
                                                                                                                                          </div>
                                                                                                                                    }
                                                                                                                                    <div className='view-list-order'>

                                                                                                                                          {
                                                                                                                                                [...Array(5).keys()].map((eItem) => {
                                                                                                                                                      const item = order_book.length > eItem ? order_book[eItem] : undefined
                                                                                                                                                      const maxRightTotal = Math.max(...order_book.map(e => Number(e.right_total)));
                                                                                                                                                      const maxLeftTotal = Math.max(...order_book.map(e => Number(e.left_total)));

                                                                                                                                                      let left_top = item ? (parseInt(item.left_total) / (parseInt(maxLeftTotal) / 100)) : 0;
                                                                                                                                                      let right_top = item ? (parseInt(item.right_total) / (parseInt(maxRightTotal) / 100)) : 0;

                                                                                                                                                      return (
                                                                                                                                                            <div className='view-order'>
                                                                                                                                                                  <div className='left_view'>
                                                                                                                                                                        <div className='text-entry'>{item ? item.left_entry_fee : (order_book.length == 0 ? "0.0" : 0)}</div>
                                                                                                                                                                        <div className='contains-graph left'>
                                                                                                                                                                              <div style={{ width: `${left_top == 0 ? 0 : left_top}%`, backgroundColor: left_top > 0 ? hexToRgba(primaryColor,0.3) : "transparent" }} className='filled-view-progress right'>
                                                                                                                                                                                    {<span style={{ color: '#28292D' }}>{item ? (item.left_total == 0 ? '0' : item.left_total) : 0}</span>}
                                                                                                                                                                              </div>
                                                                                                                                                                        </div>
                                                                                                                                                                  </div>
                                                                                                                                                                  <div className='vertical-line' />
                                                                                                                                                                  <div className='left_view'>
                                                                                                                                                                        <div className='text-entry'>{item ? item.right_entry_fee : (order_book.length == 0 ? "0.0" : 0)}</div>
                                                                                                                                                                        <div className='contains-graph left'>
                                                                                                                                                                              <div style={{ width: `${right_top == 0 ? 0 : right_top}%`, backgroundColor: right_top > 0 ? 'rgba(239,64,72,0.1)' : "transparent" }} className='filled-view-progress right pink'>
                                                                                                                                                                                    {<span style={{ color: '#28292D' }}>{item ? (item.right_total == 0 ? '0' : item.right_total) : 0}</span>}
                                                                                                                                                                              </div>
                                                                                                                                                                        </div>
                                                                                                                                                                  </div>
                                                                                                                                                            </div>
                                                                                                                                                      )
                                                                                                                                                })
                                                                                                                                          }
                                                                                                                                    </div>
                                                                                                                              </div>
                                                                                                                              : !isLoading &&
                                                                                                                              <EmptyScreen title={AppLabels.NO_RECORD} />
                                                                                                                  }
                                                                                                            </>
                                                                                                      </div>
                                                                                                </div>
                                                                                                : !isLoading &&
                                                                                                <EmptyScreen title={AppLabels.NO_RECORD} />
                                                                                    }
                                                                              </>
                                                                              :
                                                                              <div className='container-total-participent'>
                                                                                    {
                                                                                          activityData.arrayData.length > 0 &&
                                                                                          <span><Trans>Participants</Trans></span>
                                                                                    }
                                                                                    <div className='participent-conatins'>
                                                                                          {
                                                                                                initialActivity.length > 0 ?
                                                                                                      <InfiniteScroll
                                                                                                            dataLength={initialActivity.length}
                                                                                                            next={fetchMoreDataActivity}
                                                                                                            hasMore={false}
                                                                                                            scrollableTarget="scrollableDiv"
                                                                                                            className={''}>
                                                                                                            {
                                                                                                                  initialActivity.map((item, idx) => {
                                                                                                                        const { currency_code } = Utilities.getMasterData()
                                                                                                                        return (
                                                                                                                              <div className='item-participent'>
                                                                                                                                    <div className='item-user'>
                                                                                                                                          <LazyImage alt='' src={item.left_img} />
                                                                                                                                          <div className='text-user-name'>{item.left_name}</div>
                                                                                                                                    </div>
                                                                                                                                    <div className='tag-container'>
                                                                                                                                          <div className='tag-container-view'>
                                                                                                                                                <div style={{ width: `${item.left_percentage > 20 ? item.left_percentage : 25}%` }} className='left_view'>
                                                                                                                                                      {
                                                                                                                                                            selectedFixtureList[0].currency == 1 ?
                                                                                                                                                                  <span>{currency_code}{item.left_percentage / 10}</span>
                                                                                                                                                                  :
                                                                                                                                                                  <span><LazyImage alt='' src={Images.IC_COIN} />{item.left_percentage / 10}</span>
                                                                                                                                                      }
                                                                                                                                                </div>
                                                                                                                                                <div style={{ width: `${item.right_percentage > 20 ? item.right_percentage : 25}%` }} className='right_view'>
                                                                                                                                                      {
                                                                                                                                                            selectedFixtureList[0].currency == 1 ?
                                                                                                                                                                  <span>{currency_code}{item.right_percentage / 10}</span>
                                                                                                                                                                  :
                                                                                                                                                                  <span><LazyImage alt='' src={Images.IC_COIN} />{item.right_percentage / 10}</span>
                                                                                                                                                      }
                                                                                                                                                </div>
                                                                                                                                          </div>
                                                                                                                                          <div className={'text-match ' + (item.matchup_id != 0 ? "" : "pending-clr")}>{item.matchup_id != 0 ? 'MATCHED' : 'PENDING'}</div>
                                                                                                                                    </div>
                                                                                                                                    <div className='item-user'>
                                                                                                                                          <LazyImage alt='' src={item.right_img} />
                                                                                                                                          <div className='text-user-name'>{item.right_name}</div>
                                                                                                                                    </div>
                                                                                                                              </div>
                                                                                                                        )
                                                                                                                  })
                                                                                                            }
                                                                                                            {
                                                                                                                  showAll && additionalActivity.map((item, idx) => {
                                                                                                                        return (
                                                                                                                              <div className='item-participent'>
                                                                                                                                    <div className='item-user'>
                                                                                                                                          <LazyImage alt='' src={item.left_img} />
                                                                                                                                          <div className='text-user-name'>{item.left_name}</div>
                                                                                                                                    </div>
                                                                                                                                    <div className='tag-container'>
                                                                                                                                          <div className='tag-container-view'>
                                                                                                                                                <div style={{ width: `${item.left_percentage > 20 ? item.left_percentage : 25}%` }} className='left_view'>
                                                                                                                                                      {
                                                                                                                                                            selectedFixtureList[0].currency == 1 ?
                                                                                                                                                                  <span>{currency_code}{item.left_percentage / 10}</span>
                                                                                                                                                                  :
                                                                                                                                                                  <span><LazyImage alt='' src={Images.IC_COIN} />{item.left_percentage / 10}</span>
                                                                                                                                                      }
                                                                                                                                                </div>
                                                                                                                                                <div style={{ width: `${item.right_percentage > 20 ? item.right_percentage : 25}%` }} className='right_view'>
                                                                                                                                                      {
                                                                                                                                                            selectedFixtureList[0].currency == 1 ?
                                                                                                                                                                  <span>{currency_code}{item.right_percentage / 10}</span>
                                                                                                                                                                  :
                                                                                                                                                                  <span><LazyImage alt='' src={Images.IC_COIN} />{item.right_percentage / 10}</span>
                                                                                                                                                      }
                                                                                                                                                </div>
                                                                                                                                          </div>
                                                                                                                                          <div className={'text-match ' + (item.matchup_id != 0 ? "" : "pending-clr")}>{item.matchup_id != 0 ? 'MATCHED' : 'PENDING'}</div>
                                                                                                                                    </div>
                                                                                                                                    <div className='item-user'>
                                                                                                                                          <LazyImage alt='' src={item.right_img} />
                                                                                                                                          <div className='text-user-name'>{item.right_name}</div>
                                                                                                                                    </div>
                                                                                                                              </div>
                                                                                                                        )
                                                                                                                  })
                                                                                                            }
                                                                                                            {(activityData.arrayData.length > 5) && (
                                                                                                                  <div className='show-container'>
                                                                                                                        <div className={`sports-img-box mr-ls ${!showAll ? 'active' : ''}`} onClick={handleShowMore}>
                                                                                                                              {showAll ? <LazyImage src={Images.show_less_img} /> : <LazyImage src={Images.show_menu_img} />}
                                                                                                                              <div style={{ marginLeft: '0px !important' }} className='show-text' >
                                                                                                                                    {showAll ? <Trans>Show Less</Trans> : <Trans>Show More</Trans>} <i className='icon-nextArrow' />
                                                                                                                              </div>
                                                                                                                        </div>
                                                                                                                  </div>
                                                                                                            )}
                                                                                                      </InfiniteScroll>
                                                                                                      : !isLoading &&
                                                                                                      <EmptyScreen title={AppLabels.NO_RECORD} />
                                                                                          }
                                                                                    </div>
                                                                              </div>
                                                                  }
                                                            </div>
                                                      </div>
                                                }
                                          </div>
                                    </div>
                                    {
                                          !_.isEmpty(QuestionData) &&
                                          <div id='sc-aboutevent' className={`about-event-container mobile-fs ${isResponsiveModule(1)}`}>
                                                <span className='title'>{AppLabels.ABOUT_THE_EVENT}</span>

                                                <div className='av-row'>
                                                      {
                                                            (fixtureData.source_url && isResponsiveModule(1)) &&
                                                            <div className='av-col'>
                                                                  <span className='about-lbl'>{AppLabels["Source of Truth"]}</span>
                                                                  {isValidURL(fixtureData.source_url) ?

                                                                        <a target="_blank"  href={fixtureData.source_url} style={{ textDecoration: 'underline', wordBreak: "break-word", paddingRight: '30px', color: 'blue' }} className='about-values'>{fixtureData.source_url}</a>
                                                                        : <span className='about-values'>{fixtureData.source_url}</span>
                                                                  }
                                                            </div>
                                                      }
                                                      <div className='av-col'>
                                                            <span className='about-lbl'>{AppLabels.STARTED_AT}</span>
                                                            <span className='about-values'>
                                                                  {scheduledDate && <MomentDateComponent data={{ date: QuestionData.created_date, format: "MMM DD, YYYY hh:mm A" }} />}
                                                            </span>
                                                      </div>
                                                      <div className='av-col'>
                                                            <span className='about-lbl'>{AppLabels.ENDING_AT}</span>
                                                            <span className='about-values'>{
                                                                  QuestionData && <MomentDateComponent data={{ date: QuestionData.deadline, format: "MMM DD, YYYY hh:mm A" }} />
                                                            }</span>
                                                      </div>
                                                </div>
                                                <div className='av-row top-border' onClick={() => { setShowRules(!showRules) }}>
                                                      <div className='av-col'>
                                                            <span className='about-lbl'>{AppLabels.RULES}</span>
                                                            <span className='about-values'>{AppLabels.TERMS_CONDITION}</span>
                                                      </div>
                                                      <i className={`icon-nextArrow1 ${isResponsiveModule(1) ? `desktop ${showRules ? "expand" : ""}` : ""}`} />
                                                </div>
                                                {showRules &&
                                                      <OpinionRules res={true} MShow={showRules} MHide={hideRulesScoring} isResponsive={isResponsiveModule()} fixtureData={fixtureData} />
                                                }
                                                <div className='hide-desk'>
                                                      {showRules &&
                                                            <OpinionRules res={false} MShow={showRules} MHide={hideRulesScoring} isResponsive={isResponsiveModule()} fixtureData={fixtureData} />
                                                      }
                                                </div>
                                          </div>
                                    }
                                    <div>
                                          <div className={`answer-title-view ${isResponsiveModule(1)}`}>
                                                <div className='view-question-toggle hide-desk'>
                                                      <div onClick={() => is_exist_live_tag(QuestionData) ? null : openModal(QuestionData, "yes")} style={{ cursor: is_exist_live_tag(QuestionData) ? "auto" : "pointer" }} className={'item-yes'}>
                                                            {
                                                                  QuestionData.currency == '1' ?
                                                                        <span>{`${getOptions1(QuestionData, 'key') || '--'} ${currency_code}${getOptions1(QuestionData, 'val') || '--'}`}</span>
                                                                        :
                                                                        <>
                                                                              <span>{`${getOptions1(QuestionData, 'key') || '--'} `}</span>
                                                                              {!isLoading && <LazyImage alt="" src={Images.IC_COIN} />}
                                                                              <span>{`${getOptions1(QuestionData, 'val') || '--'}`}</span>
                                                                        </>
                                                            }
                                                      </div>
                                                      <div onClick={() => is_exist_live_tag(QuestionData) ? null : openModal(QuestionData, "no")} style={{ cursor: is_exist_live_tag(QuestionData) ? "auto" : "pointer" }} className={'item-no'}>
                                                            {
                                                                  QuestionData.currency == '1' ?
                                                                        <span>{`${getOptions2(QuestionData, 'key') || '--'} ${currency_code}${getOptions2(QuestionData, 'val') || '--'}`}</span>
                                                                        :
                                                                        <>
                                                                              <span>{`${getOptions2(QuestionData, 'key') || '--'} `}</span>
                                                                              {!isLoading && <LazyImage alt="" src={Images.IC_COIN} />}
                                                                              <span>{`${getOptions2(QuestionData, 'val') || '--'}`}</span>
                                                                        </>
                                                            }
                                                      </div>
                                                </div>
                                          </div>
                                    </div>
                              </PullToRefresh>

                        </div>
                        {contestDeatailModal && (
                              <ContestDetailsModal isDetailed={true} setTradeStatus={setTradeStatus} setTradeSuccess={setTradeSuccess} setTradeItem={setTradeItem}
                                    initialize_questionList={initialize_questionList} navigateWallet={navigateWallet} status={status} IsShow={contestDeatailModal}
                                    contestDetail={contestDetail} BtnClose={BtnClose} isResponsive={isResponsiveModule()} />
                        )}
                        {/* {tradeSuccess && <OpinionTradeSucess isDetails={true} MShow={tradeSuccess} MHide={(val) => { setTradeSuccess(false) }} isResponsive={isResponsiveModule()} />} */}


                  </div>
                  {(!_.isEmpty(QuestionData)) && <ModalDetails
                        returnArray={returnArray}
                        isDetailed={false} QuestionData={QuestionData} setTradeStatus={setTradeStatus} setTradeSuccess={setTradeSuccess} setTradeItem={setTradeItem}
                        initialize_questionList={initialize_questionList} navigateWallet={navigateWallet} status={status} IsShow={contestDeatailModal}
                        contestDetail={QuestionData} BtnClose={BtnClose} isResponsive={isResponsiveModule()}
                  />}
            </div>
      );
};
const ModalDetails = (props) => {
      const [value, setValue] = useState(1);
      const [status, setStatus] = useState('yes');
      const [entervalue, setEntervalue] = useState("1");
      const [quantity, setQuantity] = useState("1");
      const [is_swipe, setSwipe] = useState(false);
      const [is_open, setOpen] = useState(props.IsShow);
      const [detailQuestion, setQuestionDetails] = useState(undefined);
      const [myBalance, setBalance] = useState(props.contestDetail.currency == 1 ? (parseFloat(WSManager.getBalance().real_amount) + parseFloat(WSManager.getBalance().winning_amount)) : parseFloat(WSManager.getBalance().point_amount));
      const [isTradeSubmitting, setIsTradeSubmitting] = useState(false);

      const getOptions1 = (data, key) => {
            let outcomes = typeof data.outcomes === "string" ? JSON.parse(data.outcomes) : data.outcomes;
            
            if (outcomes[1]) {
                  return outcomes[1][key];
            }
      }

      const getOptions2 = (data, key) => {
            let outcomes = typeof data.outcomes === "string" ? JSON.parse(data.outcomes) : data.outcomes;
            if (outcomes[2]) {
                  return outcomes[2][key];
            }
      }
      const [pricevalue, setPricevalue] = useState(props.status == 'yes' ? parseFloat(getOptions1(props.contestDetail, 'val')).toFixed(1) : parseFloat(getOptions2(props.contestDetail, 'val')).toFixed(1));

      // Add ref for ReactSwipeButton
      const swipeButtonRef = useRef(null);

      const [objAdvanceSetting, setAdvanceSettings] = useState({
            profit: {
                  expand: false,
                  price: props.status == 'yes' ? parseFloat(Number(getOptions1(props.contestDetail, 'val')) + Number(getOptions1(props.contestDetail, 'val') == 9.5 ? 0 : 0.5)).toFixed(1) : parseFloat(Number(getOptions2(props.contestDetail, 'val')) + Number(getOptions2(props.contestDetail, 'val') == 9.5 ? 0 : 0.5)).toFixed(1),
                  quantity: 1
            },
            stop_loss: {
                  expand: false,
                  price: props.status == 'yes' ? parseFloat(Number(getOptions1(props.contestDetail, 'val')) - Number(getOptions1(props.contestDetail, 'val') == 0.5 ? 0 : getOptions1(props.contestDetail, 'val') == 1 ? 0.5 : 1)).toFixed(1) : parseFloat(Number(getOptions2(props.contestDetail, 'val')) - Number(getOptions2(props.contestDetail, 'val') == 1 ? 0 : getOptions2(props.contestDetail, 'val') == 1 ? 0.5 : 1)).toFixed(1),
                  quantity: 1
            },
            auto_cancel: {
                  expand: false,
                  quantity: 1
            },
      })

      const updatePriceValues = (data) => {
            if (data && props.returnArray(data.order_book).filter((e) => (e.answer == (status == 'yes' ? "1" : "2") && e.type != 2) || (e.answer == (status == 'yes' ? "2" : "1") && e.type == 2)).length > 0) {
                  let arrOfQuantity = props.returnArray(data.order_book).filter((e) => (e.answer == (status == 'yes' ? "1" : "2") && e.type != 2) || (e.answer == (status == 'yes' ? "2" : "1") && e.type == 2));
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
                        const valuePrice = status == 'yes' ? parseFloat(getOptions1(data, 'val')).toFixed(1) : parseFloat(getOptions2(data, 'val')).toFixed(1);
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

      useEffect(() => {
            updatePriceValues(props.QuestionData);
            if (Number(props.QuestionData.status) > 0) {
                  props.BtnClose()
                  Utilities.showToast(AppLabels.QUESTION_CLOSED_MESSAGE, 5000);
                  setTimeout(() => {
                        props.navigationBack();
                  }, 500);
            } else {
                  setQuestionDetails(props.QuestionData)
            }
      }, [props.QuestionData])

      useEffect(() => {
            if (detailQuestion)
                  updatePriceValues(detailQuestion);
      }, [status])

      const resetSwipeButton = () => {
            if (swipeButtonRef.current && swipeButtonRef.current.reset) {
                  swipeButtonRef.current.reset();
            }
            setSwipe(false);
      };

      const applySaveTeam = () => {
            setSwipe(true)
            let params = {
                  "sports_id": props.contestDetail.sports_id,
                  "event_id": props.contestDetail.event_id,
                  "option_id": status == 'yes' ? 1 : 2,
                  "entry_fee": pricevalue,
                  "quantity": value,
                  "txn_type": Number(status == 'yes' ? getOptions1(props.contestDetail, 'val') : getOptions2(props.contestDetail, 'val')) == Number(pricevalue) ? "2" : "1",
                  ...((detailQuestion.advanced == 1 && (objAdvanceSetting.profit.expand || objAdvanceSetting.stop_loss.expand || objAdvanceSetting.auto_cancel.expand)) && {
                        "advanced": {
                              ...(objAdvanceSetting.auto_cancel.expand && { "auto_cancel": objAdvanceSetting.auto_cancel.quantity }),
                              ...(objAdvanceSetting.profit.expand && { "profit": { "price": objAdvanceSetting.profit.price, "qty": objAdvanceSetting.profit.quantity } }),
                              ...(objAdvanceSetting.stop_loss.expand && { "stop_loss": { "price": objAdvanceSetting.stop_loss.price, "qty": objAdvanceSetting.stop_loss.quantity } }),
                        }
                  })
            }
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
                              setOpen(false)
                              // Utilities.showToast(message, 5000);
                              props.initialize_questionList()
                              props.BtnClose()
                              if (props.setTradeStatus)
                                    props.setTradeStatus(status);
                              props.setTradeSuccess(true)
                              if (!props.isDetailed) {
                                    props.setTradeItem(props.contestDetail)
                              }
                              // Reset swipe button on success
                              resetSwipeButton();
                        }, 1700);

                  } else {
                        Utilities.showToast(message, 5000);
                        setOpen(false)
                        props.initialize_questionList()
                        props.BtnClose()
                        // Reset swipe button on error
                        resetSwipeButton();
                  }
            }).catch((error) => {
                  // Reset swipe button on API error
                  resetSwipeButton();
                  console.error('API Error:', error);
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
                  arrOfQuantity = props.returnArray((detailQuestion.order_book || []).filter((e) => (e.answer == "1" && e.type != 2) || (e.answer == "2" && e.type == 2)))
            } else {
                  arrOfQuantity = props.returnArray((detailQuestion.order_book || []).filter((e) => (e.answer == "2" && e.type != 2) || (e.answer == "1" && e.type == 2)));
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
      };

      const decrement = () => {
            setPricevalue((prev) => parseFloat(prev) - .5);
      };

      const { currency_code } = Utilities.getMasterData()
      return (
            <>

                  <div className={`rt-widget`}>
                        {!isTradeSubmitting &&
                              <>
                                    <div className="ot-team-info">
                                          <div className="ot-team-view-toggle">
                                                <div
                                                      onClick={() => setStatus('yes')}
                                                      className={`ot-item ${status == "yes" ? " active-back-yes" : ""
                                                            }`}>
                                                      {
                                                            props.contestDetail.currency == '1' ?
                                                                  <span>{`${getOptions1(props.contestDetail, 'key')} ${currency_code}${getOptions1(props.contestDetail, 'val')}`}</span>
                                                                  :
                                                                  <>
                                                                        <span>{`${getOptions1(props.contestDetail, 'key')}`}</span>
                                                                        <LazyImage alt="" src={Images.IC_COIN} />
                                                                        <span>{`${getOptions1(props.contestDetail, 'val')}`}</span>
                                                                  </>
                                                      }
                                                </div>
                                                <div
                                                      onClick={() => setStatus('no')}
                                                      className={`ot-item ${status == "no" ? " active-back-no" : ""
                                                            }`}>
                                                      {
                                                            props.contestDetail.currency == '1' ?
                                                                  <span>{`${getOptions2(props.contestDetail, 'key')} ${currency_code}${getOptions2(props.contestDetail, 'val')}`}</span>
                                                                  :
                                                                  <>
                                                                        <span>{`${getOptions2(props.contestDetail, 'key')} `}</span>
                                                                        <LazyImage alt="" src={Images.IC_COIN} />
                                                                        <span>{`${getOptions2(props.contestDetail, 'val')}`}</span>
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
                                                                  value={entervalue}
                                                            />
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
                                                {
                                                      detailQuestion && detailQuestion.advanced == 1 &&
                                                      <AdvancedSettings inside_view={true} pricevalue={pricevalue} entervalue={entervalue} contestDetail={props.contestDetail} objAdvanceSetting={objAdvanceSetting} setAdvanceSettings={setAdvanceSettings} />
                                                }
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
                                    <div style={{ pointerEvents: (((objAdvanceSetting.profit.expand && objAdvanceSetting.profit.quantity == '') || (objAdvanceSetting.stop_loss.expand && objAdvanceSetting.stop_loss.quantity == '') || (objAdvanceSetting.auto_cancel.expand && objAdvanceSetting.auto_cancel.quantity == '')) || (pricevalue * value == 0)) ? "none" : "auto", opacity: (((objAdvanceSetting.profit.expand && objAdvanceSetting.profit.quantity == '') || (objAdvanceSetting.stop_loss.expand && objAdvanceSetting.stop_loss.quantity == '') || (objAdvanceSetting.auto_cancel.expand && objAdvanceSetting.auto_cancel.quantity == '')) || (pricevalue * value == 0)) ? 0.4 : 1 }} className={"opinion-footer ot-swipe-button " + ` ${is_swipe ? `swipe-${status}-done` : `${status}-bg`} ${myBalance >= parseFloat(pricevalue * value) ? '' : ' add-fund '}`}>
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
                                          {/* <ReactSwipeButton
                              ref={swipeButtonRef}
                              text={status == 'yes' ? CommonLabels.SWIP_RIGHT_FOR_YES : CommonLabels.SWIP_RIGHT_FOR_NO}
                              text_unlocked={'Processing...'}
                              color="#fff"
                              onSuccess={() => applySaveTeam()} /> */}
                                          <div className='swipe-btn' onClick={applySaveTeam}>{AppLabels.Place_order}</div>
                                    </div>
                              </>
                        }
                        <BidSubmitedComponent isShow={isTradeSubmitting} fullW={true} />
                  </div>
            </>
      )
}
export default socketConnect(Event);
