import React, { lazy, Suspense, createRef } from 'react';
import { Row, Col, Button, ProgressBar, OverlayTrigger, Tooltip, Alert } from 'react-bootstrap';
import { Helmet } from "react-helmet";
import { Utilities, _Map, _isUndefined, _filter, _cloneDeep, parseURLDate, checkBanState, convertToTimestamp, isDateTimePast, _isEmpty, isResponsiveModule, getPrizeAmountLabel, formatEntryFee, updatePrizeDistribution } from 'Utilities/Utilities';
import { setValue, AppSelectedSport, preTeamsList, DARK_THEME_ENABLE } from 'helper/Constants';
import { SportsIDs } from "JsonFiles";
import { getH2HContestList, getFixtureDetail, getH2HBannerList, getH2HJoinedContestList, getUserAadharDetail, getMyContest } from "WSHelper/WSCallings";
import InfiniteScroll from 'react-infinite-scroll-component';
import Skeleton, { SkeletonTheme } from 'react-loading-skeleton';
import ls from 'local-storage';
import Images from 'components/images';
import WSManager from "WSHelper/WSManager";
import * as WSC from "WSHelper/WSConstants";
import { AL, AppLabels } from "helper/AppLabels";
import MetaData from "helper/MetaData";
import CustomHeader from 'components/CustomHeader';
import CollectionSlider from "views/CollectionSlider";
import { ContestDetailModal, UnableJoinContest, ShareContestModal, CollectionInfoModal, RulesScoringModal, ShowMyAllTeams, WhatIsRookieModal, RookieContestHTP } from 'Modals';
import { MomentDateComponent, NoDataView } from 'Component/CustomComponent';
import { MyContestList, MyTeams } from "DFS";
import { ContestListingCoachMarkModal, MGContestListingCoachMarkModal } from 'Component/CoachMarks';
import { createBrowserHistory } from 'history';
import * as Constants from "helper/Constants";
import { DownloadAppBuyCoinModal } from "Modals";
import FilterNew from "components/filterNew";
import GuruTabDetail from 'DFS/Component/Guru/GuruTabDetail';
import { H2HBannerSlider, H2HJoinedContestSlider, H2HOpponentDetailModal, WhatIsH2HChallengeModal } from 'DFS/Component/H2HChallenge';
import { H2hCard } from "DFS/Component/H2H";
import TournamentLeaderboardModal from 'Modals/TournamentLeaderboardModal';
import SecondIngFanRules from 'Modals/SecondIngFanRules';
import DFSContestlistFilter from 'DFS/DFSContestlistFilter';
import NDFSTourCard from 'DFS/Component/NewDFSTournament/NDFSTourCard';
import { Trans } from 'react-i18next';
import { LobbyAdSlider, Timer } from 'Local/Components';
import QrBox from 'components/QrBox';
import SponsorBanner from 'views/SponsorBanner';
import LazyImage from 'LazyImage';
import eventEmitter from 'helper/eventEmitter';
import Utils from 'Local/Helper/Utils';
import _ from 'lodash';
import Slider from "react-slick";
import MultiFixtureCard from 'DFS/Component/DFSWithMultigame/FixtureDetail/MultiFixtureCard';
import { getFixtureContest, getMyContestAPI, getUserTeam } from 'DFS/Actions';
import PullToRefresh from 'react-simple-pull-to-refresh';
import DeadlinePassedModal from 'DFS/DMLobby/DeadlinePassedModal';
import { SetFantasyList } from 'JsonFiles/Sports';
import CountdownTimer from '../../views/CountDownTimer';
import { white } from 'colors';
import { GuaranteedPlusModal } from '../GuaranteedPlusPrizeModal';
const ReactSlickSlider = lazy(() => import('Component/CustomComponent/ReactSlickSlider'));
const history = createBrowserHistory();
const location = history.location;
const queryString = require('query-string');
const parsed = queryString.parse(location.search);
var globalThis = null;
var onlyRookieC = true;
const Sports = SetFantasyList.getFantasyList()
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
class ContestListing extends React.Component {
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
            userTeamListSend: [],
            showSharContestModal: false,
            activeTab: "",
            showLoadMore: true,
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
            redirectionPath: !_isUndefined(props.location.state) ? props.location.state.redirectionPath : '',
            myTeamCount: 0,
            showRulesModal: false,
            allTeamData: [],
            userData: {},
            showTeamModal: false,
            totalContestCount: 0,
            windowWidth: window.innerWidth > 550 ? 540 : window.innerWidth,
            showCM: (isResponsiveModule() || !WSManager.loggedIn()) ? false : true,
            CLCoachMarkStatus: ls.get('cl-coachmark') ? ls.get('cl-coachmark') : 0,
            showMG: (isResponsiveModule() || !WSManager.loggedIn()) ? false : true,
            MGCoachMarkStatus: ls.get('MGCLC') ? ls.get('MGCLC') : 0,
            showModalNo: ((Constants.SELECTED_GAMET == Constants.GameType.DFS && ls.get('cl-coachmark') != 1) || (Constants.SELECTED_GAMET == Constants.GameType.MultiGame && ls.get('MGCLC') != 1)) ? 1 : 2,
            showUJC: false,
            showDAM: false,
            HeaderOption: {
                back: true,
                isPrimary: DARK_THEME_ENABLE ? false : true,
                fixture: true,
                filter: false,
                title: '',
                hideShadow: false,
                goBackLobby: true,
                isMultiDFS: Constants.SELECTED_GAMET == Constants.GameType.MultiGame ? true : false
            },
            isSecondInning: !_isUndefined(props.location.state) ? (props.location.state.is_2nd_inning || parsed.sit) : (parsed.sit || false),
            isBenchEnable: Utilities.getMasterData().bench_player == '1',
            ContestTabList: [
                {
                    label: AppLabels.CONTEST_TEXT,
                    value: 0
                },
                {
                    label: AppLabels.MY_CONTEST,
                    value: 1
                },
                {
                    label: AppLabels.Teams,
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
            myContestListData: { contest: [] },
            showRookieHTP: false,
            sort_field: '',
            sort_order: 'DESC',
            filterApply: false,
            preSortContestList: [],
            filterAppliedCount: 0,
            sortAppliedCount: 0,
            bn_state: localStorage.getItem('banned_on') || 0,
            playFreeContest: localStorage.getItem('playFreeContest'),
            geoPlayFree: localStorage.getItem('geoPlayFree'),
            isMegaExsist: false,
            isCWRookie: false,
            isSecInng: false,
            TournamentList: [],
            showTourLeadModal: false,
            TourFilterList: [],
            c_name: '',
            e_fees: '',
            boxForm: false,
            contdet: {},
            tooltiOverLay: false,
            DFSTourEnable: Utilities.getMasterData().a_dfst == 1 ? true : false,
            pinTournament: {},
            SecondInningFixtures: [],
            h2hPosting: false,
            merchandiseData: [],
            callbackPosting: false,
            filteredTournamentContests: [],
            isVisible: false,
            selectedGroupId: null,
            showTooltip: true,
            is_trnt: !_isUndefined(props.location.state) ? (props.location.state.LobyyData.tournament && props.location.state.LobyyData.tournament.length > 0 ? 1 : 0) : 0,
            showMatchPassedModal: false,
            showBottomBar: true,
            lastScrollTop: 0,
            weekId: 0,
            showGPlusModal: false,
            GPlusData: '',
            tagGplusName : "",
            desktopFilter : false
        }
        this.groupRefs = {};
        this.containerRef = createRef();
        this.h2hRef = React.createRef();
    }
    h2hCallangeData = () => {
        if (this.state.showH2H) {
            let matchParam = this.props.match.params;
            this.apiCallH2HBanner()
            if (WSManager.loggedIn()) {
                this.apiCallH2HJoinedContestList(matchParam)
            }
        }
    }
    apiCallH2HContest = (CollectionData) => {
        this.setState({ boxForm: true, h2hPosting: true })
        let param = {
            "sports_id": Sports[CollectionData.sportsId],
            "collection_master_id": CollectionData.collection_master_id,
        }
        getH2HContestList(param).then((responseJson) => {
            if (responseJson.response_code == WSC.successCode) {
                this.setState({
                    H2Hchallange: responseJson.data ? responseJson.data : [],
                    c_name: responseJson.data[0] ? responseJson.data[0].contest_title : '',
                    e_fees: responseJson.data[0] ? responseJson.data[0].entry_fee : '',
                    contdet: responseJson.data[0] || {},
                    h2hPosting: false
                }, () => {
                    this.setState({
                        boxForm: false
                    })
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
                })
            } else {
                this.setState({
                    h2hPosting: false
                });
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
            profileData: ''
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
    scrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };
    contestListEvent = (data) => {
        if (!this.state.callbackPosting) {
            Constants.setValue.setSelectedGameType(Constants.GameType.DFS);
            this.setState({ callbackPosting: true });
            const matchParam = globalThis.props.match.params
            globalThis.FixtureContestList(matchParam);
            ls.set('joinContestData', '');
            ls.set('fix-height', false);
            this.setState({
                activeContestTab: 0,
                FixturedConData: '',
                gotoMyT: '',
                joinTeams: [],
                isTeamSelection: false,
                lineup_master_id: '',
                lineup_master_idArray: []
            })
        }
    }
    backeventFromJoinEvent = () => {
        this.setState({
            lineup_master_id: '',
            lineup_master_idArray: []
        })
    }

    initMyTeamPage = async () => {
        try {
            const sportsId = Utilities.getSelectedSportsForUrl();
            const keyName = 'my-teams' + sportsId + this.state.LobyyData.collection_master_id;
            const teamList = preTeamsList[keyName];
            if (teamList && (teamList.length == this.state.myTeamCount)) {
                const response = await this.getUserLineUpListApi(this.state.LobyyData, teamList);
                return response;
            } else {
                const response = await this.getUserLineUpListApi(this.state.LobyyData);
                return response;
            }
        } catch (error) {
            throw error;
        }
    };

    async goToSelectTeam(userData) {
        if (this.props.location && this.props.location.state && this.props.location.state.myContestItem) {
            await this.initMyTeamPage();
            const filteredIds = Object.entries(userData && userData.lm_ids).find(([key]) => key == this.props.location.state.myContestItem.contest_id);
            const finalIds = filteredIds && filteredIds[1].split(',')
            this.setState({
                activeContestTab: 2,
                FixturedConData: this.props.location.state.myContestItem,
                gotoMyT: 'MyTeam',
                joinTeams: finalIds ? finalIds : []
            })
            ls.set('fix-height', true);
            window.dispatchEvent(new Event('storage'))
            ls.set('joinContestData', {
                activeContestTab: 2,
                FixturedConData: this.props.location.state.myContestItem,
                gotoMyT: 'MyTeam',
                joinTeams: finalIds ? finalIds : []
            })
        }
    }
    handleCloseTooltip = () => {
        this.setState({ showTooltip: false });
        setTimeout(() => {
            this.setState({ showTooltip: true });
        }, 500);
    };
    timerCompletionCall = (item) => {
        if (!this.state.isSecondInning) {
            this.setState({
                showMatchPassedModal: true
            })
        }
    }
    hideMatchPassedModal = () => {
        this.props.history.push({ pathname: '/lobby' })
    }
    startMatchTimer = (item) => {
        const matchTime = new Date(Utilities.getUtcToLocal(item.season_scheduled_date)).getTime();

        this.matchTimerInterval = setInterval(() => {
            const now = Date.now();
            const timeLeft = matchTime - now;
            if (timeLeft <= 0) {
                clearInterval(this.matchTimerInterval);
                this.timerCompletionCall(item);
            }
        }, 1000);
    }

    componentDidMount() {
        window.addEventListener("scroll", this.handleScroll, false);
        const { location } = this.props;
        if (location &&
            location.state &&
            location.state.callTimerCompletion &&
            location.state.LobyyData) {
            this.startMatchTimer(location.state.LobyyData);
        }
        document.addEventListener("scroll", this.handleCloseTooltip, { passive: true });
        ls.set('fieldopen', false)
        ls.set('Lineup_data', []);
        ls.set('activeContestTab', 0);
        window.dispatchEvent(new Event('storage'));
        eventEmitter.on('contestListEvent', this.contestListEvent);
        eventEmitter.on('backFromJoinEvent', (this.backeventFromJoinEvent));
        window.addEventListener("resize", this.resize.bind(this));
        onlyRookieC = true;
        WSManager.setH2hMessage(false);
        if ((this.state.LobyyData && this.state.LobyyData.is_h2h == 1) || (this.props.location.state != undefined && this.props.location.state.isFromTour === 'yes')) {
            this.apiCallH2HContest(this.props.match.params)
        }
        Utilities.handleAppBackManage('contest-listing')
        const history1 = createBrowserHistory();
        const location1 = history1.location;
        const searchQ = queryString.parse(location1.search);
        if (searchQ.sit) {
            this.setState({
                isSecondInning: true,
                isSecInng: true
            })
        } else if (this.state.LobyyData) {
            this.setState({
                isSecondInning: this.state.LobyyData.second_innings_enable,
                isSecInng: this.state.LobyyData.second_innings_enable,
            })
        }
        let url = window.location.href;
        let toRosterTab = ls.get('toRosterTab') && ls.get('toRosterTab') ? true : false;
        let activetab = ls.get('guruTab') && ls.get('guruTab') == 3 ? true : false;
        let showMyTeamTab = ls.get('showMyTeam') && ls.get('showMyTeam') == 1 ? true : false;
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
                        filter: false,
                        title: '',
                        hideShadow: false,
                        isPrimary: DARK_THEME_ENABLE ? false : true,
                        goBackLobby: !_isUndefined(this.props.location.state) ? this.props.location.state.isFromPM : false
                    }
                })
            })
            if (!ls.set('is_2nd_inning')) {
                window.history.replaceState("", "", url + "#" + toRosterTab ? 3 : activetab ? 2 : this.state.activeContestTab);
            }
            ls.set('toRosterTab', false)
        }
        else if (showMyTeamTab) {
            this.setState({
                activeContestTab: 2
            }, () => {
                this.setState({
                    HeaderOption: {
                        back: true,
                        fixture: true,
                        filter: false,
                        title: '',
                        hideShadow: false,
                        isPrimary: DARK_THEME_ENABLE ? false : true,
                        goBackLobby: !_isUndefined(this.props.location.state) ? this.props.location.state.isFromPM : false
                    }
                })
            })
            window.history.replaceState("", "", url + "#" + 2);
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
        if (this.props && this.props.location && this.props.location.state && this.props.location.state.LobyyData) {
            this.setState({
                FixturedDetail: this.props.location.state.LobyyData
            }, () => {
                this.FixtureContestList(matchParam);
            })
        }
        else {
            this.FixtureDetail(matchParam);
            // Need to remove
        }
        if (this.props && this.props.location && this.props.location.state && this.props.location.state.isFromSwitchTeam) {
            this.setState({ activeContestTab: 1 })
        }

        if (WSManager.loggedIn()) {
            WSManager.googleTrackDaily(WSC.GA_PROFILE_ID, 'loggedInusers');
            if (this.state.showModalNo != 1 && Constants.BanStateEnabled && !WSManager.getProfile().master_state_id && Utilities.getMasterData().a_aadhar != "1") {
                CustomHeader.showBanStateModal({ isFrom: 'CL' });
            }
        }

        this.headerRef.GetHeaderProps("lobbyheader", '', '', this.state.LobyyData ? this.state.LobyyData : this.props.location.state.LobyyData);
        WSManager.googleTrack(WSC.GA_PROFILE_ID, 'contestlist');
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
        localStorage.removeItem('referral_url')
        if (this.props && this.props.history && this.props.history.location && this.props.history.location.state && this.props.history.location.state.isDFSTour == true) {
            this.FixtureDetail(matchParam);
        }
        let isFromContestList = ls.get('showMyTeam') == 12;
        if (isFromContestList) {
            this.setState({ activeContestTab: 1 })
        }
        const joinContestData = ls.get('joinContestData')
        const TotalTeamCount = Number(ls.get('TotalTeamCount'));
        if (joinContestData) {
            if (joinContestData.FixturedConData && joinContestData.gotoMyT && joinContestData.isTeamSelection) {
                this.setState({
                    activeContestTab: 2,
                    FixturedConData: joinContestData.FixturedConData,
                    gotoMyT: 'MyTeam',
                    createdContestItem: joinContestData.createdContestItem,
                    joinTeams: joinContestData.joinTeams ? joinContestData.joinTeams : [],
                    isTeamSelection: true
                }, () => {
                    if (TotalTeamCount == 0) {
                        this.goToLineup(joinContestData.FixturedConData)
                    }
                })
            }
        }
    }

    handleScroll = () => {
        const currentScrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const { lastScrollTop } = this.state;
        if (currentScrollTop > lastScrollTop) {
            this.setState({ showBottomBar: false });
        } else {
            this.setState({ showBottomBar: true });
        }

        this.setState({ lastScrollTop: currentScrollTop });
    };
    componentWillUnmount() {
        window.removeEventListener("scroll", this.handleScroll, false);
        document.removeEventListener("scroll", this.handleCloseTooltip);
        Constants.setValue.setSelectedGameType(Constants.GameType.DFS);
        this.scrollToTop()
        this.setState({
            isSecInng: false
        })
        ls.set('RFContestID', '')
        window.removeEventListener("resize", this.resize.bind(this));
        eventEmitter.off('contestListEvent', this.contestListEvent);

        this.setState = () => {
            return;
        };
    }
    UNSAFE_componentWillMount() {
        ls.remove('entercontest_cards')
        ls.remove('team_creation_cards')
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
                    filter: false,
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
    checkOldUrlPattern = () => {
        let sportsId = this.props.match.params.sportsId;
        if (!(sportsId in Sports)) {
            if (sportsId in Sports.url) {
                let sportsId = this.props.match.params.sportsId;
                let collection_master_id = this.props.match.params.collection_master_id;
                let myKey = this.props.match.params.myKey;
                if (this.props.isSecondInning) {
                    this.props.history.replace("/" + Sports.url[sportsId] + "/contest-listing/" + collection_master_id + "/" + myKey + "?sgmty=" + btoa(Constants.SELECTED_GAMET) + + '&sit=' + btoa(true));
                }
                else {
                    this.props.history.replace("/" + Sports.url[sportsId] + "/contest-listing/" + collection_master_id + "/" + myKey + "?sgmty=" + btoa(Constants.SELECTED_GAMET));
                }
                return;
            }
        }
    }
    async handleRefresh(resolve, reject) {
        WSManager.setH2hMessage(false);
        if (!globalThis.state.isListLoading) {
            globalThis.setState({
                showLoadMore: true
            })
            globalThis.FixtureContestList(globalThis.props.match.params);
        }
    }


    openRulesModal = (e) => {
        e.preventDefault()
        this.setState({
            showRulesModal: true,
        });
    }
    hideRulesModal = () => {
        this.setState({
            showRulesModal: false,
        });
    }
    CollectionInfoShow = (event) => {
        event.stopPropagation();
        this.setState({
            showCollectionInfo: true
        });
    }
    CollectionInfoHide = () => {
        this.setState({
            showCollectionInfo: false,
        });
    }
    shareContestModalShow = (data) => {
        this.setState({
            showSharContestModal: true,
        });
    }
    shareContestModalHide = () => {
        this.setState({
            showSharContestModal: false,
        });
    }
    shareContest(shareContestEvent, FixturedContestItem) {
        if (WSManager.loggedIn()) {
            shareContestEvent.stopPropagation();
            globalThis.setState({ showSharContestModal: true, FixtureData: FixturedContestItem })
        } else {
            globalThis.goToSignup()
        }
    }
    goToSignup = () => {
        this.props.history.push("/signup")
    }
    gameJoinFun = async (event, FixturedContestItem, teamListData) => {
        sessionStorage.setItem('lastSelectedContestId', FixturedContestItem.contest_id);
        const { userData } = this.state;
        await this.initMyTeamPage();

        if ((this.state.myTeamCount && this.state.myTeamCount != undefined && this.state.myTeamCount > 1) && !this.isAllTeamJoined(FixturedContestItem)) {
            const filteredIds = Object.entries(userData && userData.lm_ids).find(([key]) => key == FixturedContestItem.contest_id);
            const finalIds = filteredIds && filteredIds[1].split(',')
            this.setState({
                activeContestTab: 2,
                FixturedConData: FixturedContestItem,
                gotoMyT: 'MyTeam',
                joinTeams: finalIds ? finalIds : [],
                isTeamSelection: true
            })
            ls.set('fix-height', true);
            ls.set('joinContestData', {
                activeContestTab: 2,
                FixturedConData: FixturedContestItem,
                gotoMyT: 'MyTeam',
                joinTeams: finalIds ? finalIds : [],
                isTeamSelection: true
            });

        } else {
            this.joinGame(event, FixturedContestItem, teamListData)
        }
    }
    check(event, FixturedContestItem, bn_state) {
        event.stopPropagation();

        if (bn_state == 1 || bn_state == 2) {
            if (Utilities.getMasterData().a_aadhar == "1" && FixturedContestItem.entry_fee > 0) {
                globalThis.updateAdharStatus(event, FixturedContestItem)
            }
            else {
                globalThis.gameJoinFun(event, FixturedContestItem);
            }
        }
        else if (bn_state == 0) {
            if (Utilities.getMasterData().a_aadhar == "1" && FixturedContestItem.entry_fee > 0) {
                globalThis.updateAdharStatus(event, FixturedContestItem)
            }
            else {
                globalThis.gameJoinFun(event, FixturedContestItem);
            }
        }
        else {
            globalThis.goToSignup()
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
                this.gameJoinFun(event, FixturedContestItem)
            });
        }
    }
    isAllTeamJoined(FixturedContestItem) {
        const { userData } = this.state;
        const filteredIds = Object.entries(userData && userData.lm_ids).find(([key]) => key == FixturedContestItem.contest_id);
        if (!filteredIds)
            return false;
        const finalIds = filteredIds && filteredIds[1].split(',')
        if (!finalIds || !this.state.TeamList)
            return false;
        return !(this.state.TeamList.length > finalIds.length)
    }
    joinGame(event, FixturedContestItem, teamListData) {
        if (event) {
            event.stopPropagation();
        }
        if (checkBanState(FixturedContestItem, CustomHeader)) {
            WSManager.clearLineup();
            if ((this.state.TeamList.length > 0 || (teamListData && teamListData != null && teamListData.length > 0)) && !this.isAllTeamJoined(FixturedContestItem)) {
                const lineup_master_id = this.state.TeamList.length == 1 ? this.state.TeamList[0].lineup_master_id : this.state.lineup_master_id;
                this.setState({
                    FixtureData: FixturedContestItem,
                    lineup_master_id
                }, () => {
                    this.ConfirmationModalInit()
                })
            }
            else {
                if (this.state.TotalTeam.length == parseInt(Utilities.getMasterData().a_teams)) {
                    this.openAlert()
                }
                else {
                    this.goToLineup(FixturedContestItem)
                }
            }
            WSManager.setFromConfirmPopupAddFunds(false);
        }
    }
    goToLineup = (FixturedContestItem, LBData = null) => {
        const { userData } = this.state
        const totalTeams = Number(userData.team) + Number(userData['2nd_team'])

        let mdata = this.state.LobyyData.match_list[0]
        delete mdata['is_tournament'];
        let urlData = { ...this.state.LobyyData, ...mdata };
        let dateformaturl = Utilities.getUtcToLocal(urlData.season_scheduled_date);
        dateformaturl = new Date(dateformaturl);
        let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
        let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
        dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();
        let lineupPath = '';
        const LobyyData = (LBData || urlData)
        if (urlData.home) {
            lineupPath = '/lineup/' + urlData.home + "-vs-" + urlData.away + "-" + dateformaturl
        }
        else {
            lineupPath = '/lineup/' + Utilities.replaceAll(urlData.collection_name, /[ \/,\s]/g, '_')
        }
        this.props.history.push({ pathname: lineupPath.toLowerCase(), state: { FixturedContest: FixturedContestItem, LobyyData: ({ ...LobyyData, totalTeams: totalTeams }), resetIndex: 1, isCollectionEnable: (Constants.SELECTED_GAMET == Constants.GameType.MultiGame && this.state.LobyyData.match_list && this.state.LobyyData.match_list.length > 1), current_sport: Constants.AppSelectedSport, isSecIn: this.state.isSecondInning, isFrom: 'MyTeams', aadharData: this.state.aadharData, isH2h: this.state.showH2H, isPlayingAnnounced: FixturedContestItem.playing_announce, isCNT: true } })

        Utilities.gtmEventFire('initiated_join_contest', {
            contest_name: FixturedContestItem.contest_title != '' ? FixturedContestItem.contest_title : getPrizeAmountLabel(FixturedContestItem),
            entry_fee: FixturedContestItem.entry_fee,
            contest_scheduled_date: Utilities.getFormatedDateTime(FixturedContestItem.scheduled_date, 'YYYY-MM-DD HH:mm:ss'),
            contest_published_date: Utilities.getFormatedDateTime(FixturedContestItem.published_date, 'YYYY-MM-DD HH:mm:ss'),
            contest_joining_date: Utilities.getFormatedDateTime(new Date(), 'YYYY-MM-DD HH:mm:ss'),
            currency_type: FixturedContestItem.currency_type,
        })
    }
    ShowProgressBar = (join, total) => {
        return join * 100 / total;
    }
    ContestDetailShow(data, activeTab, event, fixturedContestData) {
        // event.stopPropagation();
        document.body.classList.add('modal-open');
        // event.preventDefault();
        if (fixturedContestData) {
            globalThis.setState(fixturedContestData, () => {
                globalThis.setState({
                    showContestDetail: true,
                    FixtureData: data,
                    activeTab: activeTab,
                });
            })
        } else {
            globalThis.setState({
                showContestDetail: true,
                FixtureData: data,
                activeTab: activeTab,
            });
        }
    }
    ContestDetailShowFromMyContest(data, activeTab, event) {
        event.stopPropagation();
        document.body.classList.add('modal-open');
        event.preventDefault();
        let { TournamentList } = globalThis.state
        const fixturedContestData = { contest: data, lineup_master_idArray: globalThis.state.lineup_master_idArray, TournamentList, getPrizeAmount: globalThis.getPrizeAmount, getPrizeForRank: globalThis.getPrizeForRank, getPrizePer: globalThis.getPrizePer };
        globalThis.setState({ fixturedContestData }, () => {
            globalThis.setState({
                showContestDetail: true,
                FixtureData: data,
                activeTab: activeTab,
            });
        })
    }
    ContestDetailHide = (text, contest) => {
        if (text == "gPlus") {
            this.setState({
                showGPlusModal: true,
                GPlusData: contest,
                showContestDetail: false,
                activeTab : 1,
                tagGplusName : text
            })
        }else{
             globalThis.setState({
            showContestDetail: false,
        });
        }
        document.body.classList.add('modal-open');
    }
    onSubmitBtnClick = () => {
        if (!WSManager.loggedIn()) {
            setTimeout(() => {
                this.props.history.push({ pathname: '/signup' })
                Utilities.showToast(AppLabels.Please_Login_Signup_First, 3000);
            }, 10);
        } else {
            if (checkBanState(this.state.FixtureData, CustomHeader)) {
                this.gameJoinFun(null, this.state.FixtureData)
                this.ContestDetailHide();
            } else {
                this.ContestDetailHide();
            }
        }
    }
    hanleJsonParser = (data) => {
        try {
            return JSON.parse(data)
        }
        catch {
            return data
        }
    }
    FixtureContestList(data) {
        const { isSecInng, LobyyData, is_trnt } = this.state
        const { location } = this.props

        let param = {
            "sports_id": Sports[data.sportsId ? data.sportsId : AppSelectedSport],
            "collection_master_id": data.collection_master_id,
            "is_trnt": is_trnt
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
        if ((this.state.isSecondInning || isSecInng || location && location.state && location.state.LobyyData.second_innings_enable == true || location && location.state && location.state.LobyyData.is_2nd_inning == 1) && Constants.SELECTED_GAMET != Constants.GameType.MultiGame) {
            param['is_2nd_inning'] = 1
        }
        let url = window.location.href;
        let tabIdx = 0;
        // if (url.includes('#')) {
        //     tabIdx = url.split('#')[1]
        // }
        getFixtureContest(param, tabIdx).then((responseJson) => {
            if (responseJson && responseJson.response_code == WSC.successCode) {
                let apiData = responseJson.data;
                let GroupList = apiData.group;
                this.setState({
                    TournamentList: apiData.tournament,
                    callbackPosting: false,
                    weekId: apiData.user_data.collection_week
                });
                const tournamentContestIds = apiData.tournament.map(t => t.contest_id);
                const newStateArray = apiData.contest.map((contest) => {
                    let maximum_plus_prize = [];
                    let guaranteed_plus_prize = [];

                    if (contest.guaranteed_prize == '4') {
                        const plus_config = JSON.parse(contest.plus_config || '{}');
                        const g_winner_limit = Number(plus_config.g_winner_limit) || 0;
                        const max_size = Number(plus_config.max_size) || 0;
                        maximum_plus_prize = updatePrizeDistribution(
                            contest.prize_distibution_detail,
                            contest.plus_config,
                            max_size,
                            contest.entry_fee
                        );
                        if (Number(contest.total_user_joined) <= g_winner_limit) {
                            guaranteed_plus_prize = this.hanleJsonParser(contest.prize_distibution_detail);
                        } else {
                            guaranteed_plus_prize = updatePrizeDistribution(
                                contest.prize_distibution_detail,
                                contest.plus_config,
                                contest.total_user_joined,
                                contest.entry_fee
                            );
                        }
                    }

                    return {
                        ...contest,
                        win_per: this.getPrizePerNew(contest),
                        maximum_plus_prize,
                        guaranteed_plus_prize
                    };
                });

                // const newStateArray = apiData.contest.map((item => {
                //     return (
                //         { ...item, win_per: this.getPrizePerNew(item) }
                //     )
                // }))
                let ContestList = newStateArray.filter(
                    obj => obj.is_pin_contest != 1 &&
                        (!Object.keys(apiData.user_data.contest).includes(obj.contest_id) ||
                            obj.multiple_lineup != apiData.user_data.contest[obj.contest_id])
                );
                let PinContestList = newStateArray.filter(
                    obj => obj.is_pin_contest == 1 &&
                        (!Object.keys(apiData.user_data.contest).includes(obj.contest_id) ||
                            obj.multiple_lineup != apiData.user_data.contest[obj.contest_id])
                );
                let PinTournamentList = PinContestList.filter(item =>
                    tournamentContestIds.includes(item.contest_id)
                );
                let NonTournamentPinList = PinContestList.filter(item =>
                    !tournamentContestIds.includes(item.contest_id)
                );
                let concatvaluePin = PinTournamentList.concat(NonTournamentPinList);
                const sortedContests = concatvaluePin.sort((a, b) => {
                    return new Date(b.modified_date) - new Date(a.modified_date);
                });
                let finalList = [];
                let filteredTournamentContests = [];
                _Map(GroupList, (group, indx) => {
                    let tmp = ContestList.filter(item => item.group_id == group.group_id);
                    if (tmp.length > 0) {
                        let CList = [];
                        _Map(tmp, (titem, idx) => {
                            titem['prize_pool_amount'] = this.getWinPrizeAmount(titem);
                            if (tournamentContestIds.includes(titem.contest_id)) {
                                filteredTournamentContests.push(titem);
                            } else {
                                CList.push(titem);
                            }
                        });
                        group['contest_list'] = CList;
                        if (CList.length > 0) {
                            finalList.push(group);
                        }
                    }
                });
                let allContestData = {
                    'total_contest': apiData.total,
                    'contest': finalList
                };
                let updatedContestList = [...allContestData.contest];

                if (apiData.group_order && Object.keys(apiData.group_order).length > 0) {
                    updatedContestList.sort((a, b) => {
                        const aOrder = parseInt(apiData.group_order[a.group_id]) || 9999;
                        const bOrder = parseInt(apiData.group_order[b.group_id]) || 9999;
                        return aOrder - bOrder;
                    });
                } else {
                    updatedContestList.sort((a, b) => a.sort_order - b.sort_order);
                }
                this.goToSelectTeam(responseJson.data.user_data);


                const _updatedContestList = _Map(updatedContestList, (g, i) => {
                    const _c = _Map(g.contest_list, (c, j) => {
                        return (i == 0 && j == 0 ? ({ ...c, is_first: true }) : c)
                    })
                    return { ...g, contest_list: _c }
                })

                this.setState({
                    sortContestList: ContestList,
                    preSortContestList: ContestList,
                    ContestList: ContestList,
                    PinContestList: PinContestList,
                    totalContestCount: (apiData && apiData.contest) ? apiData.contest.length : 0,
                    userData: responseJson.data.user_data,
                    FixturedContest: _updatedContestList,
                    SortContestTotal: apiData.total,
                    FixturedContestTotal: apiData.total,
                    FixturedPinContest: sortedContests,
                    // FixturedPinContest: [...PinTournamentList, ...NonTournamentPinList],
                    allContestData: allContestData,
                    filteredTournamentContests: filteredTournamentContests,
                    myContestCount: apiData && apiData.user_data && apiData.user_data.contest ? Object.keys(apiData.user_data.contest).length : 0,
                    myTeamCount: apiData && apiData.user_data.team ? (this.state.isSecondInning || isSecInng ? apiData.user_data['2nd_team'] : apiData.user_data.team) : 0,
                    user_rookie_dtl: ls.get('userBalance') && ls.get('userBalance').rookie ? ls.get('userBalance').rookie : '',
                    merchandiseData: apiData.merchandise_list,
                }, () => {
                    this.scrollToTop();
                    let rookie_setting = Utilities.getMasterData().rookie_setting || '';
                    let isMegaContestExsist = this.state.FixturedContest.filter(obj => obj.group_id == 1);
                    let isRookieContestExsist = this.state.FixturedContest.filter(obj => obj.group_id == rookie_setting.group_id);
                    if (isRookieContestExsist) {
                        let isUSerRookie = this.showRookieContest(this.state.user_rookie_dtl, rookie_setting) ? true : false;
                        this.setState({
                            isCWRookie: isUSerRookie
                        });
                    }
                    ls.set('TotalTeamCount',this.state.myTeamCount)
                    if (this.state.activeContestTab == 2 && this.state.myTeamCount && this.state.myTeamCount > 0) {
                        if (WSManager.loggedIn()) {
                            this.getMyContest(data.collection_master_id);
                            this.getUserLineUpListApi(data);
                        }
                    }
                    let selectedContestId = sessionStorage.getItem('lastSelectedContestId');
                    if (selectedContestId && selectedContestId != '' && selectedContestId != 'undefined') {
                        this.scrollToContest(selectedContestId);
                    }
                    let showDFSMulti = this.state.isDFSMulti && this.state.LobyyData && this.state.LobyyData.season_game_count > 1 ? true : false;
                    this.addGuruTab(showDFSMulti ? false : true);
                    if (this.state.activeContestTab == 1 && this.state.myContestCount > 0 && this.state.myContestCount != this.state.myContestListData.length) {
                        this.getMyContest(data.collection_master_id);
                    }
                    this.setState({
                        isListLoading: false,
                        isMegaExsist: isMegaContestExsist.length != 0 ? true : false
                    });
                    // if (this.state.isFilterApplied) {
                    //     this.filterContestList({
                    //         entry_fee_from: this.state.entry_fee_from,
                    //         entry_fee_to: this.state.entry_fee_to,
                    //         participants_from: this.state.participants_from,
                    //         participants_to: this.state.participants_to,
                    //         prizepool_from: this.state.prizepool_from,
                    //         prizepool_to: this.state.prizepool_to,
                    //         isApplied: true
                    //     });
                    // } else if (this.state.sortAppliedCount != 0) {
                    //     this.sortList(this.state.sort_field, this.state.sort_order, 0);
                    // }
                });
            }
        });
    }
    scrollToContest = (contest_id) => {
        const el = document.getElementById(contest_id);
        if (el) {
            const topPos = el.offsetTop - 20;
            window.scrollTo({
                top: topPos,
                behavior: 'smooth',
            });
            setTimeout(() => {
                sessionStorage.removeItem('lastSelectedContestId');
            }, 1000);
        }
    };
    FixtureDetail = async (CollectionData) => {
        const { isSecInng } = this.state
        if (!this.state.LobyyData.home || !this.state.FixturedDetail) {
            let param = {
                "sports_id": Sports[CollectionData.sportsId],
                "collection_master_id": CollectionData.collection_master_id,
            }
            let apiStatus = getFixtureDetail;
            if ((this.state.isSecondInning || isSecInng || location && location.state && location.state.LobyyData.second_innings_enable == true || location && location.state && location.state.LobyyData.is_2nd_inning == 1) && Constants.SELECTED_GAMET != Constants.GameType.MultiGame) {
                param['is_2nd_inning'] = 1
            }
            var apiResponseData = await apiStatus(param);
            if (apiResponseData) {

                const { tournament } = apiResponseData;
                this.setState({
                    is_trnt: _isEmpty(tournament) ? '0' : '1'
                }, () => {
                    this.FixtureContestList(CollectionData);
                })

                let second_innings_enable = isDateTimePast(apiResponseData.season_scheduled_date) && !isDateTimePast(apiResponseData['2nd_inning_date'])

                let match_list = apiResponseData.match.map((item) => {
                    item.game_starts_in = convertToTimestamp(apiResponseData.season_scheduled_date)
                    item.is_tournament = _isEmpty(tournament) ? 0 : ((tournament.length == 1 && !second_innings_enable) ? 1 : 0);
                    let __tournament = _filter(tournament, o => o.season_id == item.season_id)
                    item.tournament_count = _isEmpty(__tournament) ? 0 : __tournament[0].tournament_count
                    item.tournament_name = _isEmpty(__tournament) ? "" : __tournament[0].tournament_name
                    return item
                })
                const { match, ...api_response_data } = { ...apiResponseData, match_list, ...match_list[0], game_starts_in: convertToTimestamp(apiResponseData.season_scheduled_date) }
                // if (this.props && this.props.history && this.props.history.location && this.props.history.location.state && this.props.history.location.state.isDFSTour == true) {
                this.setState({
                    LobyyData: api_response_data,
                    isSecondInning: second_innings_enable
                }, () => {
                    this.setState({
                        isSecInng: second_innings_enable
                    }, () => {
                        this.FixtureContestList(CollectionData);
                    })
                })
                // }
                // else if (_isUndefined(this.props.location.state)) {
                //     this.setState({
                //         LobyyData: api_response_data
                //     })
                // }
                this.setState({
                    FixturedDetail: api_response_data,
                },
                )
                if (Constants.SELECTED_GAMET == Constants.GameType.MultiGame) {
                    this.setState({
                        HeaderOption: {
                            back: true,
                            fixture: true,
                            filter: false,
                            isPrimary: DARK_THEME_ENABLE ? false : true,
                            hideShadow: this.state.FixturedDetail && this.state.FixturedDetail.match_list && this.state.FixturedDetail.match_list.length > 1 ? true : false,
                            goBackLobby: !_isUndefined(this.props.location.state) ? this.props.location.state.isFromPM : false
                        }
                    })
                }
            }
        }
    }
    getUserLineUpListApi = async (CollectionData, teamData = null) => {
        const { isSecInng } = this.state
        const { location } = this.props;
        let param = {
            "sports_id": AppSelectedSport,
            "collection_master_id": CollectionData.collection_master_id,
        }
        let user_data = ls.get('profile');
        var user_unique_id = 0;
        if (user_data && user_data.user_unique_id) {
            user_unique_id = user_data.user_unique_id;
        }
        if ((this.state.isSecondInning || isSecInng || location && location.state && location.state.LobyyData.second_innings_enable == true || location && location.state && location.state.LobyyData.is_2nd_inning == 1) && Constants.SELECTED_GAMET != Constants.GameType.MultiGame) {
            param['is_2nd_inning'] = 1
        }
        var api_response_data = teamData ? teamData : (Constants.SELECTED_GAMET == Constants.GameType.DFS ? await getUserTeam(param) : await getUserTeam(param));
        if (api_response_data) {

            let tList = this.state.isSecondInning ? _filter(api_response_data, (obj, idx) => {
                return obj.is_2nd_inning == "1";
            }) : _filter(api_response_data, (obj, idx) => {
                return (obj.is_2nd_inning != "1")
            })
            this.setState({
                TotalTeam: api_response_data,
                TeamList: tList,
                userTeamListSend: tList,
            }, () => {
                let showDFSMulti = this.state.isDFSMulti && this.state.LobyyData && this.state.LobyyData.season_game_count > 1 ? true : false;
                this.addGuruTab(showDFSMulti ? false : true);
                if (this.state.userTeamListSend) {
                    let tempList = [];
                    this.state.userTeamListSend.map((data, key) => {
                        tempList.push({ value: data, label: data.team_name })
                        return '';
                    })
                    this.setState({ userTeamListSend: tempList });
                }
            })
        }
    }
    addGuruTab = (isAdd) => {
        const { LobyyData } = this.state
        if (LobyyData.is_dm == 1) return;
        let genrateTab = {};
        genrateTab["label"] = AppLabels.GENRATE;
        genrateTab["value"] = '3';
        (Constants.SELECTED_GAMET == Constants.GameType.DFS && this.state.myTeamCount < parseInt(Utilities.getMasterData().a_teams) &&
            Utilities.getMasterData().a_guru == '1' &&
            !this.state.isSecondInning && Constants.AppSelectedSport == SportsIDs.cricket)
            &&
            isAdd ?
            !this.checkIsGuruTab('3') &&
            this.state.ContestTabList.push(genrateTab)
            :
            this.removeGuruTab('3')
    }
    isGuru = () => {
        let isShow = false;
        let showDFSMulti = this.state.isDFSMulti && this.state.LobyyData && this.state.LobyyData.season_game_count > 1 ? true : false;
        (Constants.SELECTED_GAMET == Constants.GameType.DFS && this.state.myTeamCount < parseInt(Utilities.getMasterData().a_teams) &&
            Utilities.getMasterData().a_guru == '1' &&
            !this.state.isSecondInning && Constants.AppSelectedSport == SportsIDs.cricket &&
            !showDFSMulti)
            ?
            isShow = true
            :
            isShow = false
        return isShow && this.state.LobyyData.is_dm != 1;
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
                this.gameJoinFun(null, contestData.FixturedContestItem, contestData.TeamsSortedArray)

            }, 100);
        }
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
    H2hModalShow = (e) => {
        e.stopPropagation()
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
        window.location.replace("/lobby/dfs#" + Utilities.getSelectedSportsForUrl());
        // this.props.history.goBack();
    }
    hideFilter = () => {
        this.setState({ showContestListFitler: false })
    }
    showFilter = () => {
        this.setState({ showContestListFitler: true })
    }

    // filterConditions(filterObj, obj) {
    //     let eFee = parseInt(obj.entry_fee);
    //     let partic = parseInt(obj.total_user_joined);
    //     let winPP = parseFloat(obj.prize_pool_amount);
    //     let EFBelow = filterObj.entry_fee_from || 0
    //     let EFAbove = filterObj.entry_fee_to || 'Above'
    //     let PartBelow = filterObj.participants_from || 0
    //     let PartAbove = filterObj.participants_to || 'Above'
    //     let PPBelow = filterObj.prizepool_from || 0
    //     let PPAbove = filterObj.prizepool_to || 'Above'
    //     let isEFeeEligible = EFAbove == 'Above' ? eFee >= parseInt(EFBelow)
    //         : (
    //             (eFee >= parseInt(EFBelow) && eFee <= parseInt(EFAbove))
    //         )
    //     let isPartEligible = PartAbove == 'Above' ? partic >= parseInt(PartBelow || 0)
    //         : (
    //             (partic >= parseInt(PartBelow || 0) && partic <= parseInt(PartAbove))
    //         )
    //     let isWinPPEligible = PPAbove == 'Above' ? winPP >= parseInt(PPBelow || 0)
    //         : (
    //             (winPP >= parseFloat(PPBelow || 0) && winPP <= parseFloat(PPAbove))
    //         )
    //     return (isEFeeEligible && isPartEligible && isWinPPEligible)
    // }
    // filterContestList = (filterObj) => {
    //     const { allContestData } = this.state;
    //     if (filterObj.isReset) {
    //         let tmpSortArray = []
    //         _Map(allContestData.contest, (item) => {
    //             tmpSortArray = [...tmpSortArray, ...item.contest_list];
    //         })
    //         this.setState({
    //             showContestListFitler: false,
    //             sortContestList: tmpSortArray,
    //             preSortContestList: tmpSortArray,
    //             FixturedContest: allContestData.contest,
    //             SortContestTotal: allContestData.total_contest,
    //             FixturedContestTotal: allContestData.total_contest,
    //             isFilterApplied: false,
    //             filterApply: false,
    //             filterAppliedCount: 0
    //         }, () => {
    //             if (this.state.sort_field != '') {
    //                 this.sortList(this.state.sort_field, this.state.sort_order, 0)
    //             }
    //         });
    //     } else {
    //         let cloneAllData = _cloneDeep(allContestData);
    //         let tmpAllContest = [];
    //         _Map(cloneAllData.contest, (item) => {
    //             let filterArray = _filter(item.contest_list, (obj) => {
    //                 return this.filterConditions(filterObj, obj)
    //             })
    //             if (filterArray.length > 0) {
    //                 item['contest_list'] = filterArray;
    //                 item['total'] = filterArray.length;
    //                 tmpAllContest.push(item)
    //             }
    //         })
    //         cloneAllData['contest'] = tmpAllContest;
    //         let tmpArray = []
    //         _Map(cloneAllData.contest, (item, index) => {
    //             tmpArray = [...tmpArray, ...item.contest_list];
    //         })
    //         let filterPINArray = _filter(cloneAllData.pin_contest, (obj) => {
    //             return this.filterConditions(filterObj, obj)
    //         })
    //         let filterApplyCount = this.updateFilterCount(filterObj)
    //         this.setState({
    //             showContestListFitler: false,
    //             sortContestList: tmpArray,
    //             preSortContestList: tmpArray,
    //             FixturedContest: cloneAllData.contest,
    //             SortContestTotal: tmpArray.length + filterPINArray.length,
    //             FixturedContestTotal: tmpArray.length + filterPINArray.length,
    //             isFilterApplied: true,
    //             filterApply: true,
    //             filterAppliedCount: filterApplyCount
    //         }, () => {
    //             if (this.state.sort_field != '') {
    //                 this.sortList(this.state.sort_field, this.state.sort_order, filterApplyCount)
    //             }
    //         });
    //     }
    //     this.setState({
    //         entry_fee_from: filterObj.entry_fee_from,
    //         entry_fee_to: filterObj.entry_fee_to,
    //         participants_from: filterObj.participants_from,
    //         participants_to: filterObj.participants_to,
    //         prizepool_from: filterObj.prizepool_from,
    //         prizepool_to: filterObj.prizepool_to
    //     });
    // }

    filterConditionsFilter(filterObj, obj) {
        let eFee = parseInt(obj.entry_fee);
        let winPP = parseInt(obj.prize_pool_amount);
        let minSize = parseInt(obj.minimum_size || 0);
        let maxSize = (parseInt(obj.total_user_joined || 0) >= parseInt(obj.size || 0))
            ? parseInt(obj.max_size || obj.size || 0)
            : parseInt(obj.size || 0);
        let EFBelow = filterObj.entry_fee_from || 0;
        let EFAbove = filterObj.entry_fee_to || 'Above';
        let PartBelow = filterObj.participants_from || 0;
        let PartAbove = filterObj.participants_to || 'Above';
        let PPBelow = filterObj.prizepool_from || 0;
        let PPAbove = filterObj.prizepool_to || 'Above';
        let isEFeeEligible = EFAbove === 'Above'
            ? eFee >= parseInt(EFBelow)
            : (eFee >= parseInt(EFBelow) && eFee <= parseInt(EFAbove));
        let isPartEligible;
        if (PartAbove === 'Above') {
            isPartEligible = maxSize >= parseInt(PartBelow || 0);
        } else {
            isPartEligible = (
                maxSize >= parseInt(PartBelow || 0) &&
                maxSize <= parseInt(PartAbove)
            );
        }
        let isWinPPEligible;
        if (PPAbove === 'Above') {
            isWinPPEligible = winPP >= parseFloat(PPBelow || 0);
        } else {
            isWinPPEligible = (
                winPP >= parseFloat(PPBelow || 0) &&
                winPP <= parseFloat(PPAbove)
            );
        }

    return (isEFeeEligible && isPartEligible && isWinPPEligible);
}


    filterContestListFilter = (filterObj) => {
        const { allContestData, ContestList, sortContestList } = this.state
        if (filterObj.isReset) {
            let tmpSortArray = []
            _Map(allContestData.contest, (item) => {
                tmpSortArray = [...tmpSortArray, ...item.contest_list];
            })
            this.setState({
                showContestListFitler: false,
                sortContestList: tmpSortArray,
                preSortContestList: tmpSortArray,
                FixturedContest: allContestData.contest,
                SortContestTotal: allContestData.total_contest,
                FixturedContestTotal: allContestData.total_contest,
                isFilterApplied: false,
                filterApply: false,
                filterAppliedCount: 0,
                showGroupView: true,
                desktopFilter : true
            }, () => {
                if (this.state.sort_field != '') {
                    this.sortList(this.state.sort_field, this.state.sort_order, 0)
                }
            });
        } else if(filterObj.isApplied){
            let cloneAllData = _cloneDeep(allContestData);
            let tmpAllContest = [];
            tmpAllContest = _filter(sortContestList, (obj) => {
                return this.filterConditionsFilter(filterObj, obj)
            });
            let tmpArray = tmpAllContest
            let filterApplyCount = this.updateFilterCount(filterObj)
            this.setState({
                sortContestList : tmpArray,
                showGroupView: false,
                filterApply: true,
                sortAppliedCount: 1,
                showContestListFitler: false,
                filterAppliedCount: filterApplyCount,
                desktopFilter : false

            }, () => {
                if (this.state.sort_field != '') {
                    this.sortList(this.state.sort_field, this.state.sort_order, filterApplyCount)
                }
            });
        }else{
            this.setState({
                showContestListFitler: false
            })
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

    updateFilterCount = (filterObj) => {
        let count = 0
        if ((filterObj.entry_fee_from != '' || filterObj.entry_fee_from == 0) && filterObj.entry_fee_to != '') {
            count = count + 1
        }
        if ((filterObj.participants_from != '' || filterObj.participants_from == 0) && filterObj.participants_to != '') {
            count = count + 1
        }
        if ((filterObj.prizepool_from != '' || filterObj.prizepool_from == 0) && filterObj.prizepool_to != '') {
            count = count + 1
        }
        return count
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
        // ✅ [3] Initiate team creation using the bottom floating button.
        WSManager.clearLineup()
        this.goToLineup(this.state.LobyyData)
    }
    redirectToGuru() {
        ls.remove('guru_lineup_data')
        if (this.state.userTeamListSend.length > 0) {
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
            this.props.history.push({ pathname: "/pl/lineup", state: { FixturedContest: this.state.LobyyData, LobyyData: this.state.LobyyData, from: 'MyTeams', isFromMyTeams: true, isFrom: "MyTeams", resetIndex: 1 } })
        } else {
            let urlData = this.state.LobyyData;
            WSManager.clearLineup()
            let dateformaturl = Utilities.getUtcToLocal(urlData.season_scheduled_date);
            dateformaturl = new Date(dateformaturl);
            dateformaturl = dateformaturl.getDate() + '-' + (dateformaturl.getMonth() + 1) + '-' + dateformaturl.getFullYear();
            if (urlData.home) {
                this.props.history.push({ pathname: "/pl/lineup", state: { FixturedContest: this.state.LobyyData, LobyyData: this.state.LobyyData, from: 'MyTeams', isFromMyTeams: true, isFrom: "MyTeams", resetIndex: 1 } })
            }
            else {
                let collectionName = Utilities.replaceAll(urlData.collection_name, ' ', '_');
                this.props.history.push({ pathname: "/pl/lineup", state: { FixturedContest: this.state.LobyyData, LobyyData: this.state.LobyyData, from: 'MyTeams', isFromMyTeams: true, isFrom: "MyTeams", resetIndex: 1 } })
            }
        }
    }
    showDetail(Group, index) {
        Group.isReadMore = true;
        var arrFixture = this.state.FixturedContest;
        arrFixture[index] = Group;
        this.setState({ FixturedContest: arrFixture });
    }
    aadharConfirmation = () => {
        if (this.state.aadharData.aadhar_status == "0" && this.state.aadharData.aadhar_id != "0") {
            Utilities.showToast(AppLabels.VERIFICATION_PENDING_MSG, 3000);
            this.props.history.push({ pathname: '/aadhar-verification' })
        }
        else {
            Utilities.showToast(AppLabels.AADHAAR_NOT_UPDATED, 3000);
            this.props.history.push({ pathname: '/aadhar-verification' })
        }
    }
    hideDetail(Group, index) {
        Group.isReadMore = undefined;
        var arrFixture = this.state.FixturedContest;
        arrFixture[index] = Group;
        this.setState({ FixturedContest: arrFixture });
    }
    geoValidate = (event, contest, ContestDisabled) => {
        event.stopPropagation();
        let { bn_state, geoPlayFree } = this.state;
        if (WSManager.loggedIn()) {
            if (bn_state == 1 || bn_state == 2) {
                if (!(contest.entry_fee > 0)) {
                    if (ContestDisabled) {
                        return null;
                    }
                    else {
                        globalThis.check(event, contest, bn_state)
                    }
                }
                else {
                    Utilities.bannedStateToast(bn_state)
                }
            }
            if (bn_state == 0) {
                if (ContestDisabled) {
                    return null;
                }
                else {
                    globalThis.check(event, contest, bn_state)
                }
            }
        }
        else {
            setTimeout(() => {
                this.props.history.push({ pathname: '/signup' })
                Utilities.showToast(AppLabels.Please_Login_Signup_First, 3000);
            }, 10);
        }
    }
    geoContestDetailShow = (e, ContestDisabled, contest) => {
        var globalThis = this;
        if (ContestDisabled) {
            return null;
        }
        else {
            globalThis.ContestDetailShow(contest, 2, e)
        }
    }
    secondInningTooltip = () => {
        this.setState({ tooltiOverLay: !this.state.tooltiOverLay })
    }
    showMoreTour = (TourFilter, val) => {
        if (val == '2') {
            this.setState({
                showTourLeadModal: true,
                TourFilterList: TourFilter
            })
        }
        else {
            this.props.history.push({
                pathname: '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/dfs-tournament-detail/' + TourFilter[0].tournament_id,
                state: {
                    tourId: TourFilter[0].tournament_id,
                }
            })
        }
    }
    closeMoreTour = () => {
        this.setState({
            showTourLeadModal: false
        })
    }
    formatPrizePool(value) {
        if (typeof value !== 'number') {
            value = parseFloat(value);
        }
        
        const intVersion = Utilities.getMasterData().int_version;
        
        if (intVersion == '1') {
            // Use the same logic as getPrizeInWordFormat for int_version == 1
            if (value < 1e6) {
                return new Intl.NumberFormat('en-US').format(Math.round(value));
            }
            if (value < 1e9) {
                return `${new Intl.NumberFormat('en-US').format((value / 1e6).toFixed(2))} Million`;
            }
            return `${new Intl.NumberFormat('en-US').format((value / 1e9).toFixed(2))} Billion`;
        } else {
            // Keep the existing logic for other versions
        if (value >= 10000000) {
            const croreValue = value / 10000000;
            return croreValue % 1 === 0 ? `${croreValue.toFixed(0)} crore` : `${croreValue.toFixed(1)} crore`;
        } else if (value >= 100000) {
            const lakhValue = value / 100000;
            return lakhValue % 1 === 0 ? `${lakhValue.toFixed(0)} lakh` : `${lakhValue.toFixed(1)} lakh`;
        }
        return value % 1 === 0 ? `${value.toFixed(0)}` : `${value}`;
    }
    }
    getPrizePer = (contest) => {
        const prize_detail = this.handleJson(contest.prize_distibution_detail);
        let lastElement = prize_detail.slice(-1);
        let maxCount = lastElement && lastElement[0].max;
        const value = Number((maxCount * 100)) / Number(contest.size);
        let prizeAmount = this.getWinCalculation(prize_detail);
        const lastMaxValue = prize_detail.length > 0 ? prize_detail[prize_detail.length - 1].max : null;

        if (prizeAmount.real == 0 && prizeAmount.bonus == 0 && prizeAmount.point == 0 && prizeAmount.merchandise == '') {
            return null;
        }
        return (
            <>
                <span className="">
                    {this.state.showTooltip ?
                        <OverlayTrigger
                            placement="bottom"
                            overlay={
                                <Tooltip id="tooltip" className={`tooltip-featured  ${!this.state.showTooltip ? " phase5-tooltip-scroll" : " phase5-tooltip prizepv-tip"}`}>
                                
                                    {contest.guaranteed_prize == "4" ? <strong><Trans>Winners will increase when more teams join</Trans></strong> : <strong>{lastMaxValue} <Trans>teams win the contest</Trans></strong>}
                                </Tooltip>
                            }>
                            <span className='win-percntg' onClick={(e) => e.stopPropagation()}>
                                {value.toFixed(0) > 0 ? (
                                    <>
                                        <i className='icon-cup-f' />{' '}{value.toFixed(0)}%
                                    </>
                                ) : null}
                            </span>
                        </OverlayTrigger>
                        :
                        <span className='win-percntg' onClick={(e) => e.stopPropagation()}>
                            {value.toFixed(0) > 0 ? (
                                <>
                                    <i className='icon-cup-f' />{' '}{value.toFixed(0)}%
                                </>
                            ) : null}
                        </span>
                    }
                </span>
            </>
            // <span className='win-percntg'>
            //     {value.toFixed(0) > 0 ? (
            //         <>
            //             <i className='icon-cup-f' />{' '}{value.toFixed(0)}%
            //         </>
            //     ) : null}
            // </span>
        );
    };
    getPrizePerGplus = (contest) => {
            const prize_detail = contest.guaranteed_plus_prize;
    
            let lastElement = prize_detail && prize_detail.slice(-1);
            let maxCount = lastElement && lastElement[0].max;
    
            const joinedCount = Number(contest.total_user_joined);
            const value = (Number(maxCount) / joinedCount) * 100;
            let prizeAmount = this.getWinCalculation(prize_detail);
            const lastMaxValue = prize_detail.length > 0
                ? prize_detail[prize_detail.length - 1].max
                : null;
    
            if (
                prizeAmount.real == 0 &&
                prizeAmount.bonus == 0 &&
                prizeAmount.point == 0 &&
                prizeAmount.merchandise == ''
            ) {
                return null;
            }
    
            return (
                <div className='tool-wrp'>
                    <OverlayTrigger
                        placement='bottom'
                        overlay={
                            <Tooltip id="tooltip" className="tooltip-featured phase5-tooltip percentage-tip">
                                <strong>{lastMaxValue} <Trans>teams win the contest</Trans></strong>
                            </Tooltip>
                        }
                    >
                        <span className='cb-cash-txt win-percntg' onClick={(e) => e.stopPropagation()}>
                            {value.toFixed(0) > 0 ? (
                                <>
                                    <i className='icon-cup-f' />{' '}{value.toFixed(0)}%
                                </>
                            ) : null}
                        </span>
                    </OverlayTrigger>
                </div>
            );
        };
    getPrizePerNew = (contest) => {
        const prize_detail = this.handleJson(contest.prize_distibution_detail)
        let lastElement = prize_detail.slice(-1);
        let maxCount = lastElement && lastElement[0].max
        const value = Number((maxCount * 100)) / Number(contest.size);
        return value
    }
    getPrizeForRank = (rank, _prize, isPrize, contest) => {
        const prize_detail = this.handleJson(_prize)
        
        let lastElement = prize_detail[0];

        const sortedData = prize_detail && prize_detail.sort((a, b) => parseInt(a.min) - parseInt(b.min));
        const prize = sortedData && sortedData.find((prize) => {
            const minRank = parseInt(prize.min);
            const maxRank = parseInt(prize.max);
            return rank >= minRank && rank <= maxRank;
        });
        const numberOfWinners  = (prize.max - prize.min) + 1 
        const valuePerWinner  = Number(prize.max_value / numberOfWinners).toFixed(0)
        return prize ? (
            <div className="cell">
                {
                    isPrize && prize.prize_type == 3 ? (
                        <div className="val">{prize.max_value}</div>
                    ) :
                        prize && prize.prize_type == 0 ? (
                            <div className="val">{valuePerWinner > 0 ? <> <i className="icon-bonus" />   {this.formatPrizePool(contest.is_tie_breaker == 0 ? valuePerWinner : valuePerWinner)} </> : 'Glory awaits!'}</div>
                        ) : prize && prize.prize_type == 1 ? (
                            <div className="val">
                                {
                                    valuePerWinner > 0 ? <>
                                        {Utilities.getMasterData().a_free_to_play == '1' ? <img src={Images.IC_COIN} width="15px" height="15px" /> : Utilities.getMasterData().currency_code}{this.formatPrizePool(contest.is_tie_breaker == 0 ? valuePerWinner : valuePerWinner)}
                                    </>
                                        :
                                        'Glory awaits!'
                                }
                            </div>
                        ) : prize && prize.prize_type == 2 ? (
                            <div className="val">
                                {
                                    prize.amount > 0 ?
                                        <>
                                            <img
                                                src={Images.IC_COIN}
                                                width="14px"
                                                height="14px"
                                            /> {this.formatPrizePool(contest.is_tie_breaker == 0 ? valuePerWinner : valuePerWinner)}
                                        </>
                                        :
                                        'Glory awaits!'
                                }
                            </div>
                        ) : prize && prize.prize_type == 3 ? (
                            <div className="val">{contest.is_tie_breaker == 0 ? this.formatPrizePool(prize.max_value) : prize.max_value}</div>
                        ) : prize && prize.prize_type == 4 ? (
                            <div className="val">{Utilities.getMasterData().a_free_to_play == '1' ? <img
                                src={Images.IC_COIN} width="15px" height="15px" /> : Utilities.getMasterData().currency_code} {this.formatPrizePool(contest.is_tie_breaker == 0 ? prize.max_value : prize.max_value)}</div>
                        ) : (
                            "--"
                        )}
            </div>
        ) : null
    }
    renderSingleItem = (data) => {
        let { contest, isPinned, isGroup, isRookie, merchandiseData } = data;
        let sponserImage = data.contest.sponsor_logo && data.contest.sponsor_logo != null ? data.contest.sponsor_logo : 0
        let remainingJoinCount = (contest.size || 0) - (contest.total_user_joined || 0);
        let lineupAryLength = this.state.lineup_master_idArray.length;
        let user_join_count = parseInt(contest.user_joined_count || 0);
        let ContestDisabled = lineupAryLength > 1 ? (lineupAryLength > remainingJoinCount || ((lineupAryLength + user_join_count) > contest.multiple_lineup) || contest.multiple_lineup <= 1) : false;
        let { bn_state, TournamentList } = this.state
        let merChandise = merchandiseData && merchandiseData[0]
        const prizeData = JSON.parse(contest.prize_distibution_detail)
        const prData = prizeData.filter((item) => item.prize_type == 3)
        if (prData.length > 0 && merchandiseData) {
            const orgPrData = prData[0]
            merChandise = merchandiseData[orgPrData.amount];
        }
        const fixturedContestData = { ...data, lineup_master_idArray: this.state.lineup_master_idArray, TournamentList, getPrizeAmount: this.getPrizeAmount };
        const plusConfig = contest.guaranteed_prize == "4" ? JSON.parse(contest.plus_config) : '';
        return (<div className='single-item'>
            <div className="contest-heading-single-item">
                <div className="featured-icon-wrap mobile-featured-icon" onClick={(e) => e.stopPropagation()} >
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
                <h3 className="win-type single-item">
                    {
                        contest.contest_title ?
                            <span className="position-relative single-item-text merchndise-sec new-merchndise-sec"><span>{contest.contest_title}
                                {this.getPrizeAmount(contest, 0)}
                            </span>
                            </span>
                            :
                            <React.Fragment>
                                <span className="position-relative merchndise-sec new-merchndise-sec" onClick={(event) => (ContestDisabled) ? null : globalThis.ContestDetailShow(contest, 1, event)}>
                                    <span>
                                        {this.getPrizeAmount(contest, 0)}
                                    </span>
                                </span>
                            </React.Fragment>
                    }
                    {/* {this.state.isSecondInning &&
                        <OverlayTrigger trigger={['hover']} placement="right" overlay={
                            <Tooltip id="tooltip" >
                                <strong>{AppLabels.SEC_INNING_CHANCES}</strong>
                            </Tooltip>
                        }><div onClick={(e) => e.stopPropagation()} className='sec-inning-tooltip'>{AppLabels.SEC_INNING}</div></OverlayTrigger>} */}
                </h3>
                {
                    <div className="text-small-italic mt3x">
                        {
                            this.state.activeContestTab == 1 &&
                            <>
                                {(parseInt(contest.user_joined_count) > 0) && <span>{' '}{AppLabels.JOINED_WITH}{' '}<span className='team-name-style'>{contest.team_name} {(parseInt(contest.user_joined_count) > 1) ? (' + ' + ((parseInt(contest.user_joined_count) - 1))) + ' more' : ''}</span></span>}
                            </>
                        }
                    </div>
                }
            </div>
            <div className={"display-table-single-item"}>
                <div className={`progress-bar-default display-table-cell v-mid ${isPinned ? "pinned" : ""}`}
                    onClick={
                        ((event) =>
                            (ContestDisabled)
                                ?
                                null
                                :
                                this.setState({ fixturedContestData }, () => {
                                    globalThis.ContestDetailShow(contest, 3, event)
                                })
                        )
                    }>
                    <div className='participants-join-view'>
                        <i className='icon-parti-ic' />
                        {contest.show_progress_bar == "1" ? <div className='text-v'>{contest.total_user_joined} / {Utilities.numberWithCommas(contest.guaranteed_prize == "4" && (Number(contest.size) <= Number(contest.total_user_joined)) ? plusConfig.max_size : contest.size)} {AppLabels.Participants_joined}</div> : <div className='text-v'>{contest.total_user_joined}  <Trans>Participant(s) joined</Trans></div>}
                    </div>
                </div>
                <div className={`display-table-cell v-mid position-relative entry-criteria one ${this.isBigCurrency(contest) ? 'big-currency' : ''}`}>
                    <Button className={"white-base btnStyle btn-rounded single-item-btn" + ((bn_state == 1 || bn_state == 2) ?
                        (contest.entry_fee != '0') ? ' geo-disabled' : ' ' : '') + (isRookie ? ' btn-rookie' : '') + (contest.currency_type == 2 ? ' coin-cont' : '')}
                        bsStyle="primary"
                        onClick={(e) => this.geoValidate(e, contest, ContestDisabled)}>
                        {
                            parseInt(contest.entry_fee) > 0 ? ((contest.prize_type == 1 || contest.prize_type == 0 || contest.prize_type == 2) ?
                                <React.Fragment>
                                    {
                                        contest.currency_type == 2 || Utilities.getMasterData().a_free_to_play == 1 ?
                                            <img className="img-coin" alt='' src={Images.IC_COIN} />
                                            :
                                            <span>
                                                {Utilities.getMasterData().currency_code}
                                            </span>
                                    }
                                    {formatEntryFee(contest.entry_fee)}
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
        </div>)
    }

    isBigCurrency = (contest) => {
        // return Utilities.getMasterData().currency_code.length>2 && !(contest.currency_type == 2 || Utilities.getMasterData().a_free_to_play == 1)
        return Utilities.getMasterData().currency_code.length > 2;
    }
    getPrizeAmountGPLus = (prize_data) => {
        let prizeAmount = this.getWinGPlusCalculation(prize_data);
        return (
            <React.Fragment>
                {
                    (prizeAmount.is_tie_breaker == 0 || prizeAmount.is_tie_breaker == 1) && prizeAmount.real > 0 ?
                        <span>
                            {Utilities.getMasterData().currency_code}
                            {Utilities.getPrizeInWordFormat(prizeAmount.real)}
                        </span>
                        : (prizeAmount.is_tie_breaker == 0 || prizeAmount.is_tie_breaker == 1) && prizeAmount.bonus > 0 ? <span><span className='bonus-txt'>B</span>{Utilities.numberWithCommas(parseFloat(prizeAmount.bonus).toFixed(0))}</span>
                            : (prizeAmount.is_tie_breaker == 0 || prizeAmount.is_tie_breaker == 1) && prizeAmount.point > 0 ? <span>
                                <LazyImage className="img-coin" alt='' src={Images.IC_COIN} width="10px" />
                                {Utilities.numberWithCommas(parseFloat(prizeAmount.point).toFixed(0))}</span>
                                : prizeAmount.merchandise != '' ? <span>{prizeAmount.merchandise}</span> : <Trans>Practice Contest</Trans>
                }
            </React.Fragment>
        )
    }

    getWinGPlusCalculation = (prize_data) => {
        let prizeAmount = {
            'real': 0,
            'bonus': 0,
            'point': 0,
            'is_tie_breaker': 0,
            'merchandise': ''
        };
        prize_data && prize_data.map(function (lObj) {
            let amount = 0;
            const baseAmount = parseFloat(lObj.amount) || 0;
            const min = parseInt(lObj.min, 10);
            const max = parseInt(lObj.max, 10);
            if (!isNaN(min) && !isNaN(max) && min !== max) {
                const count = max - min + 1;
                amount = baseAmount * count;
            } else {
                amount = baseAmount;
            }
            if (lObj.prize_type == 0) {
                prizeAmount['bonus'] += amount;
            } else if (lObj.prize_type == 2) {
                prizeAmount['point'] += amount;
            } else if (lObj.prize_type == 3) {
                prizeAmount['merchandise'] = lObj.max_value || lObj.amount;
            } else {
                prizeAmount['real'] += amount;
            }
        });

        return prizeAmount;
    }


    renderContestView(data) {
        let { contest, isPinned, isGroup, isRookie, merchandiseData, index } = data;
        let sponserImage = data.contest.sponsor_logo && data.contest.sponsor_logo != null ? data.contest.sponsor_logo : 0
        let remainingJoinCount = (contest.size || 0) - (contest.total_user_joined || 0);
        let lineupAryLength = this.state.lineup_master_idArray.length;
        let user_join_count = parseInt(contest.user_joined_count || 0);
        let ContestDisabled = lineupAryLength > 1 ? (lineupAryLength > remainingJoinCount || ((lineupAryLength + user_join_count) > contest.multiple_lineup) || contest.multiple_lineup <= 1) : false;
        let user_data = ls.get('profile');
        let { TournamentList } = this.state
        let merChandise = merchandiseData && merchandiseData[0]
        let TourFilter = TournamentList.filter((obj) => obj.contest_id == contest.contest_id)
        const prizeData = JSON.parse(contest.prize_distibution_detail)
        const isPrize = prizeData.some((item) => item.prize_type == 3)
        const prData = prizeData.filter((item) => item.prize_type == 3)
        if (prData.length > 0 && merchandiseData) {
            const orgPrData = prData[0]
            merChandise = merchandiseData[orgPrData.amount];
        }
        const fixturedContestData = { ...data, lineup_master_idArray: this.state.lineup_master_idArray, TournamentList, getPrizeAmount: this.getPrizeAmount, getPrizeForRank: this.getPrizeForRank, getPrizePer: this.getPrizePer };

        const plusConfig = contest.guaranteed_prize == "4" ? JSON.parse(contest.plus_config) : '';
        const hasOriginalMax = contest.guaranteed_plus_prize.some(item => item.original_max)

        return (
            <div className={`contest-list contest-listing-list ${(TourFilter && TourFilter.length > 0) ? " contest-listing-list-border " : ""} ${isResponsiveModule(1)} ${isGroup ? ' contest-card-body' : ' position-relative'} ${isPinned ? ' pinned' : ''}${(data.contest.sponsor_logo && data.contest.sponsor_logo != null) ? ' contest-list-sponsor' : ''}`} id={contest.contest_id} data-contest={contest.is_first ? 'firstContest' : null}>
                <div className={"contest-list-header contest-list-header-dfs" + (ContestDisabled ? ' disabled-contest-card' : '')}
                    onClick={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        this.setState({ fixturedContestData }, () => {
                            this.geoContestDetailShow(e, ContestDisabled, contest)
                        })
                    }}
                >
                    <div className={`contest-list-new-wraper ${isResponsiveModule(1)}`}>
                        {isResponsiveModule() && window.innerWidth > 550 && !this.state.filterApply && (this.state.FixturedPinContest.length + this.state.sortContestList.length) <= 1 &&
                            <div className={`big-trophy-div ${isResponsiveModule(1)} `}>
                                {this.state.FixturedPinContest.length + this.state.sortContestList.length <= 1 && <img className='big-trophy-res-img' src={Images.big_trophy} alt="" />}
                            </div>}
                        {((this.state.FixturedPinContest.length + this.state.sortContestList.length) <= 1 &&
                            isResponsiveModule() && window.innerWidth > 550 && !this.state.filterApply) ?
                            this.renderSingleItem(data)
                            :
                            <>
                                <div className="contest-heading">
                                    <div className="featured-icon-wrap mobile-featured-icon" onClick={(e) => e.stopPropagation()} >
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
                                         <div className="prize-pool-view">
                                                                                {contest.guaranteed_prize != '1' && this.state.showTooltip ?
                                                                                    <OverlayTrigger rootClose trigger={['click']} placement="bottom" overlay={
                                                                                        <Tooltip id="tooltip" className={`tooltip-featured  ${!this.state.showTooltip ? " phase5-tooltip-scroll" : " phase5-tooltip prizepv-tip"}`}>
                                                                                            <strong>{contest.guaranteed_prize == '2' ? AppLabels.GUARANTEED_DESCRIPTION : contest.guaranteed_prize == '3' ? <Trans>Prize Pool is subject to change based on spots filled.</Trans> : contest.guaranteed_prize == '4' ? <Trans>Prize pool, winners and total spots will increase when current spots are filled.</Trans> : ''}</strong>
                                                                                        </Tooltip>
                                                                                    }>
                                                                                        <div onClick={(e) => e.stopPropagation()}>
                                                                                            {contest.guaranteed_prize != '1' && <i className={contest.guaranteed_prize == '2'? "icon-guranteed-ic" : contest.guaranteed_prize == '3' ? 'icon-flexible-ic' : contest.guaranteed_prize == '4' ? "icon-guranteed-ic" : ''} />}
                                                                                            {contest.guaranteed_prize == '2' ? <Trans>Guaranteed Prize Pool</Trans> : contest.guaranteed_prize == '3' ? <Trans>Flexible Prize Pool</Trans> : contest.guaranteed_prize == '4' ? <>{AppLabels.GUARANTEED} {" "} <span className='plus-tag'><Trans>plus⁺</Trans></span></> : <Trans>Prize Pool</Trans>}
                                                                                        </div>
                                                                                    </OverlayTrigger>
                                                                                    :
                                                                                    <div onClick={(e) => e.stopPropagation()}>
                                                                                        {contest.guaranteed_prize != '1' && <i className={contest.guaranteed_prize == '2' ? "icon-guranteed-ic" : contest.guaranteed_prize == '3' ? 'icon-flexible-ic' : contest.guaranteed_prize == '4' ? "icon-guranteed-ic" : ''} />}
                                                                                        {contest.guaranteed_prize == '2' ? <Trans>Guaranteed Prize Pool</Trans> : contest.guaranteed_prize == '3' ? <Trans>Flexible Prize Pool</Trans> : contest.guaranteed_prize == '4' ? <>{AppLabels.GUARANTEED} {" "} <span className='plus-tag'><Trans>plus⁺</Trans></span></> : <Trans>Prize Pool</Trans>}
                                                                                    </div>
                                                                                }
                                                                            </div>
                                    <div className="heading-join-btn-con">
                                        <h3 className={"win-type " + isResponsiveModule(1)}>
                                            {
                                                contest.contest_title ?
                                                    <span className="position-relative merchndise-sec new-merchndise-sec" onClick={(event) => {
                                                        event.stopPropagation();
                                                        event.preventDefault();
                                                        if (!ContestDisabled)
                                                            this.setState({ fixturedContestData }, () => {
                                                                globalThis.ContestDetailShow(contest, 1, event)
                                                            })
                                                    }}><span className='contest-prize-spanable contest-prize-spanable-new'>{contest.contest_title} {' '}
                                                        </span>
                                                    </span>
                                                    :
                                                    <React.Fragment>
                                                        <span className="position-relative merchndise-sec new-merchndise-sec" onClick={(event) => {
                                                            event.stopPropagation();
                                                            event.preventDefault();
                                                            if (!ContestDisabled)
                                                                this.setState({ fixturedContestData }, () => {
                                                                    globalThis.ContestDetailShow(contest, 1, event)
                                                                })
                                                        }}>
                                                            <span>
                                                                <span className="prize-pool-text">
                                                                    {this.getPrizeAmount(contest, 0)}
                                                                </span>
                                                            </span>
                                                        </span>
                                                    </React.Fragment>
                                            }
                                            {contest.is_2nd_inning == 1 &&
                                                <OverlayTrigger trigger={['hover']} placement="right" overlay={
                                                    <Tooltip id="tooltip" >
                                                        <strong>{AppLabels.SEC_INNING_CHANCES}</strong>
                                                    </Tooltip>
                                                }><div onClick={(e) => e.stopPropagation()} className='sec-inning-tooltip'>{AppLabels.SEC_INNING}</div></OverlayTrigger>}
                                        </h3>
                                        <div className={`display-table-cell v-mid position-relative entry-criteria entry-criteria-phase5 two ${this.isBigCurrency(contest) ? 'big-currency' : ''}`}>
                                            <Button className={"white-base btnStyle btn-rounded" + ((false) ?
                                                (contest.entry_fee != '0') ? ' geo-disabled' : ' ' : '') + (isRookie ? ' btn-rookie' : '') + (contest.currency_type == 2 ? ' coin-cont' : '')}
                                                bsStyle="primary"
                                                onClick={(e) => this.geoValidate(e, contest, ContestDisabled)}>
                                                {
                                                    parseInt(contest.entry_fee) > 0 ? ((contest.prize_type == 1 || contest.prize_type == 0 || contest.prize_type == 2) ?
                                                        <React.Fragment>
                                                            {
                                                                contest.currency_type == 2 || Utilities.getMasterData().a_free_to_play == 1 ?
                                                                    <img className="img-coin" alt='' src={Images.IC_COIN} />
                                                                    :
                                                                    <span>
                                                                        {Utilities.getMasterData().currency_code}
                                                                    </span>
                                                            }
                                                            {formatEntryFee(contest.entry_fee)}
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
                                            </Button>
                                        </div>
                                    </div>
                                    {
                                        <div className="text-small-italic mt3x">
                                            {
                                                this.state.activeContestTab == 1 &&
                                                <>
                                                    {(parseInt(contest.user_joined_count) > 0) && <span>{' '}{AppLabels.JOINED_WITH}{' '}<span className='team-name-style'>{contest.team_name} {(parseInt(contest.user_joined_count) > 1) ? (' + ' + ((parseInt(contest.user_joined_count) - 1))) + ' more' : ''}</span></span>}
                                                </>
                                            }
                                        </div>
                                    }
                                </div>
                                <div className={`display-table ${(contest.show_progress_bar == "0" && window.innerWidth > 550) ? " justify-content-between" : ""}`}>
                                    {contest.show_progress_bar == "0" &&
                                        <div className='display-table-cell'>
                                            <div className='participatns-joined-tag'>
                                                <i className='icon-parti-ic' /> {Utilities.numberWithCommas(parseFloat(contest.total_user_joined))} <Trans>Participant(s) joined</Trans>
                                            </div>
                                        </div>}
                                    {
                                        contest.show_progress_bar == "1" && (contest.guaranteed_prize == "4" || (contest.size > 100 || window.innerWidth > 550)) &&
                                        this.progressBarDisplay(isPinned, ContestDisabled, fixturedContestData, contest, plusConfig)}
                                    <div className={`display-table-cell v-mid position-relative entry-criteria entry-criteria-mobile ${this.isBigCurrency(contest) ? 'big-currency' : ''}`}>
                                        <Button className={"white-base btnStyle btn-rounded" + ((false) ?
                                            (contest.entry_fee != '0') ? ' geo-disabled' : ' ' : '') + (isRookie ? ' btn-rookie' : '') + (contest.currency_type == 2 ? ' coin-cont' : '')}
                                            bsStyle="primary"
                                            onClick={(e) => this.geoValidate(e, contest, ContestDisabled)}>
                                            {
                                                Number(contest.entry_fee) > 0 ? ((contest.prize_type == 1 || contest.prize_type == 0 || contest.prize_type == 2) ?
                                                    <React.Fragment>
                                                        {
                                                            contest.currency_type == 2 || Utilities.getMasterData().a_free_to_play == 1 ?
                                                                <img className="img-coin" alt='' src={Images.IC_COIN} />
                                                                :
                                                                <span>
                                                                    {Utilities.getMasterData().currency_code}
                                                                </span>
                                                        }
                                                        {formatEntryFee(contest.entry_fee)}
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
                                        </Button>
                                    </div>
                                </div>
                            </>
                        }
                    </div>
                    {
                        (this.state.FixturedPinContest.length + this.state.sortContestList.length <= 1 && !this.state.filterApply) && TourFilter.length > 0 && isResponsiveModule(1) &&
                        <div className={`ani1 new-tourInclude-view tour-new-leader ${isResponsiveModule() ? 'single' : ''}`} onClick={() => this.showMoreTour(TourFilter, '1')}>
                            <div className='left-row'>
                                <img src={Images.TOURNAMENT_LEAD_IC} className="lead-trophy" alt="" />
                                {TourFilter && TourFilter.length == 1 ?
                                    <span className='leadT-name single' onClick={() => this.showMoreTour(TourFilter, '1')}>{AppLabels.TOURNAMENT + '-' + TourFilter[0].name}</span> :
                                    <span className='leadT-name single'>{AppLabels.TOURNAMENT + '-' + TourFilter[0].name} +
                                        <OverlayTrigger
                                            placement='bottom'
                                            overlay={<Tooltip id="tooltip" className="tooltip-featured"><span className='tour-filter-tooltip d-flex align-items-center'>
                                                <ul>
                                                    {
                                                        TourFilter.map((item, idx) => {
                                                            return (<li key={idx}>{item.name}</li>)
                                                        })
                                                    }
                                                </ul>
                                            </span></Tooltip>}>
                                            <span className={`countL-otherss single ${isResponsiveModule(1)}`} onClick={() => this.showMoreTour(TourFilter, '2')}>
                                                {+  (parseInt(TourFilter.length) - 1) + ' ' + AppLabels.OTHER_TEXT}</span>
                                        </OverlayTrigger>
                                    </span>
                                }
                            </div>
                            {TourFilter.length > 0 && <div className='arrow-container float-right mt-1 single'>
                                <i className="icon-arrow-right iocn-first single"></i>
                                <i className="icon-arrow-right iocn-second single"></i>
                                <i className="icon-arrow-right iocn-third single"></i>
                            </div>}
                        </div>
                    }
                    <div className={`fter-content fter-content-contest ${isResponsiveModule(1)} ${((data.contest.sponsor_logo && data.contest.sponsor_logo != null) || (TourFilter && TourFilter.length > 0)) ? " curve" : ''} ${(data.contest && data.contest.prize_message) ? 'curve' : ''}`}>
                        <div className={`innr-flt ${contest.size <= 100 ? 'innrflt-hidemobile' : ''}`}>
                        <div className='innr-flt-round innr-flt-round-contest'>
                            {this.state.showTooltip ? <div className='tool-wrp'>
                                <OverlayTrigger
                                    placement='bottom'
                                    overlay={<Tooltip id="tooltip" className={`tooltip-featured  ${!this.state.showTooltip ? " phase5-tooltip-scroll" : " phase5-tooltip"}`}><span className='d-flex align-items-center'>First Prize = {' '} {contest.guaranteed_prize == "4" && contest.guaranteed_plus_prize && contest.guaranteed_plus_prize.length > 0  ?
                                        <> 
                                            {contest.guaranteed_plus_prize[0].prize_type == "1" ? Utilities.getMasterData().currency_code : contest.guaranteed_plus_prize[0].prize_type == "0" ? "B" : contest.guaranteed_plus_prize[0].prize_type == "2" ? <LazyImage
                                                src={Images.IC_COIN}
                                                width="14px"
                                                height="14px"
                                            /> : ''}{Utilities.getPrizeInWordFormat(contest.guaranteed_plus_prize[0].amount)}
                                        </>
                                          : this.getPrizeForRank(1, contest.prize_distibution_detail, merChandise, isPrize, contest)}</span></Tooltip>}
                                >
                                    <span className='rnk-tx' onClick={(e) => e.stopPropagation()}>
                                        <img src={Images.ICON_ST_IMG} alt="1st" className='icon-st-img' />
                                          {contest.guaranteed_prize == "4" && contest.guaranteed_plus_prize && contest.guaranteed_plus_prize.length > 0  ?
                                        <> 
                                            {contest.guaranteed_plus_prize[0].prize_type == "1" ? Utilities.getMasterData().currency_code : contest.guaranteed_plus_prize[0].prize_type == "0" ? "B" : contest.guaranteed_plus_prize[0].prize_type == "2" ? <LazyImage
                                                src={Images.IC_COIN}
                                                width="14px"
                                                height="14px"
                                            /> : ''}{Utilities.getPrizeInWordFormat(contest.guaranteed_plus_prize[0].amount)}
                                        </>
                                          : this.getPrizeForRank(1, contest.prize_distibution_detail, merChandise, isPrize, contest)}
                                        {/* {this.getPrizeForRank(1, contest.prize_distibution_detail, merChandise, isPrize, contest)} */}
                                    </span>
                                </OverlayTrigger>
                            </div> :
                                <div className='tool-wrp'>
                                    <span className='rnk-tx' onClick={(e) => e.stopPropagation()}>
                                        <img src={Images.ICON_ST_IMG} alt="1st" className='icon-st-img' />
                                        {contest.guaranteed_prize == "4" && contest.guaranteed_plus_prize && contest.guaranteed_plus_prize.length > 0  ?
                                        <> 
                                            {contest.guaranteed_plus_prize[0].prize_type == "1" ? Utilities.getMasterData().currency_code : contest.guaranteed_plus_prize[0].prize_type == "0" ? "B" : contest.guaranteed_plus_prize[0].prize_type == "2" ? <LazyImage
                                                src={Images.IC_COIN}
                                                width="14px"
                                                height="14px"
                                            /> : ''}{Utilities.getPrizeInWordFormat(contest.guaranteed_plus_prize[0].amount)}
                                        </>
                                          : this.getPrizeForRank(1, contest.prize_distibution_detail, merChandise, isPrize, contest)}

                                        {/* {this.getPrizeForRank(1, contest.prize_distibution_detail, merChandise, isPrize, contest)} */}
                                    </span>
                                </div>}
                          {
                           // contest.guaranteed_prize != "4" && 
                          <div className='tool-wrp'>
                                <span className='rnk-tx'>
                                    <> {this.getPrizePer(contest)}</>
                                </span>
                            </div>
                            }
                          {/* {contest.guaranteed_prize == "4" && <div className='tool-wrp'>
                                <span className='rnk-tx'>
                                    <> {this.getPrizePerGplus(contest)}</>
                                </span>
                            </div>} */}
                            {hasOriginalMax && <i className='icon-gplus-arrow' />}
                            </div>
                            <span>
                                {
                                    <div className='tool-wrp'>
                                        {this.state.showTooltip ?
                                            <OverlayTrigger
                                                placement='bottom'
                                                overlay={<Tooltip id="tooltip" className={`tooltip-featured ${!this.state.showTooltip ? " phase5-tooltip-scroll" : "  phase5-tooltip tmtip"} ${contest.size <= 100 ? ' tmtipsgl' : ''} `}>Join with upto {contest.multiple_lineup} teams
                                                </Tooltip>}
                                            >
                                                <span className="multi-feat-txt" onClick={(e) => e.stopPropagation()}>
                                                    {
                                                        contest.multiple_lineup > 1 ?
                                                            <>
                                                                <i className='icon-m-lineup-f' /> <span className='mlti-sc'><span className='hide-lbl-mobile'></span> {contest.multiple_lineup}</span>
                                                            </>
                                                            :
                                                            <>
                                                                <i className='icon-single-team' /> <span className='mlti-sc'> <span className='hide-lbl-mobile'> 1 Team</span></span>
                                                            </>
                                                    }
                                                </span>
                                            </OverlayTrigger>
                                            :
                                            <span className="multi-feat-txt" onClick={(e) => e.stopPropagation()}>
                                                {
                                                    contest.multiple_lineup > 1 ?
                                                        <>
                                                            <i className='icon-m-lineup-f' /> <span className='mlti-sc'><span className='hide-lbl-mobile'></span> {contest.multiple_lineup}</span>
                                                        </>
                                                        :
                                                        <>
                                                            <i className='icon-single-team' /> <span className='mlti-sc'> <span className='hide-lbl-mobile'> 1 Team</span></span>
                                                        </>
                                                }
                                            </span>
                                        }
                                    </div>
                                }
                            </span>
                            <>
                                {
                                    contest.max_bonus_allowed > 0 &&
                                    <div className='tool-wrp'>
                                        {this.state.showTooltip ?
                                            <OverlayTrigger
                                                placement='bottom'
                                                overlay={<Tooltip id="tooltip" className={`tooltip-featured ${!this.state.showTooltip ? " phase5-tooltip-scroll" : " phase5-tooltip bonustip"}`}>{AppLabels.GET_UPTO_TEXT} {contest.max_bonus_allowed}%
                                                </Tooltip>}
                                            >
                                                <span className='cb-cash-txt hide-lbl-mobile' onClick={(e) => e.stopPropagation()}>
                                                    <i className='icon-bonus-footer' />
                                                    <span>{contest.max_bonus_allowed}%</span>
                                                </span>
                                            </OverlayTrigger>
                                            :
                                            <span className='cb-cash-txt hide-lbl-mobile' onClick={(e) => e.stopPropagation()}>
                                                <i className='icon-bonus-footer' />
                                                <span>{contest.max_bonus_allowed}%</span>
                                            </span>}
                                    </div>
                                }
                            </>
                        </div>
                        <div className='right-site-rk'>
                            {contest.guaranteed_prize == "4" &&
                                <div className='total-max-prize-value' onClick={(e) => this.GPlusPopup(e, contest)}><i className='icon-flexible-ic' /> {this.getPrizeAmountGPLus(contest.maximum_plus_prize)} <i className='icon-arrow-down-fill' /></div>

                            }
                            {contest.show_progress_bar == "1" && (contest.guaranteed_prize != "4" && contest.size <= 100) &&
                                this.progressBarDisplay(isPinned, ContestDisabled, fixturedContestData, contest, plusConfig, true)}
                            {/* {
                                contest.guaranteed_prize == 2 &&
                               <div className='guarnted-view'>
                                 <OverlayTrigger rootClose trigger={['click']} placement="bottom" overlay={
                                    <Tooltip id="tooltip" className="tooltip-featured">
                                        <strong>{AppLabels.GUARANTEED_DESCRIPTION}</strong>
                                    </Tooltip>
                                }>
                                    <span className='cb-cash-txt' onClick={(e) => e.stopPropagation()}>
                                        <i className='icon-guarnted-f' />
                                        {AppLabels.GUARANTEED}
                                    </span>
                                </OverlayTrigger>
                                </div>

                            } */}
                        </div>
                    </div>
                    {/* {
                        data.contest.sponsor_logo && data.contest.sponsor_logo != null &&
                        <div className="contest-card-footer">
                            <div className={`sponsor-logo-section ${isResponsiveModule(1)}`}>
                                {Constants.SELECTED_GAMET == Constants.GameType.DFS &&
                                    window.ReactNativeWebView && !this.checkSponserUrlDomain(data.contest.sponsor_link, process.env.REACT_APP_BASE_URL) ?
                                    <a
                                        href
                                        onClick={(event) => Utilities.callNativeRedirection(Utilities.getValidSponserURL(data.contest.sponsor_link), event)}
                                        className="attached-url">
                                        <LazyImage alt='' className={`lobby_sponser-image ${isResponsiveModule(1)}`} style={{ resizeMode: 'contain' }} src={sponserImage == 0 ? '' : Utilities.getSponserURL(sponserImage)} />
                                    </a>
                                    :
                                    <a
                                        href={Utilities.getValidSponserURL(data.contest.sponsor_link)}
                                        onClick={(event) => event.stopPropagation()}
                                        target='__blank'
                                        className="attached-url">
                                        <LazyImage alt='' className={`lobby_sponser-image ${isResponsiveModule(1)}`} style={{ resizeMode: 'contain' }} src={sponserImage == 0 ? '' : Utilities.getSponserURL(sponserImage)} />
                                    </a>
                                }
                            </div>

                        </div>
                    } */}
                </div>
                {
                    !((this.state.FixturedPinContest.length + this.state.sortContestList.length <= 1 && !this.state.filterApply) && isResponsiveModule(1)) && TourFilter.length > 0 &&
                    <div className="ani1 new-tourInclude-view tour-new-leader">
                        <div className='left-row'>
                            <img src={Images.TOURNAMENT_LEAD_IC} className="lead-trophy" alt="" />
                            {TourFilter && TourFilter.length == 1 ?
                                <span className='leadT-name' onClick={() => this.showMoreTour(TourFilter, '1')}>{AppLabels.TOURNAMENT + '-' + TourFilter[0].name}</span> :
                                <span className='leadT-name'>{AppLabels.TOURNAMENT + '-' + TourFilter[0].name} + <span className={`countL-otherss ${isResponsiveModule(1)}`} onClick={() => this.showMoreTour(TourFilter, '2')}>
                                    {+  (parseInt(TourFilter.length) - 1) + ' ' + AppLabels.OTHER_TEXT}</span></span>
                            }
                        </div>
                        {TourFilter.length > 0 && <div className='arrow-container float-right mt-1'>
                            <i className="icon-arrow-right iocn-first"></i>
                            <i className="icon-arrow-right iocn-second"></i>
                            <i className="icon-arrow-right iocn-third"></i>
                        </div>}
                    </div>
                }
                {
                    contest.group_id === '7' &&
                    <div className='private-contest-box'>
                        <div className='left-content'>
                            <span className='private-logo'>P</span>
                            <span className="box-text">{AppLabels.PRIVATE_CONTEST}</span>
                        </div>
                        <div className='creator-info'>
                            <span className="box-text">{AppLabels.YOU}</span>
                            <span className="img-wrp">
                                <LazyImage src={user_data.image ? Utilities.getThumbURL(user_data.image) : Images.DEFAULT_AVATAR} alt="" />
                            </span>
                        </div>
                    </div>
                }
            </div>
        );
    }
    getWinCalculation = (prize_data) => {
        let prizeAmount = { 'real': 0, 'bonus': 0, 'point': 0, 'is_tie_breaker': 0, 'merchandise': '' };
        prize_data && prize_data.map(function (lObj, lKey) {
            var amount = 0;
            // if (lObj.max_value) {
            //     amount = parseFloat(lObj.max_value);
            // } else {
            //     amount = parseFloat(lObj.amount);
            // }
            if (lObj.max_value && parseFloat(lObj.max_value) > 0) {
                amount = parseFloat(lObj.max_value);
            } else {
                amount = parseFloat(lObj.amount);
            }
            if (lObj.prize_type == 1) {
                prizeAmount['real'] = parseFloat(prizeAmount['real']) + amount;
            } else if (lObj.prize_type == 0) {
                prizeAmount['bonus'] = parseFloat(prizeAmount['bonus']) + amount;
            } else if (lObj.prize_type == 2) {
                prizeAmount['point'] = parseFloat(prizeAmount['point']) + amount;
            } else if (lObj.prize_type == 3) {
                prizeAmount['merchandise'] = prize_data[0].max_value;
            } else {
                prizeAmount['real'] = parseFloat(prizeAmount['real']) + amount;
            }
        })
        return prizeAmount;
    }
    handleJson = (data) => {
        try {
            return JSON.parse(data)
        } catch {
            return data
        }
    }
    getPrizeAmount = (prize_data, status) => {
        let prizeDetail = this.handleJson(prize_data.prize_distibution_detail)
        let prizeAmount = this.getWinCalculation(prizeDetail);
        return (
            <React.Fragment>
                {
                    prizeAmount.is_tie_breaker == 0 && prizeAmount.real > 0 ?
                        <span className={status == 1 ? "white-dv ml-1" : "contest-prizes"}>
                            {AppLabels.WIN}  {Utilities.getMasterData().currency_code}
                            {Utilities.getPrizeInWordFormat(prizeAmount.real)}{' '}
                        </span>
                        : prizeAmount.is_tie_breaker == 0 && prizeAmount.bonus > 0 ?
                            <>
                                <span>{AppLabels.WIN} {' '}</span>
                                <div className={`${status == 1 ? "white-dv" : "contest-listing-prizes"} `} style={{ fontSize: '20px' }}>
                                    <span className='bonus-txt'>B</span>
                                    {Utilities.numberWithCommas(parseFloat(prizeAmount.bonus).toFixed(0))}</div>
                            </>
                            : prizeAmount.is_tie_breaker == 0 && prizeAmount.point > 0 ?
                                <>
                                    <span>{AppLabels.WIN}</span>
                                    <span style={{ display: 'inlineBlock' }}> <img style={{ height: 15, width: 15, margin: status == 1 ? 5 : '' }} className="img-coin" alt='' src={Images.IC_COIN} />{Utilities.numberWithCommas(parseFloat(prizeAmount.point).toFixed(0))}</span>
                                </>
                                : prizeAmount.merchandise != '' ? <span>{AppLabels.WIN} {prizeAmount.merchandise}</span> : <Trans>Practice Contest</Trans>
                }
            </React.Fragment>
        )
    }
    handleTab = (e, tab = 0, otherData) => {
        if (otherData && otherData['from']) {
            this.setState({ toMyteam: otherData['from'] })
        }
        ls.set('activeContestTab', tab);
        window.dispatchEvent(new Event('storage'))
        if (WSManager.loggedIn()) {
            let url = window.location.href;
            if (url.includes('#')) {
                url = url.split('#')[0];
            }
            this.setState({
                isLoading: false,
                activeContestTab: tab
            }, async () => {
                if (this.state.activeContestTab == 1 && this.state.myContestListData.length != this.state.myContestCount) {
                    this.getMyContest()
                }
                if ((this.state.activeContestTab == 0 || this.state.activeContestTab == 1) && ls.get('showMyTeam')) {
                    ls.remove('showMyTeam')
                }
                if (this.state.activeContestTab == 2 && this.state.myTeamCount && this.state.myTeamCount > 0 && WSManager.loggedIn()) {
                    await this.initMyTeamPage()
                }
                this.setState({
                    isLoading: true,
                    isListLoading: false,
                    HeaderOption: {
                        back: true,
                        fixture: true,
                        filter: false,
                        title: '',
                        hideShadow: false,
                        isPrimary: DARK_THEME_ENABLE ? false : true,
                        goBackLobby: true
                    }
                })
                if (otherData && otherData.from === 'openConfirmation') {
                    let CinfirmPopUpIsAddFundsClicked = WSManager.getFromConfirmPopupAddFunds()
                    let tempIsAddFundsClicked = WSManager.getFromFundsOnly()
                    if (otherData.lineupObj && otherData.lineupObj.length > 1) {
                        this.setState({ lineup_master_idArray: otherData.lineupObj }, () => {
                            if (tab == 2 && otherData.lineupObj.length > 1) {
                                globalThis.joinGame(e, otherData.FixturedConData)
                            }
                        })
                    }
                    else {
                        let lineupData = otherData.lineupObj && otherData.lineupObj.length == 1 ? otherData.lineupObj[0] : ''
                        this.setState({ lineup_master_id: lineupData.lineup_master_id }, () => {
                            if (tab == 2 && otherData.lineupObj.length == 1) {
                                globalThis.joinGame(e, otherData.FixturedConData)
                                this.setState({
                                    lineup_master_idArray: ''
                                })
                            }
                        })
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
    getMyContest = (collId) => {
        let collection_master_id = '';
        const { location } = this.props;
        if (this.state.LobyyData.collection_master_id) {
            collection_master_id = this.state.LobyyData.collection_master_id;
        }
        else {
            let url = window.location.href;
            if (url.includes('#')) {
                url = url.split('contest-listing')[1];
                collection_master_id = url.split('/')[1];
            }
        }
        var param = {
            "collection_master_id": collId ? collId : collection_master_id,
            ...(Constants.SELECTED_GAMET == Constants.GameType.MultiGame && { "sports_id": AppSelectedSport, "status": 0 }),
            ...(this.state.isSecondInning ? { is_2nd_inning: 1 } : {})
        }
        this.setState({ isLoaderShow: true })
        if ((this.state.isSecIn || location.state && location.state.LobyyData.second_innings_enable == true || location.state && location.state.LobyyData.is_2nd_inning == 1) && Constants.SELECTED_GAMET != Constants.GameType.MultiGame) {
            param['is_2nd_inning'] = 1
        }
        // if (this.state.isSecIn && Constants.SELECTED_GAMET != Constants.GameType.MultiGame) {
        //     param['is_2nd_inning'] = 1
        // }
        if (this.state.userData && this.state.userData.contest && this.state.userData.contest != 0) {
            getMyContestAPI(param).then((responseJson) => {
                this.setState({ isLoaderShow: false })
                if (responseJson && responseJson.response_code == WSC.successCode) {
                    let data = responseJson.data;
                    this.setState({
                        myContestListData: data,
                    })

                }
            })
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
    goToPrivateContest(bn_state, geoPlayFree, event) {
        if (WSManager.loggedIn()) {
            if ((bn_state == 1 || bn_state == 2)) {
                Utilities.bannedStateToast(bn_state)
            }
            else {
                if (!this.state.showH2H) {
                    let hideBanner = ls.get('hide_banner');
                    let mSports = Utilities.getSelectedSportsForUrl().toLowerCase();
                    let data = this.state.LobyyData;
                    let dateformaturl = parseURLDate(data.season_scheduled_date);

                    let contestListingPath = this.state.isDFSMulti && data.match_list ?
                        '/' + data.collection_master_id + '/' + data.match_list[0].home + "-vs-" + data.match_list[0].away + "-" + dateformaturl
                        :
                        '/' + data.collection_master_id + '/' + data.home + "-vs-" + data.away + "-" + dateformaturl;
                    if (hideBanner) {
                        this.props.history.push({
                            pathname: '/' + mSports + contestListingPath + '/private-contest',
                            state: { LobyyData: this.state.LobyyData, isSecIn: this.state.isSecondInning }
                        });
                    }
                    else {
                        ls.set('hide_banner', true);
                        this.props.history.push({
                            pathname: '/' + mSports + contestListingPath + '/private-contest-banner',
                            state: { LobyyData: this.state.LobyyData, isSecIn: this.state.isSecondInning }
                        });
                    }
                }
            }
        } else {
            setTimeout(() => {
                this.props.history.push({ pathname: '/signup' })
                Utilities.showToast(AppLabels.Please_Login_Signup_First, 3000);
            }, 10);
        }
    }
    showCM = () => {
        this.setState({ showCM: true })
    }
    hidePropCM = () => {
        this.setState({ showCM: false }, () => {
            if (WSManager.loggedIn() && Constants.BanStateEnabled && !WSManager.getProfile().master_state_id && Utilities.getMasterData().a_aadhar != "1") {
                CustomHeader.showBanStateModal({ isFrom: 'CL' });
            }
        });
    }
    showMG = () => {
        this.setState({ showMG: true })
    }
    hideMG = () => {
        this.setState({ showMG: false }, () => {
            if (WSManager.loggedIn() && Constants.BanStateEnabled && !WSManager.getProfile().master_state_id && Utilities.getMasterData().a_aadhar != "1") {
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
    switchRFClassicTab = (tab) => {
        WSManager.setH2hMessage(false);
        if (tab == 1) {
            ls.set('h2hTab', false);
            this.addGuruTab(true);
            this.setState({
                isLoading: false,
                showH2H: false
            }, () => {
                this.setState({
                    isLoading: true
                })
                const matchParam = this.props.match.params;
                this.setState({
                    lineup_master_id: '',
                    lineup_master_idArray: []
                })
                this.FixtureDetail(matchParam);
            })
        }
        else if (tab == 2) {
            ls.set('h2hTab', true);
            this.setState({
                isLoading: false,
                showH2H: true
            }, () => {
                this.setState({
                    isLoading: true
                })
                if (this.state.showH2H) {
                    this.h2hCallangeData()
                }
                const matchParam = this.props.match.params;
                this.setState({
                    lineup_master_id: '',
                    lineup_master_idArray: []
                })
                this.FixtureDetail(matchParam);
            })
        }
        else {
            ls.set('h2hTab', false);
            this.addGuruTab(false);
            this.setState({
                isLoading: false,
                showH2H: false
            }, () => {
                this.setState({
                    isLoading: true
                })
                const matchParam = this.props.match.params;
                this.setState({
                    lineup_master_id: '',
                    lineup_master_idArray: []
                })
                this.FixtureDetail(matchParam);
            })
        }
    }
    showNCAContest = () => {
        this.setState({
            isLoading: false
        }, () => {
            this.setState({
                isLoading: true
            })
            const matchParam = this.props.match.params;
            this.setState({
                lineup_master_id: '',
                lineup_master_idArray: []
            })
            this.FixtureDetail(matchParam);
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
    openGameCenter = (event, data) => {
        event.stopPropagation();
        let gameCenter = '/game-center/' + data.collection_master_id;
        this.props.history.push({ pathname: gameCenter, state: { LobyyData: data } })
    }
    getOpponentDetail = (event, data) => {
        event.preventDefault();
        this.setState({ oppData: data }, () => {
            this.opponetModalShow()
        })
    }
    deselectteam = () => {
        this.setState({
            lineup_master_id: '',
            lineup_master_idArray: []
        })
    }
    setFilterRange = (list) => {
        let tmpEntryFee = 0;
        let tmpPar = 0;
        let tmpPPool = 0;
        _Map(list, (item, idx) => {
            if (parseFloat(item.entry_fee) > parseFloat(tmpEntryFee)) {
                tmpEntryFee = item.entry_fee
            }
            if (parseFloat(item.size) > parseFloat(tmpPar)) {
                tmpPar = item.size
            }
            let entry_fee = parseFloat(item.entry_fee)
            let size = parseFloat(item.size)
            let site_rake = parseFloat(item.site_rake)

            let tempVar = ((entry_fee * size) - ((entry_fee * size * site_rake) / 100))
            if (parseFloat(tempVar) > parseFloat(tmpPPool)) {
                tmpPPool = tempVar
            }
        })
        this.setState({
            entry_fee_to: parseInt(tmpEntryFee),
            entry_fee_max: parseInt(tmpEntryFee),
            participants_to: parseInt(tmpPar),
            participants_max: parseInt(tmpPar),
            prizepool_to: parseInt(tmpPPool),
            prizepool_max: parseInt(tmpPPool)
        }, () => {
            let HOpt = this.state.HeaderOption
            HOpt['filter'] = (this.state.entry_fee_max > 0 || this.state.participants_max > 0 || this.state.prizepool_max > 0)
            this.setState({
                HeaderOption: HOpt
            })
        })
    }
    showTourList = () => {
        if (WSManager.loggedIn()) {
            this.props.history.push({
                pathname: '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/dfs-tournament-list'
            })
        }
        else {
            this.props.history.push({ pathname: '/signup' })
        }
    }
    sortList = (sortBy, order) => {
        if (sortBy == 'entryFee') {
            this.setState({
                sort_field: sortBy,
                sortContestList: this.state.sortContestList.sort((a, b) => {
                    if (a.currency_type != b.currency_type) {
                        return a.currency_type - b.currency_type;
                    }
                    const entryFeeA = parseFloat(a.entry_fee.replace(/,/g, '')) || 0;
                    const entryFeeB = parseFloat(b.entry_fee.replace(/,/g, '')) || 0;
                    return order == 'DESC' ? entryFeeA - entryFeeB : entryFeeB - entryFeeA;
                }),
                sort_order: order,
                showGroupView: false,
                filterApply: true,
                sortAppliedCount: 1
            });
        }
        if (sortBy == 'spots') {
            this.setState({
                sort_field: sortBy,
                sortContestList: this.state.sortContestList.sort((a, b) => {
                    if (a.currency_type != b.currency_type) {
                        return a.currency_type - b.currency_type;
                    }
                    const entryFeeA = parseFloat(a.size.replace(/,/g, '')) || 0;
                    const entryFeeB = parseFloat(b.size.replace(/,/g, '')) || 0;
                    return order == 'DESC' ? entryFeeA - entryFeeB : entryFeeB - entryFeeA;
                }),
                sort_order: order,
                showGroupView: false,
                filterApply: true,
                sortAppliedCount: 1
            });
        }
        if (sortBy == 'prizePool') {
            this.setState({
                sort_field: sortBy,
                sortContestList: this.state.sortContestList.sort((a, b) => {
                    if (a.currency_type != b.currency_type) {
                        return a.currency_type - b.currency_type;
                    }
                    const entryFeeA = parseFloat(a.prize_pool_amount) || 0;
                    const entryFeeB = parseFloat(b.prize_pool_amount) || 0;
                    return order == 'DESC' ? entryFeeA - entryFeeB : entryFeeB - entryFeeA;
                }),
                sort_order: order,
                showGroupView: false,
                filterApply: true,
                sortAppliedCount: 1
            });
        }
        if (sortBy == 'winners') {
            this.setState({
                sort_field: sortBy,
                sortContestList: this.state.sortContestList.sort((a, b) => {
                    if (a.currency_type != b.currency_type) {
                        return a.currency_type - b.currency_type;
                    }
                    const entryFeeA = parseFloat(a.win_per) || 0;
                    const entryFeeB = parseFloat(b.win_per) || 0;
                    return order == 'DESC' ? entryFeeA - entryFeeB : entryFeeB - entryFeeA;
                }),
                sort_order: order,
                showGroupView: false,
                filterApply: true,
                sortAppliedCount: 1
            });
        }
    }
    clearAllFilter = () => {
        const { allContestData } = this.state
        let tmpSortArray = []
        _Map(allContestData.contest, (item) => {
            tmpSortArray = [...tmpSortArray, ...item.contest_list];
        })
        this.setState({
            filterApply: false,
            sort_field: '',
            sort_order: 'DESC',
            sortContestList: this.state.preSortContestList,
            sortAppliedCount: 0,
            filterAppliedCount: 0,
            isFilterApplied: false,
            filterApply: false,
            FixturedContest: allContestData.contest,
            SortContestTotal: allContestData.total_contest,
            FixturedContestTotal: allContestData.total_contest,
            entry_fee_from: "",
            entry_fee_to: "",
            participants_from: "",
            participants_to: "",
            prizepool_from: "",
            prizepool_to: "",
            showGroupView: true,
            desktopFilter : true
        })
        let FilterObj = {
            entry_fee_from: "",
            entry_fee_to: "",
            participants_from: "",
            participants_to: "",
            prizepool_from: "",
            prizepool_to: "",
            isReset: true
        };
        this.filterContestListFilter(FilterObj);
    }
    getWinPrizeAmount = (prize_data) => {
        let prizeDetail = this.handleJson(prize_data.prize_distibution_detail)
        let prizeAmount = this.getWinCalculation(prizeDetail);
        if (prizeAmount.real > 0) {
            return prizeAmount.real
        }
        else if (prizeAmount.bonus > 0) {
            return prizeAmount.bonus
        }
        else {
            return prizeAmount.point
        }
    }
    h2hGeoValidate = (event, item, aadharData, bn_state) => {
        let { geoPlayFree } = this.state;
        let globalThis = this;
        if ((bn_state == 1 || bn_state == 2) && !(item.entry_fee > 0)) {
            if (Utilities.getMasterData().a_aadhar == "1") {
                if ((aadharData && aadharData.aadhar_status == "1") || !(item.entry_fee > 0)) {
                    globalThis.check(event, item, bn_state)
                }
                else {
                    this.aadharConfirmation()
                }
            }
            else {
                globalThis.check(event, item, bn_state)
            }
        }
        else if ((bn_state == 1 || bn_state == 2) && item.entry_fee > 0) {
            Utilities.bannedStateToast(bn_state);
        }
        else {
            if (Utilities.getMasterData().a_aadhar == "1") {
                if ((aadharData && aadharData.aadhar_status == "1") || !(item.entry_fee > 0)) {
                    globalThis.check(event, item, bn_state)
                }
                else {
                    this.aadharConfirmation()
                }
            }
            else {
                globalThis.check(event, item, bn_state)
            }
        }
    }
    goToDetail = () => {
        this.props.history.push({
            pathname: '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/h2h-detail/' + this.state.LobyyData.collection_master_id,
            state: {
                FixturedContest: this.state.FixtureData,
                LobyyData: this.state.LobyyData,
                userData: this.state.userData,
                matchParam: this.props.match.params,
                H2Hchallange: this.state.H2Hchallange
            },
        });
    }
    goToTourDetail = (item) => {
        if (WSManager.loggedIn()) {
            this.props.history.push({
                pathname: '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/dfs-tournament-detail/' + item.tournament_id,
                state: {
                    tourId: item.tournament_id,
                    completedItem: item.status == 3 ? true : false
                }
            })
        }
        else {
            this.props.history.push({ pathname: '/signup' })
        }
    }
    createLineup = (CollectionData) => {
        if (WSManager.loggedIn()) {
            if (CollectionData) {
                // ✅ [4] Initiate team creation using the "Create Team" button.
                const { userData } = this.state
                const totalTeams = Number(userData.team) + Number(userData['2nd_team'])

                let urlParams = '';
                if (Constants.SELECTED_GAMET != Constants.GameType.MultiGame || (Constants.SELECTED_GAMET == Constants.GameType.MultiGame && CollectionData.match_list.length == 1)) {
                    let dateformaturl = Utilities.getFormatedDateTime(CollectionData.season_scheduled_date);
                    dateformaturl = new Date(dateformaturl);
                    let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
                    let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
                    dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();
                    if (CollectionData.home) {
                        urlParams = CollectionData.home + "-vs-" + CollectionData.away + "-" + dateformaturl;
                    }
                    else {
                        urlParams = Utilities.replaceAll(CollectionData.collection_name, ' ', '_')
                        urlParams = urlParams + "-" + dateformaturl;
                    }
                }
                else {
                    urlParams = Utilities.replaceAll(CollectionData.collection_name, ' ', '_')
                }
                ls.set('showMyTeam', 1)
                let mdata = CollectionData.match_list[0]
                delete mdata['is_tournament'];
                let LBData = { ...CollectionData, ...mdata, totalTeams: totalTeams }
                this.props.history.push({ pathname: '/lineup/' + urlParams, state: { FixturedContest: CollectionData, LobyyData: LBData, from: 'MyTeams', isFromMyTeams: true, isFrom: "MyTeams", resetIndex: 1, current_sport: AppSelectedSport, isSecIn: this.state.isSecondInning, isPlayingAnnounced: CollectionData.playing_announce, isCNT: true } })
            }
        } else {
            setTimeout(() => {
                this.props.history.push({ pathname: '/signup' })
                Utilities.showToast(AppLabels.Please_Login_Signup_First, 3000);
            }, 10);
        }
    }
    goToPreviousTeam = (e) => {
        e.stopPropagation();
        e.preventDefault();
        this.props.history.push({
            pathname: `/${AppSelectedSport}/previous-teams/${this.state.LobyyData.collection_master_id}`,
            state: { LobyyData: this.state.LobyyData, FixturedConData: this.state.FixturedConData, TeamsList: this.state.TeamsList, userData: this.state.userData, myTeamCount: this.state.myTeamCount, isTeamSelection: this.state.isTeamSelection, weekId: this.state.weekId, isSecIn: this.state.isSecIn, isPlayingAnnounced: this.state.isPlayingAnnounced }
        })
    }
    gotoBack = () => {
        if (this.state.isTeamSelection) {
            ls.set('fix-height', false);
            ls.set('joinContestData', '');
            this.setState({
                activeContestTab: 0,
                FixturedConData: '',
                gotoMyT: '',
                joinTeams: [],
                isTeamSelection: false,
            })
        } else {
            this.props.history.goBack();
        }
    }
    resize() {
        this.setState({ innerWidthFx: window.innerWidth <= 1000 });
    }
    ConfirmationModalInit = () => {
        const { LobyyData, FixtureData, isSecondInning, userTeamListSend, lineup_master_idArray } = this.state
        const fd = this.getFixtureModalData();
        eventEmitter.emit('initConfirmationModal', {
            fixture_data: LobyyData,
            contest_data: fd,
            isSecIn: isSecondInning,
            TeamListProps: userTeamListSend,
            is_from: 'contestList',
            callback: 'contestListEvent',
            selectedLineUps: lineup_master_idArray,
            selectedLineUp: this.state.lineup_master_id
        });
    }
    isShowBottomView = () => {
        const { showH2H, isSecondInning, FixturedDetail, isDFSMulti, activeContestTab, userTeamListSend } = this.state;
        let showDFSMulti = isDFSMulti && FixturedDetail && FixturedDetail.season_game_count > 1
        if (WSManager.loggedIn() && Utilities.getMasterData().private_contest == '1' &&
            !showH2H && !isSecondInning && Constants.SELECTED_GAMET == Constants.GameType.DFS && !showDFSMulti) {
            return true;
        } else if (activeContestTab == 0 && userTeamListSend.length < parseInt(Utilities.getMasterData().a_teams)) {
            return true;

        } else {
            return false;
        }
    }
    isAllBottomBtn = () => {
        const { showH2H, isSecondInning, FixturedDetail, isDFSMulti, activeContestTab, userTeamListSend } = this.state;
        let showDFSMulti = isDFSMulti && FixturedDetail && FixturedDetail.season_game_count > 1;
        return false
        return activeContestTab == 0 && userTeamListSend.length < parseInt(Utilities.getMasterData().a_teams) && WSManager.loggedIn() && Utilities.getMasterData().private_contest == '1' && !showH2H && !isSecondInning && Constants.SELECTED_GAMET == Constants.GameType.DFS && !showDFSMulti

    }
    openPopup = () => {
        this.setState({ isVisible: true });
    };
    closePopup = () => {
        this.setState({ isVisible: false });
    };
    toggleSlide = () => {
        const container = this.containerRef.current;

        if (!this.state.isVisible) {
            container.classList.add("ol-active");
            container.style.height = "auto";
            this.setState((prevState) => ({ isVisible: !prevState.isVisible }));
        } else {
            const height = container.scrollHeight;
            container.style.height = `${height}px`; // set current height
            requestAnimationFrame(() => {
                container.style.height = "0px"; // trigger transition
            });

            const onTransitionEnd = () => {
                container.classList.remove("ol-active");
                container.removeEventListener("transitionend", onTransitionEnd);
            };

            container.addEventListener("transitionend", onTransitionEnd);

            // Optional fallback timeout (e.g., in case transitionend doesn't fire)
            setTimeout(() => {
                container.classList.remove("ol-active");
                this.setState((prevState) => ({ isVisible: !prevState.isVisible }));
            }, 500); // slightly more than your CSS transition duration
        }


    };
    scrollToGroup = (group_id) => {
        if (this.groupRefs[group_id] && this.groupRefs[group_id].current) {
            const element = this.groupRefs[group_id].current;
            const rect = element.getBoundingClientRect();
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            const offsetTop = rect.top + scrollTop;
            const offset = 150;
            window.scrollTo({
                top: offsetTop - offset,
                behavior: "smooth"
            });
        }
        this.toggleSlide();
    };
    scrollToGroupH2h = () => {
        let selectedContestId = sessionStorage.getItem('lastSelectedContestId');
        const isInvalidId =
            !selectedContestId ||
            selectedContestId === 'undefined' ||
            selectedContestId === 'null';

        if (this.h2hRef.current && isInvalidId) {
            const element = this.h2hRef.current;
            const rect = element.getBoundingClientRect();
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            const offsetTop = rect.top + scrollTop;
            const offset = 150;
            window.scrollTo({
                top: offsetTop - offset,
                behavior: "smooth"
            });
        }
        this.toggleSlide();
    };

    showEntriesLeft = (contest, totalJoined, plusConfig) => {
        const contestFinalSize = (contest.guaranteed_prize == "4" && (Number(contest.size) <= Number(contest.total_user_joined))) ? plusConfig.max_size : contest.size;
        const spotsLeft = contestFinalSize - contest.total_user_joined;
        return spotsLeft ? Utilities.numberWithCommas(spotsLeft) : 0
    }

    progressBarDisplay = (isPinned, ContestDisabled, fixturedContestData, contest, plusConfig, progressSmall) => {
        return <div className={`progress-bar-default display-table-cell v-mid strip-progress-rgt ${isPinned ? "pinned" : ""} ${(progressSmall && window.innerWidth > 550) ? " d-none" : ""}`}
            onClick={
                ((event) => {
                    event.stopPropagation();
                    event.preventDefault();
                    if (!ContestDisabled)
                        this.setState({ fixturedContestData: fixturedContestData }, () => {
                            globalThis.ContestDetailShow(contest, 3, event)
                        })
                }
                )
            }>
            <div className="progress-bar-value" >
                {
                    <><span className="total-entries">{this.showEntriesLeft(contest, contest.total_user_joined ,plusConfig)} {progressSmall ? <>{' ' + AL.LEFT}</> : <>{' ' + AppLabels.SPOTS_LEFT}</>}</span>
                        <span className="min-entries">{Utilities.numberWithCommas((contest.guaranteed_prize == "4" && Number(contest.size) <= Number(contest.total_user_joined)) ? plusConfig.max_size : contest.size)}{" " + AppLabels.SPOTS} </span></>
                }
            </div>
            <ProgressBar now={this.ShowProgressBar(contest.total_user_joined, contest.size)} className={parseInt(contest.total_user_joined) >= parseInt(contest.minimum_size) ? '' : 'danger-area'} />
        </div>
    }
    GPlusPopup = (e, contest) => {
        e.stopPropagation();
        this.setState({
            showGPlusModal: true,
            GPlusData: contest,
            tagGplusName : ''
        })
    }

    hideGPlusModalFn = (text, contest, e) => {
        this.setState({
            showGPlusModal: false
        })
        if (text == "check" || this.state.tagGplusName == "gPlus") {
            globalThis.ContestDetailShow(contest, 1, e)
        }
    }

    render() {
        var {
            showContestDetail,
            userTeamListSend,
            LobyyData,
            showSharContestModal,
            activeTab,
            showLoadMore,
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
            TotalTeam,
            isSecondInning,
            showSecInnigM,
            showRookieM,
            allowH2HChallenge,
            showH2H,
            showOppData,
            showH2hModal,
            lineup_master_idArray,
            isDFSMulti,
            aadharData,
            showRookieHTP,
            sort_field,
            filterAppliedCount,
            filterApply,
            sortAppliedCount,
            showTourLeadModal,
            DFSTourEnable,
            pinTournament,
            SecondInningFixtures,
            h2hPosting,
            merchandiseData,
            filteredTournamentContests,
            showGPlusModal,
            GPlusData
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

        let showMyTeamBtn = true;
        let FixtureData = this.getFixtureModalData();
        if (this.props.location.state && this.props.location.state.from == 'MyTeams' && this.state.lineup_master_id != '' && lineup_master_idArray && lineup_master_idArray.length > 0) {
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
        let showDFSMulti = isDFSMulti && FixturedDetail && FixturedDetail.season_game_count > 1
        let bn_state = localStorage.getItem('banned_on')
        let geoPlayFree = localStorage.getItem('geoPlayFree')
        let is_tour_game = LobyyData && LobyyData.is_tour_game == 1 ? true : false;
        let tourContestData = this.props && this.props.history && this.props.history.location && this.props.history.location.state && this.props.history.location.state.FixturedContest
        let lobMatchList = this.state.LobyyData && this.state.LobyyData.match_list && this.state.LobyyData.match_list[0]
        var tabL = this.state.windowWidth / ContestTabList.length;
        var tabLVal = 125;
        const h2hProps = {
            H2hModalShow: this.H2hModalShow,
            goToDetail: this.goToDetail,
            c_name: this.state.c_name,
            e_fees: this.state.e_fees,
            item: this.state.contdet,
            getPrizeAmount: this.getPrizeAmount,
            h2hPosting: h2hPosting
        }

        return (
            <>
                <div className={`page-title-block mt-3 ${isResponsiveModule(1)}`}>
                    <button className='btn btn-back-custom btn-rounded' onClick={() => this.hideMatchPassedModal()}><Trans>Back</Trans></button>
                    {
                        !_isEmpty(LobyyData) &&
                        <>
                            <div className="page-name fixture-details">
                                {
                                    LobyyData.match_list && LobyyData.match_list.length > 1 ?
                                        <img src={Images.MULTIGAME_IMG_IC} alt='' />
                                        :
                                        (LobyyData.is_tour_game == '1' ? <></> : <LazyImage src={(isSecondInning || (LobyyData.creator && LobyyData.creator.length > 0)) ? Utilities.teamFlagURL(LobyyData.match_list[0].home_flag) : Utilities.teamFlagURL(LobyyData.home_flag ? LobyyData.home_flag : LobyyData.match_list[0].home_flag)} alt='' />)
                                }
                                <div className='page-name-inner'>
                                    {
                                        (LobyyData.is_tour_game == '1') || (LobyyData.match_list && LobyyData.match_list.length > 0) ?
                                            LobyyData.collection_name : `${LobyyData.home} vs ${LobyyData.away}`}
                                    {
                                        LobyyData.match_list && LobyyData.match_list.length > 1 &&
                                        <div className="page-name-multi">
                                            <span>{LobyyData.match_list.length} {AppLabels.GAMES}</span>
                                        </div>
                                    }
                                </div>
                                {
                                    LobyyData.match_list && LobyyData.match_list.length == 1 && LobyyData.is_tour_game != 1 &&
                                    <LazyImage src={(isSecondInning || (LobyyData.creator && LobyyData.creator.length > 0)) ? Utilities.teamFlagURL(LobyyData.match_list[0].away_flag) : Utilities.teamFlagURL(LobyyData.away_flag ? LobyyData.away_flag : LobyyData.match_list[0].away_flag)} />
                                }
                            </div>
                            <div className={`head-schedule-date line ${isSecondInning ? 'scnd-inn' : ''}`}>
                                {
                                    LobyyData && !isSecondInning &&
                                    <Timer isHeader={true} date={LobyyData.season_scheduled_date} />
                                }
                                {
                                    isSecondInning &&
                                    <CountdownTimer deadlineTimeStamp={convertToTimestamp(this.state.LobyyData['2nd_inning_date'])} />
                                }
                            </div>
                        </>
                    }
                    <div className="main-action-wrap">
                        {Utilities.getMasterData().private_contest != 0 && !isSecondInning && <a href='' onClick={(e) => this.goToPrivateContest(bn_state, geoPlayFree, e)}>{AppLabels.CREATE_PRIVATE_CONTEST}</a>}
                        {
                            <a className={`${Utilities.getMasterData().private_contest == 0 ? "none-line" : ''}`} href='' onClick={(e) => this.openRulesModal(e)}>
                                {AppLabels.SCORING_RULES}
                            </a>
                        }
                        {
                            (isSecondInning || Constants.SELECTED_GAMET == Constants.GameType.MultiGame || showDFSMulti) &&
                            <a href onClick={(e) => isSecondInning ? this.setState({ showSecInnigM: true }) : this.CollectionInfoShow(e)}>
                                {AppLabels.HOW_TO_PLAY_FREE}
                            </a>
                        }
                    </div>
                </div>
                <div {...{ className: `contest-listing-container responsive-container ${isResponsiveModule(1)}` }}>
                    <div className="left-column">
                        {Utilities.getMasterData().a_free_to_play == "0" && this.state.activeContestTab != '3'
                            &&
                            (this.state.totalContestCount > 0)
                            ? <DFSContestlistFilter
                                {...this.props}
                                isSecIn={isSecondInning}
                                FitlerOptions={FitlerOptions}
                                hideFilter={this.hideFilter}
                                clearFilter={this.clearAllFilter}
                                filterContestList={this.filterContestListFilter}
                                contestLength={this.state.FixturedPinContest.length + this.state.sortContestList.length}
                                isFilterShow={this.state.activeContestTab == 0}
                                totalContestCount={this.state.totalContestCount}
                                desktopFilter={this.state.desktopFilter}
                            />
                            :
                            isResponsiveModule(1) ?
                                <div className={`no-tour-box visible-desktop ${isResponsiveModule(1)}`}>
                                    <LobbyAdSlider />
                                </div>
                                : ''
                        }
                        <div {...{ className: `visible-desktop ${isResponsiveModule(1)}` }}>
                            {
                                DFSTourEnable && pinTournament && pinTournament.tournament_id &&
                                <div className={`lobby-tour-sec tour-sec ${SecondInningFixtures.length > 0 ? ' pt0' : ''}`}>
                                    <div className="top-section-heading md spc-none">
                                        {AppLabels.DFS_TOURNAMENT}
                                        <a href onClick={() => this.showTourList()}>{AppLabels.VIEW} {AppLabels.All}</a>
                                    </div>
                                    <NDFSTourCard item={pinTournament} goToDetail={this.goToTourDetail} />
                                </div>
                            }
                        </div>
                        <QrBox />
                    </div>
                    <div className="right-column">
                        <div className={`web-container contest-listing-web-conatiner ${this.state.activeContestTab == 2 ? '  ' : ''} ${isResponsiveModule(1)} header-margin minus-header-height ${((activeContestTab == 1 && this.state.myContestListData && this.state.myContestListData.contest.length > 0) || (activeContestTab == 2 && this.state.isTeamSelection) || (activeContestTab == 0 && ((this.state.H2Hchallange && this.state.H2Hchallange.length > 0) || ((FixturedContest.length > 0 || FixturedPinContest.length > 0) || sortContestList.length > 0)))) ? ' bg-common-white ' : 'bg-common-color-cricjam'} contest-listing-new ML-contest-listing ` + (Constants.DARK_THEME_ENABLE ? ' DT-tranparent' : '') + (filterApply && (filterAppliedCount != 0 || sortAppliedCount != 0) ? "bg-white" : "")}>
                            <Helmet titleTemplate={`${MetaData.template} | %s`}>
                                <title>{MetaData.contestListing.title}</title>
                                <meta name="description" content={MetaData.contestListing.description} />
                                <meta name="keywords" content={MetaData.contestListing.keywords}></meta>
                            </Helmet>
                            <CustomHeader
                                LobyyData={LobyyData}
                                ref={(ref) => this.headerRef = ref}
                                HeaderOption={{
                                    ...HeaderOption, isAllowLeftAlignContent: false, notification: this.state.isTeamSelection ? true : false, isShowWallet: this.state.isTeamSelection ? false : true, contestWallet: this.state.isTeamSelection ? false : true, isMultiDFS: (showDFSMulti || Constants.AppSelectedSport == SportsIDs.tennis || Constants.AppSelectedSport == SportsIDs.golf) ? true : false, createTeamButton: this.state.isTeamSelection,
                                    customTitle: this.state.isTeamSelection ? AppLabels.SELECT_TEAM : '', isWallet: (Utilities.getMasterData().a_free_to_play == "1" || Utilities.getMasterData().coin_only == "1") ? true : false
                                }}
                                {...this.props}
                                isHSI={isSecondInning}
                                isFromJoin={this.state.isTeamSelection}
                                showLobbyFitlers={this.showFilter}
                                backFromSelection={() => {
                                    ls.set('fix-height', false);
                                    ls.set('joinContestData', '');
                                    this.setState({
                                        activeContestTab: 0,
                                        FixturedConData: '',
                                        gotoMyT: '',
                                        joinTeams: [],
                                        isTeamSelection: false,
                                    })
                                    if (this.props.location && this.props.location.state && this.props.location.state.myContestItem) {
                                        this.props.history.goBack();
                                    }
                                }}
                                goToCreateNewTeam={() => this.createLineup(LobyyData)}
                            />
                            {/* <PullToRefresh onRefresh={this.handleRefresh} pullingContent="" refreshingContent={<div className='pull-loader-cont'><div className="pull-loader"></div></div>}> */}
                            {
                                <FilterNew
                                    {...this.props}
                                    isSecIn={isSecondInning}
                                    FitlerOptions={FitlerOptions}
                                    hideFilter={this.hideFilter}
                                    filterContestList={this.filterContestListFilter}></FilterNew>
                            }

                            <div style={LobyyData.ldb == '1' ? { marginTop: 84 } : {}} className={` clist ${isResponsiveModule(1)}` + ((activeContestTab == "0" && filterApply && (filterAppliedCount != 0 || sortAppliedCount != 0)) ? " top-space-manange-filter " : activeContestTab == "0" ? " top-space-manange-multi " : !this.state.isTeamSelection ? " top-space-manange " : "") + ((filterApply && (filterAppliedCount != 0 || sortAppliedCount != 0)) ? " bg-white" : '') + (Constants.SELECTED_GAMET == Constants.GameType.MultiGame ? ' webcontainer-MT' : '')}>
                                {
                                    Constants.SELECTED_GAMET == Constants.GameType.MultiGame &&
                                    <CollectionSlider
                                        Fixtured={FixturedDetail}
                                        collectionInfo={true}
                                        isFrom={"ContestListing"}
                                        CollectionInfoShow={() => this.CollectionInfoShow()}
                                    />
                                }
                                {
                                    showDFSMulti &&
                                    <div className={`sliderr-multi ${activeContestTab == '1' ? 'back-white' : ''}`}>
                                        <Slider {...settingsMulti}>
                                            {
                                                _.map(FixturedDetail.match_list, (item, idx) => {
                                                    return (
                                                        <MultiFixtureCard item={item} msterId={this.props.match.params.collection_master_id} week_id={this.state.weekId} />
                                                    );
                                                })
                                            }
                                        </Slider>
                                    </div>
                                }
                                {
                                    LobyyData.match_list
                                    &&
                                    LobyyData.match_list.length >= 1 &&
                                    <>
                                        <div style={{ display: 'none' }} className={`primary-overlay ${isResponsiveModule(1)}` + (LobyyData.ldb == '1' ? ' ldb' : '')}>
                                            {
                                                LobyyData.match_list
                                                &&
                                                LobyyData.match_list.length <= 1 && LobyyData.ldb == '1'
                                                &&
                                                <div className="ldb-strip primary" onClick={() => this.showLeaderboardModal()}>
                                                    <i className="icon-leaderboard" /><span>{AppLabels.LEADERBOARD} {AppLabels.AVAILABLE}</span>
                                                </div>
                                            }
                                        </div>
                                        <div className="fantasy-rules-sec" style={{ display: 'none' }}>
                                            {
                                                isSecondInning ?
                                                    <span className="text-uppercase">
                                                        {AppLabels.SEC_INNING}{" • "}<MomentDateComponent data={{ date: LobyyData.season_scheduled_date, format: "D MMM" }} />
                                                    </span>
                                                    :
                                                    <span className="text-uppercase">
                                                        {Constants.SELECTED_GAMET == Constants.GameType.DFS && !showDFSMulti ?
                                                            AppLabels.DAILY_FANTASY :
                                                            (Constants.SELECTED_GAMET == Constants.GameType.MultiGame || showDFSMulti) ?
                                                                AppLabels.MULTIGAME : AppLabels.DAILY_FANTASY
                                                        }
                                                    </span>
                                            }
                                            {!isSecondInning && <a href
                                                onClick={(e) => this.openRulesModal(e)}
                                            >
                                                <i className="icon-file"></i>
                                                {AppLabels.RULES}
                                            </a>}
                                            {
                                                (isSecondInning || Constants.SELECTED_GAMET == Constants.GameType.MultiGame || showDFSMulti) &&
                                                <a href
                                                    onClick={(e) => isSecondInning ? this.setState({ showSecInnigM: true }) : this.CollectionInfoShow(e)}
                                                >
                                                    {AppLabels.RULES}
                                                </a>
                                            }
                                        </div>
                                    </>
                                }
                                {LobyyData && LobyyData.custom_message != '' && LobyyData.custom_message != null &&
                                    <div className="">
                                        <Alert variant="warning" className="alert-warning msg-alert-container border-radius-0 msg-alert-custom">
                                            <div className="msg-alert-wrapper">
                                                <span className=""><LazyImage className="img-fluid ic-megaphone" src={Images.MEGAPHONE_ICON_IMG} alt="" /></span>
                                                <span>{LobyyData.custom_message}</span>
                                            </div>
                                        </Alert>
                                    </div>
                                }
                                {!this.state.isTeamSelection &&
                                    <div className={`tab-group-responsive tab-group-responsive-new ${isResponsiveModule(1)}`}>
                                        <div className={`tab-group tab-group-new ${isResponsiveModule(1)} ` + (this.isGuru() ? ' tab-group-slider' : '')}>
                                            <ul>
                                                {
                                                    ContestTabList && _Map(ContestTabList, (item, idx) => {
                                                        if (activeContestTab == item.value) {
                                                            activeSTIDx = idx;
                                                        }
                                                        return (
                                                            <li key={item.value + idx}
                                                                className={activeContestTab == item.value ? 'active' : ''} onClick={(e) => this.handleTab(e, item.value)}>
                                                                <a>{item.label} {item.value != 0 && item.value != 3 && <span>({item.value == 1 ? myContestCount : item.value == 2 && myTeamCount})</span>}
                                                                    {item.value == 3 && <span className='guru-tab-span'>{AppLabels.NEW} </span>}
                                                                </a>
                                                            </li>
                                                        )
                                                    })
                                                }
                                                <span style={{ width: tabL > tabLVal ? tabLVal : 'calc(100% / ' + ContestTabList.length + ')', left: 'calc(' + (100 / ContestTabList.length * activeSTIDx) + '%' + (tabL > tabLVal ? (' + ' + ((tabL - tabLVal) / 2) + 'px)') : ')') }} className="active-nav-indicator con-list"></span>
                                            </ul>
                                        </div>
                                        <div className={`tab-group-mobile ${isResponsiveModule(1)} ` + (this.isGuru() ? ' ' : '')}>
                                            <ul>
                                                {
                                                    ContestTabList && _Map(ContestTabList, (item, idx) => {
                                                        if (activeContestTab == item.value) {
                                                            activeSTIDx = idx;
                                                        }
                                                        return (
                                                            <li key={item.value + idx}
                                                                className={activeContestTab == item.value ? 'active' : ''} onClick={(e) => this.handleTab(e, item.value)}>
                                                                <a href>{item.label} {item.value != 0 && item.value != 3 && <span>{item.value == 1 && myContestCount > 0 ? "(" + myContestCount + ")" : myTeamCount > 0 && item.value == 2 && "(" + myTeamCount + ")"}</span>}
                                                                    {item.value == 3 && <span className='guru-tab-span'>{AppLabels.NEW} </span>}
                                                                </a>
                                                            </li>
                                                        )
                                                    })
                                                }
                                                <span style={{ width: tabL > tabLVal ? tabLVal : 'calc(100% / ' + ContestTabList.length + ')', left: 'calc(' + (100 / ContestTabList.length * activeSTIDx) + '%' + (tabL > tabLVal ? (' + ' + ((tabL - tabLVal) / 2) + 'px)') : ')') }} className="active-nav-indicator con-list"></span>
                                            </ul>
                                        </div>
                                        {isResponsiveModule() && window.innerWidth > 550 &&
                                            <div className='d-flex'>
                                                {
                                                    this.state.activeContestTab == 2 && this.state.weekId > 1 &&
                                                    <div className="previous-team-button mr-3" onClick={(e) => this.goToPreviousTeam(e)}>
                                                        <div className="">{AppLabels.YOUR_PREVIOUS_TEAM}</div>
                                                    </div>
                                                }
                                                <div onClick={(e) => this.createLineup(LobyyData)} className={"btn btnStyle btn-rounded-solid" + (showH2H ? ' disabled' : '') + ((bn_state == 1 || bn_state == 2) ? '  geo-disabled' : '')}>
                                                    <span className="text-uppercase">{AppLabels.CREATE_NEW_TEAM}</span>
                                                </div>
                                            </div>
                                        }

                                    </div>}
                                <div className='team-popup-outer'>
                                    <>
                                        <div onClick={this.toggleSlide} className={`modalOverlay ${this.state.isVisible ? "modalOverlayOpen" : ""}`} />
                                        <div ref={this.containerRef} className="animated-box">
                                            <div className='contest-popup-container'>
                                                {
                                                    Utilities.getMasterData().private_contest != 0 &&
                                                    <div className="contest-join-container contest-join-container-create">
                                                        <div className="contest-join-view" onClick={(e) => this.goToPrivateContest(bn_state, geoPlayFree, e)}><i className='icon-plus-circled' /> Create A Contest</div>
                                                        <div className="contest-arrow"><i className='icon-light-arrow' /></div>
                                                    </div>}
                                                <div className={`contest-join-container ${Utilities.getMasterData().private_contest == 0 ? " contest-join-container-create" : ""}`}>
                                                    <div className="contest-join-view" onClick={() => this.props.history.push({ pathname: "/private-contest" })}><i className='icon-code-ic' /> Enter Contest Code</div>
                                                    <div className="contest-arrow"><i className='icon-light-arrow' /></div>
                                                </div>
                                                {FixturedContest.length > 0 && <div className="contest-categories">
                                                    <div className="contest-category-text">Contest Categories</div>
                                                    {FixturedContest && FixturedContest.length > 0 && FixturedContest.map((item, idx) => {
                                                        return (
                                                            <>
                                                                {item.group_name != "Private Contest" && <div className="contest-listing-category" key={idx}>
                                                                    <div className="category-name"
                                                                        onClick={() => this.scrollToGroup(item.group_id)}
                                                                    >{item.group_name}</div>
                                                                    <div className="category-name">{item.contest_list && item.contest_list.length}</div>
                                                                </div>}
                                                            </>
                                                        )
                                                    })}
                                                    {allowH2HChallenge && this.state.H2Hchallange && this.state.H2Hchallange.length > 0 &&
                                                        <div className="contest-listing-category">
                                                            <div className="category-name"
                                                                onClick={this.scrollToGroupH2h}
                                                            >{AppLabels.H2H_CHALLENGE}</div>
                                                            <div className="category-name">{this.state.H2Hchallange && this.state.H2Hchallange.length}</div>
                                                        </div>
                                                    }
                                                </div>}

                                            </div>
                                        </div>
                                    </>
                                </div>
                                {activeContestTab == 0 && Utilities.getMasterData().a_free_to_play == "0" && ((this.state.FixturedPinContest.length + this.state.FixturedContest.length) > 3 || this.state.H2Hchallange && this.state.H2Hchallange.length >= 0) && <div className={`filter-menu-view ${isResponsiveModule(1)}`}>
                                    <div className="lft-part">
                                        <div className={`sports-prizepool-text o3 ${sort_field == 'entryFee' ? 'active' : ''}`} onClick={() => this.sortList('entryFee', (sort_field == "entryFee" ? this.state.sort_order == 'DESC' ? 'ASC' : 'DESC' : sort_field ? this.state.sort_order : this.state.sort_order == 'DESC' ? 'ASC' : 'DESC'))}>
                                            {AppLabels.ENTRY} {sort_field == 'entryFee' && <i className={`${this.state.sort_order == 'DESC' ? 'icon-arrow-up-ic' : 'icon-arrow-down-ic'}`} />}
                                        </div>
                                        <div className={`sports-prizepool-text o1`}>{AppLabels.WINNINGS}</div>
                                        <div className={`sports-prizepool-text o2 ${sort_field == 'spots' ? 'active' : ''}`} onClick={() => this.sortList('spots', (sort_field == "spots" ? this.state.sort_order == 'DESC' ? 'ASC' : 'DESC' : sort_field ? this.state.sort_order : this.state.sort_order == 'DESC' ? 'ASC' : 'DESC'))}>
                                            {AppLabels.SPOTS} {sort_field == 'spots' && <i className={`${this.state.sort_order == 'DESC' ? 'icon-arrow-up-ic' : 'icon-arrow-down-ic'}`} />}
                                        </div>
                                        <div className={`sports-prizepool-text o0 ${sort_field == 'prizePool' ? 'active' : ''}`} onClick={() => this.sortList('prizePool', (sort_field == "prizePool" ? this.state.sort_order == 'DESC' ? 'ASC' : 'DESC' : sort_field ? this.state.sort_order : this.state.sort_order == 'DESC' ? 'ASC' : 'DESC'))}>
                                            {AppLabels.PRIZE_POOL} {sort_field == 'prizePool' && <i className={`${this.state.sort_order == 'DESC' ? 'icon-arrow-up-ic' : 'icon-arrow-down-ic'}`} />}
                                        </div>
                                        <div className={`sports-prizepool-text o0 ${sort_field == 'winners' ? 'active' : ''}`} onClick={() => this.sortList('winners', (sort_field == "winners" ? this.state.sort_order == 'DESC' ? 'ASC' : 'DESC' : sort_field ? this.state.sort_order : this.state.sort_order == 'DESC' ? 'ASC' : 'DESC'))}>
                                            %{AppLabels.WINNERS} {sort_field == 'winners' && <i className={`${this.state.sort_order == 'DESC' ? 'icon-arrow-up-ic' : 'icon-arrow-down-ic'}`} />}
                                        </div>
                                    </div>
                                    <div className={`filter-icon-view filter-tabview ${isResponsiveModule(1)}`} onClick={() => this.showFilter()} >
                                        <i className='icon-filter-ic' />
                                        {
                                            filterAppliedCount != 0 &&
                                            <div className="red-dot-view" />
                                        }
                                    </div>
                                </div>}
                                <PullToRefresh isPullable={!!window.ReactNativeWebView} onRefresh={this.handleRefresh} pullingContent="" refreshingContent={<div className='pull-loader-cont'><div className="pull-loader"></div></div>}>
                                    <>
                                        {
                                            isLoading && activeContestTab == 2 ?
                                                <MyTeams isSecondInning={isSecondInning} LobyyData={this.state.LobyyData} history={this.props.history} handleTab={this.handleTab} showH2H={showH2H} myTeamCount={myTeamCount} TotalTeam={TotalTeam} joinTeams={this.state.joinTeams} isTeamSelection={this.state.isTeamSelection} FixturedConData={this.state.FixturedConData} userData={this.state.userData} isWeekGame={this.state.weekId} />
                                                :
                                                isLoading && activeContestTab == 1 ?
                                                    <MyContestList isSecondInning={isSecondInning} handleTab={this.handleTab} LobyyData={this.state.LobyyData} ContestDetailShow={this.ContestDetailShowFromMyContest} check={this.check} shareContest={this.shareContest.bind(this)} {...this.props} showTeam={this.showTeam.bind(this)} myContestCount={myContestCount} myContestListData={this.state.myContestListData} FixturedPinContest={this.state.FixturedPinContest} TotalTeam={TotalTeam} userData={this.state.userData} getPrizeForRank={this.getPrizeForRank} getPrizePer={this.getPrizePer} getPrizePerGplus={this.getPrizePerGplus} fixtureData={this.state.FixturedDetail} aadharData={this.state.aadharData} teamsList={this.state.TeamList} merchandiseData={merchandiseData} showDFSMulti={showDFSMulti} />
                                                    :
                                                    isLoading && activeContestTab == 3 ?
                                                        <GuruTabDetail history={this.props.history} FixturedContest={this.state.LobyyData} LobyyData={this.state.LobyyData} from={'MyTeams'} isFromMyTeams={true} isFrom={'MyTeams'} resetIndex={1} />
                                                        :
                                                        isLoading &&
                                                        <Row>
                                                            <Col sm={12}>
                                                                {
                                                                    WSManager.loggedIn() && Utilities.getMasterData().private_contest == '2' && !showDFSMulti && !isSecondInning &&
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
                                                                                            <div onClick={(e) => this.goToPrivateContest(bn_state, geoPlayFree, e)} className={"btn btnStyle btn-rounded small private-contest-btn" + ((bn_state == 1 || bn_state == 2) ? '  geo-disabled' : '')}>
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
                                                                                            <div onClick={(e) => this.goToPrivateContest(bn_state, geoPlayFree, e)} className={"btn btnStyle btn-rounded small private-contest-btn" + ((bn_state == 1 || bn_state == 2) ? '  geo-disabled' : '')}>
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
                                                                                            <div onClick={(e) => this.goToPrivateContest(bn_state, geoPlayFree, e)} className={"btn btnStyle btn-rounded small private-contest-btn" + ((bn_state == 1 || bn_state == 2) ? '  geo-disabled' : '')}>
                                                                                                <span className="text-uppercase">{AppLabels.CREATE_PRIVATE_CONTEST}</span>
                                                                                            </div>
                                                                                        </div>
                                                                                    </div>
                                                                                </ReactSlickSlider></Suspense>
                                                                            </div>
                                                                        }
                                                                    </React.Fragment>
                                                                }

                                                                <div className=''>
                                                                    {
                                                                        (this.state.sortContestList.length + this.state.FixturedPinContest.length) > 3 && filterApply && (filterAppliedCount != 0 || sortAppliedCount != 0) &&
                                                                        <div className={`filter-applied-sec filter-applied-sec-desktop ${(sortAppliedCount != 0 || filterAppliedCount != 0) ? 'mb10' : ''}`}>
                                                                            <div>{sortContestList.length} {AppLabels.CONTESTS}</div>
                                                                            <div className='flex-div'>
                                                                                {filterAppliedCount != 0 && <>{parseInt(filterAppliedCount)} {AppLabels.FILTERS} {AppLabels.APPLIED}</>}
                                                                                <a href onClick={() => this.clearAllFilter()}>{AppLabels.CLEAR}</a></div>
                                                                        </div>
                                                                    }
                                                                    {
                                                                        filterApply && (filterAppliedCount != 0 || sortAppliedCount != 0) &&
                                                                        <div className={`filter-applied-sec filter-applied-sec-mobile ${(sortAppliedCount != 0 || filterAppliedCount != 0) ? 'mb10' : ''}`}>
                                                                            <div className='contest-filter'>
                                                                                <div>{sortContestList.length} {AppLabels.CONTESTS}</div>
                                                                                <div className='flex-div'>
                                                                                    <>
                                                                                        {sort_field !== '' && (
                                                                                            <>
                                                                                                1 <Trans>Sort</Trans> {filterAppliedCount > 0 && '& '}
                                                                                            </>
                                                                                        )}
                                                                                        {filterAppliedCount > 0 && (
                                                                                            <>
                                                                                                {parseInt(filterAppliedCount)} <Trans>Filter</Trans>
                                                                                            </>
                                                                                        )}
                                                                                        {(sort_field !== '' || filterAppliedCount > 0) && ' ' + AppLabels.APPLIED}
                                                                                    </>

                                                                                </div>
                                                                            </div>
                                                                            <div className="clear-fliter-view" onClick={() => this.clearAllFilter()}>{AppLabels.CLEAR} <i className='icon-ot-cancel' /></div>
                                                                        </div>
                                                                    }
                                                                    {
                                                                        showH2H ?
                                                                            <div >
                                                                                {
                                                                                    this.state.H2HJoinedContestList && this.state.H2HJoinedContestList.length > 0 ?
                                                                                        <div>
                                                                                            <div className="top-section-heading">
                                                                                                {AppLabels.MY_H2H_CHALLENGES}
                                                                                                <a onClick={() => this.handleTab(1)} >{AppLabels.VIEW} {AppLabels.ALL}</a>
                                                                                            </div>
                                                                                            <H2HJoinedContestSlider
                                                                                                JoineContestData={this.state.H2HJoinedContestList}
                                                                                                getOpponentDetail={this.getOpponentDetail}
                                                                                            />
                                                                                        </div>
                                                                                        :
                                                                                        this.state.H2HBannerList && this.state.H2HBannerList.length > 0 &&
                                                                                        <div>
                                                                                            <H2HBannerSlider
                                                                                                BannerData={this.state.H2HBannerList}
                                                                                            />
                                                                                        </div>
                                                                                }
                                                                                <div className='upcoming-contest-title'>{AppLabels.UPCOMING_H2H_CHALLENGES}</div>
                                                                                <Row className='banner-c'>
                                                                                    {
                                                                                        this.state.LobyyData && this.state.LobyyData.is_h2h == 1 ?
                                                                                            _Map(this.state.H2Hchallange, (item, index) => {
                                                                                                return (
                                                                                                    <Col onClick={(event) => this.h2hGeoValidate(event, item, aadharData, bn_state)}
                                                                                                        className='col-container abc'
                                                                                                        key={index}
                                                                                                        sm={6}
                                                                                                    >
                                                                                                        <div className={'main-conatiner' + ((bn_state == 1 || bn_state == 2) ?
                                                                                                            (item.entry_fee > 0) ? ' geo-disabled' : ' ' : '')}>
                                                                                                            <div className='contanier-inner'>
                                                                                                                <i className={"icon-h2h-logo image-icon" + (item.status == 1 ? ' orange-c' : item.status == 2 ? ' blue-c' : item.status == 3 ? ' yellow-c' : item.status == 4 ? '' : '')}></i>

                                                                                                                <div className={"label-name" + (item.contest_title && item.contest_title != '' ? ' contest-title' : '')}>
                                                                                                                    {item.contest_title != '' ?
                                                                                                                        item.contest_title

                                                                                                                        :
                                                                                                                        <div>
                                                                                                                            {AppLabels.WIN} {' '}{this.getPrizeAmount(item, 1)}
                                                                                                                        </div>
                                                                                                                    }
                                                                                                                </div>
                                                                                                                <div className="entry-fee">
                                                                                                                    {
                                                                                                                        item.entry_fee > 0 ? ((item.prize_type == 1 || item.prize_type == 0 || item.prize_type == 2) ?
                                                                                                                            <React.Fragment>
                                                                                                                                {
                                                                                                                                    item.currency_type == 2 ?
                                                                                                                                        <img style={{ height: 15, width: 15, marginTop: -2 }} className="img-coin" alt='' src={Images.IC_COIN} />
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
                                                                                                    CENTER_IMAGE={Utilities.getbrandImg("DT_brand-logo.svg")}
CENTER_IMAGE_FALLBACK={DARK_THEME_ENABLE ? Images.DT_BRAND_LOGO_FULL : Images.NO_DATA_VIEW}
                                                                                                    MESSAGE_1={isFilterApplied ? AppLabels.NO_RESULT_FOUND_FILTER_1 : AppLabels.NO_FIXTURES_MSG1}
                                                                                                    MESSAGE_2={isFilterApplied ? AppLabels.NO_CONTEST_FOR_FILTER_2 : AppLabels.NO_FIXTURES_MSG3}
                                                                                                    BUTTON_TEXT={AppLabels.GO_BACK_TO_LOBBY}
                                                                                                    onClick={this.goBack}
                                                                                                />
                                                                                            </div>
                                                                                    }
                                                                                </Row>
                                                                                <div className={'bottom-conatiner' + (!WSManager.loggedIn() ? ' not-loged-in' : '')}>
                                                                                    <div className='inner-c'>
                                                                                        <div className='count-c'>
                                                                                            <div className='count-value'>{Utilities.getMasterData().h2h_data.climit}</div>
                                                                                            <div className='join-text'>{AppLabels.H2H_INFO1} {Utilities.getMasterData().h2h_data.climit} {AppLabels.H2H_INFO2}</div>
                                                                                        </div>
                                                                                        <div onClick={() => this.H2hModalShow()} className='whats-h-2-h'>{AppLabels.WHATS_H2H}</div>
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                            : <>
                                                                                {
                                                                                    this.state.isSecondInning &&
                                                                                    <div className="second-innings-box">
                                                                                        <div className="left-section">
                                                                                            <img src={Images.SECOND_INN_FLASH}></img>
                                                                                            <div className="innings-info">
                                                                                                <div className="innings-title">{AppLabels.SEC_INNING} <span className="icon-info" onClick={(e) => this.setState({ showSecInnigM: true })} ></span></div>
                                                                                                <div className="innings-subtitle">{AppLabels.SECOND_INNING_WIN_MORE}</div>
                                                                                            </div>
                                                                                        </div>
                                                                                        <div className="countdown-timer"><CountdownTimer deadlineTimeStamp={convertToTimestamp(this.state.LobyyData['2nd_inning_date'])} /></div>
                                                                                    </div>
                                                                                }
                                                                                {!this.state.isSecondInning && this.state.LobyyData['2nd_total'] && this.state.LobyyData['2nd_total'] > 0 ?
                                                                                    <div className="second-innings-strip">
                                                                                        <div className='rgt-scnd-inn'>
                                                                                            <img src={Images.SECOND_INN_FLASH}></img>
                                                                                            <div className="title">{AppLabels.SEC_INNING}</div>
                                                                                        </div>
                                                                                        <div className='divider'></div>
                                                                                        <div className='lft-scnd-inn'>
                                                                                            <div className="subtitle">{AppLabels.SECOND_INNING_WIN_MORE}</div>
                                                                                            <div className="icon-info" onClick={(e) => this.setState({ showSecInnigM: true })} ></div>
                                                                                        </div>
                                                                                    </div>
                                                                                    : ""}
                                                                                <InfiniteScroll
                                                                                    dataLength={showGroupView ? FixturedContest.length : sortContestList.length}
                                                                                    pullDownToRefreshThreshold={300}
                                                                                    // refreshFunction={!showContestDetail && this.handleRefresh}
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
                                                                                        filteredTournamentContests &&
                                                                                        _Map(filteredTournamentContests, (contest, index) => {
                                                                                            let rookie_setting = Utilities.getMasterData().rookie_setting || '';
                                                                                            let isRookie = contest.group_id == rookie_setting.group_id;
                                                                                            if (isRookie) {
                                                                                                if (!this.state.user_rookie_dtl || !this.showRookieContest(this.state.user_rookie_dtl, rookie_setting)) {
                                                                                                    return ''
                                                                                                }
                                                                                            }
                                                                                            onlyRookieC = false;
                                                                                            return (
                                                                                                <div className={"contest-list-wrapper " + (filterAppliedCount == 0 && sortAppliedCount == 0 ? 'padding-contest-list-wrapper ' : '')} key={index} >
                                                                                                    {this.renderContestView({ index: index, contest: contest, isRookie: isRookie, merchandiseData: merchandiseData, userData: this.state.userData })}
                                                                                                </div>
                                                                                            )
                                                                                        })
                                                                                    }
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
                                                                                                <div className={"contest-list-wrapper contest-list-wrapper-pinned" + (filterAppliedCount == 0 && sortAppliedCount == 0 ? ' ' : '')} key={index} >
                                                                                                    {this.renderContestView({ index: index, contest: contest, isPinned: true, isRookie: isRookie, merchandiseData: merchandiseData, userData: this.state.userData })}
                                                                                                </div>
                                                                                            )
                                                                                        })
                                                                                    }
                                                                                    {Utilities.getMasterData().allow_gc == 1 && Constants.SELECTED_GAMET == Constants.GameType.DFS && this.state.LobyyData.is_gc == 1 && !is_tour_game &&
                                                                                        <div>
                                                                                            <div className='top-gc-tab'>
                                                                                                <div onClick={(event) => this.openGameCenter(event, this.state.LobyyData)} className='bg-game-center-container mt-3'>
                                                                                                    <div className='inner-view-live'>
                                                                                                        <div className="game-center-view">
                                                                                                            <div className='image-game-center'>
                                                                                                                <LazyImage className='home-img'
                                                                                                                    src={this.state.LobyyData.match_list && this.state.LobyyData.match_list[0].home_flag ?
                                                                                                                        Utilities.teamFlagURL(this.state.LobyyData.match_list && this.state.LobyyData.match_list[0].home_flag)
                                                                                                                        : (Utilities.teamFlagURL(tourContestData.home_flag) || Images.NODATA)} alt="" />
                                                                                                                <LazyImage className='away-img'
                                                                                                                    src={(this.state.LobyyData.match_list
                                                                                                                        && this.state.LobyyData.match_list[0].away_flag)
                                                                                                                        ?
                                                                                                                        Utilities.teamFlagURL(this.state.LobyyData.match_list
                                                                                                                            && this.state.LobyyData.match_list[0].away_flag) :
                                                                                                                        (Utilities.teamFlagURL(tourContestData.away_flag) || Images.NODATA)} alt=""
                                                                                                                />
                                                                                                            </div>
                                                                                                            <div className='responsive-view-cotainer'>
                                                                                                                <span className="go-to-game-center-text">{AppLabels.GO_TO_GAME_CENTER_FOR}</span>
                                                                                                                <span className="team-name">
                                                                                                                    {lobMatchList ? lobMatchList.home : tourContestData.home}
                                                                                                                    {" " + AppLabels.VS + " "}
                                                                                                                    {lobMatchList ? lobMatchList.away : tourContestData.away}
                                                                                                                </span>
                                                                                                            </div>
                                                                                                        </div>
                                                                                                        <div className='arrow-icon-container'>
                                                                                                            <i className="icon-arrow-right iocn-first"></i>
                                                                                                            <i className="icon-arrow-right iocn-second"></i>
                                                                                                            <i className="icon-arrow-right iocn-third"></i>
                                                                                                        </div>
                                                                                                    </div>
                                                                                                </div>
                                                                                            </div>
                                                                                        </div>
                                                                                    }
                                                                                    {showGroupView &&
                                                                                        <>
                                                                                            {_Map(FixturedContest, (group, idx) => {
                                                                                                let arrGroupList = [];

                                                                                                // Sort the full contest list first
                                                                                                const sortedContestList = [...group.contest_list].sort((a, b) => a.sort_order - b.sort_order);

                                                                                                // Handle "Read More" logic based on screen width and list length
                                                                                                if (sortedContestList.length > 2 && group.isReadMore === undefined && window.innerWidth < 550) {
                                                                                                    arrGroupList = sortedContestList.slice(0, 2); // show only first 2 contests
                                                                                                } else {
                                                                                                    arrGroupList = sortedContestList;
                                                                                                }
                                                                                                let rookie_setting = Utilities.getMasterData().rookie_setting || '';
                                                                                                let isRookie = group.group_id == rookie_setting.group_id;
                                                                                                if (isRookie) {
                                                                                                    if (!this.state.user_rookie_dtl || !this.showRookieContest(this.state.user_rookie_dtl, rookie_setting)) {
                                                                                                        return ''
                                                                                                    }
                                                                                                }
                                                                                                onlyRookieC = false;
                                                                                                if (!this.groupRefs[group.group_id]) {
                                                                                                    this.groupRefs[group.group_id] = React.createRef();
                                                                                                }
                                                                                                return (
                                                                                                    <>
                                                                                                        {
                                                                                                            <div
                                                                                                                ref={this.groupRefs[group.group_id]}
                                                                                                                className="contest-list-wrapper 3 xmt20" key={idx}>
                                                                                                                <div className={"contest-listing-card" + (group.group_id == 1 ? ' is-mega-contest' : '') + (showLoadMore && group.total > 2 ? ' more-contest-card' : '')}>
                                                                                                                    <div className='rookie-contest-view'>
                                                                                                                        <div className="contest-listing-card-header">
                                                                                                                            <div className="contest-name-heading">
                                                                                                                                {group.group_name}
                                                                                                                                {isRookie && <i onClick={() => this.setState({ showRookieM: true })} className="icon-info info-rookie" />}
                                                                                                                            </div>
                                                                                                                        </div>
                                                                                                                        {isRookie && <div className='htp-rookie-text' onClick={() => this.setState({ showRookieHTP: true })}>{AppLabels.How_to_Play}?</div>}
                                                                                                                    </div>
                                                                                                                    {
                                                                                                                        _Map(arrGroupList, (contest, index) => {
                                                                                                                            let banners = Utils.getMasterData().sponser_banner.filter(banner =>
                                                                                                                                banner.game_type_id == WSManager.getPickedGameTypeID() &&
                                                                                                                                (banner.sports_id == ls.get("selectedSports") || banner.sports_id == '0')
                                                                                                                            );
                                                                                                                            let matchingLeagueBanners = banners.filter(banner => LobyyData && LobyyData.league_id == banner.league_id);
                                                                                                                            return (
                                                                                                                                <>
                                                                                                                                    <div key={index} className={arrGroupList && arrGroupList.length > 1 ? ' margin-bottom-space' : ''}>
                                                                                                                                        {this.renderContestView({ index: index, contest: contest, isGroup: true, isRookie: isRookie, merchandiseData, userData: this.state.userData })}
                                                                                                                                        {
                                                                                                                                            matchingLeagueBanners && matchingLeagueBanners.length > 0 && idx == 0 && index == 0 &&
                                                                                                                                            <SponsorBanner from='cont-list' id={WSManager.getPickedGameTypeID()} LobyyData={LobyyData} />
                                                                                                                                        }
                                                                                                                                    </div>
                                                                                                                                </>
                                                                                                                            )
                                                                                                                        })
                                                                                                                    }
                                                                                                                    {group.contest_list.length > 2 && group.isReadMore == undefined && window.innerWidth < 550 &&
                                                                                                                        <div className={`text-center show-more-contest ${isResponsiveModule(1)}`} onClick={() => this.showDetail(group, idx)}>
                                                                                                                            {AppLabels.MORE_CONTEST}<i className="icon-arrow-down"></i>
                                                                                                                        </div>
                                                                                                                    }
                                                                                                                    {group.contest_list.length > 2 && group.isReadMore == true && window.innerWidth < 550 &&
                                                                                                                        <div className="text-center show-more-contest" onClick={() => this.hideDetail(group, idx)}>
                                                                                                                            {AppLabels.LESS_CONTEST}<i className="icon-arrow-up"></i>
                                                                                                                        </div>
                                                                                                                    }
                                                                                                                </div>
                                                                                                            </div>
                                                                                                        }
                                                                                                        {this.state.H2Hchallange && this.state.H2Hchallange.length > 0 && idx === 0 && !this.state.isSecondInning && (
                                                                                                            <div
                                                                                                                ref={this.h2hRef}
                                                                                                                className="contest-list-wrapper xmt20">
                                                                                                                <div className='' ref={this.h2hRef}>
                                                                                                                    <H2hCard {...h2hProps} />
                                                                                                                </div>
                                                                                                            </div>
                                                                                                        )}
                                                                                                    </>
                                                                                                );
                                                                                            })}
                                                                                        </>
                                                                                    }
                                                                                    {this.state.H2Hchallange && this.state.H2Hchallange.length > 0 && sortContestList && sortContestList.length == "0" && !this.state.isSecondInning && <div className="contest-list-wrapper xmt20 ">
                                                                                        <div className='' ref={this.h2hRef}>
                                                                                            <H2hCard {...h2hProps} />
                                                                                        </div>
                                                                                    </div>}
                                                                                    {
                                                                                        !showGroupView && _Map(sortContestList, (contest, index) => {
                                                                                            return (
                                                                                                <>
                                                                                                    <div className="contest-list-wrapper contest-list-wrapper-bottom xmt20 " key={index} >
                                                                                                        {this.renderContestView({ index: index, contest: contest })}
                                                                                                    </div>
                                                                                                    {this.state.H2Hchallange && this.state.H2Hchallange.length > 0 && index === 0 && !this.state.isSecondInning && (
                                                                                                        <div className="contest-list-wrapper xmt20 ">
                                                                                                            <div className='' ref={this.h2hRef}>
                                                                                                                <H2hCard {...h2hProps} />
                                                                                                            </div>
                                                                                                        </div>
                                                                                                    )}
                                                                                                </>
                                                                                            );
                                                                                        })
                                                                                    }
                                                                                    {
                                                                                        (this.state.H2Hchallange && this.state.H2Hchallange.length == 0 && ((FixturedContest.length == 0 || sortContestList.length == 0) && FixturedPinContest.length == 0 
                                                                                        && this.state.TournamentList.length == 0) || onlyRookieC) && !isListLoading &&
                                                                                        <NoDataView
                                                                                            BG_IMAGE={Images.no_data_bg_image}
                                                                                            CENTER_IMAGE={DARK_THEME_ENABLE ? Images.DT_BRAND_LOGO_FULL : Images.NO_DATA_VIEW}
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
                                                                            </>
                                                                    }
                                                                </div>
                                                            </Col>
                                                        </Row>
                                        }
                                    </>
                                </PullToRefresh>
                            </div>
                            {
                                WSManager.loggedIn() && isLoading && sort_field == "" && filterAppliedCount == 0 &&
                                <React.Fragment>
                                    {
                                        activeContestTab == 0 && this.isShowBottomView() &&
                                        // <div className={`outer-btm-new ${isResponsiveModule(1)}`}>
                                        //     <div className={`btn-bottm-sction ${!this.isAllBottomBtn() ? " btn-bottm-sction-dfs-contest" : ''}`}>
                                        //         <div className="cntst-txt" onClick={this.toggleSlide}><i className='icon-ic-trophy' />{AppLabels.CONTEST_TEXT}</div>
                                        //         {userTeamListSend.length < parseInt(Utilities.getMasterData().a_teams) && <div className="backslash-view"></div>}
                                        //         {userTeamListSend.length < parseInt(Utilities.getMasterData().a_teams) && <div onClick={() => this.redirectToMyTeams()} className="cntst-txt"><i className='icon-plus-circled' />{AppLabels.CREATE_TEAM}</div>}
                                        //     </div>
                                        // </div>
                                        <div className={`outer-btm-new ${isResponsiveModule(1)} ${this.state.showBottomBar ? '' : 'hide-bar'}`}>
                                            <div className={`btn-bottm-sction ${!this.isAllBottomBtn() ? "btn-bottm-sction-dfs-contest" : ''}`}>
                                                <div className="cntst-txt" onClick={this.toggleSlide}><i className='icon-ic-trophy' />{AppLabels.CONTEST_TEXT}</div>
                                                {userTeamListSend.length < parseInt(Utilities.getMasterData().a_teams) && <div className="backslash-view"></div>}
                                                {userTeamListSend.length < parseInt(Utilities.getMasterData().a_teams) && <div onClick={() => this.createLineup(LobyyData)} className="cntst-txt"><i className='icon-plus-circled' />{AppLabels.CREATE_TEAM}</div>}
                                            </div>
                                        </div>
                                    }
                                </React.Fragment>
                            }
                            {/* </PullToRefresh> */}
                            {showContestDetail &&
                                <ContestDetailModal
                                    profileShow={this.state.aadharData}
                                    IsContestDetailShow={showContestDetail}
                                    onJoinBtnClick={this.onSubmitBtnClick}
                                    IsContestDetailHide={this.ContestDetailHide}
                                    OpenContestDetailFor={this.state.FixtureData}
                                    activeTabIndex={activeTab}
                                    isSecIn={isSecondInning}
                                    LobyyData={this.state.LobyyData}
                                    aadharData={this.state.aadharData}
                                    fixturedContestData={this.state.fixturedContestData}
                                    {...this.props}
                                    isResponsive={isResponsiveModule()} />
                            }
                            {
                                showSharContestModal &&
                                <ShareContestModal
                                    IsShareContestModalShow={this.shareContestModalShow}
                                    IsShareContestModalHide={this.shareContestModalHide}
                                    FixturedContestItem={FixtureData}
                                    LobyyData={this.state.LobyyData}
                                    isResponsive={isResponsiveModule()} />
                            }
                            {
                                showOppData &&
                                <H2HOpponentDetailModal
                                    MShow={this.opponetModalShow}
                                    MHide={this.opponetModalHide}
                                    opponentData={this.state.oppData}
                                    isResponsive={isResponsiveModule()}
                                />
                            }
                            {
                                showH2hModal &&
                                <WhatIsH2HChallengeModal
                                    {...this.props} ModalData={{
                                        mShow: this.H2hModalShow,
                                        mHide: this.H2hModalHide,
                                        isResponsive: isResponsiveModule()
                                    }}
                                />
                            }
                            {
                                showCollectionInfo &&
                                <CollectionInfoModal
                                    IsCollectionInfoShow={showCollectionInfo}
                                    IsCollectionInfoHide={this.CollectionInfoHide}
                                    isResponsive={isResponsiveModule()}
                                    weekId={this.state.weekId}
                                />
                            }
                            {
                                showDAM &&
                                <DownloadAppBuyCoinModal
                                    hideM={this.hideDownloadApp}
                                    isResponsive={isResponsiveModule()}
                                />
                            }
                            {
                                showRulesModal &&
                                <RulesScoringModal MShow={showRulesModal} MHide={this.hideRulesModal} isResponsive={isResponsiveModule()} LobyyData={LobyyData} />
                            }
                            {
                                showTeamModal &&
                                <ShowMyAllTeams show={showTeamModal} hide={this.hideTeam} data={this.state.allTeamData} isResponsive={isResponsiveModule()} />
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
                            {showTourLeadModal &&
                                <TournamentLeaderboardModal
                                    {...this.props}
                                    showTourLeadModal={showTourLeadModal}
                                    closeMoreTour={this.closeMoreTour}
                                    TourFilter={this.state.TourFilterList}
                                    isResponsive={isResponsiveModule()}
                                />
                            }
                            {
                                showUJC &&
                                <UnableJoinContest
                                    showM={showUJC}
                                    hideM={this.hideUJC}
                                    isResponsive={isResponsiveModule()}
                                />
                            }
                            {this.state.tooltiOverLay &&
                                <div className="tooltip-view-second">
                                    {AppLabels.TOOLTIP_TEXT_SECOND_INNING}
                                </div>
                            }
                            {
                                ((Constants.SELECTED_GAMET == Constants.GameType.DFS) && activeContestTab == 0 &&
                                    (this.state.LobyyData && this.state.LobyyData['2nd_total'] && this.state.LobyyData['2nd_total'] > 0)
                                ) ?
                                    <div className="second-inning-view">
                                        {/* <img src={Images.SECOND_INNINIG_IMG} alt="" onClick={() => this.secondInningTooltip()} /> */}
                                    </div>
                                    : ''
                            }
                            {
                                showSecInnigM &&
                                <SecondIngFanRules
                                    {...this.props}
                                    mShow={showSecInnigM}
                                    mHide={() => this.setState({ showSecInnigM: false })}
                                    isResponsive={isResponsiveModule()}
                                />
                            }
                            {
                                showRookieM &&
                                <WhatIsRookieModal
                                    {...this.props}
                                    mShow={showRookieM}
                                    mHide={() => this.setState({ showRookieM: false })}
                                    isResponsive={isResponsiveModule()}
                                />
                            }
                            {
                                showRookieHTP &&
                                <RookieContestHTP
                                    {...this.props}
                                    mShow={showRookieHTP}
                                    mHide={() => this.setState({ showRookieHTP: false })}
                                    isResponsive={isResponsiveModule()}
                                />
                            }
                            {this.state.showMatchPassedModal && WSManager.loggedIn() && (!this.state.isSecondInning || this.props.location.state.LobyyData.second_innings_enable == false || this.props.location.state.LobyyData.is_2nd_inning != 1) &&
                                <DeadlinePassedModal
                                    MShow={this.state.showMatchPassedModal}
                                    MHide={this.hideMatchPassedModal}
                                />
                            }
                            {
                                showGPlusModal &&
                                <GuaranteedPlusModal
                                    MShow={showGPlusModal}
                                    MHide={this.hideGPlusModalFn}
                                    isResponsive={isResponsiveModule()}
                                    GPlusData={GPlusData}
                                    tagGplusName={this.state.tagGplusName}
                                />
                            }
                        </div >
                    </div>
                </div>
            </>
        )
    }
}
export default ContestListing;
