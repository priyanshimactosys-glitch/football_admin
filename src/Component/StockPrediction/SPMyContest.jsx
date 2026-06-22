import React, { lazy, Suspense } from 'react';
import { Tab, Row, Col, Nav, NavItem } from 'react-bootstrap';
import { Utilities, _isUndefined, _isEmpty, _debounce, _filter } from '../../Utilities/Utilities';
import { SPUpcomingContest, SPCompletedContest, SPLiveContest } from '.';
import {StockTeamPreview} from "../StockFantasy";
import { my_contest_config } from '../../JsonFiles';
import { stockJoinContest, getSPUserLineupList, getSPUserContestByStatus} from '../../WSHelper/WSCallings';
import ls from 'local-storage';
import Images from '../../components/images';
import WSManager from "../../WSHelper/WSManager";
import * as WSC from "../../WSHelper/WSConstants";
import  { AppLabels } from "../../helper/AppLabels";
import * as Constants from "../../helper/Constants";
import ContestDetailModal from '../../Modals/ContestDetail';
import Skeleton, { SkeletonTheme } from 'react-loading-skeleton';
import ConfirmationPopup from '../../Modals/ConfirmationPopup';
import Thankyou from '../../Modals/Thankyou';
import queryString from 'query-string';
import CustomHeader from '../../components/CustomHeader';
import { NoDataView } from '../CustomComponent';
import UnableJoinContest from '../../Modals/UnableJoinContest';
const SPRules = lazy(() => import('./SPFantasyRules'));
const StockPlayerCard = lazy(() => import('../StockFantasy/StockPlayerCard'));
const MyAlert = lazy(() => import('../../Modals/MyAlert'));
const CMSPMyContest = lazy(() => import('./CMSPMyContest'));
export default class SPMyContest extends React.Component {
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
            userTeamListSend: [],
            TotalTeam: [],
            showThankYouModal: false,
            LobyyData: '',
            ConfirmationIsFrom: '',
            lineupArr: [],
            showUJC: false,
            rootitem: [],
            showPreview: false,
            showRules: false,
            activeTab: 1,
            showPlayerCard: false,
            playerDetails: {},
            showTimeOutAlert: false,
            showSPCM: true,
            mycontestSPCM: ls.get('stkPMC') ? ls.get('stkPMC') : 0
        }
    }
    componentDidMount() {
        Utilities.handleAppBackManage('my-contest')
        let url = this.props.location.search;
        let urlParams = queryString.parse(url);
        let contest = urlParams.contest;
        if (contest in my_contest_config.contest_url) {
            this.setState({ selectedTab: my_contest_config.contest_url[contest] }, () => {
                this.getMyCollectionsList(this.state.selectedTab)
            })
        }
        else {
            if (contest in my_contest_config.contest) {
                this.props.history.replace("/my-contests/stock-prediction?contest=" + my_contest_config.contest[contest])
            }
            else {
                this.props.history.replace("/my-contests/stock-prediction?contest=" + my_contest_config.contest[this.state.selectedTab])
            }
            this.getMyCollectionsList(this.state.selectedTab)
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
    goToLobby = () => {
        this.props.history.push({ pathname: '/' })
    }
    seeMyContest = () => {
        this.setState({ showThankYouModal: false }, () => {
            this.getMyCollectionsList(this.state.selectedTab)
        })
    }
    getUserLineUpListApi = (event, CollectionData, childItem, teamItem, showPopup, checkForTimeOut) => {
        if (event != null) {
            event.stopPropagation();
        }
        if(checkForTimeOut && !Utilities.minuteDiffValueStock({ date: CollectionData.game_starts_in },-5)){
            this.setState({
                showTimeOutAlert:true
            })
            return;
        }
        else{
            let param = {
                "collection_id": CollectionData.collection_id,
            }
            this.setState({ isLoaderShow: true })
            getSPUserLineupList(param).then((responseJson) => {
                if (responseJson && responseJson.response_code == WSC.successCode) {
                    let data = responseJson.data || []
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
                        showContestDetail: true,
                    });
                }
            })            
        }
    }
    showTimeOutModal=()=>{
        this.setState({
            showTimeOutAlert: true
        })
    }
    hideTimeOutModal=()=>{
        this.setState({
            showTimeOutAlert: false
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
        let dateformaturl = Utilities.getUtcToLocal(dataFromConfirmFixture.scheduled_date);
        dateformaturl = new Date(dateformaturl);
        let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
        let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
        dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();
        let lineupPath = ''
        lineupPath = '/stock-prediction/lineup/' + dataFromConfirmFixture.contest_id + '-' + dateformaturl + "?tab=1"
        WSManager.clearLineup();
        this.props.history.push({
            pathname: lineupPath.toLowerCase(), state: {
                FixturedContest: dataFromConfirmFixture,
                LobyyData: dataFromConfirmFixture,
                resetIndex: 1,
            }
        })
    }
    ConfirmEvent = (dataFromConfirmPopUp) => {
        if( Constants.SELECTED_GAMET == Constants.GameType.StockPredict && !Utilities.minuteDiffValueStock({ date: dataFromConfirmPopUp.FixturedContestItem.game_starts_in },-5)){
            this.ConfirmatioPopUpHide();
            this.showTimeOutModal();
        }
        else{
            if (dataFromConfirmPopUp.selectedTeam.lineup_master_id != null && dataFromConfirmPopUp.selectedTeam.lineup_master_id == "" || dataFromConfirmPopUp.selectedTeam == "") {
                Utilities.showToast(AppLabels.SELECT_NAME_FIRST, 1000);
            } else {
                var currentEntryFee = 0;
                currentEntryFee = dataFromConfirmPopUp.entryFeeOfContest;
                if (
                    (dataFromConfirmPopUp.FixturedContestItem.currency_type == 2 && (parseInt(currentEntryFee) <= parseInt(dataFromConfirmPopUp.balanceAccToMaxPercent))) ||
                    (dataFromConfirmPopUp.FixturedContestItem.currency_type != 2 && (parseFloat(currentEntryFee) <= parseFloat(dataFromConfirmPopUp.balanceAccToMaxPercent)))
                ) {
                    this.CallJoinGameApi(dataFromConfirmPopUp);
                }
                else {
                    if (dataFromConfirmPopUp.FixturedContestItem.currency_type == 2) {
                        if (Utilities.getMasterData().allow_buy_coin == 1) {
                            WSManager.setFromConfirmPopupAddFunds(true);
                            WSManager.setContestFromAddFundsAndJoin(dataFromConfirmPopUp)
                            WSManager.setPaymentCalledFrom("mycontest")
                            this.props.history.push({ pathname: '/buy-coins', contestDataForFunds: dataFromConfirmPopUp, fromConfirmPopupAddFunds: true, state: { isFrom: 'mycontest', isStockF: true ,isStockPF: true} });
                        }
                        else {
                            this.props.history.push({ pathname: '/earn-coins', state: { isFrom: 'lineup-flow', isStockF: true,isStockPF: true } })
                        }
                    }
                    else {
                        WSManager.setFromConfirmPopupAddFunds(true);
                        WSManager.setContestFromAddFundsAndJoin(dataFromConfirmPopUp)
                        WSManager.setPaymentCalledFrom("mycontest")
                        this.props.history.push({ pathname: '/add-funds', contestDataForFunds: dataFromConfirmPopUp, fromConfirmPopupAddFunds: true, isStockF: true,isStockPF: true });
                    }
                }
            }
        }
    }
    CallJoinGameApi(dataFromConfirmPopUp) {
        let param = {
            "contest_id": dataFromConfirmPopUp.FixturedContestItem.contest_id,
            "lineup_master_id": dataFromConfirmPopUp.selectedTeam.value.lineup_master_id,
            "promo_code": dataFromConfirmPopUp.promoCode,
            "device_type": window.ReactNativeWebView ? WSC.deviceTypeAndroid : WSC.deviceType
        }
        let contestUid = dataFromConfirmPopUp.FixturedContestItem.contest_unique_id
        let contestAccessType = dataFromConfirmPopUp.FixturedContestItem.contest_access_type;
        let isPrivate = dataFromConfirmPopUp.FixturedContestItem.is_private;
        this.setState({ isLoaderShow: true })
        stockJoinContest(param).then((responseJson) => {
            if (responseJson.response_code == WSC.successCode) {
                if (contestAccessType == '1' || isPrivate == '1') {
                    let deviceIds = [];
                    deviceIds = responseJson.data.user_device_ids;
                    WSManager.updateFirebaseUsers(contestUid, deviceIds);
                }
                this.ConfirmatioPopUpHide();
                setTimeout(() => {
                    this.ThankYouModalShow()
                }, 300);
                WSManager.clearLineup();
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
        window.history.replaceState("", "", "/my-contests/stock-prediction?contest=" + my_contest_config.contest[selectedTab]);
        this.setState({ selectedTab: selectedTab }, () => {
            this.getMyCollectionsList(this.state.selectedTab)
        });
    }, 300)
    getMyCollectionsList = async (status) => {
        var param = {
            "status": status,
        }
        this.setState({ isLoaderShow: true })
        var responseJson = await getSPUserContestByStatus(param);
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
        this.props.history.push({
            pathname: '/' + (rootItem.collection_id || childItem.collection_master_id) + '/leaderboard',
            state: {
                rootItem: rootItem,
                contestItem: childItem,
                status: this.state.selectedTab,
                isStockF: true,
                isStockPF:true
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
            data['collection_master_id'] = data.collection_id;
        if(!Utilities.minuteDiffValueStock({ date: data.game_starts_in },-5)){
            this.ContestDetailHide();
            this.showTimeOutModal();
        }
        else{
            if (this.state.userTeamListSend != null && !_isUndefined(this.state.userTeamListSend) && this.state.userTeamListSend.length > 0) {
                this.ContestDetailHide();
                setTimeout(() => {
                    this.setState({ showConfirmationPopUp: true, FixtureData: this.state.FixtureData, ConfirmationIsFrom: 'contestdetail' })
                }, 200);
            } else {
                let dateformaturl = Utilities.getUtcToLocal(data.scheduled_date);
                dateformaturl = new Date(dateformaturl);
                let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
                let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
                dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();
                let lineupPath = ''
                lineupPath = '/stock-prediction/lineup/' + data.contest_id + '-' + dateformaturl + "?tab=1"
                WSManager.clearLineup();
                this.props.history.push({
                    pathname: lineupPath.toLowerCase(), state: {
                        FixturedContest: data,
                        LobyyData: data,
                        resetIndex: 1,
                        from: "contestJoin"
                    }
                })
            }
        }
    }
    ContestDetailShow = (data, activetab,event) => {
        if ((parseInt(data.user_joined_count) < parseInt(data.multiple_lineup)) && (parseInt(data.size) > parseInt(data.total_user_joined))) {
            this.setState({
                FixtureData: data,
                showContestDetail: true,
                LobyyData: data
            }, () => {
                if (this.state.selectedTab == Constants.CONTEST_UPCOMING) {
                    this.getUserLineUpListApi(null, data, data, "teamItem", false)
                }
            });
        }
        else {
            this.setState({
                FixtureData: data,
                showContestDetail: true,
                LobyyData: data,
                activeTab: activetab,
            });
        }
    }
    ContestDetailHide = () => {
        this.setState({
            showContestDetail: false,
        });
    }
    openLineup = (rootitem, contestItem, teamitem, isEdit, isFromtab, sideView) => {
        this.setState({
            rootitem: rootitem
        })
        ls.set('Lineup_data', this.state.lineupArr);
        if (isEdit == false) {
            this.setState({
                showPreview: true,
                teamitem: teamitem,
                rootitem: rootitem
            })
        }
        else {
            let dateformaturl = Utilities.getUtcToLocal(contestItem.scheduled_date);
            dateformaturl = new Date(dateformaturl);
            let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
            let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
            dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();
            let lineupPath = ''
            lineupPath = '/stock-prediction/lineup/' + contestItem.contest_id + '-' + dateformaturl + "?tab=1"
            this.props.history.push({
                pathname: lineupPath.toLowerCase(), state: {
                    SelectedLineup: this.state.lineupArr,
                    MasterData: this.state.MasterData,
                    FixturedContest: contestItem,
                    team: this.state.TeamMyContestData,
                    LobyyData: contestItem,
                    resetIndex: 1,
                    teamitem: teamitem,
                    rootDataItem: rootitem,
                    from: 'editView',
                    isFromMyTeams: true,
                    collection_master_id: contestItem.collection_id
                }
            })
        }
    }
    removeFromList = (status, index) => {
        let key = my_contest_config.tab_state_key[this.state.selectedTab];
        let list = this.state[key];
        list.splice(index, 1);
        this.setState({ [key]: list })
    }
    joinContest(rootitem, ContestItem, teamitem) {
        let dateformaturl = Utilities.getUtcToLocal(ContestItem.scheduled_date);
        dateformaturl = new Date(dateformaturl);
        let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
        let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
        dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();
        let lineupPath = ''
        lineupPath = '/stock-prediction/lineup/' + ContestItem.contest_id + '-' + dateformaturl + "?tab=1"
        WSManager.clearLineup();
        this.props.history.push({
            pathname: lineupPath.toLowerCase(), state: {
                FixturedContest: ContestItem,
                LobyyData: ContestItem,
                rootDataItem: rootitem,
                team: teamitem,
                from: "contestJoin"
            }
        })
    }
    showRulesModal = (e) => {
        e.stopPropagation()
        this.setState({
            showRules: true
        })
    }
    hideRulesModal = () => {
        this.setState({
            showRules: false
        })
    }
    PlayerCardShow = (e, item) => {
        e.stopPropagation();
        item.collection_master_id = this.state.collectionMasterId;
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
    showSPCM = () => {
        this.setState({ showSPCM: true })
    }
    hideSPCM = () => {
        this.setState({ showSPCM: false });
    }
    render() {
        const {
            showConfirmationPopUp,
            showThankYouModal,
            showUJC,
            TotalTeam,
            showPreview,
            selectedTab, 
            showRules ,
            activeTab, 
            showPlayerCard,
            playerDetails,
            showTimeOutAlert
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
                    <div style={{minHeight: '89vh'}} className="web-container my-contest-style web-container-fixed sp-my-contest">
                        {!this.props.hideHeader &&
                            <CustomHeader {...this.props} HeaderOption={HeaderOption} />
                        }
                        <div className={"tabs-primary " + (!this.props.hideHeader ? ' mt50' : '')}>
                            <Tab.Container id='my-contest-tabs' activeKey={this.state.selectedTab} onSelect={() => {}} defaultActiveKey={this.state.selectedTab}>
                                <Row className="clearfix">
                                    <Col className="top-fixed my-contest-tab circular-tab circular-tab-new xnew-tab pb-3" xs={12}>
                                        <Nav>
                                            <NavItem onClick={() => this.onTabClick(Constants.CONTEST_UPCOMING)} eventKey={Constants.CONTEST_UPCOMING}>{AppLabels.UPCOMING}</NavItem>
                                            <NavItem onClick={() => this.onTabClick(Constants.CONTEST_LIVE)} eventKey={Constants.CONTEST_LIVE} className="live-contest"><span><span className="live-indicator"></span> {AppLabels.LIVE} </span></NavItem>
                                            <NavItem onClick={() => this.onTabClick(Constants.CONTEST_COMPLETED)} eventKey={Constants.CONTEST_COMPLETED}>{AppLabels.COMPLETED}</NavItem>
                                        </Nav>
                                    </Col>
                                    <Col style={{ marginTop: this.state.selectedTab == Constants.CONTEST_COMPLETED ? -5 : -15 }} className="top-tab-margin" xs={12}>
                                        <Tab.Content animation>
                                            <Tab.Pane eventKey={Constants.CONTEST_LIVE}>
                                                <SPLiveContest {...this.props} liveContestList={this.state.liveContestList} ContestDetailShow={this.ContestDetailShow} openLeaderboard={this.openLeaderboard} goToChatMyContest={this.goToChatMyContest} selectedTab={selectedTab} />
                                                {
                                                    this.state.liveContestList.length == 0 && !this.state.isLoaderShow &&
                                                    <NoDataView
                                                        BG_IMAGE={Images.no_data_bg_image}
                                                        CENTER_IMAGE={Constants.DARK_THEME_ENABLE ? Images.DT_BRAND_LOGO_FULL : Images.NO_DATA_VIEW}
                                                        MESSAGE_1={MESSAGE_1 + ' ' + MESSAGE_2}
                                                        MESSAGE_2={''}
                                                        BUTTON_TEXT={AppLabels.GO_TO_LOBBY}
                                                        onClick={this.goToLobby}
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
                                                <SPUpcomingContest {...this.props} collectionMasterId={this.state.collectionMasterId} upcomingContestList={this.state.upcomingContestList} removeFromList={this.removeFromList}
                                                    ContestDetailShow={this.ContestDetailShow} getUserLineUpListApi={this.getUserLineUpListApi}
                                                    openLineup={this.openLineup}
                                                    goToChatMyContest={this.goToChatMyContest} showRulesModal={this.showRulesModal} />
                                                {
                                                    this.state.upcomingContestList.length == 0 && !this.state.isLoaderShow &&
                                                    <NoDataView
                                                        BG_IMAGE={Images.no_data_bg_image}
                                                        CENTER_IMAGE={Constants.DARK_THEME_ENABLE ? Images.DT_BRAND_LOGO_FULL : Images.NO_DATA_VIEW}
                                                        MESSAGE_1={MESSAGE_1 + ' ' + MESSAGE_2}
                                                        MESSAGE_2={''}
                                                        BUTTON_TEXT={AppLabels.GO_TO_LOBBY}
                                                        onClick={this.goToLobby}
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
                                                <SPCompletedContest  {...this.props} collectionMasterId={this.state.collectionMasterId} completedContestList={this.state.completedContestList} ContestDetailShow={this.ContestDetailShow} openLeaderboard={this.openLeaderboard} />
                                                {
                                                    this.state.completedContestList.length == 0 && !this.state.isLoaderShow &&
                                                    <NoDataView
                                                        BG_IMAGE={Images.no_data_bg_image}
                                                        CENTER_IMAGE={Constants.DARK_THEME_ENABLE ? Images.DT_BRAND_LOGO_FULL : Images.NO_DATA_VIEW}
                                                        MESSAGE_1={MESSAGE_1 + ' ' + MESSAGE_2}
                                                        MESSAGE_2={''}
                                                        BUTTON_TEXT={AppLabels.GO_TO_LOBBY}
                                                        onClick={this.goToLobby}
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
                                <ContestDetailModal isStockF={true} {...this.props} contestStatus={this.state.selectedTab} IsContestDetailShow={this.state.showContestDetail} onJoinBtnClick={this.onSubmitBtnClick} IsContestDetailHide={this.ContestDetailHide} OpenContestDetailFor={this.state.FixtureData} LobyyData={this.state.LobyyData} isStockPF={true} 
                                activeTabIndex={activeTab} />
                            }
                            {showConfirmationPopUp &&
                                <ConfirmationPopup isStockF={true} IsConfirmationPopupShow={showConfirmationPopUp} IsConfirmationPopupHide={this.ConfirmatioPopUpHide} TeamListData={this.state.userTeamListSend} TotalTeam={TotalTeam} FixturedContest={this.state.FixtureContestData} ConfirmationClickEvent={this.ConfirmEvent} CreateTeamClickEvent={this.createTeamAndJoin} lobbyDataToPopup={this.state.FixtureData} fromContestListingScreen={true} createdLineUp={''} isStockPF={true} />
                            }
                            {showThankYouModal &&
                                <Thankyou from={'MyContest'} ThankyouModalShow={this.ThankYouModalShow} ThankYouModalHide={this.ThankYouModalHide} goToLobbyClickEvent={this.goToLobby} seeMyContestEvent={this.seeMyContest} isStock={true}/>
                            }
                            {
                                showPreview && <StockTeamPreview isFrom={this.state.selectedTab == Constants.CONTEST_UPCOMING ? 'preview' : 'point'} CollectionData={this.state.rootitem} openTeam={this.state.teamitem} isViewAllShown={showPreview} onViewAllHide={() => this.setState({ showPreview: false })} isTeamPrv={'true'} PlayerCardShow={this.PlayerCardShow} />
                            }
                            {
                                showUJC &&
                                <UnableJoinContest
                                    showM={showUJC}
                                    hideM={this.hideUJC}
                                />
                            }
                            {
                                showRules &&
                                <Suspense fallback={<div />} >
                                    <SPRules
                                        mShow={showRules}
                                        mHide={this.hideRulesModal}
                                    />
                                </Suspense>
                            }
                            {
                                showPlayerCard &&
                                <Suspense fallback={<div />} >
                                    <StockPlayerCard
                                        mShow={showPlayerCard}
                                        mHide={this.PlayerCardHide}
                                        playerData={playerDetails}
                                        IncZIndex={true} 
                                        isFCap={true}
                                    />
                                </Suspense>
                            }
                            {
                                showTimeOutAlert &&
                                <MyAlert
                                    isMyAlertShow={showTimeOutAlert}
                                    hidemodal={() => this.hideTimeOutModal()}
                                    isFrom={'TimeOutAlert'}
                                    message={AppLabels.JOIN_BEFORE_5MIN}
                                />
                            }
                            {
                                this.state.showSPCM && this.state.mycontestSPCM == 0 &&  
                                <CMSPMyContest {...this.props} cmData={{
                                    mHide: this.hideSPCM,
                                    mShow: this.showSPCM
                                }} />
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