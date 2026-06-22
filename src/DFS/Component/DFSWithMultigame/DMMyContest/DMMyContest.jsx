import React, { createRef } from 'react';
import { Tab, Row, Col, Nav, NavItem } from 'react-bootstrap';
import { Utilities, _isUndefined, _isEmpty, _debounce, parseURLDate, _filter, _Map, _includes, _chain, convertToTimestamp, isResponsiveModule } from 'Utilities/Utilities';
import {DMUpcomingContest, DMLiveContest,DMCompletedContest} from '../index';
import { my_contest_config } from 'JsonFiles';
import { getMyCollection, getMyCollectionMultiGame, getMyContestFreeToPlay } from 'WSHelper/WSCallings';
import ls from 'local-storage';
import Images from 'components/images';
import WSManager from "WSHelper/WSManager";
import * as WSC from "WSHelper/WSConstants";
import { AppLabels } from "helper/AppLabels";
import * as Constants from "helper/Constants";
import ContestDetailModal from 'Modals/ContestDetail';
import ShareContestModal from 'Modals/ShareContestModal';
import SwitchTeam from 'Modals/SwitchTeamModal';
import Skeleton, { SkeletonTheme } from 'react-loading-skeleton';
import queryString from 'query-string';
import FieldViewRight from "DFS/FieldViewRight";
import UnableJoinContest from 'Modals/UnableJoinContest';
import InfiniteScroll from 'react-infinite-scroll-component';
import PageHeadingBlock from 'Component/PageHeadingBlock';
import eventEmitter from 'helper/eventEmitter';
import { NoDataView } from 'DFS/Component/NoDataView';
import { Trans } from 'react-i18next';
import PullToRefresh from 'react-simple-pull-to-refresh';
import { getUserLineUp } from 'DFS/Actions';
import { GuaranteedPlusModal } from 'DFS/GuaranteedPlusPrizeModal';


