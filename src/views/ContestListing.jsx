import React, { lazy, Suspense } from 'react';
import { Row, Col, Button, ProgressBar, OverlayTrigger, Tooltip, Alert } from 'react-bootstrap';
import { Helmet } from "react-helmet";
import { isMobile } from 'react-device-detect';
import { MyContext } from '../InitialSetup/MyProvider';
import { Utilities, _Map, _isUndefined, _filter, _cloneDeep, parseURLDate, getPrizeInWordFormat, checkBanState } from '../Utilities/Utilities';
import { setValue, AppSelectedSport, preTeamsList, DARK_THEME_ENABLE } from '../helper/Constants';
import { NavLink } from "react-router-dom";
import { Sports, SportsIDs } from "../JsonFiles";
import { getFixtureDetail, getFixtureDetailMultiGame, getFixtureContestList, getUserTeams, getMultigameUserTeams, joinContest, joinContestNetworkfantasy, getMyContestTeamCount, getMultigameMyContestTeamCount, joinContestWithMultiTeam, joinContestWithMultiTeamNF, getH2HContestList, getH2HBannerList,joinContestH2H,getH2HJoinedContestList} from "../WSHelper/WSCallings";
import InfiniteScroll from 'react-infinite-scroll-component';
import Skeleton, { SkeletonTheme } from 'react-loading-skeleton';
import ls from 'local-storage';
import Images from '../components/images';
import WSManager from "../WSHelper/WSManager";
import * as WSC from "../WSHelper/WSConstants";
import * as AppLabels from "../helper/AppLabels";
import MetaData from "../helper/MetaData";
import CustomHeader from '../components/CustomHeader';
import CollectionSlider from "./CollectionSlider";
import { Thankyou, ContestDetailModal, ConfirmationPopup, UnableJoinContest, ShareContestModal, CollectionInfoModal, RulesScoringModal, ShowMyAllTeams, SecondIngHTPModal, WhatIsRookieModal } from '../Modals';
import { NoDataView } from '../Component/CustomComponent';
import { createBrowserHistory } from 'history';
import * as Constants from "../helper/Constants";
import MyTeams from './MyTeams';
import MyContestList from "./MyContestList";
import { ContestListingCoachMarkModal, MGContestListingCoachMarkModal } from '../Component/CoachMarks';
import { DownloadAppBuyCoinModal, RFNotPlayingPlayerConfirm } from "../Modals";
import Filter from "../components/filter";
import MyAlert from '../Modals/MyAlert';
import CountdownTimer from './../views/CountDownTimer';
import GuruTabDetail from '../Component/Guru/GuruTabDetail';
import H2HBannerSlider from '../Component/H2HChallenge/H2HBannerSlider';
import H2HJoinedContestSlider from '../Component/H2HChallenge/H2HJoinedContestSlider';
import H2HOpponentDetailModal from '../Component/H2HChallenge/H2HOpponentDetailModal';
import WhatIsH2HChallengeModal from '../Component/H2HChallenge/WhatIsH2HChallengeModal';
const ReactSlickSlider = lazy(() => import('../Component/CustomComponent/ReactSlickSlider'));
const history = createBrowserHistory();
const location = history.location;
const queryString = require('query-string');
const parsed = queryString.parse(location.search);
var isSecInng = false;
var globalThis = null;
var onlyRookieC = true;

/**
  * @description Display shimmer effects while loading list
  * @return UI components
*/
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
                        <div className="shimmer-image">
                            <Skeleton width={30} height={30} />
                        </div>
                    </div>
                    <div className="shimmer-bottom-view">
                        <div className="progress-bar-default">
                            <Skeleton height={6} />
                            <div className="d-flex justify-content-between">
                                <Skeleton height={4} width={60} />
                                <Skeleton height={4} width={60} />
                            </div>
                        </div>
                        <div className="shimmer-buttin">
                            <Skeleton height={30} />
                        </div>
                    </div>
                </div>
            </div>
        </SkeletonTheme>
    )
}

