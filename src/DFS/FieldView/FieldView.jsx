import React, { Suspense, lazy } from 'react';
import ls from 'local-storage';
import Images from 'components/images';
import WSManager from "WSHelper/WSManager";
import * as WSC from "WSHelper/WSConstants";
import * as Constants from "helper/Constants";
import MyAlert from 'Modals/MyAlert';
import { Utilities, _isUndefined, _Map, _isEmpty, _cloneDeep, _sumBy, isResponsiveModule, formatEntryFee } from 'Utilities/Utilities';
import { SportsIDs } from "JsonFiles";
import { AppLabels } from "helper/AppLabels";
import { Helmet } from "react-helmet";
import MetaData from "helper/MetaData";
import { AppSelectedSport, IS_BRAND_ENABLE, SELECTED_GAMET, GameType } from 'helper/Constants';
import { getDtTeamDetail } from 'WSHelper/WSCallings';
import SliderPerfectLineupModal from 'DFS/Component/Guru/SliderPerfectLineupModal';
import { Trans } from 'react-i18next';
import LazyImage from 'LazyImage';
import NewPlayerCard from 'Modals/NewPlayerCard';
import { isTablet } from "react-device-detect";
import FieldBenchPlayer from './FieldBenchPlayer';
import UpcomingTeamBench from 'DFS/Component/Bench/UpcomingTeamBench';
import { getTeamDetails } from 'DFS/Actions';
import PlayerCardLiveUpc from 'Modals/PlayerCardLiveUpc';
const SubstitubeModal = lazy(() => import('DFS/Component/Bench/SubstitubeModal'));
var i = 0;
var globalThis = null;
export default class FiledView extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            profileDetail: ls.get('profile') || '',
            userName: '',
            isSearchable: false,
            MasterData: [],
            LobyyData: [],
            lineupArr: [],
            allPosition: [],
            maxPlayers: [],
            isFieldView: true,
            FixturedContest: [],
            isFrom: '',
            isEditLineup: false,
            TeamMyContestData: '',
            collection_master_id: '',
            rootDataItem: [],
            myContestData: '',
            isFromtab: '',
            isFromRoster: '',
            showResetAlert: false,
            tempLineupArr: [],
            homePlayerCount: 0,
            awayPlayerCount: 0,
            isFromMyTeams: false,
            ifFromSwitchTeamModal: false,
            resetIndex: -1,
            isDreamTeam: false,
            teamName: this.props.location ? this.props.location.state.team_name : ls.get('profile').user_name,
            showDFSMulti : this.props.location ? this.props.location.state.showDFSMulti : false,
            switchTeamPreview: this.props.location ? this.props.location.state.switchTeamPreview : false,
            user_Name: this.props.teamDetails ? this.props.teamDetails.user_name : '',
            current_sports_id: AppSelectedSport,
            allowCollection: Utilities.getMasterData().a_collection,
            playerCard: {},
            showPlayeBreakDown: false,
            selectedGame: '',
            league_id: this.props.location ? this.props.location.state.league_id : '',
            boosterExpand: false,
            boosterTeamInfo: this.props.boosterTeamInfo ? this.props.boosterTeamInfo : {},
            isBenchEnable: Utilities.getMasterData().bench_player == '1',
            benchPlayer: [],
            isReverseF: false,
            isSecIn: false,
            isPlayingAnnounced: 0,
            subM: false,
            subData: '',
            subBenchAry: [],
            subLineupAry: [],
            isBSOFV: false,
            isFromBS: false,
            avilableBudget: '',
            perfectLineupSlider: false,
            apicalled: false,
            teamDetails: {},
            boosterObj: '',
            is_bench_modal: false,
            isBenchUpdate: false,
            gameStatus: 0,
            isClone: false,
            matchStatus: '', //live ,upcoming or completed
            showPlayerSlider: false,
            selectedPlayerIndex: 0,
            week_id:
                (this.props.CollectionData && this.props.CollectionData.week_id) ||
                (this.props.location &&
                    this.props.location.state &&
                    this.props.location.state.contestItem &&
                    this.props.location.state.contestItem.week_id) ||
                (this.props.fixtureData && this.props.fixtureData.week_id) ||
                0,
        }
        i = 0
    }
    isPopupView = () => {
        return this.state.isDreamTeam || (!this.props.isFieldViewRight || isTablet) || Number(this.state.gameStatus) > 0
    }
    UNSAFE_componentWillMount() {
        if (Utilities.getMasterData().a_dfst == 1) {
            ls.set('isDfsTourEnable', false)
        }
        Utilities.setScreenName('fieldview')
        this.setPropsVar();
        if (SELECTED_GAMET != GameType.MultiGame && SELECTED_GAMET != GameType.Free2Play) {
            WSManager.setPickedGameType(GameType.DFS);
        }
    }
    componentWillUnmount() {
        document.body.classList.remove('modal-open-bg');
    }
    isUpdateBench = (b1, b2) => {
        return JSON.stringify(b1) != JSON.stringify(b2);
    }
    UNSAFE_componentWillReceiveProps(nextProps) {
        if (this.props.SelectedLineup != nextProps.SelectedLineup || nextProps.updateTeamDetails != this.props.updateTeamDetails || this.props.MasterData != nextProps.MasterData || this.isUpdateBench(this.props.benchPlayer, nextProps.benchPlayer) && !nextProps.isDreamTeam) {
            setTimeout(() => {
                this.setState({
                    team_count: nextProps.team_count,
                    benchPlayer: nextProps.benchPlayer || [],
                    userName: nextProps.userName,
                    allPosition: nextProps.allPosition,
                    boosterTeamInfo: nextProps.MasterData,
                    teamDetails: nextProps.MasterData
                })
                if (!this.props.isFromUpcoming) {
                    if (nextProps.MasterData != this.state.MasterData) {
                        this.setPropsVar();
                    }
                }
                else {
                    this.getTeamDetailCall(nextProps);
                }
            }, 100)
        }
    }
    setPropsVar() {
        let propsData = '';
        if (this.props.location && this.props.location.state) {
            propsData = this.props.location.state;
        }
        else {
            propsData = this.props;
        }
        let { current_sport, from, MasterData, LobyyData, SelectedLineup, FixturedContest, isFrom, isEdit, team, rootitem, rootDataItem, contestItem, isFromtab, isFromMyTeams, ifFromSwitchTeamModal, resetIndex, team_name, user_name, league_id, benchPlayer, isReverseF, isSecIn, isPlayingAnnounced, isBSOFV, isNF, isFromUpcoming, isFromBS, TotalSalary, team_count, lData, isFromCompare, fixtureData, teamDetails, isClone,showDFSMulti } = propsData;
        if (current_sport && current_sport != this.state.current_sports_id) {
            this.setState({
                current_sports_id: current_sport
            })
        }
        this.setState({
            isSearchable: false,
            MasterData: from == 'MyContest' ? [] : (MasterData || []),
            LobyyData: LobyyData || [],
            lineupArr: SelectedLineup || [],
            allPosition: from == 'MyContest' ? [] : (MasterData ? (MasterData.all_position || []) : []),
            maxPlayers: from == 'MyContest' ? [] : (MasterData ? (MasterData.team_player_count || []) : []),
            isFieldView: true,
            FixturedContest: FixturedContest || [],
            isFrom: from == 'MyContest' ? from : isFrom,
            isEditLineup: from == 'MyContest' ? isEdit : false,
            TeamMyContestData: (from == 'MyContest' || isFrom == 'MyContest' ? team : isFrom && isFrom == 'editView' ? team : '') || '',
            collection_master_id: from == 'MyContest' ? rootitem.collection_master_id : '',
            rootDataItem: from == 'MyContest' ? rootitem : (isFrom && isFrom == 'editView' ? rootDataItem : (isFrom && isFrom == 'contestJoin' ? rootDataItem : '')),
            myContestData: (from && from == 'MyContest') ? contestItem : ((isFrom && isFrom == 'editView') ? FixturedContest : ''),
            isFromtab: from && from == 'MyContest' ? isFromtab : ((isFrom && isFrom == 'editView') ? FixturedContest : ((isFrom && isFrom == 'rank-view') ? 11 : '')),
            isFromRoster: isFrom && isFrom == 'editView' ? isFrom : '',
            showResetAlert: false,
            tempLineupArr: [],
            homePlayerCount: ls.get('home_player_count') ? ls.get('home_player_count') : 0,
            awayPlayerCount: ls.get('away_player_count') ? ls.get('away_player_count') : 0,
            isFromMyTeams: isFromMyTeams ? isFromMyTeams : false,
            ifFromSwitchTeamModal: ifFromSwitchTeamModal && this.props.location ? this.props.location.state.ifFromSwitchTeamModal : false,
            resetIndex: resetIndex ? resetIndex : -1,
            teamName: team_name,
            league_id: league_id,
            benchPlayer: benchPlayer ? benchPlayer : (ls.get('bench_data') ? ls.get('bench_data') : []),
            isReverseF: isReverseF == 0 ? false : isReverseF == 1 ? true : (isReverseF || false),
            isSecIn: isSecIn || false,
            isPlayingAnnounced: isPlayingAnnounced || 0,
            isBSOFV: isBSOFV || false,
            isNF: isNF || false,
            isFromUpcoming: isFromUpcoming || false,
            isFromBS: isFromBS || false,
            TotalSalary: TotalSalary,
            team_count: team_count ? team_count : this.props.location && this.props.location.state.team_count ? this.props.location.state.team_count : {},
            lData: lData,
            isFromCompare: isFromCompare,
            fixtureData: fixtureData || [],
            teamDetails: teamDetails || [],
            gameStatus: (isFrom && isFrom == 'rank-view') ? 1 : this.state.gameStatus,
            isClone: isClone || false
        }, () => {
            let Budget = _sumBy(this.state.lineupArr, function (o) { return parseFloat(o.salary, 10); })
            let BudgetFinal = this.state.TotalSalary - Budget;
            this.setState({ avilableBudget: BudgetFinal })
            if (this.state.isBenchEnable && !this.state.isSecIn && !this.state.isReverseF && SELECTED_GAMET == GameType.DFS && this.state.isFrom && this.state.isFrom == 'rank-view') {
                this.setSubstituteData(this.state.lineupArr, this.state.benchPlayer)
            }
        })
    }
    filterLineypArrByPosition = (position) => {
        let tmpLineupArray = this.state.lineupArr; // && this.state.lineupArr.sort((a, b) => (b.fantasy_score - a.fantasy_score))
        let arrPositionOfSelectedPlayer = tmpLineupArray && tmpLineupArray.filter(function (item) {
            return item.position == position
        })
        return arrPositionOfSelectedPlayer
    }
    TempfilterLineypArrByPosition = (player) => {

        let arrPositionOfSelectedPlayer = this.state.tempLineupArr.filter(function (item) {
            return item.position == player.position
        })
        return arrPositionOfSelectedPlayer
    }
    checkPlayerExistInLineup(player) {
        var isExist = false
        for (var selectedPlayer of this.state.lineupArr) {
            if (selectedPlayer.player_uid == player.player_uid) {
                isExist = true
                break
            }
        }
        return isExist
    }
    toggleFields = (mode) => {
        this.setState({ isFieldView: mode })
        i = 0;
    }
    removePlayerFromLineup = (player) => {
        i = 0;
        let lineupArr = this.state.lineupArr;
        let TempArrLineup = this.state.tempLineupArr
        if (this.checkPlayerExistInLineup(player)) {
            var index = 0;
            for (var selectedPlayer of this.state.lineupArr) {
                if (selectedPlayer.player_uid == player.player_uid) {
                    TempArrLineup.push(selectedPlayer)
                    lineupArr.splice(index, 1);
                }
                index++
            }
        }
        this.setState({ tempLineupArr: TempArrLineup })
        this.setState({ lineupArr: lineupArr })
        ls.set('Lineup_data', lineupArr)
        if (player.team_abbreviation == this.state.LobyyData.home || player.team_abbr == this.state.LobyyData.home) {
            let homePlayerCount = this.state.homePlayerCount;
            homePlayerCount = homePlayerCount - 1;
            setTimeout(() => {
                this.setState({
                    homePlayerCount: homePlayerCount
                }, () => {
                    ls.set('home_player_count', homePlayerCount);
                })
            }, 100);
        } else {
            let awayPlayerCount = this.state.awayPlayerCount;
            awayPlayerCount = awayPlayerCount - 1;
            setTimeout(() => {
                this.setState({
                    awayPlayerCount: awayPlayerCount
                }, () => {
                    ls.set('away_player_count', awayPlayerCount);
                })
            }, 100);
        }
    }
    resetConfirm() {
        this.setState({ showResetAlert: true })
    }
    resetConfirmHide() {
        this.setState({ showResetAlert: false })
    }
    resetLineup = () => {
        this.setState({ showResetAlert: false })
        this.setState({ lineupArr: [] })
        this.setState({ selectedCaptain: '', salaryCap: this.state.salaryCapDefault })
        this.setState({ AvgSalaryPlayer: parseFloat(this.state.salaryCapDefault) / this.state.maxPlayers })
        WSManager.clearLineup();
    }
    EditMyLineup = (e) => {
        let { team, rootitem, contestItem, isNF, } = this.props && this.props.location ? this.props.location.state : this.props;
        e.stopPropagation()
        let urlData = this.state.rootDataItem;
        let dateformaturl = Utilities.getUtcToLocal(urlData.season_scheduled_date);
        dateformaturl = new Date(dateformaturl);
        let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
        let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
        dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();
        let homePlayerCount = 0;
        let awayPlayerCount = 0;
        if (typeof this.state.lineupArr != 'undefined' && this.state.lineupArr.length > 0) {
            this.state.lineupArr.map((lineupItem, lineupIndex) => {
                if (SELECTED_GAMET != GameType.MultiGame) {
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
        if (Constants.SELECTED_GAMET != Constants.GameType.MultiGame) {
            if (!urlData.home) {
                urlData['home'] = urlData.match_list[0].home
                urlData['away'] = urlData.match_list[0].away
            }
            lineupPath = '/lineup/' + urlData.home + "-vs-" + urlData.away + "-" + dateformaturl
            this.props.history.push({ pathname: lineupPath.toLowerCase(), state: { SelectedLineup: this.state.lineupArr, MasterData: this.state.MasterData, LobyyData: _isEmpty(this.state.LobyyData) ? urlData : this.state.LobyyData, FixturedContest: this.state.myContestData, team: this.state.TeamMyContestData, from: 'editView', rootDataItem: urlData, isFromMyTeams: true, ifFromSwitchTeamModal: this.state.ifFromSwitchTeamModal, resetIndex: 1, teamitem: team, collection_master_id: contestItem.collection_master_id, league_id: contestItem.league_id, isReverseF: contestItem.is_reverse || false, isSecIn: contestItem.is_2nd_inning == 1, isPlayingAnnounced: rootitem.playing_announce, isNF: isNF, isFromUpcoming: true } });
        }
        else {
            let pathurl = Utilities.replaceAll(urlData.collection_name, ' ', '_');
            lineupPath = '/lineup/' + pathurl + "-" + dateformaturl
            this.props.history.push({ pathname: lineupPath.toLowerCase(), state: { SelectedLineup: this.state.lineupArr, MasterData: this.state.MasterData, LobyyData: _isEmpty(this.state.LobyyData) ? urlData : this.state.LobyyData, FixturedContest: this.state.myContestData, team: this.state.TeamMyContestData, from: 'editView', rootDataItem: this.state.rootDataItem, isFromMyTeams: true, ifFromSwitchTeamModal: this.state.ifFromSwitchTeamModal, resetIndex: 1, teamitem: team, collection_master_id: contestItem.collection_master_id, league_id: contestItem.league_id, isReverseF: contestItem.is_reverse || false, isSecIn: contestItem.is_2nd_inning == 1, isPlayingAnnounced: rootitem.playing_announce, isNF: isNF, isFromUpcoming: true } });
        }
    }
    GoToRoster = (item, groster) => {
        let urlData = _isEmpty(this.state.LobyyData) ? this.state.rootDataItem : this.state.LobyyData;
        let dateformaturl = Utilities.getUtcToLocal(urlData.season_scheduled_date);
        dateformaturl = new Date(dateformaturl);
        let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
        let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
        dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();
        let lineupPath = '/lineup/' + urlData.home + "-vs-" + urlData.away + "-" + dateformaturl
        this.props.history.push({ pathname: lineupPath.toLowerCase(), state: { LobyyData: _isEmpty(this.state.LobyyData) ? this.state.rootDataItem : this.state.LobyyData, FixturedContest: this.state.FixturedContest, SelectedPlayerPosition: item.position, PositionOrder: groster, from: this.state.isFrom, isFromMyTeams: this.state.isFromMyTeams, team: this.state.TeamMyContestData, ifFromSwitchTeamModal: this.state.ifFromSwitchTeamModal, resetIndex: 1, current_sport: this.state.current_sports_id } });
    }
    playerPosClass = (a) => {
        if (a == 0) {
            i = 0
        }
        i++;
        return 'pos' + i
    }
    getDtTeamDetailCall = (props, isFrom = false) => {
        const { LobyyData, rootDataItem } = this.state;
        if (this.state.apicalled) return;
        let TeamMyContestData = props.TeamMyContestData || this.state.TeamMyContestData
        let CMID = LobyyData.collection_master_id ? LobyyData.collection_master_id : rootDataItem.collection_master_id ? rootDataItem.collection_master_id : TeamMyContestData.collection_master_id;
        let param = {
            collection_master_id: CMID,
            sports_id: AppSelectedSport
        }
        getDtTeamDetail(param).then((responseJson) => {
            if (responseJson && responseJson.response_code == WSC.successCode) {
                const { dt, pos_list } = responseJson.data
                if (this.state.isDreamTeam) {
                    this.setState({
                        lineupArr: dt,
                        team_count: 1,
                        teamDetails: {
                            ...responseJson.data, pos_list: {
                                AR
                                    :
                                    "All Rounder",
                                BAT
                                    :
                                    "Batsman",
                                BOW
                                    :
                                    "Bowler",
                                WK
                                    :
                                    "Wicket Keeper"
                            }
                        },
                        allPosition: pos_list || {
                            AR
                                :
                                "All Rounder",
                            BAT
                                :
                                "Batsman",
                            BOW
                                :
                                "Bowler",
                            WK
                                :
                                "Wicket Keeper"
                        },
                    }, () => {
                    })
                } else {
                    const { lineup, pos_list, bench, team, booster, dt_data } = responseJson.data
                    this.setState({
                        lineupArr: lineup,
                        allPosition: pos_list || [],
                        boosterTeamInfo: responseJson.data,
                        benchPlayer: bench || [],
                        team_count: team,
                        teamDetails: responseJson.data,
                        boosterObj: booster,
                        dt_data
                    }, () => {
                        if (this.state.isBenchEnable && !this.state.isSecIn && !this.state.isReverseF && SELECTED_GAMET == GameType.DFS) {
                            this.setSubstituteData(this.state.lineupArr, this.state.benchPlayer)
                        }
                    })
                }
            }
        })
    }
    getTeamDetailCall = (props, isFrom = false) => {
        if (this.state.apicalled) return;
        let TeamMyContestData = props.TeamMyContestData || this.state.TeamMyContestData
        let isFromLeaderboard = !props.isFromLeaderboard || isFrom
        let param = {
            "lineup_master_id": TeamMyContestData.lineup_master_id,
            ...(isFromLeaderboard == true ? { "lineup_master_contest_id": TeamMyContestData.lineup_master_contest_id } : {})
        }
        getTeamDetails(param, this.state.LobyyData.collection_master_id).then((responseJson) => {
            if (responseJson && responseJson.response_code == WSC.successCode) {
                const { lineup, pos_list, bench, team, booster, dt_data, status } = responseJson.data
                this.setState({
                    lineupArr: lineup,
                    allPosition: pos_list || [],
                    boosterTeamInfo: responseJson.data,
                    benchPlayer: bench || [],
                    team_count: team,
                    teamDetails: responseJson.data,
                    boosterObj: booster,
                    dt_data: dt_data,
                    gameStatus: status
                }, () => {
                    if (this.state.isBenchEnable && !this.state.isSecIn && !this.state.isReverseF && SELECTED_GAMET == GameType.DFS) {
                        this.setSubstituteData(this.state.lineupArr, this.state.benchPlayer)
                    }
                })
            }
        })
    }
    setSubstituteData = (lineupArry, BenchArry) => {
        let tmpLArry = lineupArry.filter(function (item) {
            return item.sub_in == 1
        })
        let tmpBArry = BenchArry.filter(function (item) {
            return item.status == '1'
        })
        this.setState({
            subBenchAry: tmpBArry,
            subLineupAry: tmpLArry
        })
    }
    componentDidMount = () => {
        //----------------------- status handling for live upcoming completed-------------------------
        const location = this.props.location && this.props.location.state ? this.props.location.state : {};
        const rootItem = location.rootitem || {};
        const lobbyData = this.props.LobyyData || {};
        const fixtureData = this.props.fixtureData || {};

        const lobbyStatus = lobbyData.status;
        const fixtureStatus = fixtureData.status;

        const scheduledDate =
            rootItem.season_scheduled_date ||
            lobbyData.season_scheduled_date ||
            fixtureData.season_scheduled_date ||
            '';

        const currentTime = Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm');
        const matchTime = Utilities.getFormatedDateTime(Utilities.getUtcToLocal(scheduledDate));
        const isUpcoming = currentTime < matchTime;
        const statusValues = [rootItem.status, lobbyStatus, fixtureStatus];

        const hasUpcomingStatus = statusValues.includes('0');
        const hasCompletedStatus = statusValues.includes('2');

        let status = 'live';

        if (isUpcoming && (hasUpcomingStatus || statusValues.every(s => s == undefined || s == null || s == ''))) {
            status = 'upcoming';
        } else if (hasCompletedStatus) {
            status = 'completed';
        }
        this.setState({ matchStatus: status });
        //--------------------------------------------------------------------------------------
        globalThis = this;
        ls.set('select_tab', 'myteam')
        i = 0
        const { isFromUpcoming } = this.props
        const isDreamTeam = this.props.location ? this.props.location.state.isDreamTeam : this.props.isDreamTeam;
        const dt_score = this.props.location ? this.props.location.state.dt_score : this.props.dt_score;
        if (isFromUpcoming) {
            this.getTeamDetailCall(this.props, true);
        } else if (isDreamTeam) {
            this.setState({ isDreamTeam, dt_score })
            this.getDtTeamDetailCall(this.props, true);
        }
        else {
            if (!_isUndefined(this.state.isFrom) && this.state.isFrom == 'MyContest' && this.state.isFromtab != 11 && !this.props.isBenchUC && !this.state.isFromBS && !this.state.apicalled) {
                this.getTeamDetailCall(this.props, true);
            }
            if (!_isUndefined(this.state.isFrom) && this.state.isFrom == 'MyContest' && this.state.isFromtab == 11 && !this.props.isBenchUC) {
                this.getTeamDetailCall(this.props);
            }
        }
        if (this.isPopupView()) {
            document.body.classList.add('modal-open-bg');
        }
    }
    NextSubmit = () => {
        let urlData = _isEmpty(this.state.LobyyData) ? this.state.rootDataItem : this.state.LobyyData;
        let dateformaturl = Utilities.getUtcToLocal(urlData.season_scheduled_date);
        dateformaturl = new Date(dateformaturl);
        let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
        let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
        dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();
        let selectCaptainPath = '/select-captain/' + urlData.home + "-vs-" + urlData.away + "-" + dateformaturl
        this.props.history.push({ pathname: selectCaptainPath.toLowerCase(), state: { SelectedLineup: this.state.lineupArr, MasterData: this.state.MasterData, LobyyData: _isEmpty(this.state.LobyyData) ? this.state.rootDataItem : this.state.LobyyData, FixturedContest: this.state.FixturedContest, isFrom: this.state.isFromRoster ? this.state.isFromRoster : this.state.isFrom, team: this.state.TeamMyContestData, rootDataItem: this.state.rootDataItem, isFromMyTeams: this.state.isFromMyTeams, ifFromSwitchTeamModal: this.state.ifFromSwitchTeamModal } })
    }
    goBackToRoster() {
        if (this.props.sideViewHide) {
            this.props.sideViewHide()
        }
        else {
            if (this.props.showFieldV) {
                this.props.hideFieldV()
            } else {
                this.props.history.goBack()
            }
        }
    }
    hideandShowTeamCompare() {
        if (this.props.showFieldV) {
            this.props.hideFieldVAndShowTeamCompare()
        } else {
            this.props.history.goBack()
        }
    }
    PlayerCardHide = () => {
        this.setState({
            showPlayeBreakDown: false
        });
    }
    showBreakeDown = (obj) => {
        obj['league_id'] = this.props.IsNetworkGameContest ? obj.league_id : this.state.league_id;
        this.setState({
            selectedGame: { player_team_id: obj.player_team_id },
            playerCard: obj,
            showPlayeBreakDown: true
        })
    }
    showBooster = () => {
        if (!this.state.boosterExpand) {
            this.setState({ boosterExpand: true })
        }
        else {
            this.setState({ boosterExpand: false })
        }
    }
    countBenchPlayer = (arry) => {
        let count = 0;
        for (var item of arry) {
            if (item.player_team_id) {
                count = count + 1
            }
        }
        return count;
    }
    showSubModal = (e, data, isMainLI) => {
        e.stopPropagation()
        this.setSubstituteData(this.state.lineupArr, this.state.benchPlayer)
        const { subBenchAry, subLineupAry } = this.state;
        let tmp = []
        tmp.push(data)
        if (isMainLI) {
            for (var ply of subBenchAry) {
                if (ply.player_in_id == data.player_team_id) {
                    tmp.push(ply)
                }
            }
        }
        else {
            for (var ply of subLineupAry) {
                if (ply.player_team_id == data.player_in_id) {
                    tmp.push(ply)
                }
            }
        }
        this.setState({
            subM: true,
            subData: tmp
        })
    }
    hideSubModal = () => {
        this.setState({
            subM: false
        })
    }
    perfectLineupSliderShow = (data) => {
        this.setState({
            perfectLineupSlider: true
        });
    }
    perfectLineupSliderHide = () => {
        this.setState({
            perfectLineupSlider: false,
        });
    }
    goToPerFectLineup = () => {
        this.perfectLineupSliderHide()
        if (window.ReactNativeWebView) {
            let data = {
                action: 'sponserLink',
                targetFunc: 'sponserLink',
                type: 'link',
                url: WSManager.getIsIOSApp() ? 'https://apps.apple.com/in/app/the-perfect-lineup/id1501149666' : 'https://play.google.com/store/apps/details?id=com.vinfotech.perfectlineup&hl=en_IN&gl=US',
                detail: ""
            }
            window.ReactNativeWebView.postMessage(JSON.stringify(data))
        }
        else {
            window.open('https://www.perfectlineup.in/lineup-players-pool?sports:Cricket', "_blank")
        }
    }
    closeFieldview = () => {
        if (this.props.isLeaderboard == 'leaderboard') {
            this.props.hideFieldV()
        } else {
            this.props.sideViewHide()
        }
    }
    getPlayerCount = (type) => {
        var pcount = 0;
        _Map(this.state.lineupArr, (item) => {
            if (item.team_id == type) {
                pcount = pcount + 1;
            }
        })
        return pcount;
    }
    getFiedViewcsss() {
        const { switchTeamPreview } = this.props;
        return switchTeamPreview ? 'field-view-modal switch-team' : 'field-view-modal';
    }
    isBenchAllow() {
        const {
            isFrom,
            isBenchEnable,
            benchPlayer,
            isReverseF,
            isSecIn,
            isPlayingAnnounced,
            isBSOFV,
            isFromMyTeams,
            FixturedContest,
            isNF,
            lData,
            LobyyData,
        } = this.state;
        let is_tour_game = lData && lData.is_tour_game == 1 ||
            LobyyData && LobyyData.is_tour_game == 1 ||
            FixturedContest && FixturedContest.is_tour_game == 1 ? true : false;
        let isDFSMultiContest = SELECTED_GAMET == GameType.DFS && Utilities.getMasterData().dfs_multi == 1 &&
            (lData && lData.season_game_count > 1 ||
                LobyyData && LobyyData.season_game_count > 1 ||
                FixturedContest && FixturedContest.season_game_count > 1) ? true : false
        return (!_isEmpty(this.props.benchPlayer) || !_isEmpty(this.props.benchPlayer)) && !is_tour_game && SELECTED_GAMET == GameType.DFS && !isDFSMultiContest && isBenchEnable && ((isPlayingAnnounced == 0 && !this.props.isFromTC && (!this.state.isFromUpcoming || (this.state.isFromUpcoming && !isNF))) || (isPlayingAnnounced == 1 && (isFrom == 'editView' || isBSOFV || isFromMyTeams || (this.state.isFromUpcoming && !isNF)) && benchPlayer.length > 0 && !this.props.isFromTC) || (this.props.isFromTC && benchPlayer.length > 0)) && !isReverseF && !isSecIn && !this.props.IsNetworkGameContest && !this.props.isFromLBPoints
    }
    renderNoPlayerView = () => {
        return <div className='fieldview-empty-player-parent'>
            <div className='fieldview-empty-player'>
                <span className='tilte'>{AppLabels.NO_PLAYERS_SELECTED_YET}</span>
                <button onClick={() => this.goBackToRoster()} className="btn btn-primary btn-block btn-rounded btn-start-select"><Trans>Start Selecting</Trans></button>
            </div>
        </div>
    }
    _availableBudget = (LineupsList) => {
        let Budget = _sumBy(LineupsList, function (o) { return parseFloat(o.salary, 10); })
        let BudgetFinal = this.state.TotalSalary - Budget;
        return BudgetFinal
    }
    isBenchPlayerAvailable = (benchplayer) => {
        let count = 0;
        for (let i = 0; i < benchplayer.length; i++) {
            if (benchplayer[i].player_team_id) {
                count++;
            }
        }
        return count;
    }
    redirectListOrBackups = (is_backups = false) => {
        const { LobyyData, benchPlayer, teamDetails } = this.state
        let array = [];
        benchPlayer.map(itmPlayer => {
            array.push({ player_team_id: itmPlayer.player_team_id, team_id: itmPlayer.team_id })
        })
        let urlData = LobyyData;
        let pathurl = Utilities.replaceAll(urlData.collection_name, ' ', '_').toLowerCase();
        let TeamMyContestData = this.props.TeamMyContestData || this.state.TeamMyContestData
        TeamMyContestData = this.props.editTeam;
        if (!TeamMyContestData && teamDetails) {
            TeamMyContestData = teamDetails;
        }
        this.setState({ is_ask_backups: false }, () => {
            if (is_backups) {
                let dateformaturl = Utilities.getFormatedDateTime(LobyyData.season_scheduled_date);
                let CMID = LobyyData.collection_master_id ? LobyyData.collection_master_id : TeamMyContestData.collection_master_id;
                let benchPath = '/bench-selection/' + TeamMyContestData.lineup_master_id + '/' + CMID + '/' + pathurl + "-" + dateformaturl;
                this.props.history.push({
                    pathname: benchPath, state: {
                        from: 'MyContest',
                        LobyyData: LobyyData, FixturedContest: TeamMyContestData,
                        sports_id: AppSelectedSport, teamName: TeamMyContestData.team_name,
                        collection_master_id: CMID, MasterData: this.state.MasterData,
                        selLineupArr: this.state.lineupArr, allRosterList: this.state.allRosterList,
                        lineupMasterdId: TeamMyContestData.lineup_master_id, isFrom: 'MyContest', isFromMyTeams: this.state.isFromMyTeams,
                        TeamMyContestData: TeamMyContestData, isSecIn: this.state.isSecIn, isBenchUC: true, isPlayingAnnounced: this.state.isPlayingAnnounced, isEditView: true
                    }
                });
            }
        })
    }
    hideBenchModal = () => {
        this.setState({ is_bench_modal: false })
    }
    returnExistDT = (player_id) => {
        const { isDreamTeam, dt_data } = this.state;
        if (isDreamTeam)
            return true;
        else
            return dt_data ? dt_data.includes(player_id) : false;
    }
    isFromBenchView = () => {
        return this.props.isFromBench || (this.props.location && this.props.location.state && this.props.location.state.isFromBench);
    }
    isFromRosterView = () => {
        return this.props.isFromRoster;
    }
    getDtView = () => {
        return (parseInt(this.state.gameStatus) > 0 && !this.props.isFromRoster && !this.isFromBenchView() && !this.props.isCapV) ? ' dt-view ' : ''
    }
    getTotalScoreVal = () => {
        var count = 0;
        this.state.lineupArr.map((item) => {
            count = count + (parseFloat(item.score))
        })
        return count.toFixed(1);
    }
    isBenchBoosterViewVisible = () => {
        if (isResponsiveModule()) {
            return true;
        } else {
            if (!this.props.showFieldviewModal && this.isFromRosterView()) {
                return false;
            } else if (this.isFromBenchView() && this.props.isFromBench) {
                return false;
            }
            else {
                return true;
            }
        }
    }
    // onPlayerClick = (item) => {
    //     const { lineupArr } = this.state;
    //     const index = lineupArr.findIndex(player => player.player_team_id === item.player_team_id);

    //     if (index !== -1) {
    //         this.setState({ 
    //             showPlayerSlider: true,
    //             selectedPlayerIndex: index
    //         });
    //     }
    // };



    CardHide = () => {
        this.setState({
            showPlayerSlider: false
        });
    }

    openRulesModal = (e) => {
        const location = this.props.location && this.props.location.state ? this.props.location.state : {};
        const format = this.props && this.props.fixtureData && this.props.fixtureData.format || this.props && this.props.rootitem && this.props.rootitem.match_list[0].format || this.state.LobyyData.format || location.rootitem.format;
        e.stopPropagation();
        ls.set('PTCSportsshow', 1)
        this.props.history.push({ pathname: '/fantasy-rules', state: { formatType: format } })
    }
    render() {
        const { gotoBackScreen = () => { }, isCenterMode = true, addPlayerToLineup , showDFSMulti, rootItemStatus} = this.props
        const {
            allPosition,
            isFieldView,
            isFrom,
            isEditLineup,
            TeamMyContestData,
            isFromRoster,
            isFromtab,
            profileDetail,
            userName,
            playerCard,
            showPlayeBreakDown,
            boosterExpand,
            isBenchEnable,
            benchPlayer,
            isReverseF,
            isSecIn,
            isPlayingAnnounced,
            subM,
            subData,
            isBSOFV,
            isFromMyTeams,
            FixturedContest,
            isNF,
            perfectLineupSlider,
            lData,
            LobyyData,
            fixtureData,
            teamDetails,
            boosterObj,
            is_bench_modal,
            matchStatus,
            selectedPlayerIndex,
            showPlayerSlider
        } = this.state;
        
        const pos_list = teamDetails ? teamDetails.pos_list : [];
        let is_tour_game = lData && lData.is_tour_game == 1 ||
            LobyyData && LobyyData.is_tour_game == 1 ||
            FixturedContest && FixturedContest.is_tour_game == 1 ? true : false;
        let reversedPosition = this.state.current_sports_id == (SportsIDs.soccer || this.state.current_sports_id == SportsIDs.baseball) && Array.isArray(allPosition) && allPosition.length > 0 ? _cloneDeep(allPosition).reverse() : Object.fromEntries(Object.entries(allPosition || []).reverse());
        let reversePosition = this.state.current_sports_id == (SportsIDs.soccer || this.state.current_sports_id == SportsIDs.baseball) && allPosition ? reversedPosition : allPosition;
        let boosteritem = this.state.MasterData && this.state.MasterData.booster ? this.state.MasterData.booster : boosterObj;
        let BPCount = this.countBenchPlayer(benchPlayer);
        let isDFSMultiContest = SELECTED_GAMET == GameType.DFS && Utilities.getMasterData().dfs_multi == 1 &&
            (lData && lData.season_game_count > 1 ||
                LobyyData && LobyyData.season_game_count > 1 ||
                FixturedContest && FixturedContest.season_game_count > 1) ? true : false
        let awayTeamAbbr = lData && (lData.away || lData.match_list && lData.match_list.length > 0) ? (lData.match_list && lData.match_list.length > 0 ? lData.match_list[0].away : lData.away) : (LobyyData && (LobyyData.away || LobyyData.match_list && LobyyData.match_list.length > 0) ? (LobyyData.match_list && LobyyData.match_list.length > 0 ? LobyyData.match_list[0].away : LobyyData.away) : '')
        let homeTeamAbbr = lData && (lData.home || lData.match_list && lData.match_list.length > 0) ? (lData.match_list && lData.match_list.length > 0 ? lData.match_list[0].home : lData.home) : (LobyyData && (LobyyData.home || LobyyData.match_list && LobyyData.match_list.length > 0) ? (LobyyData.match_list && LobyyData.match_list.length > 0 ? LobyyData.match_list[0].home : LobyyData.home) : '')
        const { sponser_footer_banner } = Utilities.getMasterData().sponser_footer_banner;
        let officialBannerList = sponser_footer_banner.filter(banner => banner.category_id == 1)
        const visibleLineup = [].concat(
            ..._Map(reversePosition, (positem, posidx) =>
                this.filterLineypArrByPosition(pos_list ? posidx : positem.position)
            )
        );
        const onPlayerClick = (item) => {
            const selectedIndex = visibleLineup.findIndex(p => p.player_team_id === item.player_team_id);
            this.setState({
                showPlayerSlider: true,
                selectedPlayerIndex: selectedIndex
            });
        };
        return (
            <div>
                {
                    this.props.isLeaderboard == 'leaderboard' &&
                    <div className={`fieldview-backdrop ${!isCenterMode ? '' : isResponsiveModule(1)}`} onClick={this.props.hideFieldV} />
                }
                <div className={` ${this.state.switchTeamPreview ? "pb1" : ''} ${this.state.isFromBS ? 'bench-player-view' : ''} pb0 field-view-right ${isFrom} hide-sm-below ${this.props.isLeaderboard == 'leaderboard' ? `web-container-new ${!isCenterMode ? '' : isResponsiveModule(1)}` : ' web-container'} ${this.props.isTornament == 'dfsTournamentRes' || 'leaderboard' ? this.getFiedViewcsss() : ''} ${this.props.isTornament == 'dfsTournamentRes' ? ' leaderboardfiled ' : ''} ${this.props.show ? 'show-modal-view' : ''} ${!isCenterMode ? '' : isResponsiveModule(1)} ${((isFrom == 'captain' || isFrom == 'rank-view') ? ' right-fieldview' : '') + (this.props.showFieldV ? ' show-rfv' : '')} ${this.state.current_sports_id == SportsIDs.rugby ? 'rugby-ground' : ''}`}
                    bsClass={`${this.props.isResponsive && isCenterMode ? 'responsive-modal' : ''} modal`}>
                    <Helmet titleTemplate={`${MetaData.template} | %s`}>
                        <title>{MetaData.fieldview.title}</title>
                        <meta name="description" content={MetaData.fieldview.description} />
                        <meta name="keywords" content={MetaData.fieldview.keywords}></meta>
                    </Helmet>
                    <div className={`field-view-container ${officialBannerList && officialBannerList.length > 0 ? " field-view-container-top" : ''} ${!isCenterMode ? '' : isResponsiveModule(1)} ${(this.state.current_sports_id == SportsIDs.tennis ? 'tennis-ground-container' : this.state.current_sports_id == SportsIDs.MOTORSPORTS || this.state.current_sports_id == SportsIDs.tennis ? 'motorsports-ground-container' : this.state.current_sports_id == SportsIDs.cricket ? 'cricket-ground-container crt-bg-posi' : this.state.current_sports_id == SportsIDs.soccer ? 'soccer-ground-container' : this.state.current_sports_id == SportsIDs.badminton ? 'badminton-ground-container' : this.state.current_sports_id == SportsIDs.kabaddi ? 'kabaddi-ground-container' : this.state.current_sports_id == SportsIDs.basketball || this.state.current_sports_id == SportsIDs.NCAA_BASKETBALL ? 'basketball-ground-container' : this.state.current_sports_id == SportsIDs.football ? 'football-ground-container' : this.state.current_sports_id == SportsIDs.baseball ? ' baseball-ground-container' : this.state.current_sports_id == SportsIDs.rugby ? 'rugby-ground-container' : this.state.current_sports_id == SportsIDs.golf ? 'golf-ground-container' : 'soccer-ground-container')}`}>
                        <div className='field-view-cross-button-container'>
                            <div className={`top-tm-dtl-strip top-tm-dtl-strip-new ${(this.state.isDreamTeam || this.props && this.props.isFromLeaderboard && this.props.isFromLeaderboard==true || Number(this.state.gameStatus) > 0 && (this.props && this.props.location &&  this.props.location.state && this.props.location.state.isSecIn!=true)) ? ' transparent-bg ' : ''} ${this.state.current_sports_id == SportsIDs.MOTORSPORTS || this.state.current_sports_id == SportsIDs.tennis ? " pl10" : ""} ${!isCenterMode ? '' : isResponsiveModule(1)}`}>
                                {
                                    this.props.isFrom != 'roster' || this.props.isFrom != 'MyTeams' || this.props.isFrom != 'editView' || this.props.isFrom != 'captain' || this.props.isLeaderboard == 'leaderboard' &&
                                    <a className="field-back-btn" onClick={() => gotoBackScreen()}><Trans>Back</Trans></a>
                                }
                                {this.state.isDreamTeam ?
                                    <div className='dream-team-header'>
                                        <div className='icon-close-br'> <i onClick={() => { this.goBackToRoster() }} className='icon-close' /></div>
                                        <LazyImage src={Images.DREAM_TEAM_IC} />
                                        <div className='sub-hr-div'>
                                            <div className='dt-name'>{AppLabels.DREAM_TEAM}</div>

                                            <div className='dt-score-hr'>
                                                {`${this.state.lineupArr ? this.getTotalScoreVal() : '0'} pts`}
                                            </div>

                                        </div>
                                    </div> :
                                    Number(this.state.gameStatus) > 0 ?
                                        <div className='live-complete-team-header'>
                                            <div className='icon-close-br'> <i onClick={() => { this.goBackToRoster() }} className='icon-close' /></div>
                                            <div className='sub-hr-div'>
                                                <div className='lvc-name'>{this.state.teamDetails.user_name}{" "}{this.state.teamDetails.team_name}</div>
                                                {this.props.isSecondInning == false || _isUndefined(this.props.isSecondInning) && <div className='team-score-hr'>{this.state.lineupArr ? this.getTotalScoreVal() : '0'} <span className='pts'>pts</span></div>}
                                            </div>
                                            {this.state.isSecIn && this.state.week_id == 0 && <div className='edit-rules-box'><span className='icon-edit-line' onClick={(e) => { this.EditMyLineup(e) }}></span><span className='icon-pts-circle' onClick={(e) => this.openRulesModal(e)}></span></div> }
                                            {(isDFSMultiContest || this.state.isSecIn || SELECTED_GAMET == GameType.DFS) && (this.props.isFromUserOpp || this.props.isFromCT || this.state.week_id > 0) ? <></>:<div className='edit-rules-box'><span className='icon-pts-circle' onClick={(e) => this.openRulesModal(e)}></span></div> }
                                        </div>
                                        :
                                        <div className={`team-name-view ${this.props.isFromRoster ? '' : ' other-view'} ${(this.props.isFieldViewRight) ? ' is-right ' : ''}`}>
                                            {(!this.props.isFieldViewRight || isTablet) && <i onClick={() => { this.goBackToRoster() }} className='icon-close' />}
                                            <div>
                                                {
                                                    (this.props.TeamMyContestData && this.props.TeamMyContestData.team_name && this.props.TeamMyContestData.team_name != '') ?
                                                        <span>
                                                            {
                                                                (userName && userName != '') ?
                                                                    <span
                                                                        className={`username-text 1 ${(this.props.isFieldViewRight) ? ' is-right ' : ''} ${this.state.current_sports_id == SportsIDs.MOTORSPORTS || this.state.current_sports_id == SportsIDs.tennis ? "username-text-motor " : ""}`}
                                                                    >{userName}{" "}</span>
                                                                    :
                                                                    !this.props.isFromTeamComp &&
                                                                    <span
                                                                        className={`username-text 2  ${(this.props.isFieldViewRight) ? ' is-right ' : ''} ${this.state.current_sports_id == SportsIDs.MOTORSPORTS || this.state.current_sports_id == SportsIDs.tennis ? "username-text-motor " : ""}`}
                                                                    >{profileDetail.user_name}{" "}</span>
                                                            }
                                                            {
                                                                this.props.TeamMyContestData && this.props.TeamMyContestData.team_name && this.props.TeamMyContestData.team_name != '' &&
                                                                <>({this.props.TeamMyContestData.team_name})</>
                                                            }
                                                        </span>
                                                        :
                                                        <span>
                                                            {
                                                                userName && userName != '' ?
                                                                    <span
                                                                        className={`username-text 3 ${this.state.current_sports_id == SportsIDs.MOTORSPORTS || this.state.current_sports_id == SportsIDs.tennis ? "username-text-motor " : ""}`}
                                                                    >{userName}{" "}</span>
                                                                    :
                                                                    !this.props.isFromTeamComp && <span
                                                                        className={`username-text 4 ${(this.props.isFieldViewRight) ? ' is-right ' : ''} ${this.state.current_sports_id == SportsIDs.MOTORSPORTS || this.state.current_sports_id == SportsIDs.tennis ? "username-text-motor " : ""}`}
                                                                    >
                                                                        {this.state.user_Name}{" "}
                                                                    </span>
                                                            }
                                                            {userName === ls.get('profile').user_name ? (
                                                                <>
                                                                    ({this.state.teamName || (TeamMyContestData.team_name ? TeamMyContestData.team_name : TeamMyContestData)})
                                                                </>
                                                            ) : (
                                                                <>
                                                                    {TeamMyContestData.team_name && TeamMyContestData.team_name.length >= 4 ? TeamMyContestData.team_name
                                                                        : this.state.teamName ? this.state.teamName : ls.get('profile').user_name}
                                                                    {/* `${TeamMyContestData.team_name[0]} ${TeamMyContestData.team_name[4]}` */}
                                                                </>
                                                            )
                                                            }
                                                        </span>
                                                }
                                            </div>
                                           <div className='edit-rules-box'>
                                                {this.state.week_id == 0 &&  <span className='icon-edit-line' onClick={(e) => { this.EditMyLineup(e) }}></span>}
                                            <span className='icon-pts-circle' onClick={(e) => this.openRulesModal(e)}></span>
                                            </div>
                                        </div>}
                                { (this.state.matchStatus=='upcoming' || (!this.props.isFromLeaderboard && this.props && this.props.location && !this.props.location.state.isFromMyTeams) || this.props.isFromRoster || this.isFromBenchView() || isFromMyTeams && !(this.state.gameStatus && Number(this.state.gameStatus) > 0)) && !this.state.isDreamTeam && (this.state.week_id == 0 || this.state.fixtureData.week_id == 0) && rootItemStatus != "1" &&
                                    <>
                                        <div className='wh-divider' />
                                        <div className='player-info-player-count-container'>
                                            <div className='column-view'>
                                                <span className='lbl'>{AppLabels.PLAYERS}</span>
                                                <span><span className='val'>{this.state.lineupArr && this.state.lineupArr.length}</span>/<span className='val'>{(this.state.maxPlayers && this.state.maxPlayers > 0) ? this.state.maxPlayers : this.state.lineupArr && this.state.lineupArr.length}</span></span>
                                            </div>
                                            {!isDFSMultiContest && <div style={{ display: 'flex' }}>
                                                {
                                                    (SELECTED_GAMET == GameType.DFS
                                                        && Utilities.getMasterData().dfs_multi == 1
                                                    ) ?
                                                        <>
                                                            {
                                                                (
                                                                    !is_tour_game && this.props.showTeamCount && this.state.team_count && this.state.LobyyData && this.state.LobyyData.home ?
                                                                        <HomeAway state={this.state} home_lbl={this.state.LobyyData.home} away_lbl={this.state.LobyyData.away} />
                                                                        :
                                                                        <>
                                                                            {
                                                                                (lData && lData.season_game_count == 1 || FixturedContest && FixturedContest.season_game_count == 1 || LobyyData && LobyyData.season_game_count == 1) &&
                                                                                this.state.isFromCompare != 'isFromCompare' && this.state.isFrom != 'roster' && this.state.isFrom != 'editView' && this.state.isFrom != 'MyTeams' && this.state.isFrom != 'captain' && !is_tour_game &&
                                                                                <div className="team-score-sec">
                                                                                    <HomeAway state={this.state} home_lbl={
                                                                                        lData && lData.match_list && lData.match_list.length > 0 ?
                                                                                            lData.match_list[0].home :
                                                                                            (FixturedContest && FixturedContest.match_list && FixturedContest.match_list.length > 0 ?
                                                                                                FixturedContest.match_list[0].home :
                                                                                                LobyyData && LobyyData.match_list && LobyyData.match_list.length > 0 ? LobyyData.match_list[0].home :
                                                                                                    fixtureData && fixtureData.home ? fixtureData.home : '')
                                                                                    } away_lbl={
                                                                                        lData && lData.match_list && lData.match_list.length > 0 ?
                                                                                            lData.match_list[0].away :
                                                                                            (FixturedContest && FixturedContest.match_list && FixturedContest.match_list.length > 0 ?
                                                                                                FixturedContest.match_list[0].away :
                                                                                                LobyyData && LobyyData.match_list && LobyyData.match_list.length > 0 ? LobyyData.match_list[0].away :
                                                                                                    fixtureData && fixtureData.away ? fixtureData.away : '')
                                                                                    } />
                                                                                </div>
                                                                            }
                                                                        </>
                                                                )
                                                            }
                                                        </>
                                                        :
                                                        <>
                                                            {
                                                                this.state.isFromCompare != 'isFromCompare' && this.state.isFrom != 'roster' && this.state.isFrom != 'editView' && this.state.isFrom != 'MyTeams' && this.state.isFrom != 'captain' && !is_tour_game &&
                                                                <HomeAway state={this.state} home_lbl={this.state.LobyyData.home ?
                                                                    this.state.LobyyData.home :
                                                                    this.state.lData && this.state.lData.home ?
                                                                        this.state.lData.home :
                                                                        this.state.rootDataItem.home} away_lbl={this.state.LobyyData.away ?
                                                                            this.state.LobyyData.away :
                                                                            this.state.lData && this.state.lData.away ?
                                                                                this.state.lData.away : this.state.rootDataItem.away} />
                                                            }
                                                        </>
                                                }
                                                {(SELECTED_GAMET == GameType.DFS
                                                    && Utilities.getMasterData().dfs_multi == 1
                                                ) && !is_tour_game && !_isUndefined(this.props.showTeamCountData) && this.state.LobyyData && this.state.team_count &&
                                                    <div className={`team-count-view center-view ${isResponsiveModule(1)}`}>
                                                        <div className="team-view mr-2">
                                                            <div className='team-view-box'>{LobyyData.home} </div>
                                                        </div>
                                                        <div className='center-count-box'>{`  ${this.getPlayerCount(LobyyData.match_list && LobyyData.match_list.length > 0 ? LobyyData.match_list[0].home_id : LobyyData.home_id)}  :  ${this.getPlayerCount(LobyyData.match_list && LobyyData.match_list.length > 0 ? LobyyData.match_list[0].away_id : LobyyData.away_id)}`}</div>
                                                        <div className="team-view ml-2">
                                                            <div className='team-view-box away'>{LobyyData.away} </div>
                                                        </div>
                                                    </div>}
                                            </div>}
                                            <div className='column-view'>
                                                <span className='lbl'>{AppLabels.CREDITS_LEFT}</span>
                                                <span className='val right-v'>{this.state.TotalSalary > 0 ? Number((this._availableBudget(this.state.lineupArr) || 0).toFixed(2)) : 0}</span>
                                            </div>
                                        </div>
                                    </>}
                            </div>
                            {/* {Utilities.getMasterData().allow_sponsors != 1 &&
                                <div className={`brand-logo-sec default-logo-spo ${(this.props.isFromRoster || this.isFromBenchView() || isFromMyTeams) ? ' is-edit-section ' : ''}`}>
                                    <LazyImage
                                        src={Utilities.getbrandImg('FieldView-logo.svg?v=' + (Utilities.getMasterData().web_ver || '1'))}
                                        fallbackSrc={Images.FIELD_VIEW_LOGO}
                                        alt=""
                                        className='brand-logo'
                                    />
                                </div>
                            } */}
                            {Utilities.getMasterData().allow_sponsors == 1 && officialBannerList.length < 2 &&
                                <>
                                    {officialBannerList && officialBannerList.length > 0 &&
                                        <div className={`brand-logo-sec ${(this.props.isFromRoster || this.isFromBenchView() || (isFromMyTeams && this.state.matchStatus=='upcoming')) ? ' is-edit-section ' : ''} ${(this.state.isDreamTeam || Number(this.state.gameStatus) > 0 && (this.props && this.props.location &&  this.props.location.state && this.props.location.state.isSecIn!=true)) ? ' logo-sponsor-nobg ' : ''} logo-sponsor-wrap`}>
                                            <div className='header-sponsor-wrap background-wt-img'>
                                                {officialBannerList.map((item, idx) => (
                                                    <LazyImage key={item.id} src={Utilities.getUploadURL("sponserimage/" + item.image)} alt={`Banner ${item.id}`} className='head-sp-img' />
                                                ))}
                                            </div>
                                            <div className='header-sponsor-wrap background-wt-img'>
                                                {officialBannerList.map((item, idx) => (
                                                    <LazyImage key={item.id} src={Utilities.getUploadURL("sponserimage/" + item.image)} alt={`Banner ${item.id}`} className='head-sp-img' />
                                                ))}
                                            </div>
                                        </div>}
                                </>
                            }
                            {Utilities.getMasterData().allow_sponsors == 1 && officialBannerList.length > 1 &&
                                <div className={`brand-logo-sec ${(this.props.isFromRoster || this.isFromBenchView() || isFromMyTeams) ? ' is-edit-section ' : ''} ${(this.state.isDreamTeam || Number(this.state.gameStatus) > 0) ? ' logo-sponsor-nobg ' : ''} logo-sponsor-wrap`}>
                                    <div className='header-sponsor-wrap background-wt-img'>
                                        <LazyImage key={officialBannerList[0].id} src={Utilities.getUploadURL("sponserimage/" + officialBannerList[0].image)} alt={`Banner ${officialBannerList[0].id}`} className='head-sp-img' />
                                    </div>
                                    <div className='header-sponsor-wrap background-wt-img'>
                                        <LazyImage key={officialBannerList[1].id} src={Utilities.getUploadURL("sponserimage/" + officialBannerList[1].image)} alt={`Banner ${officialBannerList[1].id}`} className='head-sp-img' />

                                    </div>
                                </div>
                            }
                            {/* {
                            <LazyImage className='developed-by-container' alt="" src={Images.DEVELOPED_BY_LOGO}/>
                        } */}
                            {
                                SELECTED_GAMET == GameType.DFS && this.props.isFromUserOpp && <div className="team-compare" onClick={() => { this.hideandShowTeamCompare() }}>{AppLabels.COMPARE_TEAMS}</div>
                            }
                            {isEditLineup &&
                                <i onClick={() => { this.EditMyLineup() }} className='icon-edit-line edit' />
                            }
                        </div>
                        <div className={(officialBannerList && officialBannerList.length > 0 ? "player-area " : 'player-area mt-fix ') + (this.state.week_id > 0 ? ' week-view ' : '') +(officialBannerList.length == 0 ? ' no-sponsor-logo ' : '') + ((this.props.isFromRoster || this.isFromBenchView() || isFromMyTeams && !(this.state.gameStatus && Number(this.state.gameStatus) > 0)) ? ' nosp-with-strip ' : '') + (!isFieldView && 'hide') + (this.state.current_sports_id == SportsIDs.tennis && ' is_tour_game ') + (is_tour_game && ' is_tour_game ') +
                            ((SELECTED_GAMET == GameType.DFS && !isDFSMultiContest && isBenchEnable && ((isPlayingAnnounced == 0 && !this.props.isFromTC && (!this.state.isFromUpcoming || (this.state.isFromUpcoming && !isNF))) || (isPlayingAnnounced == 1 && (isFrom == 'editView' || isBSOFV || isFromMyTeams || (this.state.isFromUpcoming && !isNF)) && !this.props.isFromTC) || (this.props.isFromTC && benchPlayer.length > 0)) && !isReverseF && !isSecIn && !this.props.IsNetworkGameContest) ? ((officialBannerList && officialBannerList.length > 0) ? (this.props.isFromRoster || this.isFromBenchView()) ? ' BPA-of-banner ' : " BPA-of-banner-live-c" : ' BPA') : '') + 
                            (boosteritem != '' && boosteritem != undefined ? ' booster-app' : '') + (this.state.isSecIn ?' sec-in': '')}>
                            <div {...{ className: `space-evenly-container ${this.state.current_sports_id == SportsIDs.tennis ? 'tennis is_tour_game ' : ''} ${is_tour_game ? 'is_tour_game' : ''}` }}>
                                {_Map(reversePosition, (positem, posidx) => {
                                    return (
                                        <div key={posidx} >
                                            {
                                                this.state.current_sports_id != SportsIDs.tennis &&
                                                <div className={'player-position-header' + (this.state.current_sports_id == SportsIDs.baseball ? ' baseball-filedview' : ' ')}>
                                                    {pos_list ? positem : positem.position_display_name}
                                                </div>
                                            }
                                            <div className='player-position-row'>
                                                {_Map(this.filterLineypArrByPosition(pos_list ? posidx : positem.position), (item, idx) => {
                                                    return (
                                                        <div onClick={() => matchStatus == 'upcoming' ? this.showBreakeDown(item) : onPlayerClick(item)}
                                                            key={idx} className={'player-row-container ' + (Constants.AppSelectedSport == SportsIDs.golf ? ' golf ' : '') + (this.state.league_id ? ' cursor-pointer' : '') + (!isDFSMultiContest ? ((item.team_abbr == awayTeamAbbr || item.team_abbreviation == awayTeamAbbr) ? ' away-tm-plyr' : ' home-tm-plyr') : ' home-tm-plyr')}>
                                                            {
                                                                SELECTED_GAMET == GameType.DFS && isBenchEnable && (isPlayingAnnounced == 0 || (isPlayingAnnounced == 1 && (isFrom == 'editView' || isBSOFV) && benchPlayer.length > 0)) && !isReverseF && !isSecIn && item.sub_in == 1 && !this.props.isFromLBPoints &&
                                                                <span className="sub-in" onClick={(e) => this.showSubModal(e, item, true)}><LazyImage src={Images.SUB_IN} /></span>
                                                            }
                                                            {
                                                               !showDFSMulti && item.sports_id != SportsIDs.kabaddi && item.playing_announce == 1 && item.is_playing == 0 && item.is_sub != '1' &&
                                                                <span className="playing_indicator danger"></span>
                                                            }
                                                            {
                                                                !showDFSMulti && (item.sports_id != SportsIDs.kabaddi && item.is_sub == '1') &&
                                                                <span className="playing_indicator text-orange-substitute"></span>
                                                            }
                                                            {
                                                                !this.props.dreamTeamView && ((item.is_dt && item.is_dt == 1) || this.returnExistDT(item.player_id)) &&
                                                                <LazyImage className='dt-player fw-dtplayer' src={Images.DREAM_TEAM_IC} alt='' />
                                                            }
                                                            <span className="player-frame">
                                                                {isFromRoster == "editView" ? '' :
                                                                    <React.Fragment>
                                                                        {(item.captain == 1 || item.is_c == 1) &&
                                                                            <span className="captain-player">{is_tour_game && AppSelectedSport != SportsIDs.tennis && AppSelectedSport != SportsIDs.golf ? 'T' : 'C'}</span>
                                                                        }
                                                                        {((item.captain == 2 || item.is_vc == 1) && !(is_tour_game && AppSelectedSport == SportsIDs.MOTORSPORTS)) &&
                                                                            <span className="vcaptain-player">VC</span>
                                                                        }
                                                                    </React.Fragment>
                                                                }
                                                                <LazyImage src={Utilities.playerJersyURL(item.jersey)} alt="" />
                                                            </span>
                                                            {(Constants.AppSelectedSport != SportsIDs.MOTORSPORTS && Constants.AppSelectedSport != SportsIDs.tennis) ?
                                                                <div className={`pos-view-item ${isResponsiveModule(1)}`}>
                                                                    <div className={`player-name ${Constants.AppSelectedSport == SportsIDs.golf ? 'golf' : ''}`}><span className='player-name-mask'>{item.display_name}</span></div>
                                                                    <div className={`player-postion  ${Constants.AppSelectedSport == SportsIDs.golf ? 'golf' : 'not-motor-sport'} ${isResponsiveModule(3) ? 'not-desktop' : ''}`}>
                                                                        {isFromtab == 1 || isFromtab == 2 || isFromtab == 11 ? '' : Utilities.getMasterData().currency_code + " "} {isFromtab == 1 || isFromtab == 2 || isFromtab == 11 ? formatEntryFee(item.score) : formatEntryFee(item.salary)} {isFromtab == 1 || isFromtab == 2 || isFromtab == 11 ? 'pts' : ''}
                                                                    </div>
                                                                </div>
                                                                :
                                                                <>
                                                                    <div className="player-name"><span className='player-name-mask'>{item.display_name}</span></div>
                                                                    <div className={`player-postion`}>
                                                                        {isFromtab == 1 || isFromtab == 2 || isFromtab == 11 ? '' : Utilities.getMasterData().currency_code + " "} {isFromtab == 1 || isFromtab == 2 || isFromtab == 11 ? formatEntryFee(item.score) : formatEntryFee(item.salary)} {isFromtab == 1 || isFromtab == 2 || isFromtab == 11 ? 'pts' : ''}
                                                                    </div>
                                                                </>
                                                            }
                                                        </div>
                                                    )
                                                })
                                                }
                                            </div>
                                        </div>
                                    )
                                })
                                }
                            </div>
                            {/* {IS_BRAND_ENABLE && <div className={"powered-by " + (this.props.isFieldViewRight ? this.isBenchAllow() ? ' field-view-right-sidev-bench ' : ' field-view-right-sidev ' : "")}>
                                <span>{AppLabels.DEVELOPED_BY} </span>
                                <LazyImage alt='' src={Images.VINFOTECH_BRAND} />
                                <span>{AppLabels.VINFOTECH}</span>
                            </div>
                            } */}
                        </div>
                        {this.isBenchBoosterViewVisible() && !this.state.isDreamTeam &&
                            <div className='dt-with-bench-booster'>
                                {
                                    !this.state.isDreamTeam &&
                                        ((!_isEmpty(benchPlayer) || !_isEmpty(this.props.benchPlayer)) && (this.isBenchPlayerAvailable(benchPlayer) || this.isBenchPlayerAvailable(benchPlayer)) && !is_tour_game && SELECTED_GAMET == GameType.DFS && !isDFSMultiContest && isBenchEnable && ((isPlayingAnnounced == 0 && !this.props.isFromTC && (!this.state.isFromUpcoming || (this.state.isFromUpcoming && !isNF))) || (isPlayingAnnounced == 1 && (isFrom == 'editView' || isBSOFV || isFromMyTeams || (this.state.isFromUpcoming && !isNF)) && benchPlayer.length > 0 && !this.props.isFromTC) || (this.props.isFromTC && benchPlayer.length > 0)) && !isReverseF && !isSecIn && !this.props.IsNetworkGameContest && !this.props.isFromLBPoints) ?
                                        <div className={"bench-ply-sec  " + this.getDtView() + (isResponsiveModule(1)) + (BPCount != 0 && benchPlayer.length > 0 ? '' : ' no-bench')}>
                                            {<FieldBenchPlayer boosteritem={boosteritem} isBooster={boosteritem != '' && boosteritem != undefined && !this.props.isFromLBPoints} isWithDT={this.getDtView() != ''} lineupArr={this.state.lineupArr} teamDetails={this.state.teamDetails} LobyyData={LobyyData} isFrom={isFrom} isFromUpcoming={this.props.isFromUpcoming} isBenchUpdate={this.state.isBenchUpdate} benchPlayer={benchPlayer || []} awayTeamAbbr={awayTeamAbbr} onModalOpen={() => { this.setState({ is_bench_modal: true }) }} openBoosterDetail={() => { this.showBooster() }} />}
                                        </div> :
                                        (boosteritem != '' && boosteritem != undefined && !this.props.isFromLBPoints && !this.props.isFromTC && (!this.state.isFromUpcoming || (this.state.isFromUpcoming && !isNF))) &&
                                        <FieldBenchPlayer isNoBench={true} boosteritem={boosteritem} isBooster={boosteritem != '' && boosteritem != undefined && !this.props.isFromLBPoints} isWithDT={this.getDtView() != ''} lineupArr={this.state.lineupArr} teamDetails={this.state.teamDetails} LobyyData={LobyyData} isFrom={isFrom} isFromUpcoming={this.props.isFromUpcoming} isBenchUpdate={this.state.isBenchUpdate} benchPlayer={benchPlayer || []} awayTeamAbbr={awayTeamAbbr} onModalOpen={() => { this.setState({ is_bench_modal: true }) }} openBoosterDetail={() => { this.showBooster() }} />
                                }
                                {(this.getDtView() != '') && !this.props.dreamTeamView &&
                                    <div className="dream-team-bottom trans-bg">
                                        <div className="dream-team-pr">
                                            <hr className="home-dot" />
                                            <span className="tm-abr">{this.state.isDreamTeam ? (teamDetails && teamDetails.team_data) ? teamDetails.team_data.home_team_abbr : '' : homeTeamAbbr}</span>
                                            <hr className="away-dot" />
                                            <span className="tm-abr">{this.state.isDreamTeam ? (teamDetails && teamDetails.team_data) ? teamDetails.team_data.away_team_abbr : '' : awayTeamAbbr}</span>
                                        </div>
                                        {AppSelectedSport == SportsIDs.cricket && <div className="dream-team-pr">
                                            <span>{AppLabels.IN_DREAM_TEAM}</span>
                                            <LazyImage src={Images.DREAM_TEAM_IC} />
                                        </div>}
                                    </div>}
                            </div>}
                        {this.state.isDreamTeam &&
                            <div className="dream-team-bottom">
                                <div className="dream-team-pr">
                                    <hr className="home-dot" />
                                    <span className="tm-abr">{this.state.isDreamTeam ? (teamDetails && teamDetails.team_data) ? teamDetails.team_data.home_team_abbr : '' : homeTeamAbbr}</span>
                                    <hr className="away-dot" />
                                    <span className="tm-abr">{this.state.isDreamTeam ? (teamDetails && teamDetails.team_data) ? teamDetails.team_data.away_team_abbr : '' : awayTeamAbbr}</span>
                                </div>
                                <div className="dream-team-pr">
                                    <span>{AppLabels.IN_DREAM_TEAM}</span>
                                    <LazyImage src={Images.DREAM_TEAM_IC} />
                                </div>
                            </div>}
                        {
                            boosterExpand && boosteritem != '' && boosteritem != undefined && !this.props.isFromLBPoints &&
                            <div className={'footer-layout' + (boosterExpand ? ' expand-height' : '')}>
                                <div className={'footer-booster-strip'}>
                                    <div onClick={() => this.showBooster()} className={'circualr-top-bar' + (boosterExpand ? ' expand-bottom-margin' : '')}>
                                        <LazyImage style={{ height: 8, width: 20 }} src={Images.BOOSTER_DASH} alt='' />
                                    </div>
                                </div>
                                <div onClick={() => this.showBooster()} className="applied-boosters">
                                    <div className="text"> {"Applied Booster"}</div>
                                </div>
                                {
                                    boosterExpand &&
                                    <div className='seprator'></div>
                                }
                                {
                                    boosterExpand &&
                                    <div className="container-booster">
                                        <div className="booster-assset">
                                            <LazyImage src={boosteritem.image_name != '' && boosteritem.image_name != undefined ? Utilities.getBoosterLogo(boosteritem.image_name) : Images.BOOSTER_STRAIGHT} className="bitmap-copy" onClick={(e) => e.stopPropagation()} />
                                            <div className="booster-deatils">
                                                <div className="booster-name ">{boosteritem.name} </div>
                                                <div className="for-every-four-score">{boosteritem.position}</div>
                                            </div>
                                        </div>
                                        <div className="pos-applied-name">
                                            <div className="applied">
                                                {boosteritem.score}
                                            </div>
                                            <div className="poition-name">{AppLabels.POINT_ADDED}
                                            </div>
                                        </div>
                                    </div>
                                }
                            </div>
                        }
                    </div>
                    {
                        this.state.showResetAlert &&
                        <MyAlert isMyAlertShow={this.state.showResetAlert} onMyAlertHide={() => this.resetLineup()} hidemodal={() => this.resetConfirmHide()} message={AppLabels.Your_lineup_will_be_reset} />
                    }
                    {showPlayeBreakDown && matchStatus == 'upcoming' &&
                        <Suspense fallback={<div />} >
                            <NewPlayerCard LobyyData={this.props.lData} fromFV={this.state.isFrom != "MyTeams" && this.state.isFrom != "editView"} addPlayerToLineup={addPlayerToLineup} lineupArr={this.state.lineupArr} IsPlayerCardShow={showPlayeBreakDown} playerDetails={playerCard} IsPlayerCardHide={this.PlayerCardHide} isResponsive={isResponsiveModule()} isShowSelection={this.state.isFrom != "MyContest"} teamDetails={this.state.teamDetails} isFromComplete={false}
                                editTeam={this.props.editTeam}
                                isFromRoster={this.props.isFromRoster}
                                isFromBench={this.isFromBenchView()}
                                status={this.state.gameStatus}
                                isClone={this.state.isClone}
                            />
                        </Suspense>
                    }
                    {this.state.showPlayerSlider && (matchStatus === 'live' || matchStatus === 'completed') && (
                        <>
                            <div className="player-slider-container">
                                <PlayerCardLiveUpc
                                    // playerDetails={player}
                                    LobyyData={this.props.lData}
                                    fromFV={this.state.isFrom !== "MyTeams" && this.state.isFrom !== "editView"}
                                    addPlayerToLineup={addPlayerToLineup}
                                    // lineupArr={this.state.lineupArr}
                                    lineupArr={visibleLineup}
                                    IsPlayerCardShow={showPlayerSlider}
                                    // playerDetails={this.state.playerCard}
                                    IsPlayerCardHide={this.CardHide}
                                    isResponsive={isResponsiveModule()}
                                    isShowSelection={this.state.isFrom !== "MyContest"}
                                    teamDetails={this.state.teamDetails}
                                    isFromComplete={false}
                                    editTeam={this.props.editTeam}
                                    isFromRoster={this.props.isFromRoster}
                                    isFromBench={this.isFromBenchView()}
                                    status={this.state.gameStatus}
                                    isClone={this.state.isClone}
                                    selectedPlayerIndex={selectedPlayerIndex}
                                />
                            </div>
                        </>
                    )}
                    {
                        subM &&
                        <SubstitubeModal
                            showM={subM}
                            hideM={this.hideSubModal}
                            data={subData}
                        />
                    }
                    {
                        perfectLineupSlider &&
                        <SliderPerfectLineupModal
                            IsPerfectLineupSliderShow={this.perfectLineupSliderShow}
                            IsperfectLineupSliderHide={this.perfectLineupSliderHide}
                            goToPerFectLineup={this.goToPerFectLineup}
                        />
                    }
                    <UpcomingTeamBench isFromMyTeams={true} isEdit={isFromRoster} isFromBench={this.props.isFromBench || (this.props.location && this.props.location.state && this.props.location.state.isFromBench)} benchPlayer={benchPlayer} is_open={is_bench_modal} redirectListOrBackups={this.redirectListOrBackups} hideClearModal={this.hideBenchModal} />
                    {this.state.lineupArr && this.state.lineupArr.length == 0 && this.props.isFromRoster && !this.props.isFieldViewRight && this.renderNoPlayerView()}
                </div>
            </div>
        )
    }
}
const HomeAway = ({ state, home_lbl, away_lbl }) => {
    const { team_count } = state;
    if (home_lbl && team_count && team_count[home_lbl] !== undefined && team_count[away_lbl] !== undefined) {
        return (
            <div className={`team-count-view is-popup-view score-inline-view`}>
                <div className="team-view">
                    <div className="team-label-box">{home_lbl}</div>
                    <div className="team-count ml-3">{team_count[home_lbl]}</div>
                </div>
                <div className="score-separator">:</div>
                <div className="team-view ml-2">
                    <div className="team-count mr-3">{team_count[away_lbl]}</div>
                    <div className="team-label-box away">{away_lbl}</div>
                </div>
            </div>
        );
    } else {
        return null;
    }
};

