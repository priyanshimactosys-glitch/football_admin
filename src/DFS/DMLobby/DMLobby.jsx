import React, { lazy, Suspense } from 'react';
import PQueue from "p-queue/dist";
import { Row, Col, Button } from 'react-bootstrap';
import { getLobbyBanner, getLobbyFixtures, getMyLobbyFixtures, getDFSTLobbyTournament, getBannedStats, getUserAadharDetail, getUserXPCard } from "WSHelper/WSCallings";
import { NavLink } from "react-router-dom";
import { Utilities, _filter, _Map, BannerRedirectLink, parseURLDate, _isEmpty, convertToTimestamp, _includes, _uniqBy, isDateTimePast, _isUndefined, headerFitlerToggle, isResponsiveModule, _cloneDeep, _debounce, _split, _intersection } from 'Utilities/Utilities';
import { CollectionInfoModal, ContestDetailModal, RFHTPModal, DailyFantasyHTP, RulesScoringModal, SpotLightModal } from "Modals";
import CustomHeader from 'components/CustomHeader';
import ls from 'local-storage';
import Images from 'components/images';
import WSManager from "WSHelper/WSManager";
import FixtureContest from "DFS/FixtureContest";
import Filter from "components/filter";
import { AppLabels } from "helper/AppLabels";
import * as WSC from "WSHelper/WSConstants";
import * as Constants from "helper/Constants";
import { SportsIDs } from "JsonFiles";
import store from 'ReduxLib/store';
import { Trans } from 'react-i18next';
import LazyImage from 'LazyImage';
import { LobbyAdSlider } from 'Local/Components';
import PageHeadingBlock from 'Component/PageHeadingBlock';
import MetaComponent from 'Component/MetaComponent';
import { NoDataView, LobbyBannerSlider, LobbyShimmer } from 'Component/CustomComponent';
import { DMMultiCard, DMMyContestSlider } from "DFS/Component/DFSWithMultigame";
import NDFSTourCardLiveCompleted from 'Component/NewDFSTournament/NDFSTourCardLiveCompleted';
import { isTablet } from 'react-device-detect';
import { SportsNavigation } from 'Component/CustomComponent/ReactSlickSlider';
import PullToRefresh from 'react-simple-pull-to-refresh';
import { SetFantasyList } from 'JsonFiles/Sports';
const DFSHTPModal = lazy(() => import('DFS/Component/DFSTournament/DFSHTPModal'));
const ReactSlickSlider = lazy(() => import('Component/CustomComponent/ReactSlickSlider'));
var bannerData = {}
var settings = {
    touchThreshold: 10,
    infinite: false,
    slidesToScroll: 1,
    slidesToShow: isResponsiveModule(1) && !isTablet ? 3.15 :isTablet?2.13: isResponsiveModule(3)?(1.45):(1.2),
    initialSlide: 0,
    className: 'slide-lister',
    responsive: [
        {
            breakpoint: 500,
            settings: {
            }
        },
        {
            breakpoint: 360,
            settings: {
            }

        }
    ]
};
var tourSettings = {
    touchThreshold: 10,
    slidesToScroll: 1,
    slidesToShow: 1.6,
    initialSlide: 0,
    dots: false,
    arrows: false,
    infinite:false,
    variableWidth: false,
    ...(isResponsiveModule(1) ? {
                responsive: [
                    {
                        breakpoint: 1024, 
                        settings: {
                            slidesToShow: 1.1,
                        },
                    },
                ]
    } : {
        responsive: [
            {
                breakpoint: 550,
    
                settings: {
                    slidesToShow: 1.1,
                }
    
            },
        ]
    }),    
};
const Sports = SetFantasyList.getFantasyList()
export class DMLobby extends React.Component {
    
