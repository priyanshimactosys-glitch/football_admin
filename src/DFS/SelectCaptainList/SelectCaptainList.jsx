import React, { Suspense } from 'react';
import ls from 'local-storage';
import { Row, Col, FormGroup } from 'react-bootstrap';
import { inputStyleLeft, darkInputStyleLeft } from 'helper/input-style';
import FloatingLabel from 'floating-label-react';
import Validation from 'helper/Validation';
import WSManager from "WSHelper/WSManager";
import * as WSC from "WSHelper/WSConstants";
import  { AppLabels } from "helper/AppLabels";
import { CommonLabels }  from "helper/AppLabels";
import Thankyou from 'Modals/Thankyou';
import CustomHeader from 'components/CustomHeader';
import UnableJoinContest from 'Modals/UnableJoinContest';
import { Utilities, _isUndefined, _indexOf, _Map, _isEmpty, _filter, _cloneDeep, parseURLDate, checkBanState, isResponsiveModule, formatEntryFee,convertToTimestamp} from 'Utilities/Utilities';
import { SportsIDs } from "JsonFiles";
import { AppSelectedSport, globalLineupData, preTeamsList, SELECTED_GAMET, GameType, BanStateEnabled, setValue } from 'helper/Constants';
import { getNewTeamName, processLineup,  switchTeamContest,  switchTeamContestNF, getBannedStats } from 'WSHelper/WSCallings';
import { DARK_THEME_ENABLE } from "helper/Constants";
import BoosterGameOnModal from 'DFS/Component/Booster/BoosterGameOnModal';
import Images from 'components/images';
import { Timer } from 'Local/Components';
import { Trans } from "react-i18next";
import LazyImage from 'LazyImage';
import eventEmitter from 'helper/eventEmitter';
import * as Constants from "helper/Constants";
import FieldViewRight from 'DFS/FieldViewRight';
import NewPlayerCard from 'Modals/NewPlayerCard';
import CountdownTimer from '../../views/CountDownTimer';
var masterDataResponse = null;
class SelectCaptainList extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            lineupArr: this.props.location.state.SelectedLineup,
            selectionData: this.props.location.state.selectionData,
            MasterData: this.props.location.state.MasterData,
            LobyyData: this.props.location.state.LobyyData,
            allPosition: this.props.location.state.MasterData.all_position,
            allRosterList: this.props.location.state.allRosterList,
            IsChanged: false,
            TotalTeam: [],
            userTeamListSend: [],
            FixturedContest: this.props.location.state.FixturedContest,
            isFrom: !_isUndefined(this.props.location.state.isFrom) && this.props.location.state.isFrom == 'editView' ? this.props.location.state.isFrom : !_isUndefined(this.props.location.state.isFrom) && this.props.location.state.isFrom == 'contestJoin' ? this.props.location.state.isFrom : this.props.location.state.isFrom == 'MyTeams' ? this.props.location.state.isFrom : "",
            teamData: !_isUndefined(this.props.location.state.isFrom) && this.props.location.state.isFrom == 'editView' ? this.props.location.state.team : '',
            teamName: (this.props.location.state.teamitem && this.props.location.state.teamitem.team_name != '') ? this.props.location.state.teamitem.team_name : (this.props.location.state.isClone ? '' : (!_isUndefined(this.props.location.state.isFrom) && this.props.location.state.isFrom == 'editView' || this.props.location.state.isFrom == 'MyContest' ? (this.props.location.state.team && this.props.location.state.team.team_name) : this.props.location.state.teamName)),
            lineupMasterdId: '',
            showThankYouModal: false,
            rootDataItem: !_isUndefined(this.props.location.state.isFrom) && this.props.location.state.isFrom == 'editView' ? this.props.location.state.rootDataItem : !_isUndefined(this.props.location.state.FixturedContest) ? this.props.location.state.FixturedContest : "",
            sportsSelected: AppSelectedSport,
            isFromMyTeams: this.props.location.state.isFromMyTeams ? this.props.location.state.isFromMyTeams : false,
            ifFromSwitchTeamModal: !_isUndefined(this.props.location.state.ifFromSwitchTeamModal) ? this.props.location.state.ifFromSwitchTeamModal : false,
            isLoading: false,
            clickOnce: false,
            sort_field: 'fantasy_score',
            sort_order: 'ASC',
            rosterList: [],
            isCategory: true,
            isClone: !_isUndefined(this.props.location.state.isClone) ? this.props.location.state.isClone : false,
            isTeamNameChanged: true,
            showFieldV: false,
            showUJC: false,
            isSecIn: false,
            showBoosterModal: false,
            booster_id: '0',
            isBenchEnable: Utilities.getMasterData().bench_player == '1',
            isEditView: this.props.location.state.isEditView || false,
            benchArr: this.props.location.state.benchArr || [],
            isPlayingAnnounced: this.props.location.state.isPlayingAnnounced || this.props.location.state.LobyyData.playing_announce || 0,
            isCNT: this.props.location.state.isCNT || false,
            isDFSMulti: SELECTED_GAMET == GameType.DFS && Utilities.getMasterData().dfs_multi == 1 ? true : false,
            showDFSMulti: SELECTED_GAMET == GameType.DFS && Utilities.getMasterData().dfs_multi == 1 && this.props.location.state.LobyyData && this.props.location.state.LobyyData.season_game_count > 1 ? true : false,
            isShare: this.props.location.state && this.props.location.state.isShare ? this.props.location.state.isShare : false,
            aadharData: '',
            bn_state: localStorage.getItem('banned_on'),
            geoPlayFree: localStorage.getItem('geoPlayFree'),
            isFromMyContestLobby: this.props.location.state.isFromMyContestLobby,
            updateTeamDetails: false,
            week_id: this.props.location.state.week_id || 0,
        }
        this.headerRef = React.createRef();
    }
    showUJC = (data) => {
        this.setState({
            showUJC: true,
        });
    }
    hideUJC = () => {
        this.setState({
            showUJC: false,
        }, () => {
            this.props.history.push({ pathname: '/' });
        });
    }
    getValidationState(type, value) {
        return Validation.validate(type, value)
    }
    filterLineypArrByPosition = (player) => {
        let arrPositionOfSelectedPlayer = this.state.lineupArr.filter(function (item) {
            return item.position == player.position
        })
        return arrPositionOfSelectedPlayer
    }
    ChangePlayerRole = (role, player) => {
        let lineupArr = this.state.lineupArr;
        _Map(lineupArr, (item) => {
            if (item.captain == role || item.captain == 0) {
                item.captain = 0;
            }
            return item;
        })
        let index = _indexOf(lineupArr, player);
        lineupArr[index].captain = (role === 1) ? "1" : "2";
        this.setState({ lineupArr })
        if (AppSelectedSport == SportsIDs.MOTORSPORTS || AppSelectedSport == SportsIDs.tennis ) {
            this.setState({ IsChanged: true })
        } else 
        if (AppSelectedSport == SportsIDs.badminton) {
            this.setState({ IsChanged: true })
        }
        else if ((role === 1 && this.returnPlayerRole(2, lineupArr)) || (role === 2 && this.returnPlayerRole(1, lineupArr))) {
            this.setState({ IsChanged: true })
        }
        else if ((this.state.MasterData.c_point > 0 && this.state.MasterData.vc_point <= 0) || (this.state.MasterData.vc_point > 0 && this.state.MasterData.c_point <= 0)) {
            this.setState({ IsChanged: true })
        }
        else {
            this.setState({ IsChanged: false })
        }
        WSManager.googleTrack(WSC.GA_PROFILE_ID, 'selectcaptain');
    }
    returnPlayerRole = (role, lineupArr) => {
        for (var player of lineupArr) {
            if (player.captain == role) {
                return true
            }
        }
        return false
    }
    PlayerRoleClass = (role, player) => {
        let lineupArr = this.state.lineupArr;
        let LineupFilter = _filter(lineupArr, (o) => { return (o.player_uid == player.player_uid && o.captain == role) });
        return LineupFilter.length == 1;
    };

    aadharDataCheck = (event) => {
        this.SubmitLineup(event)
    }
     getPlayersInLineup = (rosterlist, lineupArr) => {
        return rosterlist.filter(rosterPlayer =>
            lineupArr.some(lineupPlayer => lineupPlayer.player_id == rosterPlayer.player_id)
        );
    };

    SubmitLineup = async (event) => {
        const { MasterData } = this.state
        if (this.checkButtonEnable()) {
            this.setState({ clickOnce: true })
            if (this.isLoading) {
                return true;
            }
            const newLineupPlayers =  this.getPlayersInLineup(this.state.lineupArr, this.state.allRosterList);
            let tmpLineupArray = [];
            let cap_ptID = '';
            let vcap_ptID = '';
            _Map(newLineupPlayers, (item) => {
                let ptID = item.player_team_id;
                if (item.captain == 1) {
                    cap_ptID = ptID
                }
                if (item.captain == 2) {
                    vcap_ptID = ptID
                }
                tmpLineupArray.push(ptID)
            });
            let param = {
                "league_id": this.state.LobyyData.league_id ? this.state.LobyyData.league_id : this.state.FixturedContest.league_id,
                "sports_id": AppSelectedSport,
                "team_name": this.state.teamName,
                "collection_master_id": this.state.LobyyData.collection_master_id ? this.state.LobyyData.collection_master_id : this.state.FixturedContest.collection_master_id,
                "players": tmpLineupArray,
                "c_id": (MasterData.c_point == 0 && MasterData.vc_point == 0) ? '' : cap_ptID,
                "vc_id": (MasterData.c_point == 0 && MasterData.vc_point == 0) ? '' : vcap_ptID,
                "lineup_master_id": this.state.isClone ? '' : (this.props.location.state.teamitem ? this.props.location.state.teamitem.lineup_master_id ? this.props.location.state.teamitem.lineup_master_id : this.props.location.state.lineup_master_id : (this.state.teamData.lineup_master_id ? this.state.teamData.lineup_master_id : this.state.lineupMasterdId))
            }
            if (this.state.isSecIn) {
                param['is_2nd_inning'] = 1
            }
            this.setState({
                isLoading: true
            });
            let is_tour_game = this.state.LobyyData && this.state.LobyyData.is_tour_game == 1 ? true : false;
            processLineup(param).then((responseJson) => {
                this.setState({
                    isLoading: false
                });
                if (responseJson.response_code == WSC.successCode) {
                    ls.set("BackConfirm",false)
                    let keyName = 'my-teams' + Utilities.getSelectedSportsForUrl() + param.collection_master_id;
                    let isBoosterKey = this.state.LobyyData.booster != undefined && this.state.LobyyData.booster != '' ? true : this.state.LobyyData.is_booster != undefined && this.state.LobyyData.is_booster == '1' ? true : false;
                    let IsNotNF = this.props && this.props.location && this.props.location.state && this.props.location.state.FixturedContest && this.props.location.state.FixturedContest.is_network_contest != 1 ? true : this.state.LobyyData.is_network_contest != undefined && this.state.LobyyData.is_network_contest != 1 ? true : false;
                    let isBoosterEnable = Utilities.getMasterData().booster == 1 && isBoosterKey && IsNotNF && !this.state.isSecIn && SELECTED_GAMET == GameType.DFS && !this.state.showDFSMulti ? true : false;
                    preTeamsList[keyName] = [];
                    if (responseJson.data.lineup_master_id) {
                        let keyy = responseJson.data.lineup_master_id + param.collection_master_id + 'lineup';
                        globalLineupData[keyy] = _cloneDeep(this.state.lineupArr);
                        this.setState({ lineupMasterdId: responseJson.data.lineup_master_id })
                    } else {
                        let keyy = param.lineup_master_id + param.collection_master_id + 'lineup';
                        globalLineupData[keyy] = _cloneDeep(this.state.lineupArr);
                    }
                    if (
                        SELECTED_GAMET == GameType.DFS && 
                        this.state.isBenchEnable && 
                        this.state.sportsSelected != SportsIDs.rugby && 
                        this.state.sportsSelected != SportsIDs.golf && 
                        !this.state.isSecIn && 
                        !this.state.showDFSMulti &&
                        !is_tour_game &&
                        (   this.state.isPlayingAnnounced == 0 ||
                            (
                                this.state.isPlayingAnnounced == 1 && 
                                !this.state.isClone &&
                                !this.state.isCNT && 
                                this.state.isFrom == 'editView' && 
                                this.state.benchArr && 
                                this.state.benchArr.length > 0
                            )
                        )
                    ) {   
                        ls.set('Lineup_data', this.state.lineupArr)
                        let urlData = _isEmpty(this.state.LobyyData) ? this.state.rootDataItem : this.state.LobyyData;
                        let dateformaturl = Utilities.getUtcToLocal(urlData.season_scheduled_date);
                        dateformaturl = new Date(dateformaturl);
                        let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
                        let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
                        dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();
                        let pathurl = Utilities.replaceAll(urlData.collection_name, ' ', '_').toLowerCase();
                        let CMID = this.state.LobyyData.collection_master_id ? this.state.LobyyData.collection_master_id : this.state.FixturedContest.collection_master_id;
                        let LMID = responseJson.data.lineup_master_id || param.lineup_master_id
                        let benchPath = '/bench-selection/' + LMID + '/' + CMID + '/' + pathurl + "-" + dateformaturl;
                        this.props.history.push({ pathname: benchPath, state: { from: 'SelectCaptain', LobyyData: this.state.LobyyData, FixturedContest: this.state.FixturedContest, sports_id: AppSelectedSport, teamName: this.state.teamName, collection_master_id: CMID, players: tmpLineupArray, c_id: cap_ptID, vc_id: vcap_ptID, MasterData: this.state.MasterData, selLineupArr: this.state.lineupArr, allRosterList: this.state.allRosterList, lineupMasterdId: LMID, isFrom: this.state.isFrom, isFromMyTeams: this.state.isFromMyTeams, TeamMyContestData: this.state.teamData, isBoosterEnable: isBoosterEnable,  isSecIn: this.state.isSecIn, benchArr: this.state.benchArr, isEditView: this.state.isEditView, isClone: this.state.isClone, isPlayingAnnounced: this.state.isPlayingAnnounced, ifFromSwitchTeamModal: this.state.ifFromSwitchTeamModal, lineup_master_contest_id: this.state.ifFromSwitchTeamModal ? this.props.location.state.lineup_master_contest_id : 0, isShare: this.state.isShare, isFromMyContestLobby: this.state.isFromMyContestLobby, backReset: true } });  
                    }
                    else {
                        if (this.state.isFrom == 'editView' && !this.state.isFromMyTeams) {
                            Utilities.showToast(responseJson.message, 1000);
                            if (SELECTED_GAMET == GameType.Free2Play) {
                                let dateformaturl = parseURLDate(this.state.LobyyData.season_scheduled_date);
                                let contestListingPath = '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/free-to-play/' + this.state.LobyyData.collection_master_id + '/' + this.state.LobyyData.league_name + "-" + this.state.LobyyData.home + "-vs-" + this.state.LobyyData.away + "-" + dateformaturl + "/" + SELECTED_GAMET + "/" + this.state.LobyyData.season_game_uid + "/" + this.state.LobyyData.contest_id;
                                this.props.history.push({ pathname: contestListingPath.toLowerCase(), state: { FixturedContest: this.state.FixtureData, LobyyData: this.state.LobyyData, lineupPath: contestListingPath, TeamSubmit: true} })
                            }
                            else {
                                this.props.history.push({ pathname: '/my-contests', state: { from: 'SelectCaptain' } });
                            }
                        }
                        else if ((this.state.isFrom == "MyTeams" || this.state.isFrom == "MyContest" || this.state.isFrom == "editView") && this.state.isFromMyTeams) {
                            Utilities.showToast(responseJson.message, 1000);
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
                                Utilities.showToast(responseJson.message, 1000);
                                this.switchTeam(this.state.FixturedContest, this.state.FixturedContest.is_network_contest == 1 ? responseJson.data.network_lineup_master_id : responseJson.data.lineup_master_id, this.props.location.state.lineup_master_contest_id);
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
                    WSManager.googleTrack(WSC.GA_PROFILE_ID, 'confirmteam');
                }
                else if (responseJson.response_code == WSC.BannedStateCode) {
                    Utilities.bannedStateToast(this.state.bn_state)
                }
                else{
                    Utilities.showToast(responseJson.message, 3000);
                }
                this.setState({ clickOnce: false })
            })
        }
    }
    switchTeam(FixturedContest, lineup_master_id, lineup_master_contest_id) {
        let param = {
            "sports_id": AppSelectedSport,
            "contest_id": FixturedContest.contest_id,
            "lineup_master_id": lineup_master_id,
            "lineup_master_contest_id": lineup_master_contest_id,
        }
        let apiCall = FixturedContest.is_network_contest == 1 ? switchTeamContestNF : switchTeamContest
        this.setState({ isLoaderShow: true })
        apiCall(param).then((responseJson) => {
            this.setState({ isLoaderShow: false })
            if (responseJson.response_code == WSC.successCode) {
                Utilities.showToast(responseJson.message, 5000);
                if(this.state.isFromMyContestLobby){
                    this.goToLobbyFromSwitch()
                 }else{
                     this.props.history.push({ pathname: '/my-contests', state: { from: 'SelectCaptain'} });
                 }
                WSManager.clearLineup();
            }
            else{
                Utilities.showToast(responseJson.message, 3000)
            }
        })
    }
    getTeamName() {
        const { LobyyData, FixturedContest, teamName } = this.state;

        if (LobyyData && (LobyyData.totalTeams || LobyyData.totalTeams == 0)) {
            const newTeamName = `Team ${LobyyData.totalTeams + 1}`;
            this.setState({ teamName: newTeamName, isTeamNameChanged: false }, () => {
                this.setState({ isTeamNameChanged: true });
            });
            return;
        }

        if (!teamName) {
            const param = {
                collection_master_id:
                    (LobyyData && LobyyData.collection_master_id) ||
                    (FixturedContest && FixturedContest.collection_master_id),
            };

            getNewTeamName(param).then((responseJson) => {
                if (responseJson.response_code == WSC.successCode) {
                    this.setState({
                        teamName: responseJson.data.team_name,
                        isTeamNameChanged: false
                    }, () => {
                        this.setState({ isTeamNameChanged: true });
                    });
                } else {
                    Utilities.showToast(responseJson.message, 3000);
                }
            });
        }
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
    handleChange = (e) => {
        const name = e.target.name;
        const value = e.target.value;
        this.setState({ [name]: value }, this.validateForm);
    }
    banStateChanges = () => {
        getBannedStats().then((responseJson) => {
            if (responseJson.response_code == WSC.successCode) {
                let Data = Utilities.getMasterData();
                Data['banned_state'] = responseJson.data;
                let banStates = Object.keys(responseJson.data || {});
                setValue.setBanStateEnabled(banStates.length > 0);
                Utilities.setMasterData(Data);
                ls.set('bslist', responseJson.data);
                ls.set('bslistTime', { date: Date.now() });
            }
            else{
                Utilities.showToast(responseJson.message, 3000)
            }
        })
    }
    returnPercentage = (total, value) => {
        return parseFloat((parseFloat(value) * 100) / parseFloat(total)).toFixed(2)
    }
    returnSelectionPercentage = (total, value) => {
        return parseFloat((parseFloat(value) * 100) / parseFloat(total)).toFixed(2)
    }
    componentDidMount = () => {
        const{selectionData, lineupArr} = this.state;
        let newArray = [];
        
        if (lineupArr.length > 0) {
            let newArray = [];
            lineupArr.map((item) => {
                let findData;
                if (selectionData) {
                    if (this.state.week_id > 0) {
                        findData = selectionData.sel_pl.find((e) => (e.player_id || e.id) == item.player_id);
                    } else {
                        findData = selectionData.sel_pl.find((e) => e.id == item.player_team_id);
                    }
                } else {
                    findData = undefined;
                }
                if (findData) {
                    newArray.push({ player_total: this.returnPercentage(selectionData.teams, findData.total), c_total: this.returnPercentage(selectionData.teams, findData.c_total), vc_total: this.returnPercentage(selectionData.teams, findData.vc_total), ...item })
                } else {
                    newArray.push({ player_total: 0, c_total: 0, vc_total: 0, ...item })
                }
            })
            this.setState({ lineupArr: newArray },()=>{
                if (this.state.isShare && Utilities.getMasterData().bs_a == 1 && WSManager.getProfile().master_state_id == null) {
                    this.banStateChanges()
                }
                masterDataResponse = Utilities.getMasterData()
                setTimeout(() => {
                    if (!_isEmpty(this.state.lineupArr) && this.headerRef && this.headerRef.current) {
                        this.headerRef.current.GetHeaderProps("lineup", this.state.lineupArr, this.state.masterData, _isEmpty(this.state.LobyyData) || _isUndefined(this.state.LobyyData) ? this.state.rootDataItem : this.state.LobyyData, this.state.FixturedContest);
                    }
                }, 500)
                if (this.state.lineupArr && ls.get('Lineup_data') && ls.get('Lineup_data').length > 0 && this.state.lineupArr != ls.get('Lineup_data') && SELECTED_GAMET == GameType.DFS && this.state.isBenchEnable && !this.state.isSecIn) {
                    this.setState({
                        lineupArr: ls.get('Lineup_data')
                    })
                }
                if (this.state.isFrom == 'editView') {
                    if (this.state.isClone) {
                        this.getTeamName()
                    }
                    this.setState({ IsChanged: true })
                }
                else {
                    this.getTeamName()
                }
                if (BanStateEnabled && !WSManager.getProfile().master_state_id) {
                    checkBanState(this.state.FixturedContest, CustomHeader, 'CAP')
                }
                if (this.state.isBenchEnable && ls.get('bench_data') && !this.state.isEditView && !this.state.isSecIn && SELECTED_GAMET == GameType.DFS) {
                    ls.remove('bench_data')
                }
            })
        }
        this.setState({updateTeamDetails: !this.state.updateTeamDetails})
    }
    goToLobby = () => {
        const { LobyyData, FixturedContest } = this.state;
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
            this.props.history.push({ pathname: contestListingPath, state: { FixturedContest: this.state.FixtureData, LobyyData: LobyyData, isFromPM: true, isJoinContestFlow: true } })
    }
    goToLobbyFromSwitch = () => {
        const { LobyyData, FixturedContest } = this.state;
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
            this.props.history.push({ pathname: contestListingPath, state: { FixturedContest: this.state.FixtureData, LobyyData: LobyyData, isFromPM: true, isJoinContestFlow: false, isFromSwitchTeam: this.state.week_id > 0 ? false : true, activeContestTab: this.state.week_id > 0 ? 2 : 0 } })
    }
    seeMyContest = () => {
        this.props.history.push({ pathname: '/my-contests', state: { from: 'SelectCaptain' } });
    }
    callAfterAddFundPopup() {
        if (WSManager.getFromConfirmPopupAddFunds()) {
            WSManager.setFromConfirmPopupAddFunds(false);
            var contestData = WSManager.getContestFromAddFundsAndJoin();
            this.ConfirmEvent(contestData)
        }
    }
    UNSAFE_componentWillMount() {
        this.setStateDataLocation()
        if (SELECTED_GAMET != GameType.MultiGame && SELECTED_GAMET != GameType.Free2Play) {
            WSManager.setPickedGameType(GameType.DFS);
        }
        let CinfirmPopUpIsAddFundsClicked = WSManager.getFromConfirmPopupAddFunds()
        let tempIsAddFundsClicked = WSManager.getFromFundsOnly()
        setTimeout(() => {
            if (tempIsAddFundsClicked == 'true' && CinfirmPopUpIsAddFundsClicked == 'true' || CinfirmPopUpIsAddFundsClicked == true) {
                setTimeout(() => {
                    this.callAfterAddFundPopup()
                }, 200);
            }
        }, 500);
    }
    setStateDataLocation = () => {
        if (this.props && this.props.location && this.props.location.state) {
            const { isSecIn } = this.props.location.state;
            this.setState({
                isSecIn: isSecIn || false
            })
        }
    }
    onPlayers = () => {
        this.setState({
            isCategory: true
        })
    }
    onPoints = () => {
        this.setState({
            isCategory: false,
            sort_field: 'fantasy_score' ,
            sort_order: this.state.sort_order=="DESC"?"ASC":"DESC",
            lineupArr: this.state.lineupArr.sort((a, b) => this.state.sort_order=="DESC"?(b.fantasy_score - a.fantasy_score):(a.fantasy_score - b.fantasy_score))
        })
    }
    onSortLineup = (sort_field, sort_order) => {
        this.setState({
            isCategory: false,
            sort_field: sort_field ,
            sort_order: sort_order,
            lineupArr: this.state.lineupArr.sort((a, b) => sort_order=="DESC"?(b[sort_field] - a[sort_field]):(a[sort_field] - b[sort_field]))
        })
    }
    checkButtonEnable() {
        const { MasterData } = this.state
        var isValid = true;
        var teamname = this.state.teamName ? this.state.teamName : this.props.location.state.team_name
        if (!teamname || teamname.length < 4 || !this.state.IsChanged) {
            isValid = false;
        }
        else if (this.state.isLoading || this.state.clickOnce) {
            isValid = false;
        }
        return (MasterData.c_point == 0 && MasterData.vc_point == 0) ? true : isValid;
    }
    showFieldV = () => {
        this.setState({
            showFieldV: true
        });
    }
    hideFieldV = () => {
        this.setState({
            showFieldV: false
        });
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
            var go_index = -2;
            if (this.state.isFrom == "editView" && !this.state.isClone && !this.state.isFromMyTeams) {
                go_index = -3;
            }
            WSManager.clearLineup();
            if (this.state.week_id > 0) {
                this.goToLobbyFromSwitch()
            }
            else {
                this.props.history.go(go_index);
            }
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
    openRosterCollection = () => {
        this.props.history.push({
            pathname: `/booster-collection/${this.state.LobyyData.collection_master_id ? this.state.LobyyData.collection_master_id : this.state.FixturedContest.collection_master_id}/${Utilities.getSelectedSportsForUrl().toLowerCase()}/${(this.state.isClone ? this.state.lineupMasterdId : this.props.location.state.teamitem ? this.props.location.state.teamitem.lineup_master_id ? this.props.location.state.teamitem.lineup_master_id : this.props.location.state.lineup_master_id : (this.state.teamData.lineup_master_id ? this.state.teamData.lineup_master_id : this.state.lineupMasterdId))}`
            , state: { LobyyData: this.state.LobyyData, FixturedContest: this.state.FixturedContest, team_name: this.state.teamName, isFromFlow: this.state.isFrom, isFromMyTeams: this.state.isFromMyTeams, booster_id: this.state.isClone ? this.state.booster_id : this.props.location.state.teamitem && this.props.location.state.teamitem.booster_id && this.props.location.state.teamitem.booster_id ? this.props.location.state.teamitem.booster_id : this.state.booster_id, direct: false, ifFromSwitchTeamModal: this.state.ifFromSwitchTeamModal, lineup_master_contest_id: this.state.ifFromSwitchTeamModal ? this.props.location.state.lineup_master_contest_id : 0, isPlayingAnnounced: this.state.isPlayingAnnounced }
        })
    }
    gotoBackScreen = () => {
        this.props.history.goBack()
    }
    ConfirmationModalInit = () => {
        const { LobyyData, FixturedContest, isSecIn } = this.state
        eventEmitter.emit('initConfirmationModal', {
            fixture_data: LobyyData,
            contest_data: FixturedContest,
            is_from: 'SelectCaptainList',
            isSecIn: isSecIn
        });
    }
    PlayerCardShow = (e, item) => {
        e.stopPropagation();
        item.collection_master_id = this.state.collectionMasterId;
        item.player_team = item.team_abbreviation || item.team_abbr;
        this.setState({
            playerDetails: item,
            showPlayerCard: true
        });
    }
    PlayerCardHide = () => {
        this.setState({
            showPlayerCard: false,
            playerDetails: {}
        });
    }
    render() {
        const {teamName, allPosition,showThankYouModal,sportsSelected,showUJC,showBoosterModal,LobyyData,updateTeamDetails,playerDetails,showPlayerCard,lineupArr} = this.state;
        const HeaderOption = {
            back: true,
            fixture: true,
            hideShadow: true,
            title: '',
            isPrimary: DARK_THEME_ENABLE ? false : true
        }
        let is_tour_game = LobyyData && LobyyData.is_tour_game == 1 ? true : false;
        const homeFlag = LobyyData.match_list && LobyyData.match_list[0] && LobyyData.match_list[0].home_flag
        const awayFlag = LobyyData.match_list && LobyyData.match_list[0] && LobyyData.match_list[0].away_flag
        return (
            <div className={`web-container web-container-fixed web-withback-hdr white-bg select-captian-container ${isResponsiveModule(1)}`}>
                <CustomHeader {...this.props} ref={this.headerRef} HeaderOption={HeaderOption} />
                <div className={`page-title-block mt-3 ${isResponsiveModule(1)}`}>
                    <button className='btn btn-back-custom btn-rounded' onClick={() => this.gotoBackScreen()}><Trans>Back</Trans></button>
                    {
                        !_isEmpty(LobyyData) &&
                        <>
                            <div className="page-name fixture-details">
                                {
                                    (LobyyData.match_list && 
                                     LobyyData.match_list && LobyyData.match_list.length > 1) ?
                                        <LazyImage src={Images.MULTIGAME_IMG_IC} alt='' />
                                        :
                                        LobyyData.is_tour_game == '1' ? <></> :
                                        SportsIDs.tennis!=Constants.AppSelectedSport &&
                                        <LazyImage src={((LobyyData && LobyyData.creator && LobyyData.creator.length > 0)) ? Utilities.teamFlagURL(LobyyData.match_list[0].home_flag) :  Utilities.teamFlagURL(LobyyData.home_flag? LobyyData.home_flag : LobyyData.match_list[0].home_flag)} alt='' />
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
                                    LobyyData.is_tour_game == '1' ? <></> :
                                     (SportsIDs.tennis!=Constants.AppSelectedSport && LobyyData.match_list && LobyyData.match_list && LobyyData.match_list.length == 1) &&
                                    <LazyImage src={((LobyyData.creator && LobyyData.creator.length > 0)) ? Utilities.teamFlagURL(LobyyData.match_list[0].away_flag) : Utilities.teamFlagURL(LobyyData.away_flag? LobyyData.away_flag:LobyyData.match_list[0].away_flag)} />
                                }
                            </div>
                            <div className={`head-schedule-date line ${this.state.isSecIn ? 'scnd-inn':''}`}>
                                {
                                    LobyyData && !this.state.isSecIn &&
                                    <Timer isHeader= {true} date={LobyyData.season_scheduled_date} />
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
                    <div className="select-captian-wrap sc-wrap-new">
                        <div className={`roster-fixture-details ${isResponsiveModule(1)} ${LobyyData.match_list.length > 1 ? 'multi-game' : ''}`}>
                            {
                                LobyyData && 
                                <>
                                {
                                    LobyyData.is_tour_game == 1 ? <></> : (LobyyData.match_list.length > 1 ?
                                        <LazyImage src={Images.MULTIGAME_IMG_IC} alt='' />
                                        :
                                        <LazyImage src={Utilities.teamFlagURL(LobyyData.home_flag ? LobyyData.home_flag : homeFlag)} alt='' />)
                                }
                                    <div className="roster-fixture-center">
                                        <div className="rf-name">
                                            {
                                                LobyyData.is_tour_game == '1' || LobyyData.match_list.length > 1 ? 
                                                LobyyData.collection_name : `${LobyyData.home} vs ${LobyyData.away}`
                                            }
                                        </div>
                                        <div className="rf-schedule">
                                            {
                                                LobyyData.match_list.length > 1 ?
                                                <>{LobyyData.match_list.length} {AppLabels.GAMES}</>
                                                :
                                                <Timer date={LobyyData.season_scheduled_date} />
                                            }
                                        </div>
                                    </div>
                                    {
                                        LobyyData.match_list.length == 1 && LobyyData.is_tour_game!=1 &&
                                        <LazyImage src={Utilities.teamFlagURL(LobyyData.away_flag?LobyyData.away_flag :awayFlag )} alt='' />
                                    }
                                </>
                            }
                        </div>
                        <div className='cvc-sub-header'>
                            <div className="filed-with-icon">
                                <Row >
                                    {
                                        <Col xs={12}>
                                            <FormGroup
                                                className='xinput-label-center'
                                                controlId="formBasicText"
                                                validationState={teamName ? "success" : this.props.location.state.team_name && this.getValidationState('teamName', teamName ? teamName : this.props.location.state.team_name)}>
                                                {
                                                    this.state.isTeamNameChanged &&
                                                    <FloatingLabel
                                                        autoComplete='off'
                                                        styles={DARK_THEME_ENABLE ? darkInputStyleLeft : inputStyleLeft}
                                                        id='teamName'
                                                        name='teamName'
                                                        placeholder={AppLabels.TEAM_NAME}
                                                        type='text'
                                                        disabled={true}
                                                        value={teamName ? teamName : this.props.location.state.team_name || ''}
                                                        // onChange={this.handleChange}
                                                    />
                                                }
                                            </FormGroup>
                                        </Col>
                                    }
                                </Row>
                            </div>
                            {(this.state.MasterData.c_point > 0 || this.state.MasterData.vc_point > 0) &&
                                <div className="selection-help-txt">
                                <h4>
                                    {
                                        (sportsSelected == SportsIDs.badminton) ?
                                            <React.Fragment>
                                                {this.state.MasterData.c_point > 0 &&
                                                    <span>{AppLabels.CHOOSE_CAPTAIN}</span>
                                                }
                                            </React.Fragment>
                                            :
                                            (AppSelectedSport == SportsIDs.MOTORSPORTS) ? 
                                            <>
                                                {
                                                    this.state.MasterData.c_point > 0 &&
                                                    <span>{CommonLabels.CHOOSE_TURBO}</span>
                                                }
                                            </> :
                                            <span>
                                                {this.state.MasterData.c_point > 0 && this.state.MasterData.vc_point <= 0 &&
                                                    AppLabels.CHOOSE_CAPTAIN
                                                }
                                                {this.state.MasterData.c_point > 0 && this.state.MasterData.vc_point > 0 &&
                                                    AppLabels.CHOOSE_CAPTAIN_VICE_CAPTAIN
                                                }
                                                {this.state.MasterData.c_point <= 0 && this.state.MasterData.vc_point > 0 &&
                                                    AppLabels.CHOOSE_VICE_CAPTAIN
                                                }
                                            </span>
                                    }
                                </h4>
                                    <p className={`cap-wrap ${(this.state.MasterData.c_point > 0) && (this.state.MasterData.vc_point > 0) ? 'two-cap-vc' : ''}`}>
                                        {this.state.MasterData.c_point > 0 && this.state.MasterData.vc_point > 0 &&
                                            <span className='vcline'/>
                                        }
                                        {this.state.MasterData.c_point > 0 &&
                                            <div className='cvc-col'>
                                                <span className='captain_cirlce'>{is_tour_game && AppSelectedSport != SportsIDs.tennis && AppSelectedSport != SportsIDs.golf ? 'T': AppLabels.C}</span>
                                                <div><span className='lt-txt'>{AppLabels.CAPTAIN}  {AppLabels.GETS}</span>
                                                {Utilities.getMasterData() != null &&
                                                    ((sportsSelected != SportsIDs.badminton)
                                                        ?
                                                        <>
                                                            {
                                                                this.state.MasterData.c_point + 'x'
                                                            }
                                                        </>
                                                        :
                                                        <>
                                                            {
                                                                this.state.MasterData.vc_point + 'x'
                                                            }
                                                        </>
                                                    )
                                                }
                                                <React.Fragment> {AppLabels.POINTS}</React.Fragment>
                                                </div>
                                            </div>
                                        }
                                        {this.state.MasterData.vc_point > 0 && !(is_tour_game && AppSelectedSport == SportsIDs.MOTORSPORTS) &&
                                            <React.Fragment>
                                                {
                                                    (sportsSelected != SportsIDs.badminton) &&
                                                    <div className='cvc-col'>
                                                        <span className='captain_cirlce'>{AppLabels.VC}</span>
                                                        <div><span className='lt-txt'>{AppLabels.VICE_CAPTAIN} {AppLabels.GETS}</span>
                                                        {Utilities.getMasterData() != null &&
                                                            <>
                                                                {
                                                                    this.state.MasterData.vc_point + 'x'
                                                                }
                                                            </>
                                                        }
                                                        <React.Fragment> {AppLabels.POINTS}</React.Fragment>
                                                        </div>
                                                    </div>
                                                }
                                            </React.Fragment>
                                        }
                                    </p>
                                </div>
                            }
                        </div>
                        <div className='lineup-list-main'>
                            <div className={"sorting-by-player " + ((this.state.MasterData.c_point > 0 || this.state.MasterData.vc_point > 0) ? "mt-0" : "nocvc")}>
                                {
                                    (this.state.MasterData.c_point > 0 || this.state.MasterData.vc_point > 0) && 
                                    <>
                                            <div className='vc-pyr-lft'>    
                                            <button onClick={() => this.onPlayers()} className={" btns " + (this.state.isCategory ? 'btnsblue' : '')} >{AppLabels.PLAYERS} </button>
                                            <button onClick={() => this.onPoints()} className={" btns btn-points" + ((!this.state.isCategory && this.state.sort_field == "fantasy_score")? (this.state.sort_order=="DESC"?' btnsblue-up':' btnsblue') : '')} >{AppLabels.POINTS} </button>
                                            </div>
                                           { <div className={`vc-pyr-rgt ${(AppSelectedSport == SportsIDs.MOTORSPORTS) ? 'vc-pyr-rgt-otr':''}`}>
                                                {
                                                !(AppSelectedSport == SportsIDs.MOTORSPORTS) && this.state.MasterData.c_point > 0 &&<button onClick={()=>{this.onSortLineup('c_total',this.state.sort_order=='DESC'?"ASC":"DESC")}} className={"btns srt-txt" + ((!this.state.isCategory && this.state.sort_field == "c_total") ? (this.state.sort_order=="DESC"?' btnsblue-up':' btnsblue') : '')} >% C By</button>}
                                               {!(AppSelectedSport == SportsIDs.MOTORSPORTS) && this.state.MasterData.vc_point > 0 && <button onClick={()=>{this.onSortLineup('vc_total',this.state.sort_order=='DESC'?"ASC":"DESC")}} className={"btns srt-txt" + ((!this.state.isCategory && this.state.sort_field == "vc_total") ? (this.state.sort_order=="DESC"?' btnsblue-up':' btnsblue') : '')}>% VC By</button>}
                                               {(AppSelectedSport == SportsIDs.MOTORSPORTS) &&
                                               <button className={"btns srt-txt"}>{AppLabels.TURBO}</button>}
                                            </div> } 
                                    </>
                                }
                            </div>
                            {this.state.isCategory ?
                                <div className="lineup-list-view">
                                    <div className="list-view-detail">
                                        {_Map(allPosition, (positem, posidx) => {
                                            return (
                                                <div key={posidx} className="list-view-header-wrap">
                                                    <ul className="list-secondary" key={posidx}>                
                                                        {
                                                            _Map(this.filterLineypArrByPosition(positem), (item, idx) => {
                                                                return (
                                                                    <li key={idx}>
                                                                            <div className='ply-info-card'>
                                                                                <div className='ply-info-jersey' onClick={(e) => this.PlayerCardShow(e, item)}>
                                                                                    <i className='icon-info' />
                                                                                    <LazyImage className="img-responsive" src={Utilities.playerJersyURL(item.jersey)} alt="" />
                                                                                    <div className='ply-belong'>
                                                                                        <span className='ply-posi'>{item.position}</span>
                                                                                        <span className='ply-team'>{item.team_abbreviation || item.team_abbr.slice(0, 3)}</span>
                                                                                    </div>
                                                                                </div>
                                                                                <div className='ply-info-rt'>
                                                                                    <h4>{item.full_name}</h4>
                                                                                    <span className='ply-point'>{item.fantasy_score} {AppLabels.PTS}</span>
                                                                                </div>
                                                                            </div>
                                                                            {
                                                                                (this.state.MasterData.c_point > 0 || this.state.MasterData.vc_point > 0) &&
                                                                                    <ul className={`list-inline-capt  ${(is_tour_game || AppSelectedSport == SportsIDs.MOTORSPORTS) ? 'list-incap-otr':''}`}>
                                                                                        {this.state.MasterData.c_point > 0 &&
                                                                                            <li>
                                                                                                <a onClick={() => this.ChangePlayerRole(1, item)} className={this.PlayerRoleClass(1, item) ? 'selected-captain' : ''}>
                                                                                                    {!this.PlayerRoleClass(1, item) ?
                                                                                                        <span className='captain-c'>{is_tour_game && AppSelectedSport != SportsIDs.tennis && AppSelectedSport != SportsIDs.golf ? 'T' : 'C'}</span>
                                                                                                        :
                                                                                                        <span className={"captain-c"}>
                                                                                                            {masterDataResponse != null &&
                                                                                                                <>
                                                                                                                    {
                                                                                                                        masterDataResponse.c_point + 'x'
                                                                                                                    }
                                                                                                                </>
                                                                                                            }
                                                                                                        </span>
                                                                                                    }
                                                                                                </a>
                                                                                                <div className='ply-percentage'>{formatEntryFee(parseFloat(item.c_total|| '0').toFixed(2))}%</div>
                                                                                            </li>
                                                                                        }
                                                                                        {this.state.MasterData.vc_point > 0 && !(is_tour_game && AppSelectedSport == SportsIDs.MOTORSPORTS) &&
                                                                                            <React.Fragment>
                                                                                                {AppSelectedSport != SportsIDs.badminton &&
                                                                                                    <li>
                                                                                                        <a onClick={() => this.ChangePlayerRole(2, item)} className={this.PlayerRoleClass(2, item) ? 'selected-vcaptain' : ''}>
                                                                                                            {this.PlayerRoleClass(2, item) ?
                                                                                                                <span className={"vice-captain-v"}>
                                                                                                                    {
                                                                                                                        masterDataResponse != null &&
                                                                                                                        <>
                                                                                                                            {
                                                                                                                                masterDataResponse.vc_point + 'x'
                                                                                                                            }
                                                                                                                        </>
                                                                                                                    }
                                                                                                                </span>
                                                                                                                :
                                                                                                                <span className='vice-captain-v'>VC</span>
                                                                                                            }
                                                                                                        </a>
                                                                                                        <div className='ply-percentage'>{formatEntryFee(parseFloat(item.vc_total || '0').toFixed(2))}%</div>
                                                                                                    </li>
                                                                                                }
                                                                                            </React.Fragment>
                                                                                        }
                                                                                    </ul>
                                                                            }
                                                                    </li>
                                                                )
                                                            })
                                                        }
                                                    </ul>
                                                </div>
                                            )
                                        })
                                        }
                                    </div>
                                </div>
                                :
                                <div className="lineup-list-view">
                                    <div className="list-view-detail">
                                        {
                                            <div>
                                                <ul className="list-secondary" >
                                                    {
                                                        _Map(this.state.lineupArr, (item, idx) => {
                                                            return (
                                                                <li key={idx}>
                                                                            <div className='ply-info-card'>
                                                                                <div className='ply-info-jersey' onClick={(e) => this.PlayerCardShow(e, item)}>
                                                                                    <i className='icon-info' />
                                                                                    <LazyImage className="img-responsive" src={Utilities.playerJersyURL(item.jersey)} alt="" />
                                                                                    <div className='ply-belong'>
                                                                                        <span className='ply-posi'>{item.position}</span>
                                                                                        <span className='ply-team'>{item.team_abbreviation || item.team_abbr.slice(0, 3)}</span>
                                                                                    </div>
                                                                                </div>
                                                                                <div className='ply-info-rt'>
                                                                                    <h4>{item.full_name}</h4>
                                                                                    <span className='ply-point'>{item.fantasy_score} {AppLabels.PTS}</span>
                                                                                </div>
                                                                            </div>
                                                                        {
                                                                            (this.state.MasterData.c_point > 0 || this.state.MasterData.vc_point > 0) &&
                                                                                <ul className={`list-inline-capt ${(is_tour_game || AppSelectedSport == SportsIDs.MOTORSPORTS) ? 'list-incap-otr':''}`}>
                                                                                    {this.state.MasterData.c_point > 0 &&
                                                                                        <li >
                                                                                            <a onClick={() => this.ChangePlayerRole(1, item)} className={this.PlayerRoleClass(1, item) ? 'selected-captain' : ''}>
                                                                                                {!this.PlayerRoleClass(1, item) ?
                                                                                                    <span className='captain-c'>C</span> : <span className={"captain-c"}>
                                                                                                        {masterDataResponse != null &&
                                                                                                            <>
                                                                                                                {
                                                                                                                    masterDataResponse.c_point + 'x'
                                                                                                                }
                                                                                                            </>
                                                                                                        }
                                                                                                    </span>
                                                                                                }
                                                                                            </a>
                                                                                            <div className='ply-percentage'>{formatEntryFee(parseFloat(item.c_total|| '0').toFixed(2))}%</div> 
                                                                                        </li>
                                                                                    }
                                                                                    {
                                                                                        this.state.MasterData.vc_point > 0 && !(is_tour_game && AppSelectedSport == SportsIDs.MOTORSPORTS) &&
                                                                                        <React.Fragment>
                                                                                            {AppSelectedSport != SportsIDs.badminton &&
                                                                                                <li>
                                                                                                    <a onClick={() => this.ChangePlayerRole(2, item)} className={this.PlayerRoleClass(2, item) ? 'selected-vcaptain' : ''}>
                                                                                                        {this.PlayerRoleClass(2, item) ?
                                                                                                            <span className={"vice-captain-v"}>
                                                                                                                {
                                                                                                                    masterDataResponse != null &&
                                                                                                                    <>
                                                                                                                        {
                                                                                                                            masterDataResponse.vc_point + 'x'
                                                                                                                        }
                                                                                                                    </>
                                                                                                                }
                                                                                                            </span>
                                                                                                            :
                                                                                                            <span className='vice-captain-v'>VC</span>
                                                                                                        }
                                                                                                    </a>
                                                                                                    <div className='ply-percentage'>{formatEntryFee(parseFloat(item.vc_total|| '0').toFixed(2))}%</div>
                                                                                                </li>
                                                                                            }
                                                                                        </React.Fragment>
                                                                                    }
                                                                                </ul>
                                                                        }
                                                                </li>
                                                            )
                                                        })
                                                    }
                                                </ul>
                                            </div>
                                        }
                                    </div>
                                </div>
                            }
                        </div>
                    </div>
                <button disabled={!this.checkButtonEnable()} onClick={(event) => this.aadharDataCheck(event)} className={`btn btn-primary  btn-block btm-fix-btn select-captain-btn ${isResponsiveModule(1)}`}>{AppLabels.SUBMIT_LINEUP}</button>
                {showThankYouModal &&
                    <Thankyou ThankyouModalShow={this.ThankYouModalShow} ThankYouModalHide={this.ThankYouModalHide} goToLobbyClickEvent={this.goToLobby} seeMyContestEvent={this.seeMyContest} isResponsive={isResponsiveModule()}/>
                }
                {
                    showBoosterModal &&
                    <BoosterGameOnModal team_name={this.state.teamName} gotoBooster={this.openRosterCollection} skipToMyTeam={this.skipBoosterAndContinue} IsBoosterModalShow={this.BoosterModalShow}
                        IsBoosterModalHide={this.BossterModalHide} isResponsive={isResponsiveModule()}/>
                }
                {
                    this.state.lineupArr.length > 0 &&
                    <div className={`main-roster-field ${isResponsiveModule(1)}`}>
                        <FieldViewRight
                            {...this.props}
                            SelectedLineup={this.state.lineupArr}
                            MasterData={this.state.MasterData}
                            isFrom={'captain'}
                            isBSOFV={this.state.isFrom == 'editView' ? true : false}
                            team_name={this.state.teamName}
                            showFieldV={this.state.showFieldV}
                            hideFieldV={this.hideFieldV.bind(this)}
                            benchPlayer={this.state.benchArr}
                            isPlayingAnnounced={this.state.isPlayingAnnounced}
                            FixturedContest={this.state.FixturedContest}
                            isSecIn={this.state.isSecIn}
                            LobyyData={this.state.LobyyData}
                            gotoBackScreen={this.gotoBackScreen}
                            showTeamCountData={true}
                            isFieldViewRight={window.innerWidth>650}
                            updateTeamDetails={updateTeamDetails}
                            isCapV={true}
                            showDFSMulti={this.state.showDFSMulti}
                            TotalSalary={this.props && this.props.location && this.props.location.state && this.props.location.state.TotalSalary}/>
                        <button disabled={!this.checkButtonEnable()} onClick={(event) => this.aadharDataCheck(event)} className={`btn btn-primary  btn-block main-roster-btn ${isResponsiveModule(1)}`}>{AppLabels.SUBMIT_LINEUP}</button>
                    </div>
                }
                </div>
                {
                    showUJC &&
                    <UnableJoinContest
                        showM={showUJC}
                        hideM={this.hideUJC}
                        isResponsive={isResponsiveModule()}
                    />
                }
                {
                    showPlayerCard &&
                    <>
                        {
                            <Suspense fallback={<div />} >
                                <NewPlayerCard isFromRoster ={true} IsPlayerCardShow={showPlayerCard} playerDetails={playerDetails} IsPlayerCardHide={this.PlayerCardHide} SelectedPositionName={this.state.SelectedPositionName} addPlayerToLineup={this.addPlayerToLineup} lineupArr={lineupArr} isResponsive={isResponsiveModule()} LobyyData={this.state.LobyyData} isShowSelection={true} editTeam={this.props.location && this.props.location.state ?this.props.location.state.teamitem:''}/>
                            </Suspense>
                        }
                    </>
                }
            </div>
        )
    }
}
export default SelectCaptainList