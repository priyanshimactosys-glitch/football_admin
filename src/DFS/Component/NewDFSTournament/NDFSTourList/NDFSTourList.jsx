import React, { Component, lazy, Suspense } from 'react';
import * as WSC from "WSHelper/WSConstants";
import { AL } from "helper/AppLabels";
import Images from 'components/images';
import {  Row, Col } from 'react-bootstrap';
import { getDFSTTournamentList, getLobbyBanner, getDFSTTournamentLeaderboard, getMerchandiseList, getUserAadharDetail } from 'WSHelper/WSCallings';
import WSManager from "WSHelper/WSManager";
import { Helmet } from "react-helmet";
import MetaData from "helper/MetaData";
import { _times, Utilities, _Map, BannerRedirectLink, _isEmpty, isResponsiveModule, _isUndefined } from 'Utilities/Utilities';
import CustomHeader from 'components/CustomHeader';
import { AppSelectedSport, DARK_THEME_ENABLE, BANNER_TYPE_REFER_FRIEND, BANNER_TYPE_DEPOSITE } from 'helper/Constants';
import NDFSTourCard from '../NDFSTourCard';
import { NoDataView, LobbyBannerSlider } from 'Component/CustomComponent';
import DFSTRulesModal from '../DFSTRulesModal';
import { RFHTPModal } from 'Modals';
import NDFSFixtureDetailModal from '../NDFSFixtureDetailModal';
import FieldView from "DFS/FieldView/FieldView";
import MetaComponent from 'Component/MetaComponent';
import ls from 'local-storage';
import DFSTourCard from '../NDFSTourCard/DFSTourCard';
import { getTeamDetails } from 'DFS/Actions';
import { Trans } from 'react-i18next';
const DFSTourHTPModal = lazy(() => import('../DFSTourHTPModal'));
var bannerData = {}
class NDFSTourList extends Component {
    constructor(props) {
        super(props)
        this.state = {
            tournamentList: [],
            isListLoading: false,
            showHTP: false,
            showRulesModal: false,
            BannerList: [],
            selectedTab: "TOURNAMENT",
            leaderboardData: [],
            isLoaderShow: false,
            ownList: [],
            pageNo: 1,
            hasMore: true,
            page_size: 20,
            selectvalue: [],
            selectedOption: [],
            activeUserDetail: [],
            showFieldView: false,
            showFixDetail: false,
            activeFix: '',
            AllLineUPData: '',
            premierLeagueData: [],
            league_id: '',
            filterArray: [],
            filteredTour: [],
            tournamentListFilter: [],
            filterSatats: false,
            merchandiseList : [],
            aadharData: '',
            sports_id: AppSelectedSport
        }
    }
    componentDidMount = () => {
        this.getTourList()
        this.getBannerList();
        this.getMerchandiseListData();
         if (WSManager.loggedIn() && Utilities.getMasterData().a_aadhar == "1") {
                    if(WSManager.getProfile().aadhar_status != 1){
                        getUserAadharDetail().then((responseJson) => {
                            if (responseJson && responseJson.response_code == WSC.successCode) {
                                this.setState({ aadharData: responseJson.data },()=>{
                                    WSManager.updateProfile(this.state.aadharData)
                                });
                            }
                        })
                    }
                    else{
                        let aadarData = {
                            'aadhar_status': WSManager.getProfile().aadhar_status,
                            "aadhar_id": WSManager.getProfile().aadhar_detail.aadhar_id
                        }
                        this.setState({ aadharData: aadarData });
                    }
                }
    }
    reload = (nextProps) => {
        if (window.location.pathname.includes("/dfs-tournament-list")) {
            this.setState({
                sports_id: ls.get("selectedSports") || nextProps.selectedSport,
                updatedLiveMatch: {},
                BannerList : []
            }, () => {
                this.getTourList()
                this.getBannerList();
                this.getMerchandiseListData();
            })
        }
    }
    UNSAFE_componentWillReceiveProps(nextProps) {
        if(_isUndefined(this.state.sports_id)) return;
        if (this.state.sports_id != nextProps.selectedSport) {
            this.reload(nextProps);
        }
    }
    getTourList = async () => {
        if (AppSelectedSport == null)
            return;
        this.setState({
            isListLoading: true
        })
        let param = {
            "sports_id": ls.get("selectedSports") || AppSelectedSport,
            "status": 0
        }
        let apiResponse = await getDFSTTournamentList(param)
        let data = apiResponse.data;
        let tournamentFilterData = data.filter((item, idx) => {
            return (item.status == 3 ? item :
                Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') > Utilities.getFormatedDateTime(Utilities.getUtcToLocal(item.start_date), 'YYYY-MM-DD HH:mm ')
            )
        })
        let dataTournament = tournamentFilterData.map((item, idx) => {
            return { "label": item.name, "value": item.tournament_id, "statusItem": item.status, "startedDate": item.start_date, "modifiedDate": item.modified_date }
        })
        if (data.length > 0) {
            this.setState({
                premierLeagueData: data.filter((value, index, self) =>
                    index === self.findIndex((t) => (
                        t.league === value.league && t.is_featured == "1"
                    ))
                )
            })
        }
        if (apiResponse) {
            this.setState({
                tournamentList: apiResponse.data,
                filteredTour: apiResponse.data,
                isListLoading: false,
                selectvalue: _isEmpty(dataTournament) ? [] : dataTournament,
                selectedOption: _isEmpty(dataTournament) ? [] : dataTournament[0]
            })
        }
    }
    goToDetail = (item) => {
        // if(WSManager.loggedIn()){
        this.props.history.push({
            pathname: '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/dfs-tournament-detail/' + item.tournament_id,
            state: {
                tourId: item.tournament_id,
                completedItem: item.status == 3 ? true : false,
                isFrom: 'ndfs-tour'
            }
        })
    // }else {
    //     setTimeout(() => {
    //         this.props.history.push({ pathname: '/signup' })
    //         Utilities.showToast(AL.Please_Login_Signup_First, 3000);
    //     }, 10);
    // }
}
    showDFSHTPModal = () => {
        this.props.history.push({ pathname: '/htp-dfs-tournament' });  
    }
    hideDFSHTPModal = () => {
        this.setState({
            showHTP: false
        })
    }
    openRulesModal = () => {
        this.setState({
            showRulesModal: true,
        });
    }
    hideRulesModal = () => {
        this.setState({
            showRulesModal: false,
        });
    }
    getBannerList = () => {
        let sports_id = AppSelectedSport;
        if (sports_id == null)
            return;
        if (bannerData[sports_id]) {
            this.parseBannerData(bannerData[sports_id])
        } else {
            setTimeout(async () => {
                this.setState({ isLoaderShow: true })
                let param = {
                    "sports_id": ls.get("selectedSports") || sports_id
                }
                var api_response_data = await getLobbyBanner(param);
                if (api_response_data && param.sports_id == AppSelectedSport) {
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
    sideViewHide = () => {
        this.setState({
            showFieldView: false,
        })
    }
    getSelectedbanners(api_response_data) {
        let tempBannerList = [];
        for (let i = 0; i < api_response_data.length; i++) {
            let banner = api_response_data[i];
            if (WSManager.getToken() && WSManager.getToken() != '') {
                if (banner.banner_type_id == BANNER_TYPE_REFER_FRIEND
                    || banner.banner_type_id == BANNER_TYPE_DEPOSITE) {
                    if (banner.amount > 0)
                        tempBannerList.push(api_response_data[i]);
                }
                else if (banner.banner_type_id == '6') {
                }
                else {
                    tempBannerList.push(api_response_data[i]);
                }
            }
            else {
                if (banner.banner_type_id == '6') {
                    tempBannerList.push(api_response_data[i]);
                }
            }
        }
        return tempBannerList;
    }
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
                    Utilities.showToast(AL.Please_Login_Signup_First, 3000);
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
    onTabClick = (selectedTab) => {
        this.setState({ selectedTab: selectedTab }, () => {
            if (selectedTab == 'LEADERBOARD' && this.state.selectedOption && this.state.selectedOption.value) {
                this.callLeaderboardApi()
            }
        });
    }
    callLeaderboardApi = async () => {
        let sports_id = AppSelectedSport;
        if (AppSelectedSport == null)
            return;
        this.setState({ isLoaderShow: true })
        let param = {
            "sports_id": sports_id,
            "tournament_id": this.state.selectedOption.value ? this.state.selectedOption.value : "",
            "page_size": this.state.page_size,
            "page_no": this.state.pageNo
        }
        if(this.state.pageNo != "6"){
        let apiResponse = await getDFSTTournamentLeaderboard(param)
        if (apiResponse) {
            let data = apiResponse.data
            let OwnData = []
            if (data.own && this.state.pageNo == 1) {
                OwnData.push(data.own)
            }
            this.setState({
                leaderboardData: this.state.pageNo == 1 ? data.users : [...this.state.leaderboardData, ...data.users],
                ownList: this.state.pageNo == 1 ? OwnData : this.state.ownList,
                pageNo: this.state.pageNo + 1,
                isLoaderShow: false,
                hasMore: data.users.length === this.state.page_size
            })
        }
    }
    }
    onLoadMore() {
        const { isLoaderShow, hasMore } = this.state
        if (!isLoaderShow && hasMore) {
            this.setState({ hasMore: false })
            this.callLeaderboardApi()
        }
    }
    handleChange = (selectedOptionValue) => {
        this.setState({
            selectedOption: selectedOptionValue,
            pageNo: 1,
            hasMore: true,
            leaderboardData: []
        }, () =>
            this.callLeaderboardApi()
        );
    };
    openFixDetail = (e, item) => {
        this.setState({
            activeUserDetail: item,
            showFixDetail: true
        })
    }
    hideFixDetail = () => {
        this.setState({
            showFixDetail: false,
            activeUserDetail: '',
            showFieldView: false
        })
    }
    showFieldView = (item, lm, val) => {
        this.setState({ showFieldView: false })
        let sports_id = AppSelectedSport;
        let teamname = item.collection_name.split(" vs ")
        item['home'] = teamname[0]
        item['away'] = teamname[1]
        let param = {
            'lineup_master_contest_id': val == "1" ? lm.lmc_id : item.lmc_id,
            'lineup_master_id': val == "1" ? lm.lm_id : item.lm_id,
            "sports_id": sports_id
        }
        let apiCall = getTeamDetails
        apiCall(param, item.collection_master_id).then((responseJson) => {
            if (responseJson.response_code == WSC.successCode) {
                let data = responseJson.data
                data['all_position'] = responseJson.data.pos_list;
                this.setState({
                    AllLineUPData: data
                }, () => {
                    this.setState({
                        showFieldView: true,
                        activeFix: item
                    });
                })
            }
        })
    }
    hideFieldView = () => {
        this.setState({
            showFieldView: false,
            activeFix: ''
        })
    }
    showCompltedList = () => {
        if (WSManager.loggedIn()) {
            this.props.history.push({
                pathname: '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/dfs-completed-list'
            })
        }
        else {
            setTimeout(() => {
                this.props.history.push({ pathname: '/signup' })
                Utilities.showToast(AL.Please_Login_Signup_First, 3000);
            }, 10);
        }
    }
    activeTabsPremium = (item) => {
        const { league_id, tournamentList } = this.state;
        if (league_id == item.league_id) {
            this.setState({
                league_id: ''
            })
            this.setState({
                tournamentList: tournamentList,
                filterSatats: false
            })

        } else {
            this.setState({
                league_id: item.league_id
            })
            let { filteredTour } = this.state;
            let data = filteredTour.filter((obj) => obj.league_id == item.league_id)
            this.setState({
                tournamentListFilter: data,
                filterSatats: true
            })
        }
    }
    gotoBackScreen = () => {
        this.props.history.goBack()
    }
    getMerchandiseListData = () => {
        getMerchandiseList().then((responseJson) => {
            if (responseJson && responseJson.response_code == WSC.successCode) {
                 this.setState({
                    merchandiseList : responseJson.data
                 })
            }
        });
    };
    render() {
        const { tournamentList, isListLoading, showHTP, showRulesModal, BannerList, showRFHTPModal, activeUserDetail, showFixDetail, showFieldView, activeFix, AllLineUPData, tournamentListFilter, filterSatats } = this.state;
        let bannerLength = BannerList.length;
        const HeaderOption = {
            back: true,
            MLogo: true,
            hideShadow: true,
            isPrimary: DARK_THEME_ENABLE ? false : true,
            notification: true,
            isFrom: 'LBlobby'
        }
        return (
            <div className="dfs-tour-container DFS-tour-lobby pick-tour-lobby ">
                <div className={`page-heading-block mt-4 ${isResponsiveModule(1)}`}>
                    <div className='page-title-block d-flex dfs-heading-back-lf'>
                        <button className='btn btn-back-link' onClick={() => this.gotoBackScreen()}>
                            <i className='icon-left-arrow' />
                        </button>
                        <div className="mdl-nm">
                            <Trans>DFS Tournament</Trans>
                        </div>
                        <span className='dfs-question-htp' onClick={(e) => { this.showDFSHTPModal(e) }}>?</span>
                    </div>
                    <div className="col-auto main-action-wrap">
                        {WSManager.loggedIn() && <a className='dfs-btn-rounded none-line' onClick={() => this.showCompltedList()}>
                            {AL.VIEW_ALL} {" "}{AL.COMPLETED}
                        </a>}
                    </div>
                </div>
                <MetaComponent page="lobby" />
                <Helmet titleTemplate={`${MetaData.template} | %s`}>
                    <title>{MetaData.DFSTourList.title}</title>
                    <meta name="description" content={MetaData.DFSTourList.description} />
                    <meta name="keywords" content={MetaData.DFSTourList.keywords}></meta>
                </Helmet>
                <CustomHeader {...this.props} HeaderOption={HeaderOption} />
                {
                    bannerLength > 0 &&
                    <div className={bannerLength > 0 ? 'banner-v animation' : 'banner-v'}>
                        {
                            bannerLength > 0 && <LobbyBannerSlider BannerList={BannerList} redirectLink={this.redirectLink.bind(this)} />
                        }
                    </div>
                }
                <Row className="clearfix">
                    <Col className="" xs={12}>
                        <div className={`header-fixed-strip header-fixed-strip-2 dfs-strip-mob  ${bannerLength == 0 ? ' mt-4 ' : ' '}`}>
                            <div className="strip-content">
                                <span className='dfs-txt'><Trans>DFS Tournament</Trans> <i className='icon-question' onClick={(e) => { this.showDFSHTPModal(e) }}></i></span>
                                {WSManager.loggedIn() && <a className='dfs-btn-cmtm' onClick={() => this.showCompltedList()}>
                                    {AL.COMPLETED}
                                </a>}
                            </div>
                        </div>
                        <div {...{ className: `pickem-tour-container dfs-tour-container dfs-tour-container-new ${isResponsiveModule(1)}` }}>
                            <div className="Upcoming-block">
                                <div className={`dfs-upcoming-main-row  ${isResponsiveModule(1)} ${tournamentList && tournamentList.length == 0 ? " dfs-upcoming-main-row-noData" : "" }`}>
                                    {
                                        !filterSatats && !isListLoading && tournamentList && tournamentList.length > 0 &&
                                        _Map(tournamentList, (item, idx) => {
                                            let sDate = item.start_date ? new Date(Utilities.getUtcToLocal(item.start_date)) : null;
                                            let game_starts_in = sDate ? Date.parse(sDate) : null;
                                            item['game_starts_in'] = game_starts_in;
                                             const { sponser_footer_banner } = Utilities.getMasterData().sponser_footer_banner;
                                            let officialBannerList = sponser_footer_banner.filter(banner => banner.category_id == 1)
                                            return (
                                                <DFSTourCard item={{ ...item, game_starts_in }} aadharData={this.state.aadharData} indexNumber={idx} goToDetail={() => this.goToDetail(item)} getTourList={() => this.getTourList()} merchandiseList={this.state.merchandiseList} officialBannerList={officialBannerList}  showDFSHTPModal = {(e) => { this.showDFSHTPModal(e) }} />
                                            )
                                        })
                                    }
                                    {
                                        !filterSatats && !isListLoading && tournamentList && tournamentList.length == 0 &&
                                        <NoDataView
                                            BG_IMAGE={Images.no_data_bg_image}
                                            CENTER_IMAGE={DARK_THEME_ENABLE ? Images.DT_BRAND_LOGO_FULL : Images.NO_DATA_VIEW}
                                            MESSAGE_1={AL.NO_DATA_AVAILABLE}
                                        />
                                    }
                                    {
                                        filterSatats && !isListLoading && tournamentListFilter && tournamentListFilter.length > 0 &&
                                        _Map(tournamentListFilter, (item, idx) => {
                                            return (
                                                <NDFSTourCard
                                                    item={item}
                                                    goToDetail={() => this.goToDetail(item)}
                                                />
                                            )
                                        })
                                    }
                                    {
                                        filterSatats && !isListLoading && tournamentListFilter && tournamentListFilter.length == 0 &&
                                        <NoDataView
                                            BG_IMAGE={Images.no_data_bg_image}
                                            CENTER_IMAGE={DARK_THEME_ENABLE ? Images.DT_BRAND_LOGO_FULL : Images.NO_DATA_VIEW}
                                            MESSAGE_1={AL.NO_DATA_AVAILABLE}
                                        />
                                    }
                                </div>
                            </div>
                        </div>
                        {
                            showHTP &&
                            <Suspense fallback={<div />} >
                                <DFSTourHTPModal
                                    mShow={showHTP}
                                    mHide={this.hideDFSHTPModal}
                                    rulesModal={this.openRulesModal}
                                    isResponsive={isResponsiveModule()}
                                />
                            </Suspense>
                        }
                        {showRulesModal &&
                            <DFSTRulesModal mShow={showRulesModal} mHide={this.hideRulesModal} />
                        }
                        {
                            showRFHTPModal &&
                            <RFHTPModal
                                isShow={showRFHTPModal}
                                isHide={this.hideRFHTPModalFn}
                            />
                        }
                    </Col>
                </Row>
                {
                    showFixDetail &&
                    <NDFSFixtureDetailModal
                        {...this.props}
                        show={showFixDetail}
                        hide={this.hideFixDetail}
                        activeUserDetail={activeUserDetail}
                        showFieldView={this.showFieldView}
                    />
                }
                {
                    showFieldView &&
                    <FieldView
                        SelectedLineup={AllLineUPData ? AllLineUPData.lineup : ''}
                        MasterData={AllLineUPData || ''}
                        isFrom={'rank-view'}
                        showTeamCount={true}
                        LobyyData={activeFix}
                        team_name={AllLineUPData ? (AllLineUPData.team_name || '') : ''}
                        showFieldV={showFieldView}
                        userName={activeUserDetail.user_name}
                        hideFieldV={this.hideFieldView.bind(this)}
                        current_sport={AppSelectedSport}
                        team_count={AllLineUPData ? AllLineUPData.team_count : []}
                        allPosition={AllLineUPData.all_position}
                        teamDetails={AllLineUPData || ''}
                        isTourLB={true}
                        benchPlayer={AllLineUPData ? AllLineUPData.bench : ''}
                        sideViewHide={this.sideViewHide}
                    />
                }
            </div>
        );
    }
}
export default NDFSTourList;