    constructor(props) {
        super(props);
        this.state = {
            OriginalContestList: [],
            ContestList: [],
            BannerList: [],
            ShimmerList: [1, 2, 3, 4, 5, 6],
            showContestDetail: false,
            FixtureData: '',
            isLoaderShow: false,
            isListLoading: false,
            offset: 0,
            MCOffset: 0,
            showLobbyFitlers: false,
            league_id: "",
            filterArray: [],
            sports_id: ls.get("selectedSports") || Constants.AppSelectedSport,
            showCollectionInfo: false,
            canRedirect: true,
            myContestData: [],
            hasMore: false,
            showCM: isResponsiveModule() ? false : true,
            CoachMarkStatus: ls.get('coachmark-dfs') ? ls.get('coachmark-dfs') : 0,
            showModalSequence: (ls.get('seqNo') && ls.get('seqNo') == '') ? true : false,
            filterLeagueList: [],
            showHTP: false,
            showShadow: false,
            DFSTourEnable: Utilities.getMasterData().a_dfst == 1 ? true : false,
            MerchandiseList: [],
            ismodeListLoad: false,
            SecondInningFixtures: [],
            onLoadCls: false,
            updatedLiveMatch: {},
            liveMatchCount: 0,
            dfsHTP: false,
            showDFSRulesModal: false,
            pinTournament: {},
            userTournament: {},
            load: false,
            premierLeagueData: [],
            premierLeagueDataMtor: [],
            fixture_match_list: {},
            fixture_map_item: {},
            userXPDetail: '',
            currentPath: this.props.location.pathname,
            showSlider: false,
            leaguePopup: false,
            activeSportsTab: '',
            AvaSports: []
        }
        this.onTabClick = _debounce(this.onTabClick.bind(this), 100);
        this.activeTabRef = React.createRef();
    }
    updatedLiveMatchList = (obj) => {
        let data = {};
        clearInterval(this.intervalLive);
        this.setState({ isLoading: false, updatedLiveMatch: {} })
        if (obj != null && obj != undefined && obj.length > 0) {
            let intrvalCount = 0
            this.intervalLive = setInterval(() => this.setState({ time: Date.now() }, () => {
                intrvalCount = intrvalCount + 1
                data = obj[intrvalCount - 1]
                this.setState({ updatedLiveMatch: {} }, () => {
                    this.setState({
                        updatedLiveMatch: data
                    })
                })
                if (obj.length == 1) {
                    clearInterval(this.intervalLive);
                } else if (intrvalCount >= obj.length) {
                    intrvalCount = 0
                }
            }), 3500);
        }
    }
    ContestDetailShow = (data) => {
        this.setState({
            showContestDetail: true,
            FixtureData: data
        });
    }
    ContestDetailHide = () => {
        this.setState({
            showContestDetail: false,
        });
    }
    getBannedStateList() {
        this.setState({
            isLoading: true
        })
        let bsList = ls.get('bslist');
        let bslistTime = ls.get('bslistTime');
        let minuts = bslistTime ? Utilities.minuteDiffValue(bslistTime) : 0;
        let hours = Math.floor(minuts / 60);
        if (bsList && hours < 2) {
            let Data = Utilities.getMasterData() || {};
            Data['banned_state'] = bsList;
            let banStates = Object.keys(Data.banned_state || {});
            Constants.setValue.setBanStateEnabled(banStates.length > 0);
            Utilities.setMasterData(Data);
            this.setState({
                isLoading: false
            })
        } else {
            let param = {
            }
            getBannedStats(param).then((responseJson) => {
                if (responseJson.response_code == WSC.successCode) {
                    let Data = Utilities.getMasterData();
                    Data['banned_state'] = responseJson.data;
                    let banStates = Object.keys(responseJson.data || {});
                    Constants.setValue.setBanStateEnabled(banStates.length > 0);
                    Utilities.setMasterData(Data);
                    ls.set('bslist', responseJson.data);
                    ls.set('bslistTime', { date: Date.now() });
                    this.setState({
                        isLoading: false
                    })
                }
            })
        }
    }
    CollectionInfoShow = (event) => {
        event.stopPropagation();
        this.setState({
            showCollectionInfo: true
        }, () => {
        });
    }
    CollectionInfoHide = () => {
        this.setState({
            showCollectionInfo: false,
        });
    }
    joinContest = () => {
        if (WSManager.loggedIn()) {
            this.props.history.push({ pathname: '/private-contest' })
        }
        else {
            setTimeout(() => {
                this.props.history.push({ pathname: '/signup' })
                Utilities.showToast(AppLabels.Please_Login_Signup_First, 3000);
            }, 10);
        }
    }
    onSubmitBtnClick = (data) => {
        if (!WSManager.loggedIn()) {
            setTimeout(() => {
                this.props.history.push({ pathname: '/signup' })
                Utilities.showToast(AppLabels.Please_Login_Signup_First, 3000);
            }, 10);
        } else {
            let dateformaturl = parseURLDate(data.season_scheduled_date);
            WSManager.clearLineup();
            let lineupPath = '/lineup/' + data.home + "-vs-" + data.away + "-" + dateformaturl
            this.props.history.push({ pathname: lineupPath.toLowerCase(), state: { FixturedContest: this.state.FixtureData, LobyyData: data, current_sport: ls.get("selectedSports") || Constants.AppSelectedSport } })
        }
    }
    gotoDetails = (data, event) => {
        ls.set('joinContestData', '');
        ls.remove('guru_lineup_data')
        event.preventDefault();
        if (data.tournament_id) {
            this.goToTourDetail(data)
        }
        else {
            const regex = /[ \/,\s]/g;
            const date = data.second_innings_enable ? data['2nd_inning_date'] : data.season_scheduled_date
            const timeRemaining = Utilities.getFormatedDateTime(Utilities.getUtcToLocal(date), 'YYYY-MM-DD HH:mm ') > Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ')           
            if (data.status == 1 && !timeRemaining || data.status == 0 && !timeRemaining) {
                if (data.is_live == 1) {
                    this.props.history.push({ pathname: '/my-contests/dfs', state: { from: 'lobby-live' } });
                }
              else {
                    this.props.history.push({
                        pathname: '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/fixture-detail/' + data.collection_master_id,
                        state: {
                            rootItem: data,
                            status: Constants.CONTEST_COMPLETED
                        }
                    })
                }
            }  else {
                if (data.match_list.length >= 1 && data.is_tour_game != 1) {
                    data.home = data.match_list[0].home;
                    data.home_flag = data.match_list[0].home_flag;
                    data.away = data.match_list[0].away;
                    data.away_flag = data.match_list[0].away_flag;
                    data.league_name = data.league_name || data.match_list[0].league_name;
                } else if (data.is_tour_game == 1) {
                    data.tournament_name_url = ((data.tournament_name && data.tournament_name.replaceAll(regex, '-')) || (data.collection_name && data.collection_name.replaceAll(regex, '-')))
                    data.league_name_url = data.league_name && data.league_name.replaceAll(regex, '-')
                }
                let dateformaturl = parseURLDate(data.season_scheduled_date);
                this.setState({ LobyyData: data })
                let contestListingPath = Utilities.getSelectedSportsForUrl().toLowerCase() + '/contest-listing/' + data.collection_master_id + '/' + (data.is_tour_game == 1 ? data.league_name_url : data.league_name) + '-' + (data.is_tour_game == 1 ? data.tournament_name_url : (data.home + "-vs-" + data.away)) + "-" + dateformaturl;
                let CLPath = (contestListingPath.toLowerCase().replaceAll(' ', '-') + "?sgmty=" + btoa(Constants.SELECTED_GAMET)).replaceAll(' ', '-')

                this.props.history.push({ pathname: '/' + CLPath, state: { FixturedContest: this.state.FixtureData, LobyyData: data, lineupPath: CLPath, callTimerCompletion: true, isWeekGame: data.week_id} })
            }
        }
    }
    gotoGameCenter = (data, event) => {
        event.stopPropagation();
        let gameCenter = '/game-center/' + data.collection_master_id;
        this.props.history.push({ pathname: gameCenter, state: { LobyyData: data } })
    }
    gotoSecondInningDetails = (data, event) => {
        ls.set('joinContestData', '');
        event.preventDefault();
        let dateformaturl = parseURLDate(data.season_scheduled_date);
        ls.set('is_2nd_inning', true)
        this.setState({ LobyyData: data })
        let contestListingPath = Utilities.getSelectedSportsForUrl().toLowerCase() + '/contest-listing/' + data.collection_master_id + '/' + (data.is_tour_game == 1 ? data.league_name_url : data.league_name) + '-' + (data.is_tour_game == 1 ? data.tournament_name_url : (data.home + "-vs-" + data.away)) + "-" + dateformaturl;
        let CLPath = contestListingPath.toLowerCase() + "?sgmty=" + btoa(Constants.SELECTED_GAMET)
        this.props.history.push({ pathname: '/' + CLPath, state: { FixturedContest: this.state.FixtureData, LobyyData: data, lineupPath: CLPath, is_2nd_inning: true } })
    }
    sequentiallyCalling = () => {
        const queue = new PQueue({ concurrency: 1 });
        const myPromises = [
            () =>
                new Promise(resolve => {
                    if (this.props.location.pathname == '/lobby/dfs') {
                        let { sports_id } = this.state;
                        WSManager.setFromConfirmPopupAddFunds(false);
                        let league_id = this.getSportsLeagueId(sports_id, Constants.LOBBY_FILTER_ARRAY);
                        this.setState({ isLoaderShow: true, sports_id, league_id, filterArray: Constants.LOBBY_FILTER_ARRAY }, () => {
                            this.lobbyContestList(0, resolve)
                        })
                        this.checkOldUrl();
                    }
                }),
            () =>
                new Promise(resolve => {
                    if (Utilities.getMasterData().a_dfst == 1) {
                        this.getUserTourList(resolve)
                    } else {
                        resolve()
                    }
                }),
            () => new Promise(resolve => {
                if (Utilities.getMasterData().allow_gc == 1) {
                    resolve()
                } else {
                    resolve()
                }
            }),
            () => new Promise(resolve => {
                this.getBannerList(resolve);
            })
        ];
        queue.addAll(myPromises);
    }

    componentDidUpdate(prevProps) {
        if (prevProps.activeSportsTab !== this.props.activeSportsTab) {
            setTimeout(() => {
                if (this.activeTabRef && this.activeTabRef.current) {
                    this.activeTabRef.current.scrollIntoView({
                        behavior: 'smooth',
                        inline: 'center',
                        block: 'nearest',
                    });
                }
            }, 100);
        }
    }
    
    

