import React, { Component, lazy, Suspense } from "react";
import {OverlayTrigger,Tooltip,Table,Button } from "react-bootstrap";
import { AL, AppLabels } from "../../helper/AppLabels";
import { CommonLabels } from "../../helper/AppLabels";
import Images from "../../components/images";
import {getPTTourDetail,getLineupWithScore,callSubmitPickem,submitPTTieBreaker,getPTJoinTour,ptSaveBooster,pickemWeekLeaderbaord,getPTLeaderboard,submitPTTieBreakerWeek } from "../../WSHelper/WSCallings";
import * as WSC from "../../WSHelper/WSConstants";
import { Helmet } from "react-helmet";
import MetaData from "../../helper/MetaData";
import {_times,Utilities, _Map,_isUndefined, _isEmpty,_filter,isResponsiveModule,addOrdinalSuffix,_isNull,formatEntryFee, _debounce,} from "../../Utilities/Utilities";
import CustomHeader from "../../components/CustomHeader";
import {AppSelectedSport,DARK_THEME_ENABLE,CONTEST_UPCOMING,CONTEST_COMPLETED} from "../../helper/Constants";
import { NoDataView } from "../CustomComponent";
import { MomentDateComponent } from "../CustomComponent";
import FieldView from "../../DFS/FieldView/FieldView";
import PTTourQueList from "./PTTourQueList";
import PTContestDetailModal from "./PTContestDetailModal";
import { ConfirmationPopup, ParticipantsModal } from "../../Modals";
import CountdownTimer from "../../views/CountDownTimer";
import Slider from "react-rangeslider";
import "react-rangeslider/lib/index.css";
import WSManager from "../../WSHelper/WSManager";
import PTScoreSelModal from "./PTScoreSelModal";
import WhatsTourModal from "../../Modals/WhatsTourModal";
import { PTFixtureDetailModal } from ".";
import moment from "moment";
import ls from "local-storage";
import TourCardType from "./TourCardType";
import { Trans } from "react-i18next";
import SponsorBanner from "views/SponsorBanner";
import WeeklyLeaderboard from "./WeeklyLeaderboard";
import WeeklyPrizeDistribution from "./WeeklyPrizeDistribution";
import LazyImage from "LazyImage";
import PTPrivateContestModal from "./PTPrivateContestModal";
import { SportsIDs } from "../../JsonFiles";
import PullToRefresh from "react-simple-pull-to-refresh";
const ReactSlickSlider = lazy(() =>import("../CustomComponent/ReactSlickSlider"));
class PTTourDetail extends Component {
  constructor(props) {
    super(props);
    this.sliderRef = React.createRef();
    this.state = {
      detail: [],
      tournamenId: this.props.match.params.tourId,
      selectedTab: CONTEST_UPCOMING,
      fixtureList: [],
      isLoading: false,
      showContestDetail: false,
      detailData: "",
      activeTab: "0",
      showFixDetail: false,
      activeUserDetail: "",
      AllLineUPData: "",
      showFieldView: false,
      activeFix: "",
      perfectScore: "",
      tie_breaker_question: "",
      userTieValue: "",
      reloadList: false,
      realPSSum: 0,
      showConfirmationPopUp: false,
      isSportPredictor: false,
      isSetPredictor: false,
      winGoal: Utilities.getMasterData().pickem_win_goal,
      winTennisCorrect: Utilities.getMasterData().tennis_set_predictor == "1" ? Utilities.getMasterData().tennis_correct_prediction : '0',
      winTennisPlayer: Utilities.getMasterData().tennis_set_predictor == "1" ? Utilities.getMasterData().tennis_winning_player : '0',
      winGoalDiff: Utilities.getMasterData().pickem_win_goal_diff,
      winOnly: Utilities.getMasterData().pickem_win_only,
      maxPredictValue: Utilities.getMasterData().pickem_max_goal,
      showScoreModal: false,
      scorePredictItem: "",
      scorePredictFor: "",
      predictValueArray: [],
      selectedawayScore: "",
      selectedhomeScore: "",
      showTourNew: false,
      UserProfile: ls.get("profile"),
      SelectedFixture: {},
      boosterPosting: false,
      activeWeek: "1",
      weekId: "",
      weekData: [],
      weeklyLBData: [],
      weeklyTab: "0",
      activeWeekData: "",
      activeWeekOverAllP: "",
      weeklyPrizeDShow: false,
      weeklyLBShow: false,
      leaderboardData: [],
      ownList: [],
      showPrivate: false,
      showParticipants: false,
      participantsData: '',
      weeklyDetail: ''
    };

    this.handleChangeCompleteWeekDebounced = _debounce(
      this.handleChangeCompleteWeek.bind(this),
      300,
      { leading: false, trailing: true }); // 500ms delay
  }
  componentDidMount = () => {
    setTimeout(() => {
      sessionStorage.removeItem("lobbyDataItem");
    }, 1000);
    this.callTournamentdeatilApi(true);
  };
  joinTournament = (item) => {
    this.setState({ showContestDetail: false });
    if (WSManager.loggedIn()) {
      let aadharData = ls.get("profile");
      if (Utilities.getMasterData().a_aadhar == "1") {
        if (
          this.props.location.state &&
          this.props.location.state.aadharData &&
          this.props.location.state.aadharData.aadhar_status == "1"
        ) {
          this.setState({
            LobyyData: this.props.location.state
              ? this.props.location.state.itemContest
              : this.state.detail,
            FixtureData: this.props.location.state
              ? this.props.location.state.itemContest
              : this.state.detail,
            showConfirmationPopUp: true,
          });
        } else if (aadharData && aadharData.aadhar_status == "1") {
          this.setState({
            LobyyData: this.state.detail,
            FixtureData: this.state.detail,
            showConfirmationPopUp: true,
          });
        } else {
          this.aadharConfirmation();
        }
      } else {
        this.setState({
          LobyyData: this.props.location.state
            ? this.props.location.state.itemContest
            : this.state.detail,
          FixtureData: this.props.location.state
            ? this.props.location.state.itemContest
            : this.state.detail,
          showConfirmationPopUp: true,
        });
      }
    } else {
      setTimeout(() => {
        this.props.history.push({ pathname: '/signup' })
        Utilities.showToast(AppLabels.Please_Login_Signup_First, 3000);
    }, 10);
    }
  };
  aadharConfirmation = () => {
    if (
      this.props.location.state &&
      this.props.location.state.aadharData.aadhar_status == "0" &&
      this.props.location.state.aadharData.aadhar_id
    ) {
      Utilities.showToast(AL.VERIFICATION_PENDING_MSG, 3000);
      this.props.history.push({ pathname: "/aadhar-verification" });
    } else {
      Utilities.showToast(AL.AADHAAR_NOT_UPDATED, 3000);
      this.props.history.push({ pathname: "/aadhar-verification" });
    }
  };
  ConfirmatioPopUpShow = () => {
    this.setState({
      showConfirmationPopUp: true,
    });
  };
  ConfirmatioPopUpHide = () => {
    this.setState({
      showConfirmationPopUp: false,
    });
  };
  ConfirmEvent = (dataFromConfirmPopUp,context,totalValuForJoin) => {
    this.JoinGameApiCall(dataFromConfirmPopUp,totalValuForJoin);
  };
  JoinGameApiCall = (dataFromConfirmPopUp,totalValuForJoin) => {
    var currentEntryFee = 0;
    currentEntryFee = dataFromConfirmPopUp.entryFeeOfContest;
    if (
      (dataFromConfirmPopUp.FixturedContestItem.currency_type == 2 &&
        parseInt(currentEntryFee) <=
        parseInt(dataFromConfirmPopUp.balanceAccToMaxPercent)) ||
      (dataFromConfirmPopUp.FixturedContestItem.currency_type != 2 &&
        (parseFloat(currentEntryFee) <=
        parseFloat(dataFromConfirmPopUp.balanceAccToMaxPercent) || totalValuForJoin))
    ) {
      this.CallJoinGameApi(dataFromConfirmPopUp);
    } else {
      if (dataFromConfirmPopUp.FixturedContestItem.currency_type == 2) {
        if (Utilities.getMasterData().allow_buy_coin == 1) {
          WSManager.setFromConfirmPopupAddFunds(true);
          WSManager.setContestFromAddFundsAndJoin(dataFromConfirmPopUp);
          WSManager.setPaymentCalledFrom("ContestListing");
          if (Utilities.getMasterData().allow_tp == 1) {
            this.props.history.push({ pathname: "/my-wallet" });
          } else {
            this.props.history.push({
              pathname: "/buy-coins",
              contestDataForFunds: dataFromConfirmPopUp,
              fromConfirmPopupAddFunds: true,
              state: { isFrom: "contestList" },
            });
          }
        } else {
          this.props.history.push({
            pathname: "/earn-coins",
            state: { isFrom: "lineup-flow" },
          });
        }
      } else {
        WSManager.setFromConfirmPopupAddFunds(true);
        WSManager.setContestFromAddFundsAndJoin(dataFromConfirmPopUp);
        WSManager.setPaymentCalledFrom("ContestListing");
        if (Utilities.getMasterData().allow_tp == 1) {
          this.props.history.push({ pathname: "/my-wallet" });
        } else {
          this.props.history.push({
            pathname: "/add-funds",
            contestDataForFunds: dataFromConfirmPopUp,
            fromConfirmPopupAddFunds: true,
            state: { amountToAdd: dataFromConfirmPopUp.AmountToAdd },
          });
        }
      }
    }
  };
  CallJoinGameApi(dataFromConfirmPopUp) {
    let ApiAction = getPTJoinTour;
    let param = {
      tournament_id: dataFromConfirmPopUp.FixturedContestItem.tournament_id,
      device_type: window.ReactNativeWebView
        ? WSC.deviceTypeAndroid
        : WSC.deviceType,
    };
    ApiAction(param).then((responseJson) => {
      if (responseJson.response_code == WSC.successCode) {
        this.callTournamentdeatilApi();
        this.ConfirmatioPopUpHide();
        this.setState({
          lineup_master_idArray: [],
          lineup_master_id: "",
        });
        setTimeout(() => {
          WSManager.googleTrackDaily(WSC.GA_PROFILE_ID, "pickem_contestjoin");
          WSManager.googleTrackDaily(WSC.GA_PROFILE_ID, "pickem_contestjoin");
        }, 300);
        WSManager.clearLineup();
      } else {
        if (
          Utilities.getMasterData().allow_self_exclusion == 1 &&
          responseJson.data &&
          responseJson.data.self_exclusion_limit == 1
        ) {
          this.ConfirmatioPopUpHide();
          this.showUJC();
        } else {
          Utilities.showToast(
            responseJson.global_error != ""
              ? responseJson.global_error
              : responseJson.message,
            2000
          );
        }
      }
    });
  }
  getFixturesForWeek = (data, weekId) => {
    return data.filter((fixture) => fixture.week_id == weekId);
  };
 getCurrentWeek = (responseData) =>{
  const { fixtureList } = this.state;
  let now = moment().utc().local().valueOf();
  if(responseData.week.detail){
    const newState= [...responseData.week.detail].sort(function(a,b){
      return new Date(a.end_date) - new Date(b.end_date);
    });
    for(let i=0;i<newState.length;i++){
      if(newState[i].end_date){
        let date = moment(newState[i].end_date).utc(true).local().valueOf()
        const weekItem =newState[i];
        if(date>=now){
          const weekFixture = this.getFixturesForWeek(fixtureList, weekItem.week_id);
          this.setState(
            {
              activeWeek: weekItem.week,
              weekId: weekItem.week_id,
              weekData: weekFixture,
              activeWeekData: weekItem,
              weeklyTab: 0,
              selectedawayScore : "",
              selectedhomeScore : ""
            ,}, ()=>{
              if(WSManager.loggedIn()){
                this.weeklyLeaderBData(weekItem.week_id);
              }
            }
          );
          break;
        } else {
          if(WSManager.loggedIn()){
                this.weeklyLeaderBData(weekItem.week_id);
          }
          break;
        }
      }
    }
  }
 }
  callTournamentdeatilApi = async (isFirstTime) => {
    const { weekId } = this.state;
    if (ls.get("selectedSports") == null) return;
    this.setState({
      isLoading: true,
    });
    let param = {
      sports_id: ls.get("selectedSports"),
      tournament_id: this.state.tournamenId,
    };
    let apiResponse = await getPTTourDetail(param);
    if (apiResponse) {
      let updatedFixtureList = apiResponse.data.match.map((item) => {
        return item;
      });
      const filteredMatches = apiResponse.data.match.filter((obj) => {
        return (
          obj.status != 2 &&
          obj.status != 4 &&
          Utilities.getFormatedDateTime(Date.now(), "YYYY-MM-DD HH:mm") >=
          Utilities.getFormatedDateTime(
            Utilities.getUtcToLocal(obj.scheduled_date),
            "YYYY-MM-DD HH:mm"
          )
        );
      });
      const filteredWeek =
        (apiResponse.data.is_week == "1" &&
          filteredMatches &&
          filteredMatches.length > 0 &&
          !_isEmpty(apiResponse.data.week) &&
          apiResponse.data.week.detail.find((obj) => {
            return filteredMatches[0].week_id == obj.week_id;
          })) ||
        {};
      let data = apiResponse.data.match;
      let weekID = weekId
        ? weekId
        : filteredMatches && filteredMatches.length > 0
          ? filteredWeek.week_id
          : apiResponse.data.week &&
          apiResponse.data.week.detail &&
          apiResponse.data.week.detail.length > 0 &&
          (!_isEmpty(apiResponse.data.week.detail)
            ? apiResponse.data.week.detail[0].week_id
            : "");
      const weekFixtures = this.getFixturesForWeek(data, weekID);
      ls.set("weekId",weekID)
      this.setState(
        {
          selectedTab:
            apiResponse.data.status == "3"
              ? CONTEST_COMPLETED
              : CONTEST_UPCOMING,
          activeWeekData: weekId
            ? this.state.activeWeekData
            : filteredMatches && filteredMatches.length > 0
              ? filteredWeek
              : apiResponse.data.week.detail && apiResponse.data.week.detail[0],
          activeWeekOverAllP: apiResponse.data.week,
          activeWeek: weekId
            ? this.state.activeWeekData.week
            : filteredMatches && filteredMatches.length > 0
              ? filteredWeek.week
              : "1",
          detail: apiResponse.data,
          fixtureList: updatedFixtureList,
          weekData: weekFixtures,
          isLoading: false,
          perfect_Score: this.handlePerfectScore(
            apiResponse.data.perfect_score || ""
          ),
          tie_breaker_question: this.handlePerfectScore(
            apiResponse.data.tie_breaker_question || ""
          ),
          isSportPredictor:
            apiResponse.data.is_score_predict &&
              apiResponse.data.is_score_predict == 1
              ? true
              : false,
          isSetPredictor:
            apiResponse.data.is_set_prediction &&
              apiResponse.data.is_set_prediction == 1
              ? true
              : false,
              maxPredictValue :( apiResponse.data.is_set_prediction &&
              apiResponse.data.is_set_prediction == 1) ? apiResponse.data.no_of_sets == "5" ? "3" : apiResponse.data.no_of_sets == "3" ? "2" : '' : this.state.maxPredictValue
        },
        () => {
          // if (apiResponse.data.is_week == "1" && WSManager.loggedIn()) {
          //   this.weeklyLeaderBData(weekID);
          // }
          if(WSManager.loggedIn() && apiResponse.data.is_week != "1"){
            this.callLeaderboardApi();
          }
          this.prizepoolSubmition(this.state.perfect_Score);
          if ((this.state.isSportPredictor || this.state.isSetPredictor)) {
            let tmpArray = [];
            for (var i = 0; i <= this.state.maxPredictValue; i++) {
              tmpArray.push(i);
            }
            this.setState({
              predictValueArray: tmpArray,
            });
          }
          this.setState({
            userTieValue: apiResponse.data.tie_breaker_user
              ? apiResponse.data.tie_breaker_user
              : ''
          });
          if(isFirstTime)
          this.getCurrentWeek(apiResponse.data);
        }
      );
    }
  };
  handlePerfectScore = (data) => {
    try {
      return JSON.parse(data);
    } catch {
      return data;
    }
  };
  onTabClick = (selectedTab) => {
    this.setState({ selectedTab: selectedTab, SelectedFixture: {} });
  };
  //----------updateList for pick the winner and predict margin----------------------------
  updateList = (selectedItem, isPickReset) => {
    const { fixtureList, weekData } = this.state;
    let list = selectedItem.week_id == '0' ? [...fixtureList] : [...weekData];
    let templist = list.map(item =>{
      if(item.season_id == selectedItem.season_id){
        let obj={
          ...item,
          ...selectedItem,
          team_id: isPickReset ? null : selectedItem.team_id,
          user_team_id: isPickReset ? '0' : selectedItem.user_team_id,
          is_booster: isPickReset ? '0' : selectedItem.is_booster,
          wicket:isPickReset ? '0' : selectedItem.wicket,
          run:isPickReset ? '0' : selectedItem.run,
          home_count:isPickReset ? '0' : selectedItem.home_count,
          away_count:isPickReset ? '0' : selectedItem.away_count,
        }
        if(isPickReset){
          delete obj.user_team_id
          delete obj.team_id
          // delete obj.is_booster
          // delete obj.away_predict
          // delete obj.home_predict
          // delete obj.run
          // delete obj.wicket
        }
        return obj
      }else{
        return item
      }
    });
    templist = templist.slice().sort((a, b) => {
      if (a.team_id && !b.team_id) return -1;
      if (!a.team_id && b.team_id) return 1;
      return new Date(a.scheduled_date) - new Date(b.scheduled_date);
    });
    this.setState(selectedItem.week_id == '0' ? { fixtureList: [...templist] } : { weekData: [...templist] });
  };
  