export default class ContestListing extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            lineup_master_id: '',
            lineup_master_idArray: [],
            FixturedContest: [],
            sortContestList: [],
            ShimmerList: [1, 2, 3, 4, 5],
            showContestDetail: false,
            WinnerCount: [],
            FixtureData: '',
            FixturedContestTotal: 0,
            SortContestTotal: '',
            FixturedPinContest: [],
            TeamList: [],
            TotalTeam: [],
            LobyyData: !_isUndefined(props.location.state) ? props.location.state.LobyyData : [],
            showConfirmationPopUp: false,
            userTeamListSend: [],
            showSharContestModal: false,
            activeTab: "",
            showLoadMore: true,
            showThankYouModal: false,
            hasMore: false,
            isListLoading: false,
            LoaderShow: false,
            showContestListFitler: false,
            isFilterApplied: false,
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
                filter: true,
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
            H2HJoinedContestList:[],
            showOppData:false,
            showH2hModal:false

        }
    }

    h2hCallangeData = () => {
        if (this.state.showH2H) {
            let matchParam = this.props.match.params;
            this.apiCallH2HContest(matchParam)
            this.apiCallH2HBanner()
            if(WSManager.loggedIn()){
                this.apiCallH2HJoinedContestList(matchParam)

            }

        }
    }
    apiCallH2HContest = (CollectionData) => {
        let param = {
            "sports_id": Sports[CollectionData.sportsId],
            "collection_master_id": CollectionData.collection_master_id,
        }
        getH2HContestList(param).then((responseJson) => {
            if (responseJson.response_code == WSC.successCode) {
                this.setState({
                    H2Hchallange: responseJson.data ?  responseJson.data  :[]
                })
                let list = responseJson.data;
                let inital =4;
                let counter = 0;

                for(var i =0 ; i< list.length; i++){
                       if(inital <= i){
                        if(counter ==4){
                            list[i]['status']= 1;
                            counter = 0;
                            counter = counter +1 ;
                        }
                        else{
                            counter = counter +1 ;
                            list[i]['status']= counter;

                        }
                        }
                    else{
                        counter = counter+1;

                        list[i]['status']= counter;
                    }
                    

                }
                this.setState({
                    H2Hchallange: list ?  list  :[]
                })

            }
        })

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
    apiCallH2HJoinedContestList = (CollectionData) => {
        let param = {
            "sports_id": Sports[CollectionData.sportsId],
            "collection_master_id": CollectionData.collection_master_id,
        }
        getH2HJoinedContestList(param).then((responseJson) => {
            if (responseJson.response_code == WSC.successCode) {
                this.setState({
                    H2HJoinedContestList: responseJson.data
                })

            }
        })
    }

    showTeam = (e, data) => {
        e.stopPropagation()
        this.setState({
            showTeamModal: true,
            allTeamData: data
        })
    }
    hideTeam = () => {
        this.setState({
            showTeamModal: false
        })
    }

    convertIntoWhole = (x) => {
        var no = Math.round(x)
        return no;
    }

    /**
     * @description lifecycle method of react,
     * method to load data of contest listing and user lineup list
     */
    componentDidMount() {
        onlyRookieC = true;
        WSManager.setH2hMessage(false);
        if( ls.get('h2hTab')){
            console.log("sdfsdfsdf",ls.get('h2hTab'))

            this.setState({showRF:false,showH2H:true})
           this.switchRFClassicTab(2)
        }
        Utilities.handleAppBackManage('contest-listing')
        const history1 = createBrowserHistory();
        const location1 = history1.location;
        const searchQ = queryString.parse(location1.search);
        console.log('====================================');
        console.log(searchQ, parsed, this.props.location.state);
        console.log('====================================');
        if (searchQ.sit) {
            isSecInng = true
            this.setState({
                isSecondInning: true
            })
        }
        let url = window.location.href;
        let toRosterTab = ls.get('toRosterTab') && ls.get('toRosterTab') ? true : false;
        let activetab = ls.get('guruTab') && ls.get('guruTab') == 3 ? true : false;
        if (url.includes('#')) {
            let tab = url.split('#')[1];
            url = url.split('#')[0];
            ls.set('guruTab', 2)
            this.setState({
                activeContestTab: toRosterTab ? 3 : activetab ? 2 : tab
            }, () => {
                this.setState({
                    HeaderOption: {
                        back: true,
                        fixture: true,
                        filter: tab != 0 ? false : true,
                        title: '',
                        hideShadow: false,
                        isPrimary: DARK_THEME_ENABLE ? false : true,
                        goBackLobby: !_isUndefined(this.props.location.state) ? this.props.location.state.isFromPM : false
                    }
                })

            })
            window.history.replaceState("", "", url + "#" + toRosterTab ? 3 : activetab ? 2 : this.state.activeContestTab);
            ls.set('toRosterTab', false)

        }
        else {
            if (toRosterTab || activetab) {
                this.setState({ activeContestTab: toRosterTab ? 3 : activetab ? 2 : 0 })
                ls.set('toRosterTab', false)
                ls.set('guruTab', 2)

            }

        }
        Utilities.scrollToTop()
        globalThis = this;
        const matchParam = this.props.match.params;
        let RFContId = ls.get('RFContestID')
        if (parsed.sgmty) {
            let urlGT = atob(parsed.sgmty)
            WSManager.setPickedGameType(urlGT);
        }
        this.FixtureDetail(matchParam);

        window.addEventListener('resize', (event) => {
            this.setState({
                windowWidth: window.innerWidth > 550 ? 540 : window.innerWidth,
            })
        });

        if (WSManager.loggedIn()) {
            this.getUserLineUpListApi(matchParam);
            WSManager.googleTrackDaily(WSC.GA_PROFILE_ID, 'loggedInusers');
            if (this.state.showModalNo != 1 && Constants.BanStateEnabled && !WSManager.getProfile().master_state_id) {
                CustomHeader.showBanStateModal({ isFrom: 'CL' });
            }
            this.callContestTeamCount(matchParam);
        }
        if (!this.state.showRF && Constants.SELECTED_GAMET == Constants.GameType.DFS && this.state.allowRevFantasy && (Constants.RFContestId == matchParam.collection_master_id || RFContId == matchParam.collection_master_id)) {
            if(ls.get('h2hTab')){
                console.log("h2h")

            }
            else{
                this.showRFContest()

            }
            
        }
        else {
            this.FixtureContestList(matchParam);
        }

        this.headerRef.GetHeaderProps("lobbyheader", '', '', this.state.LobyyData ? this.state.LobyyData : this.props.location.state.LobyyData);
        WSManager.googleTrack(WSC.GA_PROFILE_ID, 'contestlist');
    }

    componentWillUnmount() {
        console.log("willlll")

        isSecInng = false
        window.removeEventListener('resize', () => { });
        ls.set('RFContestID', '')
    }

    /**
     * @description lifecycle method of react,
     * method to load locale storage data and props data
     */
    UNSAFE_componentWillMount() {
        Utilities.setScreenName('contestListing')

        this.checkOldUrlPattern();
        let url = window.location.href;
        if (url.includes('#')) {
            let tab = url.split('#')[1];
            url = url.split('#')[0];
            this.setState({
                activeContestTab: tab
            })
        }
        let CinfirmPopUpIsAddFundsClicked = WSManager.getFromConfirmPopupAddFunds()
        let tempIsAddFundsClicked = WSManager.getFromFundsOnly()
        if (this.props.location.state && this.props.location.state.from == 'MyTeams') {
            this.setState({
                lineup_master_id: this.props.location.state.lineup_master_id,
                lineup_master_idArray: this.props.location.state.lineupObj || [],
                HeaderOption: {
                    back: true,
                    fixture: true,
                    filter: true,
                    title: '',
                    hideShadow: false,
                    goBackLobby: true
                }
            })
        }
        setTimeout(() => {
            if ((tempIsAddFundsClicked == 'true' && CinfirmPopUpIsAddFundsClicked == 'true') || CinfirmPopUpIsAddFundsClicked == true) {
                setTimeout(() => {
                    this.callAfterAddFundPopup()
                }, 200);
            }
        }, 500);
    }

    callContestTeamCount(data) {
        let param = {
            "sports_id": AppSelectedSport,
            "collection_master_id": data.collection_master_id
        }
        if (Constants.SELECTED_GAMET == Constants.GameType.DFS && this.state.showRF) {
            param["is_reverse"] = 1
        }
        if ((this.state.isSecondInning || isSecInng) && Constants.SELECTED_GAMET != Constants.GameType.MultiGame) {
            param['is_2nd_inning'] = 1
        }
        this.setState({ isLoading: false })
        let api = Constants.SELECTED_GAMET == Constants.GameType.MultiGame ? getMultigameMyContestTeamCount : getMyContestTeamCount
        api(param).then((responseJson) => {
            if (responseJson && responseJson.response_code == WSC.successCode) {
                let data = responseJson.data;
                this.setState({
                    myContestCount: data && data.contest_count ? data.contest_count : 0,
                    myTeamCount: data && data.team_count ? data.team_count : 0,
                    isLoading: true,
                    user_rookie_dtl: data && data.user_rookie_dtl ? data.user_rookie_dtl :'' || ''
                })
            }
        })
    }

    /**
     * @description this method is used to replace old url pattern to new eg. from "/7/contest-listing" to "/cricket/contest-listing"
     */
    checkOldUrlPattern = () => {
        let sportsId = this.props.match.params.sportsId;
        if (!(sportsId in Sports)) {
            if (sportsId in Sports.url) {
                let sportsId = this.props.match.params.sportsId;
                let collection_master_id = this.props.match.params.collection_master_id;
                let myKey = this.props.match.params.myKey;
                this.props.history.replace("/" + Sports.url[sportsId] + "/contest-listing/" + collection_master_id + "/" + myKey + "?sgmty=" + btoa(Constants.SELECTED_GAMET));
                return;
            }
        }
    }

    /**
     * 
     * @description method to refresh page contest when user pull down to refresh screen
     */
    async handleRefresh(resolve, reject) {
        WSManager.setH2hMessage(false);
        if (!globalThis.state.isListLoading) {
            globalThis.setState({
                showLoadMore: true
            })
            globalThis.FixtureContestList(globalThis.props.match.params);
        }
    }
    /**
     * 
     * @description method to display confirmation popup model, when user join contest.
     */
    ConfirmatioPopUpShow = (data) => {
        this.setState({
            showConfirmationPopUp: true,
        });
    }
    /**
     * 
     * @description method to hide confirmation popup model
     */
    ConfirmatioPopUpHide = () => {
        this.setState({
            showConfirmationPopUp: false,
        });
    }
    /**
     * 
     * @description method to display rules scoring modal, when user join contest.
     */
    openRulesModal = () => {
        this.setState({
            showRulesModal: true,
        });
    }
    /**
     * 
     * @description method to hide rules scoring modal
     */
    hideRulesModal = () => {
        this.setState({
            showRulesModal: false,
        });
    }
    /**
     * 
     * @description method to display collection info model.
     */
    CollectionInfoShow = (event) => {
        event.stopPropagation();
        this.setState({
            showCollectionInfo: true
        });
    }
    /**
     * 
     * @description method to hide collection info model.
     */
    CollectionInfoHide = () => {
        this.setState({
            showCollectionInfo: false,
        });
    }
    /**
     * 
     * @description method to display share contest popup model.
     */
    shareContestModalShow = (data) => {
        this.setState({
            showSharContestModal: true,
        });
    }
    /**
     * 
     * @description method to hide share contest popup model.
     */
    shareContestModalHide = () => {
        this.setState({
            showSharContestModal: false,
        });
    }
    /**
     * 
     * @description method invoke when user click on share contest icon
     * @param shareContestEvent - share contest event
     * @param FixturedContestItem - Contest model on which user click
     */
    shareContest(shareContestEvent, FixturedContestItem) {
        if (WSManager.loggedIn()) {
            shareContestEvent.stopPropagation();
            this.setState({ showSharContestModal: true, FixtureData: FixturedContestItem })
        } else {
            this.goToSignup()
        }
    }

    /**
     * @description Method to open signup screen for guest user share contest click event
     */
    goToSignup = () => {
        this.props.history.push("/signup")
    }

    /**
     * @description Method to check user is guest on loggedin in case user join
     * @param {*} event - click event
     * @param {*} FixturedContestItem - contest model on which user click
     */
    check(event, FixturedContestItem) {
        WSManager.loggedIn() ? globalThis.joinGame(event, FixturedContestItem) : globalThis.goToSignup()
    }

    /**
    * @description Method called when user loggedin  and click on join game 
    * @param {*} event - click event
    * @param {*} FixturedContestItem - contest model on which user click
    * @param {*} teamListData - user created team list of same collection
    */
    joinGame(event, FixturedContestItem, teamListData) {
        if (event) {
            event.stopPropagation();
        }
        if (checkBanState(FixturedContestItem, CustomHeader)) {
            WSManager.clearLineup();
            if (this.state.TeamList.length > 0 || (teamListData && teamListData != null && teamListData.length > 0)) {
                this.setState({ showConfirmationPopUp: true, FixtureData: FixturedContestItem })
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

        this.props.history.push({ pathname: lineupPath.toLowerCase(), state: { FixturedContest: FixturedContestItem, LobyyData: this.state.LobyyData, resetIndex: 1, isCollectionEnable: (Constants.SELECTED_GAMET == Constants.GameType.MultiGame && this.state.LobyyData.match_list && this.state.LobyyData.match_list.length > 1), current_sport: Constants.AppSelectedSport, isReverseF: this.state.showRF, isSecIn: this.state.isSecondInning } })
    }

    /**
     * @description Method to show progress bar
     * @param {*} join - number of user joined
     * @param {*} total - total (max size) of team
     */
    ShowProgressBar = (join, total) => {
        return join * 100 / total;
    }

    /**
     * @description method to display contest detail model
     * @param data - contest model data for which contest detail to be shown
     * @param activeTab -  tab to be open on detail, screen
     * @param event -  click event
     */
    ContestDetailShow = (data, activeTab, event) => {
        event.stopPropagation();
        event.preventDefault();
        this.setState({
            showContestDetail: true,
            FixtureData: data,
            activeTab: activeTab,
        });
    }
    /**
     * @description method to hide contest detail model
     */
    ContestDetailHide = () => {
        this.setState({
            showContestDetail: false,
        });
    }

    /**
     * @description method to submit user entry to join contest
     * if user is guest then loggin screen will display else go to roster to select play to create new team
     */
    onSubmitBtnClick = () => {
        if (!WSManager.loggedIn()) {
            setTimeout(() => {
                this.props.history.push({ pathname: '/signup' })
                Utilities.showToast(AppLabels.Please_Login_Signup_First, 3000);
            }, 10);
        } else {
            if (checkBanState(this.state.FixtureData, CustomHeader)) {
                if (this.state.TeamList != null && !_isUndefined(this.state.TeamList) && this.state.TeamList.length > 0) {
                    this.ContestDetailHide();
                    setTimeout(() => {
                        this.setState({ showConfirmationPopUp: true, FixtureData: this.state.FixtureData })
                    }, 200);
                } else {
                    let urlData = this.state.LobyyData;
                    let dateformaturl = Utilities.getUtcToLocal(urlData.season_scheduled_date);
                    dateformaturl = new Date(dateformaturl);
                    let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
                    let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
                    dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();

                    let lineupPath = '';
                    if (urlData.home) {
                        lineupPath = '/lineup/' + urlData.home + "-vs-" + urlData.away + "-" + dateformaturl
                        this.props.history.push({ pathname: lineupPath.toLowerCase(), state: { FixturedContest: this.state.FixtureData, LobyyData: this.state.LobyyData, resetIndex: 1, current_sport: Constants.AppSelectedSport, isReverseF: this.state.showRF, isSecIn: this.state.isSecondInning,isH2h: this.state.showH2H  } })
                    }
                    else {
                        let pathurl = Utilities.replaceAll(urlData.collection_name, ' ', '_');
                        lineupPath = '/lineup/' + pathurl + "-" + dateformaturl
                        this.props.history.push({ pathname: lineupPath.toLowerCase(), state: { FixturedContest: this.state.FixtureData, LobyyData: this.state.LobyyData, resetIndex: 1, current_sport: Constants.AppSelectedSport, isReverseF: this.state.showRF, isSecIn: this.state.isSecondInning,isH2h: this.state.showH2H } })
                    }
                }
            } else {
                this.ContestDetailHide();
            }
        }
    }

    /**
     * @description method to contest listing data 
     * @param {*} data - fixture data 
     */
    FixtureContestList(data) {
        let param = {
            "sports_id": Sports[data.sportsId ? data.sportsId : AppSelectedSport],
            "collection_master_id": data.collection_master_id
        }
        if (this.state.showRF && this.state.allowRevFantasy) {
            param['reverse_contest'] = 1
        }
        if (param.sports_id) {
            ls.set('selectedSports', param.sports_id.toString() || param.sports_id);
            setValue.setAppSelectedSport(param.sports_id);
        }
        setTimeout(() => {
            ls.set('selectedSports', param.sports_id.toString() || param.sports_id);
            setValue.setAppSelectedSport(param.sports_id);
        }, 100);
        this.setState({ isListLoading: true })
        if (this.state.isSecondInning || isSecInng) {
            param['is_2nd_inning'] = 1
        }
        getFixtureContestList(param).then((responseJson) => {
            if (responseJson && responseJson.response_code == WSC.successCode) {
                let tmpArray = []
                _Map(responseJson.data.contest, (item, index) => {
                    tmpArray = [...tmpArray, ...item.contest_list];
                })
                this.setState({
                    sortContestList: tmpArray,
                    FixturedContest: responseJson.data.contest,
                    SortContestTotal: responseJson.data.total_contest,
                    FixturedContestTotal: responseJson.data.total_contest,
                    FixturedPinContest: responseJson.data.pin_contest,
                    allContestData: responseJson.data,
                }, () => {
                    this.setState({
                        isListLoading: false
                    })
                    if (this.state.isFilterApplied) {
                        this.filterContestList({
                            entry_fee_from: this.state.entry_fee_from,
                            entry_fee_to: this.state.entry_fee_to,
                            participants_from: this.state.participants_from,
                            participants_to: this.state.participants_to,
                            prizepool_from: this.state.prizepool_from,
                            prizepool_to: this.state.prizepool_to,
                            isApplied: true
                        })
                    }
                });
            }
        })
        if (WSManager.loggedIn()) {
            this.callContestTeamCount(data);
        }
    }

    /**
     * @description method to get fixture detail
     */
    FixtureDetail = async (CollectionData) => {
        if (!this.state.LobyyData.home || !this.state.FixturedDetail) {
            let param = {
                "sports_id": Sports[CollectionData.sportsId],
                "collection_master_id": CollectionData.collection_master_id,
            }
            let apiStatus = Constants.SELECTED_GAMET == Constants.GameType.MultiGame ? getFixtureDetailMultiGame : getFixtureDetail;
            if ((this.state.isSecondInning || isSecInng) && Constants.SELECTED_GAMET != Constants.GameType.MultiGame) {
                param['is_2nd_inning'] = 1
            }
            var api_response_data = await apiStatus(param);
            if (api_response_data) {
                if (_isUndefined(this.props.location.state)) {
                    this.setState({
                        LobyyData: api_response_data
                    })
                }
                this.setState({
                    FixturedDetail: api_response_data,
                })
                if (Constants.SELECTED_GAMET == Constants.GameType.MultiGame) {
                    this.setState({
                        HeaderOption: {
                            back: true,
                            fixture: true,
                            filter: true,
                            isPrimary: DARK_THEME_ENABLE ? false : true,
                            hideShadow: this.state.FixturedDetail && this.state.FixturedDetail.match_list && this.state.FixturedDetail.match_list.length > 1 ? true : false,
                            goBackLobby: !_isUndefined(this.props.location.state) ? this.props.location.state.isFromPM : false
                        }
                    })
                }
            }
        }
    }

    getUserLineUpListApi = async (CollectionData) => {
        let param = {
            "sports_id": AppSelectedSport,
            "collection_master_id": CollectionData.collection_master_id,
        }
        let user_data = ls.get('profile');
        var user_unique_id = 0;
        if (user_data && user_data.user_unique_id) {
            user_unique_id = user_data.user_unique_id;
        }
        if ((this.state.isSecondInning || isSecInng) && Constants.SELECTED_GAMET != Constants.GameType.MultiGame) {
            param['is_2nd_inning'] = 1
        }
        var api_response_data = Constants.SELECTED_GAMET == Constants.GameType.DFS ? await getUserTeams(param, user_unique_id) : await getMultigameUserTeams(param, user_unique_id);
        if (api_response_data) {

            let tList = this.state.isSecondInning ? _filter(api_response_data, (obj, idx) => {
                return obj.is_2nd_inning == "1";
            }) : this.state.showRF ? _filter(api_response_data, (obj, idx) => {
                return obj.is_reverse == "1";
            }) : _filter(api_response_data, (obj, idx) => {
                return (obj.is_reverse != "1" && obj.is_2nd_inning != "1")
            })
            this.setState({
                TotalTeam: api_response_data,
                TeamList: tList,
                userTeamListSend: tList,
            })

            this.addGuruTab(true);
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

    addGuruTab = (isAdd) => {
        let genrateTab = {};
        genrateTab["label"] = AppLabels.GENRATE;
        genrateTab["value"] = '3';
        (Constants.SELECTED_GAMET == Constants.GameType.DFS && this.state.userTeamListSend.length < parseInt(Utilities.getMasterData().a_teams) &&
            Utilities.getMasterData().a_guru == '1' && this.state.showRF == false &&
            !this.state.isSecondInning && Constants.AppSelectedSport == SportsIDs.cricket && !this.state.showRF)
            &&
            isAdd ?
            !this.checkIsGuruTab('3') &&
            this.state.ContestTabList.push(genrateTab)
            :
            this.removeGuruTab('3')

    }
    isGuru = () => {
        let isShow = false;
        (Constants.SELECTED_GAMET == Constants.GameType.DFS && this.state.userTeamListSend.length < parseInt(Utilities.getMasterData().a_teams) &&
            Utilities.getMasterData().a_guru == '1' && this.state.showRF == false &&
            !this.state.isSecondInning && Constants.AppSelectedSport == SportsIDs.cricket && !this.state.showRF )
            ?
            isShow = true
            :
            isShow = false
        return isShow;



    }

    removeGuruTab = (tabs) => {
        let ContestTab = this.state.ContestTabList;
        if (this.checkIsGuruTab(tabs)) {
            var index = 0;
            for (var ContestTabData of this.state.ContestTabList) {
                if (ContestTabData.value == tabs) {
                    ContestTab.splice(index, 1);
                }
                index++
            }
        }
        this.setState({ ContestTabList: ContestTab })
    }

    callAfterAddFundPopup() {
        if (WSManager.getFromConfirmPopupAddFunds()) {
            WSManager.setFromConfirmPopupAddFunds(false);
            setTimeout(() => {
                var contestData = WSManager.getContestFromAddFundsAndJoin();
                this.joinGame(null, contestData.FixturedContestItem, contestData.TeamsSortedArray)
            }, 100);
        }
    }

    ConfirmEvent = (dataFromConfirmPopUp) => {
        if (dataFromConfirmPopUp.lineUpMasterIdArray && dataFromConfirmPopUp.lineUpMasterIdArray.length > 1) {
            this.JoinGameApiCall(dataFromConfirmPopUp)
        } else if ((dataFromConfirmPopUp.selectedTeam.lineup_master_id != null && dataFromConfirmPopUp.selectedTeam.lineup_master_id == "") || dataFromConfirmPopUp.selectedTeam == "") {
            Utilities.showToast(AppLabels.SELECT_NAME_FIRST, 1000);
        } else {
            this.JoinGameApiCall(dataFromConfirmPopUp)
        }
    }
    JoinGameApiCall = (dataFromConfirmPopUp) => {
        var currentEntryFee = 0;
        currentEntryFee = dataFromConfirmPopUp.entryFeeOfContest;
        if (
            (dataFromConfirmPopUp.FixturedContestItem.currency_type == 2 && (parseInt(currentEntryFee) <= parseInt(dataFromConfirmPopUp.balanceAccToMaxPercent))) ||
            (dataFromConfirmPopUp.FixturedContestItem.currency_type != 2 && (parseFloat(currentEntryFee) <= parseFloat(dataFromConfirmPopUp.balanceAccToMaxPercent)))
        ) {
            this.CallJoinGameApi(dataFromConfirmPopUp);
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
                this.props.history.push({ pathname: '/add-funds', contestDataForFunds: dataFromConfirmPopUp, fromConfirmPopupAddFunds: true, state: { amountToAdd: dataFromConfirmPopUp.AmountToAdd }, isReverseF: this.state.showRF, isSecIn: this.state.isSecondInning });
            }
        }
    }

    CallJoinGameApi(dataFromConfirmPopUp) {
        let IsNetworkContest = this.state.FixtureData.is_network_contest == 1;
        let isH2h = dataFromConfirmPopUp.FixturedContestItem.contest_template_id ? true :false;
        let ApiAction = IsNetworkContest ? joinContestNetworkfantasy : isH2h ? joinContestH2H : joinContest;
        let param = {
            "contest_id": isH2h ?dataFromConfirmPopUp.FixturedContestItem.contest_template_id : dataFromConfirmPopUp.FixturedContestItem.contest_id,
            "promo_code": dataFromConfirmPopUp.promoCode,
            "device_type": window.ReactNativeWebView ? WSC.deviceTypeAndroid : WSC.deviceType
        }
        if (this.state.isSecondInning || isSecInng) {
            param['is_2nd_inning'] = 1
        }
        if (dataFromConfirmPopUp.lineUpMasterIdArray && dataFromConfirmPopUp.lineUpMasterIdArray.length > 1) {
            ApiAction = IsNetworkContest ? joinContestWithMultiTeamNF : joinContestWithMultiTeam;
            let resultLineup = dataFromConfirmPopUp.lineUpMasterIdArray.map(a => a.lineup_master_id);
            param['lineup_master_id'] = resultLineup
        } else {
            param['lineup_master_id'] = dataFromConfirmPopUp.selectedTeam.value.lineup_master_id
        }


        let contestUid = dataFromConfirmPopUp.FixturedContestItem.contest_unique_id
        let contestAccessType = dataFromConfirmPopUp.FixturedContestItem.contest_access_type;
        let isPrivate = dataFromConfirmPopUp.FixturedContestItem.is_private;

        ApiAction(param).then((responseJson) => {
            if (responseJson.response_code == WSC.successCode) {
                if(isH2h){
                    this.h2hCallangeData()
                    Utilities.setH2hData(dataFromConfirmPopUp, responseJson.data.contest_id)
                   }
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
                if (contestAccessType == '1' || isPrivate == '1') {
                    let deviceIds = [];
                    deviceIds = responseJson.data.user_device_ids;
                    console.log('deviceIds', deviceIds);
                    WSManager.updateFirebaseUsers(contestUid, deviceIds);
                }

                this.ConfirmatioPopUpHide();
                this.setState({
                    isNewCJoined: true,
                    lineup_master_idArray: [],
                    //lineup_master_id: ''
                })
                setTimeout(() => {

                    WSManager.googleTrackDaily(WSC.GA_PROFILE_ID, 'contestjoindaily');

                    WSManager.googleTrackDaily(WSC.GA_PROFILE_ID, 'contestjoindaily');
                    this.ThankYouModalShow()
                }, 300);
                Utilities.getLineupPosCount().then((res) => {
                    Utilities.gtmEventFire('join_contest')
                    // Utilities.gtmEventFire('create_and_share_clicked', {
                    //     // wicket_keeper:
                    //     // batsman
                    //     // all_rounder
                    //     // bowler
                    //     ...res,
                    //     captain: '',
                    //     vice_captain: '',
                    //     team_name: ''
                    // })
                    WSManager.clearLineup();
                })
            } else {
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
    opponetModalShow = () => {
        this.setState({
            showOppData: true,
        });
    }

    opponetModalHide = () => {
        this.setState({
            showOppData: false,
        });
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

    showUJC = (data) => {
        this.setState({
            showUJC: true,
        });
    }

    hideUJC = () => {
        this.setState({
            showUJC: false,
        });
    }

    goBack = () => {
        this.props.history.goBack();
    }

    goToLobby = () => {
        this.setState({
            showThankYouModal: false,
            // lineup_master_id:''
        });
        const matchParam = globalThis.props.match.params
        globalThis.FixtureContestList(matchParam);
    }

    seeMyContest = () => {
        this.props.history.push({ pathname: '/my-contests', state: { from: 'SelectCaptain' } });
    }

    createTeamAndJoin = (dataFromConfirmFixture, dataFromConfirmLobby) => {
        if (checkBanState(dataFromConfirmFixture, CustomHeader)) {
            WSManager.clearLineup();
            let urlData = this.state.LobyyData;
            let dateformaturl = Utilities.getUtcToLocal(urlData.season_scheduled_date);
            dateformaturl = new Date(dateformaturl);
            dateformaturl = dateformaturl.getDate() + '-' + (dateformaturl.getMonth() + 1) + '-' + dateformaturl.getFullYear();

            if (urlData.home) {
                this.props.history.push({ pathname: '/lineup/' + urlData.home.toLowerCase() + "-vs-" + urlData.away.toLowerCase() + "-" + dateformaturl, state: { FixturedContest: dataFromConfirmFixture, LobyyData: this.state.LobyyData, resetIndex: 1, current_sport: Constants.AppSelectedSport, isReverseF: this.state.showRF, isSecIn: this.state.isSecondInning } })
            }
            else {
                let collectionName = Utilities.replaceAll(urlData.collection_name, ' ', '_');
                this.props.history.push({ pathname: '/lineup/' + collectionName.toLowerCase() + "-" + dateformaturl, state: { FixturedContest: dataFromConfirmFixture, LobyyData: this.state.LobyyData, resetIndex: 1, current_sport: Constants.AppSelectedSport, isReverseF: this.state.showRF, isSecIn: this.state.isSecondInning } })
            }
        }
    }

    /* Handle contest listing filters */
    hideFilter = () => {
        this.setState({ showContestListFitler: false })
    }

    showFilter = () => {
        this.setState({ showContestListFitler: true })
    }

    filterConditions(filterObj, obj) {
        let eFee = parseInt(obj.entry_fee);
        let partic = parseInt(obj.total_user_joined);


        let prize_data = obj.prize_distibution_detail ? obj.prize_distibution_detail : obj.prize_distribution_detail;
        let prizeAmount = this.getWinCalculation(prize_data);
        let prize = prizeAmount.real > 0 ? prizeAmount.real : prizeAmount.bonus > 0 ? prizeAmount.bonus : prizeAmount.point;

        let isWinBetween = prizeAmount.is_tie_breaker == 1 ? true : (prize >= filterObj.prizepool_from && prize <= filterObj.prizepool_to)

        return (
            (eFee >= filterObj.entry_fee_from && eFee <= filterObj.entry_fee_to)
            &&
            (partic >= filterObj.participants_from && partic <= filterObj.participants_to)
            &&
            isWinBetween
        )
    }

    filterContestList = (filterObj) => {
        const { allContestData } = this.state
        if (filterObj.isReset) {
            let tmpSortArray = []
            _Map(allContestData.contest, (item) => {
                tmpSortArray = [...tmpSortArray, ...item.contest_list];
            })
            this.setState({
                showContestListFitler: false,
                sortContestList: tmpSortArray,
                FixturedContest: allContestData.contest,
                SortContestTotal: allContestData.total_contest,
                FixturedContestTotal: allContestData.total_contest,
                FixturedPinContest: allContestData.pin_contest,
                isFilterApplied: false
            });
        } else {
            let cloneAllData = _cloneDeep(allContestData);
            let tmpAllContest = [];
            _Map(cloneAllData.contest, (item) => {
                let filterArray = _filter(item.contest_list, (obj) => {
                    return this.filterConditions(filterObj, obj)
                })
                if (filterArray.length > 0) {
                    item['contest_list'] = filterArray;
                    item['total'] = filterArray.length;
                    tmpAllContest.push(item)
                }
            })
            cloneAllData['contest'] = tmpAllContest;

            let tmpArray = []
            _Map(cloneAllData.contest, (item, index) => {
                tmpArray = [...tmpArray, ...item.contest_list];
            })


            let filterPINArray = _filter(cloneAllData.pin_contest, (obj) => {
                return this.filterConditions(filterObj, obj)
            })

            this.setState({
                showContestListFitler: false,
                sortContestList: tmpArray,
                FixturedContest: cloneAllData.contest,
                SortContestTotal: tmpArray.length + filterPINArray.length,
                FixturedContestTotal: tmpArray.length + filterPINArray.length,
                FixturedPinContest: filterPINArray,
                isFilterApplied: true
            });
        }
        this.setState({
            entry_fee_from: filterObj.entry_fee_from,
            entry_fee_to: filterObj.entry_fee_to,
            participants_from: filterObj.participants_from,
            participants_to: filterObj.participants_to,
            prizepool_from: filterObj.prizepool_from,
            prizepool_to: filterObj.prizepool_to
        });
    }

    getContestWinnerCount(prizeDistributionDetail) {
        if (prizeDistributionDetail.length > 0) {
            if ((prizeDistributionDetail[prizeDistributionDetail.length - 1].max) > 1) {
                return prizeDistributionDetail[prizeDistributionDetail.length - 1].max + " " + AppLabels.WINNERS
            } else {
                return prizeDistributionDetail[prizeDistributionDetail.length - 1].max + " " + AppLabels.WINNER;
            }
        }
    }

    sortViewByGroup() {
        if (this.state.showGroupView) {
            this.setState({
                showGroupView: false
            }, () => {
                ls.set('show_group_view', false);
            })
        } else {
            this.setState({
                showGroupView: true,
            }, () => {
                ls.set('show_group_view', true);
            })
        }

    }

    redirectToMyTeams() {
        let urlData = this.state.LobyyData;
        WSManager.clearLineup()
        let dateformaturl = Utilities.getUtcToLocal(urlData.season_scheduled_date);
        dateformaturl = new Date(dateformaturl);
        dateformaturl = dateformaturl.getDate() + '-' + (dateformaturl.getMonth() + 1) + '-' + dateformaturl.getFullYear();
        if (urlData.home) {
            this.props.history.push({ pathname: '/lineup/' + urlData.home.toLowerCase() + "-vs-" + urlData.away.toLowerCase() + "-" + dateformaturl, state: { FixturedContest: this.state.LobyyData, LobyyData: this.state.LobyyData, from: 'MyTeams', isFromMyTeams: true, isFrom: "MyTeams", resetIndex: 1, current_sport: Constants.AppSelectedSport, isReverseF: this.state.showRF, isSecIn: this.state.isSecondInning } })
        }
        else {
            let collectionName = Utilities.replaceAll(urlData.collection_name, ' ', '_');
            this.props.history.push({ pathname: '/lineup/' + collectionName.toLowerCase() + "-" + dateformaturl, state: { FixturedContest: this.state.LobyyData, LobyyData: this.state.LobyyData, from: 'MyTeams', isFromMyTeams: true, isFrom: "MyTeams", resetIndex: 1, current_sport: Constants.AppSelectedSport, isReverseF: this.state.showRF, isSecIn: this.state.isSecondInning } })
        }

        // code for guru
        // if (this.state.userTeamListSend.length > 0) {
        //     let urlParams = '';
        //     if (this.state.LobyyData && this.state.LobyyData.home) {
        //         urlParams = Utilities.setUrlParams(this.state.LobyyData);
        //     }
        //     else {
        //         urlParams = Utilities.replaceAll(this.state.LobyyData.collection_name, ' ', '_').toLowerCase();
        //     }

        //     let sportsId = Utilities.getSelectedSportsForUrl();
        //     let collection_master_id = this.state.LobyyData.collection_master_id;
        //     let keyName = 'my-teams' + sportsId + collection_master_id;
        //     if (this.state.isNewCJoined) {
        //         preTeamsList[keyName] = [];
        //     } else {
        //         preTeamsList[keyName] = this.state.TeamList;
        //     }
        //     this.props.history.push({ pathname: "/" + sportsId + '/my-teams/' + collection_master_id + "/" + urlParams, state: { LobyyData: this.state.LobyyData, isReverseF: this.state.showRF, TotalTeam: this.state.TotalTeam } });

        // } else {
        //     let urlData = this.state.LobyyData;
        //     WSManager.clearLineup()
        //     let dateformaturl = Utilities.getUtcToLocal(urlData.season_scheduled_date);
        //     dateformaturl = new Date(dateformaturl);
        //     dateformaturl = dateformaturl.getDate() + '-' + (dateformaturl.getMonth() + 1) + '-' + dateformaturl.getFullYear();
        //     if (urlData.home) {
        //         this.props.history.push({ pathname: '/lineup/' + urlData.home.toLowerCase() + "-vs-" + urlData.away.toLowerCase() + "-" + dateformaturl, state: { FixturedContest: this.state.LobyyData, LobyyData: this.state.LobyyData, from: 'MyTeams', isFromMyTeams: true, isFrom: "MyTeams", resetIndex: 1, isReverseF: this.state.showRF } })
        //     }
        //     else {
        //         let collectionName = Utilities.replaceAll(urlData.collection_name, ' ', '_');
        //         this.props.history.push({ pathname: '/lineup/' + collectionName.toLowerCase() + "-" + dateformaturl, state: { FixturedContest: this.state.LobyyData, LobyyData: this.state.LobyyData, from: 'MyTeams', isFromMyTeams: true, isFrom: "MyTeams", resetIndex: 1, isReverseF: this.state.showRF } })
        //     }
        // }
    }

    redirectToGuru() {
        ls.remove('guru_lineup_data')

        if (this.state.userTeamListSend.length > 0) {
            //alert('000')
            let urlParams = '';
            if (this.state.LobyyData && this.state.LobyyData.home) {
                urlParams = Utilities.setUrlParams(this.state.LobyyData);
            }
            else {
                urlParams = Utilities.replaceAll(this.state.LobyyData.collection_name, ' ', '_').toLowerCase();
            }

            let sportsId = Utilities.getSelectedSportsForUrl();
            let collection_master_id = this.state.LobyyData.collection_master_id;
            let keyName = 'my-teams' + sportsId + collection_master_id;
            if (this.state.isNewCJoined) {
                preTeamsList[keyName] = [];
            } else {
                preTeamsList[keyName] = this.state.TeamList;
            }
            //this.props.history.push({ pathname: "/pl/lineup" , state: { LobyyData: this.state.LobyyData, isReverseF: this.state.showRF, TotalTeam: this.state.TotalTeam } });
            this.props.history.push({ pathname: "/pl/lineup", state: { FixturedContest: this.state.LobyyData, LobyyData: this.state.LobyyData, from: 'MyTeams', isFromMyTeams: true, isFrom: "MyTeams", resetIndex: 1, isReverseF: this.state.showRF } })

        } else {
            //alert('1111')
            let urlData = this.state.LobyyData;
            WSManager.clearLineup()
            let dateformaturl = Utilities.getUtcToLocal(urlData.season_scheduled_date);
            dateformaturl = new Date(dateformaturl);
            dateformaturl = dateformaturl.getDate() + '-' + (dateformaturl.getMonth() + 1) + '-' + dateformaturl.getFullYear();
            if (urlData.home) {
                this.props.history.push({ pathname: "/pl/lineup", state: { FixturedContest: this.state.LobyyData, LobyyData: this.state.LobyyData, from: 'MyTeams', isFromMyTeams: true, isFrom: "MyTeams", resetIndex: 1, isReverseF: this.state.showRF } })
            }
            else {
                let collectionName = Utilities.replaceAll(urlData.collection_name, ' ', '_');
                this.props.history.push({ pathname: "/pl/lineup", state: { FixturedContest: this.state.LobyyData, LobyyData: this.state.LobyyData, from: 'MyTeams', isFromMyTeams: true, isFrom: "MyTeams", resetIndex: 1, isReverseF: this.state.showRF } })
            }
        }
    }

    showDetail(Group, index) {
        Group.isReadMore = true;
        var arrFixture = this.state.FixturedContest;
        arrFixture[index] = Group;
        this.setState({ FixturedContest: arrFixture });
    }

    hideDetail(Group, index) {
        Group.isReadMore = undefined;
        var arrFixture = this.state.FixturedContest;
        arrFixture[index] = Group;
        this.setState({ FixturedContest: arrFixture });
    }

    renderContestView(data) {
        let { contest, isPinned, isGroup, isRookie } = data;
        let sponserImage = data.contest.sponsor_logo && data.contest.sponsor_logo != null ? data.contest.sponsor_logo : 0
        let remainingJoinCount = (contest.size || 0) - (contest.total_user_joined || 0);
        let lineupAryLength = this.state.lineup_master_idArray.length;
        let user_join_count = parseInt(contest.user_joined_count || 0);
        let ContestDisabled = lineupAryLength > 1 ? (lineupAryLength > remainingJoinCount || ((lineupAryLength + user_join_count) > contest.multiple_lineup) || contest.multiple_lineup <= 1) : false;
        let user_data = ls.get('profile');
        return (
            <div className={"contest-list contest-listing-list " + (isGroup ? ' contest-card-body' : ' position-relative') + (isPinned ? ' pinned' : '')}>
                <div className={"contest-list-header" + (ContestDisabled ? ' disabled-contest-card' : '')} onClick={(event) => (ContestDisabled) ? null : globalThis.ContestDetailShow(contest, 2, event)}>


                    <div className="contest-heading">
                        {
                            isPinned && <div className="contest-pin">
                                <i className="icon-pinned-ic"></i>
                            </div>
                        }
                        <div className="featured-icon-wrap" onClick={(e) => e.stopPropagation()} >
                            {
                                contest.multiple_lineup > 1 &&
                                <OverlayTrigger rootClose trigger={['click']} placement="left" overlay={
                                    <Tooltip id="tooltip" className="tooltip-featured">
                                        <strong>{AppLabels.MAX_TEAM_FOR_MULTI_ENTRY} {contest.multiple_lineup} {AppLabels.MAX_MULTI_ENTRY_TEAM}</strong>
                                    </Tooltip>
                                }>
                                    <span className="featured-icon new-featured-icon multi-feat">
                                        {AppLabels.MULTI}
                                    </span>
                                </OverlayTrigger>

                            }
                            {
                                contest.guaranteed_prize == 2 && parseInt(contest.total_user_joined) >= parseInt(contest.minimum_size) &&
                                <OverlayTrigger rootClose trigger={['click']} placement="left" overlay={
                                    <Tooltip id="tooltip" className="tooltip-featured">
                                        <strong>{AppLabels.GUARANTEED_DESCRIPTION}</strong>
                                    </Tooltip>
                                }>
                                    <span className="featured-icon new-featured-icon gau-feat">
                                        {AppLabels.GUARANTEED}
                                    </span>
                                </OverlayTrigger>

                            }
                            {
                                contest.is_confirmed == 1 && parseInt(contest.total_user_joined) >= parseInt(contest.minimum_size) &&
                                <OverlayTrigger trigger={['click']} placement="left" overlay={
                                    <Tooltip id="tooltip" className="tooltip-featured">
                                        <strong>{AppLabels.CONFIRM_DESCRIPTION}</strong>
                                    </Tooltip>
                                }>
                                    <span className="featured-icon new-featured-icon conf-feat">
                                        {AppLabels.CONFIRMED}
                                    </span>
                                </OverlayTrigger>

                            }
                        </div>


                        <h3 className="win-type">
                            {
                                contest.contest_title ?
                                    <span className="position-relative">{contest.contest_title}
                                        {this.state.isSecondInning &&
                                            <OverlayTrigger trigger={['hover']} placement="right" overlay={
                                                <Tooltip id="tooltip" >
                                                    <strong>{AppLabels.SEC_INNING_CHANCES}</strong>
                                                </Tooltip>
                                            }><span onClick={(e) => e.stopPropagation()} className='sec-in-tool'>{AppLabels.SEC_INNING}</span></OverlayTrigger>}
                                    </span>
                                    :
                                    <React.Fragment>
                                        <span className="position-relative" onClick={(event) => (ContestDisabled) ? null : globalThis.ContestDetailShow(contest, 1, event)}>
                                            <span className="prize-pool-text text-capitalize" >{AppLabels.WIN} </span>

                                            <span>
                                                {this.getPrizeAmount(contest,0)}
                                            </span>
                                            {this.state.isSecondInning &&
                                                <OverlayTrigger trigger={['hover']} placement="right" overlay={
                                                    <Tooltip id="tooltip" >
                                                        <strong>{AppLabels.SEC_INNING_CHANCES}</strong>
                                                    </Tooltip>
                                                }><span onClick={(e) => e.stopPropagation()} className='sec-in-tool'>{AppLabels.SEC_INNING}</span></OverlayTrigger>}
                                        </span>
                                    </React.Fragment>
                            }
                            {

                                !contest.is_network_contest &&
                                <i onClick={(shareContestEvent) => (ContestDisabled) ? null : globalThis.shareContest(shareContestEvent, contest)} className="icon-share"></i>

                            }

                        </h3>
                        {

                            <div className="text-small-italic mt3x">
                                {Constants.OnlyCoinsFlow != 1 && (contest.max_bonus_allowed != '0') && <span onClick={(event) => (ContestDisabled) ? null : globalThis.ContestDetailShow(contest, 1, event)}>
                                    {AppLabels.Use} {contest.max_bonus_allowed}{'% '}{AppLabels.BONUS_CASH_CONTEST_LISTING} {(parseInt(contest.user_joined_count) > 0) ? '|' : ''}
                                </span>}
                                {
                                    this.state.activeContestTab == 1 &&
                                    <>
                                        {(parseInt(contest.user_joined_count) > 0) && <span>{' '}{AppLabels.JOINED_WITH}{' '}<span className='team-name-style'>{contest.team_name} {(parseInt(contest.user_joined_count) > 1) ? (' + ' + ((parseInt(contest.user_joined_count) - 1))) + ' more' : ''}</span></span>}
                                    </>
                                }
                            </div>
                        }

                    </div>
                    <div className={"display-table" + (this.state.activeContestTab == 0 && Constants.OnlyCoinsFlow != 1 && contest.max_bonus_allowed == '0' ? ' top-btm-10px' : '')}>
                        <div className="progress-bar-default display-table-cell v-mid" onClick={(event) => (ContestDisabled) ? null : globalThis.ContestDetailShow(contest, 3, event)}>
                            <ProgressBar now={this.ShowProgressBar(contest.total_user_joined, contest.minimum_size)} className={parseInt(contest.total_user_joined) >= parseInt(contest.minimum_size) ? '' : 'danger-area'} />
                            <div className="progress-bar-value" >
                                <span className="user-joined">{Utilities.numberWithCommas(contest.total_user_joined)}
                                    {contest.is_tie_breaker == 1 && Constants.SELECTED_GAMET == Constants.GameType.DFS && ' ' + AppLabels.ENTRIES}
                                </span>
                                {
                                    (contest.is_tie_breaker != 1 || Constants.SELECTED_GAMET != Constants.GameType.DFS) &&
                                    <><span className="total-entries"> / {Utilities.numberWithCommas(contest.size)} {AppLabels.ENTRIES}</span>
                                        <span className="min-entries">{AppLabels.MIN} {Utilities.numberWithCommas(contest.minimum_size)}</span></>
                                }
                            </div>
                        </div>
                        <div className="display-table-cell v-mid position-relative entry-criteria">
                            <Button className={"white-base btnStyle btn-rounded" + (isRookie ? ' btn-rookie' : '') + (contest.currency_type == 2 ? ' coin-cont' : '')} bsStyle="primary" onClick={(event) => (ContestDisabled) ? null : globalThis.check(event, contest)}>
                                {
                                    contest.entry_fee > 0 ? ((contest.prize_type == 1 || contest.prize_type == 0 || contest.prize_type == 2) ?
                                        <React.Fragment>
                                            {
                                                contest.currency_type == 2 ?
                                                    <img className="img-coin" alt='' src={Images.IC_COIN} />
                                                    :
                                                    <span>
                                                        {Utilities.getMasterData().currency_code}
                                                    </span>
                                            }
                                            {Utilities.numberWithCommas(contest.entry_fee)}
                                        </React.Fragment>
                                        :
                                        <React.Fragment>
                                            <span >
                                                <i className="icon-bean"></i>
                                            </span>
                                            {contest.entry_fee}
                                        </React.Fragment>
                                    ) : AppLabels.FREE
                                }
                                {isRookie && <img src={Images.ROOKIE_LOGO} alt='' className='rookie-img' />}
                            </Button>
                        </div>

                    </div>
                    {
                        data.contest.sponsor_logo && data.contest.sponsor_logo != null &&
                        <div className="contest-card-footer height-sponsor-strip">
                            <div className="sponsor-logo-section">
                                {Constants.SELECTED_GAMET == Constants.GameType.DFS &&
                                    window.ReactNativeWebView && !this.checkSponserUrlDomain(data.contest.sponsor_link, process.env.REACT_APP_BASE_URL) ?
                                    <a
                                        href
                                        onClick={(event) => Utilities.callNativeRedirection(Utilities.getValidSponserURL(data.contest.sponsor_link), event)}
                                        className="attached-url">
                                        <img alt='' className="lobby_sponser-image" style={{ resizeMode: 'contain' }} src={sponserImage == 0 ? '' : Utilities.getSponserURL(sponserImage)} />
                                    </a>
                                    :
                                    <a
                                        href={Utilities.getValidSponserURL(data.contest.sponsor_link)}
                                        onClick={(event) => event.stopPropagation()}
                                        target='__blank'
                                        className="attached-url">
                                        <img alt='' className="lobby_sponser-image" style={{ resizeMode: 'contain' }} src={sponserImage == 0 ? '' : Utilities.getSponserURL(sponserImage)} />
                                    </a>
                                }
                            </div>

                        </div>
                    }
                </div>

                {contest.group_id === '7' &&
                    <div className='private-contest-box'>
                        <div className='left-content'>
                            <span className='private-logo'>P</span>
                            <span className="box-text">{AppLabels.PRIVATE_CONTEST}</span>
                        </div>
                        <div className='creator-info'>
                            <span className="box-text">{AppLabels.YOU}</span>
                            <span className="img-wrp">
                                <img src={user_data.image ? Utilities.getThumbURL(user_data.image) : Images.DEFAULT_AVATAR} alt="" />
                            </span>
                        </div>
                    </div>
                }
            </div>
        );

    }

    getWinCalculation = (prize_data) => {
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

    getPrizeAmount = (prize_data,status) => {
        let prizeAmount = this.getWinCalculation(prize_data.prize_distibution_detail);
        return (
            <React.Fragment>
                {
                    prizeAmount.is_tie_breaker == 0 && prizeAmount.real > 0 ?
                        <span style={{color:status == 1 ? '#ffffff':''}} className={"contest-prizes"}>
                            {Utilities.getMasterData().currency_code}
                            {Utilities.getPrizeInWordFormat(prizeAmount.real)}
                        </span>
                        : prizeAmount.is_tie_breaker == 0 && prizeAmount.bonus > 0 ? <div style={{color:status == 1 ? '#ffffff':''}} className="contest-listing-prizes" ><i style={{marginLeft:status ==1 ? 4:''}} className="icon-bonus" />{Utilities.numberWithCommas(parseFloat(prizeAmount.bonus).toFixed(0))}</div>
                            : prizeAmount.is_tie_breaker == 0 && prizeAmount.point > 0 ? <span style={{ display: 'inlineBlock' }}> <img style={{height:15,width:15,marginLeft:status == 1 ? 4:''}} className="img-coin" alt='' src={Images.IC_COIN} />{Utilities.numberWithCommas(parseFloat(prizeAmount.point).toFixed(0))}</span>
                                : AppLabels.PRIZES
                }
            </React.Fragment>
        )


    }

    handleTab = (tab, otherData) => {
         if (WSManager.loggedIn()) {
            let url = window.location.href;
            if (url.includes('#')) {
                url = url.split('#')[0];
            }
            window.history.replaceState("", "", url + "#" + tab);
            this.setState({
                isLoading: false,
                activeContestTab: tab
            }, () => {
                this.setState({
                    isLoading: true,
                    isListLoading: false,
                    HeaderOption: {
                        back: true,
                        fixture: true,
                        filter: tab != 0 ? false : true,
                        title: '',
                        hideShadow: false,
                        isPrimary: DARK_THEME_ENABLE ? false : true,
                        goBackLobby: !_isUndefined(this.props.location.state) ? this.props.location.state.isFromPM : false
                    }
                })
                if (otherData && otherData.from === 'MyTeams') {
                    let CinfirmPopUpIsAddFundsClicked = WSManager.getFromConfirmPopupAddFunds()
                    let tempIsAddFundsClicked = WSManager.getFromFundsOnly()
                    if (otherData.lineupObj && otherData.lineupObj.length > 1) {
                        this.setState({ lineup_master_idArray: otherData.lineupObj })
                    } else {
                        let lineupData = otherData.lineupObj && otherData.lineupObj.length == 1 ? otherData.lineupObj[0] : ''
                        this.setState({ lineup_master_id: lineupData.lineup_master_id })

                        setTimeout(() => {
                            if ((tempIsAddFundsClicked == 'true' && CinfirmPopUpIsAddFundsClicked == 'true') || CinfirmPopUpIsAddFundsClicked == true) {
                                setTimeout(() => {
                                    this.callAfterAddFundPopup()
                                }, 200);
                            }
                        }, 500);
                    }
                } else {
                    this.setState({ lineup_master_idArray: [] })
                }
            })
        } else {
            this.goToSignup()
        }
    }

    getFixtureModalData = () => {
        if (this.state.lineup_master_idArray.length > 0 && this.state.FixtureData) {
            const returnData = _cloneDeep(this.state.FixtureData);
            returnData['entry_fee'] = returnData.entry_fee * this.state.lineup_master_idArray.length;
            return returnData
        } else {
            return this.state.FixtureData
        }
    }
    goToPrivateContest() {
        if(!this.state.showRF && !this.state.showH2H ){
            let hideBanner = ls.get('hide_banner');
            let mSports = Utilities.getSelectedSportsForUrl().toLowerCase();
            let data = this.state.LobyyData;
            let dateformaturl = parseURLDate(data.season_scheduled_date);
    
            let contestListingPath = '/' + data.collection_master_id + '/' + data.home + "-vs-" + data.away + "-" + dateformaturl;
            if (hideBanner) {
                this.props.history.push({ pathname: '/' + mSports + contestListingPath + '/private-contest', state: { LobyyData: this.state.LobyyData, isSecIn: this.state.isSecondInning } });
            }
            else {
                ls.set('hide_banner', true);
                this.props.history.push({ pathname: '/' + mSports + contestListingPath + '/private-contest-banner', state: { LobyyData: this.state.LobyyData, isSecIn: this.state.isSecondInning } });
            }
        }
    }

    showCM = () => {
        this.setState({ showCM: true })

    }

    hidePropCM = () => {
        this.setState({ showCM: false }, () => {
            if (WSManager.loggedIn() && Constants.BanStateEnabled && !WSManager.getProfile().master_state_id) {
                CustomHeader.showBanStateModal({ isFrom: 'CL' });
            }
        });
    }

    showMG = () => {
        this.setState({ showMG: true })
    }
    hideMG = () => {
        this.setState({ showMG: false }, () => {
            if (WSManager.loggedIn() && Constants.BanStateEnabled && !WSManager.getProfile().master_state_id) {
                CustomHeader.showBanStateModal({ isFrom: 'CL' });
            }
        });
    }

    showDownloadApp = () => {
        this.ConfirmatioPopUpHide();
        this.setState({
            showDAM: true
        })
    }

    hideDownloadApp = () => {
        this.setState({
            showDAM: false
        })
    }
    openAlert = () => {
        this.setState({
            showAlert: true
        })
    }

    hideAlert = () => {
        this.setState({
            showAlert: false
        })
    }

    showRFNotPlayingModal = (FixturedContestItem) => {
        this.setState({
            showRFNPP: true,
            openContest: FixturedContestItem
        })
    }
    hideRFNotPlayingModal = () => {
        this.setState({
            showRFNPP: false
        }, () => {
            this.goToLineup(this.state.openContest)
        })
    }

    switchRFClassicTab = (tab) => {
        WSManager.setH2hMessage(false);
        if (tab == 1) {
            ls.set('h2hTab', false);
            this.addGuruTab(true);
            this.setState({
                isLoading: false,
                showRF: true,
                showH2H: false
            }, () => {
                this.setState({
                    isLoading: true
                })
                const matchParam = this.props.match.params;
                Constants.setValue.SetRFContestId(matchParam.collection_master_id);
                this.setState({
                    lineup_master_id: '',
                    lineup_master_idArray: []
                })
                this.FixtureDetail(matchParam);
                if (WSManager.loggedIn()) {
                    this.getUserLineUpListApi(matchParam);
                }
                this.FixtureContestList(matchParam);
            })
        }
        else if (tab == 2) {
            ls.set('h2hTab', true);
            this.setState({
                isLoading: false,
                showRF: false,
                showH2H: true
            }, () => {
                this.setState({
                    isLoading: true
                })
                if (this.state.showH2H) {
                    this.h2hCallangeData()
                }
                const matchParam = this.props.match.params;
                //Constants.setValue.SetRFContestId(matchParam.collection_master_id);
                this.setState({
                    lineup_master_id: '',
                    lineup_master_idArray: []
                })
                this.FixtureDetail(matchParam);
                if (WSManager.loggedIn()) {
                    this.getUserLineUpListApi(matchParam);
                }
                this.FixtureContestList(matchParam);
            })
        }
        else {
            ls.set('h2hTab', false);
            this.addGuruTab(false);
            this.setState({
                isLoading: false,
                showRF: false,
                showH2H: false
            }, () => {
                this.setState({
                    isLoading: true
                })
                const matchParam = this.props.match.params;
                Constants.setValue.SetRFContestId('');
                this.setState({
                    lineup_master_id: '',
                    lineup_master_idArray: []
                })
                this.FixtureDetail(matchParam);
                if (WSManager.loggedIn()) {
                    this.getUserLineUpListApi(matchParam);
                }
                this.FixtureContestList(matchParam);
            })
        }

    }

    showRFContest = () => {
        this.setState({
            isLoading: false,
            showRF: true
        }, () => {
            this.setState({
                isLoading: true
            })
            const matchParam = this.props.match.params;
            Constants.setValue.SetRFContestId(matchParam.collection_master_id);
            this.setState({
                lineup_master_id: '',
                lineup_master_idArray: []
            })
            this.FixtureDetail(matchParam);
            if (WSManager.loggedIn()) {
                this.getUserLineUpListApi(matchParam);
            }
            this.FixtureContestList(matchParam);
        })
    }
    showNCAContest = () => {
        this.setState({
            isLoading: false,
            showRF: false
        }, () => {
            this.setState({
                isLoading: true
            })
            const matchParam = this.props.match.params;
            Constants.setValue.SetRFContestId('');
            this.setState({
                lineup_master_id: '',
                lineup_master_idArray: []
            })
            this.FixtureDetail(matchParam);
            if (WSManager.loggedIn()) {
                this.getUserLineUpListApi(matchParam);
            }
            this.FixtureContestList(matchParam);
        })
    }

    getFixtureModalData = () => {
        if (this.state.lineup_master_idArray.length > 0 && this.state.FixtureData) {
            const returnData = _cloneDeep(this.state.FixtureData);
            returnData['entry_fee'] = returnData.entry_fee * this.state.lineup_master_idArray.length;
            return returnData
        } else {
            return this.state.FixtureData
        }
    }
    checkSponserUrlDomain = (sponserUrl, baseUrl) => {
        var isPathSame = false;
        const sponserUrlPath = new URL('', sponserUrl);
        const baseUrlPath = new URL('', baseUrl);
        if (sponserUrlPath.hostname == baseUrlPath.hostname) {
            isPathSame = true;
        }
        return isPathSame;

    }

    showLeaderboardModal = () => {
        CustomHeader.LBModalShow()
    }

    showRookieContest = (user_rookie_dtl = '', rookie_setting = '') => {
        let uMonth = parseInt(user_rookie_dtl.months || '0');
        let uWinning = parseInt(user_rookie_dtl.total_winning || '0');
        let month = parseInt(rookie_setting.month_number || '0');
        let winning = parseInt(rookie_setting.winning_amount || '0');
        return (Utilities.getMasterData().a_rookie == 1 && (uMonth < month) && (uWinning < winning))
    }

    checkIsGuruTab(isGuruLabel) {
        var isExist = false;
        for (var tabss of this.state.ContestTabList) {
            if (tabss.value == isGuruLabel) {
                isExist = true
                break
            }
        }
        return isExist

    }
    openGameCenter=(event,data)=>{
        event.stopPropagation();
        let gameCenter = '/game-center/' + data.collection_master_id ;
        this.props.history.push({ pathname: gameCenter,state:{LobyyData: data}})
  
    }
    getOpponentDetail = (event,data)=>{
        event.preventDefault();
        this.setState({oppData:data},()=>{
            this.opponetModalShow()
        })

    }
    render() {
        const {
            showContestDetail,
            showConfirmationPopUp,
            userTeamListSend,
            LobyyData,
            showSharContestModal,
            activeTab,
            showLoadMore,
            FixturedContestTotal,
            SortContestTotal,
            showThankYouModal,
            hasMore,
            LoaderShow,
            showGroupView,
            showCollectionInfo,
            isFilterApplied,
            sortContestList,
            FixturedContest,
            FixturedPinContest,
            HeaderOption,
            FixturedDetail,
            showContestListFitler,
            entry_fee_from,
            entry_fee_to,
            participants_from,
            participants_to,
            prizepool_from,
            prizepool_to,
            isListLoading,
            ShimmerList,
            activeContestTab,
            ContestTabList,
            isLoading,
            myContestCount,
            myTeamCount,
            showRulesModal,
            showTeamModal,
            showUJC,
            showDAM,
            showRF,
            allowRevFantasy,
            showRFNPP,
            TotalTeam,
            showAlert,
            isSecondInning,
            showSecInnigM,
            showRookieM,
            allowH2HChallenge,
            showH2H,
            showOppData,
            showH2hModal
        } = this.state;

        const FitlerOptions = {
            showContestListFitler: showContestListFitler,
            entry_fee_from: entry_fee_from,
            entry_fee_to: entry_fee_to,
            participants_from: participants_from,
            participants_to: participants_to,
            prizepool_from: prizepool_from,
            prizepool_to: prizepool_to
        }

        let showMyTeamBtn = true;
        let FixtureData = this.getFixtureModalData();
        if (this.props.location.state && this.props.location.state.from == 'MyTeams' && this.state.lineup_master_id != '') {
            showMyTeamBtn = false;
        }
        var settings = {
            touchThreshold: 10,
            infinite: true,
            slidesToScroll: 1,
            slidesToShow: 1,
            variableWidth: false,
            initialSlide: 0,
            dots: false,
            autoplay: true,
            autoplaySpeed: 3000,
            centerMode: true,
            centerPadding: "20px",
            responsive: [
                {
                    breakpoint: 500,
                    settings: {
                        className: "center",
                        centerPadding: "20px",
                    }

                },
                {
                    breakpoint: 360,
                    settings: {
                        className: "center",
                        centerPadding: "15px",
                    }

                }
            ]
        };

        var activeSTIDx = 0;
        var tabL = this.state.windowWidth / ContestTabList.length;
        return (
            <MyContext.Consumer>
                {(context) => (
                    <div className={"web-container contest-listing-web-conatiner header-margin minus-header-height bg-white contest-listing-new ML-contest-listing " + (Constants.DARK_THEME_ENABLE ? ' DT-tranparent' : '')}>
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
                            isHSI={isSecondInning}
                            showLobbyFitlers={this.showFilter} />

                        <Filter
                            {...this.props}
                            isSecIn={isSecondInning}
                            FitlerOptions={FitlerOptions}
                            hideFilter={this.hideFilter}
                            filterContestList={this.filterContestList}></Filter>

                        <div style={LobyyData.ldb == '1' ? { marginTop: 84 } : {}} className={"webcontainer-inner" + (Constants.SELECTED_GAMET == Constants.GameType.MultiGame ? ' webcontainer-MT' : '')}>
                            {
                                Constants.SELECTED_GAMET == Constants.GameType.MultiGame &&
                                <CollectionSlider
                                    contestSliderData={FixturedDetail}
                                    collectionInfo={true}
                                    isFrom={"ContestListing"}
                                    CollectionInfoShow={() => this.CollectionInfoShow()} />
                            }
                            <div className={"primary-overlay" + (LobyyData.ldb == '1' ? ' ldb' : '')}>
                                {
                                    LobyyData.ldb == '1' && <div className="ldb-strip primary" onClick={() => this.showLeaderboardModal()}><i className="icon-leaderboard" /><span>{AppLabels.LEADERBOARD} {AppLabels.AVAILABLE}</span></div>
                                }
                            </div>
                            <div className="fantasy-rules-sec">
                                {
                                    isSecondInning ?
                                        <span className="text-uppercase">
                                            {AppLabels.SEC_INNING} <span className='time-sec'>{LobyyData.game_starts_in && (Utilities.minuteDiffValue({ date: LobyyData.game_starts_in }) <= 0) && <CountdownTimer timerCallback={() => console.log('timerCallback')} deadlineTimeStamp={LobyyData.game_starts_in} />}</span>
                                        </span>
                                        :
                                        <span className="text-uppercase">
                                            {Constants.SELECTED_GAMET == Constants.GameType.DFS ? WSC.AppName : Constants.SELECTED_GAMET == Constants.GameType.MultiGame ? AppLabels.MULTIGAME : ''}
                                        </span>
                                }
                                {!isSecondInning && <a href
                                    onClick={() => this.openRulesModal()}
                                >
                                    <i className="icon-file"></i>
                                    {AppLabels.RULES}
                                </a>}
                                {
                                    (isSecondInning || Constants.SELECTED_GAMET == Constants.GameType.MultiGame) &&
                                    <a href
                                        onClick={(e) => isSecondInning ? this.setState({ showSecInnigM: true }) : this.CollectionInfoShow(e)}
                                    >
                                        <i className="icon-question mr-1"></i>
                                        {AppLabels.HOW_TO_PLAY_FREE}
                                    </a>
                                }
                            </div>

                            {LobyyData && LobyyData.custom_message != '' && LobyyData.custom_message != null &&
                                <div className="">
                                    <Alert variant="warning" className="alert-warning msg-alert-container border-radius-0">
                                        <div className="msg-alert-wrapper">
                                            <span className=""><i className="icon-megaphone"></i></span>
                                            <span>{LobyyData.custom_message}</span>
                                        </div>
                                    </Alert>
                                </div>
                            }
                            <div className={"tab-group" + (this.isGuru() ? ' tab-group-slider' : '')}>
                                <ul>
                                    {
                                        ContestTabList && _Map(ContestTabList, (item, idx) => {
                                            if (activeContestTab == item.value) {
                                                activeSTIDx = idx;
                                            }
                                            // let itemMyContest = item.value==1 ? true :false;
                                            // let itemMyTeam = item.value==2 ? true :false;
                                            // style={{marginLeft: itemMyContest ? 0: itemMyTeam ? 10 :0}}
                                            return (
                                                <li key={item.value + idx} style={{ width: !this.isGuru() ? 'calc(100% / ' + ContestTabList.length + ')' : '' }} className={activeContestTab == item.value ? 'active' : ''} onClick={() => this.handleTab(item.value)}>
                                                    <a href>{item.label} {item.value != 0 && item.value != 3 && <span>({item.value == 1 ? myContestCount : item.value == 2 && myTeamCount})</span>}
                                                        {item.value == 3 && <span className='guru-tab-span'>{AppLabels.NEW} </span>}
                                                    </a>
                                                </li>
                                            )
                                        })
                                    }
                                    <span style={{ width: tabL > 125 ? 125 : 'calc(100% / ' + ContestTabList.length + ')', left: 'calc(' + (100 / ContestTabList.length * activeSTIDx) + '%' + (tabL > 125 ? (' + ' + ((tabL - 125) / 2) + 'px)') : ')') }} className="active-nav-indicator con-list"></span>
                                </ul>
                            </div>
                            {
                                isLoading && activeContestTab == 2 ?
                                    <MyTeams isSecondInning={isSecondInning} LobyyData={this.state.LobyyData} showRF={showRF} history={this.props.history} handleTab={this.handleTab} showH2H={showH2H} />
                                    :
                                    isLoading && activeContestTab == 1 ?
                                        <MyContestList isSecondInning={isSecondInning} showRF={showRF} handleTab={this.handleTab} LobyyData={this.state.LobyyData} ContestDetailShow={this.ContestDetailShow} check={this.check} shareContest={this.shareContest.bind(this)} {...this.props} showTeam={this.showTeam.bind(this)} />
                                        :
                                        isLoading && activeContestTab == 3 ?
                                            <GuruTabDetail history={this.props.history} FixturedContest={this.state.LobyyData} LobyyData={this.state.LobyyData} from={'MyTeams'} isFromMyTeams={true} isFrom={'MyTeams'} resetIndex={1} isReverseF={this.state.isReverseF} showRF={showRF} />
                                            :
                                            isLoading &&
                                            <Row>
                                                <Col sm={12}>
                                                    {
                                                        WSManager.loggedIn() && Utilities.getMasterData().private_contest == '2' && !showRF &&
                                                        <React.Fragment>
                                                            {
                                                                <div className="create-contest-slider">
                                                                    <Suspense fallback={<div />} ><ReactSlickSlider settings={settings}>
                                                                        <div className="slider-wrap">
                                                                            <div className="slider-inner-wrap slider-wrap-f">
                                                                                <div className="user-img">
                                                                                    <img src={Images.USER_GROUP_IMG} alt="" />
                                                                                </div>
                                                                                <div className="slide-title">
                                                                                    {AppLabels.CREATE}
                                                                                </div>
                                                                                <div className="slid-desc">
                                                                                    {AppLabels.SLIDER_DES1}
                                                                                </div>
                                                                                <div onClick={() => this.goToPrivateContest()} className="btn btnStyle btn-rounded small private-contest-btn">
                                                                                    <span className="text-uppercase">{AppLabels.CREATE_PRIVATE_CONTEST}</span>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                        <div className="slider-wrap">
                                                                            <div className="slider-inner-wrap slider-wrap-s">
                                                                                <div className="user-img">
                                                                                    <img src={Images.USER_GROUP_IMG} alt="" />
                                                                                </div>
                                                                                <div className="slide-title">
                                                                                    {AppLabels.SHARE}
                                                                                </div>
                                                                                <div className="slid-desc">
                                                                                    {AppLabels.SLIDER_DES2}
                                                                                </div>
                                                                                <div onClick={() => this.goToPrivateContest()} className="btn btnStyle btn-rounded small private-contest-btn">
                                                                                    <span className="text-uppercase">{AppLabels.CREATE_PRIVATE_CONTEST}</span>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                        <div className="slider-wrap">
                                                                            <div className="slider-inner-wrap slider-wrap-t">
                                                                                <div className="user-img">
                                                                                    <img src={Images.USER_GROUP_IMG} alt="" />
                                                                                </div>
                                                                                <div className="slide-title">
                                                                                    {AppLabels.Earn}
                                                                                </div>
                                                                                <div className="slid-desc">
                                                                                    {AppLabels.SLIDER_DES3}
                                                                                </div>
                                                                                <div onClick={() => this.goToPrivateContest()} className="btn btnStyle btn-rounded small private-contest-btn">
                                                                                    <span className="text-uppercase">{AppLabels.CREATE_PRIVATE_CONTEST}</span>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </ReactSlickSlider></Suspense>
                                                                </div>
                                                            }
                                                        </React.Fragment>
                                                    }
                                                    {WSManager.loggedIn() && Utilities.getMasterData().private_contest == '1' && 
                                                    // !showRF && !showH2H &&
                                                        <React.Fragment>
                                                            <div className="contest-btn-wrap">
                                                                {
                                                                    Constants.SELECTED_GAMET == Constants.GameType.DFS &&
                                                                    <div onClick={() => this.goToPrivateContest()} className={"btn btnStyle btn-rounded small" + (showRF || showH2H ? ' disabled' : '' )}>
                                                                        <span className="text-uppercase">{AppLabels.CREATE_PRIVATE_CONTEST}!</span>
                                                                    </div>
                                                                }

                                                            </div>
                                                        </React.Fragment>
                                                    }

                                                    {/* {
                                                        (WSManager.loggedIn() && Constants.SELECTED_GAMET == Constants.GameType.DFS && (Utilities.getMasterData().private_contest == '1' || Utilities.getMasterData().private_contest == '2')) && !showRF && !showH2H &&
                                                        <div className="contest-header-sec mb-0">
                                                            {isSecondInning ? AppLabels.JOIN_SEC_INNING_CONTEST : AppLabels.OR_JOIN_OUR_PUBLIC_CONTESTS}
                                                        </div>
                                                    } */}

                                                    {
                                                        ((allowH2HChallenge && Constants.AppSelectedSport == SportsIDs.cricket) || allowRevFantasy) && Constants.SELECTED_GAMET == Constants.GameType.DFS && !isSecondInning &&
                                                        <>
                                                            <div className={"center-normal-tab m-t-10" + (Utilities.getMasterData().h2h_challenge == '1' ? ' h2h-padding':'') + (allowRevFantasy && allowH2HChallenge ? ' three-tab' : '' )}>
                                                                <ul className="nav">
                                                                    <li className={!showRF && !showH2H ? "active" : ''}>
                                                                        <a href onClick={() => this.switchRFClassicTab(0)}>
                                                                            {AppLabels.CLASSIC_FANTASY}
                                                                        </a>
                                                                    </li>
                                                                    {
                                                                        allowRevFantasy &&
                                                                        <li className={showRF && !showH2H ? "active" : ''}>
                                                                            <a href onClick={() => this.switchRFClassicTab(1)}>
                                                                                {AppLabels.REVERSE_FANTASY}
                                                                            </a>
                                                                        </li>
                                                                    }
                                                                    {
                                                                        allowH2HChallenge &&
                                                                        <li className={(showH2H && !showRF) || ls.get('h2hTab') ? "active" : ''}>
                                                                            <a href onClick={() => this.switchRFClassicTab(2)}>
                                                                            {AppLabels.H2H_CHALLENGE}
                                                                            </a>
                                                                        </li>
                                                                    }
                                                                </ul>
                                                            </div>
                                                        </>
                                                    }
                                                    {/* {
                                                        ((allowH2HChallenge && Constants.AppSelectedSport == SportsIDs.cricket) || allowRevFantasy) && Constants.SELECTED_GAMET == Constants.GameType.DFS && !isSecondInning &&
                                                        <>
                                                            {
                                                                showRF && !showH2H ?
                                                                    <div className="tab-info-wrap">
                                                                        <div className="wrap revf">
                                                                            <img src={Images.REVERSE_FANTASY_ICON} alt="" />
                                                                            <div className="desc">{AppLabels.FEEL_THE_THRILL_OF_REVERSE}</div>
                                                                        </div>
                                                                    </div>
                                                                    :
                                                                    showH2H && !showRF ?
                                                                        // <div className="tab-info-wrap"> 
                                                                        //     <div className="wrap">
                                                                        //         <div className="desc">H2H Challenge</div>
                                                                        //     </div>
                                                                        // </div>
                                                                        ''
                                                                        :
                                                                        <div className="tab-info-wrap">
                                                                            <div className="wrap">
                                                                                <div className="desc">{AppLabels.DAILY_FANTASY_SPORTS_IS_EXCITING}</div>
                                                                            </div>
                                                                        </div>
                                                            }
                                                        </>
                                                    } */}
                                                    {
                                                        showH2H ?

                                                            <div >
                                                                {
                                                                    this.state.H2HJoinedContestList && this.state.H2HJoinedContestList.length > 0 ?
                                                                    <div>
                                                                    <div className="top-section-heading">
                                                                        {AppLabels.MY_H2H_CHALLENGES}
                                                                        <a onClick={()=>this.handleTab(1)} >{AppLabels.VIEW} {AppLabels.ALL}</a>
                                                                    </div>
                                                                    <H2HJoinedContestSlider
                                                                        JoineContestData={this.state.H2HJoinedContestList}
                                                                        getOpponentDetail={this.getOpponentDetail}

                                                                    />
                                                                </div>

                                                                    :
                                                                    this.state.H2HBannerList && this.state.H2HBannerList.length > 0 &&
                                                                    <div>
                                                                        {/* <div className="top-section-heading">
                                                                            {AppLabels.MY_CONTEST}
                                                                            <a href onClick={() => this.goToMyContest()}>{AppLabels.VIEW} {AppLabels.ALL}</a>
                                                                        </div> */}
                                                                        <H2HBannerSlider
                                                                            BannerData={this.state.H2HBannerList}

                                                                        />
                                                                    </div>
                                                                }
                                                                
                                                                <div className='upcoming-contest-title'>{AppLabels.UPCOMING_H2H_CHALLENGES}</div>
                                                                <Row className='banner-c'>
                                                                    {this.state.H2Hchallange && this.state.H2Hchallange.length > 0 ?
                                                                        _Map(this.state.H2Hchallange, (item, index) => {
                                                                            return (
                                                                                <Col onClick={(event) => globalThis.check(event, item)} className='col-container abc' key={index} sm={6} sm={6}>
                                                                                    <div className='main-conatiner'>
                                                                                        <div className='contanier-inner'>
                                                                                            <i className={"icon-h2h-logo image-icon" + (item.status == 1 ? ' orange-c' : item.status == 2 ? ' blue-c' : item.status == 3 ? ' yellow-c': item.status == 4 ? ' white-c':'')}></i>
                                                                                            
                                                                                            <div className={"label-name" + (item.contest_title && item.contest_title!='' ? ' contest-title' : '')}>
                                                                                                {item.contest_title != '' ? item.contest_title : 
                                                                                                <div>
                                                                                                    {AppLabels.WIN} {''}{this.getPrizeAmount(item,1)}
                                                                                                </div>
                                                                                                
                                                                                                }
                                                                                                {/* {AppLabels.WIN} {''}{this.getPrizeAmount(item,1)} */}
                                                                                                </div>
                                                                                            <div className="entry-fee">
                                                                                                {
                                                                                                    item.entry_fee > 0 ? ((item.prize_type == 1 || item.prize_type == 0 || item.prize_type == 2) ?
                                                                                                        <React.Fragment>
                                                                                                            {
                                                                                                                item.currency_type == 2 ?
                                                                                                                    <img style={{height:15,width:15,marginTop:-2}} className="img-coin" alt='' src={Images.IC_COIN} />
                                                                                                                    :
                                                                                                                    <span>
                                                                                                                        {Utilities.getMasterData().currency_code}
                                                                                                                    </span>
                                                                                                            }
                                                                                                            {" " + Utilities.numberWithCommas(item.entry_fee)}{' '} {AppLabels.JOIN}
                                                                                                        </React.Fragment>
                                                                                                        :
                                                                                                        <React.Fragment>
                                                                                                            <span >
                                                                                                                <i className="icon-bean"></i>
                                                                                                            </span>
                                                                                                            {item.entry_fee} {' '} {AppLabels.JOIN}
                                                                                                        </React.Fragment>
                                                                                                    ) : AppLabels.FREE
                                                                                                }
                                                                                                
                                                                                                </div>
                                                                                        </div>
                                                                                    </div>
                                                                                </Col>
                                                                            )
                                                                        })
                                                                        :
                                                                        <div className='no-data-view'>
                                                                            <NoDataView
                                                                                BG_IMAGE={Images.no_data_bg_image}
                                                                                CENTER_IMAGE={DARK_THEME_ENABLE ? Images.DT_BRAND_LOGO_FULL : Images.BRAND_LOGO_FULL}
                                                                                MESSAGE_1={isFilterApplied ? AppLabels.NO_RESULT_FOUND_FILTER_1 : AppLabels.NO_FIXTURES_MSG1}
                                                                                MESSAGE_2={isFilterApplied ? AppLabels.NO_CONTEST_FOR_FILTER_2 : AppLabels.NO_FIXTURES_MSG3}
                                                                                BUTTON_TEXT={AppLabels.GO_BACK_TO_LOBBY}
                                                                                onClick={this.goBack}
                                                                            />
                                                                        </div>

                                                                    }
                                                                </Row>
                                                                <div className={'bottom-conatiner' + (!WSManager.loggedIn() ?  ' not-loged-in':'')}>
                                                                    <div className='inner-c'>
                                                                        <div className='count-c'>
                                                                            <div className='count-value'>{Utilities.getMasterData().h2h_data.climit}</div>
                                                                            <div className='join-text'>{AppLabels.H2H_INFO1} {Utilities.getMasterData().h2h_data.climit} {AppLabels.H2H_INFO2}</div>

                                                                        </div>
                                                                        <div onClick={()=>this.H2hModalShow()} className='whats-h-2-h'>{AppLabels.WHATS_H2H}</div>

                                                                    </div>
                                                                </div>
                                                            </div>
                                                            :
                                                            <InfiniteScroll
                                                                dataLength={showGroupView ? FixturedContest.length : sortContestList.length}
                                                                pullDownToRefreshThreshold={300}
                                                                refreshFunction={!showContestDetail && this.handleRefresh}
                                                                pullDownToRefresh={false}
                                                                hasMore={hasMore}
                                                                loader={
                                                                    LoaderShow == true &&
                                                                    <h4 className='table-loader'>{AppLabels.LOADING_MSG}</h4>
                                                                }
                                                                pullDownToRefreshContent={
                                                                    <h3 style={{ textAlign: 'center', fontSize: 14 }}>&#8595; {AppLabels.PULL_DOWN_TO_REFRESH}</h3>
                                                                }
                                                                releaseToRefreshContent={
                                                                    <h3 style={{ textAlign: 'center', fontSize: 14 }}>&#8593; {AppLabels.RELEASE_TO_REFRESH}</h3>
                                                                }>

                                                                {
                                                                    FixturedPinContest &&
                                                                    _Map(FixturedPinContest, (contest, index) => {
                                                                        let rookie_setting = Utilities.getMasterData().rookie_setting || '';
                                                                        let isRookie = contest.group_id == rookie_setting.group_id;
                                                                        if (isRookie) {
                                                                            if (!this.state.user_rookie_dtl || !this.showRookieContest(this.state.user_rookie_dtl, rookie_setting)) {
                                                                                return ''
                                                                            }
                                                                        }
                                                                        onlyRookieC = false;
                                                                        return (
                                                                            <div className="contest-list-wrapper xmt20 mb20" key={index} >
                                                                                {this.renderContestView({ index: index, contest: contest, isPinned: true, isRookie: isRookie })}
                                                                            </div>
                                                                        )
                                                                    })
                                                                }

                                                                {showGroupView && _Map(FixturedContest, (group, idx) => {
                                                                    var arrGroupList = [];
                                                                    if (group.contest_list.length > 2 && group.isReadMore == undefined) {
                                                                        arrGroupList.push(group.contest_list[0]);
                                                                        arrGroupList.push(group.contest_list[1]);
                                                                    } else {
                                                                        arrGroupList = group.contest_list;
                                                                    }
                                                                    let rookie_setting = Utilities.getMasterData().rookie_setting || '';
                                                                    let isRookie = group.group_id == rookie_setting.group_id;
                                                                    if (isRookie) {
                                                                        if (!this.state.user_rookie_dtl || !this.showRookieContest(this.state.user_rookie_dtl, rookie_setting)) {
                                                                            return ''
                                                                        }
                                                                    }
                                                                    onlyRookieC = false;
                                                                    return (
                                                                        <div className="contest-list-wrapper xmt20 mb20" key={idx}>
                                                                            <div className={"contest-listing-card" + (showLoadMore && group.total > 2 ? ' more-contest-card' : '')}>
                                                                                <div className="contest-listing-card-header">
                                                                                    <img src={Images.S3_BUCKET_IMG_PATH + group.icon} alt="" className={`contest-img ${group.group_id == 6 ? ' free-contest-img' : ''}`} />
                                                                                    <div className="contest-name-heading">
                                                                                        {group.group_name}
                                                                                        {isRookie && <i onClick={() => this.setState({ showRookieM: true })} className="icon-info info-rookie" />}
                                                                                    </div>
                                                                                    <div className="contest-name-heading-description">{group.description}</div>
                                                                                </div>
                                                                                {
                                                                                    _Map(arrGroupList, (contest, index) => {
                                                                                        return (
                                                                                            <div key={index} >
                                                                                                {this.renderContestView({ index: index, contest: contest, isGroup: true, isRookie: isRookie })}
                                                                                            </div>
                                                                                        )
                                                                                    })
                                                                                }

                                                                                {group.total > 2 && group.isReadMore == undefined &&
                                                                                    <div className="text-center show-more-contest" onClick={() => this.showDetail(group, idx)}>
                                                                                        {AppLabels.MORE_CONTEST}<i className="icon-arrow-down"></i>
                                                                                    </div>
                                                                                }

                                                                        {group.total > 2 && group.isReadMore == true &&
                                                                            <div className="text-center show-more-contest" onClick={() => this.hideDetail(group, idx)}>
                                                                                {AppLabels.LESS_CONTEST}<i className="icon-arrow-up"></i>
                                                                            </div>
                                                                        }

                                                                        {
                                                                            idx == 1 && Utilities.getMasterData().allow_gc == 1 && Constants.SELECTED_GAMET == Constants.GameType.DFS && this.state.LobyyData.is_gc == 1 &&
                                                                            <div onClick={(event)=>this.openGameCenter(event,this.state.LobyyData)} className='bg-game-center'>
                                                                                <div className='bg-image'>
                                                                                    <div className='go-to-game-center-of'>{AppLabels.GO_TO_GAME_CENTER_LISTING_MESAGE}</div>
                                                                                </div>
                                                                            </div>

                                                                        }

                                                                    </div>
                                                                </div>
                                                        );
                                                    })
                                                    }
                                                    {
                                                        !showGroupView && _Map(sortContestList, (contest, index) => {
                                                            return (
                                                                <div className="contest-list-wrapper xmt20 mb20" key={index} >
                                                                    {this.renderContestView({ index: index, contest: contest })}
                                                                </div>
                                                            );
                                                        })
                                                        }
                                                        {
                                                            ((FixturedContest.length == 0 && FixturedPinContest.length == 0) || onlyRookieC) && !isListLoading &&
                                                            <NoDataView
                                                                BG_IMAGE={Images.no_data_bg_image}
                                                                CENTER_IMAGE={DARK_THEME_ENABLE ? Images.DT_BRAND_LOGO_FULL : Images.BRAND_LOGO_FULL}
                                                                MESSAGE_1={isFilterApplied ? AppLabels.NO_RESULT_FOUND_FILTER_1 : AppLabels.NO_FIXTURES_MSG1}
                                                                MESSAGE_2={isFilterApplied ? AppLabels.NO_CONTEST_FOR_FILTER_2 : AppLabels.NO_FIXTURES_MSG3}
                                                                BUTTON_TEXT={AppLabels.GO_BACK_TO_LOBBY}
                                                                onClick={this.goBack}
                                                            />
                                                        }
                                                        {
                                                            FixturedContest.length == 0 && FixturedPinContest.length == 0 && isListLoading &&
                                                            ShimmerList.map((item, index) => {
                                                                return (
                                                                    <Shimmer key={index} index={index} />
                                                                )
                                                            })
                                                        }
                                                    </InfiniteScroll>
                                                }
                                            </Col>
                                        </Row>
                            }
                        </div>
                        {
                            WSManager.loggedIn() && isLoading &&
                            <React.Fragment>
                                {
                                    //  (activeContestTab == 0 && userTeamListSend.length < parseInt(Utilities.getMasterData().a_teams) && 
                                    // Utilities.getMasterData().a_guru == '1'&& this.state.showRF==false &&
                                    // !this.state.isSecondInning && Constants.AppSelectedSport == SportsIDs.cricket 
                                    // ) ?
                                    //     <div className="bottom multi-btm-bottom">
                                    //         <>
                                    //             <Button className="btn-primary"  onClick={() => this.redirectToGuru()} >{AppLabels.GENERAT_YOUR_TEAM}</Button>
                                    //             <Button className="btn-primary"  onClick={() => this.redirectToMyTeams()} >{AppLabels.CREATE_YOUR_TEAM}</Button>
                                    //         </>
                                    //     </div>

                                    // :
                                    activeContestTab == 0 && userTeamListSend.length < parseInt(Utilities.getMasterData().a_teams) &&
                                    <Button onClick={() => this.redirectToMyTeams()} className="btn-block btn-primary bottom">{AppLabels.CREATE_YOUR_TEAM}</Button>
                                }

                            </React.Fragment>
                        }

                        {
                            showContestDetail &&
                            <ContestDetailModal
                                IsContestDetailShow={showContestDetail}
                                onJoinBtnClick={this.onSubmitBtnClick}
                                IsContestDetailHide={this.ContestDetailHide}
                                OpenContestDetailFor={this.state.FixtureData}
                                activeTabIndex={activeTab}
                                isSecIn={isSecondInning}
                                LobyyData={this.state.LobyyData}
                                {...this.props} />
                        }

                        {
                            showConfirmationPopUp &&
                            <ConfirmationPopup
                                IsConfirmationPopupShow={showConfirmationPopUp}
                                IsConfirmationPopupHide={this.ConfirmatioPopUpHide}
                                TeamListData={userTeamListSend}
                                TotalTeam={TotalTeam}
                                FixturedContest={FixtureData}
                                ConfirmationClickEvent={this.ConfirmEvent}
                                CreateTeamClickEvent={this.createTeamAndJoin}
                                lobbyDataToPopup={LobyyData}
                                fromContestListingScreen={true}
                                createdLineUp={this.state.lineup_master_id}
                                selectedLineUps={this.state.lineup_master_idArray}
                                showDownloadApp={this.showDownloadApp}
                                isSecIn={isSecondInning}
                                isBenchEnable={this.state.isBenchEnable}
                            />
                        }

                        {
                            showSharContestModal &&
                            <ShareContestModal
                                IsShareContestModalShow={this.shareContestModalShow}
                                IsShareContestModalHide={this.shareContestModalHide}
                                FixturedContestItem={FixtureData} />
                        }

                        {
                            showThankYouModal &&
                            <Thankyou ThankyouModalShow={this.ThankYouModalShow}
                                ThankYouModalHide={this.ThankYouModalHide}
                                goToLobbyClickEvent={this.goToLobby}
                                seeMyContestEvent={this.seeMyContest} />
                        }
                        {
                            showOppData &&
                            <H2HOpponentDetailModal
                                 MShow={this.opponetModalShow}
                                 MHide={this.opponetModalHide}
                                 opponentData={this.state.oppData}
                            />
                        }
                        { showH2hModal &&
                            <WhatIsH2HChallengeModal
                                {...this.props} ModalData={{
                                    mShow: this.H2hModalShow,
                                    mHide: this.H2hModalHide
                                }}
                            />
                        }

                        {
                            showCollectionInfo &&
                            <CollectionInfoModal
                                IsCollectionInfoShow={showCollectionInfo}
                                IsCollectionInfoHide={this.CollectionInfoHide} />
                        }
                        {
                            showDAM &&
                            <DownloadAppBuyCoinModal
                                hideM={this.hideDownloadApp}
                            />
                        }
                        {showRulesModal &&
                            <RulesScoringModal MShow={showRulesModal} MHide={this.hideRulesModal} />
                        }
                        {showTeamModal &&
                            <ShowMyAllTeams show={showTeamModal} hide={this.hideTeam} data={this.state.allTeamData} />
                        }
                        {
                            Constants.SELECTED_GAMET == Constants.GameType.DFS && this.state.showCM && this.state.CLCoachMarkStatus == 0 &&
                            <ContestListingCoachMarkModal
                                {...this.props} cmData={{
                                    mHide: this.hidePropCM,
                                    mShow: this.showCM
                                }}
                            />
                        }
                        {
                            Constants.SELECTED_GAMET == Constants.GameType.MultiGame && this.state.showMG && this.state.MGCoachMarkStatus == 0 &&
                            <MGContestListingCoachMarkModal
                                {...this.props} cmData={{
                                    mHide: this.hideMG,
                                    mShow: this.showMG
                                }}
                            />
                        }

                        {
                            showUJC &&
                            <UnableJoinContest
                                showM={showUJC}
                                hideM={this.hideUJC}
                            />
                        }
                        {
                            allowRevFantasy && showRFNPP &&
                            <RFNotPlayingPlayerConfirm
                                isShow={showRFNPP}
                                isHide={this.hideRFNotPlayingModal}
                            />
                        }
                        {
                            allowRevFantasy && showAlert &&
                            <MyAlert
                                isMyAlertShow={showAlert}
                                hidemodal={() => this.hideAlert()}
                                isFrom={'contest-listing'}
                                message={(AppLabels.YOU_CAN_CREATE_ONLY_10TEAMS || '').replace('10', Utilities.getMasterData().a_teams)}
                            />
                        }
                        {
                            showSecInnigM &&
                            <SecondIngHTPModal
                                {...this.props}
                                mShow={showSecInnigM}
                                mHide={() => this.setState({ showSecInnigM: false })}
                            />
                        }
                        {
                            showRookieM &&
                            <WhatIsRookieModal
                                {...this.props}
                                mShow={showRookieM}
                                mHide={() => this.setState({ showRookieM: false })}
                            />
                        }
                    </div>
                )}
            </MyContext.Consumer>
        )
    }
}