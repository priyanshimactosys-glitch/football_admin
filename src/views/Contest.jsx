import React, { lazy, Suspense } from 'react';
import { ProgressBar, OverlayTrigger, Tooltip } from 'react-bootstrap';
import Images from '../components/images';
import WSManager from "../WSHelper/WSManager";
import * as WSC from "../WSHelper/WSConstants";
import { AppLabels } from "../helper/AppLabels";
import CountdownTimer from './CountDownTimer';
import ContestDetailModal from '../Modals/ContestDetail';
import { createBrowserHistory } from 'history';
import { Utilities, checkBanState, _filter, _isUndefined, isDateTimePast, convertToTimestamp, getPrizeAmountLabel, formatEntryFee, parseURLDate, isResponsiveModule } from '../Utilities/Utilities';
import CustomHeader from '../components/CustomHeader';
import { Helmet } from "react-helmet";
import MetaData from "../helper/MetaData";
import { getPublicContestDetail, getPublicContestDetailMultiGame, getUserTeams, getMultigameUserTeams, joinContest, getPublicContestNetworkfantasy, getPublicContestDetailLF, getUserAadharDetail, getPublicContestLQ, joinQuizLive } from '../WSHelper/WSCallings';
import { MomentDateComponent } from '../Component/CustomComponent';
import * as Constants from "../helper/Constants";
import { AppSelectedSport, SELECTED_GAMET, GameType } from '../helper/Constants';
import ls from 'local-storage';
import ConfirmationPopup from '../Modals/ConfirmationPopup';
import Thankyou from '../Modals/Thankyou';
import { Trans } from 'react-i18next';
import { Timer } from 'Local/Components';
import { LQContestDetail } from 'LiveQuiz';
import LazyImage from 'LazyImage';
import { SetFantasyList } from 'JsonFiles/Sports';
import MultiFixtureCard from 'DFS/Component/DFSWithMultigame/FixtureDetail/MultiFixtureCard';
import Slider from "react-slick";
import _ from 'lodash';
const ReactSlickSlider = lazy(() => import('../Component/CustomComponent/ReactSlickSlider'));
const history = createBrowserHistory();
const location = history.location;
const queryString = require('query-string');
const parsed = queryString.parse(location.search);

