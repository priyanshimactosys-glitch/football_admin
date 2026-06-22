import React, { Component,lazy, Suspense } from 'react';
import Skeleton,{SkeletonTheme} from 'react-loading-skeleton';
import { MyContext } from '../../views/Dashboard';
import NewPickemPredictionCard from './NewPickemPredictionCard';
import InfiniteScroll from 'react-infinite-scroll-component';
import {io} from "socket.io-client";
import CustomHeader from '../../components/CustomHeader';
import NewPickemShareModal from "./NewPickemShareModal";
import { _filter, _Map, Utilities,BannerRedirectLink } from '../../Utilities/Utilities';
import * as Constants from "../../helper/Constants";
import ls from 'local-storage';
import * as AL from "../../helper/AppLabels";
import * as WSC from "../../WSHelper/WSConstants";
import { getPickemFixtureList,getMyLobbyPickemTournament,getLobbyBanner } from '../../WSHelper/WSCallings';
import Images from '../../components/images';
import { NoDataView,LobbyBannerSlider } from '../CustomComponent';
import WSManager from "../../WSHelper/WSManager";
import Filter from "../../components/filter";
import NewPickemTourCard from './NewPickemTournamentCard';
const NewPickemTourSlider = lazy(()=>import('./NewPickemTourSlider'));
const NewPickemHTPModal = lazy(()=>import('./NewPickemHTPModal'));

var socket = '';
var bannerData = {}

class NewPickemLobby extends Component {
    constructor(props) {
        super(props);
        this._isMounted = false;
        this.state = {
            LData: this.props.data || '',
            sports_id: Constants.AppSelectedSport,
            showHTP: false,
            PickemConfigData: [],
            FixtureList: [],
            league_id: "",
            // feed_type: "",
            filterArray: [],
            showPickLFitlers: false,
            isListLoading: false,
            ShimmerList: [1, 2, 3, 4, 5, 6, 7],
            limit: 20,
            offset: 0,
            hasMore: false,
            showShareM: false,
            ShareItem:'',
            minCoin: parseInt(Utilities.getMasterData().min_bet_coins || 10),
            showCM: true,
            CoachMarkStatus: ls.get('pickem-coachmark') ? ls.get('pickem-coachmark') : 0,
            pageNo: 1,
            page_size: 20,
            myTournamentList: [],
            merchandiseList: [],
            TourMerchandiseList: [],
            showShadow: false,
            BannerList: [],
            // CoachMarkStatus: 0,
            onLoadCls: false
        }
    }

    componentDidMount() {
        window.addEventListener('scroll', this.onScrollList);
        setTimeout(() => {
            this.setState({
                onLoadCls: true
            })
        }, 10);
        if(Constants.IS_PICKEM){
            socket = io(WSC.nodeBaseURL,{ transports: ['websocket'] }).connect();
        }
        if (window.location.pathname === '/lobby') {        
            // this.getLeagueFilter();        
            this.checkOldUrl();
            this._isMounted = true;
            this.parseHistoryStateData(this.state.LData);
            this.getBannerList();
        }
    }

    onScrollList = (event) => {
        let scrollOffset = window.pageYOffset;
        if(scrollOffset>0){
            this.setState({
                showShadow: true
            })
        }
        else{
            this.setState({
                showShadow: false
            })
        }
    }

    componentWillMount() {
        this.setPickemMinMaxBidLimit();
    }

    setPickemMinMaxBidLimit=()=>{
        let PickemConfigData = this.state.PickemConfigData;
        PickemConfigData.min_value = Utilities.getMasterData().pickem_min || '10';
        PickemConfigData.max_value = Utilities.getMasterData().pickem_max || '100';
        this.setState({
            PickemConfigData: PickemConfigData
        })
    }

    checkOldUrl() {
        let url = window.location.href;
        let sports = '#' + Utilities.getSelectedSportsForUrl();
        if (!url.includes(sports)) {
            url = url + sports
        }
        if (!url.includes('#pickem')) {
            url = url + "#pickem";
        }
        window.history.replaceState("", "", url);
    }

    componentWillUnmount() {
        window.removeEventListener('scroll', this.onScrollList);
        this._isMounted = false;
        if(socket){
            socket.disconnect();
        }
    }

