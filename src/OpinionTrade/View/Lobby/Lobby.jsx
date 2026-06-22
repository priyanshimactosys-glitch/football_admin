import React, { useState, useEffect, useMemo, useRef } from "react";
import * as WSC from "WSHelper/WSConstants";
import WSManager from "WSHelper/WSManager";
import {
  SelectedFixtureItem,
  FixtureItem,
  EmptyScreen,
} from "OpinionTrade/Components";
import { useHistory } from "react-router-dom";
import CustomHeader from "components/CustomHeader";
import {
  AppSelectedSport,
  DARK_THEME_ENABLE,
} from "helper/Constants";
import ls from "local-storage";
import { _Map, _debounce, Utilities, isResponsiveModule, BannerRedirectLink, SessionStorage } from "Utilities/Utilities";
import HowtoPlayModal from "Modals/HowtoPlayModal/HowtoPlayModal";
import { getLobbyBanner } from "WSHelper/WSCallings";
import { Helper } from "Local";
import OpinionTradeSucess from "Modals/OpinionTradeSucess";
import OpinionRules from "Modals/OpinionRules";
import { LobbyBannerSlider } from "Component/CustomComponent";
import Images from '../../../components/images';
import { AL, AppLabels } from "helper/AppLabels";
import LazyImage from 'LazyImage';
import { socketConnect } from "socket.io-react";
import PullToRefresh from 'react-simple-pull-to-refresh';
import SeeAllFixturesModal from "Modals/SeeAllFixturesModal";
import SlidingPane from "react-sliding-pane";
import { set } from "react-ga";
import moment from "moment";
const { Utils, _, Trans } = Helper;
const API = {
  GET_LOBY_FIXTURE: WSC.oTradeURL + "trade/lobby/get_topic_list",
  GET_QUESTION_LIST: WSC.oTradeURL + "trade/lobby/get_event_list",
  GET_MY_ENTRY: WSC.oTradeURL + "trade/lobby/get_my_entry",
};
const Lobby = (props) => {
  const [total_count, setTotalCount] = useState(0);
  const [selectedFixtureList, setSelectedFixtureList] = useState([]);
  const [selectedfilteractive, setSelectedfilteractive] = useState(false);
  const [fixtureList, setFixtureList] = useState([]);
  const [dupelicateFixtureList, setDuplicateFixtureList] = useState([]);
  const [selectedSeasonID, setSeasonID] = useState("-1");
  const [isLoading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const [page, setPageNo] = useState(1);
  const [sports_id, setSportsID] = useState(null);
  const [sports_name, setSportsName] = useState('');
  const [bannerList, setBannerList] = useState([]);
  const [tradeSuccess, setTradeSuccess] = useState(false)
  const [tradeStatus, setTradeStatus] = useState('')
  const [selectedOption, setSelectedOption] = useState('trending')
  const [tradeItem, setTradeItem] = useState(undefined)
  const [showRules, setShowRules] = useState(false);
  const [selectedSportName, setSelectedSportName] = useState('');
  const [headerOption, setHeaderOption] = useState({
    menu: true,
    back: false,
    notification: true,
    filter: false,
    MLogo: true,
    isPrimary: DARK_THEME_ENABLE ? false : true,
  });
  const [liveFilter, setLiveFilter] = useState(false);
  const [seeAllModal, setSeeAllModal] = useState(false);
  const [paneState, setPaneState] = useState(false);
  const handleModalAll = () => setSeeAllModal(!seeAllModal);
  let history = useHistory();
  const hideRulesScoring = () => setShowRules(false);
  const texts = AppLabels.DOWNLOAD_APP_QR_DESC.split('##')
  const infoText = texts && texts[1];
  const paneRef = useRef(null);
  const updateListFromSocket = (obj) => {
    if (obj.event_id) {
      let updated = false;

      const tempArray = selectedFixtureList.map((item) => {
        if (item.event_id === obj.event_id) {
          let outcomes = typeof item.outcomes === "string"
            ? JSON.parse(item.outcomes)
            : { ...item.outcomes };

          outcomes[1] = { ...outcomes[1], val: obj.price.opt1 };
          outcomes[2] = { ...outcomes[2], val: obj.price.opt2 };

          updated = true;

          return {
            ...item,
            outcomes,
          };
        }

        return item;
      });

      if (updated) {
        setSelectedFixtureList(tempArray);
      }
    }
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (paneRef.current && !paneRef.current.contains(event.target)) {
        openPane(false); // assuming this closes the pane
      }
    }

    if (paneState) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    // Cleanup
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [paneState]);
  const addSocketListner = () => {
    const { socket } = props;
    if (ls.get('profile')) {
      let { user_id } = ls.get('profile');
      socket.emit('JoinOpinonTrade', { user_id: user_id });
      socket.on('UpdateQestnTradeOT', (obj) => {
        updateListFromSocket(obj)
      })
    }
  }
  const openAllScreen = () => {
    setSeeAllModal(true)
  }
  useEffect(() => {
    if (selectedFixtureList && selectedFixtureList.length > 0)
      addSocketListner();
  }, [selectedFixtureList])
  useEffect(() => {
    setSportsID(AppSelectedSport)
    getBannerList(AppSelectedSport)
    ls.remove("fromOpinion");
  }, [AppSelectedSport])
  useEffect(() => {
    if (AppSelectedSport) {
      const sportsList = SessionStorage.get('OTSportList') || [];
      const selectedSport = sportsList.find(e => e.sports_id == AppSelectedSport);
      setSportsName(selectedSport && selectedSport.name ? selectedSport.name : '');
    }
  }, [SessionStorage.get("OTSportList"), AppSelectedSport])
  const get_question_list = () => {
    let params = {
      market_id: sports_id == 0 ? '' : sports_id,
      topic_id: selectedSeasonID,
      limit: "20",
      page: 1,
    };
    WSManager.Rest(API.GET_QUESTION_LIST, params).then(
      ({ response_code, data, ...res }) => {
        if (response_code == WSC.successCode) {
          setLoading(false);
          setHasMore(data.result.length == 20);
          setTotalCount(data.total);
          setSelectedSportName(data.name);
          setSelectedFixtureList([]);
          let queData = data.result.sort((a, b) => {
            let timestampA = new Date(a.deadline.replace(" ", "T")).getTime();
            let timestampB = new Date(b.deadline.replace(" ", "T")).getTime();
            return timestampB - timestampA;
          })
          setSelectedFixtureList(queData);
        }
      }

    );
  };
  const getBannerList = async (sportsId) => {
    let param = {
      sports_id: sports_id == 0 ? '' : sports_id,
    };
    var api_response_data = await getLobbyBanner(param);
    if (api_response_data) {
      parseBannerData(api_response_data);
    }
  };
  const parseBannerData = (bdata) => {
    let refData = "";
    let temp = [];
    _.map(bdata, (item, idx) => {
      if (item.game_type_id == 0 || WSManager.getPickedGameTypeID() == item.game_type_id) {
        if (item.banner_type_id == 2) {
          refData = item;
        }
        if (item.banner_type_id == 1) {
          let dateObj = Utils.getUtcToLocal(item.schedule_date);
          if (Utilities.minuteDiffValue({ date: dateObj }) < 0) {
            temp.push(item);
          }
        } else {
          temp.push(item);
        }
      }
    });
    setBannerList(temp);
  };
  useEffect(() => {
    if (selectedSeasonID != "-1" && sports_id != null) {
      setLoading(true);
      setSelectedFixtureList([]);
      setPageNo(1);
      setHasMore(false);
      get_question_list();
    }
  }, [selectedSeasonID, sports_id]);
  useEffect(() => {
    if (page > 1 && selectedFixtureList.length < total_count) {
      let params = {
        market_id: sports_id == 0 ? '' : sports_id,
        topic_id: selectedSeasonID,
        limit: "20",
        page: page,
      };
      WSManager.Rest(API.GET_QUESTION_LIST, params).then(
        ({ response_code, data, ...res }) => {
          if (response_code == WSC.successCode) {
            setHasMore(data.result.length == 20);
            setSelectedFixtureList([
              ...selectedFixtureList,
              ...data.result,
            ]);
          }
        }
      );
    }
  }, [page, total_count]);
  useEffect(() => {
    if (sports_id != null) {
      let params = { market_id: sports_id == 0 ? '' : sports_id, };
      WSManager.Rest(API.GET_LOBY_FIXTURE, params).then(
        ({ response_code, data, ...res }) => {
          if (response_code == WSC.successCode) {
            setFixtureList([]);
            const fixtureList = [...data.filter((e)=> e.deadline)].sort((a,b)=> new Date(a.deadline) < new Date(b.deadline)?-1:1);
            const fixtureListNoDeadline = [...data.filter((e)=> !e.deadline)];
            setFixtureList([...fixtureList,...fixtureListNoDeadline]);
            setDuplicateFixtureList([...fixtureList,...fixtureListNoDeadline]);
            setPageNo(1);
            setSeasonID("");
          }
        }
      );
    }
  }, [sports_id]);
  const fetchMoreData = () => {
    if (fixtureList.length > 0) {
      setPageNo(parseInt(page) + 1);
    }
  };
  useEffect(() => {
    if (!liveFilter) {
      setFixtureList(dupelicateFixtureList);
    }
    else if (liveFilter) {
      const foo = fixtureList.filter((item) => {
        return is_exist_live_tag(item.deadline)
      })
      setFixtureList(foo)
    }
  }, [liveFilter]);
  const is_exist_live_tag = (deadline) => {
    var start_time = new Date(moment.utc(deadline).local()).getTime();
    var end_time = new Date().getTime();
    return end_time >= start_time
  }
  const initialize_questionList = () => {
    setSelectedFixtureList([]);
    setPageNo(1);
    setHasMore(false);
    get_question_list();
  };
  const timerCallback = () => {
    initialize_questionList();
  };
  const [howtomodal, sethowtomodal] = useState(false);
  const handleClose = () => sethowtomodal(false);
  const handleShow = () => sethowtomodal(true);
  const navigateDetails = () => {
    if (WSManager.loggedIn()) {
      let fixture = fixtureList.find((e) => e.topic_id == tradeItem.topic_id);
      history.push({ pathname: `/question-details/${fixture.slug}/${tradeItem.topic_id}`, state: { itemFixture: tradeItem, fixture: fixture, isFrom: 'OTLoby', tradeStatus: tradeStatus } })
      setTradeItem(undefined)
    } else {
      history.push({ pathname: `/signup` })
    }
  }
  const itemSelectedFixture = useMemo(() => {
    return (
      <SelectedFixtureItem
        timerCallback={timerCallback}
        setTradeSuccess={setTradeSuccess}
        setTradeStatus={setTradeStatus}
        setTradeItem={setTradeItem}
        initialize_questionList={initialize_questionList}
        fetchMoreData={fetchMoreData}
        fixtureList={fixtureList}
        selectedFixtureList={selectedFixtureList}
        setSelectedFixtureList={setSelectedFixtureList}
        hasMore={hasMore}
        navigationBack={() => { }}
      />
    );
  }, [fixtureList, selectedFixtureList, hasMore]);
  const navigateFixtureDetail = (topic_id) => {
    if (WSManager.loggedIn()) {
      let fixture = fixtureList.find((e) => e.topic_id == topic_id);
      history.push({ pathname: `/fixture-details/${fixture.slug}/${fixture.topic_id}`, state: { fixtureList: fixtureList, seasonId: topic_id, fixture: fixture, isFrom: 'OTLoby', answerTab: '', sportsId: sports_id == 0 ? '' : sports_id } })
    } else {
      history.push({ pathname: `/signup` })
    }
  }
  const actionSelectSeasonID = (topic_id) => {
    setPageNo(1);
    if (selectedSeasonID == "" && topic_id == "") {
      setSeasonID(-1);
      setTimeout(() => {
        setSeasonID(topic_id);
      }, 100);
    } else {
      setSeasonID(selectedSeasonID == topic_id ? '' : topic_id);
    }
  };
  const itemFixture = useMemo(() => {
    return (
      <FixtureItem
        timerCallback={timerCallback}
        sports_name={sports_name}
        fixtureList={fixtureList}
        selectedSeasonID={selectedSeasonID}
        actionSelectSeasonID={navigateFixtureDetail}
      />
    );
  }, [fixtureList, selectedSeasonID, sports_name]);
  const redirectLink = (result, isRFBanner) => {
    if (WSManager.loggedIn()) {
      BannerRedirectLink(result, props);
    } else {
      history.push({ pathname: '/signup' });
    }
  };
  const handleChange = (e) => {
    setPaneState(false);
    const value = (e && e.target) ? e.target.value : e;
    setSelectedOption(value);
    FilterSportType(e);
  };
  const FilterSportType = (e) => {
    const selectedValue = (e && e.target) ? e.target.value : e;
    if (selectedValue === "trending") {
      let data = selectedFixtureList
        .sort((a, b) => {
          let timestampA = new Date(a.deadline.replace(" ", "T")).getTime();
          let timestampB = new Date(b.deadline.replace(" ", "T")).getTime();
          return timestampB - timestampA;
        })
        .map(item => ({
          ...item,
          toggleStatus: true
        }));
      setSelectedFixtureList([]);
      return setSelectedFixtureList(data);
    } else if (selectedValue === "expiring_soon") {
      let data = selectedFixtureList
        .sort((a, b) => {
          let timestampA = new Date(a.deadline.replace(" ", "T")).getTime();
          let timestampB = new Date(b.deadline.replace(" ", "T")).getTime();
          return timestampA - timestampB;
        })
        .map(item => ({
          ...item,
          toggleStatus: false
        }));
      setSelectedFixtureList([]);
      setSelectedfilteractive(true)
      return setSelectedFixtureList(data);
    }
  };
  const gotoAppScreen = () => {
    const url = `/app`;
    window.open(url, "_blank");
  };
  const handleRefresh = () => {
    return new Promise(res => {
      window.location.reload();
      setTimeout(() => {
        res();
      }, 100);
    });
  }
  const responsiveHear = () => {
    return (
      <div className={`header-trending`}>
        {fixtureList.length == 0 &&
          liveFilter ?
          <div className="txt-trending">{sports_name}</div>
          :
          <div className="txt-trending"><Trans>Trending</Trans></div>
        }
        <div className="rt-live-section">
          <div className="live-txt">
            <span>{AppLabels["LIVE"]}</span>
            <div className={`live-circle ${liveFilter ? 'active' : ''}`} onClick={() => {
              setLiveFilter(!liveFilter)
            }}>
              <div className="live-dot"></div>
            </div>
          </div>
          {fixtureList.length > 0 && <div className="see-all-btn" onClick={() => { openAllScreen() }}>{AppLabels["SEE_ALL"]} <i className="icon-nextArrow" /></div>}
        </div>
      </div>
    )
  }
  const openPane = () => {
    setPaneState(!paneState)
    if (!paneState) {
    }
  }
  const toCapitalCase = (str) => String(str).toLowerCase().split(" ").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
  const displayText = toCapitalCase(sports_name);
  return (
    <>
      {
        bannerList && bannerList.length > 0 &&
        <div className="ot-lobby-sld">
          <LobbyBannerSlider BannerList={bannerList} redirectLink={redirectLink} />
        </div>
      }
      <div className={`container ot-lobby-wrap ${isResponsiveModule(1)}`}>
        <CustomHeader {...props} HeaderOption={headerOption} />
        {/* <div className="ot-text-opinion-game-container">
        <div className="ot-text-opinion-game">
          <span><Trans>Trending Now</Trans></span>
        </div>
        <div className="contain-share">
            <div onClick={() => {handleShow()}} className="txt-how-play"><Trans>How to Play?</Trans></div>
            <div className="line-vertical"/>
            <div onClick={() => {setShowRules(true)}} className="txt-how-play"><Trans>Rules</Trans></div>
        </div>
      </div> */}
        <PullToRefresh isPullable={!isResponsiveModule(1)} onRefresh={handleRefresh} pullingContent={null} refreshingContent={<div className='pull-loader-cont'><div className="pull-loader"></div></div>}>
          <div className="ot-match-conatiner">
            {responsiveHear()}
            {itemFixture}
            <div className={`ot-question-container ot-lobby-qt-cnt ${isResponsiveModule(1)}`}>
              {isResponsiveModule(1) && <div className={`ot-fixture-right ${isResponsiveModule(1)}`}>
                <div className="second-ing-quiz-refer-container">
                  <div className="ot-qr-box">
                    <div className="ot-qr-box-lf">
                      <div className="ot-qr-txt">
                        {AL.DOWNLOAD_APP + " "}
                        <Trans>For better &</Trans> {" "}
                        <Trans>Fast experience</Trans>
                      </div>
                      <button className="btn ot-qr-apk" onClick={() => gotoAppScreen()}>{AL.DOWNLOAD_NOW}</button>
                    </div>
                    <div className="ot-qr-img">
                      <LazyImage src={Images.OTQR_IMG} alt="" fallbackSrc={Images.default_opinion} />
                    </div>
                  </div>
                </div>
              </div>}
              <div className={`ot-fixture-left ${isResponsiveModule(1)}`}>
                {fixtureList.length > 0 &&
                  <div className="ot-spt-hdrow">
                    <div className="ot-spt-heading-txt"> <span>{selectedSportName} </span> <Trans>{displayText}</Trans></div>
                    {isResponsiveModule(1) ? selectedSportName != "All events" && selectedFixtureList.length > 0 && <div className={`ot-spt-show-by ${selectedfilteractive ? 'highlight' : ''}`}>
                      <select
                        className="form-select"
                        value={selectedOption}
                        onChange={handleChange}
                      >
                        <option key={1} value="trending">{AppLabels.TRENDING}</option>
                        <option key={2} value="expiring_soon">{AppLabels.EXPIRING_SOON}</option>
                      </select>
                    </div>
                      :
                      <>
                        {fixtureList.length > 0 && <div className="selection-pane" onClick={() => openPane()}>
                          <i className={selectedOption == "expiring_soon" ? "icon-alarm-ic" : "icon-trending"} />
                          {selectedOption == "expiring_soon" ? <Trans>Expiring soon</Trans> : <Trans>Trending</Trans>}
                        </div>}
                      </>
                    }
                    <SlidingPane
                      className="ot-lobby-pane"
                      isOpen={paneState}
                      title=""
                      onRequestClose={() => { openPane() }}>
                      <div className="pane-close" onClick={() => { openPane() }}></div>
                      <div className="ot-lobby-pane-cnt" ref={paneRef}>
                        <div className="header-ot-lobby">
                          <span>{sports_name}</span>
                        </div>
                        <div className={`ot-lobby-pane-item ${selectedOption == "trending" ? 'active' : ''}`} value='trending' onClick={() => handleChange('trending')}>
                          <div className="ot-pane-item">
                            <i className="icon-trending" />
                            <span><Trans>Trending</Trans></span>
                          </div>
                          <div className={`ot-radio `}>
                            {
                              selectedOption == "trending" && <div className="active-radio"></div>
                            }
                          </div>
                        </div>
                        <div className={`ot-lobby-pane-item ${selectedOption == "expiring_soon" ? 'active' : ''}`} onClick={() => handleChange('expiring_soon')}>
                          <div className="ot-pane-item">
                            <i className="icon-alarm-ic" />
                            <span><Trans>Expiring soon</Trans></span>
                          </div>
                          <div className={`ot-radio`}>
                            {
                              selectedOption == "expiring_soon" && <div className="active-radio"></div>
                            }
                          </div>
                        </div>
                      </div>
                    </SlidingPane>
                  </div>
                }
                {selectedFixtureList && selectedFixtureList.length > 0 && !isLoading
                  ? itemSelectedFixture
                  : !isLoading && (
                    <EmptyScreen
                      title={"There is no question available"}
                      btnTitle={"Go to Questions"}
                      actionBtn={actionSelectSeasonID}
                    />
                  )}
              </div>
            </div>
            {<HowtoPlayModal mShow={howtomodal} mHide={handleClose} isResponsive={isResponsiveModule()} />}
            {tradeSuccess && <OpinionTradeSucess MShow={tradeSuccess} MHide={(val) => { if (val) { navigateDetails() } setTradeSuccess(false) }} isResponsive={isResponsiveModule()} />}
            {
              showRules &&
              <div className="slide-rules">
                <OpinionRules MShow={showRules} MHide={hideRulesScoring} isResponsive={isResponsiveModule()} />
              </div>
            }
          </div>
        </PullToRefresh>
        {seeAllModal &&
          <SeeAllFixturesModal
            timerCallback={timerCallback}
            mShow={seeAllModal}
            mHide={handleModalAll}
            isResponsive={isResponsiveModule()}
            fixtureData={fixtureList}
            liveFilter={liveFilter}
            sportsList={SessionStorage.get('OTSportList') || []}
            setLiveFilter={setLiveFilter}
            setSelectedSportName={setSelectedSportName}
            setSelectedSportID={setSportsID}
            selectedSeasonID={selectedSeasonID}
            actionSelectSeasonID={navigateFixtureDetail}
            sports_name={sports_name}
          />}

      </div>
    </>

  );
};
export default socketConnect(Lobby);