export default class DMMyContest extends React.Component {
    constructor(props) {  
        super(props);
        this.state = {
            isLoaderShow: false,
            showTeamView: false,
            selectedTab: (this.props.location && this.props.location.state) ? (this.props.location.state.from == 'notification' || this.props.location.state.from == 'lobby-completed' ? Constants.CONTEST_COMPLETED : this.props.location.state.from == 'lobby-live' ? Constants.CONTEST_LIVE : Constants.CONTEST_UPCOMING) : Constants.CONTEST_UPCOMING,
            collectionMasterId: (this.props.location && this.props.location.state) ? (this.props.location.state.collectionMasterId ? this.props.location.state.collectionMasterId : '') : '',
            liveContestList: [],
            upcomingContestList: [],
            ShimmerList: [1, 2, 3, 4, 5],
            completedContestList: [],
            showContestDetail: false,
            FixtureData: '',
            FixtureContestData: '',
            showSharContestModal: false,
            showSwitchTeamModal: false,
            userTeamListSend: [],
            TotalTeam: [],
            sports_id: ls.get("selectedSports") || Constants.AppSelectedSport ? Constants.AppSelectedSport : '',
            allowCollection: Utilities.getMasterData().a_collection,
            LobyyData: '',
            ConfirmationIsFrom: '',
            lineupArr: [],
            sideView: false,
            fieldViewRightData: [],
            showUJC: false,
            rootitem: [],
            allowRevFantasy: Utilities.getMasterData().a_reverse == '1',
            DFSTourEnable: Utilities.getMasterData().a_dfst == 1 ? true : false,
            isTLoading: false,
            MerchandiseList: [],
            TourList: [],
            isNF: false,
            hasMoreUpcoming: false,
            hasMoreCompleted: false,
            hasMoreLive: false,
            page: 1,
            limit: 20,
            updateTeamDetails: null,
            tempclass: false,
            winWidth: window.innerWidth,
            isBigLoad: false,
            activeIndex: 0,
            contestItem: {},
            showGPlusModal: false,
            GPlusData: '',
            showDFSMulti: false
        }
        this.tabListRef = createRef();
        this.indicatorRef = createRef();
    }
    componentDidMount() {
        const params = new URLSearchParams(window.location.search);
    const contestParam = params.get("contest");

    if(this.props.location.state && this.props.location.state.from =="lobby-live"){
        this.setState({ selectedTab:1})  
    }
    // Map contest types to tab indices
    const indexMap = {
      upcoming: 0,
      live: 1,
      completed: 2
    };

    const activeIndex = indexMap[contestParam] !== undefined ? indexMap[contestParam] :this.props.location.state && this.props.location.state.from =="lobby-live" ? 1 :0 ;
    this.setState({ activeIndex });
    //    tab update

        window.addEventListener('resize', this.handleResize)
        if (ls.get('showMyTeam')) {
            ls.remove('showMyTeam')
        }
        ls.remove('SHActive')
        Utilities.setScreenName('contests')
        Utilities.handleAppBackManage('my-contest')
        WSManager.setH2hMessage(false)
        ls.set('h2hTab', false);
        ls.remove('bench_data')
        this.setState({ sideView: false })
        let url = this.props.location.search;
        let urlParams = queryString.parse(url);
        let contest = urlParams.contest;
        if (contest in my_contest_config.contest_url) {
            let { sports_id } = this.state;
            sports_id = ls.get("selectedSports") || Constants.AppSelectedSport;
            this.setState({ selectedTab:this.props.location.state && this.props.location.state.from =="lobby-live" ? 1: my_contest_config.contest_url[contest], sports_id }, () => {
                this.getMyCollectionsList(this.state.selectedTab)
            })
        }
        else {
            if (contest in my_contest_config.contest) {
                this.props.history.replace("/my-contests/dfs?contest=" + my_contest_config.contest[contest])
            }
            else {
                this.props.history.replace("/my-contests/dfs?contest=" + my_contest_config.contest[this.state.selectedTab])
            }
            this.setState({ sports_id: ls.get("selectedSports") || Constants.AppSelectedSport }, () => {
                this.getMyCollectionsList(this.state.selectedTab)

            })
        }
        this.updateIndicator();
    }
    componentWillUnmount() {
        window.removeEventListener('resize', this.handleResize)
    }
    componentDidUpdate(prevProps, prevState) {
        if (prevState.activeIndex !== this.state.activeIndex) {
          this.updateIndicator();
        }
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
    
    UNSAFE_componentWillReceiveProps(nextProps) {
        if (WSManager.loggedIn() && this.props.history.location.pathname == '/my-contests/dfs') {
            if (this.state.sports_id != nextProps.selectedSport) {
                this.reload(nextProps);
            }
        }
    }
    sideViewHide = () => {
        this.setState({
            sideView: false,
        })
    }
    goLobby = () => {
        this.props.history.push({ pathname: '/' })
    }
    isAllTeamJoined(contestData) {
        const { TotalTeam } = this.state;
        const finalIds = [];
        contestData.teams.map((item)=>{
            finalIds.push(item.lineup_master_id)
        })
        if (!finalIds || !TotalTeam)
            return false;
        return !(TotalTeam.length > finalIds.length);
    }
    goToJoinFlow = (data, FixturedContestItem) => {
        const finalIds = [];
        FixturedContestItem.teams.map((item)=>{
            finalIds.push(item.lineup_master_id)
        })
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
    getUserLineUpListApi = (event, CollectionData, childItem, teamItem, showPopup, rootItem) => {
        if (childItem.is_2nd_inning == "1" && CollectionData['2nd_inning_date']) {
            let gTime = new Date(Utilities.getUtcToLocal(CollectionData['2nd_inning_date'])).getTime()
            CollectionData['game_starts_in'] = gTime
        }
        if (event != null) {
            event.stopPropagation();
        }
        let param = {
            "sports_id": ls.get("selectedSports") || Constants.AppSelectedSport,
            "collection_master_id": CollectionData.collection_master_id,
        }
        this.setState({ isLoaderShow: true })
        getUserLineUp(param).then((responseJson) => {

            if (responseJson && responseJson.response_code == WSC.successCode) {
                let data = responseJson.data
                let tList = childItem.is_2nd_inning == "1" ? _filter(data, (obj, idx) => {
                    return obj.is_2nd_inning == "1";
                }) : childItem.is_reverse == 1 ? _filter(data, (obj, idx) => {
                    return obj.is_reverse == "1";
                }) : _filter(data, (obj, idx) => {
                    return (obj.is_reverse != "1" && obj.is_2nd_inning != "1")
                })
                this.setState({
                    TotalTeam: tList,
                    userTeamListSend: tList
                })
            }
            if (responseJson && responseJson.data && responseJson.data.length > 0) {           
                let tempList = [];
                let tList = childItem.is_2nd_inning == "1" ? _filter(responseJson.data, (obj, idx) => {
                    return obj.is_2nd_inning == "1";
                }) : childItem.is_reverse == 1 ? _filter(responseJson.data, (obj, idx) => {
                    return obj.is_reverse == "1";
                }) : _filter(responseJson.data, (obj, idx) => {
                    return (obj.is_reverse != "1" && obj.is_2nd_inning != "1")
                })
                tList.map((data, key) => {
                    tempList.push({ value: data, label: data.team_name })
                    return '';
                })
                this.setState({
                    userTeamListSend: tempList,
                    FixtureData: CollectionData,
                    FixtureContestData: childItem
                }, () => {
                    if (showPopup) {
                        if (this.state.userTeamListSend.length > 0 && !this.isAllTeamJoined(childItem)) {
                            if (this.state.userTeamListSend.length > 1) {
                                this.goToJoinFlow(CollectionData, childItem)
                            } else if (this.state.userTeamListSend.length == 1) {
                                this.ConfirmationModalInit()
                            }
                        } else {
                            this.joinContest(CollectionData, childItem, teamItem);
                        }
                    }
                });
            }
            else {
                this.joinContest(CollectionData, childItem, teamItem)
            }
            if (!showPopup) {
                this.setState({
                    FixtureData: childItem,
                    showContestDetail: true
                });
            }
        })
    }
    onTabClick = _debounce((selectedTab) => {
        const {location} = this.props
        if (this.state.selectedTab == selectedTab) return
        window.history.replaceState("", "", "/my-contests/dfs?contest=" + my_contest_config.contest[selectedTab]);
        this.setState({
            selectedTab: selectedTab,
            hasMoreUpcoming: false,
            hasMoreCompleted: false,
            hasMoreLive: false,
            page: 1,
            limit: 20
        }, () => {
            this.getMyCollectionsList(this.state.selectedTab)
        });
    }, 300)
    getMyCollectionsList = async (status) => {
        const { page, limit } = this.state
        this.setState({ sideView: false })
        var param = {
            "sports_id": ls.get("selectedSports") || Constants.AppSelectedSport,
            "status": status,
            "page": page,
            "limit": limit
        }
        this.setState({ isLoaderShow: true })
        let apiStatus = Constants.SELECTED_GAMET == Constants.GameType.MultiGame ? getMyCollectionMultiGame : Constants.SELECTED_GAMET == Constants.GameType.Free2Play ? getMyContestFreeToPlay : getMyCollection
        var responseJson = await apiStatus(param);
        const { fixture = {}, match = {}, booster = {} } = responseJson.data;
        this.setState({ isLoaderShow: false })
        let fixture_list = _Map(fixture, (_item) => {
            let _booster = _filter(booster, (o, i) => _includes(_item.collection_master_id, i))[0] || '';
            let match_list = match.filter(o => _includes(_item.season_ids.split(','), o.season_id))
                .map(ob => {
                    return { ...ob, score_data: (_item.is_tour_game != 1 ? JSON.parse(ob.score_data) : {}), game_starts_in: convertToTimestamp(_item.season_scheduled_date) }
                })
            let obj = { ..._item, match_list, game_starts_in: convertToTimestamp(_item.season_scheduled_date), booster: _booster }
            return obj;
        })
        if (responseJson && responseJson.response_code == WSC.successCode) {
            switch (this.state.selectedTab) {
                case Constants.CONTEST_UPCOMING:
                    this.setState({
                        upcomingContestList: page == 1 ? fixture_list : [...this.state.upcomingContestList, ...fixture_list],
                        hasMoreUpcoming: fixture_list.length === limit
                    })
                    break;
                case Constants.CONTEST_LIVE:
                    this.setState({
                        liveContestList: page == 1 ? fixture_list : [...this.state.liveContestList, ...fixture_list],
                        hasMoreLive: fixture_list.length === limit
                    })
                    break;
                case Constants.CONTEST_COMPLETED:
                    this.setState({
                        completedContestList: page == 1 ? fixture_list : [...this.state.completedContestList, ...fixture_list],
                        hasMoreCompleted: fixture_list.length === limit
                    })
                    break;
                default:
                    this.setState({ upcomingContestList: fixture_list })
            }
        }
    }
    getMyCollectionsListDesktop = async () => {
        const { page, limit } = this.state
        this.setState({ sideView: false, isBigLoad: true })
        const allStatus = [0, 1, 2];
        const EVENTS = {
            0: 'upcomingContestList',
            1: 'liveContestList',
            2: 'completedContestList'
        }
        this.setState({ isLoaderShow: true })
        let apiStatus = Constants.SELECTED_GAMET == Constants.GameType.MultiGame ? getMyCollectionMultiGame : Constants.SELECTED_GAMET == Constants.GameType.Free2Play ? getMyContestFreeToPlay : getMyCollection
        const responseJson = await Promise.all(allStatus.map(async (status) => {
            return await apiStatus({
                "sports_id": ls.get("selectedSports") || Constants.AppSelectedSport,
                "status": status,
                "page": page,
                "limit": limit
            });
        }));
        responseJson.forEach((eventList, idx) => {
            const { fixture = {}, match = {}, booster = {} } = eventList.data;
            this.setState({ isLoaderShow: false })
            let fixture_list = _Map(fixture, (_item) => {
                let _booster = _filter(booster, (o, i) => _includes(_item.collection_master_id, i))[0] || '';
                let match_list = match.filter(o => _includes(_item.season_ids.split(','), o.season_id))
                    .map(ob => {
                        return { ...ob, score_data: (_item.is_tour_game != 1 ? JSON.parse(ob.score_data) : {}), game_starts_in: convertToTimestamp(_item.season_scheduled_date) }
                    })
                let obj = { ..._item, match_list, game_starts_in: convertToTimestamp(_item.season_scheduled_date), booster: _booster }
                return obj;
            })
            if (eventList && eventList.response_code == WSC.successCode) {
                const event = EVENTS[idx];
                this.setState({
                    [event]: page == 1 ? fixture_list : [...this.state[event], ...fixture_list],
                    ...(idx == 0 ? { hasMoreUpcoming: fixture_list.length === limit } : {}),
                    ...(idx == 1 ? { hasMoreLive: fixture_list.length === limit } : {}),
                    ...(idx == 2 ? { hasMoreCompleted: fixture_list.length === limit } : {})
                })
            }
        })
    }
    fetchMoreData = (selectedTab) => {
        const { page } = this.state;
        this.setState({
            page: page + 1
        }, () => this.getMyCollectionsList(selectedTab))
    }
    openLeaderboard = (e, childItem, rootItem) => {
        if (e) {
            e.stopPropagation()
        }
        if (childItem.is_2nd_inning == "1" && rootItem['2nd_inning_date']) {
            let secDate = rootItem['2nd_inning_date'];
            let gTime = new Date(Utilities.getUtcToLocal(secDate)).getTime()
            rootItem['game_starts_in'] = gTime
            rootItem['season_scheduled_date'] = secDate
        }
        this.props.history.push({
            pathname: '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/leaderboard',
            state: {
                rootItem: rootItem,
                contestItem: childItem,
                status: this.state.selectedTab,
            }
        })
    }
    goToChatMyContest = (e, contest_unique_id, childItem) => {
        if (e) {
            e.stopPropagation()
        }
        this.props.history.push({ pathname: '/group-chat/' + contest_unique_id, state: { contest_unique_id: contest_unique_id, childItem: childItem } })
    }
    onSubmitBtnClick = (data) => {
        const { LobyyData } = this.state
        const totalTeams = Number(LobyyData.user_team.team) + Number(LobyyData.user_team['2nd_team'])
        if (this.state.userTeamListSend != null && !_isUndefined(this.state.userTeamListSend) && this.state.userTeamListSend.length > 0 && !this.isAllTeamJoined(this.state.FixtureData)) {
            this.ContestDetailHide();
            setTimeout(() => {
                this.setState({
                    FixtureData: data,
                    ConfirmationIsFrom: 'contestdetail'
                }, () => {
                        if (this.state.userTeamListSend.length > 1) {
                            this.goToJoinFlow(data, this.state.FixtureData)
                        } else if (this.state.userTeamListSend.length == 1) {
                            this.ConfirmationModalInit()
                        }  
                })
            }, 200);
        } else {
              ls.set('Lineup_data', [])
            let urlData = {...data, totalTeams: totalTeams};
            let dateformaturl = parseURLDate(urlData.season_scheduled_date);
            let lineupPath = '/lineup/' + data.home + "-vs-" + data.away + "-" + dateformaturl
            this.props.history.push({ pathname: lineupPath.toLowerCase(), state: { FixturedContest: this.state.FixtureData, from: "contestJoin", LobyyData: urlData, resetIndex: 1, current_sport: ls.get("selectedSports") || Constants.AppSelectedSport, isSecIn: this.state.FixtureData.is_2nd_inning == 1, isPlayingAnnounced: data.playing_announce } })
        }
    }
    ContestDetailShow = (childItem, data) => {
        if ((parseInt(childItem.user_joined_count) < parseInt(childItem.multiple_lineup)) && (parseInt(childItem.size) > parseInt(childItem.total_user_joined))) {
            this.setState({ fixturedContestData: { contest: childItem }, LobyyData: data }, () => {
                this.setState({
                    FixtureData: childItem,
                    showContestDetail: true,
                }, () => {
                    if (this.state.selectedTab == Constants.CONTEST_UPCOMING) {
                        this.getUserLineUpListApi(null, childItem, childItem, "teamItem", false)
                    }
                });
            })
        }
        else {
            this.setState({ fixturedContestData: { contest: childItem }, LobyyData: data }, () => {
                this.setState({
                    FixtureData: childItem,
                    showContestDetail: true,
                });
            })
        }
    }
    ContestDetailHide = (text, contest) => {
         if (text == "gPlus") {
            this.setState({
                showGPlusModal: true,
                GPlusData: contest,
                showContestDetail: true,
            })
        }else{
             this.setState({
            showContestDetail: false,
        });
        // this.setState({
        //     showContestDetail: false,
        // });
    }}
    openLineup = (isMultiDfs,rootitem, contestItem, teamitem, isEdit, isFromtab, sideView, tempclass) => {
        if (contestItem.is_2nd_inning == "1" && rootitem['2nd_inning_date']) {
            let gTime = new Date(Utilities.getUtcToLocal(rootitem['2nd_inning_date'])).getTime()
            rootitem['game_starts_in'] = gTime
        }
        let isNFContest = contestItem.is_network_contest && contestItem.is_network_contest == 1 ? true : false
        this.setState({
            sideView: sideView,
            updateTeamDetails: new Date().valueOf(),
            fieldViewRightData: teamitem,
            rootitem: rootitem,
            isRF: contestItem.is_reverse == "1" ? true : false,
            isNF: isNFContest,
            isSecIn: contestItem.is_2nd_inning == 1 ? true : false,
            tempclass: tempclass,
            contestItem: contestItem,
            showDFSMulti : isMultiDfs
        })
        let urlData = rootitem;
        let dateformaturl = parseURLDate(urlData.season_scheduled_date);
        let homePlayerCount = 0;
        let awayPlayerCount = 0;
        if (typeof this.state.lineupArr != 'undefined' && this.state.lineupArr.length > 0) {
            this.state.lineupArr.map((lineupItem, lineupIndex) => {
                if (Constants.SELECTED_GAMET != Constants.GameType.MultiGame) {
                    if (lineupItem.team_abbreviation == urlData.home || lineupItem.team_abbr == urlData.home) {
                        homePlayerCount = homePlayerCount + 1;
                    }
                    else {
                        awayPlayerCount = awayPlayerCount + 1;
                    }
                }
                else {
                    if (lineupItem.team_abbreviation == urlData.match_list[0].home || lineupItem.team_abbr == urlData.match_list[0].home) {
                        homePlayerCount = homePlayerCount + 1;
                    }
                    else {
                        awayPlayerCount = awayPlayerCount + 1;
                    }
                }
            });
        }
        ls.set('home_player_count', homePlayerCount);
        ls.set('away_player_count', awayPlayerCount);
        ls.set('Lineup_data', this.state.lineupArr);
        let lineupPath = '';
        rootitem = { ...rootitem, ...(rootitem.match_list[0] ? rootitem.match_list[0] : {}) }
        if (sideView == false || isEdit == true) {
            if (isEdit == false) {
                if (Constants.SELECTED_GAMET != Constants.GameType.MultiGame) {
                    if (!urlData.home) {
                        urlData['home'] = urlData.match_list[0].home
                        urlData['away'] = urlData.match_list[0].away
                    }
                    let fieldViewPath = '/field-view/' + urlData.home + "-vs-" + urlData.away + "-" + dateformaturl
                    this.props.history.push({
                        pathname: fieldViewPath.toLowerCase(),
                        state: {
                            tempclass: tempclass,
                            team: teamitem, contestItem: contestItem, rootitem: rootitem, isEdit: isEdit, from: 'MyContest',
                            isFromtab: isFromtab, isFrom: 'MyContest', resetIndex: 1, isPlayingAnnounced: rootitem.playing_announce,
                            isReverseF: contestItem.is_reverse || false, isFromUpcoming: true, isSecIn: contestItem.is_2nd_inning == 1 ? true : false,
                            isNF: isNFContest, LobyyData: this.state.LobyyData, lData: rootitem,showDFSMulti:isMultiDfs
                        }
                    });
                }
                else {
                    let pathurl = Utilities.replaceAll(urlData.collection_name, ' ', '_');
                    let fieldViewPath = '/field-view/' + pathurl + "-" + dateformaturl
                    this.props.history.push({
                        pathname: fieldViewPath.toLowerCase(),
                        state: {
                            team: teamitem, contestItem: contestItem, rootitem: rootitem,
                            isEdit: isEdit, from: 'MyContest', isFromtab: isFromtab, isFrom: 'MyContest', resetIndex: 1,
                            isPlayingAnnounced: rootitem.playing_announce, isReverseF: contestItem.is_reverse || false, isFromUpcoming: true,
                            isSecIn: contestItem.is_2nd_inning == 1 ? true : false, isNF: isNFContest, LobyyData: this.state.LobyyData, lData: rootitem, showDFSMulti:isMultiDfs
                        }
                    });
                }
            }
            else if (Constants.SELECTED_GAMET != Constants.GameType.MultiGame) {
                if (!urlData.home) {
                    urlData['home'] = urlData.match_list[0].home
                    urlData['away'] = urlData.match_list[0].away
                }
                lineupPath = '/lineup/' + urlData.home + "-vs-" + urlData.away + "-" + dateformaturl
                this.props.history.push({ pathname: lineupPath.toLowerCase(), state: { SelectedLineup: this.state.lineupArr, MasterData: this.state.MasterData, LobyyData: _isEmpty(this.state.LobyyData) ? urlData : this.state.LobyyData, FixturedContest: this.state.myContestData, team: this.state.TeamMyContestData, from: 'editView', rootDataItem: urlData, isFromMyTeams: true, ifFromSwitchTeamModal: this.state.ifFromSwitchTeamModal, resetIndex: 1, teamitem: teamitem, collection_master_id: contestItem.collection_master_id, league_id: contestItem.league_id, isReverseF: contestItem.is_reverse || false, isSecIn: contestItem.is_2nd_inning == 1, isPlayingAnnounced: rootitem.playing_announce, isNF: isNFContest, isFromUpcoming: true } });
            }
            else {
                let pathurl = Utilities.replaceAll(urlData.collection_name, ' ', '_');
                lineupPath = '/lineup/' + pathurl + "-" + dateformaturl
                this.props.history.push({ pathname: lineupPath.toLowerCase(), state: { SelectedLineup: this.state.lineupArr, MasterData: this.state.MasterData, LobyyData: _isEmpty(this.state.LobyyData) ? urlData : this.state.LobyyData, FixturedContest: this.state.myContestData, team: this.state.TeamMyContestData, from: 'editView', rootDataItem: this.state.rootDataItem, isFromMyTeams: true, ifFromSwitchTeamModal: this.state.ifFromSwitchTeamModal, resetIndex: 1, teamitem: teamitem, collection_master_id: contestItem.collection_master_id, league_id: contestItem.league_id, isReverseF: contestItem.is_reverse || false, isSecIn: contestItem.is_2nd_inning == 1, isPlayingAnnounced: rootitem.playing_announce, isNF: isNFContest, isFromUpcoming: true } });
            }
        }
    }
    removeFromList = (status, index) => {
        let key = my_contest_config.tab_state_key[this.state.selectedTab];
        let list = this.state[key];
        list.splice(index, 1);
        this.setState({ [key]: list })
    }
    joinContest(rootitem, contestItem, teamitem) {
        ls.set('Lineup_data', []);
        let urlData = rootitem;
        let dateformaturl = parseURLDate(urlData.season_scheduled_date);
        let lineupPath = '';
        if (urlData.home) {
            lineupPath = '/lineup/' + urlData.home + "-vs-" + urlData.away + "-" + dateformaturl
            this.props.history.push({ pathname: lineupPath.toLowerCase(), state: { FixturedContest: contestItem, from: "contestJoin", team: teamitem,LobyyData: rootitem, rootDataItem: rootitem, current_sport: ls.get("selectedSports") || Constants.AppSelectedSport, isSecIn: contestItem.is_2nd_inning == 1, isPlayingAnnounced: rootitem.playing_announce } })
        }
        else {
            let pathurl = Utilities.replaceAll(urlData.collection_name, ' ', '_');
            lineupPath = '/lineup/' + pathurl + "-" + dateformaturl
            this.props.history.push({ pathname: lineupPath.toLowerCase(), state: { FixturedContest: contestItem, from: "contestJoin", team: teamitem,LobyyData: rootitem, rootDataItem: rootitem, current_sport: ls.get("selectedSports") || Constants.AppSelectedSport, isSecIn: contestItem.is_2nd_inning == 1, isPlayingAnnounced: rootitem.playing_announce } })
        }
    }
    switchTeamModalShow = (fixtureData, contestData, teamData) => {
        this.setState({
            showSwitchTeamModal: true,
        }, () => {
            this.switchTeamRef.setData(fixtureData, contestData, teamData)
        });
    }
    goToBoosterScreen = (fixtureData, contestData, teamData) => {
        this.props.history.push({
            pathname: `/booster-collection/${fixtureData.collection_master_id}/${Utilities.getSelectedSportsForUrl().toLowerCase()}/${teamData.lineup_master_id ? teamData.lineup_master_id : '0'}`
            , state: { LobyyData: fixtureData, FixturedContest: fixtureData, team_name: teamData.team_name, isFromFlow: "MyTeams", isFromMyTeams: true, booster_id: teamData.booster_id, direct: true, ifFromSwitchTeamModal: false }
        })
    }
    switchTeamModalHide = (isSuccess) => {
        if (isSuccess) {
            this.getMyCollectionsList(this.state.selectedTab)
        }
        this.setState({
            showSwitchTeamModal: false,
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
    shareContest = (shareContestEvent, FixturedContestItem) => {
        shareContestEvent.stopPropagation();
        this.setState({ showSharContestModal: true, FixtureData: FixturedContestItem })
    }
    reload = (nextProps) => {
        if (window.location.pathname.startsWith("/my-contests/dfs")) {
            this.setState({ completedContestList: [], liveContestList: [], upcomingContestList: [], sports_id: nextProps.selectedSport }, () => {
                this.getMyCollectionsList(this.state.selectedTab)
            })
        }
    }
    openScoreCard = (e, item, status) => {
        e.stopPropagation()
        let leagueId = item.league_id
        let season_game_uid = item.match_list[0].season_game_uid
        let collection_master_id = item.collection_master_id
        this.props.history.push({
            pathname: '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/match-scorecard-stats' + '/' + leagueId + '/' + season_game_uid + '/' + collection_master_id,
            state: {
                rootItem: item,
                status: status == 0 ? Constants.CONTEST_LIVE : Constants.CONTEST_COMPLETED
            }
        })
    }
    showStats = (e, item) => {
        e.stopPropagation()
        this.props.history.push({
            pathname: '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/stats',
            state: {
                item: item
            }
        })
    }
    goToBench = (item, childItem, teamItem) => {
        let urlData = item;
        let dateformaturl = Utilities.getUtcToLocal(urlData.season_scheduled_date);
        dateformaturl = new Date(dateformaturl);
        let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
        let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
        dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();
        let pathurl = Utilities.replaceAll(urlData.collection_name, ' ', '_').toLowerCase();
        let CMID = item.collection_master_id ? item.collection_master_id : childItem.collection_master_id;
        let benchPath = '/bench-selection/' + teamItem.lineup_master_id + '/' + CMID + '/' + pathurl + "-" + dateformaturl;
        this.props.history.push({
            pathname: benchPath, state: { from: 'MyContest', LobyyData: item, FixturedContest: childItem, sports_id: ls.get("selectedSports") || Constants.AppSelectedSport, teamName: teamItem.team_name, collection_master_id: CMID, MasterData: this.state.MasterData, selLineupArr: this.state.lineupArr, allRosterList: this.state.allRosterList, lineupMasterdId: teamItem.lineup_master_id, isFrom: 'MyContest', isFromMyTeams: this.state.isFromMyTeams, TeamMyContestData: teamItem, isReverseF: this.state.isReverseF, isSecIn: this.state.isSecIn, isBenchUC: true, isPlayingAnnounced: this.state.rootitem.playing_announce || 0 }
        });
    }
    goToMyContDetail = (data, sts) => {
        this.props.history.push({
            pathname: '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/fixture-detail/' + data.collection_master_id,
            state: {
                rootItem: data,
                status: (this.state.selectedTab == Constants.CONTEST_LIVE || sts == "1") ? Constants.CONTEST_LIVE : Constants.CONTEST_COMPLETED
            }
        })
    }
    ConfirmationModalInit = () => {
        const { FixtureContestData, FixtureData, userTeamListSend } = this.state
        eventEmitter.emit('initConfirmationModal', {
            fixture_data: FixtureData,
            contest_data: FixtureContestData,
            TeamListProps: userTeamListSend,
            isSecIn: FixtureData.is_2nd_inning == 1,
            is_from: 'MyContest'
        });
    }
    handleRefresh = () => {
            return new Promise(res => {
            this.getMyCollectionsList(this.state.selectedTab)
              setTimeout(() => {
                res();
              }, 100);
            });
          }
          updateIndicator() {
            const tabs = this.tabListRef.current.children;
            const indicator = this.indicatorRef.current;
            const activeTab = tabs[this.state.activeIndex];
        
            if (activeTab && indicator) {
              const tabWidth = activeTab.offsetWidth;
              const offsetLeft = activeTab.offsetLeft;
        
              indicator.style.transform = `translate3d(${offsetLeft}px, 0, 0)`;
            //   indicator.style.width = `calc(${tabWidth}px + 2%)`;
              indicator.style.width = `calc(${tabWidth}px)`;
        
              setTimeout(() => {
                indicator.style.width = `${tabWidth}px`;
              }, 100);
            }
          }
        
          handleTabClick = (index) => {
            this.setState({ activeIndex: index });
          }; 
          
    hideGPlusModalFn = () => {
        this.setState({
            showGPlusModal: false
        })
    }

    render() {


        const tabs = [{name: 'Upcoming', key: Constants.CONTEST_UPCOMING}, {name: 'Live', key: Constants.CONTEST_LIVE}, {name: 'Completed', key: Constants.CONTEST_COMPLETED}];
        const {
            showSharContestModal,
            showSwitchTeamModal,
            showUJC,
            TourList,
            MerchandiseList,
            isTLoading,
            hasMoreUpcoming,
            hasMoreCompleted,
            hasMoreLive,
            selectedTab,
            showGPlusModal,
            GPlusData
        } = this.state;
        let MESSAGE_1 = this.state.selectedTab == Constants.CONTEST_UPCOMING ?
            AppLabels.NO_UPCOMING_CONTEST1
            :
            this.state.selectedTab == Constants.CONTEST_LIVE ?
                AppLabels.NO_LIVE_CONTEST1
                :
                AppLabels.NO_COMPLETED_CONTEST1
        let MESSAGE_2 = this.state.selectedTab == Constants.CONTEST_UPCOMING ?
            AppLabels.NO_UPCOMING_CONTEST2
            :
            this.state.selectedTab == Constants.CONTEST_LIVE ?
                AppLabels.NO_LIVE_CONTEST2
                :
                AppLabels.NO_COMPLETED_CONTEST2
        return (
            <>
            <div className={`contest-wrap-cont ${isResponsiveModule(1)}`}>
                <PageHeadingBlock title={AppLabels.MY_MATCHES} />
                <div {...{ className: `responsive-container  ${isResponsiveModule(1)}` }}>
                    <div className={`web-container my-contest-style tab-two-height web-container-fixed my-contest-responsive ${isResponsiveModule(1)}` + (this.state.selectedTab == Constants.CONTEST_COMPLETED ? ' ' : '') + (Constants.SELECTED_GAMET == Constants.GameType.MultiGame ? ' multigame-my-contest' : '') + (this.state.sideView ? "block-myContest" : "")}>
                        <div className={"tabs-primary"}>
                           <PullToRefresh onRefresh={this.handleRefresh} pullingContent="" refreshingContent={<div className='pull-loader-cont'><div className="pull-loader"></div></div>}>
                           <Tab.Container id='my-contest-tabs' activeKey={this.state.selectedTab} onSelect={() => { }} defaultActiveKey={this.state.selectedTab}>
                                <Row className="clearfix tabs-data-main">
                                    {/* <Col className={`${window.innerWidth > 550 ? "top-fixed my-contest-tab circular-tab circular-tab-new  xnew-tab new-my-contest-c-tabs" : Utilities.getMasterData().fantasy_list > 1 ? " circular-tab-mobile circular-tab-fixed" : '  circular-tab-mobile'}`} xs={12}>
                                        <Nav>
                                            <NavItem onClick={() => this.onTabClick(Constants.CONTEST_UPCOMING)} eventKey={Constants.CONTEST_UPCOMING}>{AppLabels.UPCOMING}</NavItem>
                                            <NavItem onClick={() => this.onTabClick(Constants.CONTEST_LIVE)} eventKey={Constants.CONTEST_LIVE} className={`${Constants.CONTEST_LIVE ? 'live-tbitem' : ''} ${window.innerWidth > 550 ? "live-contest" : ''} `}>{AppLabels.LIVE} </NavItem>
                                            <NavItem onClick={() => this.onTabClick(Constants.CONTEST_COMPLETED)} eventKey={Constants.CONTEST_COMPLETED}>{AppLabels.COMPLETED}</NavItem>
                                        </Nav>
                                    </Col> */}
                                    <Col className='tabs-main-custom'>
                                    <ul className="tabs-animation" ref={this.tabListRef}>
                                        {tabs.map((item, index) => (
                                        <li
                                            key={index}
                                            className={`tab-item-ani ${this.state.activeIndex === index ? 'active' : ''}`}
                                            onClick={() => {this.handleTabClick(index);this.onTabClick(item.key)}}
                                        >
                                            {item.name}
                                        </li>
                                        ))}
                                        <div className="indicator" ref={this.indicatorRef}></div>
                                    </ul>
                                    </Col>
                                    <Col className={`top-tab-margin ${isResponsiveModule(1)} top-tab-margin-view `} xs={12}>
                                        <Tab.Content animation>
                                            <Tab.Pane eventKey={Constants.CONTEST_LIVE}>
                                                <InfiniteScroll
                                                    dataLength={this.state.liveContestList.length}
                                                    next={() => this.fetchMoreData(selectedTab)}
                                                    hasMore={hasMoreLive}
                                                    scrollThreshold={'100px'}
                                                    scrollableTarget='DMLiveContest'
                                                >
                                                    <DMLiveContest {...this.props} liveContestList={this.state.liveContestList} ContestDetailShow={this.ContestDetailShow} openLeaderboard={this.openLeaderboard} allowCollection={this.state.allowCollection} goToChatMyContest={this.goToChatMyContest} TourList={TourList} MerchandiseList={MerchandiseList} isTLoading={isTLoading} openScoreCard={this.openScoreCard} showStats={this.showStats} isLoaderShow={this.state.isLoaderShow} goToMyContDetail={this.goToMyContDetail} id="DMLiveContest" />
                                                    {
                                                        this.state.liveContestList.length == 0 && !this.state.isLoaderShow &&
                                                        <NoDataView
                                                            MESSAGE_1={MESSAGE_1}
                                                            BUTTON_TEXT= {<Trans>View Upcoming Matches</Trans>}
                                                            // onClick={() => this.onTabClick(Constants.CONTEST_UPCOMING)}
                                                            onClick={this.goLobby}
                                                        />
                                                    }
                                                    <div className={`shimmer-my-contest-wrap ${isResponsiveModule(1)}`}>
                                                        {
                                                            this.state.liveContestList.length == 0 && this.state.isLoaderShow &&
                                                            this.state.ShimmerList.map((item, index) => {
                                                                return (
                                                                    <Shimmer key={index} />
                                                                )
                                                            })
                                                        }
                                                    </div>
                                                </InfiniteScroll>
                                            </Tab.Pane>
                                            <Tab.Pane eventKey={Constants.CONTEST_UPCOMING}>
                                                <InfiniteScroll
                                                    dataLength={this.state.upcomingContestList.length}
                                                    next={() => this.fetchMoreData(selectedTab)}
                                                    hasMore={hasMoreUpcoming}
                                                    scrollThreshold={'100px'}
                                                    scrollableTarget='DMUpcomingContest'>
                                                    <DMUpcomingContest {...this.props} collectionMasterId={this.state.collectionMasterId} upcomingContestList={this.state.upcomingContestList} removeFromList={this.removeFromList}
                                                        ContestDetailShow={this.ContestDetailShow} getUserLineUpListApi={this.getUserLineUpListApi}
                                                        shareContest={this.shareContest} switchTeamModalShow={this.switchTeamModalShow} openLineup={this.openLineup}
                                                        allowCollection={this.state.allowCollection}
                                                        goToChatMyContest={this.goToChatMyContest} TourList={TourList} MerchandiseList={MerchandiseList} isTLoading={isTLoading} isLoaderShow={this.state.isLoaderShow} goToBoosterScreen={this.goToBoosterScreen} goToBench={this.goToBench} id="DMUpcomingContest"
                                                        refreshSwitchTeamModal={() => {
                                                            this.getMyCollectionsList(this.state.selectedTab)
                                                        }}
                                                    />
                                                    {
                                                        this.state.upcomingContestList.length == 0 && !this.state.isLoaderShow &&
                                                        <NoDataView
                                                            MESSAGE_1={MESSAGE_1}
                                                            BUTTON_TEXT={AppLabels.GO_TO_LOBBY}
                                                            onClick={this.goLobby}/>
                                                    }
                                                    <div className={`shimmer-my-contest-wrap ${isResponsiveModule(1)}`}>
                                                        {
                                                            this.state.upcomingContestList.length == 0 && this.state.isLoaderShow &&
                                                            this.state.ShimmerList.map((item, index) => {
                                                                return (
                                                                    <Shimmer key={index} />
                                                                )
                                                            })
                                                        }
                                                    </div>
                                                </InfiniteScroll>
                                            </Tab.Pane>
                                            <Tab.Pane eventKey={Constants.CONTEST_COMPLETED}>
                                                <InfiniteScroll
                                                    dataLength={this.state.completedContestList.length}
                                                    next={() => this.fetchMoreData(selectedTab)}
                                                    hasMore={hasMoreCompleted}
                                                    scrollThreshold={'100px'}
                                                    scrollableTarget='DMCompletedContest'
                                                >
                                                    <DMCompletedContest  {...this.props} collectionMasterId={this.state.collectionMasterId} completedContestList={this.state.completedContestList} ContestDetailShow={this.ContestDetailShow} openLeaderboard={this.openLeaderboard} allowCollection={this.state.allowCollection} TourList={TourList} MerchandiseList={MerchandiseList} isTLoading={isTLoading} openScoreCard={this.openScoreCard} showStats={this.showStats} isLoaderShow={this.state.isLoaderShow} goToMyContDetail={this.goToMyContDetail} id="DMCompletedContest" />
                                                    {
                                                        this.state.completedContestList.length == 0 && !this.state.isLoaderShow &&
                                                        <NoDataView
                                                            MESSAGE_1={MESSAGE_1}
                                                            BUTTON_TEXT={AppLabels.GO_TO_LOBBY}
                                                            onClick={this.goLobby}
                                                        />
                                                    }
                                                    <div className={`shimmer-my-contest-wrap ${isResponsiveModule(1)}`}>
                                                        {
                                                            this.state.completedContestList.length == 0 && this.state.isLoaderShow &&
                                                            this.state.ShimmerList.map((item, index) => {
                                                                return (
                                                                    <Shimmer key={index} />
                                                                )
                                                            })
                                                        }
                                                    </div>
                                                </InfiniteScroll>
                                            </Tab.Pane>
                                        </Tab.Content>
                                    </Col>
                                </Row>
                            </Tab.Container>
                           </PullToRefresh>
                            {this.state.showContestDetail &&
                                <ContestDetailModal {...this.props}
                                    contestStatus={this.state.selectedTab}
                                    IsContestDetailShow={this.state.showContestDetail}
                                    onJoinBtnClick={this.onSubmitBtnClick}
                                    IsContestDetailHide={this.ContestDetailHide}
                                    OpenContestDetailFor={this.state.FixtureData}
                                    LobyyData={this.state.LobyyData}
                                    isSecIn={this.state.FixtureData.is_2nd_inning == 1}
                                    fixturedContestData={this.state.fixturedContestData}
                                />
                            }
                            {showSharContestModal &&
                                <ShareContestModal IsShareContestModalShow={this.shareContestModalShow} IsShareContestModalHide={this.shareContestModalHide} FixturedContestItem={this.state.FixtureData} isResponsive={isResponsiveModule()} />
                            }
                            {showSwitchTeamModal &&
                                <SwitchTeam ref={ref => this.switchTeamRef = ref} mHistory={this.props.history} IsSwitchTeamModalShow={this.switchTeamModalShow} IsSwitchTeamModalHide={this.switchTeamModalHide} isResponsive={isResponsiveModule()} />
                            }
                            {this.state.sideView &&
                                <FieldViewRight
                                    SelectedLineup={this.state.lineupArr.length ? this.state.lineupArr : []}
                                    MasterData={this.state.masterData}
                                    LobyyData={this.state.LobyyData}
                                    FixturedContest={this.state.FixturedContest}
                                    isFrom={this.state.isFrom}
                                    isFromUpcoming={true}
                                    rootDataItem={this.state.rootDataItem}
                                    team={this.state.fieldViewRightData}
                                    team_name={this.state.teamName}
                                    resetIndex={1}
                                    TeamMyContestData={this.state.fieldViewRightData}
                                    isFromMyTeams={this.state.isFromMyTeams}
                                    ifFromSwitchTeamModal={this.state.ifFromSwitchTeamModal}
                                    rootitem={this.state.rootitem}
                                    sideViewHide={this.sideViewHide}
                                    isPlayingAnnounced={this.state.rootitem.playing_announce || 0}
                                    isReverseF={this.state.isRF || false}
                                    isSecIn={this.state.isSecIn || false}
                                    isNF={this.state.isNF || false}
                                    updateTeamDetails={this.state.updateTeamDetails}
                                    from={'MyContest'}
                                    tempclass={this.state.tempclass}
                                    contestItem={this.state.contestItem}
                                    TotalSalary={100}
                                    history={this.props.history}
                                    showDFSMulti={this.state.showDFSMulti}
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
                                    showGPlusModal &&
                                    <GuaranteedPlusModal
                                        MShow={showGPlusModal}
                                        MHide={this.hideGPlusModalFn}
                                        isResponsive={isResponsiveModule()}
                                        GPlusData={GPlusData}
                                    />
                                }
                        </div>
                    </div>
                </div>
            </div>            
            </>
        )
    }
}
const Shimmer = ({ idx }) => {
    return (
        <SkeletonTheme color={Constants.DARK_THEME_ENABLE ? "#161920" : null} highlightColor={Constants.DARK_THEME_ENABLE ? "#0E2739" : null}>
            <div key={idx} className="contest-list border shadow-none shimmer-border">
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
                        <div className="progress-bar-default w-100">
                            <Skeleton height={6} />
                            <div className="d-flex justify-content-between">
                                <Skeleton height={4} width={60} />
                                <Skeleton height={4} width={60} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </SkeletonTheme>
    )
}