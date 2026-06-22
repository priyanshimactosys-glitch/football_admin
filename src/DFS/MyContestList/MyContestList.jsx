import React, { lazy } from 'react';
import { Row, Col, Button, ProgressBar, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { Utilities, _Map, _filter, _isEmpty, formatEntryFee, isResponsiveModule, updatePrizeDistribution } from 'Utilities/Utilities';
import { AppSelectedSport, DARK_THEME_ENABLE, SELECTED_GAMET, GameType, OnlyCoinsFlow } from 'helper/Constants';
import { getMyContest, getMultigameMyContest } from "WSHelper/WSCallings";
import InfiniteScroll from 'react-infinite-scroll-component';
import Skeleton, { SkeletonTheme } from 'react-loading-skeleton';
import Images from 'components/images';
import * as WSC from "WSHelper/WSConstants";
import { AL, AppLabels } from "helper/AppLabels";
import { NoDataView } from 'Component/CustomComponent';
import ls from 'local-storage';
import firebase from "firebase";
import WSManager from "WSHelper/WSManager";
import LazyImage from 'LazyImage';
import Slider from 'react-slick';
import SwitchTeamModal from 'DFS/SwitchTeam/SwitchTeamModal';
import { SportsIDs } from 'JsonFiles';
import { Trans } from 'react-i18next';
import { ContestShareModal } from 'Modals';
import { getMyContestAPI, getPlayerList } from 'DFS/Actions';
import FieldViewRight from 'DFS/FieldViewRight';

const ReactSlickSlider = lazy(() => import('Component/CustomComponent/ReactSlickSlider'));

const Shimmer = ({ index }) => {
    return (
        <SkeletonTheme color={DARK_THEME_ENABLE ? "#161920" : null} highlightColor={DARK_THEME_ENABLE ? "#0E2739" : null}>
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
var globalThis = null;
export default class MyContestList extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            contestList: [],
            publicContestList: [],
            sortinData: [],
            privateContestList: [],
            ShimmerList: [1, 2, 3, 4, 5],
            isLoaderShow: false,
            showTeamModal: false,
            playerList: [],
            merchandiseData: [],
            activeKey: null,
            CollectionData: undefined,
            selTeamName: '',
            teamRecord: [],
            sort_field: '',
            isOpenTeamModal: false,
            filterApply: false,
            sort_order: '',
            showFor: '',
            isRefCalled: false,
            isSecIn: this.props.isSecondInning || false,
            myContestCount: this.props.myContestCount || 0,
            allContestList: [],
            bn_state: localStorage.getItem('banned_on') || 0,
            geoPlayFree: localStorage.getItem('geoPlayFree'),
            showSwitchTeamModal: false,
            teamsList: this.props.TeamList || [],
            expandIdx: null,
            gameType: ls.get('contestType'),
            openContestPage: false,
            isShowMore: false,
            selectedSportId: ls.get('selectedSports'),
            contestShare: false,
            contestShareData: "",
            showTooltip: true,
            contestItem: {},
        }
    }
    showTeam = (e, data) => {
        e.stopPropagation()
        this.setState({
            showTeamModal: true,
            showFor: data
        })
    }
    hideTeam = () => {
        this.setState({
            showTeamModal: false
        })
    }
    handleCloseTooltip = () => {
        this.setState({ showTooltip: false });
        setTimeout(() => {
            this.setState({ showTooltip: true });
        }, 500);
    };
    componentDidMount() {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        document.addEventListener("scroll", this.handleCloseTooltip, { passive: true });
        globalThis = this;
        if (this.props && this.props.LobyyData) {
            let MatchProps = (this.props.isSecondInning ? (this.props.LobyyData || []) : (this.props.LobyyData ? this.props.LobyyData : this.props.match.params));
            let CollectionData = this.state.CollectionData ? this.state.CollectionData : MatchProps;
            let isPlayingAnnounced = SELECTED_GAMET == GameType.DFS && Utilities.getMasterData().dfs_multi == 1 ?
                (
                    (this.state.CollectionData && this.state.CollectionData.match_list &&
                        this.state.CollectionData.match_list[0] && this.state.CollectionData.match_list[0].playing_announce)
                        ? this.state.CollectionData.match_list[0].playing_announce
                        :
                        (MatchProps && MatchProps.match_list && MatchProps.match_list[0] ? MatchProps.match_list[0].playing_announce : 0)
                )
                :
                this.state.CollectionData ? this.state.CollectionData.playing_announce : MatchProps.playing_announce;
            this.setState({
                CollectionData: CollectionData,
            })
            if (this.props.myContestListData && this.props.myContestListData.length == this.state.myContestCount) {
                this.setData(this.props.myContestListData)
            }
            if (!this.props.myContestListData && this.props && this.props.LobyyData && this.props.LobyyData.collection_master_id && this.state.myContestCount > 0) {
                this.getMyContest()
            }
        }
    }
    componentWillUnmount() {
        document.removeEventListener("scroll", this.handleCloseTooltip);
    }
    componentWillReceiveProps(nextProps) {
        if (nextProps.teamsList.length != this.state.teamsList) {
            this.setState({ teamsList: nextProps.teamsList })
        }
        if (nextProps && nextProps.LobyyData) {
            this.setState({
                nextProps: nextProps
            })
            if (nextProps.myContestCount > 0 && nextProps.myContestCount != this.state.myContestCount) {
                this.setState({
                    myContestCount: nextProps.myContestCount
                })
                if (nextProps.myContestListData) {

                    this.setData(nextProps.myContestListData)
                }
                else {

                    this.getMyContest()
                }
            }
            else {
                if (nextProps.myContestListData) {

                    this.setData(nextProps.myContestListData)
                }
            }
        }
    }
    componentWillMount = (e) => {
        try {
            this.lastReadStatusRef = firebase
                .database()
                .ref()
                .child("user_last_msg_read")
                .child(WSManager.getProfile().user_id);
            this.messageRef = firebase
                .database()
                .ref()
                .child("group_message");
        } catch (e) {
        }
    }
    checkUnseen = (contestList) => {
        this.setState({ privateContestList: contestList })
        contestList.map((itemContest, indexContest) => {
            contestList[indexContest].has_unseen = 0;
            this.lastReadStatusRef && this.lastReadStatusRef.child(itemContest.contest_unique_id).limitToLast(1).on("value", message => {
                var lastReadStatus = null;
                if (message.val() != null) {
                    let msgList = Object.values(message.val());
                    lastReadStatus = msgList[0].last_read;
                }
                else {
                    this.setState({ isRefCalled: true })
                    this.setState({ privateContestList: contestList })
                }
                this.messageRef.child(itemContest.contest_unique_id).limitToLast(1).on("value", message => {
                    var lastMsgTime = null;
                    if (message.val() != null) {
                        let msgList1 = Object.values(message.val());
                        lastMsgTime = msgList1[0].messageDate;
                        if (lastReadStatus == null) {
                            contestList[indexContest].has_unseen = 1;
                        }
                        else if (lastReadStatus == lastMsgTime) {
                            contestList[indexContest].has_unseen = 0;
                        }
                        else {
                            contestList[indexContest].has_unseen = 1;
                        }
                    }
                    else {
                        contestList[indexContest].has_unseen = 0;
                    }
                    this.setState({ isRefCalled: true })
                });
            });
        });
        if (this.state.isRefCalled) {
            this.setState({ privateContestList: contestList })
        }
    }
    getMyContest = () => {
        let collection_master_id = '';
        if (this.props && this.props.LobyyData && this.props.LobyyData.collection_master_id) {
            collection_master_id = this.props.LobyyData.collection_master_id;
        }
        else {
            let url = window.location.href;
            if (url.includes('#')) {
                url = url.split('contest-listing')[1];
                collection_master_id = url.split('/')[1];
            }
        }
        var param = {
            "sports_id": AppSelectedSport,
            "status": 0,
            "collection_master_id": collection_master_id
        }
        this.setState({ isLoaderShow: true })
        if (this.state.isSecIn && SELECTED_GAMET != GameType.MultiGame) {
            param['is_2nd_inning'] = 1
        }
        let apiStatus = SELECTED_GAMET == GameType.MultiGame ? getMultigameMyContest : getMyContestAPI
        apiStatus(param).then((responseJson) => {
            this.setState({ isLoaderShow: false })

            if (responseJson && responseJson.response_code == WSC.successCode) {
                let data = responseJson.data;
                this.setData(data)
            }
        })
    }
    setData = (data) => {
        const updatedContests = data.contest.map((contest) => {
            if (contest.guaranteed_prize == '4') {
                const plus_config = JSON.parse(contest.plus_config || '{}');
                const g_winner_limit = Number(plus_config.g_winner_limit) || 0;
                const max_size = Number(plus_config.max_size) || 0;

                const maximum_plus_prize = updatePrizeDistribution(
                    contest.prize_distibution_detail,
                    contest.plus_config,
                    max_size,
                    contest.entry_fee
                );

                let guaranteed_plus_prize;
                if (Number(contest.total_user_joined) <= g_winner_limit) {
                    guaranteed_plus_prize = JSON.parse(contest.prize_distibution_detail);
                } else {
                    guaranteed_plus_prize = updatePrizeDistribution(
                        contest.prize_distibution_detail,
                        contest.plus_config,
                        contest.total_user_joined,
                        contest.entry_fee
                    );
                }
                contest.maximum_plus_prize = maximum_plus_prize;
                contest.guaranteed_plus_prize = guaranteed_plus_prize;
            }

            return contest;
        });

        let publicContest = updatedContests.filter(function (item) {
            return (item.is_private != 1);
        });
        let privateContest = updatedContests.filter(function (item) {
            return (item.is_private == 1);
        });
        this.checkUnseen(privateContest)
        let CL = updatedContests;
        this.setState({
            publicContestList: this.state.isSecIn ? publicContest.filter((obj) => obj['is_2nd_inning'] == '1') : publicContest.filter((obj) => obj['is_2nd_inning'] != '1'),
            contestList: this.state.isSecIn ? CL.filter((obj) => obj['is_2nd_inning'] == '1') : CL.filter((obj) => obj['is_2nd_inning'] != '1'),
            allContestList: updatedContests,
            merchandiseData: data.merchandise_list,
            playerList: data.player_list || [],
        }, () => {
        })
    }
    handleJson = (data) => {
        try {
            return JSON.parse(data)
        } catch {
            return data
        }
    }
    getWinCalculation = (prize_data) => {
        let prizeAmount = { 'real': 0, 'bonus': 0, 'point': 0, 'is_tie_breaker': 0 };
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
    getPrizeAmount = (pdata, isPin) => {
        let prize_data = this.handleJson(pdata)
        let is_tie_breaker = 0;
        let prizeAmount = { 'real': 0, 'bonus': 0, 'point': 0, 'is_tie_breaker': 0, 'merchandise': '' };
        return (
            <React.Fragment>
                {
                    prize_data && prize_data.map(function (lObj, lKey) {
                        var amount = 0;
                        {/* if (lObj.max_value) {
                            amount = parseFloat(lObj.max_value);
                        } else {
                            amount = parseFloat(lObj.amount);
                        } */}
                        if (lObj.max_value && parseFloat(lObj.max_value) > 0) {
                            amount = parseFloat(lObj.max_value);
                        } else {
                            amount = parseFloat(lObj.amount);
                        }
                        if (lObj.prize_type == 0) {
                            prizeAmount['bonus'] = parseFloat(prizeAmount['bonus']) + amount;
                        } else if (lObj.prize_type == 2) {
                            prizeAmount['point'] = parseFloat(prizeAmount['point']) + amount;
                        } else if (lObj.prize_type == 3) {
                            prizeAmount['merchandise'] = prize_data[0].max_value;
                        } else {
                            prizeAmount['real'] = parseFloat(prizeAmount['real']) + amount;
                        }
                    })
                }
                {
                    is_tie_breaker == 0 && prizeAmount.real > 0 ?
                        <span className="contest-prizes">{AppLabels.WIN} {Utilities.getMasterData().currency_code}
                            {formatEntryFee(Utilities.numberWithCommas(parseFloat(prizeAmount.real).toFixed(0)))}
                            {/* {Utilities.numberWithCommas(parseFloat(prizeAmount.real).toFixed(0))} */}
                        </span>
                        : is_tie_breaker == 0 && prizeAmount.bonus > 0 ?
                            <>
                                <span>{AppLabels.WIN} {' '}</span>
                                <div className="contest-listing-prizes" ><span className='bonus-txt'>B</span>
                                    {/* {Utilities.numberWithCommas(parseFloat(prizeAmount.bonus).toFixed(0))} */}
                                    {formatEntryFee(Utilities.numberWithCommas(parseFloat(prizeAmount.bonus).toFixed(0)))}
                                </div>
                            </>
                            : is_tie_breaker == 0 && prizeAmount.point > 0 ?
                                <>
                                    <span>{AppLabels.WIN} {' '}</span>
                                    <div style={isPin ? { display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginLeft: "5px" } : { display: 'inlineBlock' }}> <LazyImage className="img-coin" alt='' src={Images.IC_COIN} />
                                        {/* {formatEntryFee(Utilities.numberWithCommas(Utilities.kFormatter(prizeAmount.point)))} */}
                                        {formatEntryFee(Utilities.numberWithCommas(parseFloat(prizeAmount.point).toFixed(0)))}
                                        {/* {Utilities.numberWithCommas(parseFloat(prizeAmount.point).toFixed(0))} */}
                                    </div>
                                </>
                                : prizeAmount.merchandise != '' ? <span>{AppLabels.WIN} {prizeAmount.merchandise}</span> : <Trans>Practice Contest</Trans>
                }
            </React.Fragment>
        )
    }
    ShowProgressBar = (join, total) => {
        return join * 100 / total;
    }
    goToChat = (contest_unique_id, childItem) => {
        this.props.history.push({ pathname: '/group-chat/' + contest_unique_id, state: { contest_unique_id: contest_unique_id, childItem: childItem } })
    }
    getCSSforChatIcon(contest) {
        let isMulti = false;
        let isGurantied = false;
        if (contest.multiple_lineup > 1) {
            isMulti = true;
        }
        if (parseInt(contest.total_user_joined) >= parseInt(contest.minimum_size)) {
            isGurantied = true;
        }
        if (isGurantied && isMulti) {
            return ' isMultiGuranteed';
        }
        if (isGurantied) {
            return ' isGuranteed';
        }
        if (isMulti) {
            return ' isMulti';
        }
        return '';
    }
   showEntriesLeft = (contest, totalJoined, plusConfig) => {
          const contestFinalSize = (contest.guaranteed_prize == "4" && (Number(contest.size) <= Number(contest.total_user_joined))) ? plusConfig.max_size : contest.size;
          const spotsLeft = contestFinalSize - contest.total_user_joined;
          return spotsLeft ? Utilities.numberWithCommas(spotsLeft) : 0
      }
    geoValidate = (event, contest, bn_state) => {
        event.stopPropagation();
        this.setState({ showTeamModal: false })

        if (WSManager.loggedIn()) {
            if (bn_state == 1 || bn_state == 2) {
                if (contest.entry_fee > 0) {
                    Utilities.bannedStateToast(bn_state)
                } else {
                    this.props.check(event, contest, bn_state)
                }
            }
            if (bn_state == 0) {
                this.props.check(event, contest, bn_state)
            }
        }
    }
    openLineup(rootitem, contestItem, teamitem, isEdit, isFromtab, sideView, event) {        
        if (event) {
            event.stopPropagation();
            event.preventDefault()
        }
        const { isPlayingAnnounced } = this.state;
        this.setState({
            sideView:  sideView,
            fieldViewRightData: teamitem,
            contestItem: contestItem,
            rootitem: rootitem,
            updateTeamDetails: new Date().valueOf()
        })
        let urlData = rootitem;
        if( !urlData || !urlData.match_list){
           urlData =this.props.LobyyData;
        }
          urlData = { ...urlData, playing_announce: urlData.playing_announce ? urlData.playing_announce : urlData.match_list[0].playing_announce ? urlData.match_list[0].playing_announce : '' }
        let dateformaturl = Utilities.getUtcToLocal(urlData.season_scheduled_date);
        dateformaturl = new Date(dateformaturl);
        let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
        let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
        dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();
        let lineupPath = '';
        ls.set('showMyTeam', 12)
        if (sideView == false || isEdit == true) {
            if (isEdit == false) {
                if (urlData.home) {
                    let fieldViewPath = '/field-view/' + urlData.home + "-vs-" + urlData.away + "-" + dateformaturl
                    this.props.history.push({ pathname: fieldViewPath.toLowerCase(), state: { team: teamitem, contestItem: contestItem, rootitem: rootitem, isEdit: isEdit, from: 'MyContest', isFromtab: isFromtab, isFromMyTeams: true, FixturedContest: contestItem, LobyyData: rootitem, resetIndex: 1, isPlayingAnnounced: rootitem.playing_announce || isPlayingAnnounced, team_count: this.state.team_count, isSecIn: this.state.isSecIn } });
                }
                else {
                    let pathurl = Utilities.replaceAll(urlData.collection_name, ' ', '_');
                    let fieldViewPath = '/field-view/' + pathurl + "-" + dateformaturl
                    this.props.history.push({ pathname: fieldViewPath.toLowerCase(), state: { team: teamitem, contestItem: contestItem, rootitem: rootitem, isEdit: isEdit, from: 'MyContest', isFromtab: isFromtab, isFromMyTeams: true, FixturedContest: contestItem, LobyyData: rootitem, resetIndex: 1, isPlayingAnnounced: rootitem.playing_announce || isPlayingAnnounced, isSecIn: this.state.isSecIn } });
                }
            }
            else if (SELECTED_GAMET != GameType.MultiGame) {
                if (urlData.home) {
                    lineupPath = '/lineup/' + urlData.home + "-vs-" + urlData.away + "-" + dateformaturl
                }
                else {
                    let pathurl = Utilities.replaceAll(urlData.collection_name, ' ', '_');
                    lineupPath = '/lineup/' + pathurl + "-" + dateformaturl
                }
                this.props.history.push({ pathname: lineupPath.toLowerCase(), state: { SelectedLineup: this.state.lineupArr, isFromMyjoind: true, MasterData: this.state.MasterData, LobyyData: _isEmpty(this.state.LobyyData) ? urlData : this.state.LobyyData, FixturedContest: rootitem, team: this.state.TeamMyContestData, from: 'editView', rootDataItem: urlData, isFromMyTeams: this.state.isFromMyTeams ? this.state.isFromMyTeams : isEdit, ifFromSwitchTeamModal: this.state.ifFromSwitchTeamModal, resetIndex: 1, teamitem: teamitem, collection_master_id: contestItem.collection_master_id, league_id: contestItem.league_id, current_sport: AppSelectedSport, isSecIn: this.state.isSecIn, isPlayingAnnounced: rootitem.playing_announce } });
            }
            else {
                let pathurl = Utilities.replaceAll(urlData.collection_name, ' ', '_');
                lineupPath = '/lineup/' + pathurl + "-" + dateformaturl
                this.props.history.push({ pathname: lineupPath.toLowerCase(), state: { SelectedLineup: this.state.lineupArr, isFromMyjoind: true, MasterData: this.state.MasterData, LobyyData: _isEmpty(this.state.LobyyData) ? urlData : this.state.LobyyData, FixturedContest: this.state.myContestData, team: this.state.TeamMyContestData, from: 'editView', rootDataItem: this.state.rootDataItem, isFromMyTeams: true, ifFromSwitchTeamModal: this.state.ifFromSwitchTeamModal, resetIndex: 1, teamitem: teamitem, collection_master_id: contestItem.collection_master_id, league_id: contestItem.league_id, current_sport: AppSelectedSport, isSecIn: this.state.isSecIn, isPlayingAnnounced: rootitem.playing_announce } });
            }
        }
    }
    redirectToSwitchTeam = (e, fixtureData, contestData, teamData, teamsList) => {
        e.stopPropagation();
        e.stopPropagation();
        let dateformaturl = Utilities.getUtcToLocal(fixtureData.season_scheduled_date);
        dateformaturl = new Date(dateformaturl);
        let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
        let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
        dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();
        let contestListingPath = '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/switch-team/' + fixtureData.collection_master_id;
        if (window.innerWidth > 550 && isResponsiveModule()) {
            globalThis.setState({ contestData, teamData, fixtureData }, () => {
                globalThis.setState({ showSwitchTeamModal: true })
            })
        } else {
            this.props.history.push({ pathname: contestListingPath, state: { fixtureData: fixtureData, LobyyData: fixtureData, contestData, teamData, teamsList: this.state.teamsList, isSecondInning: this.props.isSecIn, aadharData: this.props.aadharData } })
        }
    }
    expandTeams = (item, idx, e) => {
        e.stopPropagation()
        const getPlayers = async () => {
            const player_list = await getPlayerList({
                "sports_id": Utilities.getSelectedSportsForUrl(),
                "collection_master_id": this.props.LobyyData.collection_master_id
            })
            return player_list;
        }

        const expandExe = (playerList) => {
            const getPlayerById = (id) => playerList.find(player => player.player_team_id === id);
            const updatedTeams = item.map(team => ({
                ...team,
                captain: getPlayerById(team.c_id),
                viceCaptain: getPlayerById(team.vc_id)
            }));
            this.setState({ teamRecord: updatedTeams, isShowMore: false })
            this.setState((prevState) => ({
                playerList: playerList,
                activeKey: prevState.activeKey === idx ? null : idx
            }));
        }

        if (_isEmpty(this.state.playerList)) {
            getPlayers().then(list => {
                expandExe(list)
            })
        } else {
            expandExe(this.state.playerList)
        }
    }
    isShowMoreTeams() {
        if (isResponsiveModule() && window.innerWidth > 700) {
            return this.state.teamRecord.length > 3;
        } else {
            return this.state.teamRecord.length > 2;
        }
    }
    getMoreTeamsCt() {
        if (isResponsiveModule() && window.innerWidth > 700) {
            return 3;
        } else {
            return 2;
        }
    }
    modalContestShare = (data) => {
        this.setState({
            contestShare: true,
            contestShareData: data
        })
    }
    contestShareHide = () => {
        this.setState({
            contestShare: false,
            contestShareData: ''
        })
    }
      isBigCurrency = (contest) =>{
            // return Utilities.getMasterData().currency_code.length>2 && !(contest.currency_type == 2 || Utilities.getMasterData().a_free_to_play == 1)
            return Utilities.getMasterData().currency_code.length>2;
    
        }
    RenderContestCard = (data, isPrivate, idx, merchandiseData, userData) => {
        let contest = data;
        let user_data = ls.get('profile');
        let rookie_setting = Utilities.getMasterData().rookie_setting || '';
        let isRookie = data.group_id == rookie_setting.group_id;
        let h2hID = Utilities.getMasterData().h2h_challenge == '1' ? Utilities.getMasterData().h2h_data && Utilities.getMasterData().h2h_data.group_id : ''
        let { bn_state } = this.state;
        let merChandise = merchandiseData && merchandiseData[0]
        const prizeData = JSON.parse(contest.prize_distibution_detail)
        const isPrize = prizeData.some((item) => item.prize_type == 3)
        const prData = prizeData.filter((item) => item.prize_type == 3)
        let isPlayingAnnounced = this.props.LobyyData.playing_announce;
        if (prData.length > 0 && merchandiseData) {
            const orgPrData = prData[0]
            merChandise = merchandiseData[orgPrData.amount];
        }
        var settings = {
            infinite: false,
            slidesToScroll: 1,
            variableWidth: true,
            initialSlide: 0,
        };
        const extractTeamInfo = (teamName) => {
            const teamMatch = teamName.match(/^Team\s*(\d+)/i);
            if (teamMatch) {
                return `T${teamMatch[1]}`;
            }
            return teamName;
        };
        const hasOriginalMax = contest.guaranteed_prize == "4" ? contest.guaranteed_plus_prize.some(item => item.original_max) : false;
        return (
            <>
                <div className="contest-list-wrapper-phase-5">
                    {!this.state.isSecIn && <div className='share-new-view' onClick={() => this.modalContestShare(data)}>
                        <div className="share-text"><Trans>Share this contest with your friends!</Trans></div>
                        <i className='icon-share' />
                    </div>}
                    <div className={`contest-list contest-list-responsive  ${'my-contest-brder'} ${isResponsiveModule(1)}`}>
                        <div className="contest-list-header contest-list-header-my" onClick={(event) => (this.setState({ showTeamModal: false }), this.props.ContestDetailShow(contest, 2, event))}>
                            <div className={`contest-list-new-wraper contest-list-new-wraper-my ${isResponsiveModule(1)}`}>

                                <div className="contest-heading">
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
                                    <div>
                                        <div className="heading-join-btn-con">
                                            <h3 className="win-type">
                                                {
                                                    contest.contest_title ?
                                                        <span className="position-relative merchndise-sec new-merchndise-sec">
                                                            <span className='contest-prize-spanable contest-prize-spanable-new'>{contest.contest_title}
                                                            </span>
                                                        </span>
                                                        :
                                                        <span className="position-relative merchndise-sec new-merchndise-sec" onClick={(event) => (this.setState({ showTeamModal: false }), this.props.ContestDetailShow(contest, 1, event))}>
                                                            <span className="prize-pool-text text-capitalize">
                                                                {this.getPrizeAmount(contest.prize_distibution_detail)}</span>
                                                        </span>
                                                }
                                            </h3>
                                            {((parseInt(contest.user_joined_count) < parseInt(contest.multiple_lineup)) && (parseInt(contest.size) > parseInt(contest.total_user_joined))) && <div className={`display-table-cell v-mid position-relative entry-criteria entry-criteria-phase5 ${this.isBigCurrency(contest)?'big-currency':''}`}>
                                                <Button className={"white-base btnStyle btn-rounded" + (isRookie ? ' btn-rookie' : '') + ((bn_state == 1 || bn_state == 2) ?
                                                    (contest.entry_fee != '0') ? ' geo-disabled' : ' ' : '')} bsStyle="primary" onClick={(event) => this.geoValidate(event, contest, bn_state)}
                                                    disabled={!((parseInt(contest.user_joined_count) < parseInt(contest.multiple_lineup)) && (parseInt(contest.size) > parseInt(contest.total_user_joined)))}>
                                                    {
                                                        contest.entry_fee > 0 ? ((contest.prize_type == 1 || contest.prize_type == 0 || contest.prize_type == 2) ?
                                                            <React.Fragment>
                                                                {
                                                                    contest.currency_type == 2 ?
                                                                        <LazyImage className="img-coin" alt='' src={Images.IC_COIN} />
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
                                                                {Utilities.numberWithCommas(contest.entry_fee)}
                                                            </React.Fragment>
                                                        ) : AppLabels.FREE
                                                    }
                                                    {isRookie && <LazyImage style={{ top: '-23px' }} src={Images.ROOKIE_LOGO} alt='' className={'rookie-img' + (!((parseInt(contest.user_joined_count) < parseInt(contest.multiple_lineup)) && (parseInt(contest.size) > parseInt(contest.total_user_joined))) ? ' img-dis' : '')} />}
                                                </Button>
                                            </div>}
                                        </div>
                                        {contest.is_2nd_inning == 1 &&
                                            <OverlayTrigger trigger={['hover']} placement="right" overlay={
                                                <Tooltip id="tooltip" >
                                                    <strong>{AppLabels.SEC_INNING_CHANCES}</strong>
                                                </Tooltip>
                                            }><span onClick={(e) => e.stopPropagation()} className='sec-inning-tooltip'>{AppLabels.SEC_INNING}</span></OverlayTrigger>}
                                    </div>
                                </div>
                                <div className={`display-table ${(contest.show_progress_bar == "0" &&  window.innerWidth > 550) ? " justify-content-between" : "" }`}>
                                    {contest.show_progress_bar == "0" &&
                                        <div className='display-table-cell'>
                                            <div className='participatns-joined-tag mt-2'>
                                                <i className='icon-parti-ic ' /> {Utilities.numberWithCommas(parseFloat(contest.total_user_joined))}{' '} <Trans>Participant(s) joined</Trans>
                                            </div>
                                        </div>}
                                    {contest.show_progress_bar == "1" && <div className="progress-bar-default display-table-cell v-mid" onClick={(event) => this.props.ContestDetailShow(contest, 3, event)}>
                                        {
                                          contest.show_progress_bar == "1" &&  (contest.size > 100 || window.innerWidth > 550) &&
                                            this.progressBarDisplay(contest)}
                                    </div>}
                                    <div className={`display-table-cell v-mid position-relative entry-criteria entry-criteria-mobile ${this.isBigCurrency(contest)?'big-currency':''}`}>
                                        <Button className={"white-base btnStyle btn-rounded" + (isRookie ? ' btn-rookie' : '') + ((bn_state == 1 || bn_state == 2) ?
                                            (contest.entry_fee != '0') ? ' geo-disabled' : ' ' : '')} bsStyle="primary" onClick={(event) => this.geoValidate(event, contest, bn_state)}
                                            disabled={!((parseInt(contest.user_joined_count) < parseInt(contest.multiple_lineup)) && (parseInt(contest.size) > parseInt(contest.total_user_joined)))}>
                                            {
                                                contest.entry_fee > 0 ? ((contest.prize_type == 1 || contest.prize_type == 0 || contest.prize_type == 2) ?
                                                    <React.Fragment>
                                                        {
                                                            contest.currency_type == 2 ?
                                                                <LazyImage className="img-coin" alt='' src={Images.IC_COIN} />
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
                                                        {Utilities.numberWithCommas(contest.entry_fee)}
                                                    </React.Fragment>
                                                ) : AppLabels.FREE
                                            }
                                            {isRookie && <LazyImage style={{ top: '-23px' }} src={Images.ROOKIE_LOGO} alt='' className={'rookie-img' + (!((parseInt(contest.user_joined_count) < parseInt(contest.multiple_lineup)) && (parseInt(contest.size) > parseInt(contest.total_user_joined))) ? ' img-dis' : '')} />}
                                        </Button>
                                    </div>
                                </div>
                            </div>
                            <div className={`fter-content fter-content-contest my-jnd-sc-new`}>
                                <div className={`innr-flt ${contest.size <= 100 ? 'innrflt-hidemobile' : ''}`}>
                                <div className='innr-flt-round innr-flt-round-contest'>
                                    <div className='tool-wrp'>
                                        {this.state.showTooltip ?
                                            <OverlayTrigger
                                                placement='bottom'
                                                overlay={<Tooltip id="tooltip" className={`tooltip-featured ${!this.state.showTooltip ? "phase5-tooltip-scroll" : "phase5-tooltip"} `}><span className='d-flex align-items-center'>First Prize = {' '} {contest.guaranteed_prize == "4" && contest.guaranteed_plus_prize && contest.guaranteed_plus_prize.length > 0 ?
                                                        <>
                                                            {contest.guaranteed_plus_prize[0].prize_type == "1" ? Utilities.getMasterData().currency_code : contest.guaranteed_plus_prize[0].prize_type == "0" ? "B" : contest.guaranteed_plus_prize[0].prize_type == "2" ? <LazyImage
                                                                src={Images.IC_COIN}
                                                                width="14px"
                                                                height="14px"
                                                            /> : ''}{Utilities.getPrizeInWordFormat(contest.guaranteed_plus_prize[0].amount)}
                                                        </>
                                                        : this.props.getPrizeForRank(1, contest.prize_distibution_detail, merChandise, isPrize, contest)}</span></Tooltip>}>
                                                <span className='rnk-tx' onClick={(e) => e.stopPropagation()}>
                                                    <LazyImage src={Images.ICON_ST_IMG} alt="1st" className='icon-st-img' />
                                                    {contest.guaranteed_prize == "4" && contest.guaranteed_plus_prize && contest.guaranteed_plus_prize.length > 0 ?
                                                        <>
                                                            {contest.guaranteed_plus_prize[0].prize_type == "1" ? Utilities.getMasterData().currency_code : contest.guaranteed_plus_prize[0].prize_type == "0" ? "B" : contest.guaranteed_plus_prize[0].prize_type == "2" ? <LazyImage
                                                                src={Images.IC_COIN}
                                                                width="14px"
                                                                height="14px"
                                                            /> : ''}{Utilities.getPrizeInWordFormat(contest.guaranteed_plus_prize[0].amount)}
                                                        </>
                                                        : this.props.getPrizeForRank(1, contest.prize_distibution_detail, merChandise, isPrize, contest)}
                                                                                             {/* {this.getPrizeForRank(1, contest.prize_distibution_detail, merChandise, isPrize, contest)} */}
                                                    {/* {this.props.getPrizeForRank(1, contest.prize_distibution_detail, merChandise, isPrize, contest)} */}
                                                </span>
                                            </OverlayTrigger>
                                            :
                                            <span className='rnk-tx' onClick={(e) => e.stopPropagation()}>
                                                <LazyImage src={Images.ICON_ST_IMG} alt="1st" className='icon-st-img' />
                                                {contest.guaranteed_prize == "4" && contest.guaranteed_plus_prize && contest.guaranteed_plus_prize.length > 0 ?
                                                    <>
                                                        {contest.guaranteed_plus_prize[0].prize_type == "1" ? Utilities.getMasterData().currency_code : contest.guaranteed_plus_prize[0].prize_type == "0" ? "B" : contest.guaranteed_plus_prize[0].prize_type == "2" ? <LazyImage
                                                            src={Images.IC_COIN}
                                                            width="14px"
                                                            height="14px"
                                                        /> : ''}{Utilities.getPrizeInWordFormat(contest.guaranteed_plus_prize[0].amount)}
                                                    </>
                                                    : this.props.getPrizeForRank(1, contest.prize_distibution_detail, merChandise, isPrize, contest)}
                                                {/* {this.props.getPrizeForRank(1, contest.prize_distibution_detail, merChandise, isPrize, contest)} */}
                                            </span>
                                        }
                                    </div>
                                     {
                                        //contest.guaranteed_prize != "4" && 
                                     this.props.getPrizePer(contest)}
                                     {/* {contest.guaranteed_prize == "4" && this.props.getPrizePerGplus(contest)} */}
                                    {hasOriginalMax && <i className='icon-gplus-arrow' />}
                                    </div>
                                    <span>
                                        {
                                            <div className='tool-wrp'>
                                                {this.state.showTooltip ?
                                                    <OverlayTrigger
                                                        placement='bottom'
                                                        overlay={<Tooltip id="tooltip" className={`tooltip-featured ${!this.state.showTooltip ? "phase5-tooltip-scroll" : "phase5-tooltip  tmtip"}`}>{AppLabels.JoinWithUpto} {contest.multiple_lineup} {AppLabels.TEAMS}
                                                        </Tooltip>}>
                                                        <span className="multi-feat-txt" onClick={(e) => e.stopPropagation()}>
                                                            {
                                                                contest.multiple_lineup > 1 ?
                                                                    <>
                                                                        <i className='icon-m-lineup-f' /> <span className='mlti-sc'><span className='hide-lbl-mobile'>{AppLabels.Upto}</span> {contest.multiple_lineup}</span>
                                                                    </>
                                                                    :
                                                                    <>
                                                                        <i className='icon-single-team' /> <span className='mlti-sc'> <span className='hide-lbl-mobile'>1 Team</span></span>
                                                                    </>
                                                            }
                                                        </span>
                                                    </OverlayTrigger>
                                                    :
                                                    <span className="multi-feat-txt" onClick={(e) => e.stopPropagation()}>
                                                        {
                                                            contest.multiple_lineup > 1 ?
                                                                <>
                                                                    <i className='icon-m-lineup-f' /> <span className='mlti-sc'><span className='hide-lbl-mobile'>{AppLabels.Upto}</span> {contest.multiple_lineup}</span>
                                                                </>
                                                                :
                                                                <>
                                                                    <i className='icon-single-team' /> <span className='mlti-sc'><span className='hide-lbl-mobile'>1 Team</span></span>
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
                                                {this.state.showTooltip ? <OverlayTrigger
                                                    placement='bottom'
                                                    overlay={<Tooltip id="tooltip" className={`tooltip-featured ${!this.state.showTooltip ? "phase5-tooltip-scroll" : "phase5-tooltip bonustip"}`}>{AppLabels.CASH_BONUS_TEXT} {contest.max_bonus_allowed}% {AppLabels.CASH_BONUS_TO_ENTER_THIS_CONTEST}
                                                    </Tooltip>}>
                                                    <span className='cb-cash-txt hide-lbl-mobile' onClick={(e) => e.stopPropagation()}>
                                                        <i className='icon-bonus-footer' />
                                                        <span>{contest.max_bonus_allowed}%</span>
                                                    </span>
                                                </OverlayTrigger>
                                                    :
                                                    <span className='cb-cash-txt hide-lbl-mobile' onClick={(e) => e.stopPropagation()}>
                                                        <i className='icon-bonus-footer' />
                                                        <span>{contest.max_bonus_allowed}%</span>
                                                    </span>
                                                }
                                            </div>
                                        }
                                    </>
                                </div>
                                <div className='right-site-rk list-content-width'>
                                    {contest.show_progress_bar == "1" && contest.size <= 100 &&
                                        this.progressBarDisplay(contest, true)}
                                    {/* {
                                        contest.guaranteed_prize == 2 &&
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

                                    } */}
                                </div>
                            </div>
                            <div className='colps-section' onClick={(e) => e.stopPropagation()}>
                                <div className='frst-clp-sec frst-clp-sec-my'>
                                    <div className='jned-txt'>{AppLabels.JOINED_WITH} {(contest && contest.teams) ? contest.teams.length : 0} {(contest && contest.teams) ? (contest.teams.length > 1 ? 'teams' : 'team') : ''}</div>
                                    <i className={this.state.activeKey === idx.toString() ? 'icon-up-ar' : 'icon-down-ar'} onClick={(e) => this.expandTeams(contest.teams, idx.toString(), e)} />
                                </div>
                                <Slider {...settings} menuPlacement="right">
                                    {contest.teams.map((itm, idx) => {
                                        const result = extractTeamInfo(itm.team_name);
                                        return (
                                            <span
                                                key={idx}
                                                className={`tm-jond-sec`}>
                                                {result}
                                            </span>
                                        )
                                    })}
                                </Slider>
                                <div className={`collpse-wrp ${isResponsiveModule(1)}`}>
                                    {this.state.activeKey === idx.toString() &&
                                        this.state.teamRecord.map((team, index) => {
                                            const result = extractTeamInfo(team.team_name);
                                            if (this.isShowMoreTeams() && !this.state.isShowMore) {
                                                if (index >= this.getMoreTeamsCt()) {
                                                    return;
                                                }
                                            }
                                             return <div className={`collpse-sec ${isResponsiveModule(1)}`} key={index} onClick={(e) => this.openLineup(this.state.CollectionData, contest, team, '',false,window.innerWidth > 991 ? true : false, e)}>
                                                <div className='first-collp-div first-collp-div-5'>
                                                    <div className='d-flex-r'>
                                                        <div className='nm-tm-txt'>{result}</div>
                                                        {!this.props.showDFSMulti && isPlayingAnnounced == 1 && team.playing_unannounce_count > 0  && Number(team.playing_unannounce_count) > 0 && <div className='unannounced-text'>{`${team.playing_unannounce_count} ${AppLabels.UNANNOUNCED}`}</div>}
                                                    </div>
                                                    <div className='action-sec'>
                                                        <i className='icon-edit-line' onClick={(e) => this.openLineup(this.state.CollectionData, this.state.CollectionData, team, true, null, false, e)} />
                                                        <i className={`icon-switch-ic ${this.state.teamsList.length > this.state.teamRecord.length ? '' : ' dissabled'}`} onClick={(e) => this.state.teamsList.length > this.state.teamRecord.length ? this.redirectToSwitchTeam(e,this.props.fixtureData, contest, team, idx.toString()) : null} />
                                                    </div>
                                                </div>
                                                {/* <div className='scnd-collp-div  scnd-collp-div-desktop '>
                                                    {team.captain &&
                                                        <div className='caption-vice-view'>
                                                            <span className='c-tx'>{this.state.selectedSportId == SportsIDs.MOTORSPORTS ? "T" : "C"}</span>
                                                            <span className='overflow-mycontest-name'>{team.captain ? team.captain.display_name : ''}</span>
                                                        </div>}
                                                    {this.state.selectedSportId != SportsIDs.MOTORSPORTS && team.viceCaptain &&
                                                        <div className='caption-vice-view'>
                                                            <span className='v-tx'>VC</span>
                                                            <span className='overflow-mycontest-name'>{team.viceCaptain ? team.viceCaptain.display_name : ''}</span>
                                                        </div>}
                                                </div> */}
                                                <div className='scnd-collp-div scnd-collp-div-mobile'>
                                                    {team.captain &&
                                                        <>
                                                            <div className='player-image'><LazyImage className='image-jersey'
                                                                src={Utilities.playerJersyURL(team.captain.jersey)}
                                                                alt="" /></div>
                                                            <div className='caption-vice-view'>
                                                                <div className='caption-text'>{this.state.selectedSportId == SportsIDs.MOTORSPORTS ? "T" : "C"}</div>
                                                                <div className='overflow-mycontest-name'>{team.captain ? team.captain.display_name : ''}</div>
                                                            </div>
                                                        </>
                                                    }
                                                    {this.state.selectedSportId != SportsIDs.MOTORSPORTS && team.viceCaptain &&
                                                        <>
                                                            <div className='player-image'><LazyImage className='image-jersey'
                                                                src={Utilities.playerJersyURL(team.viceCaptain.jersey)}
                                                                alt="" /></div>
                                                            <div className='caption-vice-view'>
                                                                <div className='caption-text'>VC</div>
                                                                <div className='overflow-mycontest-name'>{team.viceCaptain ? team.viceCaptain.display_name : ''}</div>
                                                            </div>
                                                        </>
                                                    }
                                                </div>
                                            </div>
                                        })}
                                    {this.state.activeKey === idx.toString() && this.isShowMoreTeams() &&
                                        <div className='more-teams-ctr' onClick={() => { this.setState({ isShowMore: !this.state.isShowMore }) }}>
                                            <span>{this.state.isShowMore ? AppLabels.LessTeams : AppLabels.MoreTeams}</span>
                                            <i className={this.state.isShowMore ? 'icon-up-ar' : 'icon-down-ar'} />
                                        </div>}
                                </div>
                            </div>
                        </div>
                        {
                            isPrivate &&
                            <div className='private-contest-box live-box'>
                                <div className='left-content'>
                                    <span className='private-logo'>P</span>
                                    <span className="box-text">{AppLabels.PRIVATE_CONTEST}</span>
                                </div>
                                <div className='creator-info'>
                                    <span className="name box-text">{user_data.user_id === contest.creator.user_id ? 'YOU' : (contest.creator.name == '' ? contest.creator.user_name : contest.creator.name)}</span>
                                    <span className="img-wrp">
                                        <LazyImage src={(contest.creator && contest.creator.image !== '') ? Utilities.getThumbURL(contest.creator.image) : Images.DEFAULT_AVATAR} alt="" />
                                    </span>
                                </div>
                            </div>
                        }
                    </div>
                </div>
            </>
        );
    }
    sortList = (sortBy, order) => {
        if (sortBy == 'entryFee') {
            this.setState({
                sort_field: sortBy,
                sortinData: this.state.sortinData.sort((a, b) => (order == 'DESC' ? a.entry_fee - b.entry_fee : b.entry_fee - a.entry_fee)),
                sort_order: order,
                filterApply: true,
            })
        }
        if (sortBy == 'spots') {
            this.setState({
                sort_field: sortBy,
                sortinData: this.state.sortinData.sort((a, b) => (order == 'DESC' ? a.size - b.size : b.size - a.size)),
                sort_order: order,
                filterApply: true,
            })
        }
        if (sortBy == 'prizePool') {
            this.setState({
                sort_field: sortBy,
                sortinData: this.state.sortinData.sort((a, b) => (order == 'DESC' ? a.prize_pool - b.prize_pool : b.prize_pool - a.prize_pool)),
                sort_order: order,
                filterApply: true,
            })
        }
    }
    CleatSort = () => {
        this.setState({
            sort_field: '',
            filterApply: false,
            sortinData: this.state.publicContestList,
            sort_order: 'DESC',
            selTeamName: ''
        })
    }
    openTeamFilter = () => {
        this.setState({
            isOpenTeamModal: true
        })
    }
    hideTeamFilter = () => {
        this.setState({
            isOpenTeamModal: false
        })
    }
    filterTeamData = (selTeam) => {
        const { publicContestList } = this.state
        const teamFilter = publicContestList.filter((obj) =>
            obj.teams.some((itm) => itm.team_name === selTeam.team_name)
        )
        this.setState({
            sortinData: teamFilter,
            filterApply: true,
            selTeamName: selTeam.team_name
        })
        this.hideTeamFilter()
    }

    progressBarDisplay = (contest, progressSmall) => {
        const plusConfig = contest.guaranteed_prize == "4" ? JSON.parse(contest.plus_config) : ''
        return (
            <div className="progress-bar-value list-content-width" >
                {
                    <>
                        <span className="total-entries">
                            {this.showEntriesLeft(contest, contest.total_user_joined ,plusConfig)}{' '}
                            {progressSmall ? <>{AL.LEFT}</> : <>{AppLabels.SPOTS_LEFT}</>}
                        </span>
                        <span className="min-entries">{Utilities.numberWithCommas((contest.guaranteed_prize == "4" && Number(contest.size) <= Number(contest.total_user_joined)) ? plusConfig.max_size : contest.size)}{" " + AppLabels.SPOTS} </span></>
                }
                <ProgressBar now={this.ShowProgressBar(contest.total_user_joined, contest.size)} className={parseInt(contest.total_user_joined) >= parseInt(contest.minimum_size) ? '' : 'danger-area'} />
            </div>
        )

    }

    openFieldView = (e, team) => {
        e.stopPropagation();
        e.preventDefault();
        this.setState({ 
            sideView : true,
            fieldViewRightData: team,
            teamName: team.teamName
        })
    }

    sideViewHide = () => {
        this.setState({
            sideView: false
        })
    }

    render() {
        const {
            contestList,
            publicContestList,
            privateContestList,
            isLoaderShow,
            ShimmerList,
            bn_state,
            contestShare,
            contestShareData
        } = this.state;
        var settings = {
            touchThreshold: 10,
            infinite: false,
            slidesToScroll: 1,
            slidesToShow: 5,
            initialSlide: 0,
            className: 'slide-lister',
            responsive: [
                {
                    breakpoint: 500,
                    settings: {
                        slidesToScroll: 1,
                        slidesToShow: 2.3,
                        initialSlide: 0,
                    }
                },
                {
                    breakpoint: 400,
                    settings: {
                        slidesToScroll: 1,
                        slidesToShow: 2.1,
                    }
                },
                {
                    breakpoint: 360,
                    settings: {
                        slidesToScroll: 1,
                        slidesToShow: 2,
                    }
                }
            ]
        };
        const { FixturedPinContest, userData, merchandiseData } = this.props
        return (
            <div className={"web-container contest-listing-web-conatiner header-margin minus-header-height minus-header-height-new my-contest-list-wrap my-contest-list-new-wrapper " + ((publicContestList.length + privateContestList.length) != 0 ? " bg-common-white" : '') + (((publicContestList.length + privateContestList.length) == 0) ? "is-nodata " : "") + isResponsiveModule(1)}>
                {(publicContestList.length + privateContestList.length) == 0 && <div className={`my-team-stadium-background-view ${isResponsiveModule(1)}`} />}
                <div className="webcontainer-inner-new">
                    <Row>
                        <Col sm={12}>
                            <InfiniteScroll
                                style={{ overflow: 'hidden !important' }}
                                dataLength={contestList.length}
                                pullDownToRefresh={false}
                                hasMore={false}
                                scrollableTarget='test'
                                loader={
                                    isLoaderShow == true &&
                                    <h4 className='table-loader'>{AppLabels.LOADING_MSG}</h4>
                                }>
                                {
                                    privateContestList && privateContestList.length > 0 &&
                                    <React.Fragment>
                                        {
                                            _Map(privateContestList, (item, idx) => {
                                                return <React.Fragment>
                                                    {this.RenderContestCard(item, true, idx, merchandiseData, userData)}
                                                </React.Fragment>
                                            })
                                        }
                                    </React.Fragment>
                                }
                                {
                                    publicContestList && publicContestList.length > 0 &&
                                    <React.Fragment>
                                        {
                                            _Map(publicContestList, (item, idx) => {
                                                return <React.Fragment key={idx}>
                                                    {this.RenderContestCard(item, false, idx, merchandiseData, userData)}
                                                </React.Fragment>
                                            })
                                        }
                                    </React.Fragment>
                                }
                                {
                                    publicContestList.length == 0 && privateContestList.length == 0 && isLoaderShow &&
                                    ShimmerList.map((item, index) => {
                                        return (
                                            <Shimmer key={index} index={index} />
                                        )
                                    })
                                }
                                {
                                    ((publicContestList.length + privateContestList.length) == 0) && !isLoaderShow && this.state.myContestCount==0 &&
                                    <NoDataView
                                        BG_IMAGE={Images.no_data_bg_image}
                                        CENTER_IMAGE={DARK_THEME_ENABLE ? Images.DT_BRAND_LOGO_FULL : Images.NO_DATA_VIEW}
                                        MESSAGE_1= {<Trans>You haven’t joined a contest yet!</Trans>}
                                        MESSAGE_3={<Trans>The first step to winning starts here.</Trans>}
                                        BUTTON_TEXT={AppLabels.JOIN_CONTEST}
                                        onClick={(e) => this.props.handleTab ? this.props.handleTab(e, 0) : null}
                                    />
                                }
                            </InfiniteScroll>
                        </Col>
                        {
                            (publicContestList.length + privateContestList.length == 0) &&
                            FixturedPinContest && FixturedPinContest.length > 0 && this.state.myContestCount==0 &&
                            <Col sm={12}>
                                <div className='curtd-txt'><span>{AppLabels.Curated}</span>  <i className='icon-down-ar' /></div>
                                <div className='pin-area'>
                                    <ReactSlickSlider settings={settings}>
                                        {
                                            FixturedPinContest &&
                                            _Map(FixturedPinContest, (itm, idx) => {
                                                let leftSpots = parseInt(itm.size) - parseInt(itm.total_user_joined)
                                                let totalLeftPer = (parseInt(leftSpots) / parseInt(itm.size)) * 100
                                                const prizeData = JSON.parse(itm.prize_distibution_detail)
                                                const isPrize = prizeData.some((item) => item.prize_type == 3)
                                                const plusConfig = itm.guaranteed_prize == "4" ? JSON.parse(itm.plus_config) : '';
                                                return (
                                                    <React.Fragment key={itm.collection_master_id}>
                                                        <div className='pinned-cont'>
                                                            <div className='ctst-name'>{itm.contest_name}</div>
                                                            <div className='prz-txt' style={{ display: "flex", justifyContent: "center" }}>{this.getPrizeAmount(itm.prize_distibution_detail, true)}</div>
                                                            <div className='frst-pr'>
                                                                <LazyImage src={Images.ICON_ST_IMG} alt="1st" className='icon-st-img' />
                                                                <span className='px-txt'>Prize:</span> {''} 
                                                                {itm.guaranteed_prize == "4" && itm.guaranteed_plus_prize && itm.guaranteed_plus_prize.length > 0 ?
                                                                    <>
                                                                        {itm.guaranteed_plus_prize[0].prize_type == "1" ? Utilities.getMasterData().currency_code : itm.guaranteed_plus_prize[0].prize_type == "0" ? "B" : itm.guaranteed_plus_prize[0].prize_type == "2" ? <LazyImage
                                                                            src={Images.IC_COIN}
                                                                            width="14px"
                                                                            height="14px"
                                                                        /> : ''}{Utilities.getPrizeInWordFormat(itm.guaranteed_plus_prize[0].amount)}
                                                                    </>
                                                                    :  this.props.getPrizeForRank(1, itm.prize_distibution_detail, '', isPrize, itm)}
                                                               
                                                            </div>
                                                            {itm.show_progress_bar == "0" &&
                                                                <div className=''>
                                                                    <div className='participatns-joined-tag mt-2 mb-2 ml-2 justify-content-center'>
                                                                        <i className='icon-parti-ic' /> {Utilities.numberWithCommas(parseFloat(itm.total_user_joined))} {' '}<Trans>Participant(s) joined</Trans>
                                                                    </div>
                                                                </div>}
                                                            {itm.show_progress_bar == "1" && <div className='prg-br progress-bar-default progress-bar-default-phase5'>
                                                                <ProgressBar now={this.ShowProgressBar(itm.total_user_joined, itm.size)} className={totalLeftPer <= 10 ? 'danger-area' : ''} />
                                                            </div>}
                                                           {itm.show_progress_bar == "1" && <div className='lft-spt'>
                                                                {this.showEntriesLeft(itm, itm.total_user_joined,plusConfig)}
                                                                {" " + AppLabels.SPOTS_LEFT}
                                                            </div>}
                                                            <div className={'txt-entr curated ' + ((bn_state == 1 || bn_state == 2) ?
                                                                (itm.entry_fee != '0') ? ' geo-disabled' : ' ' : '')} onClick={(event) => this.geoValidate(event, itm, bn_state)}
                                                                disabled={!((parseInt(itm.user_joined_count) < parseInt(itm.multiple_lineup)) && (parseInt(itm.size) > parseInt(itm.total_user_joined)))}>
                                                                {
                                                                    itm.entry_fee > 0 ? ((itm.prize_type == 1 || itm.prize_type == 0 || itm.prize_type == 2) ?
                                                                        <React.Fragment>
                                                                            {
                                                                                itm.currency_type == 2 ?
                                                                                    <LazyImage className="img-coin" alt='' src={Images.IC_COIN} />
                                                                                    :
                                                                                    <span>
                                                                                        {Utilities.getMasterData().currency_code}
                                                                                    </span>
                                                                            }
                                                                            {formatEntryFee(Utilities.numberWithCommas(itm.entry_fee))}
                                                                        </React.Fragment>
                                                                        :
                                                                        <React.Fragment>
                                                                            <span >
                                                                                <i className="icon-bean"></i>
                                                                            </span>
                                                                            {formatEntryFee(Utilities.numberWithCommas(itm.entry_fee))}
                                                                        </React.Fragment>
                                                                    ) : AppLabels.FREE
                                                                }
                                                            </div>
                                                        </div>
                                                    </React.Fragment>
                                                )
                                            })
                                        }
                                    </ReactSlickSlider>
                                </div>
                            </Col>
                        }
                    </Row>
                    <SwitchTeamModal mShow={this.state.showSwitchTeamModal} mHide={() => { this.setState({ showSwitchTeamModal: false }) }}
                        history={this.props.history}
                        refreshModal={() => {
                            this.setState({
                                activeKey: '',
                                showSwitchTeamModal: false,
                            }, () => {
                                this.getMyContest()
                            })
                        }}
                        state={{ fixtureData: this.state.fixtureData, contestData: this.state.contestData, teamData: this.state.teamData, teamsList: this.state.teamsList, isSecondInning: this.props.isSecIn, aadharData: this.props.aadharData }}
                    />
                    {contestShare && (
                        <ContestShareModal
                            IsShow={contestShare}
                            contestShareData={contestShareData}
                            IsHide={() => this.contestShareHide()}
                            isResponsive={isResponsiveModule()}
                            timerCallback={this.state.timerCallback}
                            merchandiseData={merchandiseData}
                            {...this.props}
                        />
                    )}
                    {this.state.sideView &&
                        <FieldViewRight
                            SelectedLineup={this.state.lineupArr ? this.state.lineupArr : []}
                            MasterData={this.state.MasterData}
                            LobyyData={this.props.LobyyData}
                            FixturedContest={this.state.myContestData}
                            isFrom={this.state.isFrom}
                            from={'MyContest'}
                            isFromtab={this.state.isFromtab}
                            isFromUpcoming={true}
                            rootDataItem={this.state.CollectionData}
                            team={this.state.fieldViewRightData}
                            team_name={this.state.teamName}
                            resetIndex={1}
                            TeamMyContestData={this.state.fieldViewRightData}
                            isFromMyTeams={true}
                            ifFromSwitchTeamModal={this.state.ifFromSwitchTeamModal}
                            rootitem={this.state.CollectionData}
                            sideViewHide={this.sideViewHide}
                            isPlayingAnnounced={this.props.LobyyData.playing_announce}
                            isSecIn={this.state.isSecIn}
                            team_count={this.state.team_count}
                            updateTeamDetails={this.state.updateTeamDetails}
                            history={this.props.history}
                            TotalSalary={100}
                            contestItem={this.state.contestItem}
                            showDFSMulti={this.props.showDFSMulti}
                        />
                    }
                </div>
            </div>
        )
    }
}