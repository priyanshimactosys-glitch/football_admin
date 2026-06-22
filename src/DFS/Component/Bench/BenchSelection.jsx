import React, { Component, lazy } from "react";
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import { AL } from "helper/AppLabels";
import _ from 'lodash';
import { saveBenchPlayer, getLineupMasterData, getRosterList, switchTeamContest, getSelectionData } from "WSHelper/WSCallings";
import WSManager from "WSHelper/WSManager";
import CustomHeader from 'components/CustomHeader';
import { DARK_THEME_ENABLE, AppSelectedSport, SELECTED_GAMET } from "helper/Constants";
import Images from "components/images";
import * as WSC from "WSHelper/WSConstants";
import { _Map, Utilities, checkBanState, _filter, _isUndefined, _isEmpty, isResponsiveModule } from "Utilities/Utilities";
import ls from 'local-storage';
import FieldViewRight from "DFS/FieldViewRight";
import { Timer } from "Local/Components";
import { AppLabels } from "helper/AppLabels";
import { Trans } from "react-i18next";
import LazyImage from "LazyImage";
import eventEmitter from "helper/eventEmitter";
import { getTeamDetails } from "DFS/Actions";
import ResetTeamModal from "DFS/Roster/ResetTeamModal";
const BenchIntroModal = lazy(() => import('./BenchIntroModal'));
const BenchPlayerList = lazy(() => import('./BenchPlayerList'));
const BoosterGameOnModal = lazy(() => import('../Booster/BoosterGameOnModal'));
class BenchSelection extends Component {
    constructor(props) {
        super(props)
        this.state = {
            showBtmBtn: '',
            showCheckbox: false,
            showBenchModal: false,
            showPPList: false,
            selLineupArr: [],
            position: [],
            allRosterList: [],
            isSelectPostion: 1,
            SelectedPlayerPosition: 'WK',
            SelectedPositionName: '',
            MasterData: [],
            allRosterList: [],
            position: [],
            SBPList: [],
            rosterList: [],
            LobyyData: [],
            sort_field: 'salary',
            sort_order: 'DESC',
            SPFP: '1',
            BPArry: [{}, {}, {}, {}],
            BPLength: 4,
            collection_master_id: '',
            lineupMasterdId: '',
            PSCount: 0,
            showBoosterModal: false,
            booster_id: '0',
            isBoosterEnable: false,
            TotalTeam: [],
            userTeamListSend: [],
            showThankYouModal: false,
            isEditView: false,
            isClone: false,
            isPlayingAnnounced: 0,
            isBenchUC: false,
            teamName: '',
            isShare: false,
            isFromDesktop: 0,
            updateTeamDetails: false,
            backReset: this.props && this.props.location.state ? this.props.location.state.backReset : false,
            isModalOpen: false,
        }
    }
    returnPercentage = (total, value, isDt) => {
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
        getSelectionData({ 'collection_master_id': this.state.collection_master_id }).then((responseJson) => {
            if (responseJson && responseJson.response_code == WSC.successCode) {
                const { allRosterList } = this.state;
                if (allRosterList.length > 0) {
                    let newArray = [];
                    allRosterList.map((item) => {
                        let findData = responseJson.data ? responseJson.data.sel_pl.find((e) => e.id == item.player_team_id) : undefined;
                        if (findData) {
                            newArray.push({ avg_point: this.returnAvgPoints(item.total_match, item.fantasy_score), dt_percent: this.returnPercentage(item.total_match, item.dt_count, true), player_total: this.returnPercentage(responseJson.data.teams, findData.total), c_total: this.returnPercentage(responseJson.data.teams, findData.c_total), vc_total: this.returnPercentage(responseJson.data.teams, findData.vc_total), ...item })
                        } else {
                            newArray.push({ avg_point: this.returnAvgPoints(item.total_match, item.fantasy_score), dt_percent: this.returnPercentage(item.total_match, item.dt_count, true), player_total: 0, c_total: 0, vc_total: 0, ...item })
                        }
                    })
                    this.setState({ selectionData: responseJson.data, rosterList: newArray, allRosterList: newArray }, () => {
                        if (this.state.benchArr.length > 0 || ls.get('bench_data')) {
                            let List = this.state.benchArr.length > 0 ? this.state.benchArr : ls.get('bench_data')
                            let count = 0;
                            for (var item of List) {
                                if (item.player_team_id) {
                                    count = count + 1
                                }
                            }
                            let SLArry = []
                            if (this.state.isFrom == "editView") {
                                for (var item of this.state.selLineupArr) {
                                    SLArry.push(item.player_team_id)
                                }
                            }
                            let tmpArry = this.state.BPArry
                            _Map(List, (item, idx) => {
                                if (this.state.isFrom == "editView" && SLArry.includes(item.player_team_id)) {
                                    return (
                                        <>
                                            {tmpArry.splice(idx, 1)}
                                            {tmpArry.splice(idx, 0, {})}
                                        </>
                                    )
                                }
                                else {
                                    return (
                                        tmpArry.splice(idx, 1, item)
                                    )
                                }
                            })
                            this.setState({
                                PSCount: count,
                                BPArry: tmpArry
                            })
                        }
                    })
                } else {
                    this.setState({ selectionData: responseJson.data })
                }
            }
        })
    }
    componentDidMount() {        
        let url = window.location.href;
        if ((this.state.lineupMasterdId == '' || this.state.collection_master_id == '') && url.includes('bench-selection/')) {
            this.getUrlParam(url)
        }
        if (!this.state.isEditView) {
            if (!ls.get('fieldopen'))
                this.showBenchModalFn()
            else
                ls.set('fieldopen', false)
        }
        // this.getDataSelectionPercentage();
        if (this.state.benchArr.length > 0 || ls.get('bench_data')) {
            let List = this.state.benchArr.length > 0 ? this.state.benchArr : ls.get('bench_data')
            let count = 0;
            for (var item of List) {
                if (item.player_team_id) {
                    count = count + 1
                }
            }
            let SLArry = []
            if (this.state.isFrom == "editView") {
                for (var item of this.state.selLineupArr) {
                    SLArry.push(item.player_team_id)
                }
            }
            let tmpArry = this.state.BPArry
            _Map(List, (item, idx) => {
                if (this.state.isFrom == "editView" && SLArry.includes(item.player_team_id)) {
                    return (
                        <>
                            {tmpArry.splice(idx, 1)}
                            {tmpArry.splice(idx, 0, {})}
                        </>
                    )
                }
                else {
                    return (
                        tmpArry.splice(idx, 1, item)
                    )
                }
            })
            this.setState({
                PSCount: count,
                BPArry: tmpArry
            })
        }
        this.setState({ updateTeamDetails: !this.state.updateTeamDetails })
    }
    getUrlParam = (url) => {
        let tab = url.split('bench-selection/')[1];
        tab = tab.split('/')[0]
        let CMID = tab.split('/')[1];
        this.setState({
            lineupMasterdId: tab,
            collection_master_id: CMID
        })
    }
    UNSAFE_componentWillMount() {
        if (this.props && this.props.location && this.props.location.state) {
            const { from, LobyyData, sports_id, teamName, collection_master_id, players, c_id, vc_id, MasterData, selLineupArr, allRosterList, lineupMasterdId, isFrom,
                isFromMyTeams, isBoosterEnable, isReverseF, isSecIn, FixturedContest, benchArr, isEditView, isClone, isPlayingAnnounced, isBenchUC,
                ifFromSwitchTeamModal, lineup_master_contest_id, isShare, isFromMyContestLobby } = this.props.location.state;
            this.setState({
                MasterData: MasterData || [],
                selLineupArr: selLineupArr || [],
                position: MasterData && MasterData.all_position ? MasterData.all_position : [],
                allRosterList: allRosterList || [],
                LobyyData: LobyyData || [],
                lineupMasterdId: lineupMasterdId || '',
                collection_master_id: collection_master_id || '',
                isFrom: isFrom || '',
                isFromMyTeams: isFromMyTeams || '',
                isBoosterEnable: isBoosterEnable || false,
                isReverseF: isReverseF || false,
                isSecIn: isSecIn || false,
                FixturedContest: FixturedContest || false,
                benchArr: benchArr || [],
                isEditView: isEditView || false,
                isClone: isClone || false,
                isPlayingAnnounced: isPlayingAnnounced || 0,
                isBenchUC: isBenchUC || false,
                ifFromSwitchTeamModal: ifFromSwitchTeamModal || false,
                lineup_master_contest_id: lineup_master_contest_id || false,
                SelectedPlayerPosition: MasterData && MasterData.all_position && MasterData.all_position.length > 0 ? MasterData.all_position[0].position : 'WK',
                teamName: teamName || '',
                TotalSalary: MasterData && MasterData.salary_cap ? MasterData.salary_cap : 0,
                isShare: isShare || false,
                isFromMyContestLobby: isFromMyContestLobby || false,
            }, () => {
                let url = window.location.href;
                if ((this.state.lineupMasterdId == '' || this.state.collection_master_id == '') && url.includes('bench-selection/')) {
                    this.getUrlParam(url)
                }
                if (this.props.location.state.MasterData == undefined || this.props.location.state.MasterData == [] || !allRosterList || allRosterList.length == 0) {
                    this.getLineupMasterData()
                    this.getAllRoster()
                }
                else {
                    this.setPlayerList(selLineupArr, allRosterList)
                }
            })
        }
    }
    getLineupMasterData = async () => {
        let param = {
            "league_id": this.state.LobyyData.league_id,
            "sports_id": AppSelectedSport,
            "collection_master_id": this.state.collection_master_id,
        }
        var api_response_data = await getLineupMasterData(param);
        if (api_response_data) {
            this.setState({
                MasterData: api_response_data,
                position: api_response_data.all_position,
                TotalSalary: api_response_data.salary_cap,
                SelectedPlayerPosition: api_response_data.all_position && api_response_data.all_position.length > 0 ? api_response_data.all_position[0].position : 'WK'
            })
        }
        this.getuserLineup(this.state.lineupMasterdId, this.state.collection_master_id)
    }
    getAllRoster = async () => {
        let param = {
            "league_id": this.state.LobyyData.league_id,
            "sports_id": AppSelectedSport,
            "collection_master_id": this.state.collection_master_id,
        }
        var api_response_data = await getRosterList(param);
        if (api_response_data) {
            let sortedArry = api_response_data.sort((a, b) => b.salary - a.salary);
            this.setState({
                allRosterList: sortedArry
            })
        }
    }
    getuserLineup = async (LMID, CMID) => {
        let param = {
            "lineup_master_id": LMID,
            "sports_id": AppSelectedSport,
            "collection_master_id": CMID
        }
        var api_response_data = await getTeamDetails(param, CMID);
        if (api_response_data) {
            this.setState({
                selLineupArr: api_response_data.data.lineup,
                TmpBPArry: api_response_data.data.bench || []
            }, () => {

                let tmpArry = this.state.BPArry
                let count = this.state.PSCount
                _Map(this.state.TmpBPArry, (item, idx) => {
                    return (
                        count = count + 1,
                        tmpArry.splice(idx, 1, item)
                    )
                })
                this.setState({
                    BPArry: tmpArry,
                    PSCount: count
                })
                if (_isUndefined(this.state.benchArr)) {
                    ls.set('bench_data', this.state.benchArr)
                }
                this.setPlayerList(this.state.selLineupArr, this.state.allRosterList)
            })
        }
    }
    setPlayerList = (selLineupArr, allRosterList) => {
        const { isPlayingAnnounced } = this.state
        let promises = _Map(selLineupArr, (item) => {
            return String(item.player_team_id)
        });
        Promise.all(promises).then(follow => {
            let _rosterList = _filter(allRosterList, obj => (!follow.includes(obj.player_team_id) && (isPlayingAnnounced == 0 || (isPlayingAnnounced == 1 && obj.is_playing == 1))))
            this.setState({
                rosterList: _rosterList,
                allRosterList: _rosterList
            })
        }).catch(err => {
        });
    }
    componentWillUnmount() {
        this.applyPositionFilter()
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
    showBenchModalFn = () => {
        this.setState({
            showBenchModal: true
        })
    }
    hideBenchModalFn = () => {
        this.setState({
            showBenchModal: false
        })
    }
    dontShowAgain = () => {
        this.setState({
            showCheckbox: !this.state.showCheckbox
        }, () => {
            if (this.state.showCheckbox) {
                ls.set('bim', 1)
            }
        })
    }
    showPList = (forPos, isDesktop = 0) => {
        this.setState({
            showPPList: true,
            SPFP: forPos,
            isFromDesktop: isDesktop
        })
    }
    hidePList = () => {
        this.setState({
            showPPList: false
        })
    }
    SendRosterPosition = (item) => {
        this.setState({ rosterOffset: 0 })
        let tempRosterList = this.state.allRosterList;
        if (this.state.sort_field == 'salary') {
            this.setState({ rosterList: tempRosterList.sort((a, b) => (this.state.sort_order == 'ASC' ? a.salary - b.salary : b.salary - a.salary)) })
        }
        else {
            this.setState({ rosterList: tempRosterList.sort((a, b) => (this.state.sort_order == 'ASC' ? a.fantasy_score - b.fantasy_score : b.fantasy_score - a.fantasy_score)) })
        }
        this.setState({
            isSelectPostion: item.position_order,
            SelectedPlayerPosition: item.position,
            SelectedPositionName: item.position_display_name
        }, () => {
            this.applyPositionFilter();
        })
    }
    applyPositionFilter() {
        let { rosterList, SelectedPlayerPosition, allRosterList } = this.state;
        let tempRosterList = allRosterList;
        tempRosterList = allRosterList.filter((player, index, array) => {
            return player.position == SelectedPlayerPosition;
        });
        this.setState({ rosterList: tempRosterList }, () => {
        })
    }
    addBenchPlayer = (player) => {
        let tmpArry = this.state.BPArry;
        let idx = this.state.SPFP
        for (let i = 0; i < tmpArry.length; i++) {
            if (!tmpArry[i].player_team_id) {
                idx = i;
                break;
            }
        }
        tmpArry.splice(idx, 1, player)
        this.setState({
            BPArry: tmpArry,
            PSCount: this.state.PSCount + 1
        }, () => {
            ls.set('bench_data', this.state.BPArry)
            this.hidePList()
        })
    }
    addedPlayerCount = () => {
        let count = 0;
        for (let i = 0; i < this.state.BPArry.length; i++) {
            if (this.state.BPArry[i].player_team_id) {
                count++;
            }
        }
        return count;
    }
    removePlayer = (player) => {
        let tmpArry = this.state.BPArry;
        var index = 0;
        for (var item of this.state.BPArry) {
            if (item.player_team_id == player.player_team_id) {
                tmpArry.splice(index, 1)
                tmpArry.splice(index, 0, {})
            }
            else {
                index++
            }
        }
        const newStateArray = [];
        tmpArry.map((item) => {
            if (item.player_team_id)
                newStateArray.push(item)
        })
        tmpArry.map((item) => {
            if (!item.player_team_id)
                newStateArray.push(item)
        })
        this.setState({
            BPArry: newStateArray,
            PSCount: this.state.PSCount - 1
        }, () => {
            if (this.state.PSCount == 0) {
                ls.remove('bench_data')
            }
            else {
                ls.set('bench_data', tmpArry)
            }
        })
    }
    sortField = (sortFor) => {
        let SField = sortFor == 'FS' ? 'fantasy_score' : 'salary';
        let SOrder = (this.state.sort_order == 'DESC' ? 'ASC' : 'DESC');
        this.setState({
            sort_field: SField,
            sort_order: SOrder,
            rosterList: sortFor == 'FS' ? (this.state.rosterList.sort((a, b) => (this.state.sort_order == 'DESC' ? a.fantasy_score - b.fantasy_score : b.fantasy_score - a.fantasy_score))) : (this.state.rosterList.sort((a, b) => (this.state.sort_order == 'DESC' ? a.salary - b.salary : b.salary - a.salary)))
        })
    }
    submitBench = () => {
        const { isEditView, isClone, isBenchUC } = this.state;
        let playerArry = [];
        for (var pl of this.state.BPArry) {
            if (pl.player_team_id) {
                playerArry.push(pl.player_team_id)
            }
        }
        let param = {
            "sports_id": AppSelectedSport,
            "lineup_master_id": this.state.lineupMasterdId,
            "players": playerArry,
        }
        if ((isEditView || isBenchUC) && !isClone) {
            param['edit_bench'] = 1
        }
        this.setState({ isLoaderShow: true })
        saveBenchPlayer(param).then((responseJson) => {
            if (responseJson.response_code == WSC.successCode) {
                Utilities.showToast(responseJson.message, 1000);
                if (this.state.isFrom == 'MyContest') {
                    this.props.history.goBack();
                }
                else {
                    this.SubmitLineup()
                }
            } else {
                Utilities.showToast(responseJson.message, 5000);
            }
        })
    }
    skipBench = (isSkip) => {
        let skip = isSkip || false;
        const { isEditView, isClone } = this.state;
        if (skip) {
            if ((isClone || isEditView && !isClone && this.isBenchEmpty()) || (!isEditView && !isClone)) {
                this.setState({
                    BPArry: [{}, {}, {}, {}],
                })
                ls.remove('bench_data')
                const BackConfirm = ls.get("BackConfirm")
                if (this.state.isFrom == 'MyContest') {
                    this.props.history.goBack();
                }
                else if (BackConfirm) {  
                    var go_index = -3;
                    this.props.history.go(go_index);
                    ls.set("BackConfirm",false)
                }else{
                    this.SubmitLineup()
                }
            } else {
                this.submitBench()
            }
        }
    }
    SubmitLineup = () => {        
        const { isBoosterEnable, lineupMasterdId } = this.state;
        if (this.state.isFrom == 'editView' && !this.state.isFromMyTeams) {
            this.props.history.push({ pathname: '/my-contests/dfs', state: { from: 'SelectCaptain' } });
        }
        else if ((this.state.isFrom == "MyTeams" || this.state.isFrom == "MyContest" || this.state.isFrom == "editView") && this.state.isFromMyTeams) {
            if (isBoosterEnable && this.state.isFrom != "editView") {
                this.BoosterModalShow()
            } else if (isBoosterEnable && this.state.isClone) {
                this.BoosterModalShow()
            }
            else {
                this.skipBoosterAndContinue()
            }
        }
        else if (this.state.ifFromSwitchTeamModal) {
            if (isBoosterEnable) {
                this.BoosterModalShow()
            } else {
                this.switchTeam(this.state.FixturedContest,
                    lineupMasterdId,
                    this.props.location.state.lineup_master_contest_id);
            }
        }
        else {
            if (checkBanState(this.state.FixturedContest, CustomHeader, 'CAP', this.state.isShare)) {
                if (isBoosterEnable) {
                    this.BoosterModalShow()
                } else {
                    this.ConfirmationModalInit()
                }
            }
        }
    }
    goToLobbyT = (FixturedContest) => {
        const { LobyyData } = this.state;
        let dateformaturl = Utilities.getUtcToLocal(FixturedContest.season_scheduled_date);
        dateformaturl = new Date(dateformaturl);
        let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
        let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
        let home = FixturedContest.home || LobyyData.home;
        let away = FixturedContest.away || LobyyData.away;
        dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();
        let contestListingPath = this.state.isSecIn ?
            '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/contest-listing/' + FixturedContest.collection_master_id + '/' + home + "-vs-" + away + "-" + dateformaturl + "?sgmty=" + btoa(SELECTED_GAMET) + '&sit=' + btoa(true)
            : '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/contest-listing/' + FixturedContest.collection_master_id + '/' + home + "-vs-" + away + "-" + dateformaturl + "?sgmty=" + btoa(SELECTED_GAMET)
        contestListingPath = contestListingPath.toLowerCase()
        this.props.history.push({ pathname: contestListingPath, state: { FixturedContest: this.state.FixtureData, LobyyData: LobyyData, isFromPM: true, isFromSwitchTeam: true } })
    }
    switchTeam(FixturedContest, lineup_master_id, lineup_master_contest_id) {
        let param = {
            "sports_id": AppSelectedSport,
            "contest_id": FixturedContest.contest_id,
            "lineup_master_id": lineup_master_id,
            "lineup_master_contest_id": lineup_master_contest_id,
        }
        let apiCall = switchTeamContest
        this.setState({ isLoaderShow: true })
        apiCall(param).then((responseJson) => {
            this.setState({ isLoaderShow: false })
            if (responseJson.response_code == WSC.successCode) {
                Utilities.showToast(responseJson.message, 5000);
                if (this.state.isFromMyContestLobby) {
                    this.goToLobbyT(this.state.FixturedContest);
                } else {
                    this.props.history.push({ pathname: '/my-contests/dfs', state: { from: 'SelectCaptain', isReverseF: this.state.isReverseF } });
                }
                WSManager.clearLineup();
            }
        })
    }
    BossterModalHide = () => {
        this.setState({
            showBoosterModal: false,
        });
    }
    BoosterModalShow = () => {
        this.setState({
            showBoosterModal: true,
        });
    }
    skipBoosterAndContinue = () => {
        this.BossterModalHide()
        if ((this.state.isFrom == "MyTeams" || this.state.isFrom == "MyContest" || this.state.isFrom == "editView") && this.state.isFromMyTeams) {
            var go_index = -3;
            if (this.state.isFrom == "editView" && !this.state.isClone && !this.state.isFromMyTeams) {
                go_index = -4;
            }
            WSManager.clearLineup();
            this.props.history.go(go_index);
        }
        else if (this.state.ifFromSwitchTeamModal) {
            this.switchTeam(this.state.FixturedContest, this.state.lineupMasterdId, this.props.location.state.lineup_master_contest_id);
        }
        else {
            if (checkBanState(this.state.FixturedContest, CustomHeader, 'CAP')) {
                this.ConfirmationModalInit()
            }
        }
    }
    GoToFieldView = () => {
        const { LobyyData, BPArry } = this.state;
        let urlParams = '';
        if (LobyyData && LobyyData.match_list && LobyyData.match_list.length == 1) {
            urlParams = Utilities.setUrlParams(LobyyData);
        }
        else {
            urlParams = Utilities.replaceAll(LobyyData.collection_name, ' ', '_')
        }
        let fieldViewPath = '/field-view/' + urlParams;
        ls.set('fieldopen', true);
        this.props.history.push({ pathname: fieldViewPath.toLowerCase(), state: { isFromBench: true, SelectedLineup: this.state.selLineupArr, MasterData: this.state.MasterData, LobyyData: this.state.LobyyData, FixturedContest: this.state.FixturedContest, isFrom: this.state.isFrom, rootDataItem: this.state.LobyyData, team: this.state.team, team_name: this.state.teamName, resetIndex: 1, benchPlayer: BPArry, isFromBS: true, TotalSalary: this.state.TotalSalary } })
    }
    openRosterCollection = () => {
        this.props.history.push({
            pathname: `/booster-collection/${this.state.LobyyData.collection_master_id ? this.state.LobyyData.collection_master_id : this.state.FixturedContest.collection_master_id}/${Utilities.getSelectedSportsForUrl().toLowerCase()}/${(this.state.lineupMasterdId)}`
            , state: { LobyyData: this.state.LobyyData, FixturedContest: this.state.FixturedContest, team_name: this.state.teamName, isFromFlow: this.state.isFrom, isFromMyTeams: this.state.isFromMyTeams, booster_id: this.state.isClone ? this.state.booster_id : this.props.location.state.teamitem && this.props.location.state.teamitem.booster_id && this.props.location.state.teamitem.booster_id ? this.props.location.state.teamitem.booster_id : this.state.booster_id, direct: false, ifFromSwitchTeamModal: this.state.ifFromSwitchTeamModal, lineup_master_contest_id: this.state.ifFromSwitchTeamModal ? this.props.location.state.lineup_master_contest_id : 0, isPlayingAnnounced: this.state.isPlayingAnnounced, isFromBench: true }
        })
    }
    isBenchEmpty = () => {
        return _filter(this.state.BPArry, o => !_isEmpty(o)).length == 0;
    }
    gotoBackScreen = () => {
        if (this.state.backReset) {
            this.setState({isModalOpen: true})
        } else {
            this.props.history.goBack()
        }
    }
      
    closeResetModal = () => {
        this.setState({ isModalOpen: false });
    };
    onYesCallback = () => {
        this.closeResetModal();
        var go_index = -3;
        this.props.history.go(go_index);
        ls.set("BackConfirm",false)
    }
    ConfirmationModalInit = () => {
        const { LobyyData, FixturedContest, isSecIn } = this.state
        this.setState({
            showBenchModal: false
        })
        eventEmitter.emit('initConfirmationModal', {
            fixture_data: LobyyData,
            contest_data: FixturedContest,
            is_from: 'SelectCaptainList',
            isSecIn: isSecIn
        });
    }
    render() {
        let {
            showBenchModal,
            position,
            MasterData,
            allRosterList,
            rosterList,
            isSelectPostion,
            sort_order,
            sort_field,
            SPFP,
            BPArry,
            LobyyData,
            showBoosterModal,
            isEditView,
            isClone,
            updateTeamDetails
        } = this.state;
        
        const HeaderOption = {
            back: true,
            fixture: true,
            title: '',
            customTitle: this.state.isEditView && !this.isBenchEmpty()? AppLabels.EDIT_BACKUPS : AppLabels.ADD_BACKUPS,
            isPrimary: DARK_THEME_ENABLE ? false : true,
            showAlertRoster: true,
            resetIndex: 3,
            from: 'bench'
        }
        return (
            <div className={`web-container bench-selction-wrap web-withback-hdr main-roster-container ${isResponsiveModule(1)}`}>
                <CustomHeader {...this.props} LobyyData={LobyyData} HeaderOption={HeaderOption} />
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
                                {
                                    LobyyData.match_list && LobyyData.match_list.length == 1 &&
                                    <LazyImage src={((LobyyData.creator && LobyyData.creator.length > 0)) ? Utilities.teamFlagURL(LobyyData.match_list[0].away_flag) : Utilities.teamFlagURL(LobyyData.away_flag ? LobyyData.away_flag : LobyyData.match_list[0].away_flag)} />
                                }
                            </div>
                            <div className="head-schedule-date line">
                                {
                                    LobyyData &&
                                    <Timer isHeader={true} date={LobyyData.season_scheduled_date} />
                                }
                            </div>
                        </>
                    }
                </div>
                <div {...{ className: `responsive-container ${isResponsiveModule(1)}` }}>
                    <div className={`main-roster-wrap  main-roster-wrap-bench ${isResponsiveModule(1)}`}>
                        {!isResponsiveModule() && <div className="header-skip-sec-parent">
                            <a href className={"header-skip-sec" + ((isClone || isEditView && !isClone && this.isBenchEmpty()) ? '' : (!isEditView && !isClone ? '' : ''))}>
                                <span onClick={() => this.skipBench(true)}>{AL.SKIP_STEP}</span>
                            </a>
                            <OverlayTrigger trigger={['click']} placement="bottom" overlay={
                                <Tooltip id="tooltip" className="bench-tooltip">
                                    <ul>
                                        <li>{AL.BENCH_RULE1}</li>
                                        <li>{AL.BENCH_RULE2}</li>
                                        <li>{AL.BENCH_RULE3}</li>
                                    </ul>
                                </Tooltip>
                            } rootClose>
                                <div className="header-action">
                                    <i className="icon-info" />
                                </div>
                            </OverlayTrigger>
                        </div>}
                        <div className={`roster-fixture-details ${isResponsiveModule(1)} ${LobyyData.match_list.length > 1 ? 'multi-game' : ''}`}>
                            {isResponsiveModule() &&
                                <div className={"header-skip-sec-parent " + isResponsiveModule(1)}>
                                    <a href className={"header-skip-sec" + ((isClone || isEditView && !isClone && this.isBenchEmpty()) ? '' : (!isEditView && !isClone ? '' : ' disabled'))}>
                                        <span onClick={() => this.skipBench(true)}>{AL.SKIP_STEP}</span>
                                    </a>
                                    <OverlayTrigger trigger={['click']} placement="bottom" overlay={
                                        <Tooltip id="tooltip" className="bench-tooltip">
                                            <ul>
                                                <li>{AL.BENCH_RULE1}</li>
                                                <li>{AL.BENCH_RULE2}</li>
                                                <li>{AL.BENCH_RULE3}</li>
                                            </ul>
                                        </Tooltip>
                                    } rootClose>
                                        <div className="header-action">
                                            <i className="icon-info" />
                                        </div>
                                    </OverlayTrigger>
                                </div>}
                        </div>
                        <div className="ben-intro-main-sec">
                            <div className="ben-intro-sec">
                                <div className="sub-heading">{AL.NOT_APPLIED_BENCH_TEXT_UPDATED}</div>
                            </div>
                            <div className="primary-overlap"></div>
                        </div>
                        <div className="bench-plr-list">
                            {
                                _Map(BPArry, (item, idx) => {
                                    return (
                                        <div className="info-card">
                                            {
                                                item.player_team_id ?
                                                    <div className="info-card-inn">
                                                        <span className="backup-vvv-sm">B{idx + 1}</span>
                                                        <a href onClick={() => this.removePlayer(item)}>
                                                            <LazyImage src={Images.MINUS_CIRCLE_IC} />
                                                        </a>
                                                        <div className='plyr-img'>
                                                            <LazyImage src={Utilities.playerJersyURL(item.jersey)} alt="" />
                                                        </div>
                                                        <div className="player-nm">{item.display_name || item.full_name}</div>
                                                        <div className="plr-desc">{item.team_abbreviation || item.team_abbr}  <span>|</span>  {item.position}</div>
                                                    </div>
                                                    :
                                                    <div className={`text-center info-card default ${isResponsiveModule(1)}`}>

                                                        <div className="info-card-inn sel-play" onClick={() => this.showPList(idx)}>
                                                            <div className='plyr-img'>
                                                                <span className="backup-vvv">B{idx + 1}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                            }
                                        </div>
                                    )
                                })
                            }
                        </div>
                        <span className="priority-text">{AppLabels.PRIORITY_ORDER}</span>
                        <BenchPlayerList
                            SPFP={SPFP}
                            MasterData={MasterData}
                            allRosterList={allRosterList}
                            rosterList={rosterList}
                            isSelectPostion={isSelectPostion}
                            position={position}
                            sort_field={sort_field}
                            sort_order={sort_order}
                            sortField={this.sortField}
                            SendRosterPosition={this.SendRosterPosition}
                            applyPositionFilter={this.applyPositionFilter}
                            addBenchPlayer={this.addBenchPlayer}
                            addedPList={BPArry}
                            isFromDesktop={this.state.isFromDesktop}
                            isResponsive={isResponsiveModule()}
                            PSCount={this.state.PSCount}
                            isEditView={this.state.isEditView}
                            isClone={this.state.isClone}
                            isBenchUC={this.state.isBenchUC}
                            showBtmBtn={this.state.showBtmBtn}
                            removePlayer={this.removePlayer}
                        />
                        <div className={"footer-act "}>
                            <a href className="btn btn-primary btn-rounded team-preview" onClick={() => this.GoToFieldView()}>
                                <i className="icon-team-preview" />{AL.PREVIEW}</a>
                            <a href className={"btn btn-primary btn-rounded" + (this.state.PSCount == 0 && (!this.state.isEditView || (this.state.isEditView && this.state.isClone)) && !this.state.isBenchUC ? '  disabled' : '')} onClick={() => this.submitBench()}>{AL.SAVE}</a>
                        </div>
                    </div>
                    <div className={`main-roster-field ${isResponsiveModule(1)}`}>
                        <FieldViewRight
                            SelectedLineup={this.state.selLineupArr && this.state.selLineupArr.length ? this.state.selLineupArr : []}
                            MasterData={MasterData}
                            LobyyData={this.state.LobyyData}
                            FixturedContest={this.state.FixturedContest}
                            isFrom={this.state.isFrom}
                            rootDataItem={this.state.LobyyData}
                            team={this.state.team}
                            team_name={this.state.teamName}
                            resetIndex={1}
                            TeamMyContestData={this.state.TeamMyContestData ? this.state.TeamMyContestData : this.props.location.state.TeamMyContestData}
                            isFromMyTeams={this.state.isFromMyTeams}
                            ifFromSwitchTeamModal={this.state.ifFromSwitchTeamModal}
                            current_sports_id={this.state.current_sports_id}
                            benchPlayer={BPArry}
                            isBenchUC={this.state.isBenchUC}
                            updateTeamDetails={updateTeamDetails}
                            gotoBackScreen={this.gotoBackScreen}
                            showTeamCountData={true}
                            isFieldViewRight={window.innerWidth > 650}
                            isFromBench={true}
                            TotalSalary={this.state.TotalSalary}
                            showFieldviewModal={this.props.showFieldviewModal}
                            showDFSMulti={this.state.LobyyData && this.state.LobyyData.season_game_count > 1 ? true : false}
                        />
                    </div>
                </div>
                {
                    showBenchModal &&
                    <BenchIntroModal
                        dontShowAgain={this.dontShowAgain}
                        MShow={showBenchModal}
                        MHide={this.hideBenchModalFn}
                        isResponsive={isResponsiveModule()}
                        notNow={() => {
                            this.skipBench(true)
                        }}
                    />
                }
                {
                    showBoosterModal &&
                    <BoosterGameOnModal team_name={this.state.teamName} gotoBooster={this.openRosterCollection} skipToMyTeam={this.skipBoosterAndContinue} IsBoosterModalShow={this.BoosterModalShow}
                        IsBoosterModalHide={this.BossterModalHide} isResponsive={isResponsiveModule()} />
                }
                {
                    this.state.isModalOpen &&
                    <ResetTeamModal
                        MShow={this.state.isModalOpen} MHide={this.closeResetModal} isResponsive={isResponsiveModule()} from={'bench'}
                        onYesCallback={() => {
                               this.onYesCallback()
                        }}
                    />
                }
            </div>
        )
    }
}
export default BenchSelection

