import React from 'react';
import { Tab, Row, Col, Nav, NavItem } from 'react-bootstrap';
import { Utilities, _isUndefined, _isEmpty, _debounce, parseURLDate, _filter, getPrizeAmountLabel } from '../../Utilities/Utilities';
import PFLiveContest from './PFLiveContest';
import PFUpcomingContest from './PFUpcomingContest';
import PFCompletedContest from './PFCompletedContest';
import { my_contest_config } from '../../JsonFiles';
import {
    GetPFJoinGame, GetPFUserTeams, GetPFUserJoinedFixture,
} from '../../WSHelper/WSCallings';
import ls from 'local-storage';
import Images from '../../components/images';
import WSManager from "../../WSHelper/WSManager";
import * as WSC from "../../WSHelper/WSConstants";
import  { AppLabels } from "../../helper/AppLabels";
import * as Constants from "../../helper/Constants";
import ContestDetailModal from '../../Modals/ContestDetail';
import ShareContestModal from '../../Modals/ShareContestModal';
import SwitchTeam from '../../Modals/SwitchTeamModal';
import Skeleton, { SkeletonTheme } from 'react-loading-skeleton';
import ConfirmationPopup from '../../Modals/ConfirmationPopup';
import Thankyou from '../../Modals/Thankyou';
import queryString from 'query-string';
import CustomHeader from '../../components/CustomHeader';
import { NoDataView } from '../CustomComponent';
import UnableJoinContest from '../../Modals/UnableJoinContest';
export default class PFMyContest extends React.Component {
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
            showThankYouModal: false,
            sports_id: Constants.PFSelectedSport ? Constants.PFSelectedSport.sports_id : '',
            allowCollection: Utilities.getMasterData().a_collection,
            LobyyData: '',
            ConfirmationIsFrom: '',
            lineupArr: [],
            sideView: false,
            showUJC: false,
            rootitem: [],
            allowRevFantasy: Utilities.getMasterData().a_reverse == '1',
            DFSTourEnable: Utilities.getMasterData().a_dfst == 1 ? true : false,
            limit: 20,
            isTLoading: false,
            MerchandiseList: [],
            TourList: [],
            isNF: false
        }
    }
    componentDidMount() {
        if (ls.get('showMyTeam')) {
            ls.remove('showMyTeam')
        }
        if (ls.get("isPickEdit")) {
            ls.remove('isPickEdit')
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
            sports_id = Constants.PFSelectedSport.sports_id;
            this.setState({ selectedTab: my_contest_config.contest_url[contest], sports_id }, () => {
                this.getMyCollectionsList(this.state.selectedTab)
            })
        }
        else {
            if (contest in my_contest_config.contest) {
                this.props.history.replace("/my-contests/picks-fantasy?contest=" + my_contest_config.contest[contest])
            }
            else {
                this.props.history.replace("/my-contests/picks-fantasy?contest=" + my_contest_config.contest[this.state.selectedTab])
            }
            this.setState({ sports_id: Constants.PFSelectedSport.sports_id }, () => {
                this.getMyCollectionsList(this.state.selectedTab)
            })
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
        setTimeout(() => {
            if (WSManager.loggedIn() && this.props.history.location.pathname == '/my-contests/picks-fantasy') {
                if (this.state.sports_id != nextProps.selectedSport) {
                    this.reload(nextProps);
                }
                else {
                    let url = this.props.location.search;
                    let urlParams = queryString.parse(url);
                    let contest = urlParams.contest;
                    if (contest in my_contest_config.contest_url) {
                        let { sports_id } = this.state;
                        sports_id = Constants.PFSelectedSport.sports_id;
                        let tmpSelectedTab = my_contest_config.contest_url[contest];
                        if (this.state.selectedTab != tmpSelectedTab || this.state.sports_id != Constants.PFSelectedSport.sports_id) {
                            this.setState({ selectedTab: my_contest_config.contest_url[contest], sports_id }, () => {
                                this.getMyCollectionsList(this.state.selectedTab)
                            })
                        }
                    }
                    else {
                        if (contest in my_contest_config.contest) {
                            this.props.history.replace("/my-contests/picks-fantasy?contest=" + my_contest_config.contest[contest])
                        }
                        else {
                            this.props.history.replace("/my-contests/picks-fantasy?contest=" + my_contest_config.contest[this.state.selectedTab])
                        }
                    }
                }
            }
        }, 100);
    }
    sideViewHide = () => {
        this.setState({
            sideView: false,
        })
    }
    goToLobby = () => {
        const { LobyyData, FixtureData } = this.state;
        let dateformaturl = Utilities.getUtcToLocal(FixtureData.season_scheduled_date);
        dateformaturl = new Date(dateformaturl);
        let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
        let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
        let home = FixtureData.home || LobyyData.home;
        let away = FixtureData.away || LobyyData.away;
        dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();
        let contestListingPath = '/' + Utilities.getPFSelectedSportsForUrl().toLowerCase() + '/pick-fantasy/contest-listing/' + FixtureData.season_id + '/' + FixtureData.league_name + "-" + home + "-vs-" + away + "-" + dateformaturl + "?sgmty=" + btoa(Constants.SELECTED_GAMET)
        contestListingPath = contestListingPath.toLowerCase()
        let CLLobyyData = FixtureData.home ? FixtureData : LobyyData
        this.props.history.push({ pathname: contestListingPath, state: { FixturedContest: FixtureData, LobyyData: CLLobyyData, isFromPM: true, isJoinContestFlow: true } })
    }
    goLobby = () => {
        this.props.history.push({ pathname: '/' })
    }
    seeMyContest = () => {
        this.setState({ showThankYouModal: false }, () => {
            this.getMyCollectionsList(this.state.selectedTab)
        })
    }
    getUserLineUpListApi = (event, CollectionData, childItem, teamItem, showPopup, rootItem) => {
        if (event != null) {
            event.stopPropagation();
        }
        let param = {
            "sports_id": Constants.PFSelectedSport.sports_id,
            "season_id": CollectionData.season_id
        }
        this.setState({ isLoaderShow: true })
        GetPFUserTeams(param).then((responseJson) => {
            if (responseJson && responseJson.response_code == WSC.successCode) {
                let data = responseJson.data
                this.setState({
                    TotalTeam: data, 
                    userTeamListSend: data
                })
            }
            if (responseJson && responseJson.data && responseJson.data.length > 0) {
                let tempList = [];
                let tList = responseJson.data
                tList.map((data, key) => {
                    tempList.push({ value: data, label: data.team_name })
                    return '';
                })
                this.setState({ userTeamListSend: tempList, showConfirmationPopUp: showPopup, FixtureData: CollectionData, FixtureContestData: childItem });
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
    ConfirmatioPopUpShow = (data) => {
        this.setState({
            showConfirmationPopUp: true,
        });
    }
    ConfirmatioPopUpHide = () => {
        this.setState({
            showConfirmationPopUp: false,
        });
    }
    createTeamAndJoin = (dataFromConfirmFixture, dataFromConfirmLobby) => {
        WSManager.clearLineup();
        let urlData = '';
        if (this.state.ConfirmationIsFrom == '') {
            urlData = this.state.FixtureData;
        }
        else {
            urlData = this.state.LobyyData;
        }
        let dateformaturl = Utilities.getUtcToLocal(urlData.season_scheduled_date);
        dateformaturl = new Date(dateformaturl);
        dateformaturl = dateformaturl.getDate() + '-' + (dateformaturl.getMonth() + 1) + '-' + dateformaturl.getFullYear();
        this.props.history.push({ 
            pathname: '/pick-fantasy/lineup/' + urlData.home.toLowerCase() + "-vs-" + urlData.away.toLowerCase() + "-" + dateformaturl, 
            state: { 
                FixturedContest: dataFromConfirmFixture, 
                LobyyData: this.state.LobyyData ? this.state.LobyyData : dataFromConfirmLobby,
                resetIndex: 1, 
                collection_master_id: urlData.collection_master_id, 
                current_sport: Constants.PFSelectedSport.sports_id
            } 
        })
    }
    ConfirmEvent = (dataFromConfirmPopUp,context,totalValuForJoin) => {
        if (dataFromConfirmPopUp.selectedTeam.lineup_master_id != null && dataFromConfirmPopUp.selectedTeam.lineup_master_id == "" || dataFromConfirmPopUp.selectedTeam == "") {
            Utilities.showToast(AppLabels.SELECT_NAME_FIRST, 1000);
        } else {
            var currentEntryFee = 0;
            currentEntryFee = dataFromConfirmPopUp.entryFeeOfContest;
            if (
                (dataFromConfirmPopUp.FixturedContestItem.currency_type == 2 && (parseInt(currentEntryFee) <= parseInt(dataFromConfirmPopUp.balanceAccToMaxPercent))) ||
                (dataFromConfirmPopUp.FixturedContestItem.currency_type != 2 && (parseFloat(currentEntryFee) <= parseFloat(dataFromConfirmPopUp.balanceAccToMaxPercent) || totalValuForJoin))
            ) {
                this.CallJoinGameApi(dataFromConfirmPopUp);
            }
            else {
                if (dataFromConfirmPopUp.FixturedContestItem.currency_type == 2) {
                    if (Utilities.getMasterData().allow_buy_coin == 1) {
                        WSManager.setFromConfirmPopupAddFunds(true);
                        WSManager.setContestFromAddFundsAndJoin(dataFromConfirmPopUp)
                        WSManager.setPaymentCalledFrom("mycontest")
                        this.props.history.push({ pathname: '/buy-coins', contestDataForFunds: dataFromConfirmPopUp, fromConfirmPopupAddFunds: true, state: { isFrom: 'mycontest' } });
                    }
                    else {
                        this.props.history.push({ pathname: '/earn-coins', state: { isFrom: 'lineup-flow' } })
                    }
                }
                else {
                    WSManager.setFromConfirmPopupAddFunds(true);
                    WSManager.setContestFromAddFundsAndJoin(dataFromConfirmPopUp)
                    WSManager.setPaymentCalledFrom("mycontest")
                    this.props.history.push({ pathname: '/add-funds', contestDataForFunds: dataFromConfirmPopUp, fromConfirmPopupAddFunds: true });
                }
            }
        }
    }
    CallJoinGameApi(dataFromConfirmPopUp) {
        let ApiAction = GetPFJoinGame;
        let param = {
            "contest_id": dataFromConfirmPopUp.FixturedContestItem.contest_id,
            'user_team_id': dataFromConfirmPopUp.selectedTeam.value.user_team_id
        }
        let contestUid = dataFromConfirmPopUp.FixturedContestItem.contest_unique_id
        let contestAccessType = dataFromConfirmPopUp.FixturedContestItem.contest_access_type;
        let isPrivate = dataFromConfirmPopUp.FixturedContestItem.is_private;
        this.setState({ isLoaderShow: true })
        ApiAction(param).then((responseJson) => {
            if (responseJson.response_code == WSC.successCode) {
                Utilities.gtmEventFire('join_contest', {
                    fixture_name: dataFromConfirmPopUp.lobbyDataItem.collection_name,
                    contest_name: dataFromConfirmPopUp.FixturedContestItem.contest_title != '' ? dataFromConfirmPopUp.FixturedContestItem.contest_title : getPrizeAmountLabel(dataFromConfirmPopUp.FixturedContestItem),
                    league_name: dataFromConfirmPopUp.lobbyDataItem.league_name,
                    entry_fee: dataFromConfirmPopUp.FixturedContestItem.entry_fee,
                    fixture_scheduled_date: Utilities.getFormatedDateTime(dataFromConfirmPopUp.lobbyDataItem.season_scheduled_date, 'YYYY-MM-DD HH:mm:ss'),
                    contest_joining_date: Utilities.getFormatedDateTime(new Date(), 'YYYY-MM-DD HH:mm:ss'),
                })
                if (contestAccessType == '1' || isPrivate == '1') {
                    let deviceIds = [];
                    deviceIds = responseJson.data.user_device_ids;
                    WSManager.updateFirebaseUsers(contestUid, deviceIds);
                }
                this.ConfirmatioPopUpHide();
                setTimeout(() => {
                    this.ThankYouModalShow()
                }, 300);
            } else {
                if (Utilities.getMasterData().allow_self_exclusion == 1 && responseJson.data.self_exclusion_limit == 1) {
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
    onTabClick = _debounce((selectedTab) => {
        window.history.replaceState("", "", "/my-contests/picks-fantasy?contest=" + my_contest_config.contest[selectedTab]);
        this.setState({ selectedTab: selectedTab }, () => {
            this.getMyCollectionsList(this.state.selectedTab)
        });
    }, 300)
    getMyCollectionsList = async (status) => {
        this.setState({ sideView: false })
        var param = {
            "sports_id": Constants.PFSelectedSport.sports_id,
            "status": status,
        }
        this.setState({ isLoaderShow: true })
        let apiStatus = GetPFUserJoinedFixture
        var responseJson = await apiStatus(param);
        this.setState({ isLoaderShow: false })
        if (responseJson && responseJson.response_code == WSC.successCode) {
            switch (this.state.selectedTab) {
                case Constants.CONTEST_UPCOMING:
                    this.setState({ upcomingContestList: responseJson.data })
                    break;
                case Constants.CONTEST_LIVE:
                    this.setState({ liveContestList: responseJson.data })
                    break;
                case Constants.CONTEST_COMPLETED:
                    this.setState({ completedContestList: responseJson.data })
                    break;
                default:
                    this.setState({ upcomingContestList: responseJson.data })
            }
        }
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
            pathname: '/picks-fantasy/pick-leaderboard',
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
        this.props.history.push({ pathname: '/group-chat/'+contest_unique_id, state: { contest_unique_id: contest_unique_id, childItem: childItem }})
    }
    onSubmitBtnClick = (data) => {
        if (this.state.userTeamListSend != null && !_isUndefined(this.state.userTeamListSend) && this.state.userTeamListSend.length > 0) {
            this.ContestDetailHide();
            setTimeout(() => {
                this.setState({ showConfirmationPopUp: true, FixtureData: data, ConfirmationIsFrom: 'contestdetail' })
            }, 200);
        } else {
            let urlData = data;
            let dateformaturl = parseURLDate(urlData.season_scheduled_date); 
            let lineupPath = '/pick-fantasy/lineup/' + data.home + "-vs-" + data.away + "-" + dateformaturl
            this.props.history.push({ pathname: lineupPath.toLowerCase(), state: { FixturedContest: this.state.FixtureData, from: "contestJoin", LobyyData: urlData, resetIndex: 1, current_sport: Constants.PFSelectedSport.sports_id, isSecIn: this.state.FixtureData.is_2nd_inning == 1, isPlayingAnnounced: data.playing_announce } })
        }
    }
    ContestDetailShow = (childItem, data) => {
        if ((parseInt(childItem.user_joined_count) < parseInt(childItem.multiple_lineup)) && (parseInt(childItem.size) > parseInt(childItem.total_user_joined))) {
            this.setState({
                FixtureData: childItem,
                showContestDetail: true,
                LobyyData: data
            }, () => {
                if (this.state.selectedTab == Constants.CONTEST_UPCOMING) {
                    this.getUserLineUpListApi(null, childItem, childItem, "teamItem", false)
                }
            });
        }
        else {
            this.setState({
                FixtureData: childItem,
                showContestDetail: true,
                LobyyData: data
            });
        }
    }
    ContestDetailHide = () => {
        this.setState({
            showContestDetail: false,
        });
    }
    openLineup = (rootitem, contestItem, teamitem, isEdit, isFromtab, viewPick) => {
        teamitem['season_id']=contestItem.season_id
        this.setState({
            rootitem: rootitem
        })
        let urlData = rootitem;
        let dateformaturl = Utilities.getUtcToLocal(urlData.season_scheduled_date);
        dateformaturl = new Date(dateformaturl);
        let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
        let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
        dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();
        if(viewPick == true){
            let viewPickPath = '/picks-fantasy/pick-view/' + teamitem.season_id + '/' + teamitem.user_team_id
            this.props.history.push({ 
                pathname: viewPickPath.toLowerCase(), 
                state: { 
                    teamData: teamitem, 
                    isEdit: true, 
                    isFrom: 'MyContest', 
                    isFromMyTeams: false, 
                    LobyyData: rootitem, 
                    resetIndex: 1,
                    current_sport: Constants.PFSelectedSport.sports_id ,
                    FixturedContest: contestItem
                }
            });
        }
        if(isEdit == true){
            let lineupPath = '/pick-fantasy/lineup/' + urlData.home + "-vs-" + urlData.away + "-" + dateformaturl
            this.props.history.push({ 
                pathname: lineupPath.toLowerCase(), 
                state: {
                    SelectedLineup: this.state.lineupArr, 
                    MasterData: this.state.MasterData,
                    LobyyData: _isEmpty(this.state.LobyyData) ? urlData : this.state.LobyyData, 
                    FixturedContest: contestItem, 
                    team: this.state.TeamMyContestData, 
                    from: 'editView', 
                    rootDataItem: urlData, 
                    isFromMyTeams: this.state.isFromMyTeams ? this.state.isFromMyTeams : isEdit, 
                    ifFromSwitchTeamModal: this.state.ifFromSwitchTeamModal, resetIndex: 1, teamitem: teamitem, 
                    season_id: teamitem.season_id, league_id: rootitem.league_id , current_sport: Constants.PFSelectedSport.sports_id 
                } 
            });         
        }
    }
    removeFromList = (status, index) => {
        let key = my_contest_config.tab_state_key[this.state.selectedTab];
        let list = this.state[key];
        list.splice(index, 1);
        this.setState({ [key]: list })
    }
    joinContest(rootitem, contestItem, teamitem) {
        let urlData = rootitem;
        let dateformaturl = Utilities.getUtcToLocal(urlData.season_scheduled_date);
        dateformaturl = new Date(dateformaturl);
        let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
        let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
        dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();
        let lineupPath = ''
        lineupPath = '/pick-fantasy/lineup/' + urlData.home + "-vs-" + urlData.away + "-" + dateformaturl
        this.props.history.push({ 
            pathname: lineupPath.toLowerCase(), 
            state: { 
                FixturedContest: contestItem, 
                contestListData: contestItem, 
                LobyyData: rootitem, resetIndex: 1, 
                current_sport: Constants.PFSelectedSport.sports_id, 
                isFrom: 'contestJoin' ,
                team: teamitem, 
                rootDataItem: rootitem, current_sport: Constants.PFSelectedSport.sports_id
            } 
        })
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
        if (window.location.pathname.startsWith("/my-contests/picks-fantasy")) {
            this.setState({ completedContestList: [], liveContestList: [], upcomingContestList: [], sports_id: nextProps.selectedSport }, () => {
                this.getMyCollectionsList(this.state.selectedTab)
            })
        }
    }
    openScoreCard = (e, item, status) => {
        e.stopPropagation()
        let leagueId = item.league_id
        let season_game_uid = item.season_game_uid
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
            pathname: benchPath, state: { from: 'MyContest', LobyyData: item, FixturedContest: childItem, sports_id: Constants.PFSelectedSport.sports_id, teamName: teamItem.team_name, collection_master_id: CMID, MasterData: this.state.MasterData, selLineupArr: this.state.lineupArr, allRosterList: this.state.allRosterList, lineupMasterdId: teamItem.lineup_master_id, isFrom: 'MyContest', isFromMyTeams: this.state.isFromMyTeams, TeamMyContestData: teamItem, isReverseF: this.state.isReverseF, isSecIn: this.state.isSecIn, isBenchUC: true }
        });
    }
    render() {
        const {
            showSharContestModal,
            showSwitchTeamModal,
            showConfirmationPopUp,
            showThankYouModal,
            showUJC,
            TotalTeam,
            TourList,
            MerchandiseList,
            isTLoading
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
        let HeaderOption = {
            title: AppLabels.MY_CONTEST,
            notification: true,
            hideShadow: true,
            back: true,
            isPrimary: Constants.DARK_THEME_ENABLE ? false : true
        };
        return (
                    <div className={"web-container my-contest-style tab-two-height web-container-fixed pf-mycontest" + (this.state.selectedTab == Constants.CONTEST_COMPLETED ? ' ' : '')}>
                        {!this.props.hideHeader &&
                            <CustomHeader {...this.props} HeaderOption={HeaderOption} />
                        }
                        <div className={"tabs-primary " + (!this.props.hideHeader ? ' mt50' : '')}>
                            <Tab.Container id='my-contest-tabs' activeKey={this.state.selectedTab} onSelect={() => {}} defaultActiveKey={this.state.selectedTab}>
                                <Row className="clearfix">
                                    <Col className="top-fixed my-contest-tab circular-tab circular-tab-new xnew-tab" xs={12}>
                                        <Nav>
                                            <NavItem onClick={() => this.onTabClick(Constants.CONTEST_UPCOMING)} eventKey={Constants.CONTEST_UPCOMING}>{AppLabels.UPCOMING}</NavItem>
                                            <NavItem onClick={() => this.onTabClick(Constants.CONTEST_LIVE)} eventKey={Constants.CONTEST_LIVE} className="live-contest"><span><span className="live-indicator"></span> {AppLabels.LIVE} </span></NavItem>
                                            <NavItem onClick={() => this.onTabClick(Constants.CONTEST_COMPLETED)} eventKey={Constants.CONTEST_COMPLETED}>{AppLabels.COMPLETED}</NavItem>
                                        </Nav>
                                    </Col>
                                    <Col className="top-tab-margin" xs={12}>
                                        <Tab.Content animation>
                                            <Tab.Pane eventKey={Constants.CONTEST_LIVE}>
                                                <PFLiveContest {...this.props} liveContestList={this.state.liveContestList} ContestDetailShow={this.ContestDetailShow} openLeaderboard={this.openLeaderboard} allowCollection={this.state.allowCollection} goToChatMyContest={this.goToChatMyContest} TourList={TourList} MerchandiseList={MerchandiseList} isTLoading={isTLoading} openScoreCard={this.openScoreCard} showStats={this.showStats} isLoaderShow={this.state.isLoaderShow} />
                                                {
                                                    this.state.liveContestList.length == 0 && !this.state.isLoaderShow &&
                                                    <NoDataView
                                                        BG_IMAGE={Images.no_data_bg_image}
                                                        CENTER_IMAGE={Constants.DARK_THEME_ENABLE ? Images.DT_BRAND_LOGO_FULL : Images.NO_DATA_VIEW}
                                                        MESSAGE_1={MESSAGE_1 + ' ' + MESSAGE_2}
                                                        MESSAGE_2={''}
                                                        BUTTON_TEXT={AppLabels.GO_TO_LOBBY}
                                                        onClick={this.goLobby}
                                                    />
                                                }
                                                {
                                                    this.state.liveContestList.length == 0 && this.state.isLoaderShow &&
                                                    this.state.ShimmerList.map((item, index) => {
                                                        return (
                                                            <Shimmer key={index} />
                                                        )
                                                    })
                                                }
                                            </Tab.Pane>
                                            <Tab.Pane eventKey={Constants.CONTEST_UPCOMING}>
                                                <PFUpcomingContest
                                                    {...this.props}
                                                    collectionMasterId={this.state.collectionMasterId}
                                                    upcomingContestList={this.state.upcomingContestList}
                                                    removeFromList={this.removeFromList}
                                                    ContestDetailShow={this.ContestDetailShow}
                                                    getUserLineUpListApi={this.getUserLineUpListApi}
                                                    shareContest={this.shareContest}
                                                    switchTeamModalShow={this.switchTeamModalShow}
                                                    openLineup={this.openLineup}
                                                    allowCollection={this.state.allowCollection}
                                                    goToChatMyContest={this.goToChatMyContest}
                                                    TourList={TourList}
                                                    MerchandiseList={MerchandiseList}
                                                    isTLoading={isTLoading}
                                                    isLoaderShow={this.state.isLoaderShow}
                                                    goToBoosterScreen={this.goToBoosterScreen} goToBench={this.goToBench}
                                                />
                                                {
                                                    this.state.upcomingContestList.length == 0 && !this.state.isLoaderShow &&
                                                    <NoDataView
                                                        BG_IMAGE={Images.no_data_bg_image}
                                                        CENTER_IMAGE={Constants.DARK_THEME_ENABLE ? Images.DT_BRAND_LOGO_FULL : Images.NO_DATA_VIEW}
                                                        MESSAGE_1={MESSAGE_1 + ' ' + MESSAGE_2}
                                                        MESSAGE_2={''}
                                                        BUTTON_TEXT={AppLabels.GO_TO_LOBBY}
                                                        onClick={this.goLobby}
                                                    />
                                                }
                                                {
                                                    this.state.upcomingContestList.length == 0 && this.state.isLoaderShow &&
                                                    this.state.ShimmerList.map((item, index) => {
                                                        return (
                                                            <Shimmer key={index} />
                                                        )
                                                    })
                                                }
                                            </Tab.Pane>
                                            <Tab.Pane eventKey={Constants.CONTEST_COMPLETED}>
                                                <PFCompletedContest  {...this.props}
                                                    collectionMasterId={this.state.collectionMasterId}
                                                    completedContestList={this.state.completedContestList}
                                                    ContestDetailShow={this.ContestDetailShow}
                                                    openLeaderboard={this.openLeaderboard}
                                                    allowCollection={this.state.allowCollection}
                                                    TourList={TourList}
                                                    MerchandiseList={MerchandiseList}
                                                    isTLoading={isTLoading}
                                                    openScoreCard={this.openScoreCard}
                                                    showStats={this.showStats}
                                                    isLoaderShow={this.state.isLoaderShow} />
                                                {
                                                    this.state.completedContestList.length == 0 && !this.state.isLoaderShow &&
                                                    <NoDataView
                                                        BG_IMAGE={Images.no_data_bg_image}
                                                        CENTER_IMAGE={Constants.DARK_THEME_ENABLE ? Images.DT_BRAND_LOGO_FULL : Images.NO_DATA_VIEW}
                                                        MESSAGE_1={MESSAGE_1 + ' ' + MESSAGE_2}
                                                        MESSAGE_2={''}
                                                        BUTTON_TEXT={AppLabels.GO_TO_LOBBY}
                                                        onClick={this.goLobby}
                                                    />
                                                }
                                                {
                                                    this.state.completedContestList.length == 0 && this.state.isLoaderShow &&
                                                    this.state.ShimmerList.map((item, index) => {
                                                        return (
                                                            <Shimmer key={index} />
                                                        )
                                                    })
                                                }
                                            </Tab.Pane>
                                        </Tab.Content>
                                    </Col>
                                </Row>
                            </Tab.Container>
                            {this.state.showContestDetail &&
                                <ContestDetailModal {...this.props} contestStatus={this.state.selectedTab} IsContestDetailShow={this.state.showContestDetail} onJoinBtnClick={this.onSubmitBtnClick} IsContestDetailHide={this.ContestDetailHide} OpenContestDetailFor={this.state.FixtureData} LobyyData={this.state.LobyyData} isSecIn={this.state.FixtureData.is_2nd_inning == 1} />
                            }
                            {showSharContestModal &&
                                <ShareContestModal IsShareContestModalShow={this.shareContestModalShow} IsShareContestModalHide={this.shareContestModalHide} FixturedContestItem={this.state.FixtureData} />
                            }
                            {showSwitchTeamModal &&
                                <SwitchTeam ref={ref => this.switchTeamRef = ref} mHistory={this.props.history} IsSwitchTeamModalShow={this.switchTeamModalShow} IsSwitchTeamModalHide={this.switchTeamModalHide} />
                            }
                            {showConfirmationPopUp &&
                                <ConfirmationPopup IsConfirmationPopupShow={showConfirmationPopUp} IsConfirmationPopupHide={this.ConfirmatioPopUpHide} TeamListData={this.state.userTeamListSend} TotalTeam={TotalTeam} FixturedContest={this.state.FixtureContestData} ConfirmationClickEvent={this.ConfirmEvent} CreateTeamClickEvent={this.createTeamAndJoin} lobbyDataToPopup={this.state.FixtureData} fromContestListingScreen={true} createdLineUp={''} />
                            }
                            {showThankYouModal &&
                                <Thankyou from={'MyContest'} ThankyouModalShow={this.ThankYouModalShow} ThankYouModalHide={this.ThankYouModalHide} goToLobbyClickEvent={this.goToLobby} seeMyContestEvent={this.seeMyContest} />
                            }
                            {
                                showUJC &&
                                <UnableJoinContest
                                    showM={showUJC}
                                    hideM={this.hideUJC}
                                />
                            }
                        </div>
                    </div>
        )
    }
}
const Shimmer = ({ idx }) => {
    return (
        <SkeletonTheme color={Constants.DARK_THEME_ENABLE ? "#161920" : null} highlightColor={Constants.DARK_THEME_ENABLE ? "#0E2739" : null}>
            <div key={idx} className="contest-list m border shadow-none shimmer-border">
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