    componentDidMount() {
        Constants.setValue.setSelectedGameType(Constants.GameType.DFS);
        setTimeout(() => {
            if (this.activeTabRef && this.activeTabRef.current) {
                this.activeTabRef.current.scrollIntoView({
                    behavior: 'smooth',
                    inline: 'center',
                    block: 'nearest',
                });
            }
        }, 100);
        window.addEventListener("resize", this.resize.bind(this));
        this.resize();
        this.setState({
            sports_id: ls.get("selectedSports") || Constants.AppSelectedSport
        });
        ls.remove('is_2nd_inning')
        this.sequentiallyCalling() 
        if (WSManager.loggedIn()){
            this.getMyLobbyFixturesList()
        }
        this.getBannedStateList()
        if (Utilities.getMasterData().allow_tp == 0 && Utilities.getMasterData().a_xp_point == 1 && WSManager.loggedIn() && this.state.currentPath.includes('/lobby')) {
            this.callUserXPDetail();
            this.xpCardInterval = setInterval(() => {
                this.callUserXPDetail();
            }, 300000)
        }
        if (ls.get('showMyTeam')) {
            ls.remove('showMyTeam')
        }
        ls.set('h2hTab', false);
        ls.remove('guru_lineup_data')
        window.addEventListener('scroll', this.onScrollList);
        setTimeout(() => {
            this.setState({
                onLoadCls: true
            })
        }, 10);
        Utilities.gtmEventFire('landing_screen')
        if (window.ReactNativeWebView) {
            let data = {
                action: 'SessionKey',
                targetFunc: 'SessionKey',
                page: 'lobby',
                SessionKey: WSManager.getToken() ? WSManager.getToken() : WSManager.getTempToken() ? WSManager.getTempToken() : '',
            }
            window.ReactNativeWebView.postMessage(JSON.stringify(data));
        }
        Utilities.handelNativeGoogleLogin(this)
        if (!ls.get('isDeviceTokenUpdated')) {
            let token_data = {
                action: 'push',
                targetFunc: 'push',
                type: 'deviceid',
            }
            this.sendMessageToApp(token_data)
        }
        setTimeout(() => {
            let push_data = {
                action: 'push',
                targetFunc: 'push',
                type: 'receive',
            }
            this.sendMessageToApp(push_data)
        }, 300);
        if (WSManager.loggedIn() && Utilities.getMasterData().a_aadhar == "1") {
            this.getAadharStatus()
        }
        setTimeout(() => {
            this.setState({ showSlider: true });
        }, 700);

        const { sports_hub = [] } = Utilities.getMasterData();        
        setTimeout(() => {
            const Sports = SetFantasyList.getFantasyList()
            const _sports = sports_hub.find(obj => obj.game_key == Constants.SELECTED_GAMET) || {}
            const AvaSports = _filter(Sports.list, (obj) => _includes(_sports.allowed_sports, obj.sports_id))
            const activeSportsTab = (ls.get("selectedSports") || Constants.AppSelectedSport)
            this.setState({
                AvaSports,
                activeSportsTab
            });
        }, 10);
    }
    onScrollList = (event) => {
        let scrollOffset = window.pageYOffset;
        if (scrollOffset > 0) {
            this.setState({
                showShadow: true
            })
        }
        else {
            this.setState({
                showShadow: false
            })
        }
    }
    UNSAFE_componentWillMount = () => {
        this.enableDisableBack(false)
        Utilities.setScreenName('lobby')
    }
    enableDisableBack(flag) {
        if (window.ReactNativeWebView) {
            let data = {
                action: 'back',
                type: flag,
                targetFunc: 'back'
            }
            this.sendMessageToApp(data);
        }
    }
    componentWillUnmount() {
        clearInterval(this.intervalLive);
        this.enableDisableBack(false)
        clearInterval(this.xpCardInterval);
        window.removeEventListener("resize", this.resize.bind(this));
    }
    reload = (nextProps) => {
        if (window.location.pathname.startsWith("/lobby")) {
            let league_id = this.getSportsLeagueId(nextProps.selectedSport, this.state.filterArray);
            this.setState({
                ContestList: [],
                league_id: league_id,
                offset: 0,
                MCOffset: 0,
                sports_id: ls.get("selectedSports") || nextProps.selectedSport,
                updatedLiveMatch: {}
            }, () => {
                this.sequentiallyCalling()
                Filter.reloadLobbyFilter();
            })
        }
    }
    sendMessageToApp(action) {
        if (window.ReactNativeWebView) {
            window.ReactNativeWebView.postMessage(JSON.stringify(action));
        }
    }
    checkOldUrl() {
        let url = window.location.href;
        if (!url.includes('#') && window.location.pathname === "/lobby") {
            if (Utilities.getSelectedSportsForUrl())
                window.history.replaceState("", "", window.location.pathname + "#" + Utilities.getSelectedSportsForUrl());
        }
    }
    lobbyContestList = async (offset, resolve = () => { }) => {
        if (Constants.AppSelectedSport == null)
            return;
        let param = {
            "sports_id": ls.get("selectedSports") || Constants.AppSelectedSport,
        }
        this.setState({ isLoaderShow: true, isListLoading: true, league_id: '' })
        delete param.limit;
        var api_response_data = await getLobbyFixtures(param);
        if (api_response_data && param.sports_id == (ls.get("selectedSports") || Constants.AppSelectedSport)) {
            const { fixture, match, booster, tournament } = api_response_data
            let fixture_match_list = {}
            let fixture_map_item = {}
            let filterLeagueList = []
            let premierLeagueData = []
            let premierLeagueDataMtor = []
            this.setState({ isLoaderShow: false })
            let fixture_list = _Map(fixture, _item => {
                let _booster = _filter(booster, (o, i) => _includes(_item.collection_master_id, i))[0] || '';
                const season_ids = _item.season_ids.split(',');
                let match_list = _filter(match, o => _includes(season_ids, o.season_id));
                const _tournament = _filter(tournament, t => {
                    const seasonIds = _split(t.season_id, ',');
                    return _intersection(seasonIds, season_ids).length > 0;
                });
                let second_innings_enable = _item['2nd_total'] > 0 && isDateTimePast(_item.season_scheduled_date) && !isDateTimePast(_item['2nd_inning_date'])
                let obj = {
                    ..._item, game_starts_in: convertToTimestamp(_item.season_scheduled_date), match_list, booster: _booster,
                    ...(!_isEmpty(match_list) && !second_innings_enable ? match_list[0] : {}),
                    tournament: _tournament,
                    second_innings_enable
                }
                fixture_match_list[_item.collection_master_id] = match_list;
                fixture_map_item[_item.collection_master_id] = obj;
                let objLeague = {
                    league_id: obj.league_id,
                    league_name: obj.league_name,
                    season_id: obj.season_ids
                }
                if (filterLeagueList.filter(e => e.league_id === objLeague.league_id).length === 0) {
                    filterLeagueList.push(objLeague)
                }
                if (obj.is_featured == "1") {
                    let objLeague = { league_id: obj.league_id, league_name: obj.league_name, is_featured: obj.is_featured }
                    if (premierLeagueDataMtor.filter(e => e.league_id === objLeague.league_id).length === 0) {
                        premierLeagueDataMtor.push(objLeague)
                    }
                }
                const _match_list = obj.match_list.map((item, index) => {
                    item.game_starts_in = convertToTimestamp(_item.season_scheduled_date)
                    item.is_tournament = _isEmpty(_tournament) ? 0 : ((_tournament.length == 1 && !second_innings_enable) ? 1 : 0);
                    let __tournament = _filter(_tournament, o => o.season_id == item.season_id)
                    item.tournament_count = _isEmpty(__tournament) ? 0 : __tournament[0].tournament_count
                    item.tournament_name = _isEmpty(__tournament) ? "" : __tournament[0].tournament_name

                    if (item.is_featured == "1") {
                        let objLeague = { league_id: obj.league_id, league_name: obj.league_name }
                        if (premierLeagueData.filter(e => e.league_id === objLeague.league_id).length === 0) {
                            premierLeagueData.push(objLeague)
                        }
                    }
                    return { ...item }
                })
                return { ...obj, match_list: _match_list }
            })
            let sortList = fixture_list.sort((a, b) => new Date(a.season_scheduled_date) - new Date(b.season_scheduled_date));
            let pinFixtures = []
            let normalFixture = []
            _Map(sortList, (obj) => {
                const date = isDateTimePast(obj.second_innings_enable ? obj['2nd_inning_date'] : obj.season_scheduled_date)
                 const matchStartTime = convertToTimestamp(obj.second_innings_enable ? obj['2nd_inning_date'] : obj.season_scheduled_date);
                // if (!isDateTimePast(date)) {
                if (matchStartTime > Date.now()) {
                    if (obj.is_pin == 1) {
                        pinFixtures.push(obj);
                    } else {
                        normalFixture.push(obj);
                    }
                }
            })
            _Map(filterLeagueList, (obj, index) => {
                const leagueFixtureList = [];
                const tourList = [];
                let format = '';
                _Map(sortList, (fixtureObj,idx) => {
                    if (obj.league_id == fixtureObj.league_id) {
                        leagueFixtureList.push(fixtureObj);
                        format = Constants.MATCH_TYPE[fixtureObj.match_list && fixtureObj.match_list[0] && fixtureObj.match_list[0].format ? fixtureObj.match_list[0].format : fixtureObj.format];
                    }
                })
                _Map(tournament,(tItem,tIndex)=>{
                    if (obj.league_id == tItem.league_id)
                    tourList.push(tItem);
                })
                let pinFixturesNew = []
                let normalFixtureNew = []
                _Map(leagueFixtureList, (obj) => {
                    // const date = isDateTimePast(obj.second_innings_enable?obj['2nd_inning_date']: obj.season_scheduled_date)
                    const matchStartTime = convertToTimestamp(obj.second_innings_enable ? obj['2nd_inning_date'] : obj.season_scheduled_date);
                     if (matchStartTime > Date.now()) {
                        // if (!isDateTimePast(date)) {
                        if (obj.is_pin == 1) {
                            pinFixturesNew.push(obj)
                        } else {
                            normalFixtureNew.push(obj)
                        }
                    }
                })
                filterLeagueList[index].contests = [...pinFixturesNew,...normalFixtureNew]
                filterLeagueList[index].format = format;
                if(filterLeagueList[index].contests.length==0){
                    filterLeagueList[index].tourList=[];    
                }else{
                    filterLeagueList[index].tourList=tourList;
                }
            })
            this.setState({
                fixture_match_list: fixture_match_list,
                fixture_map_item: fixture_map_item,
                ContestList: [...pinFixtures, ...normalFixture],
                OriginalContestList: [...pinFixtures, ...normalFixture],
                filterLeagueList,
                premierLeagueData,
                premierLeagueDataMtor,
                SecondInningFixtures: _filter(fixture_list, (obj) => obj.second_innings_enable)
            }, resolve)
        }
        this.setState({ isListLoading: false })
    }
    getAadharStatus = async (resolve = () => { }) => {
        getUserAadharDetail().then((responseJson) => {
            if (responseJson && responseJson.response_code == WSC.successCode) {
                this.setState({ aadharData: responseJson.data }, resolve
                    , () => {
                        WSManager.updateProfile(this.state.aadharData)
                    }
                );
            }
        })
    }
    getMyLobbyFixturesList = async (resolve = () => { }) => {
        if (Constants.AppSelectedSport == null)
            return;
        let param = {
            // "sports_id": ls.get("selectedSports") || Constants.AppSelectedSport
            // "sports_id": ls.get("selectedSports") || Constants.AppSelectedSport
        }
        this.setState({ isLoaderShow: true, isListLoading: true, myContestData: [] })
        var api_response_data = await getMyLobbyFixtures(param);
        if (api_response_data) {
            resolve()
            this.setState({ isLoaderShow: false })
            let _data = api_response_data.data || [];
            let tmpArray = []
            const { fixture, match } = _data
            _Map(fixture, _item => {
                let match_list = _filter(match, o => _includes(_item.season_ids, o.season_id));
                let second_innings_enable = _item['2nd_total'] > 0 && isDateTimePast(_item.season_scheduled_date) && !isDateTimePast(_item['2nd_inning_date'])
                let obj = {
                    ..._item, game_starts_in: convertToTimestamp(_item.season_scheduled_date), match_list,
                    ...(!_isEmpty(match_list) && !second_innings_enable ? match_list[0] : {}),
                    second_innings_enable
                }
                tmpArray.push(obj);
            })
            this.setState({
                myContestData: tmpArray || [],
                hasMore: false,
                MCOffset: 0
            })
        }
        this.setState({ isListLoading: false })
    }
    getSportsLeagueId(sports_id, filterArray) {
        let league_id = '';
        for (let i = 0; i < filterArray.length; i++) {
            if (filterArray[i].sports_id == sports_id) {
                league_id = filterArray[i].league_id;
            }
        }
        return league_id;
    }
    hideFilter = () => {
        this.setState({ showLobbyFitlers: false })
        headerFitlerToggle(false)
    }
    filterLobbyResults = (filterObj, isLocalFilter) => {
        let league_id = isLocalFilter ? filterObj : (filterObj.league_id ? filterObj.league_id : "");
        this.setState({ league_id: league_id }, function () {
            this.filterFixturesLocally(league_id)
        })
        let filterArray = this.setFilterArray(league_id);
        Constants.setValue.setFilter(filterArray);
        this.setState({ league_id: league_id, showLobbyFitlers: false, offset: 0, filterArray: filterArray })
        headerFitlerToggle(false)
    }
    filterFixturesLocally(leagueIds) {
        let allFixtures = this.state.OriginalContestList;
        if (leagueIds == '') {
            this.setState({ ContestList: allFixtures })
        }
        else {
            let filteredList = [];
            for (var i = 0; i < allFixtures.length; i++) {
                if (leagueIds.includes(allFixtures[i].league_id)) {
                    filteredList.push(allFixtures[i])
                }

            }
            this.setState({ ContestList: filteredList })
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
                'sports_id': this.state.sports_id,
                'league_id': league_id,
            }
            filterArray.push(filterObj);
        }
        return filterArray;
    }
    getBannerList = (resolve = () => { }) => {
        let sports_id = ls.get("selectedSports") || Constants.AppSelectedSport;

        if (sports_id == null)
            return;
        if (bannerData[sports_id]) {
            this.parseBannerData(bannerData[sports_id])
        } else {
            setTimeout(async () => {
                this.setState({ isLoaderShow: true })
                let param = {
                    "sports_id": sports_id
                }
                var api_response_data = await getLobbyBanner(param);
                if (api_response_data && param.sports_id == (ls.get("selectedSports") || Constants.AppSelectedSport)) {
                    resolve()
                    bannerData[sports_id] = api_response_data;
                    this.parseBannerData(api_response_data)
                }
                this.setState({ isLoaderShow: false })
            }, 1500);
        }
    }
    parseBannerData = (bdata) => {
        let refData = '';
        let temp = [];  
        _Map(bdata, (item, idx) => {
            if ((item.game_type_id == 0 || WSManager.getPickedGameTypeID() == item.game_type_id) && (ls.get("selectedSports") == item.sports_id || item.sports_id == "0") && item.banner_type_id != 9 && item.banner_type_id != 11) {
                if (item.banner_type_id == 2) {
                    refData = item;
                }
                if (item.banner_type_id == 1) {
                    let dateObj = Utilities.getUtcToLocal(item.schedule_date);
                    if (Utilities.minuteDiffValue({ date: dateObj }) < 0) {
                        temp.push(item);
                    }
                } else {
                    temp.push(item); 
                }
            }
        });
        if (refData) {
            setTimeout(() => {
                CustomHeader.showRCM(refData);
            }, 200);
        }
        this.setState({ BannerList: temp });
    };
    redirectLink = (result, isRFBanner) => {
        if (isRFBanner) {
            this.showRFHTPModalFn()
        }
        else {
            if (WSManager.loggedIn()) {
                BannerRedirectLink(result, this.props)
            }
            else {
                setTimeout(() => {
                    this.props.history.push({ pathname: '/signup' })
                    Utilities.showToast(AppLabels.Please_Login_Signup_First, 3000);
                }, 10);
            }
        }
    }
    showRFHTPModalFn = () => {
        this.setState({ showRFHTPModal: true })
    }
    hideRFHTPModalFn = () => {
        this.setState({ showRFHTPModal: false })
    }
    UNSAFE_componentWillReceiveProps(nextProps) {
        if (this.state.sports_id != nextProps.selectedSport) {
            this.reload(nextProps);
        }
        const { sports_hub = [] } = Utilities.getMasterData();
        setTimeout(() => {
            const Sports = SetFantasyList.getFantasyList()
            const _sports = sports_hub.find(obj => obj.game_key == Constants.SELECTED_GAMET) || {}
            const AvaSports = _filter(Sports.list, (obj) => _includes(_sports.allowed_sports, obj.sports_id))
            const activeSportsTab = (ls.get("selectedSports") || Constants.AppSelectedSport)
            this.setState({
                AvaSports,
                activeSportsTab
            });
        }, 0);
    }
    timerCompletionCall = (item) => {
        let fArray = _filter(this.state.ContestList, (obj) => {
            return item.collection_master_id != obj.collection_master_id
        })
        this.setState({
            ContestList: fArray
        })
    }
    timerSecInngCompletionCall = (item) => {
        let fArray = _filter(this.state.SecondInningFixtures, (obj) => {
            return item.collection_master_id != obj.collection_master_id
        })
        this.setState({
            SecondInningFixtures: fArray
        })
    }
    goToPREDICTION = () => {
        WSManager.setPickedGameType(Constants.GameType.Pred);
        let gameType = Utilities.getMasterData().sports_hub;
        let HGLIST = _filter(gameType, (obj) => {
            return obj.game_key == Constants.GameType.Pred;
        })
        let lsSport = ls.get('selectedSports');
        if (HGLIST[0].allowed_sports.includes(lsSport)) {
            window.location.replace("/lobby#" + Utilities.getSelectedSportsForUrl() + "#prediction");
        }
        else {
            let sport = HGLIST[0].allowed_sports[0];
            Constants.setValue.setAppSelectedSport(sport);
            window.location.replace("/lobby#" + Utilities.getSelectedSportsForUrl() + "#prediction");
        }
    }
    renderGameCenterLiveGameCard = () => {
        let updatedLiveMatchList = this.state.updatedLiveMatch;
        return (
            <div onClick={(event) => !_isEmpty(updatedLiveMatchList) && this.gotoGameCenter(updatedLiveMatchList, event)} className='bg-game-center-container'>
                <div className='inner-view-live'>
                    <div className={`  ${this.state.liveMatchCount == 1 ? ' no-ani' : ''}`}>
                        {
                            !_isEmpty(updatedLiveMatchList) &&
                            <div className="game-center-view">
                                <div className='image-game-center'><LazyImage className='home-img' src={updatedLiveMatchList.home_flag ? Utilities.teamFlagURL(updatedLiveMatchList.home_flag) : Images.NODATA} alt="" />
                                    <LazyImage className='away-img' src={updatedLiveMatchList.away_flag ? Utilities.teamFlagURL(updatedLiveMatchList.away_flag) : Images.NODATA} alt="" /></div>
                                <div className='responsive-view-cotainer'>
                                    <span className="go-to-game-center-text">{AppLabels.GO_TO_GAME_CENTER_FOR}</span>
                                    <span className="team-name">
                                        {updatedLiveMatchList.home}{" " + AppLabels.VS + " "}{updatedLiveMatchList.away}</span>
                                </div>
                            </div>
                        }
                    </div>
                    <div className='arrow-icon-container'>
                        <i className="icon-arrow-right iocn-first"></i>
                        <i className="icon-arrow-right iocn-second"></i>
                        <i className="icon-arrow-right iocn-third"></i>
                    </div>
                </div>
            </div>

        )
    }
    callUserXPDetail() {
        if (ls.get('uxc')) {
            this.setState({
                userXPDetail: ls.get('uxc')
            })
        } else {
            getUserXPCard().then((responseJson) => {
                if (responseJson && responseJson.response_code == WSC.successCode) {
                    ls.set('uxc', responseJson.data.user_xp_card)
                    this.setState({
                        userXPDetail: responseJson.data.user_xp_card
                    })
                }
            })
        }
    }
    calcPer = (point, total) => {
        point = parseInt(point);
        total = parseInt(total);
        let per = ((point / total) * 100).toFixed(2) + '%';
        return per;
    }
    goToPage = (pathname) => {
        this.props.history.push({ pathname: pathname, state: { goBackProfile: true, userXPDetail: this.state.userXPDetail } });
    }
    goToRefd = (pathname) => {
        this.props.history.push({ pathname: pathname, state: { goBackProfile: true } });
    }
    renderPREDCard = () => {
        if (Utilities.getMasterData().a_sports_prediction_bnr != 1 || ls.get('selectedSports') == SportsIDs.MOTORSPORTS || ls.get('selectedSports') == SportsIDs.tennis) {
            return ''
        }
        let bannerImg = Utilities.getMasterData().sports_prediction_bnr;
        if (Constants.IS_PREDICTION) {
            return (bannerImg ?
                <li onClick={this.goToPREDICTION} className="prd-card-img-only" >
                    <LazyImage className="img-shape" src={Utilities.getSettingURL(bannerImg)} alt='' />
                </li>
                :
                ''
            )
        }
        return ''
    }
    goToMyContest = () => {
        this.props.history.push({ pathname: '/my-contests/dfs' });
    }
    showCM = () => {
        this.setState({ showCM: true })
    }
    hideHTPModal = () => {
        this.setState({
            showHTP: false
        })
    }
    showDFSHTPModal = () => {
        this.props.history.push({ pathname: '/htp-dfs' });       
    }
    hideDFSHTPModal = () => {
        this.setState({
            dfsHTP: false
        })
    }
    showDFSRulesModal = () => {
        this.setState({
            dfsHTP: true,
            showDFSRulesModal: true
        })
    }

    hideDFSRulesModal = () => {
        this.setState({
            showDFSRulesModal: false
        })
    }
    getUserTourList = async (resolve = () => { }) => {
        if (Constants.AppSelectedSport == null)
            return;
        let param = {
            "sports_id": ls.get("selectedSports") || Constants.AppSelectedSport
        }
        let apiResponse = await getDFSTLobbyTournament(param)
        if (apiResponse) {
            resolve()
            let tmpArray = []
            if (apiResponse && apiResponse.data && apiResponse.data.user && apiResponse.data.user.tournament_id) {
                this.setState({
                    load: true
                })
                tmpArray.push(apiResponse.data.user)
            }
            this.setState({
                pinTournament: apiResponse && apiResponse.data && apiResponse.data.pin,
                userTournament: apiResponse && apiResponse.data && apiResponse.data.user
            })
        }
    }
    goToTourDetail = (item) => {
            this.props.history.push({
                pathname: '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/dfs-tournament-detail/' + item.tournament_id,
                state: {
                    tourId: item.tournament_id,
                    completedItem: item.status == 3 ? true : false
                }
            })
    }
    showTourList = (event) => {
        if (event) {
            event.stopPropagation();
        }
            this.props.history.push({
                pathname: '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/dfs-tournament-list'
            })
    }
    goToTourDetailLB = (event, TourFilter) => {
        event.stopPropagation();
        this.props.history.push({
            pathname: '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/dfs-tournament-detail/' + TourFilter[0].tournament_id,
            state: {
                tourId: TourFilter[0].tournament_id,
            }
        })
    }
    ContestDataWithTour = (userTournament, myContestData) => {
        if (userTournament && userTournament.tournament_id) {
            let tmpArray = []
            tmpArray.push(userTournament)
            return [...tmpArray, ...myContestData]
        }
        else {
            return myContestData
        }
    }
    getSelectedLeague = () => {
        const { filterLeagueList, league_id } = this.state
        const selectedLeague = _filter(filterLeagueList, o => o.league_id == league_id)[0] || {}
        return selectedLeague.league_name
    }
    resize() {
        this.setState({ innerWidthFx: window.innerWidth <= 1000 });
    }
    showLeague = () => {
        this.setState({
            leaguePopup: true
        })
    }
    hideLeague = () => {
        this.setState({
            leaguePopup: false
        })
    }
    gotoFixtures = (leagueItem) => {
        this.props.history.push({
            pathname: '/lobby-matches/dfs', state: {
                leagueItem, fixtureData: this.state.myContestData
            }
        })
    }

    onTabClick(item) {
                ls.set('selectedSports', Number(item.sports_id));
                this.setState({
                    BannerList : []
                })
                
                CustomHeader.changeFilter(false, '');
                Constants.setValue.setAppSelectedSport(item.sports_id);
                this.setState({ activeSportsTab: item.sports_id });
                let url = window.location.href;
                if (url.includes('#')) {
                    url = url.split('#')[0];
                }
                window.history.replaceState("", "", url + "#" + (item.sports_name && item.sports_name.toLowerCase()));
    }


    handleRefresh = () => {
        return new Promise(res => {
            this.setState({
                ContestList: [],
                league_id: '',
                offset: 0,
                MCOffset: 0,
                sports_id: '',
                updatedLiveMatch: {},
            }, () => {
                this.sequentiallyCalling()
                Filter.reloadLobbyFilter();
            })
          setTimeout(() => {
            res();
          }, 100);
        });
      } 

    render() {
        const { showFitler } = store.getState()
        const {
            showContestDetail,
            FixtureData,
            showCollectionInfo,
            BannerList,
            league_id,
            ShimmerList,
            ContestList,
            isListLoading,
            myContestData,
            showRFHTPModal,
            showHTP,
            showShadow,
            DFSTourEnable,
            ismodeListLoad,
            SecondInningFixtures,
            updatedLiveMatch,
            dfsHTP,
            showDFSRulesModal,
            showSlider,
            innerWidthFx,
            leaguePopup,
            filterLeagueList,
            AvaSports,
            activeSportsTab
        } = this.state;
        let FitlerOptions = {
            showLobbyFitler: showFitler,
            filtered_league_id: league_id
        }
        let bannerLength = BannerList.length;
        let showToggleSec = DFSTourEnable
        var showLobbySportsTab = process.env.REACT_APP_LOBBY_SPORTS_ENABLE == 1 ? true : false
        return (
            <div className="transparent-header web-container tab-two-height pb0 DFS-tour-lobby height-lobby-dfs ">
              { !ls.get("selectedSpotlight")  && <div className='lobby-dfs-wrap-switch'>  
                <div className="left-column">
                                    {
                                        WSManager.loggedIn() && myContestData && myContestData.length > 0 ?
                                            <div {...{ className: `my-lobby-fixture-wrap dfs-my-lobby-mobile` }} >
                                                <DMMyContestSlider
                                                    FixtureData={myContestData}
                                                    gotoDetails={this.gotoDetails}
                                                    getMyLobbyFixturesList={this.getMyLobbyFixturesList}
                                                    timerCallback={() => this.timerCompletionCall(myContestData)}
                                                    goToMyContest={() => this.goToMyContest()}
                                                    isDfsTour={true}
                                                />
                                            </div>
                                            :
                                            false && <div {...{ className: `my-lobby-fixture-wrap left-side-list visible-desktop pb0 ${isResponsiveModule(1)}` }}>
                                                <div className="no-tour-box">
                                                    <>
                                                        {
                                                            showSlider &&
                                                            <LobbyAdSlider />
                                                        }
                                                    </>
                                                </div>
                                            </div>
                                    }
                                </div> 
                 {!_isEmpty(AvaSports) && AvaSports.length > 1 &&
                        <div {...{ className: `sports-tab-nav responsive-sports-tab sports-tbdfs-only ` }} style={{position : 'relative', top: myContestData && myContestData.length > 0 ? "0" : "8px"}}>
                           <div className="container">
                                <SportsNavigation
                                    tabsContainerClassName="sports-tab-container"
                                    list={AvaSports}
                                    selected={0}
                                >
                                    {({ Tab }) => {
                                        return (
                                            _Map(AvaSports, (item, idx) => {
                                                const isActive = item.sports_id == activeSportsTab;
                                                return (
                                                    <Tab {...{
                                                        className: `sports-tab-item `,
                                                        key: idx
                                                    }}>
                                                        <div
                                                            key={item.sports_id}
                                                            ref={isActive ? this.activeTabRef : null}
                                                            onClick={() => this.onTabClick(item, idx)}
                                                            {...{ className: `sports-tab-link ${item.sports_id == activeSportsTab ? ' active ' : ''}` }}
                                                        >
<>
  <span className={`${item.sports_id == activeSportsTab ? "res-ico-span-active" : "res-ico-span"}`}>
    <i className={`res-ico ${item.sports_id ? `icon-sports-${String(item.sports_id).toLowerCase()}` : ""}`} />
  </span>

{(() => {
    return SetFantasyList.getSportName(item);
})()}
</>

                                                        </div>
                                                    </Tab>
                                                )
                                            })
                                        )
                                    }}
                                </SportsNavigation>
                            </div>
                            
                        </div>}
                </div>}
                <MetaComponent page="lobby" />
                {
                    !ismodeListLoad &&
                    <Filter customLeagues={this.state.filterLeagueList} leagueList={league_id} {...this.props} FitlerOptions={FitlerOptions} hideFilter={this.hideFilter} filterLobbyResults={this.filterLobbyResults}></Filter>
                }
                <PullToRefresh onRefresh={this.handleRefresh} pullingContent="" refreshingContent={<div className='pull-loader-cont'><div className="pull-loader"></div></div>}>
                <PageHeadingBlock title={"Daily Fantasy"}
                    leftChild={
                        <a className='decoration-under'
                            onClick={(e) => { this.showDFSHTPModal(e) }}
                        >
                            {AppLabels.HOW_TO_PLAY_FREE}
                        </a>
                    }>
                    {
                        showToggleSec &&
                        <>
                            <Button className='btn btnStyle btn-rounded small' onClick={() => this.showTourList()}> {AppLabels.TOURNAMENT}</Button>
                        </>
                    }
                    {
                        WSManager.loggedIn() && ContestList.length > 0 &&
                        <>
                            {
                                Constants.SELECTED_GAMET != Constants.GameType.DFS && Utilities.getMasterData().private_contest == '1' &&
                                <NavLink exact to={"/create-contest"} className="btn btnStyle btn-rounded small">
                                    <span className="text-uppercase">{AppLabels.Create_a_Contest}</span>
                                </NavLink>
                            }
                            <NavLink exact to="/private-contest" className="btn btnStyle btn-rounded small">
                                <span className="league-code-btn text-uppercase">
                                    {AppLabels.JOIN_CONTEST}
                                </span>
                            </NavLink>
                        </>
                    }
                </PageHeadingBlock>
                <div className={"header-fixed-strip hd-st-noshadow " + (bannerLength > 0 ? " header-fixed-strip-dfs " : "") + (showLobbySportsTab ? " header-fixed-strip-2" : '')}>
                    <div className={"strip-content" + (showShadow ? ' strip-content-shadow' : '')}>
                        <span className='head-bg-strip txtnowrap'><Trans>Daily Fantasy</Trans><i className='icon-question'
                            onClick={(e) => { this.showDFSHTPModal(e) }}
                        ></i></span>
                        <div className='dfs-rt-mobile'>
                            {
                                showToggleSec &&
                                    <a className='btn-link-txt' onClick={() => this.showTourList()}> {AppLabels.TOURNAMENT}</a>
                            }
                            {
                                WSManager.loggedIn() && ContestList.length > 0 &&
                                <>
                                    {
                                        Constants.SELECTED_GAMET != Constants.GameType.DFS && Utilities.getMasterData().private_contest == '1' &&
                                        <NavLink exact to={"/create-contest"} className="btn-link-txt">
                                            {AppLabels.Create_a_Contest}
                                        </NavLink>
                                    }
                                    <NavLink exact to="/private-contest" className="btn-link-txt dot-ellipse">
                                            {AppLabels.JOIN_CONTEST}
                                    </NavLink>
                                </>
                            }
                        </div>
                    </div>
                </div>
                <div className={bannerLength > 0 ? '' : ''}>
                    {
                        bannerLength > 0 &&
                        <div className={`${isResponsiveModule(1)} ${bannerLength > 0 ? 'banner-v animation' : 'banner-v'}`}>
                            {
                                bannerLength > 0 && <LobbyBannerSlider BannerList={BannerList} redirectLink={this.redirectLink.bind(this)} />
                            }
                        </div>
                    }                    
                    <>
                        {ls.get("selectedSpotlight") && ContestList.length == 0 ?
                            <div className='league-card-large league-card-large-dfs'>
                                <div className='league-card-in'>
                                    <div className='league-txt-large'>
                                        {Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') > Utilities.getFormatedDateTime(Utilities.getUtcToLocal(ls.get("selectedSpotlight").ed), 'YYYY-MM-DD HH:mm ') ?
                                            <Trans>All the matches of this league are over.</Trans>
                                            :
                                            <Trans>The matches will be added soon.</Trans>
                                        }
                                    </div>
                                    <button className='btn btn-league-rounded' onClick={() => this.showLeague()}>
                                        <Trans>Switch to Another League</Trans>
                                    </button>
                                </div>
                            </div>
                            :
                            <div {...{ className: `lobby-responsive-container ${isResponsiveModule(1)}` }}>                                
                                <div className="right-column">                                    
                                    <div {...{ className: `upcoming-lobby-contest ${isResponsiveModule(1)}` }}>
                                        <Row className={bannerLength > 0 ? '' : ''}>
                                            <Col sm={12}>
                                                <Row>
                                                    <Col sm={12}>
                                                        <ul {...{ className: `collection-list-wrapper- collection-list-nogap lobby-anim ${isResponsiveModule(1)}` }}>
                                                            {
                                                                (ContestList.length == 0 && isListLoading) &&
                                                                ShimmerList.map((item, index) => {
                                                                    return (
                                                                        <LobbyShimmer key={index} />
                                                                    )
                                                                })
                                                            }
                                                            {_Map(filterLeagueList, (itm, idx) => {
                                                                if(!itm || !itm.contests || itm.contests.length==0){
                                                                    return;
                                                                }
                                                              settings = {
                                                                touchThreshold: 10,
                                                                infinite: false,
                                                                slidesToScroll: 1,
                                                                slidesToShow: isResponsiveModule(1) && !isTablet ? 3.15 :isTablet?2.13: isResponsiveModule(3)?(((itm.contests && itm.contests.length==1)?1.06: 1.45)):((itm.contests && itm.contests.length==1)?1.05: 1.3),
                                                                initialSlide: 0,
                                                                className: 'slide-lister',
                                                                responsive: [
                                                                    {
                                                                        breakpoint: 500,
                                                                        settings: {
                                                                        } 
                                                                    },
                                                                    {
                                                                        breakpoint: 360,
                                                                        settings: {
                                                                        }
                                                            
                                                                    }
                                                                ]
                                                            };
                                                                // const sliderArray= itm.contests.slice(0,3);
                                                                const sliderArray= itm.contests;
                                                                return (
                                                                    <>
                                                                        {itm.contests.length > 0 && <div className={`league-name-lobby ${isResponsiveModule(1)}`}>
                                                                            <div className='league-name-lobby-child'>
                                                                            <div className="text-span mb-2"
                                                                            //  onClick={() => { this.gotoFixtures(itm) }}
                                                                             >{itm.league_name}</div>
                                                                            {itm.format && itm.format!=='' && Constants.AppSelectedSport==SportsIDs.cricket && <span onClick={() => { this.gotoFixtures(itm) }} className='format-con'><span>{itm.format}</span></span>}
                                                                            <span 
                                                                            // onClick={() => { this.gotoFixtures(itm)}} 
                                                                            className='arrow-icon-lobby-container arrow-df'>
                                                                                <i className="icon-arrow-right iocn-first"></i>
                                                                                <i className="icon-arrow-right iocn-second"></i>
                                                                            </span>
                                                                            </div>
                                                                        </div>}
                                                                        <div className={`lobby-matches-main-container ${isResponsiveModule(1)}`}>  
                                                                        {/* <ReactSlickSlider settings={settings}> */} 
                                                                            {
                                                                                sliderArray.length > 0 &&
                                                                                sliderArray.map((item, index) => {
                                                                                    return (
                                                                                        <React.Fragment key={item.collection_master_id} >
                                                                                            {
                                                                                                <>
                                                                                                    {
                                                                                                        item.season_game_count > 1 ?
                                                                                                            <DMMultiCard
                                                                                                                {...this.props}
                                                                                                                {...(index == 0 && idx == 0 ? {dataFixture:"firstFixture"} : {})}
                                                                                                                key={item.collection_master_id}
                                                                                                                indexKey={item.collection_master_id}
                                                                                                                ContestListItem={item}
                                                                                                                gotoDetails={this.gotoDetails}
                                                                                                                CollectionInfoShow={this.CollectionInfoShow}
                                                                                                                IsCollectionInfoHide={this.CollectionInfoHide}
                                                                                                                timerCallback={() => this.timerCompletionCall(item)}
                                                                                                                dfsTeamCard={true}
                                                                                                            />
                                                                                                            :
                                                                                                            <>
                                                                                                                <FixtureContest
                                                                                                                    {...this.props}
                                                                                                                    {...(index == 0 && idx == 0 ? {dataFixture:"firstFixture"} : {})}
                                                                                                                    onLBClick={(e) => {
                                                                                                                        e.stopPropagation()
                                                                                                                        CustomHeader.LBModalShow()
                                                                                                                    }}
                                                                                                                    indexKey={item.collection_master_id}
                                                                                                                    ContestListItem={item}
                                                                                                                    gotoDetails={this.gotoDetails}
                                                                                                                    gotoGameCenter={this.gotoGameCenter}
                                                                                                                    showTourList={this.showTourList}
                                                                                                                    CollectionInfoShow={this.CollectionInfoShow}
                                                                                                                    IsCollectionInfoHide={this.CollectionInfoHide}
                                                                                                                    timerCallback={() => this.timerCompletionCall(item)}
                                                                                                                    teamNameText={false}
                                                                                                                    goToTourDetailLB={this.goToTourDetailLB}
                                                                                                                    mbtm={Utilities.getMasterData().allow_sponsors == 1 && !innerWidthFx && index == 1}
                                                                                                                    lobby={true}
                                                                                                                    dfsTeamCard={true}
                                                                                                                />
                                                                                                            </>
                                                                                                    }
                                                                                                </>
                                                                                            }
                                                                                            {
                                                                                                index === 1 && this.renderPREDCard()
                                                                                            }
                                                                                            {
                                                                                                (Utilities.getMasterData().allow_gc == 1 &&
                                                                                                    !_isEmpty(updatedLiveMatch)) &&
                                                                                                index === 1 && this.renderGameCenterLiveGameCard()
                                                                                            }
                                                                                        </React.Fragment>)
                                                                                })
                                                                            }
                                                                        {/* </ReactSlickSlider> */}
                                                                        </div>
                                                                         {
                                                                          DFSTourEnable && itm.tourList && itm.tourList.length==1 ?
                                                                            <div {...{ className: `desktop-mobile-card ${isResponsiveModule(1)}` }}>
                                                                                <div className={`lobby-tour-sec tour-sec ${SecondInningFixtures.length > 0 ? ' pt0' : ''}`}>
                                                                                    <NDFSTourCardLiveCompleted item={itm.tourList[0]} goToDetail={this.goToTourDetail} lobby={true} singleTouranament={true} />
                                                                                </div>
                                                                            </div>
                                                                    :   
                                                                    DFSTourEnable && itm.tourList && itm.tourList.length>1 && 
                                                                    <div className={"lobby-match-tournament-odds- " + isResponsiveModule(1)}>
                                                                    <div {...{ className: `desktop-mobile-card ${isResponsiveModule(1)}` }}>
                                                                    <div className={`lobby-tour-sec tour-sec ${SecondInningFixtures.length > 0 ? ' pt0' : ''}`}>
                                                                    <ReactSlickSlider settings={tourSettings}>
                                                                            {_Map(itm.tourList,(tourItem, tourIdx)=>{
                                                                                return(
                                                                                    <NDFSTourCardLiveCompleted item={tourItem} goToDetail={this.goToTourDetail} />
                                                                                )
                                                                            })                                                                           
                                                                           }
                                                                           </ReactSlickSlider>
                                                                               </div>
                                                                               </div>                                                                     
                                                                    </div> 
                                                                    }
                                                                    </>
                                                                )
                                                            })}
                                                        </ul>
                                                        {
                                                            (ContestList.length == 0 && !isListLoading) &&
                                                            <NoDataView
                                                                BG_IMAGE={Images.no_data_bg_image}
                                                                CENTER_IMAGE={Constants.DARK_THEME_ENABLE ? Images.DT_BRAND_LOGO_FULL : Images.NO_DATA_VIEW}
                                                                MESSAGE_1={AppLabels.NO_FIXTURES_MSG1}
                                                                MESSAGE_2={AppLabels.NO_FIXTURES_MSG2}
                                                                onClick_2={this.joinContest}
                                                            />
                                                        }
                                                    </Col>
                                                </Row>
                                            </Col>
                                        </Row>
                                    </div>
                                </div>
                            </div>
                        }
                    </>
                </div>
                </PullToRefresh>
                {showContestDetail &&
                    <ContestDetailModal IsContestDetailShow={showContestDetail} onJoinBtnClick={this.onSubmitBtnClick} IsContestDetailHide={this.ContestDetailHide} OpenContestDetailFor={FixtureData} {...this.props} />
                }
                {showCollectionInfo &&
                    <CollectionInfoModal IsCollectionInfoShow={showCollectionInfo} IsCollectionInfoHide={this.CollectionInfoHide} />
                }
                {
                    showRFHTPModal &&
                    <RFHTPModal
                        isShow={showRFHTPModal}
                        isHide={this.hideRFHTPModalFn}
                        isResponsive={isResponsiveModule()}
                    />
                }
                {
                    showHTP &&
                    <Suspense fallback={<div />} >
                        <DFSHTPModal
                            ModalData={{
                                show: showHTP,
                                hide: this.hideHTPModal,
                                isResponsive: isResponsiveModule()
                            }}
                        />
                    </Suspense>
                }
                {
                    dfsHTP &&
                    <Suspense fallback={<div />} >
                        <DailyFantasyHTP
                            mShow={dfsHTP}
                            mHide={this.hideDFSHTPModal}
                            rulesModal={this.showDFSRulesModal}
                            isResponsive={isResponsiveModule()}
                        />
                    </Suspense>
                }
                {showDFSRulesModal &&
                    <RulesScoringModal
                        MShow={showDFSRulesModal}
                        MHide={this.hideDFSRulesModal}
                        isResponsive={isResponsiveModule()}
                    />
                }
                {leaguePopup &&
                    <SpotLightModal {...this.props} show={leaguePopup} hide={this.hideLeague} />
                }
            </div>
        )
    }
}
export default DMLobby
