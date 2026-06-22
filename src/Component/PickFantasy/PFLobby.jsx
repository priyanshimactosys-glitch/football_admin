import React, { Suspense } from "react";
import { Row, Col } from "react-bootstrap";
import {updateDeviceToken, getLobbyBanner, GetPFFixtureLobby, GetPFMyLobbyFixtures} from "../../WSHelper/WSCallings";
import { Utilities, _filter, _Map, BannerRedirectLink, parseURLDate, _isEmpty, isDateTimePast, isResponsiveModule,} from "../../Utilities/Utilities";
import {  NoDataView, LobbyShimmer} from "../CustomComponent";
import CustomHeader from "../../components/CustomHeader";
import ls from "local-storage";
import Images from "../../components/images";
import WSManager from "../../WSHelper/WSManager";
import PFFixtureContest from "./PFFixtureContest";
import Filter from "../../components/filter";
import  { AppLabels } from "../../helper/AppLabels";
import * as WSC from "../../WSHelper/WSConstants";
import * as Constants from "../../helper/Constants";
import PFMyContestSlider from "./PFMyContestSlider";
import MetaComponent from "../MetaComponent";
import PFHTP from "./PFHTP";
import LazyImage from "LazyImage";
import ReactSlickSlider from "Component/CustomComponent/ReactSlickSlider";
import PullToRefresh from "react-simple-pull-to-refresh";
var bannerData = {};
export class PFLobby extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      OriginalContestList: [],
      ContestList: [],
      BannerList: [],
      ShimmerList: [1, 2, 3, 4, 5],
      showContestDetail: false,
      FixtureData: "",
      isLoaderShow: false,
      isListLoading: false,
      offset: 0,
      MCOffset: 0,
      showLobbyFitlers: false,
      league_id: "",
      filterArray: [],
      sports_id: Constants.PFSelectedSport ? Constants.PFSelectedSport.sports_id : '',
      showCollectionInfo: false,
      canRedirect: true,
      myContestData: [],
      hasMore: false,
      showCM: true,
      CoachMarkStatus: ls.get("coachmark-dfs") ? ls.get("coachmark-dfs") : 0,
      showModalSequence:
        ls.get("seqNo") && ls.get("seqNo") == "" ? true : false,
      filterLeagueList: [],
      showHTP: false,
      showShadow: false,
      onLoadCls: false,
      dfsHTP: false,
      showDFSRulesModal: false,
      isSportIdListener: props.isSportIdListener
    };
  }
  ContestDetailShow = (data) => {
    this.setState({
      showContestDetail: true,
      FixtureData: data,
    });
  };
  ContestDetailHide = () => {
    this.setState({
      showContestDetail: false,
    });
  };
  CollectionInfoShow = (event) => {
    event.stopPropagation();
    this.setState(
      {
        showCollectionInfo: true,
      },
      () => {}
    );
  };
  CollectionInfoHide = () => {
    this.setState({
      showCollectionInfo: false,
    });
  };
  joinContest = () => {
    if (WSManager.loggedIn()) {
      this.props.history.push({ pathname: "/private-contest" });
    } else {
      this.props.history.push({ pathname: "/signup" });
    }
  };
  onSubmitBtnClick = (data) => {
    if (!WSManager.loggedIn()) {
      setTimeout(() => {
        this.props.history.push({ pathname: "/signup" });
        Utilities.showToast(AppLabels.Please_Login_Signup_First, 3000);
      }, 10);
    } else {
      let dateformaturl = parseURLDate(data.season_scheduled_date);
      WSManager.clearLineup();
      let lineupPath =
        "/lineup/" + data.home + "-vs-" + data.away + "-" + dateformaturl;
      this.props.history.push({
        pathname: lineupPath.toLowerCase(),
        state: {
          FixturedContest: this.state.FixtureData,
          LobyyData: data,
          current_sport:Constants.PFSelectedSport.sports_id
        },
      });
    }
  };
  gotoDetails = (data, event) => {
    event.preventDefault();
    if (data.status == 2 || data.is_live == 1) {
      this.props.history.push({
        pathname: "/my-contests",
        state: { from: data.is_live == 1 ? "lobby-live" : "lobby-completed" },
      });
    } 
    else {
      let dateformaturl = parseURLDate(data.season_scheduled_date);
      this.setState({ LobyyData: data });
      let contestListingPath =
        Utilities.getPFSelectedSportsForUrl().toLowerCase() + "/pick-fantasy/contest-listing/" + data.season_id +'/' + data.league_name + "-" + data.home +
        "-vs-" + data.away + "-" + dateformaturl;
      let CLPath = contestListingPath.toLowerCase() + "?sgmty=" + btoa(Constants.SELECTED_GAMET);
      this.props.history.push({
        pathname: '/'+CLPath,
        state: {
          FixturedContest: this.state.FixtureData,
          LobyyData: data,
          lineupPath: CLPath,
        },
      });
    }
};
  componentDidMount() {
    if (ls.get("showMyTeam")) {
      ls.remove("showMyTeam");
    }
    if (ls.get("selOptArray")) {
      ls.remove('selOptArray')
    }
    if (ls.get("pickQueList")) {
      ls.remove('pickQueList')
    }
    if (ls.get("isPickEdit")) {
      ls.remove('isPickEdit')
    }
    window.addEventListener("scroll", this.onScrollList);
    setTimeout(() => {
      this.setState({
        onLoadCls: true,
      });
    }, 10);
    Utilities.gtmEventFire("landing_screen");
    if (window.ReactNativeWebView) {
      let data = {
        action: "SessionKey",
        targetFunc: "SessionKey",
        page: "lobby",
        SessionKey: WSManager.getToken()
          ? WSManager.getToken()
          : WSManager.getTempToken()
          ? WSManager.getTempToken()
          : "",
      };
      window.ReactNativeWebView.postMessage(JSON.stringify(data));
    }
    if (this.props.location.pathname == "/lobby/picks-fantasy") {
      let { sports_id } = this.state;
      WSManager.setFromConfirmPopupAddFunds(false);
      let league_id = this.getSportsLeagueId(
        sports_id,
        Constants.LOBBY_FILTER_ARRAY
      );
      this.setState(
        {
          isLoaderShow: true,
          sports_id,
          league_id,
          filterArray: Constants.LOBBY_FILTER_ARRAY,
        },
        () => {
          this.lobbyContestList(0);
          setTimeout(() => {
            this.getBannerList();
          }, 1000);
        }
      );
      WSManager.googleTrack(WSC.GA_PROFILE_ID, "fixture");
      if (WSManager.loggedIn()) {
        WSManager.googleTrackDaily(WSC.GA_PROFILE_ID, "loggedInusers");
      }
      this.checkOldUrl();
    }
    Utilities.handelNativeGoogleLogin(this);
    if (!ls.get("isDeviceTokenUpdated")) {
      let token_data = {
        action: "push",
        targetFunc: "push",
        type: "deviceid",
      };
      this.sendMessageToApp(token_data);
    }
    setTimeout(() => {
      let push_data = {
        action: "push",
        targetFunc: "push",
        type: "receive",
      };
      this.sendMessageToApp(push_data);
    }, 300);
  }
  onScrollList = (event) => {
    let scrollOffset = window.pageYOffset;
    if (scrollOffset > 0) {
      this.setState({
        showShadow: true,
      });
    } else {
      this.setState({
        showShadow: false,
      });
    }
  };
  UNSAFE_componentWillMount = () => {
    this.enableDisableBack(false);
    Utilities.setScreenName("lobby");
  };
  enableDisableBack(flag) {
    if (window.ReactNativeWebView) {
      let data = {
        action: "back",
        type: flag,
        targetFunc: "back",
      };
      this.sendMessageToApp(data);
    }
  }
  componentWillUnmount() {
    this.enableDisableBack(false);
  }
  reload = (nextProps) => {
    if (window.location.pathname.startsWith("/lobby/picks-fantasy")) {
      let league_id = this.getSportsLeagueId(
        nextProps.selectedSport,
        this.state.filterArray
      );
      this.setState(
        {
          ContestList: [],
          league_id: league_id,
          offset: 0,
          MCOffset: 0,
          sports_id: nextProps.selectedSport,
        },
        () => {
          WSManager.setFromConfirmPopupAddFunds(false);
          this.lobbyContestList(0);
          setTimeout(() => {
            this.getBannerList();
          }, 1000);
          Filter.reloadLobbyFilter();
        }
      );
    }
  };
  sendMessageToApp(action) {
    if (window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(JSON.stringify(action));
    }
  }
  blockMultiRedirection() {
    ls.set("canRedirect", false);
    setTimeout(() => {
      ls.set("canRedirect", true);
    }, 1000 * 5);
  }
  updateDeviceToken = () => {
    let param = {
      device_type: Utilities.getDeviceType(),
      device_id: WSC.DeviceToken.getDeviceId(),
    };
    if (WSManager.loggedIn()) {
      updateDeviceToken(param).then((responseJson) => {});
    }
  };
  checkOldUrl() {
    let url = window.location.href;
    let sports = '#' + Utilities.getPFSelectedSportsForUrl();
    if (!url.includes(sports)) {
        url = url + sports
    }
    if (!url.includes('#pick-fantasy')) {
        url = url + "#pick-fantasy";
    }
    window.history.replaceState("", "", url);
  }
  lobbyContestList = async (offset) => {
    if (Constants.PFSelectedSport == null) return;
    let param = {
      sports_id: Constants.PFSelectedSport.sports_id
    };
    this.setState({ isLoaderShow: true, isListLoading: true });
    delete param.limit;
    var api_response_data = await GetPFFixtureLobby(param);
      this.setState({ isLoaderShow: false });
      let fixture_list = api_response_data.data;
        let tmpArray = [];
        let tmpLeagues = [];
        _Map(fixture_list, (obj) => {
          if (Utilities.minuteDiffValue({ date: parseInt(obj.game_starts_in) }) < 0) {
            tmpArray.push(obj);
            let objLeague = {
              league_id: obj.league_id,
              league_name: obj.league_name,
            };
            if (
              tmpLeagues.filter((e) => e.league_id === objLeague.league_id)
                .length === 0
            ) {
              tmpLeagues.push(objLeague);
            }
          } 
        });
        let sortList = tmpArray.sort(
          (a, b) =>
            new Date(a.scheduled_date) -
            new Date(b.scheduled_date)
        );
        let pinFixtures = []
        let normalFixture = []
        _Map(sortList, (obj) => {
          if (!isDateTimePast(obj.scheduled_date)) {
            if (obj.is_pin_fixture == 1) {
              pinFixtures.push(obj)
            } else {
              normalFixture.push(obj)
            }
          }
        })
        this.setState(
          {
            ContestList: [...pinFixtures, ...normalFixture], 
            OriginalContestList: sortList,
            filterLeagueList: tmpLeagues
          },
          () => {
            if (Constants.LOBBY_FILTER_ARRAY.length > 0) {
              _Map(Constants.LOBBY_FILTER_ARRAY, (obj) => {
                if (obj.sports_id == this.state.sports_id) {
                  this.filterLobbyResults({ league_id: obj.league_id });
                }
              });
            }
          }
        );
      this.setState({ offset: api_response_data.offset });
    this.setState({ isListLoading: false });
    if (WSManager.loggedIn()) {
      this.getMyLobbyFixturesList(0);
    }
  };
  getMyLobbyFixturesList = async (MCOffset) => {
    if (Constants.PFSelectedSport == null) return;
    let param = {
      sports_id: Constants.PFSelectedSport.sports_id,
      limit: this.state.limit,
      offset: this.state.MCOffset,
    };
    this.setState({ isLoaderShow: true, isListLoading: true });
    var api_response_data = await GetPFMyLobbyFixtures(param);
    if (api_response_data) {
      this.setState({ isLoaderShow: false });
      let data = api_response_data.data || [];
      let haseMore = data.length >= param.limit;
      if (param.offset == 0) {
        this.setState({
          myContestData: data || [],
          hasMore: false,
          MCOffset: 0,
        });
      } else {
        this.setState({
          myContestData: [...this.state.myContestData, ...data],
          MCOffset: data.offset,
          hasMore: haseMore,
        });
      }
    }
    this.setState({ isListLoading: false });
  };
  getSportsLeagueId(sports_id, filterArray) {
    let league_id = "";
    for (let i = 0; i < filterArray.length; i++) {
      if (filterArray[i].sports_id == sports_id) {
        league_id = filterArray[i].league_id;
      }
    }
    return league_id;
  }
  hideFilter = () => {
    this.setState({ showLobbyFitlers: false });
    this.props.hideFilterData();
  };
  showFilter = () => {
    this.setState({ showLobbyFitlers: true });
  };
  filterLobbyResults = (filterObj) => {
    let league_id = filterObj.league_id ? filterObj.league_id : "";
    this.setState({ league_id: league_id }, function() {
      this.filterFixturesLocally(league_id);
    });
    let filterArray = this.setFilterArray(league_id);
    Constants.setValue.setFilter(filterArray);
    this.setState({
      league_id: league_id,
      showLobbyFitlers: false,
      offset: 0,
      filterArray: filterArray,
    });
    this.props.hideFilterData();
  };
  filterFixturesLocally(leagueIds) {
    let allFixtures = this.state.OriginalContestList;
    if (leagueIds == "") {
        this.setState({ ContestList: allFixtures });
    } else {
      let filteredList = [];
      for (var i = 0; i < allFixtures.length; i++) {
        if (leagueIds.includes(allFixtures[i].league_id)) {
          filteredList.push(allFixtures[i]);
        }
      }
        this.setState({ ContestList: filteredList });
    }
  }
  setFilterArray(league_id) {
    let { filterArray } = this.state;
    let hasFilter = false;
    if (filterArray.length > 0) {
      for (let i = 0; i < filterArray.length; i++) {
        if (filterArray[i].sports_id == this.state.sports_id) {
          hasFilter = true;
          filterArray[i].league_id = league_id;
        }
      }
    }
    if (!hasFilter && league_id != "") {
      let filterObj = {
        sports_id: this.state.sports_id,
        league_id: league_id,
      };
      filterArray.push(filterObj);
    }
    return filterArray;
  }
  getBannerList = () => {
    let sports_id = Constants.PFSelectedSport.sports_id;
    if (sports_id == null) return;
    if (bannerData[sports_id]) {
      this.parseBannerData(bannerData[sports_id]);
    } else {
      setTimeout(async () => {
        this.setState({ isLoaderShow: true });
        let param = {
          sports_id: sports_id,
        };
        var api_response_data = await getLobbyBanner(param);
        let LSSportId = ls.get("PFSSport") ? ls.get("PFSSport").sports_id : Constants.PFSelectedSport.sports_id
        if (
          api_response_data &&
          param.sports_id == LSSportId
        ) {
          bannerData[sports_id] = api_response_data;
          this.parseBannerData(api_response_data);
        }
        this.setState({ isLoaderShow: false });
      }, 1500);
    }
  };
   parseBannerData = (bdata) => {
    let temp = [];
    _Map(this.getSelectedbanners(bdata), (item, idx) => {
     if((item.game_type_id == 0 || WSManager.getPickedGameTypeID() == item.game_type_id) && item.banner_type_id != 9 &&  item.banner_type_id != 11){
      if (item.banner_type_id == 1) {
        let dateObj = Utilities.getUtcToLocal(item.schedule_date);
        if (Utilities.minuteDiffValue({ date: dateObj }) < 0) {
          temp.push(item);
        }
      } else {
        temp.push(item);
      }}
    });
    this.setState({ BannerList: temp });
  };
  getSelectedbanners(api_response_data) {
    let tempBannerList = [];
    for (let i = 0; i < api_response_data.length; i++) {
      let banner = api_response_data[i];
      if (WSManager.getToken()) {
        if(banner.game_type_id == 0 ){
          if (
            parseInt(banner.banner_type_id) ===
              Constants.BANNER_TYPE_REFER_FRIEND ||
            parseInt(banner.banner_type_id) === Constants.BANNER_TYPE_DEPOSITE
          ) {
            if (banner.amount > 0) tempBannerList.push(api_response_data[i]);
          } else if (banner.banner_type_id === "6") {
          } else {
            tempBannerList.push(api_response_data[i]);
          }
        }
      } else {
        if (banner.banner_type_id === "6") {
          tempBannerList.push(api_response_data[i]);
        }
      }
    }
    return tempBannerList;
  }
  redirectLink = (result, isRFBanner) => {
    if (isRFBanner) {
      this.showRFHTPModalFn();
    } else {
      if (WSManager.loggedIn()) {
        BannerRedirectLink(result, this.props);
      } else {
        this.props.history.push({ pathname: "/signup" });
      }
    }
  };
  showRFHTPModalFn = () => {
    this.setState({ showRFHTPModal: true });
  };
  hideRFHTPModalFn = () => {
    this.setState({ showRFHTPModal: false });
  };
  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.state.sports_id != Constants.PFSelectedSport.sports_id) {
      this.reload(nextProps);
    }
    if (this.state.showLobbyFitlers != nextProps.showLobbyFitlers) {
      this.setState({ showLobbyFitlers: nextProps.showLobbyFitlers });
    }
  }
  timerCompletionCall = (item) => {
    let fArray = _filter(this.state.ContestList, (obj) => {
      return item.collection_master_id != obj.collection_master_id;
    });
    this.setState({
      ContestList: fArray,
    });
  };
  goToPREDICTION = () => {
    WSManager.setPickedGameType(Constants.GameType.Pred);
    let gameType = Utilities.getMasterData().sports_hub;
    let HGLIST = _filter(gameType, (obj) => {
      return obj.game_key == Constants.GameType.Pred;
    });
    let lsSport = ls.get("selectedSports");
    if (HGLIST[0].allowed_sports.includes(lsSport)) {
      window.location.replace(
        "/lobby/picks-fantasy#" + Utilities.getSelectedSportsForUrl() + "#prediction"
      );
    } else {
      let sport = HGLIST[0].allowed_sports[0];
      ls.set("selectedSports", sport);
      Constants.setValue.setAppSelectedSport(sport);
      window.location.replace(
        "/lobby/picks-fantasy#" + Utilities.getSelectedSportsForUrl() + "#prediction"
      );
    }
  };
  renderPREDCard = () => {
    if (Utilities.getMasterData().a_sports_prediction_bnr != 1) {
      return "";
    }
    let bannerImg = Utilities.getMasterData().sports_prediction_bnr;
    if (Constants.IS_PREDICTION) {
      return bannerImg ? (
        <li onClick={this.goToPREDICTION} className="prd-card-img-only">
          <LazyImage
            className="img-shape"
            src={Utilities.getSettingURL(bannerImg)}
            alt=""
          />
        </li>
      ) : (
        <li
          onClick={this.goToPREDICTION}
          className="dfs-card prd-card dfs-card-new"
        >
          <div className="dfs-c-new">
            <div className="dfs-c-inner dfs-c-inner-left">
              <LazyImage
                className="img-dfs"
                src={Images.PLAY_PRED_BANNER_IMG}
                alt=""
              />
            </div>
            <div className="dfs-c-inner  dfs-c-inner-right">
              <p>
                Play prediction & win coins to redeem for exciting offers &
                prizes
              </p>
            </div>
          </div>
        </li>
      );
    }
    return "";
  };
  goToMyContest = () => {
    this.props.history.push({ pathname: "/my-contests" });
  };
  showCM = () => {
    this.setState({ showCM: true });
  };
  hidePropCM = () => {
    this.setState({ showCM: false });
  };
  showHTPModal = () => {
    this.setState({
      showHTP: true,
    });
  };
  hideHTPModal = () => {
    this.setState({
      showHTP: false,
    });
  };
  clickEarnCoins = () => {
    if (WSManager.loggedIn()) {
      this.props.history.push("/earn-coins");
    } else {
      this.props.history.push({ pathname: "/signup" });
    }
  };
  showDFSHTPModal = () => {
    this.setState({
      dfsHTP: true,
    });
  };
  hideDFSHTPModal = () => {
    this.setState({
      dfsHTP: false,
    });
  };
  showDFSRulesModal = () => {
    this.setState({
      dfsHTP: false,
      showDFSRulesModal: true,
    });
  };
  hideDFSRulesModal = () => {
    this.setState({
      showDFSRulesModal: false
    });
  };
  goToScreen = (url, result, isInAppLink, name) => {
    if (WSManager.loggedIn()) {
      BannerRedirectLink(result, this.props);
    } else {
      this.props.history.push({ pathname: "/signup" });
    }
  };
  render() {
    const {
      BannerList,
      league_id,
      showLobbyFitlers,
      ShimmerList,
      ContestList,
      isListLoading,
      myContestData,
      dfsHTP,
    } = this.state;
    let FitlerOptions = {
      showLobbyFitler: showLobbyFitlers,
      filtered_league_id: league_id,
    };
    var PFsettingsBnr = {
      touchThreshold: 10,
      infinite: false,
      slidesToScroll: 1,
      slidesToShow: 2.2,
      variableWidth: false,
      initialSlide: 0,
      dots: false,
      autoplay: false,
      autoplaySpeed: 5000,
      centerMode: false,
      centerPadding: "13px",
      responsive: [
        {
          breakpoint: 500,
          settings: {
            slidesToShow: 1.2,
          }
        },
      ]
    };
    let bannerLength = BannerList && BannerList.length
    const renderFeaturedBanner = (item) => {
      let url = item.target_url;
      let isInAppLink = false;
      if (url.includes(process.env.REACT_APP_BASE_URL)) {
         url = url.split(process.env.REACT_APP_BASE_URL)[1];
      } else {
         isInAppLink = true;
      }
      return (
         <div className="gametp-banr-itm" onClick={() => this.goToScreen(url, item, isInAppLink, item.name)}>
            <LazyImage className='banner-item' src={item.image} alt="" />
         </div>
      );
   };
   const handleRefresh = () => {
           return new Promise(res => {
            this.setState(
              {
                ContestList: [],
                league_id: '',
                offset: 0,
                MCOffset: 0,
                sports_id: '',
              },
              () => {
                WSManager.setFromConfirmPopupAddFunds(false);
                this.lobbyContestList(0);
                setTimeout(() => {
                  this.getBannerList();
                }, 1000);
                Filter.reloadLobbyFilter();
              }
            );
             setTimeout(() => {
               res();
             }, 100);
           });
         }
    return (
      <PullToRefresh onRefresh={handleRefresh} pullingContent="" refreshingContent={<div className='pull-loader-cont'><div className="pull-loader"></div></div>}>
            <div className="transparent-header web-container tab-two-height pb0 pick-fantasy-lby">
            <MetaComponent page="lobby" />
              <Filter
                customLeagues={this.state.filterLeagueList}
                leagueList={league_id}
                {...this.props}
                FitlerOptions={FitlerOptions}
                hideFilter={this.hideFilter}
                filterLobbyResults={this.filterLobbyResults}
              ></Filter>
            <div className={bannerLength > 0 ? "" : " "}>
              {bannerLength > 0 && (
                <div
                  className={
                    bannerLength > 0 ? "banner-v pf-topgap animation" : "banner-v"
                  }
                >
                  <div className="banner-container">
                                <Suspense fallback={<div />}>
                                  <ReactSlickSlider settings={PFsettingsBnr}>
                                    {_Map(BannerList, (item, idx) => {
                                      return renderFeaturedBanner(item);
                                    })}
                                  </ReactSlickSlider>
                                </Suspense>
                              </div>
                </div>
              )}
              <div className={`module-header-strip ${bannerLength == 0 ? '' : ''}`}>
                <span>{AppLabels.PICKS_FANTASY}</span>
                <a
                    href
                    onClick={(e) => { this.showDFSHTPModal(e) }}
                >
                    {AppLabels.HOW_TO_PLAY_FREE}
                </a>
            </div>
                <>
                  {WSManager.loggedIn() &&
                    myContestData &&
                    myContestData.length > 0 && (
                      <div className={`my-lobby-fixture-wrap ${bannerLength > 0 ? '' : 'mt0'}`}>
                        <div className="top-section-heading">
                          {AppLabels.MY_CONTEST}
                          <a href onClick={() => this.goToMyContest()}>
                            {AppLabels.VIEW} {AppLabels.All}
                          </a>
                        </div>
                        <PFMyContestSlider
                          FixtureData={myContestData}
                          gotoDetails={this.gotoDetails}
                          getMyLobbyFixturesList={this.getMyLobbyFixturesList}
                          timerCallback={() =>
                            this.timerCompletionCall(myContestData)
                          }
                        />
                      </div>
                    )}
                  <div className="upcoming-lobby-contest pt0">
                    <div className="top-section-heading">
                      {AppLabels.UPCOMING} {AppLabels.MATCHES}
                    </div>
                    <Row className={bannerLength > 0 ? "" : "mt15"}>
                      <Col sm={12}>
                        <Row>
                          <Col sm={12}>
                            <ul className={`collection-list-wrapper lobby-anim ${this.state.sports_id == 0 ? ' featured-enable' : ''}`}>
                              {ContestList.length == 0 &&
                                isListLoading &&
                                ShimmerList.map((item, index) => {
                                  return <LobbyShimmer key={index} />;
                                })}
                              {ContestList.length > 0 &&
                                ContestList.map((item, index) => {
                                  item['game_starts_in'] = parseInt(item.game_starts_in)
                                  return (
                                    <React.Fragment
                                      key={item.collection_master_id}
                                    >
                                        <PFFixtureContest
                                          {...this.props}
                                          sports_id={this.state.sports_id}
                                          onLBClick={(e) => {
                                            e.stopPropagation();
                                            CustomHeader.LBModalShow();
                                          }}
                                          indexKey={item.collection_master_id}
                                          ContestListItem={item}
                                          gotoDetails={this.gotoDetails}
                                          CollectionInfoShow={
                                            this.CollectionInfoShow
                                          }
                                          IsCollectionInfoHide={
                                            this.CollectionInfoHide
                                          }
                                          timerCallback={() =>
                                            this.timerCompletionCall(item)
                                          }
                                        />                                     
                                    </React.Fragment>
                                  );
                                })}
                              {ContestList.length == 0 && !isListLoading && (
                                <NoDataView
                                  BG_IMAGE={Images.no_data_bg_image}
                                  CENTER_IMAGE={Constants.DARK_THEME_ENABLE ? Images.DT_BRAND_LOGO_FULL : Images.NO_DATA_VIEW}
                                  MESSAGE_1={AppLabels.NO_FIXTURES_MSG1}
                                  MESSAGE_2={AppLabels.NO_FIXTURES_MSG2}
                                  onClick_2={this.joinContest}
                                />
                              )}
                            </ul>
                          </Col>
                        </Row>
                      </Col>
                    </Row>
                  </div>
                </>
            </div>
            {dfsHTP && (
              <Suspense fallback={<div />}>
                <PFHTP
                  mShow={dfsHTP}
                  mHide={this.hideDFSHTPModal}
                  isResponsive={isResponsiveModule()}
                />
              </Suspense>
            )}
          </div>
          </PullToRefresh>
    );
  }
}
export default PFLobby;