    UNSAFE_componentWillReceiveProps(nextProps) {
        if (this.state.sports_id != nextProps.selectedSport) {
            this.reload(nextProps);
        }
        if (this.state.showPickLFitlers != nextProps.showLobbyFitlers) {
            this.setState({ showPickLFitlers: nextProps.showLobbyFitlers })
        }
    }

    /**
     * @description method will be called when changing sports
     */
    reload = (nextProps) => {
        if (window.location.pathname.startsWith("/lobby")) {
            
            this.setState({
                FixtureList: [],
                
                offset: 0,
                sports_id: nextProps.selectedSport
            }, () => {
                
                WSManager.setFromConfirmPopupAddFunds(false);
                this.PickemFixtureList(0);
                if(WSManager.loggedIn()){
                    this.MyLobbyPickTour()
                }
                this.getBannerList();
                // this.getLeagueFilter();
            })
        }
    }

    /** 
     * @description api call to get baner listing from server
    */
    getBannerList = () => {
        let sports_id = Constants.AppSelectedSport;

        if (sports_id == null)
            return;
        if (bannerData[sports_id]) {
            this.parseBannerData(bannerData[sports_id])
        } else {
            setTimeout(async () => {
                this.setState({ isLoaderShow: true })
                let param = {
                    "sports_id": sports_id
                }
                var api_response_data = await getLobbyBanner(param);
                if (api_response_data && param.sports_id == Constants.AppSelectedSport) {
                    bannerData[sports_id] = api_response_data;
                    this.parseBannerData(api_response_data)
                }
                this.setState({ isLoaderShow: false })
            }, 1500);
        }
    }

    /** 
     * @description call to parse banner data
    */
    parseBannerData = (bdata) => {
        let refData = '';
        let temp = [];
        _Map(this.getSelectedbanners(bdata), (item, idx) => {
            if (item.banner_type_id == 2) {
                refData = item;
            }
            if (item.banner_type_id == 1) {
                let dateObj = Utilities.getUtcToLocal(item.schedule_date)
                if (Utilities.minuteDiffValue({ date: dateObj }) < 0) {
                    temp.push(item);
                }
            }
            else {
                temp.push(item);
            }
        })
        if(refData){
            setTimeout(() => {
                CustomHeader.showRCM(refData);
            }, 200);
        }
        this.setState({ BannerList: temp })
    }