var globalThis = null;
class Contest extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            contestData: '',
            prizeList: [],
            showContestDetail: false,
            FixtureData: '',
            referredCodeForSignup: '',
            userTeamListSend: [],
            TotalTeams: [],
            showConfirmationPopUp: false,
            is_network_contest: 0,
            allowCollection: Utilities.getMasterData().a_collection,
            allowRevFantasy: Utilities.getMasterData().a_reverse == '1',
            showRF: false,
            aadharData: '',
            showLQContestDetail: false,
            LQLobyyData: [],
            lineUpMasterIdOfCreatedTeam: '',
            contestDertail: ''
        }
    }
    UNSAFE_componentWillMount() {
        if (Utilities.getMasterData().a_dfst == 1) {
            ls.set('isDfsTourEnable', false)
        }
        Utilities.setScreenName('sharedcontest')
        WSManager.setShareContestJoin(true);
        if (parsed.nf != "" && parsed.nf != null && parsed.nf == 1) {
            this.setState({ is_network_contest: 1 })
        }
        this.checkOldUrlPattern();
        this.checkForUserRefferal();
    }
    checkOldUrlPattern = () => {
         const Sports = SetFantasyList.getFantasyList()
        let sportsId = this.props.match.params.sportsId;
        if (!(sportsId in Sports)) {
            if (sportsId in Sports.url) {
                let sportsId = this.props.match.params.sportsId;
                let contest_unique_id = this.props.match.params.contest_unique_id;
                this.props.history.replace("/" + Sports.url[sportsId] + "/contest/" + contest_unique_id);
                return;
            }
        }
    }
    checkForUserRefferal() {
        if (parsed.referral != "") {
            WSManager.setReferralCode(parsed.referral)
        }
    }
    processParam = () => {
        const data = this.props.match.params.contest_unique_id
        const contestUniqueId = data.split('&')[0];
        return contestUniqueId;
    };
    getPublicContest(data) {
        let param = {
            "contest_unique_id": Utilities.getMasterData().allow_referral == "1" ? data.contest_unique_id : this.processParam()
        }
        let methodApi = Constants.SELECTED_GAMET == Constants.GameType.LiveQuiz ? getPublicContestLQ : (this.state.is_network_contest == 1 ? getPublicContestNetworkfantasy : Constants.SELECTED_GAMET == Constants.GameType.MultiGame ? getPublicContestDetailMultiGame : Constants.SELECTED_GAMET == Constants.GameType.LiveFantasy ? getPublicContestDetailLF : getPublicContestDetail);
        methodApi(param).then((apiResponseData) => {
            if (apiResponseData.response_code == WSC.successCode) {
                let responseJson = apiResponseData.data
                if (Constants.SELECTED_GAMET != Constants.GameType.LiveQuiz && responseJson.match) {
                    const { match, current_prize, prize_distibution_detail, ..._apiResponseData } = responseJson
                    responseJson = {
                        ..._apiResponseData, ...match[0], match_list: match, current_prize: JSON.parse(current_prize), prize_distibution_detail: JSON.parse(prize_distibution_detail),
                        game_starts_in: convertToTimestamp(responseJson.season_scheduled_date), playing_announce: match[0].playing_announce
                    }
                }
                this.setState({
                    contestData: responseJson,
                    prizeList: Constants.SELECTED_GAMET != Constants.GameType.LiveQuiz ? responseJson.prize_distibution_detail : JSON.parse(responseJson.prize_detail),
                    showRF: false,
                    isSecIn: responseJson.is_2nd_inning == "1"
                })
                if (responseJson.total_user_joined == responseJson.size) {
                    Utilities.showToast(AppLabels.Entry_for_the_contest, 3000);
                }
                if (Constants.SELECTED_GAMET == Constants.GameType.LiveQuiz ? isDateTimePast(responseJson.season_schedule_date) : isDateTimePast(responseJson.scheduled_date)) {
                    if (Constants.SELECTED_GAMET == Constants.GameType.LiveQuiz) {
                        Utilities.showToast(this.props.t("Quiz is on countdown. You cannot join the contests now."), 3000);
                    } else {
                        Utilities.showToast("Match already started. You can't save your team.", 3000);
                    }
                }
            }
        })
    }
    componentDidMount() {
        globalThis = this;
        const matchParam = this.props.match.params
        this.getPublicContest(matchParam)
        if (WSManager.loggedIn() && Utilities.getMasterData().a_aadhar == "1") {
            if (WSManager.getProfile().aadhar_status != 1) {
                getUserAadharDetail().then((responseJson) => {
                    if (responseJson && responseJson.response_code == WSC.successCode) {
                        this.setState({ aadharData: responseJson.data }, () => {
                            WSManager.updateProfile(this.state.aadharData)
                        });
                    }
                })
            }
            else {
                let aadarData = {
                    'aadhar_status': WSManager.getProfile().aadhar_status,
                    "aadhar_id": WSManager.getProfile().aadhar_detail.aadhar_id
                }
                this.setState({ aadharData: aadarData });
            }
        }
    }
    ContestDetailShow = (data) => {
        this.setState({ fixturedContestData: { contest: data } }, () => {
            this.setState({
                FixtureData: data,
                showContestDetail: true,
            });
        });
        if (WSManager.loggedIn()) {
            this.getUserLineUpListApi();
        }
    }
    ContestDetailHide = () => {
        this.setState({
            showContestDetail: false,
        });
    }
    ConfirmatioPopUpShow = (data) => {
        this.setState({
            showConfirmationPopUp: true,
        });
    }
    ConfirmatioPopUpHide = () => {
        this.setState({
            showConfirmationPopUp: false,
        });
    }
    getUserLineUpListApi = async () => {
        let param = {
            "sports_id": AppSelectedSport,
            "collection_master_id": this.state.contestData.collection_master_id,
        }
        this.setState({ isLoaderShow: true })
        let user_data = ls.get('profile');
        var user_unique_id = 0;
        if (user_data && user_data.user_unique_id) {
            user_unique_id = user_data.user_unique_id;
        }
        var api_response_data = SELECTED_GAMET === GameType.DFS ? await getUserTeams(param, user_unique_id) : await getMultigameUserTeams(param, user_unique_id);;
        if (api_response_data) {
            let tList = this.state.isSecIn ? _filter(api_response_data, (obj, idx) => {
                return obj.is_2nd_inning == "1";
            }) : this.state.showRF ? _filter(api_response_data, (obj, idx) => {
                return obj.is_reverse == "1";
            }) : _filter(api_response_data, (obj, idx) => {
                return (obj.is_reverse != "1" && obj.is_2nd_inning != "1")
            })
            this.setState({
                userTeamListSend: tList,
                TotalTeams: tList
            })
            if (this.state.userTeamListSend) {
                let tempList = [];
                this.state.userTeamListSend.map((data, key) => {
                    tempList.push({ value: data, label: data.team_name })
                    return '';
                })
                this.setState({ userTeamListSend: tempList });
            }
        }
    }
    onSubmitBtnClickLQ = (data) => {
        this.setState({ LobyyData: data })
        if (!WSManager.loggedIn()) {
            setTimeout(() => {
                this.props.history.push({ pathname: '/signup', state: { joinContest: true, LobyyData: data } })
                Utilities.showToast(AppLabels.Please_Login_Signup_First, 3000);
            }, 10);
        } else {
            if (checkBanState(this.state.FixtureData, CustomHeader)) {
                if (this.state.TeamList != null && !_isUndefined(this.state.TeamList) && this.state.TeamList.length > 0) {
                    this.ContestDetailHideLQ();
                    setTimeout(() => {
                        this.setState({ showConfirmationPopUp: true, FixtureData: this.state.FixtureData })
                    }, 200);
                } else {
                    this.setState({ showConfirmationPopUp: true })
                    this.ContestDetailHideLQ();
                }
            } else {
                this.ContestDetailHideLQ();
            }
        }
    }
    isAllTeamJoined(contestData){
        const {TotalTeams} = this.state;
        const filteredIds = Object.entries(contestData && contestData.lm_ids).find(([key]) => key == contestData.contest_id);
        if(!filteredIds)
            return false;
        const finalIds = filteredIds && filteredIds[1].split(',') 
        if(!finalIds || !TotalTeams)
            return false;
        return !(TotalTeams.length>finalIds.length);  
     }
    goToJoinFlow = (data, FixturedContestItem) => {
        const filteredIds = (data && data.lm_ids) && Object.entries(data.lm_ids).find(([key]) => key == data.contest_id);
        const finalIds = filteredIds && filteredIds[1].split(',')
        ls.set('joinContestData', '');
        ls.set('joinContestData', {
            activeContestTab: 2,
            FixturedConData: FixturedContestItem,
            gotoMyT: 'MyTeam',
            joinTeams: finalIds,
            isTeamSelection: true
        });
        const regex = /[ \/,\s]/g;
        const date = data.second_innings_enable ? data['2nd_inning_date'] : data.season_scheduled_date
        if (data.match_list.length >= 1 && data.is_tour_game != 1) {
            data.home = data.match_list[0].home;
            data.home_flag = data.match_list[0].home_flag;
            data.away = data.match_list[0].away;
            data.away_flag = data.match_list[0].away_flag;
            data.league_name = data.league_name || data.match_list[0].league_name;
        } else if (data.is_tour_game == 1) {
            data.tournament_name_url = data.tournament_name.replaceAll(regex, '-')
            data.league_name_url = data.league_name && data.league_name.replaceAll(regex, '-')
        }
        let dateformaturl = parseURLDate(data.season_scheduled_date);
        let contestListingPath = Utilities.getSelectedSportsForUrl().toLowerCase() + '/contest-listing/' + data.collection_master_id + '/' + (data.is_tour_game == 1 ? data.league_name_url : data.league_name) + '-' + (data.is_tour_game == 1 ? data.tournament_name_url : (data.home + "-vs-" + data.away)) + "-" + dateformaturl;
        let CLPath = contestListingPath.toLowerCase() + "?sgmty=" + btoa(Constants.SELECTED_GAMET)
        this.props.history.push({ pathname: '/' + CLPath, state: { FixturedContest: this.state.FixtureData, LobyyData: data, lineupPath: CLPath } })
    }
    onSubmitBtnClick = (data) => {
        if (this.state.userTeamListSend.length > 0 && !this.isAllTeamJoined(data)) {
            let urlData = data;
            urlData = { ...urlData, playing_announce: urlData.match_list[0].playing_announce }
            this.setState({ LobyyData: urlData })
            let dateformaturl = Utilities.getUtcToLocal(urlData.season_scheduled_date);
            dateformaturl = new Date(dateformaturl);
            let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
            let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
            dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();
            let lineupPath = '';
            if (urlData.home) {
                lineupPath = '/lineup/' + urlData.home + "-vs-" + urlData.away + "-" + dateformaturl
            }
            else {
                let pathurl = Utilities.replaceAll(urlData.collection_name, ' ', '_');
                lineupPath = '/lineup/' + pathurl + "-" + dateformaturl
            }
            if (!WSManager.loggedIn()) {
                setTimeout(() => {
                    this.props.history.push({ pathname: '/signup', state: { lineupPath: lineupPath.toLowerCase(), joinContest: true, LobyyData: urlData, FixturedContest: this.state.contestData, resetIndex: 1, collection_master_id: urlData.collection_master_id, current_sport: AppSelectedSport, isReverseF: this.state.showRF, isSecIn: this.state.isSecIn, isPlayingAnnounced: urlData.playing_announce } })
                    Utilities.showToast(AppLabels.Please_Login_Signup_First, 3000);
                }, 10);
            }
            else {
                if (checkBanState(data, CustomHeader)) {
                    if (this.state.userTeamListSend.length > 1) {
                        this.goToJoinFlow(urlData, this.state.contestData)
                    } else if (this.state.userTeamListSend.length == 1) {
                        const { userTeamListSend } = this.state;
                        const lineup_master_id = userTeamListSend.length == 1 ? userTeamListSend[0].value.lineup_master_id : '';
                        this.setState({ showContestDetail: false, lineUpMasterIdOfCreatedTeam: lineup_master_id, showConfirmationPopUp: true })
                    }
                }
                this.setState({ showContestDetail: false },()=>{
                })
            }
        }
        else {
            WSManager.clearLineup();
            let urlData = data;
            urlData = { ...urlData, playing_announce: urlData.match_list[0].playing_announce }
              ls.set('Lineup_data', []);
            let dateformaturl = Utilities.getUtcToLocal(urlData.season_scheduled_date);
            dateformaturl = new Date(dateformaturl);
            let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
            let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
            dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();
            let lineupPath = '';
            if (urlData.home) {
                lineupPath = '/lineup/' + urlData.home + "-vs-" + urlData.away + "-" + dateformaturl
            }
            else {
                let pathurl = Utilities.replaceAll(urlData.collection_name, ' ', '_');
                lineupPath = '/lineup/' + pathurl + "-" + dateformaturl
            }
            if (WSManager.loggedIn()) {
                this.props.history.push({ pathname: lineupPath.toLowerCase(), state: { LobyyData: data, FixturedContest: this.state.contestData, resetIndex: 1, collection_master_id: urlData.collection_master_id, current_sport: AppSelectedSport, isReverseF: this.state.showRF, isSecIn: this.state.isSecIn, isPlayingAnnounced: urlData.playing_announce } })
            }
            else {
                this.props.history.push({ pathname: '/signup', state: { lineupPath: lineupPath.toLowerCase(), joinContest: true, LobyyData: data, FixturedContest: this.state.contestData, resetIndex: 1, collection_master_id: urlData.collection_master_id, current_sport: AppSelectedSport, isReverseF: this.state.showRF, isSecIn: this.state.isSecIn, isPlayingAnnounced: urlData.playing_announce } })
            }
        }
    }
    ConfirmEvent = (dataFromConfirmPopUp) => {
        if (dataFromConfirmPopUp.selectedTeam.lineup_master_id != null && dataFromConfirmPopUp.selectedTeam.lineup_master_id == "" || dataFromConfirmPopUp.selectedTeam == "") {
            Utilities.showToast(AppLabels.SELECT_NAME_FIRST, 1000);
        } else {
            if (checkBanState(dataFromConfirmPopUp.FixturedContestItem, CustomHeader)) {
                var currentEntryFee = 0;
                currentEntryFee = dataFromConfirmPopUp.entryFeeOfContest;
                if (currentEntryFee <= Number(dataFromConfirmPopUp.balanceAccToMaxPercent)) {
                    this.CallJoinGameApi(dataFromConfirmPopUp);
                } else {
                    WSManager.setFromConfirmPopupAddFunds(true);
                    WSManager.setContestFromAddFundsAndJoin(dataFromConfirmPopUp)
                    WSManager.setPaymentCalledFrom("SelectCaptainList")
                    this.props.history.push({ pathname: '/add-funds', state: { amountToAdd: dataFromConfirmPopUp.AmountToAdd }, contestDataForFunds: dataFromConfirmPopUp, fromConfirmPopupAddFunds: true, isSecIn: this.state.isSecIn });
                }
            }
            else {
                this.ConfirmatioPopUpHide();
            }
        }
    }
    createTeamAndJoin = (dataFromConfirmFixture, dataFromConfirmLobby) => {
        if (checkBanState(dataFromConfirmFixture, CustomHeader)) {
            WSManager.clearLineup();
            let urlData = this.state.LobyyData;
            let dateformaturl = Utilities.getUtcToLocal(urlData.season_scheduled_date);
            dateformaturl = new Date(dateformaturl);
            dateformaturl = dateformaturl.getDate() + '-' + (dateformaturl.getMonth() + 1) + '-' + dateformaturl.getFullYear();
            urlData = { ...urlData, playing_announce: urlData.match_list[0].playing_announce }
            if (urlData.home) {
                this.props.history.push({
                    pathname: '/lineup/' + urlData.home.toLowerCase() + "-vs-" + urlData.away.toLowerCase() + "-" + dateformaturl, state: {
                        FixturedContest: dataFromConfirmFixture,
                        LobyyData: { ...this.state.LobyyData, game_starts_in: convertToTimestamp(this.state.LobyyData.season_scheduled_date) },
                        resetIndex: 1, current_sport: Constants.AppSelectedSport, isSecIn: this.state.isSecIn, isReverseF: this.state.showRF, isPlayingAnnounced: urlData.playing_announce
                    }
                })
            }
            else {
                let collectionName = Utilities.replaceAll(urlData.collection_name, ' ', '_');
                this.props.history.push({ pathname: '/lineup/' + collectionName.toLowerCase() + "-" + dateformaturl, state: { FixturedContest: dataFromConfirmFixture, LobyyData: { ...this.state.LobyyData, game_starts_in: convertToTimestamp(this.state.LobyyData.season_scheduled_date) }, resetIndex: 1, current_sport: Constants.AppSelectedSport, isSecIn: this.state.isSecIn, isReverseF: this.state.showRF, isPlayingAnnounced: urlData.playing_announce } })
            }
        }
        else {
            this.ConfirmatioPopUpHide();
        }
    }
    CallJoinGameApi(dataFromConfirmPopUp) {
        let param = {
            "contest_id": dataFromConfirmPopUp.FixturedContestItem.contest_id,
            "lineup_master_id": dataFromConfirmPopUp.selectedTeam.value.lineup_master_id,
            "promo_code": dataFromConfirmPopUp.promoCode,
            "device_type": window.ReactNativeWebView ? WSC.deviceTypeAndroid : WSC.deviceType
        }
        this.setState({ isLoaderShow: true })
        let contestUid = dataFromConfirmPopUp.FixturedContestItem.contest_unique_id
        let contestAccessType = dataFromConfirmPopUp.FixturedContestItem.contest_access_type;
        let isPrivate = dataFromConfirmPopUp.FixturedContestItem.is_private;
        joinContest(param).then((responseJson) => {
            if (responseJson.response_code == WSC.successCode) {
                if (process.env.REACT_APP_SINGULAR_ENABLE > 0) {
                    let singular_data = {};
                    singular_data.user_unique_id = WSManager.getProfile().user_unique_id;
                    singular_data.contest_id = dataFromConfirmPopUp.FixturedContestItem.contest_id;
                    singular_data.contest_date = dataFromConfirmPopUp.lobbyDataItem.season_scheduled_date;
                    singular_data.fixture_name = dataFromConfirmPopUp.lobbyDataItem.collection_name;
                    singular_data.entry_fee = dataFromConfirmPopUp.FixturedContestItem.entryFeeOfContest;
                    if (window.ReactNativeWebView) {
                        let event_data = {
                            action: 'singular_event',
                            targetFunc: 'onSingularEventTrack',
                            type: 'Contest_joined',
                            args: singular_data,
                        }
                        window.ReactNativeWebView.postMessage(JSON.stringify(event_data));
                    }
                    else {
                        window.SingularEvent("Contest_joined", singular_data);
                    }
                }
                Utilities.gtmEventFire('join_contest', {
                    fixture_name: dataFromConfirmPopUp.lobbyDataItem.collection_name,
                    contest_name: dataFromConfirmPopUp.FixturedContestItem.contest_title != '' ? dataFromConfirmPopUp.FixturedContestItem.contest_title : getPrizeAmountLabel(dataFromConfirmPopUp.FixturedContestItem),
                    league_name: dataFromConfirmPopUp.lobbyDataItem.league_name,
                    entry_fee: dataFromConfirmPopUp.FixturedContestItem.entry_fee,
                    fixture_scheduled_date: Utilities.getFormatedDateTime(dataFromConfirmPopUp.lobbyDataItem.season_scheduled_date, 'YYYY-MM-DD HH:mm:ss'),
                    contest_joining_date: Utilities.getFormatedDateTime(new Date(), 'YYYY-MM-DD HH:mm:ss'),
                })
                this.ConfirmatioPopUpHide();
                if (contestAccessType == '1' || isPrivate == '1') {
                    let deviceIds = [];
                    deviceIds = responseJson.data.user_device_ids;
                    WSManager.updateFirebaseUsers(contestUid, deviceIds);
                }
                setTimeout(() => {
                    this.ThankYouModalShow()
                }, 300);
                WSManager.clearLineup();
            } else {
                Utilities.showToast(responseJson.global_error != "" ? responseJson.global_error : responseJson.message, 2000);
            }
        })
    }
    ThankYouModalShow = (data) => {
        this.setState({
            showThankYouModal: true,
        });
    }
    ThankYouModalHide = () => {
        this.setState({
            showThankYouModal: false,
        });
    }
    goToLobby = () => {
        if (SELECTED_GAMET == GameType.LiveQuiz) {
            this.props.history.push({
                pathname: "/live-quiz-contests",
                state: this.state.LQLobyyData
            });
        } else {
            this.props.history.push({ pathname: '/' });
        }
    }
    seeMyContest = () => {
        if (SELECTED_GAMET == GameType.LiveQuiz) {
            this.props.history.push({ pathname: '/my-contests/live-quiz', state: this.state.LQLobyyData });
        }
        else {
            this.props.history.push({ pathname: '/my-contests', state: { from: 'SelectCaptain' } });
        }
    }
    ShowProgressBar = (join, total) => {
        return join * 100 / total;
    }
    getContestWinnerCount(prizeDistributionDetail) {
        if (prizeDistributionDetail && prizeDistributionDetail.length > 0) {
            if ((prizeDistributionDetail[prizeDistributionDetail.length - 1].max) > 1) {
                return prizeDistributionDetail[prizeDistributionDetail.length - 1].max + " " + AppLabels.WINNERS
            } else {
                return prizeDistributionDetail[prizeDistributionDetail.length - 1].max + " " + AppLabels.WINNER
            }
        }
    }
    FixtureListFunction = (item) => {
        return (
            <div className="collection-list">
                <div className="display-table">
                    <div className="display-table-cell text-center v-mid w20">
                        <LazyImage src={Utilities.teamFlagURL(item.home_flag)} alt="" className="team-img" />
                    </div>
                    <div className="display-table-cell text-center v-mid w-lobby-40">
                        <div className="team-block">
                            <span className="team-name text-uppercase">{item.home}</span>
                            <span className="verses">{AppLabels.VS}</span>
                            <span className="team-name text-uppercase">{item.away}</span>
                        </div>
                        <div className="match-timing">
                            {
                                Utilities.showCountDown(item) ?
                                    <div className="countdown time-line">
                                        {item.game_starts_in && <CountdownTimer deadlineTimeStamp={item.game_starts_in} currentDateTimeStamp={item.today} />}
                                    </div> :
                                    <span> <MomentDateComponent data={{ date: item.season_scheduled_date, format: "D MMM - hh:mm A " }} /></span>
                            }
                        </div>
                    </div>
                    <div className="display-table-cell text-center v-mid w20">
                        <LazyImage src={Utilities.teamFlagURL(item.away_flag)} alt="" className="team-img" />
                    </div>
                </div>
            </div>
        );
    }
    getPrizeAmount = (prize_data) => {
        let prize_text = "Prizes";
        let is_tie_breaker = 0;
        let prizeAmount = { 'real': 0, 'bonus': 0, 'point': 0 };
        return (
            <React.Fragment>
                {
                    prize_data && prize_data.map(function (lObj, lKey) {
                        var amount = 0;
                        if (lObj.max_value) {
                            amount = parseFloat(lObj.max_value);
                        } else {
                            amount = parseFloat(lObj.amount);
                        }
                        if (lObj.prize_type == 3) {
                            is_tie_breaker = 1;
                        }
                        if (lObj.prize_type == 0) {
                            prizeAmount['bonus'] = parseFloat(prizeAmount['bonus']) + amount;
                        } else if (lObj.prize_type == 2) {
                            prizeAmount['point'] = parseFloat(prizeAmount['point']) + amount;
                        } else {
                            prizeAmount['real'] = parseFloat(prizeAmount['real']) + amount;
                        }
                    })
                }
                {
                    is_tie_breaker == 0 && prizeAmount.real > 0 ?
                        <span className="contest-prizes">{Utilities.getMasterData().currency_code}{parseFloat(prizeAmount.real).toFixed(0)}</span>
                        : is_tie_breaker == 0 && prizeAmount.bonus > 0 ? <span className="contest-prizes margin-contest"><i className="icon-bonus" />{parseFloat(prizeAmount.bonus).toFixed(0)}</span>
                            : is_tie_breaker == 0 && prizeAmount.point > 0 ? <span style={{ marginLeft: '14px', display: 'inlineBlock' }}> <LazyImage className="img-coin-contest" src={Images.IC_COIN} />{parseFloat(prizeAmount.point).toFixed(0)}</span>
                                : AppLabels.PRIZES
                }
            </React.Fragment>
        )
    }
    LQContestDetailShow = (item) => {
        this.setState({ showLQContestDetail: true, LQLobyyData: item })
    }
    ContestDetailHideLQ = () => {
        this.setState({ showLQContestDetail: false })
    }
    ConfirmEventLQ = (dataFromConfirmPopUp) => {
        this.JoinGameApiCall(dataFromConfirmPopUp)
    }
    JoinGameApiCall = (dataFromConfirmPopUp) => {
        var currentEntryFee = 0;
        currentEntryFee = dataFromConfirmPopUp.entryFeeOfContest;
        if (
            (dataFromConfirmPopUp.FixturedContestItem.currency_type == 2 && (parseInt(currentEntryFee) <= parseInt(dataFromConfirmPopUp.balanceAccToMaxPercent))) ||
            (dataFromConfirmPopUp.FixturedContestItem.currency_type != 2 && (parseFloat(currentEntryFee) <= parseFloat(dataFromConfirmPopUp.balanceAccToMaxPercent)))
        ) {
            this.CallJoinGameApiLQ(dataFromConfirmPopUp);
        }
        else {
            if (dataFromConfirmPopUp.FixturedContestItem.currency_type == 2) {
                if (Utilities.getMasterData().allow_buy_coin == 1) {
                    WSManager.setFromConfirmPopupAddFunds(true);
                    WSManager.setContestFromAddFundsAndJoin(dataFromConfirmPopUp)
                    WSManager.setPaymentCalledFrom("ContestListing")
                    this.props.history.push({ pathname: '/buy-coins', contestDataForFunds: dataFromConfirmPopUp, fromConfirmPopupAddFunds: true, state: { isFrom: 'contestList' } });
                }
                else {
                    this.props.history.push({ pathname: '/earn-coins', state: { isFrom: 'lineup-flow' } })
                }
            }
            else {
                WSManager.setFromConfirmPopupAddFunds(true);
                WSManager.setContestFromAddFundsAndJoin(dataFromConfirmPopUp)
                WSManager.setPaymentCalledFrom("ContestListing")
                this.props.history.push({ pathname: '/add-funds', state: { amountToAdd: dataFromConfirmPopUp.AmountToAdd }, contestDataForFunds: dataFromConfirmPopUp, fromConfirmPopupAddFunds: true, state: { amountToAdd: dataFromConfirmPopUp.AmountToAdd, LQLobyyData: this.state.LQLobyyData } });
            }
        }
    }
    CallJoinGameApiLQ(dataFromConfirmPopUp) {
        let ApiAction = joinQuizLive;
        let param = {
            'contest_id': dataFromConfirmPopUp.FixturedContestItem.contest_id
        }
        let contestUid = dataFromConfirmPopUp.FixturedContestItem.contest_unique_id
        let contestAccessType = dataFromConfirmPopUp.FixturedContestItem.contest_access_type;
        let isPrivate = dataFromConfirmPopUp.FixturedContestItem.is_private;
        ApiAction(param).then((responseJson) => {
            if (responseJson.response_code == WSC.successCode) {
                if (process.env.REACT_APP_SINGULAR_ENABLE > 0) {
                    let singular_data = {};
                    singular_data.user_unique_id = WSManager.getProfile().user_unique_id;
                    singular_data.contest_id = dataFromConfirmPopUp.FixturedContestItem.contest_id;
                    singular_data.contest_date = dataFromConfirmPopUp.lobbyDataItem.season_scheduled_date;
                    singular_data.fixture_name = dataFromConfirmPopUp.lobbyDataItem.collection_name;
                    singular_data.entry_fee = dataFromConfirmPopUp.FixturedContestItem.entryFeeOfContest;
                    if (window.ReactNativeWebView) {
                        let event_data = {
                            action: 'singular_event',
                            targetFunc: 'onSingularEventTrack',
                            type: 'Contest_joined',
                            args: singular_data,
                        }
                        window.ReactNativeWebView.postMessage(JSON.stringify(event_data));
                    }
                    else {
                        window.SingularEvent("Contest_joined", singular_data);
                    }
                }
                Utilities.gtmEventFire('join_contest', {
                    contest_name: dataFromConfirmPopUp.FixturedContestItem.contest_title != '' ? dataFromConfirmPopUp.FixturedContestItem.contest_title : getPrizeAmountLabel(dataFromConfirmPopUp.FixturedContestItem),
                    entry_fee: dataFromConfirmPopUp.FixturedContestItem.entry_fee,
                    fixture_scheduled_date: Constants.SELECTED_GAMET == Constants.GameType.LiveQuiz ? Utilities.getFormatedDateTime(dataFromConfirmPopUp.FixturedContestItem.schedule_date, 'YYYY-MM-DD HH:mm:ss') : Utilities.getFormatedDateTime(dataFromConfirmPopUp.FixturedContestItem.scheduled_date, 'YYYY-MM-DD HH:mm:ss'),
                    contest_joining_date: Utilities.getFormatedDateTime(new Date(), 'YYYY-MM-DD HH:mm:ss'),
                })
                if (contestAccessType == '1' || isPrivate == '1') {
                    let deviceIds = [];
                    deviceIds = responseJson.data.user_device_ids;
                    WSManager.updateFirebaseUsers(contestUid, deviceIds);
                }
                this.ConfirmatioPopUpHide();
                setTimeout(() => {
                    WSManager.googleTrackDaily(WSC.GA_PROFILE_ID, 'contestjoindaily');
                    WSManager.googleTrackDaily(WSC.GA_PROFILE_ID, 'contestjoindaily');
                    this.ThankYouModalShow()
                }, 300);
                WSManager.clearLineup();
            }
            else if (responseJson.response_code == WSC.BannedStateCode) {
                Utilities.showToast(AppLabels.USER_FROM_BANNED_STATE_ARE_NOT_ALLOWED, 3000)
            }
            else {
                if (Utilities.getMasterData().allow_self_exclusion == 1 && responseJson.data && responseJson.data.self_exclusion_limit == 1) {
                    this.ConfirmatioPopUpHide();
                    this.showUJC();
                }
                else {
                    Utilities.showToast(responseJson.global_error != "" ? responseJson.global_error : responseJson.message, 2000);
                }
            }
        })
    }


    showEntriesLeft = (contest, totalJoined, plusConfig) => {
              const contestFinalSize = (contest.guaranteed_prize == "4" && (Number(contest.size) < Number(contest.total_user_joined))) ? plusConfig.max_size : contest.size;
              const spotsLeft = contestFinalSize - contest.total_user_joined;
              return spotsLeft ? Utilities.numberWithCommas(spotsLeft) : 0
          }

    render() {
        globalThis = this;
        const {
            contestData,
            showContestDetail,
            FixtureData,
            showConfirmationPopUp,
            userTeamListSend,
            showThankYouModal,
            allowRevFantasy,
            showRF,
            aadharData,
            showLQContestDetail
        } = this.state;
        const HeaderOption = {
            back: false,
            filter: false,
            isPrimary: Constants.DARK_THEME_ENABLE ? false : true,
            title: AppLabels.Contest
        }
       var settingsMulti = {
                       touchThreshold: 10,
                       variableWidth: false,
                       initialSlide: 0,
                       dots: false,
                       autoplay: true,
                       autoplaySpeed: 2500,
                       infinite: false,
                       ...(isResponsiveModule() ? {
                           slidesToShow: 3,
                           slidesToScroll: 1,
                           // infinite: BannerList.length > 2 ? true : false,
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
                                       slidesToShow: 2.2,
                                       slidesToScroll: 1,
                                       // infinite: true,
                                   },
                               },
                           ]
                       } : {
                           slidesToShow: 2.2,
                           slidesToScroll: 1
                       }),
                       responsive: [
                           {
                               breakpoint: 767,
                               settings: {
                                   slidesToShow: 2.2,
                               }
                           },
                       ]
                   };
        let rookie_setting = Utilities.getMasterData().rookie_setting || '';
        let isRookie = contestData.group_id == rookie_setting.group_id;
        let is_tour_game = contestData.is_tour_game == 1 ? true : false;
        const plusConfig = contestData.guaranteed_prize == "4" ? JSON.parse(contestData.plus_config) : ''
        return (
            <div className={"web-container header-margin web-container-fixed share-contest-wrapper two-column-row" + (Constants.SELECTED_GAMET == Constants.GameType.MultiGame && contestData && contestData.match_list && contestData.match_list.length > 1 ? ' share-collection-wrapper' : ' ')+(isResponsiveModule(1))}>
                <Helmet titleTemplate={`${MetaData.template} | %s`}>
                    <meta name="keywords" content={MetaData.sharedcontest.keywords} />
                    <title>{MetaData.sharedcontest.title}</title>
                    <meta name="description" content={contestData ? contestData.collection_name + " | " + contestData.contest_name : MetaData.sharedcontest.description} />
                    <meta property="og:title" content={contestData ? contestData.contest_name : MetaData.sharedcontest.title}></meta>
                    <link rel="canonical" href={window.location.href} />
                </Helmet>
                <CustomHeader {...this.props} HeaderOption={HeaderOption} />
                <div className={`share-contest-wrap-main ${isResponsiveModule(1)} `}>
                <div className='content-dtmain '>
                <div className="contest-card contest-card-wrapper">
                    <div className="contest-card-header">
                        {
                            Constants.SELECTED_GAMET == Constants.GameType.LiveQuiz ?
                                <div className="livequiz-contest-header">
                                    {
                                        contestData &&
                                        <>
                                            <div className="livequiz-contest-title">{contestData.name} <span>({contestData.total_question} <Trans>Questions</Trans>)</span></div>
                                            <div className="livequiz-contest-schedule">
                                                <Timer date={contestData.schedule_date} />
                                            </div>
                                        </>
                                    }
                                </div>
                                :
                                <ul>
                                    {contestData.match_list && contestData.match_list.length == "1" &&
                                        <React.Fragment>
                                            {
                                                !is_tour_game &&
                                                <li className="team-left-side 1">
                                                    <div className="team-content-img">
                                                    {console.log("contestData",contestData)}
                                                        <LazyImage src={contestData.home_flag ? Utilities.teamFlagURL(contestData.home_flag) : ""} alt="" />
                                                    </div>
                                                    <span className="team-name">{contestData.home}</span>
                                                </li>
                                            }
                                            <li className="progress-middle">
                                                <div {...{ className: `team-content pb10 public-contest ${contestData.is_2nd_inning == 1 ? 'is_2nd_inning' : ''}` }}>
                                                    <p>{is_tour_game ? contestData.tournament_name : contestData.league_name}</p>
                                                    {
                                                        contestData.is_2nd_inning == 1 ?
                                                            <div className="sec-inning-label">
                                                                {AppLabels.JOIN_SEC_INNING}{" • "}<MomentDateComponent data={{ date: contestData.season_scheduled_date, format: "D MMM" }} />
                                                            </div>
                                                            :
                                                            <>
                                                                {
                                                                    Utilities.showCountDown(contestData) ?
                                                                        <div className="share-contest-countdown">
                                                                            {contestData.game_starts_in && <CountdownTimer deadlineTimeStamp={contestData.game_starts_in} />}
                                                                        </div> :
                                                                        <span className="share-contest-time-date">
                                                                            <MomentDateComponent data={{ date: contestData.season_scheduled_date, format: "D MMM - hh:mm A " }} />
                                                                        </span>
                                                                }
                                                            </>
                                                    }
                                                </div>
                                            </li>
                                            {
                                                !is_tour_game &&
                                                <li className="team-right-side">
                                                    <span className="team-name">{contestData.away}</span>
                                                    <div className="team-content-img">
                                                        <LazyImage src={contestData.away_flag ? Utilities.teamFlagURL(contestData.away_flag) : ""} alt="" />
                                                    </div>
                                                </li>
                                            }
                                        </React.Fragment>
                                    }
                                    {
                                    contestData.match_list && contestData.match_list.length > "1" &&
                                    <div className={`sliderr-multi`}>
                                        <Slider {...settingsMulti}>
                                            {
                                                _.map(contestData.match_list, (item, idx) => {
                                                    return (
                                                        <MultiFixtureCard item={item} msterId={contestData.collection_master_id} week_id={this.state.weekId} />
                                                    );
                                                })
                                            }
                                        </Slider>
                                    </div>
                                }
                                </ul>
                        }
                    </div>
                    <div className="contest-list contest-card-body" >
                        <div className="contest-list-header share-contest-vv">
                            <div className="contest-heading">
                                <div className="featured-icon-wrap">
                                    {contestData.multiple_lineup > 1 &&
                                        <span className="featured-icon new-featured-icon multi-feat" onClick={(e) => e.stopPropagation()}>{AppLabels.MULTI}</span>
                                    }
                                    {
                                        contestData.guaranteed_prize == 2 &&
                                        parseInt(contestData.total_user_joined) >= parseInt(contestData.minimum_size) &&
                                        <span className="featured-icon new-featured-icon gau-feat" onClick={(e) => e.stopPropagation()}>{AppLabels.GUARANTEED}</span>
                                    }
                                    {
                                        contestData.is_confirmed == 1 &&
                                        parseInt(contestData.total_user_joined) >= parseInt(contestData.minimum_size) &&
                                        <span className="featured-icon new-featured-icon conf-feat" onClick={(e) => e.stopPropagation()}>
                                            {AppLabels.CONFIRMED}
                                        </span>
                                    }
                                    {
                                        contestData.is_private == 1 &&
                                        <span style={{ position: "initial" }} className="featured-icon" onClick={(e) => e.stopPropagation()}>p</span>
                                    }
                                </div>
                                <h3 className="win-type position-relative">
                                    {
                                        contestData.contest_title ?
                                            <span>
                                                {contestData.contest_title}
                                                {
                                                    Constants.SELECTED_GAMET == Constants.GameType.DFS && allowRevFantasy && showRF &&
                                                    <OverlayTrigger trigger={['hover', 'focus']} placement="right" overlay={
                                                        <Tooltip id="tooltip" className="tooltip-featured">
                                                            <strong>{AppLabels.RF_TOOLTIP_TEXT}</strong>
                                                        </Tooltip>
                                                    }>
                                                        <LazyImage src={Images.REVERSE_FANTASY_ICON} alt="" className="rev-fan-img" />
                                                    </OverlayTrigger>
                                                }
                                                {this.state.isSecIn &&
                                                    <OverlayTrigger trigger={['hover']} placement="right" overlay={
                                                        <Tooltip id="tooltip" >
                                                            <strong>{AppLabels.SEC_INNING_CHANCES}</strong>
                                                        </Tooltip>
                                                    }><span onClick={(e) => e.stopPropagation()} className='sec-in-tool'>{AppLabels.SEC_INNING}</span></OverlayTrigger>}
                                            </span>
                                            :
                                            <span >
                                                <span className="text-uppercase " >
                                                    {AppLabels.WIN + " "}
                                                </span>
                                                {this.getPrizeAmount(this.state.prizeList)}
                                                {
                                                    Constants.SELECTED_GAMET == Constants.GameType.DFS && allowRevFantasy && showRF &&
                                                    <OverlayTrigger trigger={['hover', 'focus']} placement="right" overlay={
                                                        <Tooltip id="tooltip" className="tooltip-featured">
                                                            <strong>{AppLabels.RF_TOOLTIP_TEXT}</strong>
                                                        </Tooltip>
                                                    }>
                                                        <LazyImage src={Images.REVERSE_FANTASY_ICON} alt="" className="rev-fan-img" />
                                                    </OverlayTrigger>
                                                }
                                                {this.state.isSecIn &&
                                                    <OverlayTrigger trigger={['hover']} placement="right" overlay={
                                                        <Tooltip id="tooltip" >
                                                            <strong>{AppLabels.SEC_INNING_CHANCES}</strong>
                                                        </Tooltip>
                                                    }><span onClick={(e) => e.stopPropagation()} className='sec-in-tool'>{AppLabels.SEC_INNING}</span></OverlayTrigger>}
                                            </span>
                                    }
                                </h3>
                            </div>
                            <div className="display-table">
                                        {contestData.show_progress_bar == "0" &&
                                            <div className='display-table-cell'>
                                                <div className='participatns-joined-tag mt-3'>
                                                    <i className='icon-parti-ic' /> {Utilities.numberWithCommas(parseFloat(contestData.total_user_joined))} <Trans>Participant(s) joined</Trans>
                                                </div>
                                            </div>}
                               {contestData.show_progress_bar == "1" &&  <div className="progress-bar-default display-table-cell v-mid" >
                                    <ProgressBar now={globalThis.ShowProgressBar(contestData.total_user_joined, contestData.size)} className={parseInt(contestData.total_user_joined) >= parseInt(contestData.minimum_size) ? ' ' : 'danger-area'} />
                                            <div className="progress-bar-value" >
                                                {
                                                    <><span className="total-entries">{this.showEntriesLeft(contestData, contestData.total_user_joined, plusConfig)} {' ' + AppLabels.SPOTS_LEFT}</span>
                                                        <span className="min-entries">{Utilities.numberWithCommas((contestData.guaranteed_prize == "4" && Number(contestData.size) < Number(contestData.total_user_joined)) ? plusConfig.max_size : contestData.size)}{" " + AppLabels.SPOTS} </span></>
                                                }
                                            </div>
                                </div>}
                                <div className="display-table-cell v-mid position-relative entry-criteria pl15" >
                                    {parseInt(contestData.total_user_joined) < parseInt(contestData.size) && <button onClick={() => Constants.SELECTED_GAMET == Constants.GameType.LiveQuiz ? this.LQContestDetailShow(contestData) : this.ContestDetailShow(contestData)}
                                        className={"white-base btnStyle btn-rounded btn btn-primary " + (isRookie ? ' btn-rookie' : '')}
                                        disabled={(isDateTimePast(contestData.season_scheduled_date) && contestData.is_2nd_inning!='1') || contestData.total_user_joined == contestData.size}
                                    >
                                        {
                                            contestData.currency_type == 2 ?
                                                <React.Fragment>
                                                    <LazyImage src={Images.IC_COIN} alt="" className="img-coin" />
                                                    {formatEntryFee(contestData.entry_fee)}
                                                </React.Fragment>
                                                :
                                                <>
                                                    {contestData.currency_type == 1 &&
                                                        <>
                                                            {
                                                                contestData.entry_fee > 0 ?
                                                                    <React.Fragment>
                                                                        <span className="currency-span">{Utilities.getMasterData().currency_code}</span>
                                                                        <span>{formatEntryFee(contestData.entry_fee)}</span>
                                                                    </React.Fragment>
                                                                    :
                                                                    <React.Fragment>
                                                                        <span>{AppLabels.FREE}</span>
                                                                    </React.Fragment>
                                                            }
                                                        </>
                                                    }
                                                    {contestData.currency_type == 2 &&
                                                        <React.Fragment>
                                                            <LazyImage src={Images.COINS} alt="" className="beans-img" />
                                                            <span>{formatEntryFee(contestData.entry_fee)}</span>
                                                        </React.Fragment>
                                                    }
                                                </>
                                        }
                                        {isRookie && <LazyImage style={{ top: '-23px' }} src={Images.ROOKIE_LOGO} alt='' className='rookie-img' />}
                                    </button>}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <button className="btn-block btn-primary bottom btn btn-default" onClick={() => this.props.history.push('/lobby')}>{AppLabels.GO_TO_LOBBY}</button>
                </div>
                </div>
                {showContestDetail &&
                    <ContestDetailModal {...this.props} profileShow={aadharData}
                        showPCError={true}
                        LobyyData={contestData}
                        IsContestDetailShow={showContestDetail}
                        onJoinBtnClick={this.onSubmitBtnClick}
                        IsContestDetailHide={this.ContestDetailHide}
                        isSecIn={this.state.isSecIn}
                        OpenContestDetailFor={contestData}
                        fixturedContestData={this.state.fixturedContestData}
                        isFrom='share'
                         />
                }
                {
                    showLQContestDetail &&
                    <LQContestDetail
                        profileShow={this.state.aadharData}
                        IsContestDetailShow={showLQContestDetail}
                        onJoinBtnClick={this.onSubmitBtnClickLQ}
                        IsContestDetailHide={this.ContestDetailHideLQ}
                        OpenContestDetailFor={this.state.LQLobyyData}
                        activeTabIndex={2}
                        LobyyData={this.state.LQLobyyData}
                        aadharData={this.state.aadharData}
                        {...this.props} />
                }
                {showConfirmationPopUp &&
                    <ConfirmationPopup
                        IsConfirmationPopupShow={this.ConfirmatioPopUpShow}
                        IsConfirmationPopupHide={this.ConfirmatioPopUpHide}
                        TeamListData={userTeamListSend}
                        FixturedContest={Constants.SELECTED_GAMET == Constants.GameType.LiveQuiz ? this.state.LQLobyyData : FixtureData}
                        ConfirmationClickEvent={Constants.SELECTED_GAMET == Constants.GameType.LiveQuiz ? this.ConfirmEventLQ : this.ConfirmEvent}
                        CreateTeamClickEvent={this.createTeamAndJoin}
                        lobbyDataToPopup={Constants.SELECTED_GAMET == Constants.GameType.LiveQuiz ? this.state.LQLobyyData : FixtureData}
                        fromContestListingScreen={false}
                        TotalTeam={[]}
                        createdLineUp={this.state.lineUpMasterIdOfCreatedTeam}
                        isQuiz={Constants.SELECTED_GAMET == Constants.GameType.LiveQuiz ? true : false}
                    />
                }
                {showThankYouModal &&
                    <Thankyou
                        ThankyouModalShow={this.ThankYouModalShow}
                        ThankYouModalHide={this.ThankYouModalHide}
                        goToLobbyClickEvent={this.goToLobby}
                        seeMyContestEvent={this.seeMyContest}
                    />
                }
            </div>
        )
    }
}
Contest.defaultProps = {
    t: () => { }
}
export default Contest