import React, { Suspense, lazy } from 'react';
import { getFixtureDetail, getFixtureDetailMultiGame, getLineupMasterData, getRosterList, getNewTeamName, getSelectionData } from "WSHelper/WSCallings";
import { Utilities, _isUndefined, _isEmpty, _Map, _sumBy, _cloneDeep, isResponsiveModule, formatEntryFee,convertToTimestamp } from 'Utilities/Utilities';
import { SportsIDs } from "JsonFiles";
import { Helmet } from "react-helmet";
import * as WSC from "WSHelper/WSConstants";
import { AppLabels } from "helper/AppLabels";
import ls from 'local-storage';
import WSManager from "WSHelper/WSManager";
import InfiniteScroll from 'react-infinite-scroll-component';
import MetaData from "helper/MetaData";
import CustomHeader from 'components/CustomHeader';
import FieldViewRight from "DFS/FieldViewRight";
import FilterByTeam from 'components/filterByteam';
import CountdownTimer from '../../views/CountDownTimer';
import { AppSelectedSport, globalLineupData, SELECTED_GAMET, GameType, DARK_THEME_ENABLE } from 'helper/Constants';
import { MGRosterCoachMarkModal, RosterCoachMarkModal } from 'Component/CoachMarks';
import DMCollectionSlider from "DFS/Component/DFSWithMultigame/DMCollectionSlider";
import * as Constants from "helper/Constants";
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import { RulesScoringModal } from 'Modals';
import { Timer } from 'Local/Components';
import Images from 'components/images';
import { Trans } from "react-i18next";
import SponsorBanner from 'views/SponsorBanner';
import LazyImage from 'LazyImage';
import NotSelLineup from 'DFS/NotSelLineup';
import ResetTeamModal from './ResetTeamModal';
import PlayerFilterModal from 'DFS/Modal/PlayerFilterModal';
import { getTeamDetails } from 'DFS/Actions';
const NewPlayerCard = lazy(() => import('Modals/NewPlayerCard'));
var globalThis = null;
export default class Roster extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            teamName: '',
            activeClass: 'normal',
            sort_field: 'salary',
            sort_order: 'DESC',
            isSearchable: false,
            showPlayerCard: false,
            playerDetails: {},
            leagueId: '',
            collectionMasterId: '',
            masterData: '',
            allPosition: [],
            maxPlayers: '',
            SelectedPlayerPosition: 'WK',
            SelectedPositionName: '',
            lineupArr: ls.get('Lineup_data') ? ls.get('Lineup_data') : [],
            isSelectPostion: 1,
            teamList: [],
            rosterList: [],
            allRosterList: [],
            TotalSalary: 0,
            TotalSalaryUsed: 0,
            AvgSalaryPlayer: 0,
            hasMore: true,
            isTableLoaderShow: false,
            salaryCapUsed: 0,
            selectedTeamOption: '',
            contestListData: '',
            LobyyData: '',
            FixturedContest: '',
            maxPlayerPerTeam: '',
            PlayerSearch: '',
            isFrom: '',
            teamData: '',
            rootDataItem: '',
            isFromMyTeams: false,
            ifFromSwitchTeamModal: false,
            TeamMyContestData: '',
            isClone: false,
            isCollectionEnable: false,
            showFilterByTeam: false,
            showBtmBtn: '',
            oldScrollOffset: 0,
            soff: 0,
            showStatsM: false,
            scrollStatus: '',
            fixtureSelectedList: [],
            isEditEnable: false,
            isPlayingAnnounced: 0,
            isPlayingSelected: 0,
            current_sports_id: AppSelectedSport,
            showCM: isResponsiveModule() ? false : true,
            RosterCoachMarkStatus: ls.get('roster-coachmark') ? ls.get('roster-coachmark') : 0,
            showMG: isResponsiveModule() ? false : true,
            MGRosterCoachMarkStatus: ls.get('MGRC') ? ls.get('MGRC') : 0,
            isSecIn: false,
            benchArr: [],
            isBenchEnable: Utilities.getMasterData().bench_player == '1',
            isReload: false,
            isCNT: false,
            isDFSMulti: SELECTED_GAMET == GameType.DFS && Utilities.getMasterData().dfs_multi == 1 ? true : false,
            isShare: false,
            showFieldviewModal: false,
            aadharData: '',
            showRulesModal: false,
            showRosterFilter: false,
            isFromDesktop: 0,
            isFromMyContestLobby: false,
            openNotslineup: false,
            is_past_lineup: false,
            selectSortID: { name: 'Total Points', id: 3, keyValue: 'fantasy_score', short: `${AppLabels.POINTS}`, symbol: '' },
            updateTeamDetails: false,
            isModalOpen: false,
            isShowPlayerFilterModal: false,
            week_id: this.props.location && this.props.location.state ? this.props.location.state.week_id : 0,
        };
        this._timeout = null;
        this.checkScrollStatus = this.checkScrollStatus.bind(this);
        this.headerRef = React.createRef();
    }
    returnPercentage = (total, value) => {
        if (total == 0) return 0;
        return parseFloat((parseFloat(value) * 100) / parseFloat(total)).toFixed(2)
    }
    returnAvgPoints = (total, value) => {
        if (total == 0) return 0;
        return parseInt((parseFloat(value)) / parseFloat(total))
    }
    returnSelectionPercentage = (total, value) => {
        return parseFloat((parseFloat(value) * 100) / parseFloat(total)).toFixed(2)
    }
    getDataSelectionPercentage = () => {
        getSelectionData({ 'collection_master_id': this.state.collectionMasterId }).then((responseJson) => {
            if (responseJson && responseJson.response_code == WSC.successCode) {
                const { allRosterList } = this.state;
                if (allRosterList.length > 0) {
                    let newArray = [];
                    allRosterList.map((item) => {
                        let findData = responseJson.data ? responseJson.data.sel_pl.find((e) => e.id == item.player_team_id) : undefined;
                        if (findData) {
                            newArray.push({ avg_point: this.returnAvgPoints(item.total_match, item.fantasy_score), dt_percent: this.returnPercentage(item.total_match, item.dt_count), player_total: this.returnPercentage(responseJson.data.teams, findData.total), c_total: this.returnPercentage(responseJson.data.teams, findData.c_total), vc_total: this.returnPercentage(responseJson.data.teams, findData.vc_total), ...item })
                        } else {
                            newArray.push({ avg_point: this.returnAvgPoints(item.total_match, item.fantasy_score), dt_percent: this.returnPercentage(item.total_match, item.dt_count), player_total: 0, c_total: 0, vc_total: 0, ...item })
                        }
                    })
                    this.setState({ selectionData: responseJson.data, rosterList: newArray, allRosterList: newArray }, () => {
                        this.SendRosterPosition(this.state.allPosition[0]);
                    })
                } else {
                    this.setState({ selectionData: responseJson.data })
                }
            }
        })
    }
    componentDidMount() {
        globalThis = this;
        window.addEventListener("resize", this.resize.bind(this));
        this.resize();
        let isEditView = this.props.location.state.from == 'editView' ? true : false;
        if (isEditView) {
            this.openNotSelLineup()
        }
        this.setState({ updateTeamDetails: !this.state.updateTeamDetails })
        ls.set('fieldopen', false)
    }
    componentDidUpdate(prevProps, prevState) {
        if (this.state.isSelectPostion !== prevState.isSelectPostion) {
            this.scrollToActivePosition();
        }
    }
    scrollToActivePosition() {
        const activeElement = document.querySelector('.roster-position-rugby li.active');
        if (activeElement) {
            activeElement.scrollIntoView({
                behavior: 'smooth',
                block: 'nearest',
                inline: 'center'
            });
        }
    }
    getLineupForEdit() {
        let lineupID = this.props.location.state.teamitem.lineup_master_id ? this.props.location.state.teamitem.lineup_master_id : this.props.location.state.lineup_master_id
        let keyy = lineupID + this.props.location.state.collection_master_id + 'lineup';
        let IsForBench = this.state.isBenchEnable && !this.state.isSecIn && SELECTED_GAMET == GameType.DFS;
        if (globalLineupData[keyy]) {
            if (!ls.get('Lineup_data') || ls.get('Lineup_data').length === 0) {
                if (this.state.lineupArr.length === 0 || this.state.lineupArr[0].lineup_master_id != lineupID) {
                    this.setState({
                        lineupArr: _cloneDeep(globalLineupData[keyy])
                    })
                }
            }
            if (IsForBench && ls.get('bench_data') && ls.get('bench_data').length != 0 && !this.state.isClone) {
                this.setState({
                    benchArr: ls.get('bench_data')
                })
            }
            else if (IsForBench && !this.state.isClone) {
                let param = {
                    "lineup_master_id": lineupID,
                }
                getTeamDetails(param, this.state.collectionMasterId).then((responseJson) => {
                    if (responseJson && responseJson.response_code == WSC.successCode) {
                        this.setState({
                            benchArr: IsForBench ? (responseJson.data.bench || []) : []
                        }, () => {
                            if (IsForBench && !_isUndefined(this.state.benchArr)) {
                                ls.set('bench_data', this.state.benchArr)
                            }
                        })
                    }
                })
            }
        }
        else {
            let param = {
                "lineup_master_id": lineupID,
            }
            getTeamDetails(param, this.state.collectionMasterId).then((responseJson) => {
                if (responseJson && responseJson.response_code == WSC.successCode) {
                    globalLineupData[keyy] = _cloneDeep(responseJson.data.lineup);
                    this.setState({
                        lineupArr: responseJson.data.lineup,
                        benchArr: IsForBench && !this.state.isClone ? (responseJson.data.bench || []) : []
                    }, () => {
                        if (IsForBench && !_isUndefined(this.state.benchArr)) {
                            ls.set('bench_data', this.state.benchArr)
                        }
                    })
                }
            })
        }
    }
    getFixtureDetails = async (collectionMasterId) => {
        let param = {
            "sports_id": this.state.current_sports_id,
            "collection_master_id": collectionMasterId,
        }
        if (this.state.isSecIn) {
            param['is_2nd_inning'] = 1
        }
        let methodApi = getFixtureDetail
        var api_response_data = await methodApi(param);

        if (api_response_data) {
            this.setState({
                LobyyData: api_response_data
            });
        }
    }
    PlayerCardShow = (e, item) => {
        e.stopPropagation();
        item.collection_master_id = this.state.collectionMasterId;
        item.player_team = item.team_abbreviation || item.team_abbr;
        this.setState({
            playerDetails: item, 
        },()=>{
            this.setState({
                showPlayerCard: true
            })
        });
        const parentDiv = e.currentTarget.closest('.roster-player-image-wrapper'); // Adjust class name as needed
        if (parentDiv) {
            parentDiv.classList.toggle('active-player-card');
        }
    }
    PlayerCardHide = () => {
        this.setState({
            showPlayerCard: false,
            playerDetails: {}
        });
        const parentDiv = window.document.getElementsByClassName('roster-player-image-wrapper')
        Array.from(parentDiv).forEach((el) => {
            el.classList.remove('active-player-card');
        });
    }
    handleChange = (selectedOption) => {
        this.setState({ fixtureSelectedList: [], showRosterFilter: false, selectedTeamOption: selectedOption, PlayerSearch: '' }, () => {
            this.applyTeamFilter(selectedOption.value)
        });
    }
    getFilterList = (filtureFixture) => {
        this.setState({ fixtureSelectedList: filtureFixture, selectedTeamOption: '' }, () => {
            this.applyTeamFilter('')
        })
    }
    applyTeamFilter(team) {
        let { allRosterList, SelectedPlayerPosition, fixtureSelectedList } = this.state;
        let tempRosterList = allRosterList;
        if (fixtureSelectedList && fixtureSelectedList.length > 0) {
            tempRosterList = [];
            _Map(fixtureSelectedList, (fItem) => {
                let tmpFilterArray = allRosterList.filter((player, index, array) => {
                    if (player.position == SelectedPlayerPosition) {
                        return (player.team_abbr == fItem.home || player.team_abbreviation == fItem.home || player.team_abbr == fItem.away || player.team_abbreviation == fItem.away);
                    }
                });
                tempRosterList = [...tempRosterList, ...tmpFilterArray]
            })
        } else if (team) {
            tempRosterList = allRosterList.filter((player, index, array) => {
                if (player.position == SelectedPlayerPosition) {
                    return (player.team_id == team.team_id || player.team_abbr == team.team_abbr || player.team_abbreviation == team.team_abbr);
                }
            });
        }
        else {
            tempRosterList = allRosterList.filter((player, index, array) => {
                return player.position == this.state.SelectedPlayerPosition;
            });
        }
        this.setState({ rosterList: tempRosterList }, () => {
        })
    }
    fetchLineupMasterData = async () => {
        const {location} = this.props
        if (globalLineupData[this.state.collectionMasterId]) {
            this.parseMasterData(globalLineupData[this.state.collectionMasterId]);
        } else {
            let param = {
                "league_id": this.state.leagueId ? this.state.leagueId : '',
                "sports_id": this.state.current_sports_id,
                "collection_master_id": this.state.collectionMasterId,
            }
            if (location.state.LobyyData.is_2nd_inning==1|| this.state.isSecIn) {
                param['is_2nd_inning'] = 1
            }
            var api_response_data = await getLineupMasterData(param);
            if (api_response_data) {
                this.parseMasterData(api_response_data);
                globalLineupData[this.state.collectionMasterId] = api_response_data;
            }
        }
    }
    parseMasterData(api_response_data) {
        const { LobyyData } = this.state;
        this.setState({
            masterData: api_response_data,
            maxPlayers: api_response_data.team_player_count,
            maxPlayerPerTeam: api_response_data.max_player_per_team,
            TotalSalary: api_response_data.salary_cap,
            salaryCapUsed: api_response_data.salary_cap,
            allPosition: api_response_data.all_position,
            teamList: api_response_data.teams,
            cPoint: api_response_data.c_point,
            vcPoint: api_response_data.vc_point,
            SelectedPlayerPosition: _isEmpty(this.props.location.state.SelectedPlayerPosition) ? api_response_data.all_position[0].position : this.props.location.state.SelectedPlayerPosition,
            SelectedPositionName: api_response_data.all_position ? api_response_data.all_position[0].position_display_name : ''
        }, () => {
            if (LobyyData && !LobyyData.home && this.state.teamList.length > 1) {
                LobyyData.away = this.state.teamList[0].team_abbr || this.state.teamList[0].team_abbreviation;
                LobyyData.home = this.state.teamList[1].team_abbr || this.state.teamList[1].team_abbreviation;
            }
            this.getAllRoster(this.state.SelectedPlayerPosition);
            if (this.state.teamList) {
                let tempList = [];
                tempList.push({ value: "", label: "All" })
                this.state.teamList.map((data, key) => {
                    tempList.push({ value: data, label: data.team_name })
                    return '';
                })
                this.setState({ teamList: tempList });
            }
            if (this.headerRef && this.headerRef.current && this.headerRef.current.GetHeaderProps && this.headerRef.current.GetHeaderProps != null) {
                this.headerRef.current.GetHeaderProps("lineup", this.state.lineupArr, this.state.masterData, _isEmpty(this.state.LobyyData) ? this.state.rootDataItem : this.state.LobyyData, this.state.FixturedContest, this.state.isFrom, this.state.rootDataItem, this.state.teamData ? this.state.teamData : this.state.teamName);
            }
        })
    }
    SendRosterPosition = (item) => {
        this.setState({ rosterOffset: 0 })
        const { selectSortID } = this.state;
        let tempRosterList = this.state.allRosterList;
        if (this.state.sort_field != 'salary') {
            this.setState({ rosterList: tempRosterList.sort((a, b) => (this.state.sort_order == 'DESC' ? b[selectSortID.keyValue] - a[selectSortID.keyValue] : a[selectSortID.keyValue] - b[selectSortID.keyValue])) })
        }
        else {
            this.setState({ rosterList: tempRosterList.sort((a, b) => (this.state.sort_order == 'DESC' ? b.salary - a.salary : a.salary - b.salary)) })
        }
        this.setState({
            isSelectPostion: item.position_order,
            SelectedPlayerPosition: item.position,
            SelectedPositionName: item.position_display_name
        }, () => {
            if (this.state.selectedTeamOption.value)
                this.applyTeamFilter(this.state.selectedTeamOption.value);
            else
                this.applyTeamFilter('');
        })
        this.setState({ PlayerSearch: '' })
    }
    checkIfRequiredMinimumCreiteria = (player) => {
        let leftEmptyPlace = this.state.maxPlayers - (this.state.lineupArr.length)
        var miniPlaceLeft = 0
        for (var playerPosition of this.state.allPosition) {
            let arrPositionOfSelectedPlayer = this.filterLineypArrByPosition(playerPosition)
            if (playerPosition.position != "ALL") {
                let leftForPos = playerPosition.number_of_players - arrPositionOfSelectedPlayer.length
                if (leftForPos > 0) {
                    miniPlaceLeft = miniPlaceLeft + leftForPos;
                }
            }
        }
        if (miniPlaceLeft >= leftEmptyPlace) {
            return false;
        }
        return true;
    }
    //     removePlayerFromLineup = (player) => {
    //     const { lineupArr, week_id } = this.state;
    //     if (this.checkPlayerExistInLineup(player)) {
    //         var index = 0;
    //         for (var selectedPlayer of this.state.lineupArr) {
    //             if (selectedPlayer.player_uid == player.player_uid) {
    //                 lineupArr.splice(index, 1);
    //             }
    //             index++
    //         }
    //     }
    //     this.setState({ lineupArr: lineupArr })
    // }
    removePlayerFromLineup = (player) => {
        const { lineupArr, week_id } = this.state;

        if (this.checkPlayerExistInLineup(player)) {
            const key = week_id != '0' ? 'player_id' : 'player_uid';

            // Loop using index to allow splice
            for (let i = 0; i < lineupArr.length; i++) {
                if (lineupArr[i][key] === player[key]) {
                    lineupArr.splice(i, 1);
                    break; // Remove only one matching player
                }
            }

            this.setState({ lineupArr });
        }
    };

    _availableBudget = (LineupsList) => {
        let Budget = _sumBy(LineupsList, function (o) { return parseFloat(o.salary, 10); })
        let BudgetFinal = this.state.TotalSalary - Budget;
        return BudgetFinal
    }
    _availableAvarage = (LineupsList) => {
        let avg = (this.state.maxPlayers - LineupsList.length) === 0 ? 0 : this._availableBudget(LineupsList) / (this.state.maxPlayers - LineupsList.length)
        return avg.toFixed(2)
    }
    isAllowToAddPlayer = (player) => {
        let lineupArr = this.state.lineupArr;
        let arrAllSelectedPlayer = lineupArr
        let CurrentPosition = ''
        for (var pos of this.state.allPosition) {
            if (pos.position == player.position) {
                CurrentPosition = pos;
                break;
            }
        }
        let maxPlayerForPlayerPosition = Number(CurrentPosition.max_player_per_position)
        let arrPositionOfSelectedPlayer = this.filterLineypArrByPosition(player)
        if (this.checkPlayerExistInLineup(player)) {
            return true;
        }
        else if (arrAllSelectedPlayer.length < this.state.maxPlayers && (arrPositionOfSelectedPlayer.length < maxPlayerForPlayerPosition)) {
            if (this.checkIfRequiredMinimumCreiteria(player) || arrPositionOfSelectedPlayer.length < CurrentPosition.number_of_players) {
                return true;
            } else {
                return false;
            }
        }
    }
    addPlayerToLineup = (player) => {
        let lineupArr = this.state.lineupArr;
        let arrAllSelectedPlayer = lineupArr
        let CurrentPosition = ''
        for (var pos of this.state.allPosition) {
            if (pos.position == player.position) {
                CurrentPosition = pos;
                break;
            }
        }
        let maxPlayerForPlayerPosition = Number(CurrentPosition.max_player_per_position)
        let arrPositionOfSelectedPlayer = this.filterLineypArrByPosition(player)
        if (this.checkPlayerExistInLineup(player)) {
            this.removePlayerFromLineup(player)
        }
        else if (arrAllSelectedPlayer.length < this.state.maxPlayers && (arrPositionOfSelectedPlayer.length < maxPlayerForPlayerPosition)) {
            if (this.checkIfRequiredMinimumCreiteria(player) || arrPositionOfSelectedPlayer.length < CurrentPosition.number_of_players) {
                player["player_role"] = '0'
                player["is_player_card"] = '0'
                if (this.checkPlayerTeamValid(player)) {
                    lineupArr.push(player);
                    let arrPositionOfSelectedPlayer = this.filterLineypArrByPosition(player)
                    let maxPlayerForPlayerPosition = Number(CurrentPosition.max_player_per_position)
                    if (this.state.lineupArr.length != this.state.maxPlayers) {
                        for (var index = 0; index < this.filterPositionPlayer(player).length; index++) {
                            let UnknowPlayer = this.filterPositionPlayer(player)[index]
                            let arrUnknowPlayerSelectedPlayer = this.filterLineypArrByPosition(UnknowPlayer)
                            if (arrPositionOfSelectedPlayer.length == maxPlayerForPlayerPosition && arrUnknowPlayerSelectedPlayer.length == 0) {
                                this.SendRosterPosition(UnknowPlayer)
                                break;
                            }
                        }
                    }
                }
                else {
                    Utilities.showToast(AppLabels.MAX_PLAYER_TEAMWISE + (this.state.maxPlayerPerTeam) + AppLabels.MAX_PLAYER_TEAMWISE1, 5000);
                }
            } else {
                if (this.filterPositionPlayer(player).length > 0) {
                    let UnknowPlayer = this.filterPositionPlayer(player)[0]
                    this.SendRosterPosition(UnknowPlayer);
                }
            }
        }
        this.setState({ lineupArr: lineupArr }, () => {
            let match_list = this.state.LobyyData && this.state.LobyyData.match_list ? (this.state.LobyyData.match_list || []) : this.state.LobyyData ? this.state.LobyyData : [];
            let homeCount = this.getPlayerCount(match_list.length > 0 ? match_list[0].home_id : this.state.LobyyData.home_id)
            let awayCount = this.getPlayerCount(match_list.length > 0 ? match_list[0].away_id : this.state.LobyyData.away_id)
            let team_count = {
                'home': homeCount,
                'away': awayCount
            }
            this.setState({ team_count: team_count })
        })
        ls.set('Lineup_data', lineupArr)
        if (this.headerRef)
            this.headerRef.current.GetHeaderProps("lineup", this.state.lineupArr, this.state.masterData, _isEmpty(this.state.LobyyData) ? this.state.rootDataItem : this.state.LobyyData, this.state.FixturedContest, this.state.isFrom, this.state.rootDataItem, this.state.teamData ? this.state.teamData : this.state.teamName);
        if (this.state.showPlayerCard)
            this.PlayerCardHide();
    }
    removeSelectedPlayer = (array) => {
        _Map(array, (item) => {
            this.removePlayerFromLineup(item)
        })
        this.closeNotSelLineup();
    }
    addPlayerToLineupFromNSL = (e, player) => {
        e.stopPropagation()
        let lineupArr = this.state.lineupArr;
        let arrAllSelectedPlayer = lineupArr
        let CurrentPosition = ''
        for (var pos of this.state.allPosition) {
            if (pos.position == player.position) {
                CurrentPosition = pos;
                break;
            }
        }
        if (this.checkPlayerExistInLineup(player)) {
            this.removePlayerFromLineup(player)
        }
        else if (arrAllSelectedPlayer.length < this.state.maxPlayers) {
            player["player_role"] = '0'
            player["is_player_card"] = '0'
            lineupArr.push(player);
            let arrPositionOfSelectedPlayer = this.filterLineypArrByPosition(player)
            let maxPlayerForPlayerPosition = Number(CurrentPosition.max_player_per_position)
            this.closeNotSelLineup()
            if (this.state.lineupArr.length != this.state.maxPlayers) {
                for (var index = 0; index < this.filterPositionPlayer(player).length; index++) {
                    let UnknowPlayer = this.filterPositionPlayer(player)[index]
                    let arrUnknowPlayerSelectedPlayer = this.filterLineypArrByPosition(UnknowPlayer)
                    if (arrPositionOfSelectedPlayer.length == maxPlayerForPlayerPosition && arrUnknowPlayerSelectedPlayer.length == 0) {
                        this.SendRosterPosition(UnknowPlayer)
                        break;
                    }
                }
            }
        }
        this.setState({ lineupArr: lineupArr }, () => {
            let match_list = this.state.LobyyData && this.state.LobyyData.match_list ? (this.state.LobyyData.match_list || []) : this.state.LobyyData ? this.state.LobyyData : [];
            let homeCount = this.getPlayerCount(match_list.length > 0 ? match_list[0].home_id : this.state.LobyyData.home_id)
            let awayCount = this.getPlayerCount(match_list.length > 0 ? match_list[0].away_id : this.state.LobyyData.away_id)
            let team_count = {
                'home': homeCount,
                'away': awayCount
            }
            this.setState({ team_count: team_count })
        })
        ls.set('Lineup_data', lineupArr)
    }
    checkPlayerTeamValid(player) {
        let isCount = 0;

        for (const selectedPlayer of this.state.lineupArr) {
            if (this.state.week_id > '0') {
                if (selectedPlayer.player_id == player.player_id) {
                    isCount += 1;
                }
            } else {
                if (selectedPlayer.team_id == player.team_id) {
                    isCount += 1;
                }
            }
        }

        return isCount < this.state.maxPlayerPerTeam;
    }

    checkPlayerExistInLineup(player) {
        let isExist = false;

        for (const selectedPlayer of this.state.lineupArr) {
            if (this.state.week_id > '0') {
                if (selectedPlayer.player_id == player.player_id) {
                    isExist = true;
                    selectedPlayer.fantasy_score = player.fantasy_score;
                    break;
                }
            } else {
                
                if (selectedPlayer.player_uid == player.player_uid) {
                    
                    isExist = true;
                    selectedPlayer.fantasy_score = player.fantasy_score;
                    break;
                }
            }
        }

        return isExist;
    }
    getPlayersInLineup = (rosterlist, lineupArr) => {
        return rosterlist
            .map(rosterPlayer => {
                const matchedLineupPlayer = lineupArr.find(
                    lineupPlayer => lineupPlayer.player_id === rosterPlayer.player_id
                );

                if (matchedLineupPlayer) {
                    return {
                        ...rosterPlayer,
                        captain: matchedLineupPlayer.captain || 0, // default to 0 if not set
                    };
                }

                return null; // no match
            })
            .filter(Boolean); // remove nulls (non-matches)
    };

    getAllRoster = async (position, data) => {
        let param = {
            "league_id": this.state.leagueId ? this.state.leagueId : this.props.location.state.league_id,
            "sports_id": this.state.current_sports_id,
            "collection_master_id": this.state.collectionMasterId
        }
        if (this.state.isSecIn) {
            param['is_2nd_inning'] = 1
        }
        var api_response_data = await getRosterList(param);
        if (api_response_data) {
            let sortedArry = api_response_data.sort((a, b) => b.salary - a.salary);
            this.setState({
                rosterList: sortedArry,
                allRosterList: sortedArry,
                isTableLoaderShow: false,
            }, () => {
                this.applyTeamFilter('');
            })
        }
        
        if (this.state.week_id > '0') {
            const newLineupPlayers = this.getPlayersInLineup(api_response_data, this.state.lineupArr);
            this.setState({
                lineupArr: newLineupPlayers,
            });
        }
        this.getDataSelectionPercentage();
    }

    filterLineypArrByPosition = (player) => {
        let arrPositionOfSelectedPlayer = this.state.lineupArr.filter(function (item) {
            return item.position == player.position
        })
        return arrPositionOfSelectedPlayer
    }

    NextSubmit = () => {
        let urlData = _isEmpty(this.state.LobyyData) ? this.state.rootDataItem : this.state.LobyyData;
        let dateformaturl = Utilities.getUtcToLocal(urlData.season_scheduled_date);
        dateformaturl = new Date(dateformaturl);
        let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
        let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
        dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();
        let selectCaptainPath = '';
        let isEditView = this.props.location.state.from == 'editView' ? true : false;
        if (!ls.get('bench_data') && SELECTED_GAMET == GameType.DFS && !this.state.isSecIn && this.state.benchArr.length > 0) {
            ls.set('bench_data', this.state.benchArr)
        }
        if (urlData.match_list && urlData.match_list.length == 1 || urlData.home) {
            selectCaptainPath = '/select-captain/' + urlData.home + "-vs-" + urlData.away + "-" + dateformaturl
            this.props.history.push({ pathname: selectCaptainPath.toLowerCase(), state: { isFromMyContestLobby: this.state.isFromMyContestLobby, teamName: this.state.teamName, SelectedLineup: this.state.lineupArr, MasterData: this.state.masterData, LobyyData: _isEmpty(this.state.LobyyData) ? this.state.rootDataItem : this.state.LobyyData, FixturedContest: this.state.FixturedContest, isFrom: this.state.isFromRoster ? this.state.isFromRoster : this.state.isFrom, team: this.state.TeamMyContestData, rootDataItem: this.state.rootDataItem, isFromMyTeams: this.state.isFromMyTeams, ifFromSwitchTeamModal: this.state.ifFromSwitchTeamModal, isClone: this.state.isClone, lineup_master_contest_id: this.props.location.state.lineup_master_contest_id, teamitem: this.props.location.state.teamitem, isSecIn: this.state.isSecIn, allRosterList: this.state.allRosterList, isEditView: isEditView, benchArr: this.state.benchArr, isPlayingAnnounced: this.state.isPlayingAnnounced, isCNT: this.state.isCNT, isShare: this.state.isShare, aadharData: this.state.aadharData, selectionData: this.state.selectionData,TotalSalary:this.state.TotalSalary, week_id: this.state.week_id } })
        }
        else {
            if (urlData.collection_name) {
                let pathurl = Utilities.replaceAll(urlData.collection_name, ' ', '_').toLowerCase();
                selectCaptainPath = '/select-captain/' + pathurl + "-" + dateformaturl
                this.props.history.push({ pathname: selectCaptainPath.toLowerCase(), state: { isFromMyContestLobby: this.state.isFromMyContestLobby, teamName: this.state.teamName, SelectedLineup: this.state.lineupArr, MasterData: this.state.masterData, LobyyData: _isEmpty(this.state.LobyyData) ? this.state.rootDataItem : this.state.LobyyData, FixturedContest: this.state.FixturedContest, isFrom: this.state.isFromRoster ? this.state.isFromRoster : this.state.isFrom, team: this.state.TeamMyContestData, rootDataItem: this.state.rootDataItem, isFromMyTeams: this.state.isFromMyTeams, ifFromSwitchTeamModal: this.state.ifFromSwitchTeamModal, isClone: this.state.isClone, lineup_master_contest_id: this.props.location.state.lineup_master_contest_id, teamitem: this.props.location.state.teamitem, lineup_master_id: this.props.location.state.lineup_master_id, team_name: this.props.location.state.team_name, isSecIn: this.state.isSecIn, allRosterList: this.state.allRosterList, isEditView: isEditView, benchArr: this.state.benchArr || [], isPlayingAnnounced: this.state.isPlayingAnnounced, isCNT: this.state.isCNT, isShare: this.state.isShare, aadharData: this.state.aadharData, selectionData: this.state.selectionData,TotalSalary:this.state.TotalSalary, week_id: this.state.week_id } })
            }
            else {
                selectCaptainPath = '/select-captain/' + urlData.home + "-vs-" + urlData.away + "-" + dateformaturl
                this.props.history.push({ pathname: selectCaptainPath.toLowerCase(), state: { isFromMyContestLobby: this.state.isFromMyContestLobby, teamName: this.state.teamName, SelectedLineup: this.state.lineupArr, MasterData: this.state.masterData, LobyyData: _isEmpty(this.state.LobyyData) ? this.state.rootDataItem : this.state.LobyyData, FixturedContest: this.state.FixturedContest, isFrom: this.state.isFromRoster ? this.state.isFromRoster : this.state.isFrom, team: this.state.TeamMyContestData, rootDataItem: this.state.rootDataItem, isFromMyTeams: this.state.isFromMyTeams, ifFromSwitchTeamModal: this.state.ifFromSwitchTeamModal, isClone: this.state.isClone, lineup_master_contest_id: this.props.location.state.lineup_master_contest_id, teamitem: this.props.location.state.teamitem, isSecIn: this.state.isSecIn, allRosterList: this.state.allRosterList, isEditView: isEditView, benchArr: this.state.benchArr, isPlayingAnnounced: this.state.isPlayingAnnounced, isCNT: this.state.isCNT, isShare: this.state.isShare, aadharData: this.state.aadharData, selectionData: this.state.selectionData,TotalSalary:this.state.TotalSalary, week_id: this.state.week_id } })
            }
        }
        WSManager.googleTrack(WSC.GA_PROFILE_ID, 'createteam');
    }
    isPostionSelected = (player) => {
        let CurrentPosition = this.getTabPosition(player);
        for (let pos of this.state.allPosition) {
            if (pos.position == player.position) {
                CurrentPosition = pos;
                break;
            }
        }
        if (this.returnValue(player, CurrentPosition)) {
            return true
        }
        return false
    }
    getTabPosition(player) {
        for (let pos of this.state.allPosition) {
            if (pos.position == player.position) {
                return pos;
            }
        }
        return '';
    }
    returnPosValue(player, CurrentPosition) {
        let arrPositionOfSelectedPlayer = this.filterLineypArrByPosition(player)
        let minPlayerForPlayerPosition = Number(CurrentPosition.number_of_players)
        let maxPlayerForPlayerPosition = Number(CurrentPosition.max_player_per_position)
        for (var index = 0; index < this.filterPositionPlayer(player).length; index++) {
            let UnknowPlayer = this.filterPositionPlayer(player)[index]
            let arrUnknowPlayerSelectedPlayer = this.filterLineypArrByPosition(UnknowPlayer)
            if (arrPositionOfSelectedPlayer.length == maxPlayerForPlayerPosition && arrUnknowPlayerSelectedPlayer.length == 0) {
                return true
            }
            else if (arrPositionOfSelectedPlayer.length >= minPlayerForPlayerPosition && this.state.lineupArr.length == (this.state.maxPlayerPerTeam - this.minimumRemainngPlayer(player)) && (arrPositionOfSelectedPlayer.length == this.getTabPosition(player).max_player_per_position)) {
                return true
            }
        }
    }
    returnValue(player, CurrentPosition) {
        let arrPositionOfSelectedPlayer = this.filterLineypArrByPosition(player)
        let minPlayerForPlayerPosition = Number(CurrentPosition.number_of_players)
        let maxPlayerForPlayerPosition = Number(CurrentPosition.max_player_per_position)
        if (this.state.lineupArr.length == this.state.maxPlayers) {
            return true
        }
        else {
            for (var index = 0; index < this.filterPositionPlayer(player).length; index++) {
                let UnknowPlayer = this.filterPositionPlayer(player)[index]
                let arrUnknowPlayerSelectedPlayer = this.filterLineypArrByPosition(UnknowPlayer)
                if (arrPositionOfSelectedPlayer.length == maxPlayerForPlayerPosition && arrUnknowPlayerSelectedPlayer.length == 0) {
                    return true
                }
                else if (arrPositionOfSelectedPlayer.length >= minPlayerForPlayerPosition && this.state.lineupArr.length == (this.state.maxPlayerPerTeam - this.minimumRemainngPlayer(player)) && (arrPositionOfSelectedPlayer.length == this.getTabPosition(player).max_player_per_position)) {
                    return true
                }
            }
        }
    }
    filterPositionPlayer(player) {
        var arrPosition = []
        for (var pos of this.state.allPosition) {
            if (pos.position != player.position && this.returnSelectedPlayer(pos.position) < pos.number_of_players) {
                arrPosition.push(pos);
            }
        }
        return arrPosition
    }
    minimumRemainngPlayer(player) {
        let minUnknowPlayerForPlayerPosition = 0;
        for (var pos of this.state.allPosition) {
            if (pos.position != player.position && this.returnSelectedPlayer(pos.position) < pos.number_of_players) {
                minUnknowPlayerForPlayerPosition = minUnknowPlayerForPlayerPosition + Number(pos.number_of_players)
            }
        }
        return minUnknowPlayerForPlayerPosition
    }
    returnSelectedPlayer(position) {
        var index = 0;
        for (var selectedPlayer of this.state.lineupArr) {
            if (selectedPlayer.position == position) {
                index++
            }
        }
        return index;
    }
    checkScrollStatus() {
        if (this._timeout) {
            clearTimeout(this._timeout);
        }
        this._timeout = setTimeout(() => {
            this._timeout = null;
            this.setState({
                scrollStatus: 'scroll stopped',
                showBtmBtn: ''
            });
        }, 700);
        if (this.state.scrollStatus !== 'scrolling') {
            this.setState({
                scrollStatus: 'scrolling'
            });
        }
    }
    onScrollList = (event) => {
        let scrollOffset = window.pageYOffset;
        this.checkScrollStatus();
        this.setState({
            soff: scrollOffset
        })
        if (this.state.oldScrollOffset < scrollOffset) {
            this.setState({
                showBtmBtn: 'hideBottomBtn',
                oldScrollOffset: scrollOffset
            })
        } else {
            this.setState({
                showBtmBtn: '',
                oldScrollOffset: scrollOffset
            })
        }
    }
    onWindowResize = (event) => {
        let innerWidth = window.innerWidth;
        if (innerWidth > 1024) {
            this.setState({
                showFieldviewModal: false
            })
        }
    }
    UNSAFE_componentWillMount = () => {
        if (Utilities.getMasterData().a_dfst == 1) {
            ls.set('isDfsTourEnable', false)
        }
        Utilities.setScreenName('lineup')
        this.setLocationStateData();
        if (SELECTED_GAMET != GameType.MultiGame && SELECTED_GAMET != GameType.Free2Play) {
            WSManager.setPickedGameType(GameType.DFS);
        }
        window.addEventListener('scroll', this.onScrollList);
        window.addEventListener('resize', this.onWindowResize);
    }
    componentWillUnmount() {
        window.removeEventListener('scroll', this.onScrollList);
        window.addEventListener('resize', this.onWindowResize);
        window.removeEventListener("resize", this.resize.bind(this));
    }
    setLocationStateData() {
        if (this.props.location && this.props.location.state) {
            let data = this.props.location.state.nextStepData ? this.props.location.state.nextStepData : this.props.location.state
            const { FixturedContest, league_id, SelectedPlayerPosition, PositionOrder, LobyyData, collection_master_id,
                from, rootDataItem, isFromMyTeams, ifFromSwitchTeamModal, isFrom, isClone, isCollectionEnable, team, current_sport, isSecIn, isPlayingAnnounced, isCNT, isShare, aadharData, isFromMyContestLobby } = data;
            if (current_sport && current_sport != this.state.current_sports_id) {
                Utilities.showToast(AppLabels.SOMETHING_ERROR, 3000);
                if (this.props.history) {
                    this.props.history.goBack();
                }
                return;
            }
            this.setState({
                leagueId: FixturedContest ? FixturedContest.is_network_contest && FixturedContest.is_network_contest == 1 ? LobyyData.league_id : FixturedContest.league_id : league_id,
                collectionMasterId: FixturedContest ? FixturedContest.collection_master_id : collection_master_id,
                SelectedPlayerPosition: SelectedPlayerPosition || 'WK',
                isSelectPostion: PositionOrder || 1,
                contestListData: FixturedContest,
                LobyyData: LobyyData ? LobyyData : this.getFixtureDetails(collection_master_id),
                FixturedContest: FixturedContest,
                isFrom: !_isUndefined(from) && from == 'editView' || from == 'MyTeams' || from == 'MyContestSwitchModal' || from == 'MyContest' ? from : !_isUndefined(from) && from == 'contestJoin' ? from : '',
                teamData: !_isUndefined(from) && from == 'editView' ? team : '',
                rootDataItem: !_isUndefined(from) && from == 'editView' ? rootDataItem : !_isUndefined(from) && from == 'contestJoin' ? rootDataItem : '',
                isFromMyTeams: !_isUndefined(isFromMyTeams) ? isFromMyTeams : false,
                ifFromSwitchTeamModal: !_isUndefined(ifFromSwitchTeamModal) ? ifFromSwitchTeamModal : false,
                isFromMyContestLobby: !_isUndefined(isFromMyContestLobby) ? isFromMyContestLobby : false,
                TeamMyContestData: !_isUndefined(from) || !_isUndefined(isFrom) && from == 'MyContest' || isFrom == 'MyContest' ? team : !_isUndefined(isFrom) && isFrom == 'editView' ? team : '',
                isClone: !_isUndefined(isClone) ? isClone : false,
                isCollectionEnable: isCollectionEnable ? isCollectionEnable : false,
                isSecIn: isSecIn || false,
                isPlayingAnnounced: isPlayingAnnounced || ((LobyyData ? LobyyData : this.getFixtureDetails(collection_master_id)).playing_announce) || 0,
                isCNT: isCNT || false,
                isShare: isShare || false,
                aadharData: aadharData
            }, () => {
                this.fetchLineupMasterData();
                this.getLobbyData();
                if (isSecIn) {
                    this.handlePlayingChange()
                }
                if (this.props.location.state.from == 'editView') {
                    this.getLineupForEdit();
                    this.setState({
                        isEditEnable: true
                    })
                }
            })
        }
    }
    getLobbyData() {
        if (this.state.LobyyData) {
            if (this.headerRef && this.headerRef.current && this.headerRef.current.GetHeaderProps && this.headerRef.current.GetHeaderProps != null) {
                this.headerRef.current.GetHeaderProps("lineup", this.state.lineupArr, this.state.masterData, _isEmpty(this.state.LobyyData) ? this.state.rootDataItem : this.state.LobyyData, this.state.FixturedContest, this.state.isFrom, this.state.rootDataItem, this.state.teamData ? this.state.teamData : this.state.teamName);
            }
            if (this.state.isFrom == 'editView' && !this.state.isClone) {
                this.setState({ teamName: this.props.location.state.teamitem.team_name })
            }
        }
        else {
            setTimeout(() => {
                this.getLobbyData()
            }, 500);
        }
    }
    getTeamName() {
        let param = {
            "collection_master_id": this.state.LobyyData.collection_master_id ? this.state.LobyyData.collection_master_id : this.state.FixturedContest.collection_master_id,
        }
        getNewTeamName(param).then((responseJson) => {
            if (responseJson.response_code == WSC.successCode) {
                this.setState({ teamName: responseJson.data.team_name }, () => {
                    if (this.headerRef && this.headerRef.current.GetHeaderProps && this.headerRef.current.GetHeaderProps != null) {
                        this.headerRef.current.GetHeaderProps("lineup", this.state.lineupArr, this.state.masterData, _isEmpty(this.state.LobyyData) ? this.state.rootDataItem : this.state.LobyyData, this.state.FixturedContest, this.state.isFrom, this.state.rootDataItem, this.state.teamData, responseJson.data.team_name);
                    }
                })
            }
        })
    }
    showRosterFilter = (e, isDesktop = 0) => {
        this.setState({
            showRosterFilter: true,
            isFromDesktop: isDesktop
        })
    }
    showSlider = (maxPlayers, fillTab) => {
        let i = 0;
        let tempArry = [];
        let divStyle = { width: `calc(100%/${maxPlayers})` };
        for (i; i < maxPlayers; i++) {
            tempArry.push(
                <div key={i}
                    className={(i == 0 ? 'br-left ' : i == maxPlayers - 1 ? 'br-right ' : '') +
                        (i < fillTab ? "active" : '')
                    }
                    style={divStyle}
                >
                </div>
            )
        }
        return tempArry;
    }
    showActivePlayerPick = (item) => {
        if (this.state.isSelectPostion == item.position_order) {
            if (item.number_of_players != item.max_player_per_position) {
                return <React.Fragment>
                    {AppLabels.PICK} {item.number_of_players}-{item.max_player_per_position} {item.position_display_name}
                </React.Fragment>
            } else {
                return <React.Fragment>
                    {AppLabels.PICK} {item.number_of_players} {item.position_display_name}
                </React.Fragment>
            }
        }
    }
    hideFieldView = () => {
        this.setState({
            showFieldviewModal: false
        })
    }
    GoToFieldView = () => {
        this.setState({
            showFieldviewModal: true
        })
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
    handlePlayingChange = () => {
        this.setState({
            isPlayingSelected: this.state.isPlayingSelected == 0 ? 1 : 0
        })
    }
    showCM = () => {
        this.setState({ showCM: true })
    }
    hidePropCM = () => {
        this.setState({ showCM: false });
    }
    showMG = () => {
        this.setState({ showMG: true })
    }
    hideMG = () => {
        this.setState({ showMG: false });
    }
    openRulesModal = () => {
        ls.set('PTCSportsshow', 1)
        this.props.history.push({ pathname: '/fantasy-rules', state: { formatType: this.state.LobyyData.format } })
    }
    hideRulesModal = () => {
        this.setState({
            showRulesModal: false,
        });
    }
    gotoBackScreen = () => {
        this.props.history.goBack()
    }
    callChildBack = () => {
        if (this.headerRef.current) {
            this.headerRef.current.AlertgoBack()
        }
    };
    resize() {
        this.setState({ innerWidthFx: window.innerWidth <= 1000 });
    }
    openNotSelLineup = () => {
        this.setState({
            openNotslineup: true
        })
    }
    closeNotSelLineup = () => {
        this.setState({
            openNotslineup: false
        })
    }
    OpenResetModal = () => {
        this.setState({ isModalOpen: true });
    };
    closeResetModal = () => {
        this.setState({ isModalOpen: false });
    };
    isDisableUnAnnounced() {
        if (this.state.gameType == 1) {
            if (this.state.isPlayingAnnounced == 1)
                return true;
            else {
                return false;
            }
        } else {
            return false;
        }
        return true;
    }
    returnTeamCount = (is_overall = false, index, pos = '') => {
        let { allRosterList, LobyyData } = this.state
        let count = 0;
        const homeId = LobyyData.home_id || LobyyData.match_list[0].home_id
        const awayId = LobyyData.away_id || LobyyData.match_list[0].away_id
        const unique_team_ids = [homeId, awayId];
        (is_overall ? allRosterList : allRosterList.filter((e) => e.team_id == unique_team_ids[index])).map((item) => {
            if (pos == '') {
                if (this.checkPlayerExistInLineup(item)) {
                    count = parseInt(count) + 1
                }
            } else {

                if (this.checkPlayerExistInLineup(item) && item.position == pos) {
                    count = parseInt(count) + 1
                }
            }
        })
        return count
    }
    renderPlayerItem(itmPlayer, is_left_element, is_disable_player, is_add_player) {
        var { lineupArr } = this.state;
        const homeAwayCss = (this.state.LobyyData && this.state.LobyyData.home == itmPlayer.team_abbr) ? 'home-team' : 'home-team';
        let isAdd = ((itmPlayer.salary > (this._availableBudget(lineupArr)) && !this.checkPlayerExistInLineup(itmPlayer)) || (!this.checkPlayerExistInLineup(itmPlayer) && this.isPostionSelected(itmPlayer)));
        return (
            <div key={itmPlayer.player_uid} className={"item-player " + (is_left_element ? " zIndex " : "") + (is_add_player ? "active" : "")} onClick={(e) => { e.stopPropagation(); this.addPlayerToLineup(itmPlayer) }}>
                {
                    (is_add_player) ?
                        <div onClick={(e) => { e.stopPropagation(); this.addPlayerToLineup(itmPlayer); }} disable={isAdd || is_disable_player} className={"add-player " + (is_left_element ? "left " : "right ")}>
                                <a className={"btn-roster-action-new " + (this.checkPlayerExistInLineup(itmPlayer) || ((this.state.SelectedPlayerPosition == 'ALL' && AppSelectedSport != SportsIDs.tennis) && itmPlayer.player_uid) ? 'added' : '')} >
                                    <span className='icon-place-posi'><i className={this.checkPlayerExistInLineup(itmPlayer) || ((this.state.SelectedPlayerPosition == 'ALL' && AppSelectedSport != SportsIDs.tennis) && itmPlayer.player_uid) ? "icon-decrease-ic" : "icon-plus-circled"}></i></span>
                                </a>
                        </div>
                        :
                        <div onClick={(e) => { e.stopPropagation(); this.addPlayerToLineup(itmPlayer) }} disable={is_disable_player} className={"add-player " + (is_left_element ? "left " : "right ") + ((is_disable_player) ? "deactive" : "")}>
                            <a className={"btn-roster-action-new " + (this.checkPlayerExistInLineup(itmPlayer) || ((this.state.SelectedPlayerPosition == 'ALL' && AppSelectedSport != SportsIDs.tennis) && itmPlayer.player_uid) ? 'added' : '')} >
                                <span className='icon-place-posi'><i className={this.checkPlayerExistInLineup(itmPlayer) || ((this.state.SelectedPlayerPosition == 'ALL' && AppSelectedSport != SportsIDs.tennis) && itmPlayer.player_uid) ? "icon-decrease-ic" : "icon-plus-circled"}></i></span>
                            </a>
                        </div>
                }
                <div className={"player-item-view " + (is_left_element ? "right " : "left ") + ((!is_add_player && ((!is_add_player && is_disable_player))) ? "deactive" : "")}>
                    <div className={"jersy-view " + (is_left_element ? "right" : "left")} onClick={(e) => this.PlayerCardShow(e, itmPlayer)}>
                        <LazyImage src={Utilities.playerJersyURL(itmPlayer.jersey)} alt="" />
                        <div className={"view-pos " + (homeAwayCss) + " " + (is_left_element ? "align-right" : "align-left")}>
                            {itmPlayer.position}
                        </div>
                    </div>
                    <div className={"player-name-view-past " + (is_left_element ? "left" : "right")} >
                        <div className={"name " + (is_left_element ? "right" : "left")}>
                            {
                                (is_left_element && (itmPlayer.bowling_style == 'pace' || itmPlayer.bowling_style == 'spin')) && (itmPlayer.position == 'AR' || itmPlayer.position == 'BOW') &&
                                <LazyImage className={itmPlayer.bowling_style == 'pace' ? 'true-fast' : "true"} alt="" src={itmPlayer.bowling_style == 'spin' ? Images.IC_SPINNER : Images.IC_BOWLER_FAST} />
                            }
                            <div>
                                <span className='whitsp'>{Utilities.formatPlayerName(itmPlayer.full_name)}</span>
                                <span className='whitsp points'> {Utilities.formatPlayerName(itmPlayer.fantasy_score)} Pts</span>
                                <span className='whitsp points'>{itmPlayer.lmp === '2' ? ( <><span className="sub-text-lmp">({AppLabels.SUB})</span></>) : ''}</span>
                            </div>
                            {
                                (!is_left_element && (itmPlayer.bowling_style == 'pace' || itmPlayer.bowling_style == 'spin')) && (itmPlayer.position == 'AR' || itmPlayer.position == 'BOW') &&
                                <LazyImage className={itmPlayer.bowling_style == 'pace'} alt="" src={itmPlayer.bowling_style == 'spin' ? Images.IC_SPINNER : Images.IC_BOWLER_FAST} />
                            }
                            {itmPlayer.is_dt == 1 &&

                                <LazyImage src={Images.IC_START_BULK} alt='' />
                            }
                        </div>
                    </div>
                </div>
                {
                    is_left_element &&
                    <div className="crcl-view">
                        {
                            (itmPlayer.batting_order == 0 || itmPlayer.lmp == 0) ?
                                <span>-</span>
                                :
                                <span>{itmPlayer.batting_order}</span>
                        }
                    </div>
                }
            </div>
        )
    }
    isNotCPoints = () => {
    }
    sortListData = (key, order) => {
        const { rosterList } = this.state;
        if (key == 'Points') {
            this.setState({
                rosterList: rosterList.sort((a, b) => (order == 'dsc' ? a.fantasy_score - b.fantasy_score : b.fantasy_score - a.fantasy_score)),
                sort_order: order,
                keySort: key,
                sortEnable: true,
                sort_field: key,
            })
        }
        if (key == 'C %') {
            this.setState({
                rosterList: rosterList.sort((a, b) => (order == 'dsc' ? a.c_total - b.c_total : b.c_total - a.c_total)),
                sort_order: order,
                keySort: key,
                sortEnable: true,
                sort_field: key,
            })
        }
        if (key == 'VC %') {
            this.setState({
                rosterList: rosterList.sort((a, b) => (order == 'dsc' ? a.vc_total - b.vc_total : b.vc_total - a.vc_total)),
                sort_order: order,
                keySort: key,
                sortEnable: true,
                sort_field: key,
            })
        }
    }
    aplyFilterPlayer = (item) => {
        if (item) {
            globalThis.setState({ selectSortID: item, isShowPlayerFilterModal: false })
            this.setState({ sort_field: item.keyValue });
            const key = item.keyValue
            this.setState({ rosterList: this.state.rosterList.sort((a, b) => (this.state.sort_order == 'DESC' ? b[key] - a[key] : a[key] - b[key])) })
        }
        else {
            globalThis.setState({ selectSortID: this.state.selectSortID, isShowPlayerFilterModal: false })
        }
    }
    //lineup table td----
    renderlineuptableSection = (title, colorClass, list,showDFSMulti) => {
        if (!list || list.length === 0) return null;

        return (
            <>
                <tr className="player-group-header">
                    <td colSpan="4" className={colorClass}>
                        <div className={`player-group-title ${colorClass}`}>
                            {title}
                        </div>
                    </td>
                </tr>
                {
                    list.map((item, idx) => (
                        <tr key={idx}
                            className={(((item.salary > (this._availableBudget(this.state.lineupArr)) && !this.checkPlayerExistInLineup(item)) || (!this.checkPlayerExistInLineup(item) && this.isPostionSelected(item))) ? 'disabled' : '') +
                                (this.checkPlayerExistInLineup(item) || ((this.state.SelectedPlayerPosition == 'ALL' && this.props.AppSelectedSport != SportsIDs.tennis) && item.player_uid) ? ' selected-tr' : ((this.checkPlayerTeamValid(item) && this.isAllowToAddPlayer(item)) ? '' : ' disabled')) + ' roster-player-item'}
                            onClick={() => this.addPlayerToLineup(item)}
                            data-position={item.position.toLowerCase()}
                            data-team={((this.state.LobyyData && this.state.LobyyData.home == item.team_abbr) ? 'home' : 'away')}
                        >
                            <td className="player-td player-td-left plaery-nds">
                                <div className="roster-player-detail">
                                    <div className='roster-player-image-wrapper'>
                                        <div className="roster-player-image">
                                            <LazyImage src={Utilities.playerJersyURL(item.jersey)} alt="" />
                                        </div>
                                        <i className='icon-info' onClick={(e) => this.PlayerCardShow(e, item)} />
                                        <div className={`${this.props.homeAbr == item.team_abbr ? 'home-team' : ''} view-pos`}>
                                            <span>
                                                {this.props.AppSelectedSport == SportsIDs.MOTORSPORTS
                                                    ? item.position
                                                    : item.team_abbr.slice(0, 3)}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="roster-player-content">
                                        <h4>
                                            <a>
                                                {item.display_name}
                                                <span className='ml-2'>
                                                    {(item.position == "BOW" || item.position == "AR") && <>
                                                        {item.bowling_type == 'pace' ? <span className='icon-spinner-ball ml-2'></span> : item.bowling_type == 'spin' ? <span className='icon-pacer-ball ml-2'></span> : ''}
                                                    </>}
                                                </span>
                                            </a>
                                        </h4>
                                        <div className='d-flex-c lft lineup-playing-status'>
                                            <span>
                                                {
                                                   !showDFSMulti && item.sports_id != SportsIDs.kabaddi && item.playing_announce == 1 && item.is_playing == 1 &&
                                                    <small className="text-success m-r-xs"> <span className="playing_indicator"></span></small>
                                                }
                                                {!showDFSMulti && item.is_sub == 1 &&
                                                    <small className="text-orange-substitute m-r-xs"> <span className="alert_playing_indicator"></span> </small>
                                                }
                                                {
                                                  !showDFSMulti && item.sports_id == SportsIDs.kabaddi && item.playing_announce == 1 && item.is_playing == 1 &&
                                                    <small className="text-success m-r-xs"> <span className="playing_indicator"></span> {AppLabels.ANNOUNCED}</small>
                                                }
                                                {
                                                    item.lmp && item.lmp == 1 && item.playing_announce == 0 &&
                                                    <small className="played-last-match-text new-addition"> <span className="playing_indicator"></span> </small>
                                                }
                                                {
                                                    item.is_playing == 0 && item.is_sub == 0 &&
                                                    <small className="text-unannounced m-r-xs"> <span className="playing_indicator"></span></small>
                                                }
                                            </span> <span>|</span> <span className="roster-player-team">{`${item.player_total}%`} </span>
                                        </div>
                                    </div>
                                </div>
                            </td>
                            <td className={`text-center score-td ${(this.checkPlayerExistInLineup(item) ? 'selected-td' : '')}`}>
                                <div className="roster-player-salary"><span>{item[this.state.selectSortID.keyValue] ? item[this.state.selectSortID.keyValue] + this.state.selectSortID.symbol : '0' + this.state.selectSortID.symbol}</span></div>
                            </td>
                            <td className={`text-center salary-td ${(this.checkPlayerExistInLineup(item) ? 'selected-td' : '')}`}>
                                <div className="roster-player-salary">{formatEntryFee(item.salary)}</div>
                            </td>
                            <td className={`text-right-ltr btn-roster-td wid-50 ${(this.checkPlayerExistInLineup(item) ? 'selected-td' : '')}`}>
                                <a className={"btn-roster-action-new " + (this.checkPlayerExistInLineup(item) ? 'added' : '')}>
                                    <span className='icon-place-posi'><i className={this.checkPlayerExistInLineup(item) ? "icon-decrease-ic" : "icon-plus-circled"}></i></span>
                                </a>
                            </td>
                        </tr>
                    ))
                }
            </>
        );
    }

    render() {
        let showDFSMulti = this.state.isDFSMulti && this.state.LobyyData && this.state.LobyyData.season_game_count > 1 ? true : false
        var {
            LobyyData,
            showPlayerCard,
            playerDetails,
            allPosition,
            maxPlayers,
            isSelectPostion,
            rosterList,
            isTableLoaderShow,
            isEditEnable,
            soff,
            showRulesModal,
            innerWidthFx,
            is_past_lineup,
            allRosterList,
            selectSortID,
            updateTeamDetails,
            week_id,
        } = this.state;
        const HeaderOption = {
            back: true,
            fixture: false,
            fixtureDate: true,
            hideShadow: showDFSMulti ? true : false,
            filter: false,
            title: '',
            showAlertRoster: true,
            resetIndex: this.props.location.state.nextStepData ? this.props.location.state.nextStepData.resetIndex : this.props.location.state.resetIndex,
            showRosterFilter: this.showRosterFilter,
            showFilterByTeam: true,
            themeHeader: true,
            isPrimary: DARK_THEME_ENABLE ? false : true,
            extraTitle: AppLabels.CL_COAC_LABEL4,
            ptsRules: true,
            onScoringRules: () => this.openRulesModal(),
            formatType: LobyyData.format,
            // fantasyRulePopup:this.openRulesModal()
        }
        let match_list = LobyyData && LobyyData.match_list ? (LobyyData.match_list || []) : LobyyData ? LobyyData : [];
        let lineupArr = this.state.lineupArr ? this.state.lineupArr : [];
        if (this.state.isPlayingAnnounced == 1) {
            let playingRoster = rosterList.filter((obj) => { return obj.is_playing == 1 });
            // rosterList = this.state.isPlayingSelected == 1 ? playingRoster : rosterList;
            rosterList = rosterList;
        }
        var activeSTIDx = 0;
        let IS_TOUR_GAME = LobyyData.is_tour_game == '1';
        let int_version = Utilities.getMasterData().int_version
        let homeAbr = LobyyData.home ? LobyyData.home : LobyyData.match_list[0].home
        const notSelData = this.state.lineupArr.filter((obj) => obj.is_playing == '0' && obj.is_sub !== '1')
        const substitutesData = this.state.lineupArr.filter((obj) => obj.is_sub == '1')
        let lastPlayed = allRosterList.find((e) => e.lmp == 1) != undefined;
        let arrOfLmp = allRosterList.filter((e) => ((this.state.isPlayingAnnounced == 1 ? e.is_playing == 1 && e.is_sub == "0" : e.lmp > "0" && e.is_sub == "0")))
        arrOfLmp = [...arrOfLmp.filter((e) => e.batting_order != 0).sort((a, b) => (parseInt(a.batting_order) > parseInt(b.batting_order)) ? 1 : -1), ...arrOfLmp.filter((e) => e.batting_order == 0)]
        let arrOfDmp = allRosterList.filter((e) => ((this.state.isPlayingAnnounced == 1 ? e.is_playing == 0 && e.is_sub == "0" : e.lmp == "0" && e.is_sub == "0")))
        arrOfDmp = [...arrOfDmp.filter((e) => e.batting_order != 0).sort((a, b) => (parseInt(a.batting_order) > parseInt(b.batting_order)) ? 1 : -1), ...arrOfDmp.filter((e) => e.batting_order == 0)]
        let arrOfSub = allRosterList.filter((e) => (( e.is_sub == "1")))
        arrOfSub = [...arrOfSub.filter((e) => e.batting_order != 0).sort((a, b) => (parseInt(a.batting_order) > parseInt(b.batting_order)) ? 1 : -1), ...arrOfSub.filter((e) => e.batting_order == 0)]
        const unique_team_ids = [LobyyData.home_id || match_list[0].home_id, LobyyData.away_id || match_list[0].away_id];
        const announcedList = rosterList.filter(p => p.is_playing == 1 && p.is_sub != 1)
        const substituteList = rosterList.filter(p => p.is_sub == 1)
        const unannouncedList = rosterList.filter(p => p.is_playing != 1 && p.is_sub != 1);
       
        return (
            <div className={`roster-main-mob web-container roster-web-container web-withback-hdr fixed-sub-header web-container-fixed white-bg ${isResponsiveModule(1)} ` + (((LobyyData && match_list.length > 1 || showDFSMulti)) ? ' MG-roster-wrap lineup-with-collection' : ' MG-roster-wrap-without ') + `${this.state.activeClass} ${this.state.showFieldviewModal ? ' show-left-mdl' : ''}`}>
                <Helmet titleTemplate={`${MetaData.template} | %s`}>
                    <title>{MetaData.lineup.title}</title>
                    <meta name="description" content={MetaData.lineup.description} />
                    <meta name="keywords" content={MetaData.lineup.keywords}></meta>
                </Helmet>
                <CustomHeader ref={this.headerRef} {...this.props} HeaderOption={HeaderOption} />
                <div className={`page-title-block mt-3 ${isResponsiveModule(1)}`}>
                    <button className='btn btn-back-custom btn-rounded' onClick={() => this.gotoBackScreen()}><Trans>Back</Trans></button>
                    {
                        !_isEmpty(LobyyData) &&
                        <>
                            <div className="page-name fixture-details">
                                {
                                    LobyyData.match_list && LobyyData.match_list.length > 1 ?
                                        <LazyImage src={Images.MULTIGAME_IMG_IC} alt='' />
                                        :
                                        LobyyData.is_tour_game == '1' ? <></> :
                                            SportsIDs.tennis != Constants.AppSelectedSport &&
                                            <LazyImage src={((LobyyData.creator && LobyyData.creator.length > 0)) ? Utilities.teamFlagURL(LobyyData.match_list[0].home_flag) : Utilities.teamFlagURL(LobyyData.home_flag ? LobyyData.home_flag : LobyyData.match_list[0].home_flag)} alt='' />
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
                                {LobyyData.is_tour_game == '1' ? <></> :
                                    SportsIDs.tennis != Constants.AppSelectedSport && LobyyData.match_list && LobyyData.match_list.length == 1 &&
                                    <LazyImage src={((LobyyData.creator && LobyyData.creator.length > 0)) ? Utilities.teamFlagURL(LobyyData.match_list[0].away_flag) : Utilities.teamFlagURL(LobyyData.away_flag ? LobyyData.away_flag : LobyyData.match_list[0].away_flag)} />
                                }
                            </div>
                            <div className={`head-schedule-date line ${this.state.isSecIn ? 'scnd-inn':''}`}>
                                {
                                    LobyyData && !this.state.isSecIn && 
                                    <Timer isHeader={true} date={LobyyData.season_scheduled_date} />
                                }
                                {
                                    this.state.isSecIn &&
                                     <CountdownTimer deadlineTimeStamp={convertToTimestamp(this.state.LobyyData['2nd_inning_date'])} />
                                }
                            </div>
                        </>
                    }
                </div>
                <div {...{ className: `responsive-container ${isResponsiveModule(1)}` }}>
                    <div className={`main-roster-wrap ${isResponsiveModule(1)}`}>
                        <div className={`roster-header  ${isResponsiveModule(1)}  ${Constants.AppSelectedSport == SportsIDs.golf ? 'golf-head' : ''}` + (!isResponsiveModule() && soff > 100 ? '' : '')}>
                            {
                                SELECTED_GAMET != GameType.MultiGame && !showDFSMulti &&
                                <div className="step-section">
                                    <div className={"inner-step-section " + (!isEditEnable ? 'pre-active' : '')}>
                                        <span className="step-circle"></span>
                                        <div className="label">{AppLabels.SELECT_MATCH_TEXT}</div>
                                    </div>
                                    <div className={"inner-step-section " + (!isEditEnable ? 'active-step' : ' pre-active')}>
                                        <span className="step-circle">{!isEditEnable ? '2' : ''}</span>
                                        <div className="label active-label">{isEditEnable ? AppLabels.EDIT_TEAM : AppLabels.CREATE_TEAM}</div>
                                    </div>
                                    <div className={"inner-step-section " + (isEditEnable ? 'active-step' : 'non-active-step')}>
                                        <span className="step-circle">{isEditEnable ? '3' : ''}</span>
                                        <div className="label">{AppLabels.JOIN_CONTEST}</div>
                                    </div>
                                </div>
                            }
                            {showDFSMulti &&
                                <div className={`team-player-info ms-collection-name league-name-multigame ${isResponsiveModule(1)}` + (showDFSMulti ? ' ' : ' d-none')}>
                                    {LobyyData.collection_name}
                                </div>}
                            <div className={`max-player-alowed-section ${isResponsiveModule(1)}` + (showDFSMulti ? ' new-sec' : '')}>
                                {
                                    AppSelectedSport != SportsIDs.golf &&
                                    <span className={`max-player-inner-section ${!isResponsiveModule() ? "max-player-inner-section-margin" : ''}  `}>
                                        {AppLabels.MAX} {this.state.maxPlayerPerTeam} {AppLabels.PLAYERS_FROM_A_TEAM}
                                    </span>
                                }
                                {
                                    <div className={`max-player-inner-single ${isResponsiveModule(1)}`}>
                                        <i className={`icon-pts-circle cursor-pointer ${showDFSMulti ? " pts-icon-circle" : ""} ${is_past_lineup ? " icon-pts-circle-right" : ""} ${this.state.week_id > 0 ? 'week-mt-25' : ''}`} onClick={(e) => this.openRulesModal()} />
                                        {/* {!is_past_lineup && <i className="icon-filter" onClick={(e) => this.showRosterFilter(e, 1)} />} */}
                                    </div>
                                }
                            </div>
                            <div className={"whole-team-info" + (showDFSMulti ? ' new-sec' : '')}>
                                {showDFSMulti &&
                                    <div className="collection-slider-wrapper-roster">
                                        <DMCollectionSlider getFilterList={this.getFilterList} FixtureSelected={this.state.fixtureSelectedList} contestSliderData={this.state.LobyyData} collectionInfo={false} isFrom={"Roster"} FixturedContest={this.state.FixturedContest} />
                                    </div>
                                }
                                {
                                    SELECTED_GAMET != GameType.MultiGame && !showDFSMulti && !IS_TOUR_GAME &&
                                    <div className="team-player-info roster-only">
                                        <div className="home-team-info roster-only">
                                            <LazyImage src={Utilities.teamFlagURL(match_list.length > 0 ? match_list[0].home_flag : match_list.home_flag)} alt="" />
                                            <div className="team-nm">
                                                {LobyyData.home}
                                            </div>
                                            <div className="team-player-count">{this.getPlayerCount(match_list.length > 0 ? match_list[0].home_id : LobyyData.home_id)}</div>
                                        </div>
                                        {match_list[0].toss == null && <span className='team-player-info-dash'>-</span>}
                                        {match_list[0].playing_announce == '1' && match_list[0].toss != null && <span className='team-player-info-dash toss-text'>{JSON.parse(match_list[0].toss).text}</span>}
                                        <div className="away-team-info roster-only">
                                            <div className="team-player-count away">{this.getPlayerCount(match_list.length > 0 ? match_list[0].away_id : LobyyData.away_id)}</div>
                                            <div className="team-nm">
                                                {LobyyData.away}
                                            </div>
                                            <LazyImage src={Utilities.teamFlagURL(match_list.length > 0 ? match_list[0].away_flag : match_list.away_flag)} alt="" />
                                        </div>
                                    </div>
                                }
                                {
                                    IS_TOUR_GAME && Constants.AppSelectedSport != '11' &&
                                    <div className="team-player-info ms-collection-name">
                                        {LobyyData.collection_name}
                                    </div>
                                }
                                {
                                    IS_TOUR_GAME && Constants.AppSelectedSport == '11' &&
                                    <OverlayTrigger trigger={['click']} placement="bottom" overlay={
                                        <Tooltip id="tooltip" className="bench-tooltip">
                                            {LobyyData.collection_name}
                                        </Tooltip>
                                    }>
                                        <div className="team-player-info ms-collection-name tennis-ms-collection-name">
                                            {LobyyData.collection_name}
                                        </div>
                                    </OverlayTrigger>
                                }
                            </div>
                            <div {...{ className: `player-count-slider ${showDFSMulti ? ' multigame-dfs ' : ''} ${(IS_TOUR_GAME && AppSelectedSport == SportsIDs.tennis) ? 'm-b-xs' : ''}` }}>
                                {
                                    <span className="player-selection">{maxPlayers > 0 ? (lineupArr.length) : 0}/{maxPlayers || 0}</span>
                                }
                                {this.showSlider(maxPlayers, lineupArr.length)}
                                {<span className={`team-reset ${lineupArr.length > 0 ? '' : ' dissabled'}`} onClick={() => lineupArr.length > 0 ? this.OpenResetModal() : null}><i className='icon-circular-ic' /></span>}
                            </div>
                            <div className="roster-top-header">
                                {
                                    !is_past_lineup && !(IS_TOUR_GAME && AppSelectedSport == SportsIDs.tennis) &&
                                    <div className={"roster-postion-header" + (AppSelectedSport == SportsIDs.football ? ' roster-position-football' : AppSelectedSport == SportsIDs.basketball ? ' roster-position-basketball' : AppSelectedSport == SportsIDs.ncaaf || AppSelectedSport == SportsIDs.NCAA_BASKETBALL ? ' roster-postion-ncss' : AppSelectedSport == SportsIDs.rugby ? ' roster-position-rugby' : '')}>
                                        <ul>
                                            {
                                                _Map(allPosition, (item, idx) => {
                                                    if (isSelectPostion == item.position_order) {
                                                        activeSTIDx = idx;
                                                    }
                                                    return (
                                                        <li key={idx} className={(this.state.current_sports_id == SportsIDs.kabaddi ? 'three-position ' : '') + (isSelectPostion == item.position_order ? 'active' : '')} onClick={() => this.SendRosterPosition(item)}>
                                                            <a>
                                                                <h4>{item.position_name}

                                                                    {this.filterLineypArrByPosition(item).length > 0 && <span className="roster-selected-count">
                                                                        ({this.filterLineypArrByPosition(item).length})
                                                                    </span>}
                                                                </h4>
                                                            </a>
                                                        </li>
                                                    )
                                                })
                                            }
                                            <span style={{ width: 'calc(100% / ' + allPosition.length + ')', left: 'calc(' + (100 / allPosition.length * activeSTIDx) + '%)' }} className="active-nav-indicator"></span>
                                        </ul>
                                    </div>
                                }
                                {
                                    !(IS_TOUR_GAME && AppSelectedSport == SportsIDs.tennis) && !is_past_lineup &&
                                    <div className={"player-pick-info" + (this.state.isPlayingAnnounced == 1 ? ' d-flex justify-content-center' : '')}>
                                        {
                                            _Map(allPosition, (item, idx) => {
                                                return (
                                                    this.state.isSelectPostion == item.position_order
                                                        ? <div key={idx}>
                                                            {this.showActivePlayerPick(item)}
                                                        </div>
                                                        : ''
                                                )
                                            })
                                        }
                                        {/* {
                                            this.state.isPlayingAnnounced == 1 && !this.state.isSecIn && <div className="switch-container">
                                                <label>
                                                    <span className={"playing-text" + (this.state.isPlayingSelected ? ' all-p' : '')}>{!this.state.isPlayingSelected ? AppLabels.PLAYING : AppLabels.ALL.toLowerCase()}</span>
                                                    <input
                                                        checked={this.state.isPlayingSelected}
                                                        onChange={this.handlePlayingChange}
                                                        className="switch" type="checkbox" />
                                                    <div>
                                                        <div></div>
                                                    </div>
                                                </label>
                                            </div>
                                        } */}
                                    </div>
                                }
                                {false &&
                                    <div className='sponsor-mob-tp'>
                                        {Utilities.getMasterData().allow_sponsors == 1 &&
                                            <SponsorBanner id={WSManager.getPickedGameTypeID()} from='roster-top' LobyyData={LobyyData} />
                                        }
                                    </div>}
                                {!is_past_lineup &&
                                    <div className={"table-roster-header  " + `${this.state.activeClass}`}>
                                        <table className="table primary-table">
                                            <tbody>
                                                <tr>
                                                    <td className="text-left player-td-h-left">%{' '}{AppLabels.SELECTED_BY}</td>
                                                    {this.state.selectSortID && AppSelectedSport == SportsIDs.cricket ?
                                                        <td className="text-center score-td text-capitalize" > <div onClick={() => {
                                                            if (this.state.sort_field != 'salary') {
                                                                this.setState({ sort_field: this.state.selectSortID.keyValue, sort_order: (this.state.sort_order == 'DESC' ? 'ASC' : 'DESC') });
                                                                this.setState({ rosterList: this.state.rosterList.sort((a, b) => (this.state.sort_order == 'DESC' ? a[this.state.selectSortID.keyValue] - b[this.state.selectSortID.keyValue] : b[this.state.selectSortID.keyValue] - a[this.state.selectSortID.keyValue])) })
                                                            } else {
                                                                this.setState({ sort_field: this.state.selectSortID.keyValue, sort_order: 'DESC' });
                                                                this.setState({ rosterList: this.state.rosterList.sort((a, b) => (b[this.state.selectSortID.keyValue] - a[this.state.selectSortID.keyValue])) })
                                                            }
                                                        }}><div className='edit-icon-container' onClick={(e) => { e.preventDefault(); e.stopPropagation(); this.setState({ isShowPlayerFilterModal: true }) }}><i className='icon-edit-line' /></div>{this.state.selectSortID.short || this.state.selectSortID.name}  {this.state.sort_field == this.state.selectSortID.keyValue && <i className={this.state.sort_order == 'DESC' ? "icon-down-arrow" : 'icon-down-arrow up'}></i>}</div>
                                                        </td>
                                                        :
                                                        <td className="text-center score-td text-capitalize" > <div onClick={() => {
                                                            if (this.state.sort_field != 'salary') {
                                                                this.setState({ sort_field: 'fantasy_score', sort_order: (this.state.sort_order == 'DESC' ? 'ASC' : 'DESC') });
                                                                this.setState({ rosterList: this.state.rosterList.sort((a, b) => (this.state.sort_order == 'DESC' ? a.fantasy_score - b.fantasy_score : b.fantasy_score - a.fantasy_score)) })
                                                            } else {
                                                                this.setState({ sort_field: 'fantasy_score', sort_order: 'DESC' });
                                                                this.setState({ rosterList: this.state.rosterList.sort((a, b) => (b.fantasy_score - a.fantasy_score)) })
                                                            }
                                                        }}>{AppLabels.POINTS}  {this.state.sort_field == 'fantasy_score' && <i className={this.state.sort_order == 'DESC' ? "icon-down-arrow" : 'icon-down-arrow up'}></i>}</div>
                                                        </td>
                                                    }
                                                    <td className="text-center salary-td" ><div onClick={() => {
                                                        if (this.state.sort_field != 'salary') {
                                                            this.setState({ sort_field: 'salary', sort_order: 'DESC' });
                                                            this.setState({ rosterList: this.state.rosterList.sort((a, b) => (b.salary - a.salary)) })
                                                        } else {
                                                            this.setState({ sort_field: 'salary', sort_order: (this.state.sort_order == 'DESC' ? 'ASC' : 'DESC') });
                                                            this.setState({ rosterList: this.state.rosterList.sort((a, b) => (this.state.sort_order == 'DESC' ? a.salary - b.salary : b.salary - a.salary)) })
                                                        }
                                                    }}>{int_version == "1" ? AppLabels.SALARIES : AppLabels.CREDITS}  {this.state.sort_field == 'salary' && <i className={this.state.sort_order == 'DESC' ? "icon-down-arrow" : 'icon-down-arrow up'}></i>}</div>
                                                    </td>
                                                    <td className="wid-50"></td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>}
                            </div>
                        </div>
                        {((match_list[0].playing_announce != '1') || showDFSMulti) && <>{!is_past_lineup ?
                            <div className={"table-rosters " + (this.state.current_sports_id == SportsIDs.baseball ? ' sports-baseball ' : ' ') + (showDFSMulti ? ' multigame-table-roster ' : '') + ((IS_TOUR_GAME && AppSelectedSport == SportsIDs.tennis) ? ' sports-tennis ' : '') + ((IS_TOUR_GAME && AppSelectedSport == SportsIDs.MOTORSPORTS) ? ' motor-sports ' : '') + (is_past_lineup ? " is_past_lineup" : "")} id="tableLineupPlayer" >
                                <InfiniteScroll
                                    dataLength={rosterList.length}
                                    loader={
                                        isTableLoaderShow == true &&
                                        <h4 className='table-loader'>{AppLabels.LOADING_MSG}</h4>
                                    }>
                                    <>
                                        <table className="table primary-table" >
                                            <tbody>
                                                {
                                                    _Map(rosterList, (item, idx) => {
                                                        return (
                                                            <tr key={idx} className={(((item.salary > (this._availableBudget(lineupArr)) && !this.checkPlayerExistInLineup(item)) || (!this.checkPlayerExistInLineup(item) && this.isPostionSelected(item))) ? 'disabled' : '') + (this.checkPlayerExistInLineup(item) || ((this.state.SelectedPlayerPosition == 'ALL' && AppSelectedSport != SportsIDs.tennis) && item.player_uid) ? ' selected-tr' : ((this.checkPlayerTeamValid(item)) ? '' : ' disabled')) + ' roster-player-item'} onClick={() => this.addPlayerToLineup(item)} data-position={item.position.toLowerCase()} 
                                                            data-team={((this.state.LobyyData && this.state.LobyyData.home == item.team_abbr) ? 'home' : 'away')}
                                                            >
                                                                <td className="player-td player-td-left plaery-nds">
                                                                    <div className="roster-player-detail" >
                                                                        <div className='roster-player-image-wrapper'>
                                                                            <div className="roster-player-image">
                                                                                <LazyImage src={Utilities.playerJersyURL(item.jersey)} alt="" />
                                                                            </div>
                                                                            <i className='icon-info' onClick={(e) => this.PlayerCardShow(e, item)} />
                                                                            <div className={`${homeAbr == item.team_abbr ? 'home-team' : ''} view-pos`}>
                                                                                <span>
                                                                                    {AppSelectedSport == SportsIDs.MOTORSPORTS
                                                                                        ? item.position
                                                                                        : item.team_abbr.slice(0, 3)}
                                                                                </span>
                                                                            </div>
                                                                        </div>
                                                                        <div className="roster-player-content">
                                                                            <h4><a>{item.display_name}<span className='ml-2'>
                                                                                {(item.position == "BOW" || item.position == "AR")
                                                                                    && <>
                                                                                        {item.bowling_type == 'pace' ? <span className='icon-spinner-ball'></span> : item.bowling_type == 'spin' ? <span className='icon-pacer-ball'></span> : ''}
                                                                                    </>
                                                                                }

                                                                            </span></a></h4>
                                                                            <div className='d-flex-c lft'>
                                                                                {/* <span className="roster-player-team">{`${AppLabels.SELL_BY} ${item.player_total}%`} </span> */}
                                                                                <span className="roster-player-team">{`${item.player_total}%`} </span>
                                                                                {
                                                                                   !showDFSMulti && item.sports_id != SportsIDs.kabaddi && item.playing_announce == 1 && item.is_playing == 1 &&
                                                                                    <small className="text-success m-r-xs"> <span className="playing_indicator"></span> {AppLabels.PLAYING}</small>
                                                                                }
                                                                                {!showDFSMulti && item.is_sub == 1 &&
                                                                                    <small className="text-orange-substitute m-r-xs"> <span className="alert_playing_indicator"></span> {AppLabels.SUBSTITUTE}</small>
                                                                                }
                                                                                {!showDFSMulti && item.lmp && item.lmp == 2 &&
                                                                                    <small className="text-orange-substitute m-r-xs"> <span className="alert_playing_indicator"></span> {`${AppLabels.PLAYED_LAST_MATCH} (${AppLabels.SUB})`}</small>
                                                                                }
                                                                                {
                                                                                   !showDFSMulti && item.sports_id == SportsIDs.kabaddi && item.playing_announce == 1 && item.is_playing == 1 &&
                                                                                    <small className="text-success m-r-xs"> <span className="playing_indicator"></span> {AppLabels.ANNOUNCED}</small>
                                                                                }
                                                                                {
                                                                                    item.lmp && item.lmp == 1 && item.playing_announce == 0 &&
                                                                                    <small className="played-last-match-text new-addition"> <span className="playing_indicator"></span> {AppLabels.PLAYED_LAST_MATCH}</small>
                                                                                }
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </td>
                                                                <td className={`text-center score-td ${(this.checkPlayerExistInLineup(item) || ((this.state.SelectedPlayerPosition == 'ALL' && AppSelectedSport != SportsIDs.tennis) && item.player_uid)) ? 'selected-td ' : ' '}`}>
                                                                    <div className="roster-player-salary"><span>{item[selectSortID.keyValue] ? item[selectSortID.keyValue] + selectSortID.symbol : '0' + selectSortID.symbol}</span></div>
                                                                </td>
                                                                <td className={`text-center salary-td ${(this.checkPlayerExistInLineup(item) || ((this.state.SelectedPlayerPosition == 'ALL' && AppSelectedSport != SportsIDs.tennis) && item.player_uid)) ? 'selected-td ' : ' '}`}>
                                                                    <div className="roster-player-salary">{formatEntryFee(item.salary)}</div>
                                                                </td>
                                                                <td className={`text-right-ltr btn-roster-td wid-50 ${(this.checkPlayerExistInLineup(item) || ((this.state.SelectedPlayerPosition == 'ALL' && AppSelectedSport != SportsIDs.tennis) && item.player_uid)) ? 'selected-td ' : ' '}`}>
                                                                    <a className={"btn-roster-action-new " + (this.checkPlayerExistInLineup(item) || ((this.state.SelectedPlayerPosition == 'ALL' && AppSelectedSport != SportsIDs.tennis) && item.player_uid) ? 'added' : '')} >
                                                                        <span className='icon-place-posi'><i className={this.checkPlayerExistInLineup(item) || ((this.state.SelectedPlayerPosition == 'ALL' && AppSelectedSport != SportsIDs.tennis) && item.player_uid) ? "icon-decrease-ic" : "icon-plus-circled"}></i></span>
                                                                    </a>
                                                                </td>
                                                            </tr>
                                                        )
                                                    })
                                                }
                                            </tbody>
                                        </table>
                                        {AppSelectedSport == SportsIDs.cricket && <div className='spiner-pacer-outer'>
                                            <div className='spin-pace'>
                                                <div className='spinner'>
                                                    <span className='icon-pacer-ball mr-2'></span>
                                                    <span className='spin-text'><Trans>Spinner</Trans></span>
                                                </div>
                                                <div className='pacer'>
                                                    <span className='icon-spinner-ball mr-2'></span>
                                                    <span className='spin-text'><Trans>Pacer</Trans></span>
                                                </div>
                                            </div>

                                            <OverlayTrigger trigger='click' placement="left" rootClose overlay={
                                                <Tooltip id="tooltip" className="">
                                                    <strong><Trans>Indicative information as per official sources</Trans></strong>
                                                </Tooltip>
                                            }>
                                                <i className='icon-info'></i>
                                            </OverlayTrigger>
                                        </div>}

                                    </>
                                </InfiniteScroll>
                            </div> :
                            <div className={`center-bulk-contains ${showDFSMulti ? 'multi-game' + (soff > 100 ? '' : '') : (soff > 100 ? '' : '')}`}>
                                {
                                    ((this.state.isPlayingAnnounced == 1 ? true : lastPlayed)) &&
                                    <div className="announced-player">
                                        <div className="horizontal-line bg-active" />
                                        <div className="annnounce-box bg-active">
                                            <span>{(this.state.isPlayingAnnounced == 1 || this.state.isSecIn) ? AppLabels.ANNOUNCED : AppLabels.PLAYED_LAST_MATCH}</span>
                                        </div>
                                    </div>
                                }
                                <div className={"player-container"}>
                                    {
                                        unique_team_ids.map((team_id, idx_team_id) => {
                                            const is_left_element = idx_team_id == 0;
                                            return (
                                                <div className="team-container-bulk">
                                                    {
                                                        arrOfLmp.filter((e) => e.team_id == team_id).map((itmPlayer, idx) => {
                                                            const is_disable_player = this.returnTeamCount(true) == 11 || !this.isAllowToAddPlayer(itmPlayer);
                                                            const is_add_player = (this.checkPlayerExistInLineup(itmPlayer) || ((this.state.SelectedPlayerPosition == 'ALL' && AppSelectedSport != SportsIDs.tennis) && itmPlayer.player_uid));
                                                            return this.renderPlayerItem(itmPlayer, is_left_element, is_disable_player, is_add_player)
                                                        })
                                                    }
                                                </div>
                                            )
                                        })
                                    }
                                </div>
                                {
                                    // (lastPlayed) &&
                                    <>
                                        <div className="announced-player not-selected">
                                            <div className={`horizontal-line ${this.state.isPlayingAnnounced == 0 ? " horizontal-line-ann" : ""}`} />
                                            <div className="annnounce-box">
                                                {this.state.isPlayingAnnounced == 0 ? AppLabels.NOT_SELECTED_LAST_MATCH : AppLabels.UNANNOUNCED}
                                            </div>
                                        </div>
                                    </>
                                }
                                { 
                                    <div className={"player-container pd-btm"}>
                                        {
                                            unique_team_ids.map((team_id, idx_team_id) => {
                                                const is_left_element = idx_team_id == 0;
                                                return (
                                                    <div className="team-container-bulk">
                                                        {
                                                            arrOfDmp.filter((e) => e.team_id == team_id).map((itmPlayer, idx) => {
                                                                const is_disable_player = this.returnTeamCount(true) == 11 || !this.isAllowToAddPlayer(itmPlayer);;
                                                                const is_add_player = (this.checkPlayerExistInLineup(itmPlayer) || ((this.state.SelectedPlayerPosition == 'ALL' && AppSelectedSport != SportsIDs.tennis) && itmPlayer.player_uid));
                                                                return this.renderPlayerItem(itmPlayer, is_left_element, is_disable_player, is_add_player)
                                                            })
                                                        }
                                                    </div>
                                                )
                                            })
                                        }
                                    </div>}
                            </div>}
                        </>}
                        {/*-------------------------------------------- lineup table ----------------------------------------------*/}
                        {(match_list[0].playing_announce == '1') && !showDFSMulti && <>{!is_past_lineup ?
                            <div className={"table-rosters " + (this.state.current_sports_id == SportsIDs.baseball ? ' sports-baseball ' : ' ') + (showDFSMulti ? ' multigame-table-roster ' : '') + ((IS_TOUR_GAME && AppSelectedSport == SportsIDs.tennis) ? ' sports-tennis ' : '') + ((IS_TOUR_GAME && AppSelectedSport == SportsIDs.MOTORSPORTS) ? ' motor-sports ' : '') + (is_past_lineup ? " is_past_lineup" : "")} id="tableLineupPlayer" >
                                <InfiniteScroll
                                    dataLength={rosterList.length}
                                    loader={
                                        isTableLoaderShow == true &&
                                        <h4 className='table-loader'>{AppLabels.LOADING_MSG}</h4>
                                    }>
                                    <>
                                        <table className="table primary-table lineup-table" >
                                            <tbody>
                                                {this.renderlineuptableSection(AppLabels.ANNOUNCED, 'green',announcedList,showDFSMulti)}
                                                {this.renderlineuptableSection(AppLabels.SUBSTITUTE, 'purple',substituteList, showDFSMulti)}
                                                {this.renderlineuptableSection(AppLabels.UNANNOUNCED, 'orange', unannouncedList, showDFSMulti)}
                                            </tbody>
                                        </table>
                                        {AppSelectedSport == SportsIDs.cricket && <div className='spiner-pacer-outer'>
                                            <div className='spin-pace'>
                                                <div className='spinner'>
                                                    <span className='icon-pacer-ball mr-2'></span>
                                                    <span className='spin-text'><Trans>Spinner</Trans></span>
                                                </div>
                                                <div className='pacer'>
                                                    <span className='icon-spinner-ball mr-2'></span>
                                                    <span className='spin-text'><Trans>Pacer</Trans></span>
                                                </div>
                                            </div>
                                            <OverlayTrigger trigger='click' placement="left" rootClose overlay={
                                                <Tooltip id="tooltip" className="">
                                                    <strong><Trans>Indicative information as per official sources</Trans></strong>
                                                </Tooltip>
                                            }>
                                                <i className='icon-info'></i>
                                            </OverlayTrigger>
                                        </div>}
                                    </>
                                </InfiniteScroll>
                            </div> :
                            <div className={`center-bulk-contains ${showDFSMulti ? 'multi-game' + (soff > 100 ? '' : '') : (soff > 100 ? '' : '')}`}>
                                {
                                    ((this.state.isPlayingAnnounced == 1 ? true : lastPlayed)) && arrOfLmp.length>0 &&
                                    <div className="announced-player">
                                        <div className="horizontal-line bg-active" />
                                        <div className="annnounce-box bg-active">
                                            <span>{(this.state.isPlayingAnnounced == 1 || this.state.isSecIn) ? AppLabels.ANNOUNCED : AppLabels.PLAYED_LAST_MATCH}</span>
                                        </div>
                                    </div>
                                }
                                <div className={"player-container"}>
                                    {
                                        unique_team_ids.map((team_id, idx_team_id) => {
                                            const is_left_element = idx_team_id == 0;
                                            return (
                                                <div className="team-container-bulk">
                                                    {
                                                        arrOfLmp.filter((e) => e.team_id == team_id).map((itmPlayer, idx) => {
                                                            const is_disable_player = this.returnTeamCount(true) == 11 || !this.isAllowToAddPlayer(itmPlayer);
                                                            const is_add_player = (this.checkPlayerExistInLineup(itmPlayer) || ((this.state.SelectedPlayerPosition == 'ALL' && AppSelectedSport != SportsIDs.tennis) && itmPlayer.player_uid));
                                                            return this.renderPlayerItem(itmPlayer, is_left_element, is_disable_player, is_add_player)
                                                        })
                                                    }
                                                </div>
                                            )
                                        })
                                    }
                                </div>
                                {
                                    // lastPlayed  && 
                                    arrOfDmp.length>0 &&
                                    <>
                                        <div className="announced-player not-selected">
                                            <div className="horizontal-line" />
                                            <div className="annnounce-box">
                                                {this.state.isPlayingAnnounced == 0 ? AppLabels.NOT_SELECTED_LAST_MATCH : AppLabels.UNANNOUNCED}
                                            </div>
                                        </div>
                                    </>
                                }
                                {
                                    <div className={"player-container"}>
                                        {
                                            unique_team_ids.map((team_id, idx_team_id) => {
                                                const is_left_element = idx_team_id == 0;
                                                return (
                                                    <div className="team-container-bulk">
                                                        {
                                                            arrOfDmp.filter((e) => e.team_id == team_id).map((itmPlayer, idx) => {
                                                                const is_disable_player = this.returnTeamCount(true) == 11 || !this.isAllowToAddPlayer(itmPlayer);;
                                                                const is_add_player = (this.checkPlayerExistInLineup(itmPlayer) || ((this.state.SelectedPlayerPosition == 'ALL' && AppSelectedSport != SportsIDs.tennis) && itmPlayer.player_uid));
                                                                return this.renderPlayerItem(itmPlayer, is_left_element, is_disable_player, is_add_player)
                                                            })
                                                        }
                                                    </div>
                                                )
                                            })
                                        }
                                    </div>}
                                    {/* -----------substitute */}
                                    {
                                    // lastPlayed &&
                                    <>
                                        {arrOfSub.length>0 && <div className="announced-player substitute">
                                            <div className="horizontal-line" />
                                            <div className="annnounce-box substitute">
                                                {this.state.isPlayingAnnounced == 0 ? AppLabels.NOT_SELECTED_LAST_MATCH : AppLabels.SUBSTITUTE}
                                            </div>
                                        </div>}
                                    </>
                                }
                                {
                                    <div className={"player-container pd-btm"}>
                                        {
                                            unique_team_ids.map((team_id, idx_team_id) => {
                                                const is_left_element = idx_team_id == 0;
                                                return (
                                                    <div className="team-container-bulk">
                                                        {
                                                            arrOfSub.filter((e) => e.team_id == team_id).map((itmPlayer, idx) => {
                                                                const is_disable_player = this.returnTeamCount(true) == 11 || !this.isAllowToAddPlayer(itmPlayer);;
                                                                const is_add_player = (this.checkPlayerExistInLineup(itmPlayer) || ((this.state.SelectedPlayerPosition == 'ALL' && AppSelectedSport != SportsIDs.tennis) && itmPlayer.player_uid));
                                                                return this.renderPlayerItem(itmPlayer, is_left_element, is_disable_player, is_add_player)
                                                            })
                                                        }
                                                    </div>
                                                )
                                            })
                                        }
                                    </div>}
                                {/* ----substitute end ------ */}
                            </div>}
                        </>}
                        {/* lineup table end */}
                    </div>
                    <div className={"roster-footer " + this.state.showBtmBtn}>
                        <div className="btn-wrap">
                            {<div className={`btn-container ${(SportsIDs.cricket == Constants.AppSelectedSport && !showDFSMulti) ? '' : 'single-btn'}`}>
                                {<div className='btn-with-icon' onClick={() => this.GoToFieldView()}>
                                    <i className='icon-team-preview' />
                                    <span>{AppLabels.PREVIEW}</span>
                                </div>}
                                {SportsIDs.cricket == Constants.AppSelectedSport && !showDFSMulti && <span className='backslash-view' />}
                                {!showDFSMulti && SportsIDs.cricket == Constants.AppSelectedSport &&
                                    <div className='btn-with-icon' onClick={() => {
                                        this.setState({ is_past_lineup: !this.state.is_past_lineup })
                                    }}>
                                        <i className='icon-generate-teams' />
                                        {/* <span>{this.state.is_past_lineup ? AppLabels.DEFAULT_VIEW : AppLabels.LINEUP}</span> */}
                                        <span className='lnup-txt'>{match_list && match_list[0].playing_announce != '1' ? AppLabels.PAST_LINEUP : AppLabels.LINEUP}</span>
                                    </div>}
                            </div>}
                            <button disabled={!(lineupArr.length == maxPlayers)} onClick={() => this.NextSubmit()} className="btn btn-primary btn-block btm-fix-btn btm-btn-rounded create-team-btn">{AppLabels.NEXT}</button>
                        </div>
                    </div>
                    {
                        showPlayerCard &&
                        <>
                            {
                                <Suspense fallback={<div />} >
                                    <NewPlayerCard isClone={this.state.isClone} isFromRoster={true} IsPlayerCardShow={showPlayerCard} playerDetails={playerDetails} IsPlayerCardHide={this.PlayerCardHide} SelectedPositionName={this.state.SelectedPositionName} addPlayerToLineup={this.addPlayerToLineup} lineupArr={lineupArr} isResponsive={isResponsiveModule()} LobyyData={this.state.LobyyData} isShowSelection={true} editTeam={this.props.location && this.props.location.state ? this.props.location.state.teamitem : ''} />
                                </Suspense>
                            }
                        </>
                    }
                    <div className={`main-roster-field ${isResponsiveModule(1)}`}>
                        <FieldViewRight
                            SelectedLineup={this.state.lineupArr.length ? this.state.lineupArr : []}
                            MasterData={this.state.masterData}
                            LobyyData={this.state.LobyyData}
                            FixturedContest={this.state.FixturedContest}
                            isFrom={this.state.isFrom ? this.state.isFrom : 'roster'}
                            rootDataItem={this.state.rootDataItem}
                            team={this.state.team}
                            team_name={this.state.teamName}
                            resetIndex={1}
                            TeamMyContestData={this.state.TeamMyContestData ? this.state.TeamMyContestData : this.props.location.state.team}
                            isFromMyTeams={this.state.isFromMyTeams}
                            ifFromSwitchTeamModal={this.state.ifFromSwitchTeamModal}
                            current_sports_id={this.state.current_sports_id}
                            isSecIn={this.state.isSecIn}
                            benchPlayer={this.state.benchArr}
                            isPlayingAnnounced={this.state.isPlayingAnnounced}
                            team_count={this.state.team_count}
                            sideViewHide={this.hideFieldView}
                            updateTeamDetails={updateTeamDetails}
                            gotoBackScreen={this.gotoBackScreen}
                            showTeamCountData={true}
                            addPlayerToLineup={this.addPlayerToLineup}
                            isFieldViewRight={window.innerWidth > 650}
                            isFromRoster={true}
                            TotalSalary={this.state.TotalSalary}
                            editTeam={this.props.location && this.props.location.state ? this.props.location.state.teamitem : ''}
                            history={this.props.history}
                            showFieldviewModal={this.state.showFieldviewModal}
                            isClone={this.state.isClone}
                            showDFSMulti={showDFSMulti}
                        />
                        {!showDFSMulti && SportsIDs.cricket == Constants.AppSelectedSport ?
                            <div className={"btn-wrap-filed-view " + isResponsiveModule(1)}>
                                <div className='btn-container-fld'>
                                    <div className='btn-with-icon-fld' onClick={() => {
                                        this.setState({ is_past_lineup: !this.state.is_past_lineup })
                                    }}>
                                        <i className={this.state.is_past_lineup ? 'icon-left-arrow' : 'icon-generate-teams'} />
                                        {/* <span>{this.state.is_past_lineup ? AppLabels.DEFAULT_VIEW : AppLabels.LINEUP}</span> */}
                                        <span className='lnup-txt'>{match_list && match_list[0].playing_announce != '1' ? AppLabels.PAST_LINEUP : AppLabels.LINEUP}</span>
                                    </div>
                                    <div className={`btn-with-icon-fld  ${!(lineupArr.length == maxPlayers) ? 'disabled' : 'next'}`} onClick={() => { if ((lineupArr.length == maxPlayers)) this.NextSubmit() }}>
                                        <span>{AppLabels.NEXT}</span>
                                    </div>
                                </div>
                            </div> :
                            <button disabled={!(lineupArr.length == maxPlayers)} onClick={() => this.NextSubmit()} className={`btn btn-primary btn-block main-roster-btn ${isResponsiveModule(1)}`}>{AppLabels.NEXT}</button>}
                    </div>
                </div>
                {!innerWidthFx && <SponsorBanner id={WSManager.getPickedGameTypeID()} from='roster-btm' LobyyData={LobyyData} />}
                {this.state.showRosterFilter &&
                    <FilterByTeam teamName={this.state.teamList} selectedTeamOption={this.state.selectedTeamOption} onSelected={this.handleChange} isFromDesktop={this.state.isFromDesktop} show={this.state.showRosterFilter} isResponsive={isResponsiveModule()} onHide={() => this.setState({ showRosterFilter: false })} />
                }
                {
                    SELECTED_GAMET == GameType.DFS && this.state.showCM && this.state.RosterCoachMarkStatus == 0 &&
                    <RosterCoachMarkModal {...this.props} cmData={{
                        mHide: this.hidePropCM,
                        mShow: this.showCM
                    }} />
                }
                {
                    SELECTED_GAMET == GameType.MultiGame && this.state.showMG && this.state.MGRosterCoachMarkStatus == 0 &&
                    <MGRosterCoachMarkModal {...this.props} cmData={{
                        mHide: this.hideMG,
                        mShow: this.showMG
                    }} />
                }
                {
                    showRulesModal &&
                    <RulesScoringModal MShow={showRulesModal} MHide={this.hideRulesModal} isResponsive={isResponsiveModule()} />
                }
                {this.state.openNotslineup && (notSelData.length > 0 || substitutesData.length > 0) && this.state.isPlayingAnnounced == 1 && this.state.LobyyData.season_game_count == 1 &&
                    <NotSelLineup checkPlayerExistInLineup={this.checkPlayerExistInLineup} addPlayerToLineup={this.addPlayerToLineupFromNSL} homeAbr={homeAbr} is_open={this.state.openNotslineup} closeNotSelLineup={this.closeNotSelLineup} playersNotLastMatch={notSelData} substitutesData={substitutesData} lineupArr={this.state.lineupArr} removeSelectedPlayer={this.removeSelectedPlayer} />
                }
                {
                    this.state.isModalOpen &&
                    <ResetTeamModal
                        MShow={this.state.isModalOpen} MHide={this.closeResetModal} isResponsive={isResponsiveModule()}
                        onYesCallback={() => {

                            this.setState({ lineupArr: [] }, () => {
                                ls.set('Lineup_data', [])
                                this.closeResetModal();
                            })
                        }}
                    />
                }
                {this.state.isShowPlayerFilterModal && <PlayerFilterModal masterData={this.state.masterData} selectSortID={this.state.selectSortID} isShowPlayerFilterModal={this.state.isShowPlayerFilterModal} closeModals={() => { this.setState({ isShowPlayerFilterModal: false }) }} aplyFilter={(item) => { this.aplyFilterPlayer(item) }} />}
            </div>
        )
    }
}