    /** 
     * @description call to get selected banner data
    */
     getSelectedbanners(api_response_data) {
        let tempBannerList = [];
        for (let i = 0; i < api_response_data.length; i++) {
            let banner = api_response_data[i];
            if (WSManager.getToken() && WSManager.getToken() != '') {
                if (banner.banner_type_id == Constants.BANNER_TYPE_REFER_FRIEND
                    || banner.banner_type_id == Constants.BANNER_TYPE_DEPOSITE) {
                    if (banner.amount > 0)
                        tempBannerList.push(api_response_data[i]);
                }
                else if (banner.banner_type_id == '6') {
                    //TODO for banner type-6 add data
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

    /**
     * @description method to redirect user on appopriate screen when user click on banner
     * @param {*} banner_type_id - id of banner on which clicked
     */
    redirectLink = (result, isRFBanner) => {
        if(isRFBanner){
            this.showRFHTPModalFn()
        }
        else{
            BannerRedirectLink(result, this.props)
        }
    }

    parseHistoryStateData = (data) => {
        socket.disconnect();
        this.PickemFixtureList();
        this.joinPredictionRoom()
    }

    joinPredictionRoom = () => {
        socket.connect()
        socket.emit('JoinAddPickemRoom', {});
        socket.emit('JoinDeletePickemRoom', {});
        socket.on('NotifyNewPickem', (obj) => {
            if (this._isMounted && obj.pickem.sports_id === Constants.AppSelectedSport) {
                this.addFixture(obj)
                CustomHeader.showNewPToast(AL.NEW_PICKEM)
            }
        })
        socket.on('NotifyDeletePickem', (obj) => {
            if (this._isMounted && obj.sports_id === Constants.AppSelectedSport) {
                this.deleteFixture(obj)
            }
        })
    }

    addFixture = (obj) => {
        let pinnedArray = [];
        let tmpArray = [];
        this.setState({
            isListLoading: true
        })
        _Map(this.state.FixtureList, (item) => {
            if (item.is_pin == 1) {
                pinnedArray.push(item)
            } else {
                tmpArray.push(item)
            }
        })
        this.setState({
            FixtureList: [...pinnedArray, obj.pickem, ...tmpArray]
        },()=>{
            this.setState({
                isListLoading: false
            })
        });
    }

    // getLeagueFilter = async () => {
    //     if (this.state.sports_id == null)
    //         return;

    //     let param = {
    //         "sports_id": this.state.sports_id
    //     }

    //     this.setState({ isListLoading: true })
    //     delete param.limit;
    //     var api_response_data = await getPickemLeagueFilter(param);
    //     if (api_response_data) {
    //         this.setState({
    //             filterArray: api_response_data.data ? api_response_data.data.league_list : []
    //         })
    //     }
    //     this.setState({ isListLoading: false })
    // }

    fetchMoreData = () => {
        if (!this.state.isListLoading && this.state.hasMore) {
            this.PickemFixtureList()
        }
    }

    showHTPModal = () => {
        this.setState({
            showHTP: true
        })
    }

    hideHTPModal = () => {
        this.setState({
            showHTP: false
        })
    }

    clickEarnCoins = () => {
        if (WSManager.loggedIn()) {
            this.props.history.push("/earn-coins")
        } else {
            this.goToSignup()
        }
    }

    goToSignup = () => {
        this.props.history.push("/signup")
    }

    /**
     * @description - method to get fixtures listing from server/s3 bucket
     */
    PickemFixtureList = async () => {
        if (this.state.sports_id == null)
            return;
        let param = {
            "sports_id": this.state.sports_id,
            "league_id": this.state.league_id
        }

        param['limit'] = this.state.limit;
        param['offset'] = this.state.offset;
        // if(this.state.feed_type != ''){
        //     param['feed_type'] = this.state.feed_type;
        // }

        if (!param.offset || param.offset == 0) {
            this.setState({ isListLoading: true })
        }
        getPickemFixtureList(param).then((responseJson) => {
            this.setState({ isListLoading: false })
            if (responseJson.response_code === WSC.successCode) {
                let data = responseJson.data.fixture_list || [];
                let merc_data = responseJson.data.merchandise_list || [];
                let tmpArray = [];
                let tmpLeagues = []; 
                if (param.offset == 0) {
                    _Map(data,(obj)=>{
                        if (Utilities.minuteDiffValue({ date: obj.game_starts_in }) < 0 || obj.is_tournament == 1) {
                            tmpArray.push(obj);
                            let objLeague = { league_id: obj.league_id, league_name: obj.league_name }
                            if (tmpLeagues.filter(e => e.league_id === objLeague.league_id).length === 0) {
                                tmpLeagues.push(objLeague)
                            }
                        }
                    })
                    this.setState({
                        FixtureList: data || [],
                        OriginalFixtureList: tmpArray || [],
                        hasMore : data.length >= param.limit,
                        offset: data.length,
                        filterArray: tmpLeagues ,
                        merchandiseList: merc_data || []
                    });
                }
                else{
                    tmpLeagues = this.state.filterArray
                    _Map(data,(obj)=>{
                        if (Utilities.minuteDiffValue({ date: obj.game_starts_in }) < 0 || obj.is_tournament == 1) {
                            tmpArray.push(obj);
                            let objLeague = { league_id: obj.league_id, league_name: obj.league_name }
                            if (tmpLeagues.filter(e => e.league_id === objLeague.league_id).length === 0) {
                                tmpLeagues.push(objLeague)
                            }
                        }
                    })
                    let fdata = data
                    if(this.state.league_id != ''){
                        fdata = _filter(data, (obj) => {
                            return this.state.league_id == obj.league_id
                        })
                    }
                    this.setState({
                        FixtureList: [...this.state.FixtureList, ...fdata],
                        OriginalFixtureList: [...this.state.OriginalFixtureList, ...tmpArray],
                        hasMore : data.length >= param.limit,
                        offset: this.state.offset + data.length,
                        filterArray: tmpLeagues
                        // filterArray: [...this.state.filterArray ,...tmpLeagues ]
                    });
                }
            }
        })
        if(WSManager.loggedIn()){
            this.MyLobbyPickTour()
        }
    }

    MyLobbyPickTour=() => {        
        if (this.state.sports_id == null)
            return;
        let param = {
            "sports_id": this.state.sports_id,
            "pageNo": this.state.pageNo,
            "page_size": this.state.page_size
        }
        getMyLobbyPickemTournament(param).then((responseJson) => {
            this.setState({ isListLoading: false })
            if (responseJson.response_code === WSC.successCode) {
                this.setState({
                    myTournamentList: responseJson.data.fixture_list || [],
                    TourMerchandiseList: responseJson.data.merchandise_list || []
                })
            }
        })
    }

    removePrecitedQue = (item) => {
        this.deleteFixture(item)
    }

    timerCallback = (item) => {
        this.deleteFixture(item)
    }

    deleteFixture = (item) => {
        this.setState({
            isListLoading: true
        })
        let fArray = _filter(this.state.FixtureList, (obj) => {
            return item.pickem_id != obj.pickem_id
        })
        this.setState({
            FixtureList: fArray,
            isListLoading: false
        },()=>{
            if(fArray.length <= 5 && this.state.hasMore){
                this.setState({
                    offset: fArray.length
                },()=>{
                    this.fetchMoreData()
                })
            }
        })
    }
    /** 
    @description show lobby filters 
    */
    showFilter = () => {
        this.setState({ showPickLFitlers: true })
    }
    /** 
   @description hide lobby filters 
   */
    hideFilter = () => {
        this.setState({ showPickLFitlers: false })
        this.props.hideFilterData()
    }
    /** 
    @description Apply filters and load data accordingly
    */
    filterByLeague = (filterBy) => {
        let league_id = filterBy && filterBy.league_id ? filterBy.league_id : '';
        let fArray = []
        if(league_id != ''){
            fArray = _filter(this.state.OriginalFixtureList, (obj) => {
                return filterBy.league_id == obj.league_id
            })
        }
        this.setState({
            FixtureList: league_id == '' ? this.state.OriginalFixtureList : fArray,
            league_id: league_id,
            showPickLFitlers: false,
            // pageNo: 1
        }, () => {
            // Utilities.scrollToTop()
        })
        this.props.hideFilterData()

    }

    showShareM = (data) => {
        this.setState({
            showShareM: true,
        });
    }

    hideShareM = () => {
        this.setState({
            showShareM: false,
        });
    }

    showCM = () => {
        this.setState({ showCM: true })

    }

    hidePropCM = () => {
        this.setState({ showCM: false });
    }

    shareContest(event, data) {
        if (WSManager.loggedIn()) {
            event.stopPropagation();
            this.setState({ 
                showShareM: true, 
                ShareItem: data 
            })
        } else {
            this.goToSignup()
        }
    }

    goToDFS = () => {
        WSManager.setPickedGameType(Constants.GameType.Pred);
        let gameType = Utilities.getMasterData().sports_hub;
        let HGLIST = _filter(gameType, (obj) => {
            return obj.game_key == Constants.GameType.Pred;
        })
        let lsSport = ls.get('selectedSports');
        if(HGLIST[0].allowed_sports.includes(lsSport)){
            window.location.replace("/lobby#" + Utilities.getSelectedSportsForUrl());
        }
        else{
            let sport = HGLIST[0].allowed_sports[0];
            ls.set('selectedSports', sport);
            Constants.setValue.setAppSelectedSport(sport);
            window.location.replace("/lobby#" + Utilities.getSelectedSportsForUrl());
        }
    }

    renderPREDCard = () => {
        if(Utilities.getMasterData().a_sports_prediction_bnr != 1){
            return ''
        }
        let bannerImg = Utilities.getMasterData().sports_prediction_bnr;
        if (Constants.IS_PREDICTION) {
            return ( bannerImg ?
                    <div onClick={this.goToPRED} className="prd-card-img-only" >
                        <img className="img-shape" src={Utilities.getSettingURL(bannerImg)} alt='' />
                    </div>
                    :
                <div onClick={this.goToPRED} className="pickem-prediction-outer-card is-card">
                    <div className="dfs-card" >
                        <img className="img-dfs-shape" src={Images.PICKEM_SHAPE_IMG} alt='' />
                        <div className="dfs-c">
                            <p>
                                {/* Pool betting is always fun, Bet on Correct Prediction and Win Huge */}
                                Picking a winner is always fun, stake coins on correct prediction and win huge
                                <a href className="button">Play Now!</a>
                            </p>
                            <img className="img-dfs" src={Images.PICKEM_IMG} alt='' />
                        </div>
                    </div>
                </div>
            )
        }
        return ''
    }

    viewAllTournament=()=>{
        this.props.history.push({ pathname: '/my-contests' });
    }

    joinTournament=(item)=>{
        let isFor = (item.status == 2 || item.status == 3) ? 'completed' : 'upcoming';
        let leaguename = item.league_name.replace(/ /g, '');
        let dateformaturl = Utilities.getUtcToLocal(item.start_date);
        dateformaturl = new Date(dateformaturl);
        let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
        let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
        dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();

        let tourPath = '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/pickem/match-list/' + item.pickem_id + '/' + leaguename + "/" + dateformaturl
        this.props.history.push({ 
            pathname: tourPath.toLowerCase(), 
            state: {
                data: item,
                isFor: isFor || 'upcoming',
                merchandiseList: this.state.TourMerchandiseList
            } 
        })
    }

    render() {
        const { 
            showHTP, 
            FixtureList, 
            PickemConfigData, 
            showPickLFitlers, 
            league_id, 
            filterArray,
            isListLoading, 
            ShimmerList,
            hasMore,
            showShareM,
            ShareItem,
            merchandiseList,
            TourMerchandiseList,
            minCoin,
            myTournamentList,
            showShadow,
            BannerList
        } = this.state;
        let FitlerOptions = {
            showPickLFitlers: showPickLFitlers,
            filtered_league_id: league_id
        }
        var showLobbySportsTab = process.env.REACT_APP_LOBBY_SPORTS_ENABLE == 1 ? true : false
        let bannerLength = BannerList.length;
        return (
            <MyContext.Consumer>
                {(context) => (
                    <div className="transparent-header web-container pickem-web-container">
                        {
                            !isListLoading && 
                            <Filter
                                {...this.props}
                                selectedFilter={{
                                    league_id:league_id,
                                    // feed_type: feed_type
                                }}
                                leagueList={filterArray}
                                FitlerOptions={FitlerOptions}
                                hideFilter={this.hideFilter}
                                filterByLeague={this.filterByLeague}
                            ></Filter>
                        }
                        <div className={"header-fixed-strip" + (showLobbySportsTab ? " header-fixed-strip-2" : '') + (bannerLength > 0 ? ' pb-0' : '')}>
                            <div className={"strip-content" + (showShadow ? ' strip-content-shadow' : '')}>
                                <span>{AL.PICKEM}</span>
                                <a
                                    href
                                    onClick={() => { this.showHTPModal() }}
                                >
                                    {/* <i className="icon-question"></i> */}
                                    {AL.HOW_TO_PLAY}?
                                </a>
                                {/* <a
                                    href
                                    onClick={() => { this.clickEarnCoins() }}
                                    className={`${this.state.onLoadCls ? 'add-ani' : ''}`}
                                >
                                    <img className="coin-img" src={Images.IC_COIN} alt="" />
                                    {AL.EARN_COINS_LOWCASE}
                                </a> */}
                            </div>
                        </div>
                        <div className={bannerLength > 0 ? 'banner-v animation' : 'banner-v'}>
                            {
                                bannerLength > 0 && <LobbyBannerSlider BannerList={BannerList} redirectLink={this.redirectLink.bind(this)} isFor={'pickem'} />
                            }
                        </div>
                        {/* <div className="min-coin-text">{AL.YOU_CAN_ENTER_WITH_MINIMUM} {minCoin} {AL.COINS}</div> */}
                        {
                            myTournamentList && myTournamentList.length > 0 &&
                                <div className="tour-slider-wrapper">
                                    <NewPickemTourSlider 
                                        viewAll={this.viewAllTournament} 
                                        List={myTournamentList} 
                                        isFrom={'LSlider'} 
                                        joinTournament={this.joinTournament}
                                        MerchandiseList= {TourMerchandiseList}
                                    />
                                </div>
                        }
                        <div className="pick-list">
                            <InfiniteScroll                                    
                                    dataLength={FixtureList.length}
                                    pullDownToRefresh={false}
                                    hasMore={hasMore && !isListLoading}
                                    next={this.fetchMoreData.bind(this)}
                                >
                                    {
                                        !isListLoading && FixtureList && FixtureList.length > 0 && FixtureList.map((item, idx) => {
                                            return (
                                                <React.Fragment>
                                                    <>
                                                        {
                                                            item.is_tournament == '1'
                                                            ?
                                                            <NewPickemTourCard 
                                                                data={{
                                                                    item: item,
                                                                    isFrom: 'Lobby',
                                                                    showHTPModal: ()=>this.showHTPModal(),
                                                                    joinTournament: ()=>this.joinTournament(item),
                                                                    MerchandiseList: merchandiseList
                                                                }}
                                                            />
                                                            :
                                                            <NewPickemPredictionCard 
                                                                {...this.props} 
                                                                isFrom='Lobby'
                                                                item={item} 
                                                                removePrecitedQue={this.removePrecitedQue} 
                                                                PickemConfigData={PickemConfigData} 
                                                                timerCallback= {() => this.timerCallback(item)}
                                                                showShareM={showShareM}
                                                                shareContest= {this.shareContest.bind(this)}
                                                            />
                                                        }
                                                    </>
                                                    {
                                                        FixtureList.length < 3 &&                                                    
                                                        idx === 0 && this.renderPREDCard()
                                                    }
                                                    {
                                                        FixtureList.length > 2 &&
                                                        idx === 2 && this.renderPREDCard()
                                                    }
                                                </React.Fragment>
                                            )
                                        })
                                    }
                            </InfiniteScroll>
                        </div>
                        {
                            FixtureList && FixtureList.length == 0 && !isListLoading &&
                            <NoDataView
                                BG_IMAGE={Images.no_data_bg_image}
                                CENTER_IMAGE={Constants.DARK_THEME_ENABLE ? Images.DT_BRAND_LOGO_FULL : Images.BRAND_LOGO_FULL}
                                MESSAGE_1={AL.MORE_COMING_SOON}
                                MESSAGE_2={''}//{league_id != '' ? AL.NO_DATA_FOR_FILTER : AL.NO_DATA_TO_SHOW}
                            />
                        }
                        {
                            (FixtureList.length === 0 && isListLoading) &&
                            ShimmerList.map((item, index) => {
                                return (
                                    <SkeletonTheme key={index} color={Constants.DARK_THEME_ENABLE ? "#030409" : null} highlightColor={Constants.DARK_THEME_ENABLE ? "#0E2739" : null}>                                  
                                        <div className="contest-list pickem-lobby-shimmer">
                                            <div className="shimmer-container">
                                                <div className="shimmer-top-view">
                                                    <div className="shimmer-top-inner-view">
                                                        <div className="shimmer-image predict ">
                                                            <Skeleton width={24} height={24} circle={true} />
                                                        </div>
                                                        <div className="shimmer-line predict">
                                                            <Skeleton height={34} width={34} />
                                                        </div>                                                        
                                                        <div className="shimmer-line predict">
                                                            <Skeleton height={14} width={'50%'} />
                                                        </div>                                                        
                                                    </div>
                                                    <div className="shimmer-top-inner-view">
                                                        <div className="shimmer-image predict">
                                                            <Skeleton width={24} height={24} circle={true} />
                                                        </div>
                                                        <div className="shimmer-line predict">
                                                            <Skeleton height={34} width={34} />
                                                        </div>                                                        
                                                        <div className="shimmer-line predict">
                                                            <Skeleton height={14} width={'50%'} />
                                                        </div>                                                        
                                                    </div>
                                                </div>
                                                <div className="shimmer-bottom-view m-0">
                                                    <div className="progress-bar-default">
                                                        <Skeleton height={8} width={'100%'} />
                                                    </div>
                                                    <div className="progress-bar-default">
                                                        <Skeleton height={8} width={'100%'} />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </SkeletonTheme>
                                )
                            })
                        }

                        {
                            showHTP &&
                            <Suspense fallback={<div />} >
                                <NewPickemHTPModal
                                    ModalData={{
                                        show: showHTP,
                                        hide: this.hideHTPModal
                                    }}
                                />
                            </Suspense>

                        }

                        {
                            showShareM &&
                            <NewPickemShareModal
                                {...this.props}
                                preData={{
                                    mShow: showShareM,
                                    mHide: this.hideShareM,
                                    spData: ShareItem
                                }}
                             />
                        }

                        {/* {
                            this.state.showCM && 
                            this.state.CoachMarkStatus == 0 &&
                            <PickemCoachMark {...this.props} cmData={{
                                mHide: this.hidePropCM,
                                mShow: this.showCM
                            }} />
                        } */}

                    </div>
                )
                }
            </MyContext.Consumer>
        )
    }
}

export default NewPickemLobby;