  callSubmitPickemHandler = (param, isPickReset, data, type) => {
    if(WSManager.loggedIn()){
      callSubmitPickem(param).then((responseJson) => {
        if (responseJson && responseJson.response_code == WSC.successCode) {
          const updatedFixture =  responseJson.data && responseJson.data.match[0]
        if(updatedFixture){
          this.updateList(updatedFixture,updatedFixture.total_season_count==undefined)
        }
        if (updatedFixture.total_season_count==undefined) {
          Utilities.showToast(AL.YOU_HAVE_WITHDRAWN_YOUR_SELECTION, 2000);
        } else {
          Utilities.showToast(responseJson.message, 2000);
        }
        this.setState({
          SelectedFixture: {},
        });
        // this.callTournamentdeatilApi();
      } else {
        Utilities.showToast(
          responseJson.global_error != ""
            ? responseJson.global_error
            : responseJson.message,
          2000
        );
      }
    });
  }else {
    setTimeout(() => {
      this.props.history.push({ pathname: '/signup' })
      Utilities.showToast(AppLabels.Please_Login_Signup_First, 3000);
  }, 10);
  }
  };
  checkTeamIdInSecondObjects = (data) => {
    const filteredItems = data.filter((item) => item.isPickReset == true);
    return filteredItems;
  };
  optionSelection = (data, optId, isPickReset) => {
    if(WSManager.loggedIn()){
    const updatedWeekData = this.state.weekData.map((item) => {
      return item.season_id == data.season_id
        ?
        { ...item, isPickReset: isPickReset }
        : item;
    });
    this.setState({
      weekData: updatedWeekData
    });
    let param = {
      sports_id: ls.get("selectedSports"),
      tournament_id: this.state.tournamenId,
      user_tournament_id: this.state.detail.user_tournament_id,
      season_id: data.season_id,
      team_id: optId,
      user_team_id: optId,
      score_predict: "0",
      is_set_prediction : "0",
      is_reset: isPickReset ? "1" : 0,
      week_id: data.week_id ? data.week_id : "",
      is_reset_week: "",
    };
    this.callSubmitPickemHandler(param, isPickReset, data, "!margin");
  }else {
    setTimeout(() => {
      this.props.history.push({ pathname: '/signup' })
      Utilities.showToast(AppLabels.Please_Login_Signup_First, 3000);
  }, 10);
  }
  };
  handleSubmitMargin = (data, _sf, isPickReset = false, index, item) => {
    if(WSManager.loggedIn()){
    const params = {
      sports_id: ls.get("selectedSports"),
      tournament_id: this.state.tournamenId,
      user_tournament_id: this.state.detail.user_tournament_id,
      season_id: _sf.season_id,
      team_id: data.team_id,
      run: data.run,
      wicket: data.wicket,
      user_team_id: data.user_team_id || "",
      score_predict: "0",
      is_set_prediction : "0",
      home_predict: "",
      away_predict: "",
      option_id: index,
      is_reset: isPickReset ? "1" : 0,
      week_id: item.week_id ? item.week_id : "",
      is_reset_week: "",
    };
    this.callSubmitPickemHandler(params, isPickReset,_sf);
  }else {
    setTimeout(() => {
      this.props.history.push({ pathname: '/signup' })
      Utilities.showToast(AppLabels.Please_Login_Signup_First, 3000);
  }, 10);
  }
  };
  handleBooster = (boosterItem) => {
    const { detail, fixtureList, weekData } = this.state;
    if(WSManager.loggedIn()){
    if (detail.is_week == "1") {
      if (
        Number(detail.booster_limit) == this.getAppliedWeekBooster() &&
        boosterItem.is_booster != 1
      ) {
        Utilities.showToast(
          <Trans>You have utilised all the available boosters.</Trans>,
          2000
        );
      } else {
        if (_isUndefined(boosterItem.user_team_id) || boosterItem.user_team_id <= "0") {
          Utilities.showToast(
            <Trans>Select your pick before applying Booster.</Trans>,
            2000
          );
          return;
        }
        const param = {
          tournament_id: this.state.tournamenId,
          user_tournament_id: this.state.detail.user_tournament_id,
          user_team_id: boosterItem.user_team_id,
          week_id: boosterItem.week_id ? boosterItem.week_id : "",
        };
        this.setState({ boosterPosting: true });
        ptSaveBooster(param).then(
          ({ message, response_code, data, ...res }) => {
            if (response_code == WSC.successCode) {
              const _fixtureList = _Map(weekData, (fixtureItem) => {
                if (fixtureItem.season_id == boosterItem.season_id) {
                  if (data.status == 1) {
                    return { ...fixtureItem, is_booster: "1" };
                  } else {
                    return { ...fixtureItem, is_booster: "0" };
                  }
                }
                return fixtureItem;
              });
              this.setState(
                {
                  weekData: _fixtureList,
                  boosterPosting: false,
                },
                () => {
                  if (data.status == 1 || boosterItem.is_booster == 0) {
                    Utilities.showToast(
                      <Trans
                        i18nKey="BoosterApplied"
                      />,
                      2000
                    );
                  } else {
                    Utilities.showToast(
                      <Trans
                        i18nKey="BoosterRemoved"
                      />,
                      2000
                    );
                  }
                  // this.callTournamentdeatilApi();
                }
              );
            } else {
              this.setState({ boosterPosting: false });
              Utilities.showToast(message, 2000);
            }
          }
        );
      }
    } else if (
      Number(detail.booster_limit) == this.getAppliedBooster() &&
      boosterItem.is_booster != 1
    ) {
      Utilities.showToast(
        <Trans>You have utilised all the available boosters.</Trans>,
        2000
      );
    } else {
      if (_isUndefined(boosterItem.user_team_id) || boosterItem.user_team_id <= "0") {
        Utilities.showToast(
          <Trans>Select your pick before applying Booster.</Trans>,
          2000
        );
        return;
      }
      const param = {
        tournament_id: this.state.tournamenId,
        user_tournament_id: this.state.detail.user_tournament_id,
        user_team_id: boosterItem.user_team_id,
        season_id: boosterItem.season_id,
      };
      this.setState({ boosterPosting: true });
      ptSaveBooster(param).then(({ message, response_code, data, ...res }) => {
        if (response_code == WSC.successCode) {
          const _fixtureList = _Map(fixtureList, (fixtureItem) => {
            if (fixtureItem.season_id == boosterItem.season_id) {
              if (data.status == 1) {
                return { ...fixtureItem, is_booster: "1" };
              } else {
                return { ...fixtureItem, is_booster: "0" };
              }
            }
            return fixtureItem;
          });
          this.setState(
            {
              fixtureList: _fixtureList,
              boosterPosting: false,
            },
            () => {
              if (data.status == 1 || boosterItem.is_booster == 0) {
                Utilities.showToast(
                  <Trans
                    i18nKey="BoosterApplied"
                  />,
                  2000
                );
              } else {
                Utilities.showToast(
                  <Trans
                    i18nKey="BoosterRemoved"
                    values={{
                      available_booster:
                        Number(detail.booster_limit) - this.getAppliedBooster(),
                    }}
                  />,
                  2000
                );
              }
            }
          );
        } else {
          this.setState({ boosterPosting: false });
          Utilities.showToast(message, 2000);
        }
      });
    }
  }else {
    setTimeout(() => {
      this.props.history.push({ pathname: '/signup' })
      Utilities.showToast(AppLabels.Please_Login_Signup_First, 3000);
  }, 10);
  }
  };
  getAppliedBooster = () => {
    const { fixtureList } = this.state;
    return _filter(fixtureList, (o) => o.is_booster == 1).length;
  };
  getAppliedWeekBooster = () => {
    const { weekData } = this.state;
    return _filter(weekData, (o) => o.is_booster == 1).length;
  };
  timerCompletionCall = (item) => {
    this.setState(
      {
        reloadList: true,
      },
      () => {
        this.setState({
          reloadList: false,
        });
      }
    );
  };
  selectScoreMdl = (isfor, item) => {
    if(WSManager.loggedIn()){
      if (
        this.state.scorePredictItem &&
        this.state.scorePredictItem.season_id &&
        item.season_id != this.state.scorePredictItem.season_id
      ) {
        this.setState({
          selectedhomeScore: "",
          selectedawayScore: "",
        });
      }
      this.setState({
        showScoreModal: true,
        scorePredictItem: item,
        scorePredictFor: isfor,
      });
    }
    else {
      setTimeout(() => {
        this.props.history.push({ pathname: '/signup' })
        Utilities.showToast(AppLabels.Please_Login_Signup_First, 3000);
    }, 10);
    }
  };
  hideScoreMdl = () => {
    this.setState({
      showScoreModal: false,
      scorePredictFor: "",
    });
  };
  userScoreSelection = (item) => {
    let selItemData = this.state.scorePredictItem;
    const { detail } = this.state;
    if((WSManager.loggedIn())){
    if (item == "-") {
      this.setState(
        {
          selectedhomeScore: item,
          selectedawayScore: item,
        },
        () => {
          this.optionScoreSelection();
        }
      );
    } else {
      if(this.state.isSetPredictor){
        if (this.state.scorePredictFor == "home") {
          const autoFillValueThree = item == "0" ? 2 : item == "1" ? 2 : item == "2" ? 1 : '2' 
          const autoFillValueFive = item == "0" ? 3 : item == "1" ? 3 : item == "2" ? 3 : item == "3" ? 2 : '2' 
          this.setState(
            {
              selectedhomeScore: item,
              selectedawayScore: (this.state.selectedhomeScore == "" || this.state.selectedhomeScore == "-") ? detail.no_of_sets == "5" ? autoFillValueFive : autoFillValueThree : this.state.selectedawayScore,
            },
            () => {
              if (
                this.state.selectedawayScore != "" ||
                this.state.selectedawayScore == "0" ||
                (!_isUndefined(selItemData.home_predict) &&
                  selItemData.away_predict != "")
              ) {
                this.optionScoreSelection();
              }
            }
          );
        }
        if (this.state.scorePredictFor == "away") {
          const autoFillValueThree = item == "0" ? 2 : item == "1" ? 2 : item == "2" ? 1 : '2' 
          const autoFillValueFive = item == "0" ? 3 : item == "1" ? 3 : item == "2" ? 3 : item == "3" ? 2 : '2' 
          this.setState(
            {
              selectedawayScore: item,
              selectedhomeScore: (this.state.selectedawayScore == "" || this.state.selectedawayScore == "-") ? detail.no_of_sets == "5" ? autoFillValueFive : autoFillValueThree : this.state.selectedhomeScore,
            },
            () => {
              if (
                this.state.selectedhomeScore != "" ||
                this.state.selectedhomeScore == "0" ||
                (!_isUndefined(selItemData.away_predict) &&
                  selItemData.away_predict != "")
              ) {
                this.optionScoreSelection();
              }
            }
          );
        }
      } else{
        if (this.state.scorePredictFor == "home") {
          this.setState(
            {
              selectedhomeScore: item,
            },
            () => {
              if (
                this.state.selectedawayScore != "" ||
                this.state.selectedawayScore == "0" ||
                (!_isUndefined(selItemData.home_predict) &&
                  selItemData.away_predict != "")
              ) {
                this.optionScoreSelection();
              }
            }
          );
        }
        if (this.state.scorePredictFor == "away") {
          this.setState(
            {
              selectedawayScore: item,
            },
            () => {
              if (
                this.state.selectedhomeScore != "" ||
                this.state.selectedhomeScore == "0" ||
                (!_isUndefined(selItemData.away_predict) &&
                  selItemData.away_predict != "")
              ) {
                this.optionScoreSelection();
              }
            }
          );
        }
      }
    }
    this.hideScoreMdl();
  }else {
    setTimeout(() => {
      this.props.history.push({ pathname: '/signup' })
      Utilities.showToast(AppLabels.Please_Login_Signup_First, 3000);
  }, 10);
  }
  };
  optionScoreSelection = () => {
    const { detail } = this.state;
    if(WSManager.loggedIn()){
    let data = this.state.scorePredictItem;
    let homeScore =
      this.state.selectedhomeScore != "" || this.state.selectedhomeScore == "0"
        ? this.state.selectedhomeScore
        : data.home_predict;
    let awayScore =
      this.state.selectedawayScore != "" || this.state.selectedawayScore == "0"
        ? this.state.selectedawayScore
        : data.away_predict;
    let AwayScore = awayScore;
    let HomeScore = homeScore;
    let teamId =
      parseInt(AwayScore) > parseInt(HomeScore)
        ? data.away_id
        : parseInt(AwayScore) == parseInt(HomeScore)
          ? 0
          : data.home_id;
    let tempData = detail.is_week == "0" ? this.state.fixtureList : this.state.weekData
    let tempArr = tempData.map((item) => {
      if (item.season_id == data.season_id) {
        if (
          awayScore == "-" ||
          homeScore == "-" ||
          this.state.selectedhomeScore == "-" ||
          this.state.selectedawayScore == "-"
        ) {
          this.setState({
            isReset: true,
          });
          let tempObj = item;
          delete tempObj.away_predict;
          delete tempObj.home_predict;
          delete tempObj.editedHome;
          delete tempObj.editedAway;
          return tempObj;
        }
        let tempObj = item;
        tempObj.away_predict = awayScore;
        tempObj.home_predict = homeScore;
        tempObj.editedHome =
          this.state.selectedhomeScore != "" ||
          this.state.selectedhomeScore == "0";
        tempObj.editedAway =
          this.state.selectedawayScore != "" ||
          this.state.selectedawayScore == "0";
        return tempObj;
      }
      return item;
    });
    let param = {
      sports_id: ls.get("selectedSports"),
      tournament_id: this.state.tournamenId,
      user_tournament_id: this.state.detail.user_tournament_id,
      season_id: data.season_id,
      team_id: teamId,
      user_team_id: teamId,
      score_predict: "1",
      is_set_prediction: "1",
      away_predict: awayScore == "-" ? 0 : awayScore,
      home_predict: homeScore == "-" ? 0 : homeScore,
      is_reset: (awayScore == "-" || homeScore == "-") ? 1 : 0,
      week_id: data.week_id,
      is_reset_week: "",
    };
    callSubmitPickem(param).then((responseJson) => {
      if (responseJson && responseJson.response_code == WSC.successCode) {
        let userTeamId = responseJson.data.user_team_id;
        let updatedFixtureList = tempArr.map((item) => {
          if (item.season_id === data.season_id && this.state.isReset) {
            delete item.user_team_id  
            delete item.is_booster 
            delete item.team_id
            this.setState({
              isReset: false,
            });
          } else if (item.season_id === data.season_id) {
            if(detail.is_week == "1"){
            item.team_id = item.home_id;
            }
            item.user_team_id = userTeamId;
          }
          return item;
        });
        const updatedWeekData = this.state.weekData.map((item) => {
          return item.season_id == data.season_id
            ? 
            { ...item, "team_id": '0' }
            : item;
        });        
        updatedFixtureList = updatedFixtureList.slice().sort((a, b) => {
          if (a.team_id && !b.team_id) return -1;
          if (!a.team_id && b.team_id) return 1;
          return new Date(a.scheduled_date) - new Date(b.scheduled_date);
        });

        if(detail.is_week == "1"){
          this.setState({
            showScoreModal: false,
            weekData: updatedFixtureList
          });
        }else{
          this.setState({
            showScoreModal: false,
            fixtureList: updatedFixtureList
          });
        }
        Utilities.showToast(responseJson.message, 2000);
      } else {
        Utilities.showToast(
          responseJson.global_error != ""
            ? responseJson.global_error
            : responseJson.message,
          2000
        );
      }
    });
  }else {
    setTimeout(() => {
      this.props.history.push({ pathname: '/signup' })
      Utilities.showToast(AppLabels.Please_Login_Signup_First, 3000);
  }, 10);
  }
  };
  weeklyleadetboardShow = () => {
    this.setState({ weeklyLBShow: true });
  };
  weekyPrizeDShow = () => {
    this.setState({ weeklyPrizeDShow: true });
  };
  weeklyLBHide = () => {
    this.setState({ weeklyLBShow: false });
  };
  weekyPrizeDHide = () => {
    this.setState({ weeklyPrizeDShow: false });
  };
  renderFixtureView = (fixtureList, isFor) => {
    const {
      isSportPredictor,
      winGoal,
      winGoalDiff,
      winOnly,
      detail,
      predictValueArray,
      selectedawayScore,
      selectedhomeScore,
      scorePredictFor,
      scorePredictItem,
      weeklyLBData,
      activeWeekData,
      activeWeekOverAllP,
      isSetPredictor,
      winTennisPlayer,
      winTennisCorrect
    } = this.state;
    let List =
      isFor == "comp"
        ? fixtureList.filter(
          (obj) =>
            (obj.status == 2 || obj.status == 3 || obj.status == 4) &&
            obj.win_margin.length > 0
        )
        : isFor == "live"
          ? fixtureList.filter(
            (obj) =>
              obj.status != 2 &&
              obj.status != 4 &&
              Utilities.getFormatedDateTime(Date.now(), "YYYY-MM-DD HH:mm ") >=
              Utilities.getFormatedDateTime(
                Utilities.getUtcToLocal(obj.scheduled_date),
                "YYYY-MM-DD HH:mm "
              ) &&
              obj.win_margin.length > 0
          )
          : fixtureList.filter(
            (obj) =>
              obj.status != 2 &&
              obj.status != 4 &&
              Utilities.getFormatedDateTime(Date.now(), "YYYY-MM-DD HH:mm ") <
              Utilities.getFormatedDateTime(
                Utilities.getUtcToLocal(obj.scheduled_date),
                "YYYY-MM-DD HH:mm "
              ) &&
              obj.win_margin.length > 0
          );
    List = isFor == "comp" || isFor == "live" ? List.reverse() : List;
    let fArray = _filter(List, (obj) => {
      return obj.user_team_id && obj.status != 4;
    });
    let fArray1 = _filter(List, (obj) => {
      return !obj.user_team_id || (obj.user_team_id && obj.status == 4);
    });
    let perfect_Score_week = this.handlePerfectScore(
      activeWeekData && activeWeekData.prize_detail
    );
    return (
      <>
        <div
          className={`weekly-laderboard-fixture-container ${detail.is_week == "0" ? " weekly-laderboard-fixture" : ""
            } ${detail.is_predict_margin == "1" || this.state.selectedTab == "1"
              ? "weekly-laderboard-fixture-container-live"
              : ""
            }`}
        >
          <div className={"fixture-view"}>
            {detail.is_week == "1" &&
              weeklyLBData.own &&
              weeklyLBData.own.length != 0 &&
              weeklyLBData.own.is_winner == "1" &&
              isFor == "comp" && (
                <div
                  className={`prize-distribution-section ${weeklyLBData.own.is_winner == "1"
                    ? "prize-distribution-section-winning"
                    : ""
                    }`}
                >
                  <div className="winning-week-text">
                    {weeklyLBData.own.is_winner == "1" ? (
                      <Trans>Congratulations! You Won</Trans>
                    ) : (
                      <Trans>Better Luck Next Time!</Trans>
                    )}
                  </div>
                  <div className="overall-prize-con">
                    <div className="over-all-value winner-text-color">
                      {activeWeekOverAllP.total_real > 0 ? (
                        <>
                          {Utilities.getMasterData().currency_code}{" "}
                          {activeWeekOverAllP.total_real}
                        </>
                      ) : activeWeekOverAllP.total_bonus > 0 ? (
                        <>
                          <i className="icon-bonus" />{" "}
                          {activeWeekOverAllP.total_bonus}
                        </>
                      ) : activeWeekOverAllP.total_coin > 0 ? (
                        <>
                          <LazyImage
                            src={Images.IC_COIN}
                            width="14px"
                            height="20px"
                            alt=""
                          />{" "}
                          {activeWeekOverAllP.total_coin}
                        </>
                      ) : activeWeekOverAllP.total_merchandise &&
                        activeWeekOverAllP.total_merchandise.length > 0 ? (
                        AppLabels.MERCHANDISE
                      ) : (
                        "--"
                      )}
                    </div>
                    <div className="over-all-text">
                      <Trans>Overall Prize</Trans>
                    </div>
                  </div>
                  <div
                    className={`overall-prize-con ${weeklyLBData.own.merchandise &&
                      weeklyLBData.own.merchandise.length >= "15"
                      ? "con-wdh"
                      : ""
                      }`}
                  >
                    <div
                      className={`over-all-value ${weeklyLBData.own.is_winner == "1"
                        ? "winner-text-color"
                        : ""
                        }`}
                    >
                      {weeklyLBData.own.amount > 0 ? (
                        <>
                          {Utilities.getMasterData().currency_code}{" "}
                          {weeklyLBData.own.amount}
                        </>
                      ) : weeklyLBData.own.bonus > 0 ? (
                        <>
                          <i className="icon-bonus" /> {weeklyLBData.own.bonus}
                        </>
                      ) : weeklyLBData.own.coin > 0 ? (
                        <>
                          <LazyImage
                            src={Images.IC_COIN}
                            width="20px"
                            height="20px"
                            alt=""
                          />{" "}
                          {weeklyLBData.own.coin}
                        </>
                      ) : !_isNull(weeklyLBData.own.merchandise) ? (
                        <span
                          className={
                            weeklyLBData.own.merchandise &&
                              weeklyLBData.own.merchandise.length >= "15"
                              ? "winning-small"
                              : ""
                          }
                        >
                          {weeklyLBData.own.merchandise}
                        </span>
                      ) : (
                        "0"
                      )}
                    </div>
                    <div className="over-all-text">
                      {activeWeekData.name} {AppLabels.PRIZE}
                    </div>
                  </div>
                </div>
              )}
            <div
              {...{
                className: `pickem-fixture-list pickem-fixture-list-week ${isResponsiveModule(1)} ${this.state.showScoreModal ? "show_score_modal" : ""
                  } ${detail.is_predict_margin == "1" ? "pickem-fixture-list-predict" : ""}`,
              }}
            >
              {
                !this.state.reloadList && fixtureList.length > 0 ? (
                  <>
                    <div className={`heading-pts-boot-main`}>
                      <div className={`pts-lf ${detail.is_week == "1" && (isFor == "upc" ||
                        isFor == "comp") &&
                        (Number(detail.booster_limit) == 0 || isFor == "comp") ? "uplv-heading-mobile" : ''}`}>
                        {isFor == "upc" && List && List.length > 0 ? (
                          <h2>{AL.UPCOMING}{' '}{AL.MATCHES}</h2>
                        ) : isFor == "live" && List && List.length > 0 ? (
                          <h2>{AL.LIVE}{' '}{AL.MATCHES}</h2>
                        ) : isFor == "comp" && List && List.length > 0 ? (
                          <h2 className={`${'cmt-hd'}`}>{AL.COMPLETED}{' '}{AL.MATCHES}</h2>
                        ) : (
                          ""
                        )}
                        {detail.is_predict_margin == "0" && (isFor == "upc" || isFor == "comp") && List && List.length > 0 && (
                          <>
                            {isSportPredictor ? (
                              <div
                                {...{
                                  className: `point-tbl-rule ${isResponsiveModule(
                                    1
                                  )} ${detail.booster_limit > 0
                                    ? " point-tbl-rule-left"
                                    : ""
                                    }`,
                                }}
                              >
                                <div className="ptr-item">
                                  {AL.PT_PREDICT_TXT1}{" "}
                                  <span className="val">+{winGoal}</span>
                                </div>
                                <div className="ptr-item">
                                  {AL.PT_PREDICT_TXT2}{" "}
                                  <span className="val">+{winGoalDiff}</span>
                                </div>
                                <div className="ptr-item">
                                  {AL.PT_PREDICT_TXT3}{" "}
                                  <span className="val">+{winOnly}</span>
                                </div>
                              </div>
                            ) : isSetPredictor ? (
                              <div
                                {...{
                                  className: `point-tbl-rule ${isResponsiveModule(
                                    1
                                  )} ${detail.booster_limit > 0
                                    ? " point-tbl-rule-left"
                                    : ""
                                    }`,
                                }}
                              >
                                <div className="ptr-item">
                                  {AL.PT_PREDICT_TXT1}{" "}
                                  <span className="val">+{winTennisCorrect}</span>
                                </div>
                                <div className="ptr-item">
                                  <Trans>Winning Player</Trans> 
                                  <span className="val">+{winTennisPlayer}</span>
                                </div>
                              </div>
                            ) : (
                              <div
                                {...{
                                  className: `point-tbl-rule other ${isResponsiveModule(
                                    1
                                  )} ${detail.booster_limit > 0
                                    ? " point-tbl-rule-left"
                                    : ""
                                    }`,
                                }}
                              >
                                {detail.points && isFor == "upc" && (
                                  <>
                                    <div className="ptr-item positive-pts">
                                      <span>{AL.PREDICTION}</span> {AL.CORRECT_TEXT}{" "}
                                      <span className="val">
                                        +{detail.points.correct} {AL.PTS}
                                      </span>
                                    </div>
                                    <div className="ptr-item negtive-pts">
                                      <span>{AL.PREDICTION}</span>{" "}
                                      {AL.INCORRECT_TEXT}{" "}
                                      <span className="val">
                                        -{detail.points.wrong} {AL.PTS}
                                      </span>
                                    </div>
                                  </>
                                )}
                              </div>
                            )}
                          </>
                        )}
                      </div>
                      <div
                        className={`booster-week-container`}
                      >
                        <div>
                          {!this.state.reloadList &&
                            List.length > 0 &&
                            detail.is_predict_margin == "0" &&
                             (
                              <>
                                {isSportPredictor ? (
                                  <div
                                    {...{
                                      className: `pick-info-scr-prd ${isResponsiveModule(
                                        1
                                      )}`,
                                    }}
                                  >
                                    <div className="pick-info-body">
                                      <div className="txt-sc bdr-itm">
                                        <span>{AL.PT_PREDICT_TXT1}</span>
                                        {' '}
                                        <span className="score-txt">
                                          +{winGoal}
                                        </span>
                                      </div>
                                      <div className="txt-sc bdr-itm">
                                        <span>{AL.PT_PREDICT_TXT2}</span>
                                        {' '}
                                        <span className="score-txt">
                                          +{winGoalDiff}
                                        </span>
                                      </div>
                                      <div className="txt-sc bdr-itm">
                                        <span>{AL.PT_PREDICT_TXT3}</span>
                                        {' '}
                                        <span className="score-txt">
                                          +{winOnly}
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                ) : isSetPredictor ?  
                                (
                                  <div
                                    {...{
                                      className: `pick-info-scr-prd ${isResponsiveModule(
                                        1
                                      )}`,
                                    }}
                                  >
                                    <div className="pick-info-body">
                                      <div className="txt-sc bdr-itm">
                                        <span>{AL.PT_PREDICT_TXT1}</span>
                                        {' '}
                                        <span className="score-txt">
                                          +{winTennisCorrect}
                                        </span>
                                      </div>
                                      <div className="txt-sc bdr-itm">
                                        <span><Trans>Winning Player</Trans></span>
                                        {' '}
                                        <span className="score-txt">
                                          +{winTennisPlayer}
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                )
                                : (
                                  <div
                                    {...{
                                      className: `pick-info-sec pick-info-sec-view  ${isResponsiveModule(
                                        1
                                      )}`,
                                    }}
                                  >
                                    {isFor == "upc" && <div className="positive-pts">
                                      <span className="lbl">
                                        {AL.PREDICTION} {" "}
                                        {AL.CORRECT_TEXT}</span> {" "}
                                      <div className="val">
                                        +{detail.points.correct} {AL.PTS}
                                      </div>
                                    </div>}
                                    {isFor == "upc" && <div className="negtive-pts">
                                      <span className="lbl">
                                        {AL.PREDICTION} {" "}
                                        {AL.INCORRECT_TEXT}
                                      </span> {" "}
                                      <div className="val">
                                        -{detail.points.wrong} {AL.PTS}
                                      </div>
                                    </div>}
                                  </div>
                                )}
                              </>
                            )}
                        </div>
                        {!this.state.reloadList && List.length > 0 && (
                          <div className="boster-leaderB-prize-icon">
                            <div>
                              {isFor == "upc" &&
                                isFor != "comp" &&
                                Number(detail.booster_limit) > 0 &&
                                detail.status == "0" && (
                                  <div className="booster-week-view">
                                    <div className="booster-inner">
                                      <div className="two-point">2X</div>
                                      <div className="booster-available-view">
                                        <div className="booster-text">
                                          <Trans>
                                            Booster - Double Your Points
                                          </Trans>
                                        </div>
                                        {detail.is_week == "1" ? (
                                          <div className="available-booster-view">
                                            {Number(detail.booster_limit) -
                                              this.getAppliedWeekBooster()}
                                            /{detail.booster_limit}{" "}
                                            <Trans>available</Trans>
                                          </div>
                                        ) : (
                                          <div className="available-booster-view">
                                            {Number(detail.booster_limit) -
                                              this.getAppliedBooster()}
                                            /{detail.booster_limit}{" "}
                                            <Trans>available</Trans>
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                )}
                              {
                                detail.is_week == "1" && (isFor == "upc" ||
                                  isFor == "comp") &&
                                (Number(detail.booster_limit) == 0 || isFor == "comp") &&
                                <>
                                  {isFor == "upc" && List && List.length > 0 ? (
                                    <h2>{AL.UPCOMING}{' '}{AL.MATCHES}</h2>
                                  ) : isFor == "live" && List && List.length > 0 ? (
                                    <h2>{AL.LIVE}{' '}{AL.MATCHES}</h2>
                                  ) : isFor == "comp" && List && List.length > 0 ? (
                                    <h2 className="">{AL.COMPLETED}{' '}{AL.MATCHES}</h2>
                                  ) : (
                                    ""
                                  )}
                                </>
                              }
                            </div>
                            {WSManager.loggedIn() &&  detail.is_week == "1" &&
                              !this.state.reloadList &&
                              List.length > 0 && (
                                <div className="LB-prize-icon-view">
                                  {(!_isNull(perfect_Score_week) ||
                                    !_isUndefined(perfect_Score_week)) && (
                                      <div
                                        className="prize-lb-view"
                                        onClick={() => this.weeklyleadetboardShow()}
                                      >
                                        <span className="mobile-only">{AL.LEADERBOARD}</span>
                                      </div>
                                    )}
                                    {detail.is_week == "1" && perfect_Score_week &&
                                    <span className="bttm-separator"></span>
                                    }
                                  {perfect_Score_week &&
                                    perfect_Score_week.length > 0 && (
                                      <div
                                        className="prize-lb-view"
                                        onClick={() => this.weekyPrizeDShow()}
                                      >
                                        <span className="mobile-only">{AL.PRIZE}</span>
                                      </div>
                                    )}
                                </div>
                              )}
                          </div>
                        )}
                      </div>
                    </div>
                    {_Map(fArray, (item, idx) => {
                      let sDate = new Date(
                        Utilities.getUtcToLocal(item.scheduled_date)
                      );
                      let game_starts_in = Date.parse(sDate);
                      item["game_starts_in"] = game_starts_in;
                      return (
                        <>
                          <PTTourQueList
                            {...this.props}
                            item={item}
                            isFor={isFor}
                            joinTournament={() => this.joinTournament(item)}
                            optionSelection={this.optionSelection}
                            timerCallback={() => this.timerCompletionCall(item)}
                            detail={this.state.detail}
                            selectScoreMdl={this.selectScoreMdl}
                            selectedawayScore={this.state.selectedawayScore}
                            selectedhomeScore={this.state.selectedhomeScore}
                            activeSeasonId={this.state.scorePredictItem.season_id}
                            scorePredictFor={this.state.scorePredictFor}
                            ScoreModalProps={{
                              list: predictValueArray,
                              selScore:
                                scorePredictFor == "home"
                                  ? selectedhomeScore || ""
                                  : selectedawayScore || "",
                              userScoreSelection: this.userScoreSelection,
                              hideScoreMdl: this.hideScoreMdl,
                              selectedawayScore: selectedawayScore,
                              selectedhomeScore: selectedhomeScore,
                              scorePredictFor: scorePredictFor,
                              scorePredictItem: scorePredictItem,
                              isResponsive: isResponsiveModule(),
                              detail : this.state.detail
                            }}
                            handlePredictFixture={this.handlePredictFixture}
                            SelectedFixture={this.state.SelectedFixture}
                            handleSubmitMargin={this.handleSubmitMargin}
                            handleBooster={this.handleBooster}
                            boosterPosting={this.state.boosterPosting}
                            idx={idx}
                            fxlength={fArray.length}
                          />
                          {idx === fArray.length - 1 && (
                            <div className="pttourquelist-space" />
                          )}
                        </>
                      );
                    })}
                    {_Map(fArray1, (item, idx) => {
                      let sDate = new Date(
                        Utilities.getUtcToLocal(item.scheduled_date)
                      );
                      let game_starts_in = Date.parse(sDate);
                      item["game_starts_in"] = game_starts_in;
                      return (
                        <>
                          <PTTourQueList
                            {...this.props}
                            item={item}
                            isFor={isFor}
                            joinTournament={() => this.joinTournament(item)}
                            optionSelection={this.optionSelection}
                            timerCallback={() => this.timerCompletionCall(item)}
                            detail={this.state.detail}
                            selectScoreMdl={this.selectScoreMdl}
                            selectedawayScore={this.state.selectedawayScore}
                            selectedhomeScore={this.state.selectedhomeScore}
                            activeSeasonId={this.state.scorePredictItem.season_id}
                            scorePredictFor={this.state.scorePredictFor}
                            ScoreModalProps={{
                              list: predictValueArray,
                              selScore:
                                scorePredictFor == "home"
                                  ? selectedhomeScore || ""
                                  : selectedawayScore || "",
                              userScoreSelection: this.userScoreSelection,
                              hideScoreMdl: this.hideScoreMdl,
                              selectedawayScore: selectedawayScore,
                              selectedhomeScore: selectedhomeScore,
                              scorePredictFor: scorePredictFor,
                              scorePredictItem: scorePredictItem,
                              isResponsive: isResponsiveModule(),
                              detail : this.state.detail
                            }}
                            handlePredictFixture={this.handlePredictFixture}
                            SelectedFixture={this.state.SelectedFixture}
                            handleSubmitMargin={this.handleSubmitMargin}
                            handleBooster={this.handleBooster}
                            boosterPosting={this.state.boosterPosting}
                            idx={idx}
                            fxlength={fArray1.length}
                          />
                          {idx === fArray1.length - 1 && (
                            <div className="pttourquelist-space" />
                          )}
                        </>
                      );
                    })}
                  </>
                ) : (
                  <>
                    <div
                      className={`no-data-view-week ${detail.is_week == "1" ? " no-data-view-week2" : ""
                        }`}
                    >
                      <div className="no-data-text">
                        {this.state.selectedTab == "0" ? (
                          <Trans>
                            Oops! You missed. All fixtures are either live or
                            completed.
                          </Trans>
                        ) : this.state.selectedTab == "1" ? (
                          <Trans>No matches are being played currently</Trans>
                        ) : (
                          <Trans>You haven't joined any predictions</Trans>
                        )}
                      </div>
                      <LazyImage src={Images.NEW_NO_DATA_FULL} />
                    </div>
                    <NoDataView
                      BG_IMAGE={Images.no_data_bg_image}
                      CENTER_IMAGE={
                        DARK_THEME_ENABLE
                          ? Images.DT_BRAND_LOGO_FULL
                          : Images.NO_DATA_VIEW
                      }
                      MESSAGE_1={
                        this.state.selectedTab == "0" ? (
                          <Trans>
                            Oops! You missed. All fixtures are either live or
                            completed.
                          </Trans>
                        ) : this.state.selectedTab == "1" ? (
                          <Trans>No matches are being played currently</Trans>
                        ) : (
                          <Trans> You haven't joined any predictions</Trans>
                        )
                      }
                    />
                  </>
                )}
            </div>
          </div>
        </div>
      </>
    );
  };
  ContestDetailShow = (data, activeTab, event) => {
      event.stopPropagation();
      event.preventDefault();
      this.setState({
        showContestDetail: true,
        detailData: data,
        activeTab: activeTab,
      });
  };
  ContestDetailHide = () => {
    this.setState({
      showContestDetail: false,
    });
  };
  bannerImg = (data) => {
    try {
      return JSON.parse(data);
    } catch {
      return data;
    }
  };
  renderBannerSection = (banner_images) => {
    let bannImg = this.bannerImg(banner_images);
    var settings = {
      touchThreshold: 10,
      variableWidth: false,
      initialSlide: 0,
      dots: false,
      autoplay: true,
      autoplaySpeed: 2500,
      ...(isResponsiveModule() ? {
          slidesToShow:  3,
          slidesToScroll: 1,
          infinite: bannImg.length > 2 ? true : false,
          responsive: [
              {
                  breakpoint: 1024, 
                  settings: {
                      slidesToShow: 2,
                      slidesToScroll: 1,
                  },
              },
              {
                  breakpoint: 768, 
                  settings: {
                      slidesToShow: 1,
                      slidesToScroll: 1,
                      infinite: true,
                  },
              },
          ]
      } : {
          slidesToShow: 1,
          slidesToScroll: 1
      })
  };
    if (bannImg.length > 0) {
      return (
        <div className="banner-sec">
          <Suspense fallback={<div />}>
            <ReactSlickSlider settings={settings}>
              {bannImg.map((item, idx) => {
                return (
                  <div
                    className={`bann-item ${bannImg.length == 1 ? " single-ban" : ""
                      }`}
                  >
                    <div className="bann-inn">
                      <LazyImage src={Utilities.getPickemTour(item)} alt="" />
                    </div>
                  </div>
                );
              })}
            </ReactSlickSlider>
          </Suspense>
        </div>
      );
    } else {
      return <></>;
    }
  };
  openFixDetail = (item, name) => {
    this.setState({
      showFixDetail: true,
      activeUserDetail: item,
      weeklyDetail : name
    });
  };
  hideFixDetail = () => {
    this.setState({
      showFixDetail: false,
      activeUserDetail: "",
      showFieldView: false,
    });
  };
  showFieldView = (item) => {
    let teamname = item.name.split(" vs ");
    item["home"] = teamname[0];
    item["away"] = teamname[1];
    let param = {
      lineup_master_contest_id: item.lmc_id,
      sports_id: ls.get("selectedSports"),
    };
    let apiCall = getLineupWithScore;
    apiCall(param).then((responseJson) => {
      if (responseJson.response_code == WSC.successCode) {
        this.setState(
          {
            AllLineUPData: responseJson.data,
          },
          () => {
            this.setState({
              showFieldView: true,
              activeFix: item,
            });
          }
        );
      }
    });
  };
  hideFieldView = () => {
    this.setState({
      showFieldView: false,
      activeFix: "",
    });
  };
  tieBreakerChange = (rangeValue) => {
    if (this.state.detail.user_tournament_id <= 0) {
      this.setState({
        userTieValue: "",
      });
    } else {
      this.setState({
        userTieValue: rangeValue,
      });
    }
  };
  handleChangeComplete = () => {
    let param = {
      tournament_id: this.state.tournamenId,
      user_tournament_id: this.state.detail.user_tournament_id,
      answer: this.state.userTieValue,
    };
    submitPTTieBreaker(param).then((responseJson) => {
      if (responseJson && responseJson.response_code == WSC.successCode) {
        Utilities.showToast(responseJson.message, 2000);
        this.callTournamentdeatilApi();
      } else {
        Utilities.showToast(
          CommonLabels.JOIN_THE_TOURNAMENT_TO_PREDICT_ANSWER,
          2000
        );
      }
    });
  };
  prizeDetail = (data) => {
    try {
      return JSON.parse(data);
    } catch {
      return data;
    }
  };
  showPrizePool = (detail) => {
    let newPrizeDistributionList = this.prizeDetail(detail.prize_detail);
    let prizeItem = newPrizeDistributionList[0];
    return (
      <>
        {prizeItem.prize_type == 0 ? (
          <i style={{ display: "inlineBlock" }} className="icon-bonus"></i>
        ) : prizeItem.prize_type == 1 || prizeItem.prize_type == 4 ? (
          <>{Utilities.getMasterData().currency_code}</>
        ) : prizeItem.prize_type == 2 ? (
          <LazyImage
            style={{ position: "relative", top: "-1px" }}
            src={Images.IC_COIN}
            width="10px"
            height="10px"
          />
        ) : (
          <></>
        )}{" "}
        {prizeItem.amount}
      </>
    );
  };
  prizepoolSubmition = (perfectScore) => {
    let realPrize = 0;
    _Map(perfectScore, (score, indx) => {
      if (
        (score.correct == "jackpot" ||
          this.state.detail.match.length > parseInt(score.correct)) &&
        score.prize_type == 1
      ) {
        realPrize = parseInt(realPrize) + parseInt(score.amount);
      }
    });
    this.setState({
      realPSSum: realPrize,
    });
  };
  showWhatsTour = () => {
    this.setState({
      showTourNew: true,
    });
  };
  closeTourNew = () => {
    this.setState({
      showTourNew: false,
    });
  };
  handleJson = (data) => {
    try {
      return JSON.parse(data);
    } catch {
      return data;
    }
  };
  getPrizeForRank = (rank, _prize) => {
    const prize_detail = this.handleJson(_prize);
    const sortedData =
      prize_detail &&
      prize_detail.sort((a, b) => parseInt(a.min) - parseInt(b.min));
    const prize =
      sortedData &&
      sortedData.find((prize) => {
        const minRank = parseInt(prize.min);
        const maxRank = parseInt(prize.max);
        return rank >= minRank && rank <= maxRank;
      });
    return prize ? (
      <>
        {((prize && prize.amount > 0) || (prize && prize.prize_type == 3)) && (
          <div className="cell">
            {rank == 1 && (
              <LazyImage className="first-img" src={Images.PRIZE_BADGE_IMG} alt="" />
            )}
            <div className="lbl">
              {addOrdinalSuffix(rank)} {AL.PRIZE}
            </div>

            {prize && prize.prize_type == 0 ? (
              <div className="val">
                <i
                  className="icon-bonus"
                  style={{ position: "relative", bottom: "2px" }}
                ></i>{" "}
                {prize && formatEntryFee(prize.amount)}
              </div>
            ) : prize && prize.prize_type == 1 ? (
              <div className="val">
                {Utilities.getMasterData().a_free_to_play == "1" ? (
                  <LazyImage src={Images.IC_COIN} width="15px" height="15px" />
                ) : (
                  Utilities.getMasterData().currency_code
                )}{" "}
                {prize && formatEntryFee(prize.amount)}
              </div>
            ) : prize && prize.prize_type == 2 ? (
              <div className="val">
                <LazyImage
                  style={{ marginTop: "-3px" }}
                  src={Images.IC_COIN}
                  width="14px"
                  height="14px"
                />{" "}
                {prize && formatEntryFee(prize.amount)}
              </div>
            ) : prize && prize.prize_type == 3 ? (
              <div className="val">{prize && prize.amount}</div>
            ) : prize && prize.prize_type == 4 ? (
              <div className="val">
                {Utilities.getMasterData().a_free_to_play == "1" ? (
                  <LazyImage src={Images.IC_COIN} width="15px" height="15px" />
                ) : (
                  Utilities.getMasterData().currency_code
                )}{" "}
                {prize && prize.amount}
              </div>
            ) : (
              "--"
            )}
          </div>
        )}
      </>
    ) : null;
  };
  sumOfScores = (matchData = []) => {
    return (
      matchData.reduce((sum, match) => sum + parseFloat(match.score), 0) || null
    );
  };
  handlePredictFixture = (data, team_id, season_id, fix) => {
    if(WSManager.loggedIn()){
    if (
      this.state.SelectedFixture.season_id == season_id &&
      this.state.SelectedFixture.team_id == team_id
    ) {
      this.setState({
        SelectedFixture: {},
      });
    } else {
      if (fix == "home") {
        this.setState({
          SelectedFixture: {
            team: data.home,
            team_id: data.home_id,
            team_name: data.home_name,
            season_id: season_id,
          },
        });
      } else {
        this.setState({
          SelectedFixture: {
            team: data.away,
            team_id: data.away_id,
            team_name: data.away_name,
            season_id: season_id,
          },
        });
      }
    }
  }else{
    setTimeout(() => {
      this.props.history.push({ pathname: '/signup' })
      Utilities.showToast(AppLabels.Please_Login_Signup_First, 3000);
  }, 10);
  }
  };
  backBtn() {
    if (window.location.href.includes("league") || this.state.detail.is_private == "1") {
      this.props.history.push(
        "/lobby/pickem-tournament#" +
        Utilities.getSelectedSportsForUrl()
          .toLowerCase()
          .trim() +
        "#pickem-tournament"
      );
    } else {
      this.props.history.goBack();
    }
  }
  gameWeekSelect = (item) => {
    const { fixtureList } = this.state;
    const weekFixture = this.getFixturesForWeek(fixtureList, item.week_id);
    this.setState(
      {
        activeWeek: item.week,
        weekId: item.week_id,
        weekData: weekFixture,
        activeWeekData: item,
        weeklyTab: 0,
        selectedawayScore : '',
        selectedhomeScore : ''
      },
      // () => this.callTournamentdeatilApi()
    );
    if(WSManager.loggedIn()){
      this.weeklyLeaderBData(item.week_id);
    }
  };
  weeklyLeaderBData = async (id) => {
    let param = {
      week_id: id,
      tournament_id: this.state.tournamenId,
    };
    let apiResponse = await pickemWeekLeaderbaord(param);
    if (apiResponse) {
      let data = apiResponse.data;
      this.setState({
        weeklyLBData: data,
      });
    }
  };
  tabHandle = (value) => {
    this.setState({
      weeklyTab: value,
    });
  };
  callLeaderboardApi = async () => {
    const { detail } = this.state;
    if (ls.get("selectedSports") == null) return;
    this.setState({ isLoaderShow: true });
    let param = {
      sports_id: ls.get("selectedSports"),
      tournament_id: detail.tournament_id,
      page_size: 10,
      page_no: 1,
    };
    let apiResponse = await getPTLeaderboard(param);
    if (apiResponse) {
      let data = apiResponse.data;
      let OwnData = [];
      if (data.own) {
        OwnData.push(data.own);
      }
      const filteredUsers = data.users.filter(
        user => !OwnData.some(own => own.user_tournament_id == user.user_tournament_id)
    ); 
      this.setState({
        leaderboardData: filteredUsers,
        ownList: OwnData,
      });
    }
  };
  gotoPrivateContest = () => {
    if (WSManager.loggedIn()) {
    if (!ls.get("PTPCBool")) {
      ls.set("PTPCBool", true);
      this.showPrivateModal();
    } else {
      this.props.history.push({
        pathname: "/pickem-tournament-create",
        state: this.state.tournamenId,
      });
    }
  } setTimeout(() => {
    this.props.history.push({ pathname: '/signup' })
    Utilities.showToast(AL.Please_Login_Signup_First, 3000);
}, 10);
  };
  showPrivateModal = () => {
    this.setState({
      showPrivate: true,
    });
  };
  hidePrivateModal = () => {
    this.setState({
      showPrivate: false,
    });
  };
  wicketRunOption = (toss_data, obj, item) => {
    if (obj.team_id == toss_data.winner) {
      if (toss_data.decision == "1" && obj.run == item.run) {
        return (
          <>
            {item.team_id == item.home_id ? item.home : item.team_id == item.away_id ? item.away : ''}{' '} win by {' '}
            <Trans
              i18nKey="runText"
              values={{ run: obj.run }}
            />
          </>
        );
      } else if (toss_data.decision == "2" && obj.wicket == item.wicket) {
        return (
          <>
            {item.team_id == item.home_id ? item.home : item.team_id == item.away_id ? item.away : ''}{' '} win by {' '}
            <Trans
              i18nKey="wicketText"
              values={{ wicket: obj.wicket }}
            />
          </>
        );
      }
    } else {
      if (toss_data.decision == "1" && obj.wicket == item.wicket) {
        return (
          <>
            {item.team_id == item.home_id ? item.home : item.team_id == item.away_id ? item.away : ''}{' '} win by {' '}
            <Trans
              i18nKey="wicketText"
              values={{ wicket: obj.wicket }}
            />
          </>
        );
      } else if (toss_data.decision == "2" && obj.run == item.run) {
        return (
          <>
            {item.team_id == item.home_id ? item.home : item.team_id == item.away_id ? item.away : ''}{' '} win by {' '}
            <Trans
              i18nKey="runText"
              values={{ run: obj.run }}
            />
          </>
        );
      }
    }
  };
  getLastName(fullName) {
    if (!fullName) return "";
    const cleanName = fullName.replace(/-/g, " "); 
    const parts = cleanName.trim().split(" "); 
    const lastName = parts[parts.length - 1].trim();
    return lastName.charAt(0).toUpperCase() + lastName.slice(1).toLowerCase(); 
}
  renderFixtureViewLive = (fixtureList, isFor) => {
    const { detail
    } = this.state;
    let List =
      isFor == "comp"
        ? fixtureList.filter(
          (obj) =>
            (obj.status == 2 || obj.status == 3 || obj.status == 4) &&
            obj.win_margin.length > 0
        )
        : isFor == "live"
          ? fixtureList.filter(
            (obj) =>
              obj.status != 2 &&
              obj.status != 4 &&
              Utilities.getFormatedDateTime(Date.now(), "YYYY-MM-DD HH:mm ") >=
              Utilities.getFormatedDateTime(
                Utilities.getUtcToLocal(obj.scheduled_date),
                "YYYY-MM-DD HH:mm "
              ) &&
              obj.win_margin.length > 0
          )
          : fixtureList.filter(
            (obj) =>
              obj.status != 2 &&
              obj.status != 4 &&
              Utilities.getFormatedDateTime(Date.now(), "YYYY-MM-DD HH:mm ") <
              Utilities.getFormatedDateTime(
                Utilities.getUtcToLocal(obj.scheduled_date),
                "YYYY-MM-DD HH:mm "
              ) &&
              obj.win_margin.length > 0
          );
    List = isFor == "comp" || isFor == "live" ? List.reverse() : List;
    let fArray = _filter(List, (obj) => {
      return obj.user_team_id && obj.status != 4;
    });
    let only_live_settings = {
      touchThreshold: 10,
      infinite: false,
      slidesToScroll: 1,
      slidesToShow: 3,
      variableWidth: false,
      initialSlide: 0,
      dots: false,
      autoplay: false,
      centerMode: false,
      centerPadding: 5,
      arrows: true,
      responsive: [
        {
          breakpoint: 767,
          settings: {
            slidesToShow: 1,
            variableWidth: true,
            initialSlide: 0,
            className: "center",
          },
        },
        {
          breakpoint: 500,
          settings: {
            variableWidth: true,
            slidesToShow: 1,
            initialSlide: 0,
            className: "center",
          },
        },
        {
          breakpoint: 360,
          settings: {
            variableWidth: true,
            slidesToShow: 1,
            initialSlide: 0,
            className: "center",
          },
        },
      ],
    };
    return (
      <>
        {fArray && fArray.length > 0 &&
          <div className="only-live-contest-view pickem-only-live-contest">
            <div className="only-live-contest-text">
              <div className="txt-my-joined">
                <Trans>Live Matches</Trans>
              </div>
            </div>
            <div className="only-live-rgt-contest">
              <ReactSlickSlider settings={only_live_settings}>
                {_Map(fArray, (item, idx) => {
                  const toss_data = this.handlePerfectScore(item.toss_data)
                  const win_margin = this.handlePerfectScore(item.win_margin)
                  return (
                    <div className={`live-item-grp ${fArray && fArray.length == "1" ? " live-item-grp-single" : ""}`} key={idx}>
                      <div className="lv-time-comp-view">
                        <div className="lv-live-view">
                          <span className="lv-tag">{AL.LIVE}</span>
                          <div className={`arrow-container `}>
                            <i className="icon-arrow-right iocn-first"></i>
                            <i className="icon-arrow-right iocn-second"></i>
                            <i className="icon-arrow-right iocn-third"></i>
                          </div>
                        </div>
                      </div>
                      <div className="lv-team-flag">
                        <LazyImage className='lv-img-ngt' src={item.home_flag == "flag_default.jpg" ? Images.DEFAULT_FLAG_IMG : item.home_flag ? Utilities.teamFlagURL(item.home_flag) : Images.NODATA} alt="" />
                        <LazyImage className='lv-img-ngt lv-away-img' src={item.away_flag == "flag_default.jpg" ? Images.DEFAULT_FLAG_IMG : item.away_flag ? Utilities.teamFlagURL(item.away_flag) : Images.NODATA} alt="" />
                      </div>
                      <div className="lv-bttm-group">
                        <div className={` ${AppSelectedSport == SportsIDs.tennis ? " lv-team-name-tennis" : ' lv-team-name'}`}>
                          <div className="lv-team lf">{AppSelectedSport == SportsIDs.tennis ? this.getLastName(item.home) : item.home}</div>
                          <span className="lv-vs">{AppLabels.VS}</span>
                          <div className="lv-team rf">{AppSelectedSport == SportsIDs.tennis ? this.getLastName(item.away) : item.away}</div>
                        </div>
                        <div className="lv-status">
                          {item.team_id && detail.is_score_predict == "0" && detail.is_predict_margin == "0" && detail.is_set_prediction == "0" && <div className="lv-font-size">
                            {AppLabels.YOUR_PICK} <span>{(item.team_id == item.home_id) ? AppSelectedSport == SportsIDs.tennis ? this.getLastName(item.home) : item.home : (item.team_id == item.away_id) ? AppSelectedSport == SportsIDs.tennis ? this.getLastName(item.away) : item.away : <Trans>Draw</Trans>}</span>
                          </div>}
                          {item.team_id && detail.is_predict_margin == "1" && <div className="lv-font-size">
                            {
                              _Map(win_margin[item.team_id], (obj, k) => {
                                return (
                                  <div>
                                    {
                                      !_isNull(toss_data) ?
                                        this.wicketRunOption(toss_data, obj, item)
                                        :
                                        (obj.run == item.run && obj.wicket == item.wicket) &&
                                        <>
                                          {item.team_id == item.home_id ? item.home : item.team_id == item.away_id ? item.away : ''}{' '} win by {' '}
                                          <Trans i18nKey="winMarginItem"
                                            values={{
                                              team_name: this.state.SelectedFixture.team,
                                              run: obj.run,
                                              wicket: obj.wicket,
                                            }} />
                                        </>
                                    }
                                  </div>
                                );
                              })
                            }
                          </div>}
                          {(detail.is_score_predict == "1" || detail.is_set_prediction == "1") && item.home_predict && item.away_predict && <div className="lv-font-size">
                            {item.home_predict}{' '}{AppLabels.VS}{' '}{item.away_predict}
                          </div>}
                          {!item.team_id &&
                            <span className='lv-font-size lv-dna'>{AL.YOU_DID_NOT_ATTEMPT}</span>}
                        </div>
                        {item.total_season_count && item.total_season_count > 0 && (detail.is_score_predict == "0" && detail.is_set_prediction == "0") && <div className={item.total_season_count && item.total_season_count > 0 && (detail.is_score_predict == 0 && detail.is_set_prediction == "0") ? "lv-font-size lv-participants" : " lv-part"}
                          onClick={item.total_season_count && item.total_season_count > 0 && (detail.is_score_predict == 0 && detail.is_set_prediction == "0") ? () => this.showParticipantsModal(item) : ''}
                        >
                          {item.total_season_count ? item.total_season_count : 0} {AL.PARTICIPANTS}
                        </div>}
                        {item.total_season_count && item.total_season_count > 0 && (detail.is_score_predict == "1" || detail.is_set_prediction == "1") && <div className={item.total_season_count && item.total_season_count > 0 && (detail.is_score_predict == "1" || detail.is_set_prediction == "1") ? "score-predcition-joined" : " lv-part"} 
                        >
                          {item.total_season_count ? item.total_season_count : 0} <Trans>User(s) Joined</Trans>
                        </div>}
                      </div>
                    </div>
                  )
                })}
              </ReactSlickSlider>
            </div>
          </div>
        }
      </>
    );
  };
  showParticipantsModal = (item) => {
    if (item.total_season_count && item.total_season_count > 0) {
      this.setState({ showParticipants: !this.state.showParticipants, participantsData: item })
    } else {
      Utilities.showToast(CommonLabels.NO_PARTICIPATION_TEXT, 2000);
    }
  }
  tieBreakerChangeWeek = (rangeValue) => {
    const { activeWeekData } = this.state;
    if (this.state.detail.user_tournament_id > 0) {
      const updatedWeekData = {
        ...activeWeekData,
        tie_breaker_user: rangeValue
      };
      this.setState({ activeWeekData: updatedWeekData });
    }
  };
  handleChangeCompleteWeek = () => {
    const { activeWeekData } = this.state;
    let param = {
      tournament_id: this.state.tournamenId,
      user_tournament_id: this.state.detail.user_tournament_id,
      answer: activeWeekData.tie_breaker_user,
      week_id: activeWeekData.week_id
    };
      submitPTTieBreakerWeek(param).then((responseJson) => {
        if (responseJson && responseJson.response_code == WSC.successCode) {
          Utilities.showToast(responseJson.message, 2000);
          // this.callTournamentdeatilApi();
        } else {
          Utilities.showToast(
            CommonLabels.JOIN_THE_TOURNAMENT_TO_PREDICT_ANSWER,
            2000
          );
        }
      });
    // }
  };
   handleRefresh = () => {
          return new Promise(res => {
             this.callTournamentdeatilApi()
            setTimeout(() => {
              res();
            }, 100);
          });
        }
  getFontSize = (length) => {
    if (length > 6) return {fontSize: '11px'};
    if (length > 4) return {fontSize: '13px'};
    if (length > 2) return {fontSize: '15px'};
    return {fontSize: '24px'};
  };
  render() {
    const {
      detail,
      fixtureList,
      showContestDetail,
      activeTab,
      tie_breaker_question,
      activeUserDetail,
      AllLineUPData,
      showFieldView,
      activeFix,
      perfect_Score,
      userTieValue,
      realPSSum,
      showConfirmationPopUp,
      winGoal,
      winGoalDiff,
      winOnly,
      isSportPredictor,
      showScoreModal,
      predictValueArray,
      selectedawayScore,
      selectedhomeScore,
      scorePredictFor,
      scorePredictItem,
      showTourNew,
      showFixDetail,
      activeWeek,
      weekData,
      weeklyLBShow,
      weeklyPrizeDShow,
      ownList,
      leaderboardData,
      weeklyTab,
      weeklyLBData,
      activeWeekData,
      showParticipants,
      participantsData,
      isLoading,
      UserProfile
    } = this.state;
    let sDate = new Date(Utilities.getUtcToLocal(detail.start_date));
    let game_starts_in = Date.parse(sDate);
    detail["game_starts_in"] = game_starts_in;
    const HeaderOption = {
      back: true,
      hideShadow: true,
      isPrimary: DARK_THEME_ENABLE ? false : true,
      notification: false,
      tourData: detail,
      isFrom: "PTDetail",
    };
    let userJackpotPrize = this.prizeDetail(detail.user_perfect_score_data);
    let isUpcoming =
      Utilities.getFormatedDateTime(Date.now(), "YYYY-MM-DD HH:mm ") <
        Utilities.getFormatedDateTime(
          Utilities.getUtcToLocal(detail.start_date),
          "YYYY-MM-DD HH:mm "
        )
        ? true
        : false;
    let perfect_score_data =
      detail && detail.prize_detail && JSON.parse(detail.prize_detail);
    let week_setting = {
      touchThreshold: 10,
      infinite: false,
      slidesToScroll: 1,
      slidesToShow: 6,
      variableWidth: false,
      initialSlide: 0,
      dots: false,
      autoplay: false,
      centerMode: false,
      centerPadding: 5,
      arrows: true,
      focusOnSelect: true,      
       ...(isResponsiveModule() ? {
                         slidesToShow: 6,
                         slidesToScroll: 1,
                         responsive: [
                             {
                                 breakpoint: 1024, 
                                 settings: {
                                     slidesToShow: 2,
                                     slidesToScroll: 1,
                                 },
                             },
                             {
                                 breakpoint: 768, 
                                 settings: {
                                     slidesToShow: 3,
                                     slidesToScroll: 1,
                                     infinite: true,
                                 },
                             },
                         ]
                     } : {
                         slidesToShow: 2,
                         slidesToScroll: 1
                     }),
                     responsive: [
                         {
                             breakpoint: 767,
                             settings: {
                                 slidesToShow: 3.2,
                             }
                         },
                     ]
    };

    let perfect_Score_week = this.handlePerfectScore(
      activeWeekData && activeWeekData.prize_detail
    );
    const weeklyTieBraker = (detail.is_week == '1' && activeWeekData && activeWeekData.is_tie_breaker == "1") ? JSON.parse(activeWeekData.tie_breaker_question) : ""
    const isTeamIdPresent = detail.is_week == '1' && weekData.some(match => match.team_id);
    return (
      <div className="web-container web-container-fixed dfs-tour-container pickem dfs-detail-wrap pickem-dfs-wrap pickem_value">
        <Helmet titleTemplate={`${MetaData.template} | %s`}>
          <title>{MetaData.DFSTourList.title}</title>
          <meta name="description" content={MetaData.DFSTourList.description} />
          <meta name="keywords" content={MetaData.DFSTourList.keywords}></meta>
        </Helmet>
        <CustomHeader {...this.props} HeaderOption={HeaderOption} />
        <div
          {...{ className: `tour-backheader mt-3 ${isResponsiveModule(1)}` }}
        >
          <div className="row">
            <div className="col">
              <div className="backheader-lft">
                <button
                  className="btn btn-back-custom btn-rounded"
                  onClick={() => {
                    this.backBtn();
                  }}
                >
                  <Trans>Back</Trans>
                </button>

                <div className="tour-back-title">
                  {this.state.detail.name ? detail.name : AL.TOURNAMENT}
                </div>
                <div class="tour-status-wrap">
                  {detail.status == 3 ? (
                    <div {...{ className: `tour-status comp` }}>
                      <Trans>Completed</Trans>
                    </div>
                  ) : (
                    <>
                      {Utilities.getFormatedDateTime(
                        Date.now(),
                        "YYYY-MM-DD HH:mm "
                      ) >
                        Utilities.getFormatedDateTime(
                          Utilities.getUtcToLocal(detail.start_date),
                          "YYYY-MM-DD HH:mm "
                        ) && (
                          <div {...{ className: `tour-status live-tg-lg live` }}>
                            <div className="dot"></div> <Trans>Live</Trans>
                          </div>
                        )}
                    </>
                  )}
                </div>
                <div className="tt-tour-date line">
                  {" "}
                  {moment(detail.start_date).format("DD MMM")}
                  {" - "}
                  {moment(detail.end_date).format("DD MMM")}
                </div>
              </div>
            </div>
            <div className="col-auto main-action-wrap">
              {<a
                className='none-line'
                onClick={(e) => this.ContestDetailShow(detail, "1", e)}
              >
                {CommonLabels.TOURNAMENT_RULES}
              </a>}
            </div>
          </div>
        </div>
         {/* <PullToRefresh isPullable={!!window.ReactNativeWebView} onRefresh={this.handleRefresh} pullingContent="" refreshingContent={<div className='pull-loader-cont'> */}
         {/* <div className="pull-loader"></div></div>}> */}
        <div className="dfs-dtl-inn-sec">
          {detail.banner_images &&
            this.bannerImg(detail.banner_images) &&
            this.bannerImg(detail.banner_images).length > 0 &&
            this.renderBannerSection(detail.banner_images)}
          <div {...{ className: `league-info ${isResponsiveModule(1)}` }}>
            <span className="pickem-hide-mob">
              {AL.PICKEM} {AL.TOURNAMENT}
            </span>
            <span
              className="schd what_tour"
              onClick={(e) => this.ContestDetailShow(detail, "1", e)}
            >
              {AL.SCORING_RULES}
            </span>
          </div>
          <div
            className={`mour-tour-wrap mour-pickem-mob pickem pickem-mob ${detail.status != 3 &&
              tie_breaker_question &&
              tie_breaker_question.start
              ? " mour-tour-wrap-mobile"
              : ""
              } ${realPSSum != 0 ? " with-perfect-score" : ""
              }  ${isResponsiveModule(1)}`}
          >
            <div
              className={`more-tour-info ${detail.is_private == "1" ? " more-tour-info-private" : ""
                } `}
            >
              <TourCardType item={detail} />
              <div className="top-sec">
                <div className="img-sec">
                  {perfect_Score && perfect_Score.length > 0 ? (
                    <>
                    {perfect_score_data &&
                        (!(perfect_score_data[0].amount > 0 ||
                          perfect_score_data[0].prize_type == 3 ||
                          perfect_score_data.length > 1)) ?
                          <a onClick={(e) => this.ContestDetailShow(detail, "0", e)}>
                            <LazyImage src={Images.PERFECT_SCORE} alt="" />
                          </a>
                          :
                          <LazyImage src={Images.PERFECT_SCORE} alt="" />
                        }
                    </>
                  ) : (
                    <LazyImage src={Images.TOUR_TROPHY_IMG} alt="" />
                  )}
                </div>
                {perfect_Score && perfect_Score.length > 0 ? (
                  <>
                    {detail.status == 0 ? (
                      <>
                        <div className="txt-sec">
                          <div className="winn-txt">
                            {AL.PERFECT_SCORE_WINS}{" "}
                            {perfect_Score[0].prize_type == 0 ? (
                              <i
                                style={{ display: "inlineBlock" }}
                                className="icon-bonus"
                              ></i>
                            ) : perfect_Score[0].prize_type == 1 ? (
                              Utilities.getMasterData().currency_code
                            ) : perfect_Score[0].prize_type == 2 ? (
                              <LazyImage
                                alt=""
                                style={{
                                  marginRight: "2px",
                                  marginBottom: "1px",
                                }}
                                src={Images.IC_COIN}
                                width="14px"
                                height="14px"
                              />
                            ) : (
                              ""
                            )}
                            {perfect_Score[0].amount}
                          </div>
                          <p>{AL.PERFECT_SCORE_TXT}</p>
                          {realPSSum > 0 && detail.status != "3" && (
                            <div
                              className="prize-poll-view-text"
                              onClick={(e) =>
                                this.ContestDetailShow(detail, "0", e)
                              }
                            >
                              {AL.PRIZE_POLL_TEXT}
                              <span className="mr-1">
                                {Utilities.getMasterData().currency_code +
                                  " " +
                                  realPSSum}{" "}
                              </span>{" "}
                              +{" "}
                              <span className="ml-1"> {AL.JACKPORT_TEXT}</span>
                            </div>
                          )}
                        </div>
                      </>
                    ) : (
                      <>
                        {userJackpotPrize && userJackpotPrize.amount ? (
                          <div className="txt-sec font-f">
                            {AL.PERFECT_SCR_TX}{" "}
                            <span className="w-fix">
                              {userJackpotPrize.prize_type == 0 ? (
                                <i
                                  style={{ display: "inlineBlock" }}
                                  className="icon-bonus"
                                ></i>
                              ) : userJackpotPrize.prize_type == 1 ||
                                userJackpotPrize.prize_type == 4 ? (
                                <>{Utilities.getMasterData().currency_code}</>
                              ) : userJackpotPrize.prize_type == 2 ? (
                                <LazyImage
                                  style={{ position: "relative", top: "-1px" }}
                                  src={Images.IC_COIN}
                                  width="10px"
                                  height="10px"
                                />
                              ) : (
                                <></>
                              )}{" "}
                              {userJackpotPrize.amount}
                            </span>{" "}
                            {AL.PERFECT_SCR_TXS}
                          </div>
                        ) : (
                          <div className="txt-sec font-f">
                            {AL.MISSED_JACKPOT_TEXT}
                          </div>
                        )}
                      </>
                    )}
                  </>
                ) : (
                  <div className="txt-sec">
                    <div className="winn-txt">
                      {detail.league}{" "}
                      {WSManager.loggedIn() &&  <i
                        className="icon-info info-ic-primary"
                        onClick={(e) => this.ContestDetailShow(detail, "1", e)}
                      />}
                    </div>
                    <p>{AL.PICK_TOUR_DESC}</p>
                  </div>
                )}
              </div>
              {<div className="btm-sec">
                {WSManager.loggedIn() &&  detail.game_rank && detail.user_tournament_id > "0" && (
                  <div
                    className="info rank-sec"
                    onClick={(e) => this.ContestDetailShow(detail, "2", e)}
                  >
                    <div className="graphic-sec">
                      <i className="icon-standings"></i>
                    </div>
                    <div>
                      <div className="val text-center">
                        {detail.game_rank
                          ? detail.game_rank == 0
                            ? "-"
                            : detail.game_rank
                          : "-"}
                      </div>
                      <div className="lbl">{AL.RANK}</div>
                    </div>
                  </div>
                )}
                {perfect_score_data &&
                  (perfect_score_data[0].amount > 0 ||
                    perfect_score_data[0].prize_type == 3 ||
                    perfect_score_data.length > 1) && (
                    <div
                      className="info"
                      onClick={(e) => this.ContestDetailShow(detail, "0", e)}
                    >
                      <div className="graphic-sec">
                        <LazyImage src={Images.PRIZE_BADGE_IMG} alt="" />
                      </div>
                      <div className="lbl">{AL.PRIZES}</div>
                    </div>
                  )}
                <div
                  className="info"
                  onClick={(e) => this.ContestDetailShow(detail, "1", e)}
                >
                  <div className="graphic-sec">
                    <LazyImage src={Images.RANK_BADGE_IMG} alt="" />
                  </div>
                  <div className="lbl">{AL.RULES}</div>
                </div>
                {detail.user_tournament_id == "0" && (
                  <div className="info col-info-join">
                    {detail.entry_fee && (
                      <Button
                        className="btn btn-primary btn btn-default"
                        onClick={() => this.joinTournament()}
                      >
                        {
                          <>
                            {parseFloat(detail.entry_fee) > 0 ? (
                              <>
                                {detail.currency_type == 2 ? (
                                  <LazyImage
                                    className="img-coin"
                                    style={{
                                      height: 15,
                                      width: 15,
                                      margin: "3px 2px ",
                                    }}
                                    alt=""
                                    src={Images.IC_COIN}
                                  />
                                ) : (
                                  Utilities.getMasterData().currency_code
                                )}{" "}
                                {detail.entry_fee}
                              </>
                            ) : (
                              <>
                                {AL.FREE}
                              </>
                            )}
                          </>
                        }
                      </Button>
                    )}
                  </div>
                )}
              </div>}
            </div>
          </div>
          <div
            {...{
              className: `team-tour-main ${isResponsiveModule(1)} ${perfect_score_data &&
                perfect_score_data[0].amount == 0 &&
                perfect_score_data.length == 1
                ? " team-tour-main-zero"
                : ""
                } ${Utilities.getMasterData().allow_sponsors == 1 &&
                "mb-for-sponsors"} ${detail.status != 3 &&
                tie_breaker_question &&
                tie_breaker_question.start &&
                !(
                  Utilities.getFormatedDateTime(
                    Date.now(),
                    "YYYY-MM-DD HH:mm "
                  ) >=
                  Utilities.getFormatedDateTime(
                    Utilities.getUtcToLocal(detail.start_date),
                    "YYYY-MM-DD HH:mm "
                  )
                ) &&
                "team-tour-main-tie"}`,
            }}
          >
            <div className="team-tour-left">
              <TourCardType item={detail} />
              <div className="ttl-top pickem-ttl">
                <div className="tour-img">
                  {perfect_Score && perfect_Score.length > 0 ? (
                   <>
                    {perfect_score_data &&
                        (!(perfect_score_data[0].amount > 0 ||
                          perfect_score_data[0].prize_type == 3 ||
                          perfect_score_data.length > 1)) ?
                          <a onClick={(e) => this.ContestDetailShow(detail, "0", e)}>
                            <LazyImage src={Images.PERFECT_SCORE} alt="" />
                          </a>
                          :
                          <LazyImage src={Images.PERFECT_SCORE} alt="" />
                        }
                    </>
                  ) : (
                    <LazyImage src={Images.TOUR_TROPHY_IMG} alt="" />
                  )}
                </div>
                <div className="tour-top-details">
                  {!_isEmpty(detail) && (
                    <>
                      {perfect_Score && perfect_Score.length > 0 ? (
                        <>
                          {detail.status == 0 ? (
                            <>
                              <h1>
                                {AL.PERFECT_SCORE_WINS}{" "}
                                {perfect_Score[0].prize_type == 0 ? (
                                  <i
                                    style={{ display: "inlineBlock" }}
                                    className="icon-bonus"
                                  ></i>
                                ) : perfect_Score[0].prize_type == 1 ? (
                                  Utilities.getMasterData().currency_code
                                ) : perfect_Score[0].prize_type == 2 ? (
                                  <LazyImage
                                    alt=""
                                    style={{
                                      marginRight: "2px",
                                      marginBottom: "1px",
                                    }}
                                    src={Images.IC_COIN}
                                    width="14px"
                                    height="14px"
                                  />
                                ) : (
                                  ""
                                )}
                                {perfect_Score[0].amount}
                                {WSManager.loggedIn() &&  <i
                                  className="icon-info info-ic-primary"
                                  onClick={(e) =>
                                    this.ContestDetailShow(detail, "1", e)
                                  }
                                />}
                              </h1>
                              <p>{AL.PERFECT_SCORE_TXT}</p>
                            </>
                          ) : (
                            <>
                              {userJackpotPrize && userJackpotPrize.amount ? (
                                <p>
                                  {AL.PERFECT_SCR_TX}{" "}
                                  {userJackpotPrize.prize_type == 0 ? (
                                    <i
                                      style={{ display: "inlineBlock" }}
                                      className="icon-bonus"
                                    ></i>
                                  ) : userJackpotPrize.prize_type == 1 ||
                                    userJackpotPrize.prize_type == 4 ? (
                                    <>
                                      {Utilities.getMasterData().currency_code}
                                    </>
                                  ) : userJackpotPrize.prize_type == 2 ? (
                                    <LazyImage
                                      style={{
                                        position: "relative",
                                        top: "-1px",
                                      }}
                                      src={Images.IC_COIN}
                                      width="10px"
                                      height="10px"
                                    />
                                  ) : (
                                    <></>
                                  )}{" "}
                                  {userJackpotPrize.amount} {AL.PERFECT_SCR_TXS}
                                </p>
                              ) : (
                                <p>{AL.MISSED_JACKPOT_TEXT}</p>
                              )}
                            </>
                          )}
                        </>
                      ) : (
                        <>
                          <h1>
                            {detail.league}
                          {WSManager.loggedIn() && <i
                              className="icon-info info-ic-primary"
                              onClick={(e) =>
                                this.ContestDetailShow(detail, "1", e)
                              }
                            />}
                          </h1>
                          <p>{AL.PICK_TOUR_DESC}</p>
                        </>
                      )}
                      {perfect_score_data &&
                        (perfect_score_data[0].amount > 0 ||
                          perfect_score_data[0].prize_type == 3 ||
                          perfect_score_data.length > 1) && (
                          <div
                            className={`prize-container ${detail.creator && !_isEmpty(detail.creator)
                              ? " prize-container-creator"
                              : ""
                              }`}
                          >
                            {this.getPrizeForRank(1, detail.prize_detail)}
                            {this.getPrizeForRank(2, detail.prize_detail)}
                            {this.getPrizeForRank(3, detail.prize_detail)}
                            <a
                              className="btn-back-custom link-btn"
                              onClick={(e) =>
                                this.ContestDetailShow(detail, "0", e)
                              }
                            >
                              <Trans>View All Prizes</Trans>
                            </a>
                          </div>
                        )}
                    </>
                  )}
                  {realPSSum > 0 && detail.status != "3" && (
                    <div className="ttl-bottom">
                      <span
                        onClick={(e) => this.ContestDetailShow(detail, "0", e)}
                      >
                        {AL.PRIZE_POLL_TEXT}{" "}
                        {Utilities.getMasterData().currency_code + realPSSum} +{" "}
                        {AL.JACKPORT_TEXT}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
            {(!WSManager.loggedIn() || detail.user_tournament_id == "0") && (
                <>
              <div className="team-tour-right pickem-tour-rgt-join pickem-tour-rgt-join-with-icon ">
               <i
                onClick={(e) => this.ContestDetailShow(detail, "2", e)}
                className="icon-standings ldr-icon"
              />
                {detail.entry_fee && (
                  <button
                    className="btn btn-primary btn-rounded"
                    onClick={() => this.joinTournament()}
                  >
                    {
                      <>
                        {parseFloat(detail.entry_fee) > 0 ? (
                          <>
                            {detail.currency_type == 2 ? (
                              <LazyImage
                                className="img-coin"
                                style={{
                                  height: 15,
                                  width: 15,
                                  margin: "3px 2px ",
                                }}
                                alt=""
                                src={Images.IC_COIN}
                              />
                            ) : (
                              Utilities.getMasterData().currency_code
                            )}{" "}
                            {formatEntryFee(detail.entry_fee)}
                          </>
                        ) : (
                          <>
                            {AL.FREE}
                          </>
                        )}
                      </>
                    }
                  </button>
                )}
              </div>
              </>
            )}
                      
            {WSManager.loggedIn() && detail.game_rank && detail.user_tournament_id > "0" && (
              <div
                {...{
                  className: `team-tour-right pickem-tour-rig-sm `,
                }}
              >
                {detail.game_rank && (
                  <div className="tour-your-rank">
                    <LazyImage
                      className="img"
                      alt=""
                      src={
                        UserProfile.image
                          ? Utilities.getThumbURL(UserProfile.image)
                          : Images.DEFAULT_AVATAR
                      }
                    />
                    {
                     // !isUpcoming &&
                       (
                      <i
                        onClick={(e) => this.ContestDetailShow(detail, "2", e)}
                        className="icon-standings ldr-icon"
                      />
                    )}
                    <div className="rank">
                      <span>{detail.game_rank == 0 ? '--' : detail.game_rank}</span>
                    </div>
                    <div className="tlt">
                      <Trans>Your Rank</Trans>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
          {tie_breaker_question &&
            tie_breaker_question.start &&
            !(
              Utilities.getFormatedDateTime(Date.now(), "YYYY-MM-DD HH:mm ") >=
              Utilities.getFormatedDateTime(
                Utilities.getUtcToLocal(detail.start_date),
                "YYYY-MM-DD HH:mm "
              )
            ) && (
              <div className="tie-breaker-sec tie-breaker-sec-week">
                <div
                  className={`tie-breaker-block 
                  ${detail.user_tournament_id <= 0
                      ? " tie-breaker-bg "
                      :  !_isEmpty(detail.tie_breaker_user)
                        ? " tie-breaker-sel"
                        : Utilities.getFormatedDateTime(
                          Date.now(),
                          "YYYY-MM-DD HH:mm "
                        ) >
                          Utilities.getFormatedDateTime(
                            Utilities.getUtcToLocal(
                              detail.start_date
                            ),
                            "YYYY-MM-DD HH:mm "
                          )
                          ? " disabled"
                          : ""
                    }`}
                >
                  <div className="overlay"></div>
                  <div className="que-mid-main row">
                    <div className=" col-md-2">
                      <div className="tie-braker-week">
                        <div className="tie-braker-text">{AL.TIE_BREAKER}</div>
                        <OverlayTrigger
                          trigger={["hover"]}
                          placement="bottom"
                          overlay={
                            <Tooltip id="tooltip">
                              {AL.TIE_BREAKER_INFO}
                            </Tooltip>
                          }
                        >
                          <span
                            className="icon-info"
                            onClick={(e) => e.stopPropagation()}
                          />
                        </OverlayTrigger>
                      </div>
                    </div>
                    <div className="que-txt pick-que col-12 col-md-6">
                      <span className="checkbox">
                        <i className="icon-tick-circular"></i>
                      </span>
                      <div className="que-block">
                        {tie_breaker_question.question}
                        <div className="que-tt-group">
                          <div className="timer-section cust-timer">
                            {Utilities.getFormatedDateTime(
                              Date.now(),
                              "YYYY-MM-DD HH:mm "
                            ) <
                              Utilities.getFormatedDateTime(
                                Utilities.getUtcToLocal(detail.start_date),
                                "YYYY-MM-DD HH:mm "
                              ) && (
                                <>
                                  {Utilities.showCountDown({
                                    game_starts_in: detail.game_starts_in,
                                  }) ? (
                                    <div className={"countdown-timer-section"}>
                                      {detail.game_starts_in && (
                                        <CountdownTimer
                                          timerCallback={
                                            this.props.timerCompletionCall
                                          }
                                          deadlineTimeStamp={
                                            detail.game_starts_in
                                          }
                                        />
                                      )}
                                    </div>
                                  ) : (
                                    <MomentDateComponent
                                      data={{
                                        date: detail.start_date,
                                        format: "D MMM - hh:mm A ",
                                      }}
                                    />
                                  )}
                                </>
                              )}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className={`slider col-12 col-md-3`}>
                      <Slider
                        disabled={true}
                        min={parseInt(tie_breaker_question.start)}
                        max={parseInt(tie_breaker_question.end)}
                        value={userTieValue}
                        onChange={this.tieBreakerChange}
                        handleLabel={userTieValue}
                        tooltip={false}
                        onChangeComplete={this.handleChangeCompleteWeekDebounced}
                      />
                      <div className="tie-breaker-value">
                        <span>{tie_breaker_question.start}</span>
                        <span>{tie_breaker_question.end}</span>
                      </div>
                    </div>
                    <div className={`tie-value-week col-12 col-md-1`}>
                      {userTieValue}
                    </div>
                  </div>
                </div>
              </div>
            )}
          {Utilities.getMasterData().allow_sponsors == 1 && (
            <SponsorBanner
              id={WSManager.getPickedGameTypeID()}
              from="pt-tour-detail"
              LobyyData={this.props.location.state && this.props.location.state.itemContest}
            />
          )}
          {detail.is_week == "1" && (
            <div
              className={`week-slider-view ${detail.status == "3" ? " mt-0" : ""
                }`}
            >
              <Suspense fallback={<div />}>
                <ReactSlickSlider settings={week_setting}>
                  {detail.week &&
                    detail.week.detail &&
                    detail.week.detail.length > 0 &&
                    detail.week.detail.map((item, key) => {
                      return (
                        <div
                          className={`week-slider ${activeWeek == item.week ? " week-slider-active" : ""
                            }`}
                          onClick={() => this.gameWeekSelect(item)}
                          idx={key}
                        >
                          <div className="gameweek-text">
                            <span className="desktop-text">{item.name}</span>
                            <span
                              className="mobile-gameweek-text"
                            >
                              {" "}
                              {item.name}{" "}
                            </span>
                          </div>
                          <div className="gameweek-point">
                            {WSManager.loggedIn() ? (item.status != "2" && item.total_score > 0) ||
                              item.status == "2" ? (
                              <>
                                {" "}
                                {parseFloat(item.total_score).toFixed(0)}{" "}
                                {AppLabels.PTS}
                              </>
                            ) : (
                              "--"
                            )
                          : "--" 
                          }
                          </div>
                        </div>
                      );
                    })}
                </ReactSlickSlider>
              </Suspense>
            </div>
          )}
          <div className={`up-licomp-main ${isResponsiveModule(1)}`}>
            <div className="top-tab-margin top-tab-margin-new pickem-lft-ulc">
              {detail.is_week == "1"
                ? this.renderFixtureViewLive(weekData, "live")
                : this.renderFixtureViewLive(fixtureList, "live")}
              {this.state.detail.status == "0" &&
                Utilities.getFormatedDateTime(
                  Date.now(),
                  "YYYY-MM-DD HH:mm "
                ) >
                Utilities.getFormatedDateTime(
                  Utilities.getUtcToLocal(detail.start_date),
                  "YYYY-MM-DD HH:mm "
                ) &&
                detail.tie_breaker_user &&
                parseInt(detail.tie_breaker_user) != 0 &&
                detail.tie_breaker_user != "" && (
                  <div className="tie-breaker tie-breaker-new">
                    <div className="tb-tag">{AL.TIE_BREAKER}</div>
                    <div className="title-tx">
                      {tie_breaker_question.question}
                    </div>
                    <div className="flex-tb-div">
                      <div className="point-counts">
                        <span>{detail.tie_breaker_user || "--"}</span>
                        <br />
                        {AL.YOUR_PRE}
                      </div>
                      <div className="mid-line" />
                      <div className="point-counts">
                        <span>
                          {tie_breaker_question &&
                            tie_breaker_question.start <= 0
                            ? detail.tie_breaker_answer || "--"
                            : "--"}{" "}
                        </span>
                        <br />
                        {AL.CORRECT_ANS}
                      </div>
                    </div>
                  </div>
                )}
              <div className="fixture-list">
                {detail.is_week == "1" && activeWeekData.is_tie_breaker == "1" &&
                  <div>
                    {
                      Utilities.getFormatedDateTime(
                        Date.now(),
                        "YYYY-MM-DD HH:mm "
                      ) <
                      Utilities.getFormatedDateTime(
                        Utilities.getUtcToLocal(weekData[0].scheduled_date),
                        "YYYY-MM-DD HH:mm "
                      ) &&
                      <div className="week-tie-breaker-view">
                      <div className="upcoming-tie-breaker">
                        <div className="tie-breaker-text">
                          <div className="text-view"><Trans>Tie Breaker</Trans></div>
                          <OverlayTrigger
                            trigger={["hover"]}
                            placement="bottom"
                            overlay={
                              <Tooltip id="tooltip">
                                {AL.TIE_BREAKER_INFO}
                              </Tooltip>
                            }
                          >
                            <i
                              className="icon-info"
                              onClick={(e) => e.stopPropagation()}
                            />
                          </OverlayTrigger>
                        </div>
                        <div className="question-tie-breaker-view">
                          <i className={`icon-tick-circular ${_isEmpty(activeWeekData.tie_breaker_user) ? 'disabled' :''}`} />
                          <div className="question-time-conteiner">
                            <div className="question-text">
                              {weeklyTieBraker.question}
                            </div>
                            <div className="date-view">
                              {Utilities.getFormatedDateTime(
                                Date.now(),
                                "YYYY-MM-DD HH:mm "
                              ) <
                                Utilities.getFormatedDateTime(
                                  Utilities.getUtcToLocal(weekData[0].scheduled_date),
                                  "YYYY-MM-DD HH:mm "
                                ) && (
                                  <>
                                    {Utilities.showCountDown({
                                      game_starts_in: weekData[0].game_starts_in,
                                    }) ? (
                                      <div className={"countdown-timer-section"}>
                                        {weekData[0].game_starts_in && (
                                          <CountdownTimer
                                            timerCallback={
                                              this.props.timerCompletionCall
                                            }
                                            deadlineTimeStamp={
                                              weekData[0].game_starts_in
                                            }
                                          />
                                        )}
                                      </div>
                                    ) : (
                                      <MomentDateComponent
                                        data={{
                                          date: weekData[0].scheduled_date,
                                          format: "D MMM - hh:mm A ",
                                        }}
                                      />
                                    )}
                                  </>
                                )}
                            </div>
                          </div>
                        </div>
                        <div className="slider-view">
                          <div className="slider-container">
                            <Slider
                              disabled={true}
                              min={parseInt(weeklyTieBraker.start)}
                              max={parseInt(weeklyTieBraker.end)}
                              value={activeWeekData.tie_breaker_user}
                              onChange={this.tieBreakerChangeWeek}
                              handleLabel={activeWeekData.tie_breaker_user}
                              tooltip={false}
                              onChangeComplete={this.handleChangeCompleteWeekDebounced}
                            />
                            <div className="tie-breaker-value">
                              <span>{weeklyTieBraker.start}</span>
                              <span>{weeklyTieBraker.end}</span>
                            </div>
                          </div>
                          <div className="slider-points">
                            {activeWeekData.tie_breaker_user}
                          </div>
                        </div>
                      </div>
                      </div>
                    }
                    {Utilities.getFormatedDateTime(
                      Date.now(),
                      "YYYY-MM-DD HH:mm "
                    ) >
                      Utilities.getFormatedDateTime(
                        Utilities.getUtcToLocal(weekData[0].scheduled_date),
                        "YYYY-MM-DD HH:mm "
                      ) && activeWeekData.tie_breaker_user > 0 &&
                      <div className="week-tie-breaker-view">
                        <div className="completed-tie-breaker">
                          <div className="question-tie-breaker-view">
                            <div className="question-text">
                              {weeklyTieBraker.question}
                            </div>
                            <div className="tie-braker-con">
                              <OverlayTrigger
                                trigger={["hover"]}
                                placement="bottom"
                                overlay={
                                  <Tooltip id="tooltip">
                                    {AL.TIE_BREAKER_INFO}
                                  </Tooltip>
                                }
                              >
                                <div className="tag">{AL.TIE_BREAKER}</div>
                              </OverlayTrigger>
                            </div>
                          </div>
                          <div className="your-prediction-container">
                            <div className="point-view">
                              {activeWeekData.tie_breaker_user}
                            </div>
                            <div className="text-view">
                              {AL.YOUR_PRE}
                            </div>
                          </div>
                          <div className="your-prediction-container correct-answer">
                            <div className="point-view">
                              {activeWeekData.tie_breaker_answer > 0 ? activeWeekData.tie_breaker_answer : "--"}
                            </div>
                            <div className="text-view">
                              {AL.CORRECT_ANS}
                            </div>
                          </div>
                        </div>
                        <div className="tie-breaker">
                          <div className="tb-tag">{AL.TIE_BREAKER}</div>
                          <div className="title-tx">
                            {weeklyTieBraker.question}
                          </div>
                          <div className="flex-tb-div">
                            <div className="point-counts">
                              <span>{activeWeekData.tie_breaker_user || "--"}</span>
                              <br />
                              {AL.YOUR_PRE}
                            </div>
                            <div className="mid-line" />
                            <div className="point-counts">
                              <span>
                                {activeWeekData.tie_breaker_answer > 0 ? activeWeekData.tie_breaker_answer : "--"
                                }{" "}
                              </span>
                              <br />
                              {AL.CORRECT_ANS}
                            </div>
                          </div>
                        </div>
                      </div>
                    }
                  </div>
                  }
                {!isLoading && fixtureList && fixtureList.length > 0 && (
                  <>
                    {detail.is_week == "1"
                      ? this.renderFixtureView(weekData, "upc")
                      : this.renderFixtureView(fixtureList, "upc")}
                  </>
                )}
                {!isLoading && 
               (  
                ((detail.is_week == "1" && weekData && (
                  weekData.length == 0 ||
                  (weekData.length > 0 && weekData.every(fixture =>
                    (fixture.status == "0" || fixture.status == "1") &&
                    ( Utilities.getFormatedDateTime(Date.now(), "YYYY-MM-DD HH:mm") >=
                    Utilities.getFormatedDateTime(
                      Utilities.getUtcToLocal(fixture.scheduled_date),
                      "YYYY-MM-DD HH:mm"
                    ) &&
                    !fixture.user_team_id)
                  )))   
                ) ||  (detail.is_week == "0" && fixtureList && (
                  fixtureList.length == 0 ||
                  (fixtureList.length > 0 && fixtureList.every(fixture =>
                    (fixture.status == "0" || fixture.status == "1") &&
                    ( Utilities.getFormatedDateTime(Date.now(), "YYYY-MM-DD HH:mm") >=
                    Utilities.getFormatedDateTime(
                      Utilities.getUtcToLocal(fixture.scheduled_date),
                      "YYYY-MM-DD HH:mm"
                    ) &&
                    !fixture.user_team_id)
                  )))
                  
                ))) && (
                    <NoDataView
                      BG_IMAGE={Images.no_data_bg_image}
                      CENTER_IMAGE={
                        DARK_THEME_ENABLE
                          ? Images.DT_BRAND_LOGO_FULL
                          : Images.NO_DATA_VIEW
                      }
                      MESSAGE_1={AL.NO_DATA_AVAILABLE}
                    />
                  )}
              </div>
              <div className="fixture-list">
                {!isLoading && fixtureList && fixtureList.length > 0 && (
                  <>
                    {detail.is_week == "1"
                      ? this.renderFixtureView(weekData, "comp")
                      : this.renderFixtureView(fixtureList, "comp")}
                  </>
                )}
                {!(!isLoading && fixtureList && fixtureList.length == 0) &&
                  this.sumOfScores(fixtureList) && (
                    <div className="total-points-out">
                      <div
                        {...{
                          className: `total-points-floating ${isResponsiveModule(
                            1
                          )}`,
                        }}
                      >
                        <div className="lbl">
                          <Trans>Total Score</Trans>
                        </div>
                        <div className="val">
                          {this.sumOfScores(fixtureList)}
                        </div>
                      </div>
                    </div>
                  )}
                {!(!isLoading && fixtureList && fixtureList.length == 0) &&
                  this.sumOfScores(fixtureList) &&
                  window.ReactNativeWebView && (
                    <div
                      {...{ className: `footer-tour ${isResponsiveModule(1)}` }}
                    >
                      <div>
                        <Trans>Total Score</Trans>
                      </div>
                      <div className="t-score">
                        {this.sumOfScores(fixtureList)}
                      </div>
                    </div>
                  )}
                {!isLoading && fixtureList && fixtureList.length == 0 && (
                  <NoDataView
                    BG_IMAGE={Images.no_data_bg_image}
                    CENTER_IMAGE={
                      DARK_THEME_ENABLE
                        ? Images.DT_BRAND_LOGO_FULL
                        : Images.NO_DATA_VIEW
                    }
                    MESSAGE_1={AL.NO_DATA_AVAILABLE}
                  />
                )}
              </div>
            </div>
            <div className="pickem-rgt-ldr">
              {detail.is_week == "0" &&  (
                <div className="leaderboard-view">
                  <div className="leaderboard-container">
                    <div className="leaderboard-weekly-text">
                      <Trans>OverAll Leaderboard</Trans>
                    </div>
                    {WSManager.loggedIn() && !isUpcoming ? (
                      <div className="leaderboard-table">
                        <div className="leaderboard-header">
                          <div className="rank-user-view">
                            <div className="rank-text">{AppLabels.RANK}</div>
                            <div className="user-text rank-text">
                              {AppLabels.USER}
                            </div>
                          </div>
                          <div className="prize-section rank-text">
                            {AppLabels.PRIZE}
                          </div>
                        </div>
                        {ownList && ownList.length > 0 && (
                          <div className="leaderboard-body leaderboard-body-you">
                            {ownList &&
                              ownList.length > 0 &&
                              ownList.map((item, idx) => {
                                return (
                                  <>
                                    <div className="rank-user-view" onClick={() => this.openFixDetail(item)} key={idx}>
                                      <div className="rank-view" style={this.getFontSize(item.game_rank.length)}>
                                        {item.game_rank}
                                      </div>
                                      <div className="user-view">
                                        <LazyImage
                                          src={
                                            item.image
                                              ? Utilities.getThumbURL(
                                                item.image
                                              )
                                              : Images.DEFAULT_AVATAR
                                          }
                                          alt=""
                                        />
                                        <div className="rank-name-view">
                                          <div className="username-text">
                                            {AppLabels.YOU}
                                          </div>
                                          <div className="pts-text">
                                            {(item.status != "2" &&
                                              item.total_score > 0) ||
                                              item.status == "2" ? (
                                              <>
                                                {parseFloat(item.total_score).toFixed(0)}
                                                {AppLabels.PTS}
                                              </>
                                            ) : (
                                              "--"
                                            )}
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                    <div className="prize-text">
                                      {item.amount > 0 ? (
                                        <>
                                          {
                                            Utilities.getMasterData()
                                              .currency_code
                                          }{" "}
                                          {formatEntryFee(item.amount)}
                                        </>
                                      ) : item.bonus > 0 ? (
                                        <>
                                          <i className="icon-bonus" />{" "}
                                          {formatEntryFee(item.bonus)}
                                        </>
                                      ) : item.coin > 0 ? (
                                        <>
                                          <LazyImage
                                            src={Images.IC_COIN}
                                            width="20px"
                                            height="20px"
                                            alt=""
                                          />{" "}
                                          {formatEntryFee(item.coin)}
                                        </>
                                      ) : !_isNull(item.merchandise) ? (
                                        <>{item.merchandise}</>
                                      ) : (
                                        "--"
                                      )}
                                    </div>
                                  </>
                                );
                              })}
                          </div>
                        )}
                        {leaderboardData &&
                          leaderboardData.length > 0 &&
                          leaderboardData.map((item, idx) => {
                            return (
                              <div className="leaderboard-body" onClick={() => this.openFixDetail(item)} key={idx}>
                                <div className="rank-user-view">
                                  <div className="rank-view" style={this.getFontSize(item.game_rank.length)}>
                                    {item.game_rank}
                                  </div>
                                  <div className="user-view">
                                    <LazyImage
                                      src={
                                        item.image
                                          ? Utilities.getThumbURL(item.image)
                                          : Images.DEFAULT_AVATAR
                                      }
                                      alt=""
                                    />
                                    <div className="rank-name-view">
                                      <div className="username-text">
                                        {item.user_name}
                                      </div>
                                      <div className="pts-text">
                                        {(item.status != "2" &&
                                          item.total_score > 0) ||
                                          item.status == "2" ? (
                                          <>
                                            {parseFloat(item.total_score).toFixed(0)}
                                            {AppLabels.PTS}
                                          </>
                                        ) : (
                                          "--"
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                <div className="prize-text">
                                  {item.amount > 0 ? (
                                    <>
                                      {Utilities.getMasterData().currency_code}{" "}
                                      {formatEntryFee(item.amount)}
                                    </>
                                  ) : item.bonus > 0 ? (
                                    <>
                                      <i className="icon-bonus" /> {formatEntryFee(item.bonus)}
                                    </>
                                  ) : item.coin > 0 ? (
                                    <>
                                      <LazyImage
                                        src={Images.IC_COIN}
                                        width="20px"
                                        height="20px"
                                        alt=""
                                      />{" "}
                                      {formatEntryFee(item.coin)}
                                    </>
                                  ) : !_isNull(item.merchandise) ? (
                                    item.merchandise
                                  ) : (
                                    "--"
                                  )}
                                </div>
                              </div>
                            );
                          })}
                          {((leaderboardData && leaderboardData.length == 0) && (ownList && ownList.length == 0)) &&  <NoDataView
                        BG_IMAGE={Images.no_data_bg_image}
                        CENTER_IMAGE={
                          DARK_THEME_ENABLE
                            ? Images.DT_BRAND_LOGO_FULL
                            : Images.NEW_NO_DATA
                        }
                        MESSAGE_1={AL.NO_DATA_AVAILABLE}
                        isWeek={true}
                      />}
                      </div>
                    ) : (
                      <NoDataView
                        BG_IMAGE={Images.no_data_bg_image}
                        CENTER_IMAGE={
                          DARK_THEME_ENABLE
                            ? Images.DT_BRAND_LOGO_FULL
                            : Images.NEW_NO_DATA
                        }
                        MESSAGE_1={AL.NO_DATA_AVAILABLE}
                        isWeek={true}
                      />
                    )}
                  </div>
                </div>
              )}
              {detail.is_week == "1" && (
                <div className="leaderboard-view">
                  <div className="leaderboard-container">
                    {perfect_Score_week && perfect_Score_week.length > 0 && (
                      <div className="leaderboard-weekly-tab">
                        <div
                          onClick={() => this.tabHandle(0)}
                          className={`tab-view ${weeklyTab == "0" ? "tab-view-active" : ""
                            } `}
                        >
                          {AppLabels.LEADERBOARD}
                        </div>
                        <div
                          onClick={() => this.tabHandle(1)}
                          className={`tab-view ${weeklyTab == "1" ? "tab-view-active" : ""
                            } `}
                        >
                          <Trans>Weekly Prize</Trans>
                        </div>
                      </div>
                    )}
                    {(_isNull(perfect_Score_week) ||
                      _isUndefined(perfect_Score_week)) && (
                        <div className="leaderboard-weekly-text">
                          <Trans>weekly Leaderboard</Trans>
                        </div>
                      )}
                    {weeklyTab == "0" && (
                      <>
                        {(weeklyLBData.own && weeklyLBData.own.length != 0) ||
                          (weeklyLBData.other &&
                            weeklyLBData.other.length > 0) ? (
                          <div className="leaderboard-table">
                            <div className="leaderboard-header">
                              <div className="rank-user-view">
                                <div className="rank-text">
                                  {AppLabels.RANK}
                                </div>
                                <div className="user-text rank-text">
                                  {AppLabels.USER}
                                </div>
                              </div>
                              <div className="prize-section rank-text">
                                {perfect_Score_week &&
                                  perfect_Score_week.length > 0 &&
                                  AppLabels.PRIZE}
                              </div>
                            </div>
                            {weeklyLBData.own && weeklyLBData.own.length != 0 && (
                              <div className="leaderboard-body leaderboard-body-you">
                                <div className="rank-user-view" onClick={() => this.openFixDetail(weeklyLBData.own, "week")}>
                                  <div className="rank-view">
                                    {weeklyLBData.own.week_rank}
                                  </div>
                                  <div className="user-view">
                                    <LazyImage
                                      src={
                                        weeklyLBData.own &&
                                          weeklyLBData.own.image
                                          ? Utilities.getThumbURL(
                                            weeklyLBData.own.image
                                          )
                                          : Images.DEFAULT_AVATAR
                                      }
                                      alt=""
                                    />
                                    <div className="rank-name-view">
                                      <div className="username-text">
                                        {weeklyLBData.own && AppLabels.YOU}
                                      </div>
                                      <div className="pts-text">
                                        {weeklyLBData.own &&
                                          ((weeklyLBData.own.status != "2" &&
                                            weeklyLBData.own.total_score > 0) ||
                                            weeklyLBData.own.status == "2") ? (
                                          <>
                                            {parseFloat(weeklyLBData.own.total_score).toFixed(0)}
                                            {AppLabels.PTS}
                                          </>
                                        ) : (
                                          "--"
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                <div className="prize-text">
                                  {perfect_Score_week &&
                                    perfect_Score_week.length > 0 && (
                                      <>
                                        {weeklyLBData.own.amount > 0 ? (
                                          <>
                                            {
                                              Utilities.getMasterData()
                                                .currency_code
                                            }{" "}
                                            {formatEntryFee(weeklyLBData.own.amount)}
                                          </>
                                        ) : weeklyLBData.own.bonus > 0 ? (
                                          <>
                                            <i className="icon-bonus" />{" "}
                                            {formatEntryFee(weeklyLBData.own.bonus)}
                                          </>
                                        ) : weeklyLBData.own.coin > 0 ? (
                                          <>
                                            <LazyImage
                                              src={Images.IC_COIN}
                                              width="20px"
                                              height="20px"
                                              alt=""
                                            />{" "}
                                            {formatEntryFee(weeklyLBData.own.coin)}
                                          </>
                                        ) : !_isNull(
                                          weeklyLBData.own.merchandise
                                        ) ? (
                                          <>{weeklyLBData.own.merchandise}</>
                                        ) : (
                                          "--"
                                        )}
                                      </>
                                    )}
                                </div>
                              </div>
                            )}
                            {weeklyLBData.other &&
                              weeklyLBData.other.length > 0 &&
                              weeklyLBData.other.map((item, idx) => {
                                return (
                                  <div className="leaderboard-body" key={idx}>
                                    <div className="rank-user-view" onClick={() => this.openFixDetail(item, "week")}>
                                      <div className="rank-view">
                                        {item.week_rank}
                                      </div>
                                      <div className="user-view">
                                        <LazyImage
                                          src={
                                            item.image
                                              ? Utilities.getThumbURL(
                                                item.image
                                              )
                                              : Images.DEFAULT_AVATAR
                                          }
                                          alt=""
                                        />
                                        <div className="rank-name-view">
                                          <div className="username-text">
                                            {item.user_name}
                                          </div>
                                          <div className="pts-text">
                                            {(item.status != "2" &&
                                              item.total_score > 0) ||
                                              item.status == "2" ? (
                                              <>
                                                {parseFloat(item.total_score).toFixed(0)}
                                                {AppLabels.PTS}
                                              </>
                                            ) : (
                                              "--"
                                            )}
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                    <div className="prize-text">
                                      {perfect_Score_week &&
                                        perfect_Score_week.length > 0 && (
                                          <>
                                            {item.amount > 0 ? (
                                              <>
                                                {
                                                  Utilities.getMasterData()
                                                    .currency_code
                                                }{" "}
                                                {formatEntryFee(item.amount)}
                                              </>
                                            ) : item.bonus > 0 ? (
                                              <>
                                                <i className="icon-bonus" />{" "}
                                                {formatEntryFee(item.bonus)}
                                              </>
                                            ) : item.coin > 0 ? (
                                              <>
                                                <LazyImage
                                                  src={Images.IC_COIN}
                                                  width="20px"
                                                  height="20px"
                                                  alt=""
                                                />{" "}
                                                {formatEntryFee(item.coin)}
                                              </>
                                            ) : !_isNull(item.merchandise) ? (
                                              item.merchandise
                                            ) : (
                                              "--"
                                            )}
                                          </>
                                        )}
                                    </div>
                                  </div>
                                );
                              })}
                          </div>
                        ) : (
                          <NoDataView
                            BG_IMAGE={Images.no_data_bg_image}
                            CENTER_IMAGE={
                              DARK_THEME_ENABLE
                                ? Images.DT_BRAND_LOGO_FULL
                                : Images.NEW_NO_DATA
                            }
                            MESSAGE_1={AL.NO_DATA_AVAILABLE}
                            isWeek={true}
                          />
                        )}
                      </>
                    )}
                    {weeklyTab == "1" && (
                      <div className="weekly-prize-container">
                        {perfect_Score_week && perfect_Score_week.length > 0 && (
                          <>
                            <div className="heading-container">
                              <hr className="line1" />
                              <h2 className="heading-text">
                                {activeWeekData.name} {AppLabels.PRIZES}
                              </h2>
                              <hr className="line2" />
                            </div>
                            <Table className="prize-table">
                              <tbody>
                                {perfect_Score_week &&
                                  perfect_Score_week.length > 0 &&
                                  _Map(perfect_Score_week, (item, index) => {
                                    return (
                                      <>
                                        {
                                          <tr key={index}>
                                            <td>
                                              <div className="prize-view-number">
                                                {item.min == item.max
                                                  ? item.min
                                                  : item.min + " - " + item.max}
                                              </div>
                                            </td>
                                            <td>
                                              {
                                                <div className="winning">
                                                  <span className="contest-prizes">
                                                    {item.prize_type == 0 ? (
                                                      <i
                                                        style={{
                                                          display:
                                                            "inlineBlock",
                                                        }}
                                                        className="icon-bonus"
                                                      ></i>
                                                    ) : item.prize_type == 1 ? (
                                                      <span className="xml-2">
                                                        {Utilities.getMasterData()
                                                          .a_free_to_play ==
                                                          "1" ? (
                                                          <LazyImage
                                                            src={Images.IC_COIN}
                                                            width="15px"
                                                            height="15px"
                                                          />
                                                        ) : (
                                                          Utilities.getMasterData()
                                                            .currency_code
                                                        )}{" "}
                                                      </span>
                                                    ) : item.prize_type == 2 ? (
                                                      <LazyImage
                                                        alt=""
                                                        style={{
                                                          marginRight: "2px",
                                                          marginBottom: "1px",
                                                        }}
                                                        src={Images.IC_COIN}
                                                        width="14px"
                                                        height="14px"
                                                      />
                                                    ) : (
                                                      ""
                                                    )}
                                                    {' ' + item.prize_detail != "3" ? formatEntryFee(item.amount) : item.amount}
                                                  </span>
                                                </div>
                                              }
                                            </td>
                                          </tr>
                                        }
                                      </>
                                    );
                                  })}
                              </tbody>
                            </Table>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        {/* </PullToRefresh> */}
        {showContestDetail && (
          <PTContestDetailModal
            {...this.props}
            show={showContestDetail}
            hide={this.ContestDetailHide}
            detailData={detail}
            activeTab={activeTab}
            openFixDetail={this.openFixDetail}
            perfect_Score={perfect_Score}
            realPSSum={realPSSum}
            isSportPredictor={isSportPredictor}
            isResponsive={isResponsiveModule()}
            winGoal={winGoal}
            winGoalDiff={winGoalDiff}
            winOnly={winOnly}
            joinTournament={() => this.joinTournament()}
          />
        )}
        {showFieldView && (
          <FieldView
            SelectedLineup={AllLineUPData ? AllLineUPData.lineup : ""}
            MasterData={AllLineUPData || ""}
            isFrom={"rank-view"}
            showTeamCount={true}
            LobyyData={activeFix}
            team_name={
              AllLineUPData ? AllLineUPData.team_info.team_name || "" : ""
            }
            showFieldV={showFieldView}
            userName={activeUserDetail.user_name}
            hideFieldV={this.hideFieldView.bind(this)}
            current_sport={ls.get("selectedSports")}
            team_count={AllLineUPData ? AllLineUPData.team_count : []}
            isResponsive={isResponsiveModule()}
          />
        )}
        {showConfirmationPopUp && (
          <ConfirmationPopup
            IsConfirmationPopupShow={showConfirmationPopUp}
            IsConfirmationPopupHide={this.ConfirmatioPopUpHide}
            TeamListData={""}
            TotalTeam={0}
            FixturedContest={this.state.LobyyData || detail}
            ConfirmationClickEvent={this.ConfirmEvent}
            lobbyDataToPopup={this.state.LobyyData || detail}
            fromContestListingScreen={true}
            createdLineUp={""}
            selectedLineUps={[]}
            hideExtraSec={true}
            isPickemTournament={true}
            isResponsive={isResponsiveModule()}
          />
        )}
        {showScoreModal && (
          <PTScoreSelModal
            list={predictValueArray}
            selScore={
              scorePredictFor == "home"
                ? selectedhomeScore || ""
                : selectedawayScore || ""
            }
            userScoreSelection={this.userScoreSelection}
            hideScoreMdl={this.hideScoreMdl}
            selectedawayScore={selectedawayScore}
            selectedhomeScore={selectedhomeScore}
            scorePredictFor={scorePredictFor}
            scorePredictItem={scorePredictItem}
            isResponsive={isResponsiveModule()}
            fixtureList={this.state.fixtureList}
          />
        )}
        {showTourNew && (
          <WhatsTourModal
            showTourNew={showTourNew}
            closeTourNew={this.closeTourNew}
            rules={detail.rules}
            isResponsive={isResponsiveModule()}
          />
        )}
        {showFixDetail && (
          <PTFixtureDetailModal
            {...this.props}
            show={showFixDetail}
            hide={this.hideFixDetail}
            activeUserDetail={activeUserDetail}
            showFieldView={this.showFieldView}
            details={detail}
            isResponsive={isResponsiveModule()}
            activeWeekData={this.state.activeWeekData}
            weeklyDetail={this.state.weeklyDetail}
          />
        )}
        {weeklyLBShow && (
          <WeeklyLeaderboard
            {...this.props}
            show={weeklyLBShow}
            hide={this.weeklyLBHide}
            isResponsive={isResponsiveModule()}
            weeklyLBData={this.state.weeklyLBData}
            detail={detail}
          />
        )}
        {weeklyPrizeDShow && (
          <WeeklyPrizeDistribution
            show={weeklyPrizeDShow}
            hide={this.weekyPrizeDHide}
            isResponsive={isResponsiveModule()}
            activeWeekData={this.state.activeWeekData}
          />
        )}
        {this.state.showPrivate && (
          <PTPrivateContestModal
            ShowPrivate={this.state.showPrivate}
            MHide={this.hidePrivateModal}
            isResponsive={isResponsiveModule()}
            gotoPrivateContest={this.gotoPrivateContest}
          />
        )}
        {
          showParticipants &&
          <ParticipantsModal
            {...this.props}
            mShow={showParticipants}
            participantsData={participantsData}
            mHide={() => this.setState({ showParticipants: false })}
            item={participantsData}
            details={this.state.detail}
            isResponsive={isResponsiveModule()}
            isFor={"Live"}
          />
        }
      </div>
    );
  }
}
export default PTTourDetail;
