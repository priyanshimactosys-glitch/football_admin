import React from 'react';
import { Row, Col, Button } from 'react-bootstrap';
import Images from 'components/images';
import { Helmet } from "react-helmet";
import { AppLabels } from "helper/AppLabels";
import CustomHeader from 'components/CustomHeader';
import * as Constants from "helper/Constants";
import WSManager from "WSHelper/WSManager";
import { Utilities, _Map, _isUndefined, _filter, _cloneDeep, checkBanState, _isEmpty, isResponsiveModule, formatEntryFee, parseURLDate } from 'Utilities/Utilities';
import MetaData from "helper/MetaData";
import ls from 'local-storage';
import CountdownTimer from 'views/CountDownTimer';
import { AppSelectedSport, DARK_THEME_ENABLE } from 'helper/Constants';
import { NoDataView } from 'Component/CustomComponent';
import { createBrowserHistory } from 'history';
import { getUserTeams, getMultigameUserTeams, getH2HContestList, getH2HBannerList, getH2HJoinedContestList, getUserAadharDetail } from "WSHelper/WSCallings";
import * as WSC from "WSHelper/WSConstants";
import { RulesScoringModal } from 'Modals';
import Skeleton, { SkeletonTheme } from 'react-loading-skeleton';
import { H2HBannerSlider, WhatIsH2HChallengeModal, H2HJoinedContestSlider } from 'DFS/Component/H2HChallenge';
import { Timer } from 'Local/Components';
import { Trans } from 'react-i18next';
import LazyImage from 'LazyImage';
import eventEmitter from 'helper/eventEmitter';
import { SetFantasyList } from 'JsonFiles/Sports';
import { getUserTeam } from 'DFS/Actions';
import PQueue from "p-queue/dist";
var globalThis = null;
const history = createBrowserHistory();
const location = history.location;
const queryString = require('query-string');
const parsed = queryString.parse(location.search);
class H2hDetail extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            lineup_master_id: '',
            lineup_master_idArray: [],
            FixturedContest: [],
            sortContestList: [],
            ShimmerList: [1, 2, 3, 4, 5, 6],
            showContestDetail: false,
            WinnerCount: [],
            FixtureData: '',
            FixturedContestTotal: 0,
            SortContestTotal: '',
            FixturedPinContest: [],
            TeamList: [],
            TotalTeam: [],
            LobyyData: !_isUndefined(props.location.state) ? props.location.state.LobyyData : [],
            userTeamListSend: [],
            showSharContestModal: false,
            activeTab: "",
            showLoadMore: true,
            hasMore: false,
            isListLoading: false,
            LoaderShow: false,
            showContestListFitler: false,
            showAlert: false,
            entry_fee_from: "",
            entry_fee_to: "",
            participants_from: "",
            participants_to: "",
            prizepool_from: "",
            prizepool_to: "",
            allowCollection: Utilities.getMasterData().a_collection,
            showCollectionInfo: false,
            showGroupView: typeof ls.get("show_group_view") == 'undefined' || ls.get("show_group_view") == null ? true : ls.get("show_group_view"),
            allContestData: [],
            isNewCJoined: false,
            activeContestTab: 0,
            isLoading: true,
            myContestCount: 0,
            myTeamCount: 0,
            showRulesModal: false,
            allTeamData: [],
            showTeamModal: false,
            windowWidth: window.innerWidth > 550 ? 540 : window.innerWidth,
            showCM: true,
            CLCoachMarkStatus: ls.get('cl-coachmark') ? ls.get('cl-coachmark') : 0,
            showMG: true,
            MGCoachMarkStatus: ls.get('MGCLC') ? ls.get('MGCLC') : 0,
            showModalNo: ((Constants.SELECTED_GAMET == Constants.GameType.DFS && ls.get('cl-coachmark') != 1) || (Constants.SELECTED_GAMET == Constants.GameType.MultiGame && ls.get('MGCLC') != 1)) ? 1 : 2,
            showUJC: false,
            showDAM: false,
            showRF: this.props && this.props.location && this.props.location.state && this.props.location.state.isReverseF || false,
            showRFNPP: false,
            allowRevFantasy: Utilities.getMasterData().a_reverse == '1',
            HeaderOption: {
                back: true,
                isPrimary: DARK_THEME_ENABLE ? false : true,
                fixture: true,
                filter: false,
                title: '',
                hideShadow: false,
                goBackLobby: !_isUndefined(props.location.state) ? props.location.state.isFromPM : false
            },
            isSecondInning: !_isUndefined(props.location.state) ? (props.location.state.is_2nd_inning || parsed.sit) : (parsed.sit || false),
            isBenchEnable: Utilities.getMasterData().bench_player == '1',
            ContestTabList: [
                {
                    label: AppLabels.ALL_CONTEST,
                    value: 0
                },
                {
                    label: AppLabels.MY_CONTEST,
                    value: 1
                },
                {
                    label: AppLabels.MYTEAMS,
                    value: 2
                }
            ],
            allowH2HChallenge: Utilities.getMasterData().h2h_challenge == '1',
            showH2H: false,
            H2Hchallange: [],
            H2HBannerList: [],
            H2HJoinedContestList: [],
            showOppData: false,
            showH2hModal: false,
            isDFSMulti: Constants.SELECTED_GAMET == Constants.GameType.DFS && Utilities.getMasterData().dfs_multi == 1 ? true : false,
            entry_fee_max: 0,
            participants_max: 0,
            prizepool_max: 0,
            myContestListData: [],
            showRookieHTP: false,
            aadharData: '',
            isLoading: false,
            bn_state: localStorage.getItem('banned_on') || 0
        }
    }
    componentDidMount() {
        this.headerRef.GetHeaderProps("lobbyheader", '', '', this.state.LobyyData ? this.state.LobyyData : this.props.location.state.LobyyData);
        globalThis = this;
        this.h2hCallangeData()
    }
    UNSAFE_componentWillReceiveProps(nextProps) {
        if (this.props.location.state && (this.props.location.state.reload != nextProps.location.state.reload)) {
            this.h2hCallangeData()
        }
    }
    apiCallH2HContest = (CollectionData, resolve = () => { }) => {
        const Sports = SetFantasyList.getFantasyList()
        let collMasterId = CollectionData.collection_master_id ? CollectionData.collection_master_id : this.props.match.params.collection_master_id
        let SID = CollectionData.sportsId ? Sports[CollectionData.sportsId] : Sports[this.props.match.params.sportsId]
        this.setState({
            isLoading: true
        })
        let param = {
            "sports_id": SID,
            "collection_master_id": collMasterId,
        }
        getH2HContestList(param).then((responseJson) => {
            if (responseJson.response_code == WSC.successCode) {
                let tmpArray = responseJson.data
                this.setState({
                    H2Hchallange: responseJson.data ? responseJson.data : [],
                    allContestData: responseJson.data ? responseJson.data : [],
                    sortContestList: tmpArray,
                    isLoading: false
                })
                let list = responseJson.data;
                let inital = 4;
                let counter = 0;
                for (var i = 0; i < list.length; i++) {
                    if (inital <= i) {
                        if (counter == 4) {
                            list[i]['status'] = 1;
                            counter = 0;
                            counter = counter + 1;
                        }
                        else {
                            counter = counter + 1;
                            list[i]['status'] = counter;
                        }
                    }
                    else {
                        counter = counter + 1;
                        list[i]['status'] = counter;
                    }
                }
                this.setState({
                    H2Hchallange: list ? list : []
                }, resolve)
            }
        })
    }
    getPrizeAmount = (prize_data, status) => {
        let prizeAmount = this.getWinCalculation(prize_data.prize_distibution_detail);
        return (
            <React.Fragment>
                {
                    prizeAmount.is_tie_breaker == 0 && prizeAmount.real > 0 ?
                        <span className={status == 1 ? "white-dv" : "contest-prizes"}>
                            {Utilities.getMasterData().currency_code}
                            {Utilities.getPrizeInWordFormat(prizeAmount.real)}
                        </span>
                        : prizeAmount.is_tie_breaker == 0 && prizeAmount.bonus > 0 ? <div className={status == 1 ? "white-dv" : "contest-listing-prizes"} ><i style={{ marginLeft: status == 1 ? 4 : '' }} className="icon-bonus" />{Utilities.numberWithCommas(parseFloat(prizeAmount.bonus).toFixed(0))}</div>
                            : prizeAmount.is_tie_breaker == 0 && prizeAmount.point > 0 ? <span style={{ display: 'inlineBlock' }}> <LazyImage style={{ height: 15, width: 15, marginLeft: status == 1 ? 4 : '' }} className="img-coin" alt='' src={Images.IC_COIN} />{Utilities.numberWithCommas(parseFloat(prizeAmount.point).toFixed(0))}</span>
                                : AppLabels.PRIZES
                }
            </React.Fragment>
        )
    }
    handleJson = (data) => {
        try {
            return JSON.parse(data)
        } catch {
            return data
        }
    }
    getWinCalculation = (pdata) => {
        let prize_data = this.handleJson(pdata)
        let prizeAmount = { 'real': 0, 'bonus': 0, 'point': 0, 'is_tie_breaker': 0 };
        prize_data && prize_data.map(function (lObj, lKey) {
            var amount = 0;
            if (lObj.max_value) {
                amount = parseFloat(lObj.max_value);
            } else {
                amount = parseFloat(lObj.amount);
            }
            if (lObj.prize_type == 3) {
                prizeAmount['is_tie_breaker'] = 1;
            }
            if (lObj.prize_type == 0) {
                prizeAmount['bonus'] = parseFloat(prizeAmount['bonus']) + amount;
            } else if (lObj.prize_type == 2) {
                prizeAmount['point'] = parseFloat(prizeAmount['point']) + amount;
            } else {
                prizeAmount['real'] = parseFloat(prizeAmount['real']) + amount;
            }
        })
        return prizeAmount;
    }
    H2hModalShow = () => {
        this.setState({
            showH2hModal: true,
        });
    }
    H2hModalHide = () => {
        this.setState({
            showH2hModal: false,
        });
    }
    openRulesModal = () => {
        this.setState({
            showRulesModal: true,
        });
    }
    hideRulesModal = () => {
        this.setState({
            showRulesModal: false,
        });
    }
    redirectToMyTeams() {
        let urlData = this.state.LobyyData;
        WSManager.clearLineup()
        let dateformaturl = Utilities.getUtcToLocal(urlData.season_scheduled_date);
        dateformaturl = new Date(dateformaturl);
        dateformaturl = dateformaturl.getDate() + '-' + (dateformaturl.getMonth() + 1) + '-' + dateformaturl.getFullYear();
        if (urlData.home) {
            this.props.history.push({ pathname: '/lineup/' + urlData.home.toLowerCase() + "-vs-" + urlData.away.toLowerCase() + "-" + dateformaturl, state: { FixturedContest: {...this.state.LobyyData, is_h2h_join: 1}, LobyyData: {...this.state.LobyyData, is_h2h_join: 1}, from: 'MyTeams', isFromMyTeams: true, isFrom: "MyTeams", resetIndex: 1, current_sport: Constants.AppSelectedSport, isReverseF: this.state.showRF, isSecIn: this.state.isSecondInning, aadharData: this.state.aadharData } })
        }
        else {
            let collectionName = Utilities.replaceAll(urlData.collection_name, ' ', '_');
            this.props.history.push({ pathname: '/lineup/' + collectionName.toLowerCase() + "-" + dateformaturl, state: { FixturedContest: {...this.state.LobyyData, is_h2h_join: 1}, LobyyData: {...this.state.LobyyData, is_h2h_join: 1}, from: 'MyTeams', isFromMyTeams: true, isFrom: "MyTeams", resetIndex: 1, current_sport: Constants.AppSelectedSport, isReverseF: this.state.showRF, isSecIn: this.state.isSecondInning, aadharData: this.state.aadharData } })
        }
    }
    aadharConfirmation = () => {
        let { aadharData } = this.state
        if (WSManager.loggedIn()) {
            if (aadharData.aadhar_status == "0" && aadharData.aadhar_id != "0") {
                Utilities.showToast(AppLabels.VERIFICATION_PENDING_MSG, 3000);
                this.props.history.push({ pathname: '/aadhar-verification' })
            }
            else {
                Utilities.showToast(AppLabels.AADHAAR_NOT_UPDATED, 3000);
                this.props.history.push({ pathname: '/aadhar-verification' })
            }
        } else {
            this.goToSignup()
        }
    }
    updateAdharStatus = (event, FixturedContestItem) => {
        if (WSManager.getProfile().aadhar_status != 1) {
            getUserAadharDetail().then((responseJson) => {
                if (responseJson && responseJson.response_code == WSC.successCode) {
                    this.setState({ aadharData: responseJson.data }, () => {
                        WSManager.updateProfile(this.state.aadharData)
                        this.aadharConfirmation()
                    });
                }
            })
        }
        else {
            let aadarData = {
                'aadhar_status': WSManager.getProfile().aadhar_status,
                "aadhar_id": WSManager.getProfile().aadhar_detail.aadhar_id
            }
            this.setState({ aadharData: aadarData }, () => {
                globalThis.joinGame(event, FixturedContestItem)
            });
        }
    }
    goToJoinFlow = (data, FixturedContestItem) => {
                const array= [];
                this.state.H2Hchallange.map((item)=>{
                      array.push(item.contest_id)
                })
                const finalIds = array;
                    ls.set('joinContestData', '');
                    ls.set('joinContestData', {
                                    activeContestTab: 2,
                                    FixturedConData: FixturedContestItem,
                                    gotoMyT: 'MyTeam',
                                    joinTeams: finalIds ? finalIds : [],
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
                let CLPath = contestListingPath.toLowerCase() + "?sgmty=" + btoa(Constants.SELECTED_GAMET).replaceAll(' ', '-')
                this.props.history.push({ pathname: '/' + CLPath.replaceAll(' ', '-'), state: { FixturedContest: {...this.state.FixtureData, is_h2h_join: 1}, LobyyData: {...data, is_h2h_join: 1}, lineupPath: CLPath.replaceAll(' ', '-') } })
    }
    goToBack = (data, FixturedContestItem) => {
                const array= [];
                this.state.H2Hchallange.map((item)=>{
                      array.push(item.contest_id)
                })
                
            const regex = /[ \/,\s]/g;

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

                let CLPath = contestListingPath.toLowerCase() + "?sgmty=" + btoa(Constants.SELECTED_GAMET).replaceAll(' ', '-')

                this.props.history.push({ pathname: '/' + CLPath.replaceAll(' ', '-'), state: { FixturedContest: this.state.FixtureData, LobyyData: data, lineupPath: CLPath.replaceAll(' ', '-') } })
    }
    check(event, FixturedContestItem, bn_state) {
        event.stopPropagation();
        if (bn_state == 1 || bn_state == 2) {
            if (Utilities.getMasterData().a_aadhar == "1" && FixturedContestItem.entry_fee > 0) {
                globalThis.updateAdharStatus(event, FixturedContestItem)
            }
            else {
                globalThis.joinGame(event, FixturedContestItem)
            }
        }
        else if (bn_state == 0) {
            if (Utilities.getMasterData().a_aadhar == "1" && FixturedContestItem.entry_fee > 0) {
                globalThis.updateAdharStatus(event, FixturedContestItem)
            }
            else {
                globalThis.joinGame(event, FixturedContestItem)
            }
        }
        else {
            globalThis.goToSignup()
        }
    }
    goToSignup = () => {
        this.props.history.push("/signup")
    }
    joinGame(event, FixturedContestItem, teamListData) {
        if (event) {
            event.stopPropagation();
        }
        if (checkBanState(FixturedContestItem, CustomHeader)) {
            WSManager.clearLineup();
            if (this.state.TeamList.length > 0 || (teamListData && teamListData != null && teamListData.length > 0)) {
                
                this.setState({ FixtureData: FixturedContestItem }, () => {
                    if(this.state.TeamList.length>1){
                    this.goToJoinFlow(this.state.LobyyData,FixturedContestItem);
                    }else{
                     this.ConfirmationModalInit();
                    }
                })
            }
            else {
                if (this.state.TotalTeam.length == parseInt(Utilities.getMasterData().a_teams)) {
                    this.openAlert()
                }
                else if (this.state.showRF && this.state.allowRevFantasy) {
                    this.showRFNotPlayingModal(FixturedContestItem, teamListData)
                }
                else {
                    this.goToLineup(FixturedContestItem)
                }
            }
            WSManager.setFromConfirmPopupAddFunds(false);
        }
    }
    goToLineup = (FixturedContestItem) => {
        let urlData = this.state.LobyyData;
        let dateformaturl = Utilities.getUtcToLocal(urlData.season_scheduled_date);
        dateformaturl = new Date(dateformaturl);
        let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
        let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
        dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();
        let lineupPath = ''
        if (urlData.home) {
            lineupPath = '/lineup/' + urlData.home + "-vs-" + urlData.away + "-" + dateformaturl
        }
        else {
            lineupPath = '/lineup/' + Utilities.replaceAll(urlData.collection_name, ' ', '_')
        }
        this.props.history.push({ pathname: lineupPath.toLowerCase(), state: { FixturedContest: {...FixturedContestItem, is_h2h_join: 1}, LobyyData: {...this.state.LobyyData, is_h2h_join: 1}, resetIndex: 1, isCollectionEnable: (Constants.SELECTED_GAMET == Constants.GameType.MultiGame && this.state.LobyyData.match_list && this.state.LobyyData.match_list.length > 1), current_sport: Constants.AppSelectedSport, isReverseF: this.state.showRF, isSecIn: this.state.isSecondInning, isFrom: 'MyTeams', aadharData: this.state.aadharData } })
    }
    getUserLineUpListApi = async (CMID, resolve = () => { }) => {
        let param = {
            "sports_id": AppSelectedSport,
            "collection_master_id": CMID,
        }
        let user_data = ls.get('profile');
        var user_unique_id = 0;
        if (user_data && user_data.user_unique_id) {
            user_unique_id = user_data.user_unique_id;
        }
        var api_response_data = Constants.SELECTED_GAMET == Constants.GameType.DFS ? await getUserTeam(param, user_unique_id) : await getMultigameUserTeams(param, user_unique_id);
        if (api_response_data) {
            let tList = _filter(api_response_data, (obj, idx) => {
                return (obj.is_reverse != "1" && obj.is_2nd_inning != "1")
            })
            this.setState({
                TotalTeam: api_response_data,
                TeamList: tList,
                userTeamListSend: tList,
            }, () => {
                if (this.state.userTeamListSend) {
                    let tempList = [];
                    this.state.userTeamListSend.map((data, key) => {
    
                        tempList.push({ value: data, label: data.team_name })
                        return '';
                    })
                    this.setState({ userTeamListSend: tempList });
                }
                resolve()
            })
        }
    }
    apiCallH2HBanner = () => {
        let param = {}
        getH2HBannerList(param).then((responseJson) => {
            if (responseJson.response_code == WSC.successCode) {
                this.setState({
                    H2HBannerList: responseJson.data
                })
            }
        })
    }
    getUserContestData = async (CollectionData, resolve = () => { }) => {        
        const API = {
            "GET_USER_CONTEST_DATA": `${WSC.fantasyURL}fantasy/lobby/get_user_contest_data`
        }
        let param = {
            "collection_master_id": CollectionData.collection_master_id,
        }
        const user_data = await WSManager.Rest(API.GET_USER_CONTEST_DATA, param);
        this.setState({
            userData: user_data.data
        }, resolve);
    }
    h2hCallangeData = () => {
        let matchParam = this.props.match.params;
        const queue = new PQueue({ concurrency: 1 });
        const myPromises = [
            () =>
                new Promise(resolve => {
                    if (this.props.location.state && this.props.location.state.userData) {
                        this.setState({
                            userData: this.props.location.state.userData
                        }, resolve);
                    } else {
                        this.getUserContestData(matchParam, resolve)
                    }
                }),
            () =>
                new Promise(resolve => {
                    if (WSManager.loggedIn() && (this.state.userData && this.state.userData.team.length > 0)) {
                        this.getUserLineUpListApi(matchParam.collection_master_id, resolve);
                    } else {
                        resolve()
                    }
                }),
            () => new Promise(resolve => {
                if (this.props.location.state && this.props.location.state.H2Hchallange) {
                    this.setState({
                        H2Hchallange: this.props.location.state.H2Hchallange
                    }, resolve);
                } else {
                    this.apiCallH2HContest(matchParam, resolve)
                }
            }),
            () => new Promise(resolve => {
                this.apiCallH2HJoinedContestList(matchParam, resolve);
            })
        ];
        queue.addAll(myPromises);
    }
    apiCallH2HJoinedContestList = (CollectionData, resolve = () => { }) => {
        const Sports = SetFantasyList.getFantasyList()
        let param = {
            "sports_id": Sports[CollectionData.sportsId],
            "collection_master_id": CollectionData.collection_master_id,
            profileData: ''
        }
        getH2HJoinedContestList(param).then((responseJson) => {
            if (responseJson.response_code == WSC.successCode) {
                this.setState({
                    H2HJoinedContestList: responseJson.data
                }, resolve)
            }
        })
    }
    geoValidate = (event, item, bn_state) => {
        let globalThis = this;
        if (WSManager.loggedIn()) {
            if (bn_state == 1 || bn_state == 2) {
                if (item.entry_fee > 0) {
                    Utilities.bannedStateToast(bn_state)
                } else {
                    globalThis.check(event, item, bn_state)
                }
            }
            else {
                globalThis.check(event, item, bn_state)
            }
        }
        else {
            setTimeout(() => {
                this.props.history.push({ pathname: '/signup' })
                Utilities.showToast(AppLabels.Please_Login_Signup_First, 3000);
            }, 10);
        }
    }
    geoValidate = (event, item, bn_state) => {
        let globalThis = this;
        if(WSManager.loggedIn()){
        if (bn_state == 1 || bn_state == 2) {
            if (item.entry_fee > 0) {
                Utilities.bannedStateToast(bn_state)
            } else {
                globalThis.check(event, item, bn_state)
            }
        }
        if (bn_state == 0) {
            globalThis.check(event, item, bn_state)
        }
    }else{
        setTimeout(() => {
            this.props.history.push({ pathname: '/signup' })
            Utilities.showToast(AppLabels.Please_Login_Signup_First, 3000);
        }, 10);
    }
    }
    ConfirmationModalInit = () => {
        const { LobyyData, FixtureData, isSecondInning, userTeamListSend } = this.state;
        const lineup_master_id=userTeamListSend.length==1?userTeamListSend[0].value.lineup_master_id:null;
        eventEmitter.emit('initConfirmationModal', {
            fixture_data: {...LobyyData, is_h2h_join: 1},
            contest_data: FixtureData,
            isSecIn: isSecondInning,
            TeamListProps: userTeamListSend,
            is_from: 'contestList',
            selectedLineUps: [],
            selectedLineUp: lineup_master_id
        });
    }
    goToScroingRules = () =>{
        ls.set('PTCSportsshow', 1)
        this.props.history.push({ pathname: '/fantasy-rules', state: { formatType: this.state.LobyyData.format } })
    }
    render() {
        const {
            userTeamListSend,
            LobyyData,
            HeaderOption,
            ShimmerList,
            activeContestTab,
            isLoading,
            showRulesModal,
            isSecondInning,
            showH2hModal,
            bn_state,
        } = this.state;
        let showDFSMulti = false
        return (
            <>
                <div className={`page-title-block mt-3 ${isResponsiveModule(1)}`}>
                    <button className='btn btn-back-custom btn-rounded' onClick={() => this.goToBack(this.state.LobyyData, {})}><Trans>Back</Trans></button>
                    {
                        !_isEmpty(LobyyData) &&
                        <>
                            <div className="page-name fixture-details">
                                {
                                    LobyyData.is_tour_game==1 ?<></>:(LobyyData.match_list && LobyyData.match_list.length > 1 ?
                                        <LazyImage src={Images.MULTIGAME_IMG_IC} alt='' />
                                        :
                                        <LazyImage src={Utilities.teamFlagURL(LobyyData.home_flag)} alt='' />)
                                }
                                <div className='page-name-inner'>
                                    {
                                        LobyyData.is_tour_game == '1' || (LobyyData.match_list && LobyyData.match_list.length > 1) ?
                                            LobyyData.collection_name : `${LobyyData.home} vs ${LobyyData.away}`}
                                    {
                                        LobyyData.match_list && LobyyData.match_list.length > 1 &&
                                        <div className="page-name-multi">
                                            <span>{LobyyData.match_list.length} {AppLabels.GAMES}</span>
                                        </div>
                                    }
                                </div>
                                {
                                    LobyyData.match_list && LobyyData.match_list.length == 1 && LobyyData.is_tour_game!=1 && 
                                    <LazyImage src={Utilities.teamFlagURL(LobyyData.away_flag)} />
                                }
                            </div>
                            <div className="head-schedule-date line">
                                {
                                    LobyyData &&
                                    <Timer isHeader= {true} date={LobyyData.season_scheduled_date} />
                                }
                            </div>
                        </>
                    }
                    <div className="main-action-wrap">
                        {
                        !isSecondInning && <a href
                            onClick={() => this.openRulesModal()}
                        >
                            {AppLabels.RULES}
                        </a>}
                        {
                            (isSecondInning || Constants.SELECTED_GAMET == Constants.GameType.MultiGame || showDFSMulti) &&
                            <a href
                                onClick={(e) => isSecondInning ? this.setState({ showSecInnigM: true }) : this.CollectionInfoShow(e)}
                            >
                                {AppLabels.HOW_TO_PLAY_FREE}
                            </a>
                        }
                        <a onClick={() => this.H2hModalShow()}>{AppLabels.WHATS_H2H}</a>
                    </div>
                </div>
                <div className={`web-container h2h-web-container ${isResponsiveModule(1)}` + (Constants.DARK_THEME_ENABLE ? ' DT-tranparent' : '')}>
                    <Helmet titleTemplate={`${MetaData.template} | %s`}>
                        <title>{MetaData.contestListing.title}</title>
                        <meta name="description" content={MetaData.contestListing.description} />
                        <meta name="keywords" content={MetaData.contestListing.keywords}></meta>
                    </Helmet>
                    <CustomHeader
                        LobyyData={LobyyData}
                        ref={(ref) => this.headerRef = ref}
                        HeaderOption={HeaderOption}
                        {...this.props}
                        isHSI={isSecondInning} />
                    <div style={LobyyData.ldb == '1' ? { marginTop: 84 } : {}} className={"webcontainer-inner" + (Constants.SELECTED_GAMET == Constants.GameType.MultiGame ? ' webcontainer-MT' : '')}>
                        <div className={"primary-overlay" + (LobyyData.ldb == '1' ? ' ldb' : '')}>
                            {
                                LobyyData.ldb == '1' && <div className="ldb-strip primary" onClick={() => this.showLeaderboardModal()}><i className="icon-leaderboard" /><span>{AppLabels.LEADERBOARD} {AppLabels.AVAILABLE}</span></div>
                            }
                        </div>
                        <div className="fantasy-rules-sec">
                            {
                                isSecondInning ?
                                    <span className="text-uppercase">
                                        {AppLabels.SEC_INNING}
                                        <span className='time-sec'>
                                            {
                                                LobyyData.game_starts_in && (Utilities.minuteDiffValue({ date: LobyyData.game_starts_in }) <= 0) &&
                                                <CountdownTimer timerCallback={() => {}} deadlineTimeStamp={LobyyData.game_starts_in} />
                                            }
                                        </span>
                                    </span>
                                    :
                                    <span className="text-uppercase">
                                        {Constants.SELECTED_GAMET == Constants.GameType.DFS && !showDFSMulti ?
                                            AppLabels.DAILY_FANTASY :
                                            (Constants.SELECTED_GAMET == Constants.GameType.MultiGame || showDFSMulti) ?
                                                AppLabels.MULTIGAME : ''
                                        }
                                    </span>
                            }
                            {!isSecondInning && <a href className=''
                            onClick={() => this.goToScroingRules()}
                            >
                                <i className="icon-file"></i>
                                {AppLabels.RULES}
                            </a>}
                            {
                                (isSecondInning || Constants.SELECTED_GAMET == Constants.GameType.MultiGame || showDFSMulti) &&
                                <a href
                                    onClick={(e) => isSecondInning ? this.setState({ showSecInnigM: true }) : this.CollectionInfoShow(e)}
                                >
                                    <i className="icon-question mr-1"></i>
                                    {AppLabels.HOW_TO_PLAY_FREE}
                                </a>
                            }
                        </div>
                        <div {...{className: `responsive-container ${isResponsiveModule(1)}`}}>
                            {
                                this.state.H2HJoinedContestList && this.state.H2HJoinedContestList.length > 0 && 
                                <div className="left-column">
                                    <div className="top-section-heading">
                                        {AppLabels.MY_H2H_CHALLENGES}
                                    </div>
                                    {
                                        this.state.H2HJoinedContestList && this.state.H2HJoinedContestList.length > 0 ?
                                            <div>
                                                <H2HJoinedContestSlider
                                                    JoineContestData={this.state.H2HJoinedContestList}
                                                    getOpponentDetail={this.getOpponentDetail}
                                                />
                                            </div>
                                            :
                                            <>
                                                <div className="pickem-joined-contest">
                                                    <div className="no-data-left-box">
                                                        <i className="icon-trophy2-ic" />
                                                        <div className="no-tour-title">
                                                            <Trans>NO TOURNAMENT IS COMPLETED</Trans>
                                                        </div>
                                                    </div>
                                                </div>
                                                {
                                                    this.state.H2HBannerList && this.state.H2HBannerList.length > 0 &&
                                                    <div>
                                                        <H2HBannerSlider
                                                            BannerData={this.state.H2HBannerList}
                                                        />
                                                    </div>
                                                }
                                            </>
                                    }
                                </div>
                            }
                            <div className="right-column">
                                <div className='upcoming-contest-title h2h mt-3'>
                                    {AppLabels.UPCOMING_H2H_CHALLENGES}
                                    <div {...{className: `visible-desktop ${isResponsiveModule(1)}`}}>
                                        <div className="help-text">{AppLabels.H2H_INFO1} {Utilities.getMasterData().h2h_data.climit} {AppLabels.H2H_INFO2}</div>
                                    </div>
                                </div>
                                <Row className='banner-c'>
                                    {
                                        isLoading && this.state.H2Hchallange && this.state.H2Hchallange.length == 0 ?
                                            <div className='h2h-clist-shimmer'>
                                                {/* {
                                                    ShimmerList.map((item, index) => {
                                                        return (
                                                            <Shimmer key={index} index={index} />
                                                        )
                                                    })
                                                } */}
                                            </div>
                                            :
                                            <>
                                                {
                                                // this.state.H2Hchallange && this.state.H2Hchallange.length > 0 ?
                                                    _Map(this.state.H2Hchallange, (item, index) => {
                                                        return (
                                                            <Col onClick={(event) => this.geoValidate(event, item, bn_state)}
                                                                className='col-container abc' key={index} sm={6}>
                                                                <div className={'main-conatiner' + ((bn_state == 1 || bn_state == 2) ?
                                                                    (item.entry_fee > 0) ? ' geo-disabled' : ' ' : '')}>
                                                                    <div className='contanier-inner'>
                                                                        <i className={"icon-h2h-logo image-icon" + (item.status == 1 ? ' orange-c' : item.status == 2 ? ' blue-c' : item.status == 3 ? ' yellow-c' : item.status == 4 ? ' ' : '')}></i>

                                                                        <div className={"label-name" + (item.contest_title && item.contest_title != '' ? ' contest-title' : '')}>
                                                                            {item.contest_title != '' ? item.contest_title :
                                                                                <div className='clr3'>
                                                                                    {AppLabels.WIN} {''}{this.getPrizeAmount(item, 1)}
                                                                                </div>
                                                                            }
                                                                        </div>
                                                                        <div className="entry-fee">
                                                                            {
                                                                                item.entry_fee > 0 ? ((item.prize_type == 1 || item.prize_type == 0 || item.prize_type == 2) ?
                                                                                    <React.Fragment>
                                                                                        {
                                                                                            item.currency_type == 2 ?
                                                                                                <LazyImage style={{ height: 15, width: 15, marginTop: -2 }} className="img-coin" alt='' src={Images.IC_COIN} />
                                                                                                :
                                                                                                <span>
                                                                                                    {Utilities.getMasterData().currency_code}
                                                                                                </span>
                                                                                        }
                                                                                        {formatEntryFee(item.entry_fee)}
                                                                                    </React.Fragment>
                                                                                    :
                                                                                    <React.Fragment>
                                                                                        <span >
                                                                                            <i className="icon-bean"></i>
                                                                                        </span>
                                                                                        {item.entry_fee}
                                                                                    </React.Fragment>
                                                                                ) : AppLabels.FREE
                                                                            }
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </Col>
                                                        )
                                                    })
                                                    // :
                                                    // <div className='no-data-view'>
                                                    //     <NoDataView
                                                    //         BG_IMAGE={Images.no_data_bg_image}
                                                    //         CENTER_IMAGE={DARK_THEME_ENABLE ? Images.DT_BRAND_LOGO_FULL : Images.BRAND_LOGO_FULL}
                                                    //         MESSAGE_1={AppLabels.NO_FIXTURES_MSG1}
                                                    //         MESSAGE_2={AppLabels.NO_FIXTURES_MSG3}
                                                    //         BUTTON_TEXT={AppLabels.GO_BACK_TO_LOBBY}
                                                    //         onClick={this.goBack}
                                                    //     />
                                                    // </div>
                                                }
                                            </>
                                    }
                                </Row>
                                <div className={`bottom-conatiner h2h-bottom ` + (!WSManager.loggedIn() ? ' not-loged-in' : '')}>
                                    <div className='inner-c'>
                                        <div className='count-c'>
                                            <div className='count-value'>{Utilities.getMasterData().h2h_data.climit}</div>
                                            <div className='join-text'>{AppLabels.H2H_INFO1} {Utilities.getMasterData().h2h_data.climit} {AppLabels.H2H_INFO2}</div>
                                        </div>
                                        <div onClick={() => this.H2hModalShow()} className='whats-h-2-h'>{AppLabels.WHATS_H2H}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    {
                        WSManager.loggedIn() && isLoading &&
                        <React.Fragment>
                            {
                                activeContestTab == 0 && userTeamListSend.length < parseInt(Utilities.getMasterData().a_teams) &&
                                <Button onClick={() => this.redirectToMyTeams()} className="btn-block btn-primary bottom">{AppLabels.CREATE_YOUR_TEAM}</Button>
                            }
                        </React.Fragment>
                    }
                    {showH2hModal &&
                        <WhatIsH2HChallengeModal
                            {...this.props} ModalData={{
                                mShow: this.H2hModalShow,
                                mHide: this.H2hModalHide,
                                isResponsive:isResponsiveModule()
                            }}
                        />
                    }
                    {showRulesModal &&
                        <RulesScoringModal MShow={showRulesModal} MHide={this.hideRulesModal} isResponsive={isResponsiveModule()}/>
                    }
                </div>
            </>
        )
    }
}
const Shimmer = ({ index }) => {
    return (
        <SkeletonTheme color={Constants.DARK_THEME_ENABLE ? "#161920" : null} highlightColor={Constants.DARK_THEME_ENABLE ? "#0E2739" : null}>
            <div key={index} className="contest-list m">
                <div className="shimmer-container">
                    <div className="shimmer-top-view">
                        <div className="shimmer-line">
                            <Skeleton height={9} />
                            <Skeleton height={6} />
                            <Skeleton height={4} width={100} />
                        </div>
                    </div>
                    <div className="shimmer-bottom-view">
                        <div className="progress-bar-default">
                            <div className="d-flex justify-content-between">
                                <Skeleton height={4} width={100} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </SkeletonTheme>
    )
}
export default H2hDetail;