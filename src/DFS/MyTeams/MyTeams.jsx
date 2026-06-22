import React from 'react';
import { Button, OverlayTrigger, Tooltip, Dropdown, MenuItem } from 'react-bootstrap';
import { getMultigameUserTeams, getLineupMasterData } from "WSHelper/WSCallings";
import { Utilities, _isEmpty, _Map, _filter, _isUndefined, isResponsiveModule, formatEntryFee } from 'Utilities/Utilities';
import { SportsIDs } from "JsonFiles";
import { AppSelectedSport, preTeamsList, SELECTED_GAMET, GameType, DARK_THEME_ENABLE, globalLineupData } from 'helper/Constants';
import * as WSC from "WSHelper/WSConstants";
import { AL, AppLabels } from "helper/AppLabels";
import ls from 'local-storage';
import Images from 'components/images';
import WSManager from "WSHelper/WSManager";
import MyTeamViewAllModal from 'Modals/MyTeamViewAllModal/MyTeamViewAllModal';
import FieldViewRight from "DFS/FieldViewRight";
import { NoDataView } from 'Component/CustomComponent';
import Skeleton, { SkeletonTheme } from 'react-loading-skeleton';
import _ from 'lodash';
import LazyImage from 'LazyImage';
import MyTeamItem from './MyTeamItem';
import { Trans } from 'react-i18next';
import { getTeamDetails, getUserTeam } from 'DFS/Actions';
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
export default class MyTeams extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            TeamsList: [],
            TotalTeam: [],
            CollectionData: undefined,
            isFromCreateTeam: false,
            hasMore: false,
            isLoaderShow: false,
            offset: 0,
            selectedTeams: [],
            openTeam: '',
            isViewAllShown: false,
            allowCollection: Utilities.getMasterData().a_collection,
            sideView: false,
            fieldViewRightData: [],
            rootitem: [],
            ShimmerList: [1, 2, 3, 4, 5],
            isSecIn: this.props.isSecondInning || false,
            isBenchEnable: Utilities.getMasterData().bench_player == '1',
            isPlayingAnnounced: 0,
            showH2H: this.props.showH2H ? true : false,
            windowWidth: window.innerWidth,
            isDFSMulti: SELECTED_GAMET == GameType.DFS && Utilities.getMasterData().dfs_multi == 1 ? true : false,
            LobbyData: this.props.LobyyData || [],
            myTeamCount: this.props.myTeamCount,
            updateTeamDetails: null,
            JoindWithTeams: [],
            isTeamSelection: this.props.isTeamSelection,
            joinIds: this.props && this.props.joinTeams,
            contestItem: {},
        }
    }
    UNSAFE_componentWillMount() {
        if (this.state.isBenchEnable && ls.get('bench_data') && SELECTED_GAMET == GameType.DFS) {
            ls.remove('bench_data')
        }
        this.setLocationStateData();
    }
    fetchLineupMasterData = async (collectionMasterId, leagueId) => {
        if (globalLineupData[collectionMasterId]) {
            this.parseMasterData(globalLineupData[collectionMasterId]);
        } else {
            let param = {
                "league_id": leagueId,
                "sports_id": AppSelectedSport,
                "collection_master_id": collectionMasterId,
            }
            if (this.state.isSecIn) {
                param['is_2nd_inning'] = 1
            }
            var api_response_data = await getLineupMasterData(param);
            if (api_response_data) {
                this.parseMasterData(api_response_data);
                globalLineupData[collectionMasterId] = api_response_data;
            }
        }
    }
    parseMasterData(api_response_data) {
        this.setState({
            MasterData: api_response_data,
        })
    }
    componentDidMount() {
        ls.set('activeContestTab', 2);
        window.dispatchEvent(new Event('storage'))
        window.scrollTo(0, 0)
        window.addEventListener("resize", this.updateWindowDimensions);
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
            isPlayingAnnounced: isPlayingAnnounced
        })
        if (this.props.TotalTeam) {
            this.setTeamData(this.props.TotalTeam, CollectionData)
        }
    }
    componentWillUnmount() {
        ls.set('fix-height', false);
        window.dispatchEvent(new Event('storage'));
    }
    UNSAFE_componentWillReceiveProps(nextProps) {
        if (nextProps && nextProps.LobyyData) {
            this.setState({
                CollectionData: nextProps.LobyyData,
                isSecIn: nextProps.isSecondInning || false
            })
        }
        if (nextProps && nextProps.myTeamCount && nextProps.myTeamCount != this.state.myTeamCount && nextProps.TotalTeam.length != this.state.TotalTeam.length) {
            this.setState({
                isSecIn: nextProps.isSecondInning || false
            })
            this.setTeamData(nextProps.TotalTeam, nextProps.LobyyData)
        }
    }
    updateWindowDimensions = () => {
        this.setState({
            windowWidth: window.innerWidth
        })
    }
    reload = (nextProps) => {
        let MatchProps = nextProps.LobyyData ? nextProps.LobyyData : nextProps.match.params;
        this.setState({
            CollectionData: MatchProps,
            isPlayingAnnounced: MatchProps && MatchProps.playing_announce ? MatchProps.playing_announce : 0
        }, () => {
        })
        if (this.state.myTeamCount > 0) {
            this.getUserLineUpListApi(MatchProps)
        }
    }
    setLocationStateData() {
        if (this.props.location && this.props.location.state) {
            const { LobyyData, isFromCreateTeam, TotalTeam } = this.props.location.state;
            let keyName = 'my-teams' + Utilities.getSelectedSportsForUrl() + LobyyData.collection_master_id;
            this.setState({
                CollectionData: LobyyData ? LobyyData : undefined,
                isFromCreateTeam: isFromCreateTeam ? isFromCreateTeam : false,
                TeamsList: (preTeamsList[keyName] && preTeamsList[keyName].length > 0) ? preTeamsList[keyName] : [],
                TotalTeam: TotalTeam ? TotalTeam : [],
                isPlayingAnnounced: this.state.isDFSMulti ? (LobyyData.match_list[0] && LobyyData.match_list[0].playing_announce ? LobyyData.match_list[0].playing_announce : 0) : LobyyData.playing_announce ? LobyyData.playing_announce : 0
            }, () => {
            })
            setTimeout(() => {
                if (this.headerRef) {
                    this.headerRef.GetHeaderProps("lobbyheader", '', '', LobyyData ? LobyyData : '');
                }
            }, 100);
        }
    }
    sideViewHide = () => {
        this.setState({
            sideView: false
        })
    }
    createTeam() {
        this.props.history.push({ pathname: '/' })
    }
    getUserLineUpListApi = async (CollectionData) => {
        if (CollectionData.collection_master_id == undefined) {
            return;
        }
        let param = {
            "sports_id": AppSelectedSport,
            "collection_master_id": CollectionData.collection_master_id,
        }
        this.setState({ isLoaderShow: true })
        let user_data = ls.get('profile');
        var user_unique_id = 0;
        if (user_data && user_data.user_unique_id) {
            user_unique_id = user_data.user_unique_id;
        }
        if (this.state.isSecIn && SELECTED_GAMET != GameType.MultiGame) {
            param['is_2nd_inning'] = 1
        }
        var api_response_data = SELECTED_GAMET == GameType.DFS ? await getUserTeam(param, user_unique_id) : await getMultigameUserTeams(param, user_unique_id);
        if (api_response_data) {
            this.setState({ isLoaderShow: false })
            this.setTeamData(api_response_data, CollectionData)
        }
    }
    setTeamData = (data, CollectionData) => {
        this.setState({
            TotalTeam: data,
            TeamsList: this.state.isSecIn ? _filter(data, (obj, idx) => {
                return obj.is_2nd_inning === "1";
            }) : _filter(data, (obj, idx) => {
                return (obj.is_2nd_inning != "1")
            }),
            TeamData: this.state.isSecIn ? _filter(data, (obj, idx) => {
                return obj.is_2nd_inning === "1";
            }) : _filter(data, (obj, idx) => {
                return (obj.is_2nd_inning != "1")
            })
        }, () => {
            this.setState({
                myTeamCount: this.state.TeamsList.length
            })
            if (!_isEmpty(this.state.joinIds)) {
                const notJoinedData = this.state.TeamsList.filter((obj) => !this.state.joinIds.includes(obj.lineup_master_id))
                const JoinedData = this.state.TeamsList.filter((obj) => this.state.joinIds.includes(obj.lineup_master_id))
                this.setState({
                    TeamsList: notJoinedData,
                    JoindWithTeams: JoinedData
                }, () => {
                })
            }
            let keyName = 'my-teams' + Utilities.getSelectedSportsForUrl() + CollectionData.collection_master_id;
            preTeamsList[keyName] = data;
        })
    }
    fetchMoreData = () => {
        this.getUserLineUpListApi()
    }
    createLineup = (CollectionData) => {
        const { userData } = this.props;
        const totalTeams = Number(userData.team) + Number(userData['2nd_team'])        
        if (CollectionData) {
            WSManager.clearLineup();
            let urlParams = '';
            if (SELECTED_GAMET != GameType.MultiGame || (SELECTED_GAMET == GameType.MultiGame && CollectionData.match_list.length == 1)) {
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
            let LBData = { ...CollectionData, ...mdata, totalTeams: totalTeams}
            this.props.history.push({ pathname: '/lineup/' + urlParams, state: { FixturedContest: CollectionData, LobyyData: LBData, from: 'MyTeams', isFromMyTeams: true, isFrom: "MyTeams", resetIndex: 1, current_sport: AppSelectedSport, isSecIn: this.state.isSecIn, isPlayingAnnounced: CollectionData.playing_announce, isCNT: true } })
        }
    }
    openAllPlayer(item) {
        this.setState({ openTeam: item, isViewAllShown: true })
    }
    onViewAllHide = () => {
        this.setState({ isViewAllShown: false })
    }
    openContestListing(e) {
        const FixturedConData = this.props && this.props.FixturedConData
        const isFirstTab = this.props && this.props.gotoMyT
        const tab = isFirstTab !== '' ? 2 : 0
        if (this.state.selectedTeams.length > FixturedConData && FixturedConData.multiple_lineup) {
            Utilities.showToast(`You can join with ${FixturedConData.multiple_lineup} teams`, 3000);
            return false
        }
        let dateformaturl = Utilities.getUtcToLocal(this.state.CollectionData.season_scheduled_date);
        dateformaturl = new Date(dateformaturl);
        let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
        let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
        dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();
        let gametype = SELECTED_GAMET;
        const IsCreateContestFlow = ls.get("IsCreateContestFlow");
        if (gametype == GameType.DFS || gametype == GameType.MultiGame || IsCreateContestFlow) {
            let url = window.location.href;
            if (url.includes('#')) {
                url = url.split('#')[0];
            }
            this.props.handleTab(e, tab, { from: 'openConfirmation', lineupObj: this.state.selectedTeams, FixturedConData: FixturedConData });
        }
        else {
            let contestListingPath = '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/contest-listing/' + this.state.CollectionData.collection_master_id + '/' + this.state.CollectionData.league_name + '-' + this.state.CollectionData.home + "-vs-" + this.state.CollectionData.away + "-" + dateformaturl;
            let CLPath = this.state.isSecIn ? contestListingPath.toLowerCase() + "?sgmty=" + btoa(SELECTED_GAMET) + '&sit=' + btoa(true) : contestListingPath.toLowerCase() + "?sgmty=" + btoa(SELECTED_GAMET);
            let selectedLineupID = this.state.selectedTeams && this.state.selectedTeams.length > 0 ? this.state.selectedTeams[0].lineup_master_id : '';
            this.props.history.push({ pathname: CLPath, state: { FixturedContest: this.state.CollectionData, LobyyData: this.state.CollectionData, from: 'MyTeams', lineup_master_id: selectedLineupID, activateTab: 0 } })
        }
    }
    cloneLineup(rootItem, teamItem, e) {
        const { userData } = this.props;
        const totalTeams = Number(userData.team) + Number(userData['2nd_team'])        
        e.stopPropagation();
        let urlData = rootItem;
        let dateformaturl = Utilities.getUtcToLocal(urlData.season_scheduled_date);
        dateformaturl = new Date(dateformaturl);
        let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
        let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
        dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();
        let homePlayerCount = 0;
        let awayPlayerCount = 0;
        this.getUserLineup(rootItem, teamItem).then((lineupData) => {
            if (lineupData != '') {
                let MasterData = lineupData;
                let lineupArr = lineupData.lineup;
                this.setState({
                    isPlayingAnnounced: lineupData.playing_announce
                })
                if (typeof lineupArr != 'undefined' && lineupArr.length > 0) {
                    lineupArr.map((lineupItem, lineupIndex) => {

                        if (lineupItem.team_abbreviation == urlData.home || lineupItem.team_abbr == urlData.home) {
                            homePlayerCount = homePlayerCount + 1;
                        }
                        else {
                            awayPlayerCount = awayPlayerCount + 1;
                        }
                    });
                }
                ls.set('home_player_count', homePlayerCount);
                ls.set('away_player_count', awayPlayerCount);
                // ls.set('Lineup_data', lineupArr);
                ls.set('showMyTeam', 1)
                teamItem['team_name'] = '';
                let lineupPath = '';
                if (urlData.home) {
                    lineupPath = '/lineup/' + urlData.home + "-vs-" + urlData.away + "-" + dateformaturl
                    this.props.history.push({
                        pathname: lineupPath.toLowerCase(),
                        state: {
                            SelectedLineup: lineupArr, MasterData: MasterData, LobyyData: { ...rootItem, totalTeams: totalTeams },
                            FixturedContest: rootItem, team: teamItem, from: 'editView', rootDataItem: rootItem,
                            isFromMyTeams: true, ifFromSwitchTeamModal: false, resetIndex: 1, isClone: true, teamitem: teamItem,
                            collection_master_id: teamItem.collection_master_id, current_sport: AppSelectedSport,
                            isSecIn: this.state.isSecIn, isPlayingAnnounced: this.state.isPlayingAnnounced
                        }
                    });
                }
                else {
                    let pathurl = Utilities.replaceAll(urlData.collection_name, ' ', '_').toLowerCase();
                    lineupPath = '/lineup/' + pathurl + "-" + dateformaturl
                    this.props.history.push({
                        pathname: lineupPath.toLowerCase(),
                        state: {
                            SelectedLineup: lineupArr, MasterData: MasterData, LobyyData: { ...rootItem, totalTeams: totalTeams },
                            FixturedContest: rootItem, team: teamItem, from: 'editView', rootDataItem: rootItem,
                            isFromMyTeams: true, ifFromSwitchTeamModal: false, resetIndex: 1, isClone: true,
                            teamitem: teamItem, collection_master_id: teamItem.collection_master_id, current_sport: AppSelectedSport,
                            isSecIn: this.state.isSecIn, isPlayingAnnounced: this.state.isPlayingAnnounced
                        }
                    });
                }
            }
        });
    }
    async getUserLineup(rootItem, teamItem) {
        let param = {
            "lineup_master_id": teamItem.lineup_master_id,
        }
        if (this.state.isSecIn && SELECTED_GAMET != GameType.MultiGame) {
            param['is_2nd_inning'] = 1
        }
        let responseJson = await getTeamDetails(param, rootItem.collection_master_id);
        let lineupData = '';

        if (responseJson.response_code == WSC.successCode) {
            lineupData = responseJson.data;

            this.setState({ team_count: responseJson.data.team_count }, () => {
            })
        }
        return lineupData;
    }
    openLineup(rootitem, contestItem, teamitem, isEdit, isFromtab, sideView, event) {
        if (event) {
            event.stopPropagation();
            event.preventDefault()
        }
        const { isPlayingAnnounced } = this.state;
        this.setState({
            sideView: sideView,
            fieldViewRightData: teamitem,
            contestItem: contestItem,
            rootitem: rootitem,
            updateTeamDetails: new Date().valueOf()
        })
        let urlData = rootitem;
        urlData = { ...urlData, playing_announce: urlData.match_list[0].playing_announce }
        let dateformaturl = Utilities.getUtcToLocal(urlData.season_scheduled_date);
        dateformaturl = new Date(dateformaturl);
        let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
        let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
        dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();
        let lineupPath = '';
        ls.set('showMyTeam', 1)
        if (sideView == false || isEdit == true) {
            if (isEdit == false) {
                if (urlData.home) {
                    let fieldViewPath = '/field-view/' + urlData.home + "-vs-" + urlData.away + "-" + dateformaturl
                    this.props.history.push({ pathname: fieldViewPath.toLowerCase(), state: { team: teamitem, contestItem: contestItem, rootitem: rootitem, isEdit: isEdit, from: 'MyContest', isFromtab: isFromtab, isFromMyTeams: true, FixturedContest: contestItem, LobyyData: rootitem, resetIndex: 1, isPlayingAnnounced: rootitem.playing_announce || isPlayingAnnounced, team_count: this.state.team_count, isSecIn: this.state.isSecIn, TotalSalary: 100 } });
                }
                else {
                    let pathurl = Utilities.replaceAll(urlData.collection_name, ' ', '_');
                    let fieldViewPath = '/field-view/' + pathurl + "-" + dateformaturl
                    this.props.history.push({ pathname: fieldViewPath.toLowerCase(), state: { team: teamitem, contestItem: contestItem, rootitem: rootitem, isEdit: isEdit, from: 'MyContest', isFromtab: isFromtab, isFromMyTeams: true, FixturedContest: contestItem, LobyyData: rootitem, resetIndex: 1, isPlayingAnnounced: rootitem.playing_announce || isPlayingAnnounced, isSecIn: this.state.isSecIn, TotalSalary: 100 } });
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
                this.props.history.push({ pathname: lineupPath.toLowerCase(), state: { SelectedLineup: this.state.lineupArr, MasterData: this.state.MasterData, LobyyData: _isEmpty(this.state.LobyyData) ? urlData : this.state.LobyyData, FixturedContest: this.state.myContestData, team: this.state.TeamMyContestData, from: 'editView', rootDataItem: urlData, isFromMyTeams: this.state.isFromMyTeams ? this.state.isFromMyTeams : isEdit, ifFromSwitchTeamModal: this.state.ifFromSwitchTeamModal, resetIndex: 1, teamitem: teamitem, collection_master_id: contestItem.collection_master_id, league_id: contestItem.league_id, current_sport: AppSelectedSport, isSecIn: this.state.isSecIn, isPlayingAnnounced: rootitem.playing_announce } });
            }
            else {
                let pathurl = Utilities.replaceAll(urlData.collection_name, ' ', '_');
                lineupPath = '/lineup/' + pathurl + "-" + dateformaturl
                this.props.history.push({ pathname: lineupPath.toLowerCase(), state: { SelectedLineup: this.state.lineupArr, MasterData: this.state.MasterData, LobyyData: _isEmpty(this.state.LobyyData) ? urlData : this.state.LobyyData, FixturedContest: this.state.myContestData, team: this.state.TeamMyContestData, from: 'editView', rootDataItem: this.state.rootDataItem, isFromMyTeams: true, ifFromSwitchTeamModal: this.state.ifFromSwitchTeamModal, resetIndex: 1, teamitem: teamitem, collection_master_id: contestItem.collection_master_id, league_id: contestItem.league_id, current_sport: AppSelectedSport, isSecIn: this.state.isSecIn, isPlayingAnnounced: rootitem.playing_announce } });
            }
        }
    }
    onSelectTeam = (e, item) => {
        e.stopPropagation()
        const tmpArray = this.state.selectedTeams;
        const multiEntry = this.props.FixturedConData ? this.props.FixturedConData.multiple_lineup : 0
        const totalJndCount = this.state.joinIds ? this.state.joinIds.length : 0
        const FinalEntryCount = parseInt(multiEntry) - parseInt(totalJndCount)
        if (Utilities.getMasterData().a_mt == 1 && FinalEntryCount > 1) {
            if (tmpArray.includes(item)) {
                const idx = tmpArray.indexOf(item);
                if (idx > -1) {
                    tmpArray.splice(idx, 1);
                }
            } else {
                tmpArray.push(item)
            }
            this.setState({ selectedTeams: tmpArray })
        } else {
            if (tmpArray.length == 1 && tmpArray[0].lineup_master_id == item.lineup_master_id) {
                this.setState({ selectedTeams: [] })
            } else {
                this.setState({ selectedTeams: [] }, () => {
                    this.setState({ selectedTeams: [item] })
                })
            }
        }
    }
    onAllSelect = (e) => {
        e.stopPropagation();
        e.preventDefault();
        if (this.state.selectedTeams.length === this.state.TeamsList.length) {
            this.setState({
                selectedTeams: []
            })
        } else {
            const tmpArray = [];
            _Map(this.state.TeamsList, (item) => {
                tmpArray.push(item)
            })
            this.setState({
                selectedTeams: tmpArray
            })
        }
    }
    openRosterCollection = (CollectionData, item, e) => {
        e.stopPropagation(); ls.set('showMyTeam', 1)
        this.props.history.push({
            pathname: `/booster-collection/${CollectionData.collection_master_id}/${Utilities.getSelectedSportsForUrl().toLowerCase()}/${item.lineup_master_id ? item.lineup_master_id : '0'}`
            , state: { LobyyData: this.props.LobyyData, FixturedContest: this.state.myContestData, team_name: item.team_name, isFromFlow: "MyTeams", isFromMyTeams: true, booster_id: item.booster_id, direct: true, ifFromSwitchTeamModal: false, collection_master_id: CollectionData.collection_master_id }
        })
    }
    goToBench = (CollectionData, item, e, addEditText) => {
        e.stopPropagation();
        let urlData = CollectionData;
        let dateformaturl = Utilities.getUtcToLocal(urlData.season_scheduled_date);
        dateformaturl = new Date(dateformaturl);
        let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
        let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
        dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();
        let pathurl = Utilities.replaceAll(urlData.collection_name, ' ', '_').toLowerCase();
        let CMID = CollectionData.collection_master_id ? CollectionData.collection_master_id : item.collection_master_id;
        let benchPath = '/bench-selection/' + item.lineup_master_id + '/' + CMID + '/' + pathurl + "-" + dateformaturl;
        ls.set('showMyTeam', 1)
        this.props.history.push({
            pathname: benchPath, state: { from: 'MyContest', LobyyData: CollectionData, FixturedContest: item, sports_id: AppSelectedSport, teamName: item.team_name, collection_master_id: CMID, MasterData: this.state.MasterData, selLineupArr: this.state.lineupArr, allRosterList: this.state.allRosterList, lineupMasterdId: item.lineup_master_id, isFrom: 'MyContest', isFromMyTeams: this.state.isFromMyTeams, TeamMyContestData: item, isSecIn: this.state.isSecIn, isBenchUC: true, isPlayingAnnounced: this.state.isPlayingAnnounced, isEditView: true }
        });
    }
    goToPerFectLineup = (e) => {
        e.stopPropagation();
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
    goToPreviousTeam = (e) => {
        e.stopPropagation();
        e.preventDefault();
        this.props.history.push({
            pathname: `/${AppSelectedSport}/previous-teams/${this.props.LobyyData.collection_master_id}`,
            state: { LobyyData: this.props.LobyyData, FixturedConData: this.props.FixturedConData, TeamsList: this.state.TeamsList, userData: this.props.userData, myTeamCount: this.state.myTeamCount, isTeamSelection: this.state.isTeamSelection, weekGame: this.props.isWeekGame, weekId: this.props.weekId, isSecIn: this.props.isSecIn, isPlayingAnnounced: this.props.isPlayingAnnounced }
        })
    }
    MyTeamView = ({ item, index, joinedTeam }) => {
        const {
            CollectionData,
            isBenchEnable,
            windowWidth,
            isDFSMulti
        } = this.state;
        let showDfsMulti = isDFSMulti && CollectionData && CollectionData.season_game_count > 1 ? true : false;
        let is_tour_game = this.props.LobyyData && this.props.LobyyData.is_tour_game == 1 ? true : false
        let isPlayingAnnounced = this.props.LobyyData.playing_announce;
        let boosterid = this.props.LobyyData && this.props.LobyyData.booster ? this.props.LobyyData.booster : item.booster;
        let isBoosterEnable = !showDfsMulti && !this.state.isSecIn && Utilities.getMasterData().booster == 1 && boosterid && boosterid != '' && item.booster_id && parseInt(item.booster_id) == 0;
        let showBooster = !showDfsMulti && Utilities.getMasterData().booster == 1 && boosterid && boosterid != '' && !this.state.isSecIn;
        let showBench = (!showDfsMulti && isBenchEnable && !this.state.isSecIn && SELECTED_GAMET == GameType.DFS) ? true : false;
        let showBenchErr = !showDfsMulti && isBenchEnable && !this.state.isSecIn && SELECTED_GAMET == GameType.DFS && isPlayingAnnounced != 1 && item.bench_applied != 1 && !is_tour_game;
        const multiEntry = this.props.FixturedConData ? this.props.FixturedConData.multiple_lineup : 0
        const totalJndCount = this.state.joinIds ? this.state.joinIds.length : 0
        const FinalEntryCount = parseInt(multiEntry) - parseInt(totalJndCount)
        let hide_bench = AppSelectedSport==SportsIDs.rugby? true : false
        if (this.state.isTeamSelection) {
            return <MyTeamItem
                isAlreadyAdded={joinedTeam} index={0} LobbyData={this.props.LobyyData} activeTab={0} item={item} onSelectTeam={(e, item) => { this.onSelectTeam(e, item) }}
                goToPreview={(item, e) => { }}
                selectedTeams={this.state.selectedTeams}
                FixturedConData={this.props.FixturedConData}
                FinalEntryCount={FinalEntryCount}
                showDfsMulti={showDfsMulti}
            />
        }
        return (
            <li className={`cricjam-my-team-list-item ${isResponsiveModule(1)}` + (this.state.selectedTeams.includes(item) ? ' selected ' : '') + (SELECTED_GAMET == GameType.DFS && item.lineup_out && item.lineup_out != 0 ? " linup-out-team" : "")} key={item + index}>
                {
                    SELECTED_GAMET == GameType.DFS && !_isUndefined(item.lineup_out) && item.lineup_out != 0 &&
                    <div className="lineup-count"> <span></span> {item.lineup_out} {AppLabels.PLYR_NOT_ANN_LNUP}</div>
                }
                {(((!is_tour_game) && !showDfsMulti && !hide_bench) &&
                    showBench == 1) &&
                    <div className='team-backup-strip'>
                        <div className='team-backup-lf'>
                            <LazyImage className='bk-icon' src={Images.BACKUP_NEW_IMAGE} />
                            {item.bench_applied == 0 ?
                                <div className='add-bkup-txt fghfg' onClick={(e) => this.goToBench(CollectionData, item, e, "add")} >{AppLabels.AddUpTo + ' '}
                                    <span className='bckup-cnt bkbld'>{AppLabels.SixBackup + ' '}</span> {AppLabels.InYourTeam}</div>
                                : <div className='add-bkup-txt ghhhhh'><span className='bckup-cnt bkbld'>{item.bench_applied + ' '}{AppLabels.BACKUPS + ' '}</span><Trans>added</Trans> </div>
                            }
                        </div>
                        <div className='editwrp' onClick={(e) => this.goToBench(CollectionData, item, e, 'edit')}>
                            <span className='edit'> {item.bench_applied == 0 ? 'Add' : <>{AL.EDIT}</>}</span>
                            <i className='icon-nextArrow1' />
                        </div>
                    </div>
                }
                <div {...{
                    className: `my-team-card-sm ${(isBoosterEnable || showBenchErr) ? ' no-booster' : ''} ${(this.state.selectedTeams.includes(item) ? ' selected' : '')} ${(SELECTED_GAMET == GameType.DFS ? " new-view" : "")} ${(AppSelectedSport == SportsIDs.rugby ? " rugby-view" : "")}`
                }} onClick={(e) => { SELECTED_GAMET == GameType.DFS && this.openLineup(CollectionData, CollectionData, item, '', false, windowWidth > 991 ? true : false, e) }}>
                    {
                        (((!is_tour_game || (is_tour_game && AppSelectedSport == SportsIDs.MOTORSPORTS))) && ((item.c_data && item.c_data.name) && (item.vc_data && item.vc_data.name)) && !showDfsMulti) &&
                        <div className="my-team-header">
                            <>
                                {isPlayingAnnounced == 1 && (item.subs_count > 0 || item.playing_unannounce_count > 0) && !this.state.isSecIn &&  <div className='fr-div'>
                                    {
                                        isPlayingAnnounced == 1 &&
                                        <>
                                            {!this.state.isSecIn && item.playing_unannounce_count > 0 && <div className={`unacc-txt ${item.subs_count == 0 ? 'noline' :'' } `}><div className='ellipse-view' /> {item.playing_unannounce_count} {AppLabels.Players_Unannounced}</div>}
                                            {item.subs_count > 0 && !this.state.isSecIn && <div className='subti-txt'>{item.subs_count} {AppLabels.Player_Substitute}</div>}
                                        </>
                                    }
                                </div>}
                                {(item.subs_count == 0 && item.playing_unannounce_count == 0) && !this.state.isSecIn && 
                                    <div style={{height:30}}></div>
                                }
                            </>
                        </div>}
                    {
                        false
                        &&
                        <div className="my-team-header">
                            <div className='tm-nm tm-nm-multi-text'>{item.team_name}</div>
                            <div className='d-flex-r team-edit-icon-r'>
                                {!is_tour_game && (this.state.TotalTeam && this.state.TotalTeam.length < parseInt(Utilities.getMasterData().a_teams)) && showBench && <i className="icon-bench-ic-my-team black-theme" onClick={(e) => this.goToBench(CollectionData, item, e)} />}
                                {!((!is_tour_game || (is_tour_game && AppSelectedSport == SportsIDs.MOTORSPORTS)) && (item.c_data.name && item.vc_data.name)) && (this.state.TotalTeam && this.state.TotalTeam.length < parseInt(Utilities.getMasterData().a_teams)) &&
                                    <i id='clone-button' title="Clone this team" className="icon-copy-ic icn-action" onClick={(e) => this.cloneLineup(CollectionData, item, e)} />
                                }
                                {!((!is_tour_game || (is_tour_game && AppSelectedSport == SportsIDs.MOTORSPORTS)) && (item.c_data.name && item.vc_data.name)) && <>
                                    {
                                        (showBooster) ?
                                            <Dropdown id="dropdown-custom-1" className="more-option-dp" onClick={(e) => e.stopPropagation()}>
                                                <Dropdown.Toggle>
                                                    <i className="icon-more-large icn-action" />
                                                </Dropdown.Toggle>
                                                <Dropdown.Menu className="super-colors">
                                                    {
                                                        showBooster &&
                                                        <MenuItem eventKey="2" onClick={(e) => this.openRosterCollection(CollectionData, item, e)}>
                                                            <i className="icon-booster"></i>
                                                            <span className='fs8'>
                                                                {AppLabels.BOOSTERS}
                                                            </span>
                                                        </MenuItem>
                                                    }
                                                    <MenuItem eventKey="3" onClick={(e) => this.openLineup(CollectionData, CollectionData, item, true, null, false, e)}>
                                                        <i className="icon-edit-line"></i>
                                                        <span className='fs8'>{AppLabels.EDIT}</span>
                                                    </MenuItem>
                                                </Dropdown.Menu>
                                            </Dropdown>
                                            :
                                            <i title="Edit this team" className="icon-edit-line black-theme" onClick={(e) => this.openLineup(CollectionData, CollectionData, item, true, null, false, e)} />
                                    }
                                </>}
                                <i className='icon-nextArrow1' />
                            </div>
                        </div>
                    }
                    {
                        (!is_tour_game || (is_tour_game && AppSelectedSport == SportsIDs.MOTORSPORTS)) && (item.c_data.name || item.vc_data.name) ?

                            <div className={`my-team-middle-parent ${AppSelectedSport == SportsIDs.tennis ? ' tenis-bg ' : ''}  ${AppSelectedSport == SportsIDs.MOTORSPORTS ? 'motorsports-team' : ''} ${is_tour_game ? "is_tour_game" : ""}`}>
                                <div className='inn-mdl'>
                                    <div className='tm-nm'>{item.team_name}</div>
                                    <div className='div-scnd'>
                                        {item.is_pl_team == 1 &&
                                            <LazyImage onClick={(e) => this.goToPerFectLineup(e)} src={Images.PL_LOGO} alt="" className='icn-action pl-logo' />
                                        }
                                        {
                                            (showBooster) ?
                                                <Dropdown id="dropdown-custom-1" className="more-option-dp" onClick={(e) => e.stopPropagation()}>
                                                    <Dropdown.Toggle>
                                                        <i className="icon-more-large icn-action" />
                                                    </Dropdown.Toggle>
                                                    <Dropdown.Menu className="super-colors">
                                                        {
                                                            showBooster &&
                                                            <MenuItem eventKey="2" onClick={(e) => this.openRosterCollection(CollectionData, item, e)}>
                                                                <i className="icon-booster"></i>
                                                                <span className='fs8'>
                                                                    {AppLabels.BOOSTERS}
                                                                </span>
                                                            </MenuItem>
                                                        }
                                                        <MenuItem eventKey="3" onClick={(e) => this.openLineup(CollectionData, CollectionData, item, true, null, false, e)}>
                                                            <i className="icon-edit-line"></i>
                                                            <span className='fs8'>{AppLabels.EDIT}</span>
                                                        </MenuItem>
                                                    </Dropdown.Menu>
                                                </Dropdown>
                                                :
                                                <i title="Edit this team" className="icon-edit-line icn-action" onClick={(e) => this.openLineup(CollectionData, CollectionData, item, true, null, false, e)} />
                                        }
                                        {showBench && (!showDfsMulti && !is_tour_game && !hide_bench) && <i className="icon-bench-ic-my-team" onClick={(e) => this.goToBench(CollectionData, item, e)} />}
                                        {(this.state.TotalTeam && this.state.TotalTeam.length < parseInt(Utilities.getMasterData().a_teams)) &&
                                            <i id='clone-button' title="Clone this team" className="icon-copy-ic icn-action" onClick={(e) => this.cloneLineup(CollectionData, item, e)} />
                                        }
                                    </div>
                                </div>
                                <div className='tposi-with-my-team'>
                                    <div className='team-posi-lf'>
                                        {AppSelectedSport == SportsIDs.MOTORSPORTS &&
                                            <div className='team-ct team-motor-ct'>
                                                {AppLabels.PLAYERS}
                                                <span className='ply-count'>
                                                    {Object.values(item.position).reduce((acc, val) => acc + Number(val), 0)}
                                                </span>
                                           </div>
                                        }                                                             {
                                            (!showDfsMulti && !is_tour_game) &&
                                            <>
                                                <div className='team-ct'>
                                                    {CollectionData && CollectionData.match_list && CollectionData.match_list[0] ? CollectionData.match_list[0].home : CollectionData.home}
                                                    <span className='ply-count'>
                                                        {item.team[CollectionData && CollectionData.match_list && CollectionData.match_list[0] ? CollectionData.match_list[0].home : CollectionData.home]}
                                                    </span>
                                                </div>
                                                <div className='team-ct'>
                                                    {CollectionData && CollectionData.match_list && CollectionData.match_list[0] ? CollectionData.match_list[0].away : CollectionData.away}
                                                    <span className='ply-count'>
                                                        {item.team[CollectionData && CollectionData.match_list && CollectionData.match_list[0] ? CollectionData.match_list[0].away : CollectionData.away]}
                                                    </span>
                                                </div>
                                            </>
                                        }
                                    </div>
                                    <div {...{ className: `my-team-rt ${AppSelectedSport == SportsIDs.MOTORSPORTS ? 'motorsports' : ''}` }}>
                                        {!_isEmpty(item.c_data) && <div className="cvc-block">
                                            <div className="image-container">
                                                <LazyImage className="player-image" alt="" src={Utilities.playerJersyURL(item.c_data.jersey)} />
                                                <span className="player-post captain">{is_tour_game ? 'T' : AppLabels.C}</span>
                                            </div>
                                            <div className="player-name-container">
                                                <div className="player-name player-name-vc"><span className='nowrap'>{item.c_data.name}</span></div>
                                            </div>
                                        </div>}
                                        {AppSelectedSport != SportsIDs.MOTORSPORTS && !_isEmpty(item.vc_data) &&   <div className="cvc-block">
                                            <div className="image-container">
                                                <LazyImage className="player-image" alt="" src={Utilities.playerJersyURL(item.vc_data.jersey)} />
                                                {
                                                    !is_tour_game &&
                                                    <span className="player-post vice-captain">{AppLabels.VC}</span>
                                                }
                                            </div>
                                            <div className="player-name-container">
                                                <div className="player-name"><span className='nowrap'>{item.vc_data.name}</span></div>
                                            </div>
                                        </div>}
                                    </div>
                                </div>
                                <div className='plyr-count-wrp-bttm'>
                                    <div className={`team-posi-list ${AppSelectedSport == SportsIDs.rugby ? 'sportsrugby' : ''}`}>
                                        {
                                            item.position &&
                                            <>
                                                {Object.entries(item.position).map(([key, value]) => {
                                                    return (
                                                        <div>
                                                            {AppSelectedSport == SportsIDs.MOTORSPORTS ?
                                                             key == "DR" ? <Trans>Driver</Trans> : key == "CR" ? <Trans>Constructor</Trans> : '' 
                                                            : key}
                                                            <span className='val'>{value}</span>
                                                        </div>
                                                    );
                                                })}
                                            </>
                                        }
                                    </div>
                                </div>
                            </div>
                            :
                            <div className={`my-team-tennis-player-bottom my-team-only ${AppSelectedSport == SportsIDs.tennis ? ' tenis-bg ' : ''} ${AppSelectedSport == SportsIDs.MOTORSPORTS ? ' motorsport-bg ' : ''}`}>
                                <div className='inn-mdl'>
                                    <div className='tm-nm'>{item.team_name}</div>
                                    <div className='div-scnd'>
                                        {item.is_pl_team == 1 &&
                                            <LazyImage onClick={(e) => this.goToPerFectLineup(e)} src={Images.PL_LOGO} alt="" className='icn-action pl-logo' />
                                        }
                                        {
                                            (showBooster) ?
                                                <Dropdown id="dropdown-custom-1" className="more-option-dp" onClick={(e) => e.stopPropagation()}>
                                                    <Dropdown.Toggle>
                                                        <i className="icon-more-large icn-action" />
                                                    </Dropdown.Toggle>
                                                    <Dropdown.Menu className="super-colors">
                                                        {
                                                            showBooster &&
                                                            <MenuItem eventKey="2" onClick={(e) => this.openRosterCollection(CollectionData, item, e)}>
                                                                <i className="icon-booster"></i>
                                                                <span className='fs8'>
                                                                    {AppLabels.BOOSTERS}
                                                                </span>
                                                            </MenuItem>
                                                        }
                                                        <MenuItem eventKey="3" onClick={(e) => this.openLineup(CollectionData, CollectionData, item, true, null, false, e)}>
                                                            <i className="icon-edit-line"></i>
                                                            <span className='fs8'>{AppLabels.EDIT}</span>
                                                        </MenuItem>
                                                    </Dropdown.Menu>
                                                </Dropdown>
                                                :
                                                <i title="Edit this team" className="icon-edit-line icn-action" onClick={(e) => this.openLineup(CollectionData, CollectionData, item, true, null, false, e)} />
                                        }
                                        {showBench && (!showDfsMulti && !is_tour_game && !hide_bench) &&
                                        <i className="icon-bench-ic-my-team" onClick={(e) => this.goToBench(CollectionData, item, e)} />}
                                        {(this.state.TotalTeam && this.state.TotalTeam.length < parseInt(Utilities.getMasterData().a_teams)) &&
                                            <i id='clone-button' title="Clone this team" className="icon-copy-ic icn-action" onClick={(e) => this.cloneLineup(CollectionData, item, e)} />
                                        }
                                    </div>
                                </div>
                                <div className={`tennis-player-list ${AppSelectedSport == SportsIDs.tennis ? ' tenis-bg ' : ''} ${AppSelectedSport == SportsIDs.MOTORSPORTS ? ' motorsport-bg ' : ''}`}>
                                    {
                                        (item.c_data.name) &&
                                        <div className='pl-name cap'> <span className="captain-icon cptn">{AppLabels.C}</span> {item.c_data.name}</div>
                                    }
                                    {
                                        (AppSelectedSport != SportsIDs.tennis && item.vc_data.name) &&
                                        <div className='pl-name cap'> <span className="captain-icon vc">{AppLabels.VC}</span> {item.vc_data.name}</div>
                                    }
                                    {
                                        _Map(item.other_pl.slice(0,
                                            ((item.c_data && !_isEmpty(item.c_data) && item.c_data.name) ?
                                                ((item.vc_data && !_isEmpty(item.vc_data) && item.vc_data.name) ? 0 : 1)
                                                : 2)

                                        ), (obj, i) => {
                                            const isLastIndex = i === (item.other_pl.slice(0,
                                                ((item.c_data && !_isEmpty(item.c_data) && item.c_data.name) ?
                                                    ((item.vc_data && !_isEmpty(item.vc_data) && item.vc_data.name) ? 0 : 1)
                                                    : 2)

                                            )).length - 1;
                                            return (
                                                <div key={i} {...{ className: `pl-name ${isLastIndex ? 'last' : ''}` }}>{obj}</div>
                                            )
                                        })
                                    }
                                    {
                                        item.other_pl.length > (
                                            (item.c_data && !_isEmpty(item.c_data) && item.c_data.name) ?
                                                ((item.vc_data && !_isEmpty(item.vc_data) && item.vc_data.name) ? 0 : 1)
                                                :
                                                2
                                        )
                                        &&
                                        <OverlayTrigger rootClose trigger={['hover']} placement="bottom" overlay={
                                            <Tooltip id={`tooltip_${index}`}
                                                className="pl-remains">
                                                {
                                                    _Map(item.other_pl.slice((item.c_data && !_isEmpty(item.c_data) && item.c_data.name) ?
                                                        ((item.vc_data && !_isEmpty(item.vc_data) && item.vc_data.name) ? 0 : 1)
                                                        : 2), (_obj, j) => {
                                                            return (
                                                                <div>{_obj}</div>
                                                            )
                                                        })
                                                }
                                            </Tooltip>
                                        }>
                                            <div className='pl-name last more'>
                                                &  <span className='underline'>  {item.other_pl.slice((item.c_data && !_isEmpty(item.c_data) && item.c_data.name) ?
                                                    ((item.vc_data && !_isEmpty(item.vc_data) && item.vc_data.name) ? 0 : 1)
                                                    : 2).length} {AppLabels.MORE}</span>
                                            </div>
                                        </OverlayTrigger>
                                    }
                                </div>
                            </div>
                    }
                    {
                        <div {...{ className: `my-team-footer ${AppSelectedSport == SportsIDs.MOTORSPORTS ? '' : ''}` }}>
                            <div className="subtitile">{AppLabels.CONTEST_JOINED}: <span className='subbld'>{item.total_joined}</span></div>
                            {Utilities.getMasterData().a_free_to_play == 0 && 
                            <>
                            {(item.total_entry_fee > 0 || item.coin_entry_fee > 0) && <div className="subtitile">{AppLabels.INVESTED}: 
                                {item.total_entry_fee > 0 && <span className='subbld'>{Utilities.getMasterData().currency_code + formatEntryFee(item.total_entry_fee)}</span>}
                                {item.coin_entry_fee > 0 && <span className='subbld'> {item.total_entry_fee > 0 ? "|" : ''} <LazyImage src={Images.IC_COIN} width="14px" height="14px" alt=""/> {formatEntryFee(item.coin_entry_fee)}</span>  }
                                </div>}
                            </>
                            }
                        </div>
                    }
                </div>
            </li>
        )
    }
    isAllTeamJoined = () => {   
        return (this.state.TeamsList.length == 0);
    }
    isAllowToJoin = () => {
        const multiEntry = this.props.FixturedConData ? this.props.FixturedConData.multiple_lineup : 0
        const totalJndCount = this.state.joinIds ? this.state.joinIds.length : 0
        const FinalEntryCount = parseInt(multiEntry) - parseInt(totalJndCount)
        return FinalEntryCount >= this.state.TeamsList.length;
    }
    render() {
        const {
            CollectionData,
            ShimmerList,
            isDFSMulti,
            isTeamSelection
        } = this.state;
        let showDfsMulti = isDFSMulti && CollectionData && CollectionData.season_game_count > 1 ? true : false;
        let isPlayingAnnounced = this.props.LobyyData && this.props.LobyyData.playing_announce;
        const multiEntry = this.props.FixturedConData ? this.props.FixturedConData.multiple_lineup : 0
        const totalJndCount = this.state.joinIds ? this.state.joinIds.length : 0
        let isH2h = this.props.LobyyData && this.props.LobyyData.is_h2h_join == "1" ? true : false;
        const FinalEntryCount = isH2h ? "1" : parseInt(multiEntry) - parseInt(totalJndCount)
        return (
            <div className={`web-container account-wrapper ${isTeamSelection ? 'my-team-root' : ''} my-team-root-new web-container-fixed ${isResponsiveModule(1)}`} >
                {!isTeamSelection && <div className={`my-team-stadium-background-view ${isResponsiveModule(1)}`} />}
                <div className={`webcontainer-inner-teams bg-white-my-contest ${this.state.TeamsList.length == 0 ? "no-data" : ''} ${isResponsiveModule(1)}`}>
                    {
                        (SELECTED_GAMET == GameType.DFS && Utilities.getMasterData().a_guru == '1' && AppSelectedSport == 7 && !this.state.isSecIn && !showDfsMulti) && this.props.LobyyData && this.props.LobyyData.is_dm != 1 &&
                        <div className="guru-pl-container">
                            <div className="you-can-also-try-our">{AppLabels.EXCITING_TOOL_MEESAGE}</div>
                            <div onClick={(e) => this.goToPerFectLineup(e)} className='inner-container'>
                                <div className='top-row'>
                                    <LazyImage src={Images.PL_LOGO} className='img-icon'/>

                                    <div className='text-pl-conatiner'>
                                        <div className='try'>{AppLabels.TRY}</div>
                                        <div className='pl-text'>{AppLabels.PERFECT_LINEUP_BOLD}</div>
                                        <div className='pl-app'>{AppLabels.APP}</div>
                                    </div>
                                </div>
                                <div className='an-a-i-brain-that-he'>{AppLabels.AI_BRAIN_TEXT}</div>
                            </div>
                        </div>
                    }
                    {
                        this.state.isTeamSelection && (Utilities.getMasterData().a_mt == 1 && this.state.TeamsList.length >= 1) &&
                        <div className={`reverse-heading justify-content-end ${isResponsiveModule(1)}` + (this.state.TeamsList.length > 0 ? ' select-all' : '')}>
                            <span className='upto-txt'>{AppLabels.YOU_CAN_ENTER_WITH_UP_TO} {FinalEntryCount} {FinalEntryCount == 1 ? AppLabels.TEAM : AppLabels.TEAMS}</span>
                            <Button className={`reverse-heading-btn btn-rounded`} onClick={() => this.openContestListing()} disabled={!(this.state.selectedTeams && this.state.selectedTeams.length > 0)}>
                                {this.state.isSecIn ? AppLabels.JOIN_SEC_INNING_TEAM : AppLabels.JOIN_CONTEST}
                                {this.state.selectedTeams.length > 1 && <span >{" "}({AppLabels.WITH1 + " " + this.state.selectedTeams.length + " " + AppLabels.WITH2})</span>}
                            </Button>
                        </div>
                    }
                    {(Utilities.getMasterData().a_mt == 1 && this.state.TeamsList.length >= 1) && this.state.isTeamSelection &&
                        <div className={`my-info-team-header ${isResponsiveModule(1)}`}>
                            <span className='upto-txt'>{AppLabels.YOU_CAN_ENTER_WITH_UP_TO} {FinalEntryCount} {FinalEntryCount == 1 ? AppLabels.TEAM : AppLabels.TEAMS}</span>
                            <div>
                                <span className={`my-team-txt ${isResponsiveModule(1)}`}>{`${AppLabels.MY_TEAM_CAP}: ${this.state.TeamsList.length}`}</span>
                                <Button
                                    disabled={(!(this.state.selectedTeams && this.state.selectedTeams.length > 0) || this.isAllTeamJoined())}
                                    onClick={(e) => this.openContestListing(e)}
                                    className="dsk-join-button">
                                    {AppLabels.JOIN}
                                </Button>
                            </div>
                        </div>}
                    {!this.isAllTeamJoined() && Utilities.getMasterData().a_mt == 1 && this.state.isTeamSelection && FinalEntryCount > 1 &&
                        <div className={`select-all-heading-container ${isResponsiveModule(1)}`}>
                            <div className='select-all-text'>
                                {(AppLabels.SELECT + " " + AppLabels.ALL).toLowerCase() + " " + "(" + this.state.TeamsList.length + ")"}</div>
                            <div onClick={(e) => this.onAllSelect(e)} className={`all-select-team-checkbox ${this.isAllowToJoin() ? '' : ' dissabled '}` + (this.state.selectedTeams.length === this.state.TeamsList.length ? ' selected' : '')}>
                                <i className="icon-tick-ic" />
                            </div>
                        </div>
                    }
                    {
                       window.innerWidth < 550 && this.props.isWeekGame > 1 &&
                        <div className="previous-team-button" onClick={(e) => this.goToPreviousTeam(e)}>
                            <span className="d-flex align-items-center">
                            <LazyImage src={Images.PREVIOUS_TEAM} alt="" className="previous-team-image" />
                            <div className="ml-3">{AppLabels.YOUR_PREVIOUS_TEAM}</div>
                            </span>
                            <LazyImage src={Images.PREVIOUS_TEAM_ARROW} alt="" className="previous-team-arrow" />
                        </div>
                    }
                    <ul className={`transaction-list transaction-class-scroll no-height ${isResponsiveModule(1)} ${this.state.isTeamSelection ? ` team-selection-view  ${isResponsiveModule(1)}` : ''}`} id="test">
                        {this.state.isTeamSelection ?
                            <div className='my-team-flex-wrapper'>
                                {
                                    this.state.TeamsList && this.state.TeamsList.map((item, index) => {
                                        return this.MyTeamView({ item, index })
                                    })
                                }
                            </div> :
                            <>
                                {
                                    this.state.TeamsList && this.state.TeamsList.map((item, index) => {
                                        return this.MyTeamView({ item, index })
                                    })
                                }
                            </>
                        }
                        {this.state.isTeamSelection && this.state.JoindWithTeams && this.state.JoindWithTeams.length > 0 &&
                            <div className={`alrdy-txt ${isResponsiveModule(1)}`}>{AppLabels.ALREADY_JOINED}</div>}
                        <div className='my-team-flex-wrapper'>
                            {this.state.JoindWithTeams && this.state.JoindWithTeams.length > 0 &&
                                <>
                                    {
                                        this.state.JoindWithTeams && this.state.JoindWithTeams.map((item, index) => {
                                            return this.MyTeamView({ item, index, joinedTeam: true })
                                        })
                                    }
                                </>
                            }
                        </div>
                        {
                            this.state.isViewAllShown &&
                            <MyTeamViewAllModal CollectionData={CollectionData} openTeam={this.state.openTeam} isViewAllShown={this.state.isViewAllShown} onViewAllHide={this.onViewAllHide} />
                        }
                        {
                            this.state.TeamsList.length == 0 && this.state.isLoaderShow &&
                            ShimmerList.map((item, index) => {
                                return (
                                    <Shimmer key={index} index={index} />
                                )
                            })
                        }

                        {this.state.sideView &&
                            <FieldViewRight
                                SelectedLineup={this.state.lineupArr ? this.state.lineupArr : []}
                                MasterData={this.state.MasterData}
                                LobyyData={this.props.LobyyData}
                                FixturedContest={this.state.FixturedContest}
                                isFrom={this.state.isFrom}
                                from={'MyContest'}
                                isFromtab={this.state.isFromtab}
                                isFromUpcoming={true}
                                rootDataItem={this.state.rootDataItem}
                                team={this.state.fieldViewRightData}
                                team_name={this.state.teamName}
                                resetIndex={1}
                                TeamMyContestData={this.state.fieldViewRightData}
                                isFromMyTeams={true}
                                ifFromSwitchTeamModal={this.state.ifFromSwitchTeamModal}
                                rootitem={this.state.rootitem}
                                sideViewHide={this.sideViewHide}
                                isPlayingAnnounced={isPlayingAnnounced}
                                isSecIn={this.state.isSecIn}
                                team_count={this.state.team_count}
                                updateTeamDetails={this.state.updateTeamDetails}
                                history={this.props.history}
                                TotalSalary={100}
                                second_inning_enable={this.props.LobyyData.second_innings_enable}
                                contestItem={this.state.contestItem}
                                showDFSMulti={this.props.LobyyData && this.props.LobyyData.season_game_count > 1 ? true : false}
                            />
                        }
                    </ul>
                    {
                        this.state.TeamsList.length == 0 && !this.state.isLoaderShow &&
                        <NoDataView
                            BG_IMAGE={Images.no_data_bg_image}
                            CENTER_IMAGE={DARK_THEME_ENABLE ? Images.DT_BRAND_LOGO_FULL : Images.NO_DATA_VIEW}
                            MESSAGE_1={<Trans>You haven’t created a team yet!</Trans>}
                            MESSAGE_3={<Trans>The first step to winning starts here.</Trans>}
                            BUTTON_TEXT={<><i className='icon-plus-circled' /> <Trans>Create Team</Trans></>}
                            onClick={() => this.createLineup(this.state.CollectionData)}
                        />
                    }
                </div>
                {this.state.isTeamSelection && <div className={`joining-bottom-view ${isResponsiveModule(1)}`}>
                    <div className='left-bm'>
                        <span className='text'>{AppLabels.JOIN_WITH}</span>
                        <span className='text'><b>{this.state.selectedTeams.length == 0 ? '-' : this.state.selectedTeams.length + " " + (this.state.selectedTeams.length > 1 ? AppLabels.JOINED_WITH2 : AppLabels.WITH2)}</b></span>
                    </div>
                    <Button
                        disabled={(!(this.state.selectedTeams && this.state.selectedTeams.length > 0) || this.isAllTeamJoined())}
                        onClick={(e) => this.openContestListing(e)}
                        className="join-button">
                        {AppLabels.JOIN}
                    </Button>
                </div>}
                {
                    !this.state.isTeamSelection && this.state.isTeamSelection && this.state.selectedTeams && this.state.selectedTeams.length > 0 &&
                    <Button
                        onClick={() => this.openContestListing()}
                        className={`bottom team-create-fixed-btn ${isResponsiveModule(1)}`}>
                        {this.state.isSecIn ? AppLabels.JOIN_SEC_INNING_TEAM : AppLabels.JOIN_CONTEST}
                        {this.state.selectedTeams.length > 1 && <span className="my-t-j-width">({AppLabels.WITH1 + " " + this.state.selectedTeams.length + " " + AppLabels.WITH2})</span>}
                    </Button>
                }
                {!this.state.isTeamSelection && !this.state.isLoaderShow && this.state.TotalTeam.length < parseInt(Utilities.getMasterData().a_teams) && this.state.TeamsList.length > 0 && <div className={`outer-btm-new ${isResponsiveModule(1)}`}>
                    <div className={`btn-bottm-sction my-team`}>
                        {<div onClick={() => this.createLineup(this.state.CollectionData)} className="cntst-txt"><i className='icon-plus-circled' />{AppLabels.CREATE_TEAM}</div>}
                    </div>
                </div>}
            </div>
        )
    }
}
