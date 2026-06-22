import React, { Component, Suspense, lazy } from "react";
import {  Tab, Row, Col, Nav, NavItem } from 'react-bootstrap';
import Helmet from 'react-helmet';
import MetaData from '../../helper/MetaData';
import Skeleton,{SkeletonTheme} from 'react-loading-skeleton';
import { Utilities, _filter, _Map } from '../../Utilities/Utilities';
import InfiniteScroll from 'react-infinite-scroll-component';
import { getPickemTournamentMatch,getPickemTournamentDetail, getPickemJoinTournament,editTournamentPickem,submitTourPickem ,getPickemTournamentRules} from '../../WSHelper/WSCallings';
import { MyContext } from '../../views/Dashboard';
import * as AL from "../../helper/AppLabels";
import * as WSC from "../../WSHelper/WSConstants";
import { NoDataView } from '../CustomComponent';
import Images from '../../components/images';
import WSManager from "../../WSHelper/WSManager";
import * as Constants from "../../helper/Constants";
import CustomHeader from '../../components/CustomHeader';
import NewPickemPredictionCard from "./NewPickemPredictionCard";
const ReactSlickSlider = lazy(()=>import('../CustomComponent/ReactSlickSlider'));
const TourPrizeRulesModal = lazy(()=>import('./NewPickemTourPrizeRulesModal'));
const AlertPickAction = lazy(()=>import('./AlertPickAction'));
var globalThis = null;

/**
  * @description Display shimmer effects while loading list
  * @return UI components
*/
const Shimmer = ({ index }) => {
    return (
        <SkeletonTheme color={Constants.DARK_THEME_ENABLE ? "#161920" : null} highlightColor={Constants.DARK_THEME_ENABLE ? "#0E2739" : null}>
            <div key={index} className="pickem-card-shimmer m">
                <div className="shimmer-container">
                    <div className="shimmer-top-view text-center">
                        <div className="shimmer-line">
                            <Skeleton height={15} width={100}  />
                        </div>
                    </div>
                    <div className="shimmer-bottom-view">
                        <div className="display-table">
                            <div className="display-table-cell v-mid">
                                <Skeleton circle={true} height={46} width={46} />
                            </div>
                            <div className="display-table-cell v-mid">
                                <Skeleton circle={true} height={46} width={46} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>            
        </SkeletonTheme>
    )
}

class NewPickemTourMatch extends Component {
    constructor(props) {
        super(props)
        this.state = {
            HOS: {
                back: true,
                fixture: true,
                // title: '',
                hideShadow: false,
                isPrimary: Constants.DARK_THEME_ENABLE ? false : true,
            },
            ShimmerList: [1, 2, 3, 4, 5],
            selectedTab: 'upcoming',
            PickemConfigData:'',
            showShareM: false,
            showTourModal: false,
            TourData: [] ,
            TourDetail:[],
            TourMatchList:[],
            TourLiveMatchList:[],
            profileDetail: WSManager.getProfile(),
            correctPts: parseInt(Utilities.getMasterData().correct_pick_pts || 10),
            inCorrectPts: parseInt(Utilities.getMasterData().incorrect_pick_pts || 5),
            isListLoading: false,
            isLiveListLoading: false,
            resetPick: false,
            editPick : false,
            pickUID: '',
            pickData: [],
            itemIndex: '',
            offset: 0,
            hasMore: false,
            limit: 20,
            sports_id : Constants.AppSelectedSport
        }
    }

    onTabClick = (ST) => {       
        this.setState({ 
            selectedTab: ST ,
            offset: 0,
        },()=>{
            this.getTournamentMatch(ST)
        });
    }

    componentDidMount() { 
        globalThis = this;            
    }
    
    componentWillMount() {
        this.setLocationStateData()        
    }    

    setLocationStateData=()=>{
        if( this.props && this.props.location && this.props.location.state) {
            const {data,isFor} = this.props.location.state;
            this.setState({
                TourData: data,
                selectedTab: isFor
            },()=>{
                this.getTournamentDetail() 
                this.getTournamentMatch(this.state.selectedTab)  
                this.getTournamentLiveMatch(this.state.selectedTab)  
            })
        }
    }
    
    getTournamentDetail=()=>{
        let param = {
            "pickem_id": this.state.TourData.pickem_id
        }
        getPickemTournamentDetail(param).then((responseJson) => {
            this.setState({ isListLoading: false })
            if (responseJson.response_code === WSC.successCode) {
                this.setState({
                    TourDetail: responseJson.data
                })
            }
        })
        setTimeout(() => {
            this.getRules()            
        }, 300);
    }

    getRules=()=>{
        let param = {
            'sports_id': Constants.AppSelectedSport,
        }
        getPickemTournamentRules(param).then((responseJson) => {
            this.setState({ isListLoading: false })
            if (responseJson.response_code === WSC.successCode) {
                this.setState({
                    TourRules: responseJson.data.rules
                })
            }
        })
    }

    getTournamentLiveMatch=()=>{
        this.getLiveTournamentMatch()
    }

    getTournamentMatch=(type)=>{ 
        if (this.state.sports_id == null)
            return;
        let param = {
            "pickem_id":this.state.TourData.pickem_id,
            "league_id":this.state.TourData.league_id,
            "type":type
        }

        param['limit'] = this.state.limit;
        param['offset'] = this.state.offset;

        if (!param.offset || param.offset == 0) {
            this.setState({ isListLoading: true })
        }
        getPickemTournamentMatch(param).then((responseJson) => {
            this.setState({ isListLoading: false })
            if (responseJson.response_code === WSC.successCode) {
                let data =  responseJson.data
                if (param.offset == 0) {
                    this.setState({
                        TourMatchList:data,
                        hasMore : data.length >= param.limit,
                        offset: data.length,
                    })
                }
                else{
                    this.setState({
                        TourMatchList: [...this.state.TourMatchList, ...data],
                        hasMore : data.length >= param.limit,
                        offset: this.state.offset + data.length,
                    })
                }
                setTimeout(() => {                   
                }, 200);
            }
        })
    }

    getLiveTournamentMatch=()=>{ 
        this.setState({
            isLiveListLoading: true
        })      
        let param = {
            "pickem_id":this.state.TourData.pickem_id,
            "league_id":this.state.TourData.league_id,
            "type":'live'
        }
        getPickemTournamentMatch(param).then((responseJson) => {
            this.setState({ isLiveListLoading: false })
            if (responseJson.response_code === WSC.successCode) {
                this.setState({
                    TourLiveMatchList: responseJson.data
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

    showTourRulesModal=()=>{
        this.setState({
            showTourModal: true
        })
    }

    hideTourRulesModal=()=>{
        this.setState({
            showTourModal: false
        })
    }

    renderListView=(list,isFor)=>{
        let isFrom = isFor;
        const {PickemConfigData,showShareM,TourDetail} = this.state;
        return(
            <div className={"tour-tab-prd-wrap" + (isFrom == 'CTLobby' ? ' pickem-comp-list' : '')}>
                {
                    _Map(list,(item,idx)=>{
                        return(
                            <NewPickemPredictionCard 
                                {...this.props} 
                                isFrom={isFrom}
                                itemIndex={idx}
                                TourDetail={TourDetail}
                                item={item} 
                                removePrecitedQue={globalThis.removePrecitedQue} 
                                PickemConfigData={PickemConfigData} 
                                timerCallback= {() => globalThis.timerCallback(item)}
                                showShareM={showShareM}
                                callTourJoin={globalThis.callTourJoin}
                                // shareContest= {this.shareContest.bind(this)}
                            />
                        )
                    })
                }
            </div>
        )
    }

    renderLiveListView=(list,isFor)=>{
        let isFrom = isFor;
        const {PickemConfigData,showShareM,TourDetail} = this.state;

        var livesettings = {
            touchThreshold: 10,
            infinite: false,
            slidesToScroll: 1,
            slidesToShow: 1,
            variableWidth: false,
            initialSlide: 0,
            dots: false,
            autoplay:false,
            autoplaySpeed:5000,
            centerMode: true,
            centerPadding: "13px",
            beforeChange: this.BeforeChange,
            responsive: [
                {
                    breakpoint: 500,
                    livesettings: {
                        className: "center",
                        centerPadding: "13px",
                    }
    
                },
                {
                    breakpoint: 360,
                    livesettings: {
                        className: "center",
                        centerPadding: "13px",
                    }
    
                }
            ]
        };
        return(
            <div className="tour-tab-prd-wrap">
                <Suspense fallback={<div />} ><ReactSlickSlider settings = {livesettings}>  
                        {
                            _Map(list,(item,idx)=>{
                                return(
                                    <NewPickemPredictionCard 
                                        {...this.props} 
                                        itemIndex={idx}
                                        TourDetail={TourDetail}
                                        isFrom={isFrom}
                                        item={item} 
                                        removePrecitedQue={globalThis.removePrecitedQue} 
                                        PickemConfigData={PickemConfigData} 
                                        timerCallback= {() => globalThis.timerCallback(item)}
                                        showShareM={showShareM}
                                        callTourJoin={globalThis.callTourJoin}
                                        // shareContest= {this.shareContest.bind(this)}
                                    />
                                )
                            })
                        }
                </ReactSlickSlider></Suspense>
            </div>
        )
    }

    callTourJoin=(itemIndex,uid,data,isFrom)=>{
        let isPickEnable = (data.pick_enable_time && data.pick_enable_time != '' && Utilities.minuteDiffValue({ date: data.pick_enable_time }) < 0) ? false : true
        if(isPickEnable &&  uid != data.team_uid){
            if(isFrom == 'UTLobby' && data.is_predict != 0){
                this.showAlertResetPick(itemIndex,uid,data)
            }
            else{
                this.submitTournamentPick(itemIndex,uid,data,isFrom)       
            }
        }
    }

    submitTournamentPick=(itemIndex,uid,data,isFrom)=>{
        const {TourDetail} = this.state;
        let param = {
            "pickem_id":data.pickem_id,
            "pickem_season_id":data.pickem_season_id,
            "team_uid":uid
        }
        let tmpAry = this.state.TourMatchList;
        let isFirstPick = (isFrom == 'UTLobby' && TourDetail.user_info.user_pick_count > 0) ? false : true
        let callApi = isFirstPick ? getPickemJoinTournament : submitTourPickem;
        callApi(param).then((responseJson) => {
            this.setState({ isListLoading: false })
            if (responseJson.response_code === WSC.successCode) {
                let apiData = responseJson.data
                tmpAry[itemIndex]['is_predict'] = "1"
                tmpAry[itemIndex]['team_uid'] = uid
                tmpAry[itemIndex]['user_pickem_season_id'] = apiData.user_pickem_season_id;
                if(uid == tmpAry[itemIndex]['away_uid']){
                    tmpAry[itemIndex]['away_predict'] =  parseInt(tmpAry[itemIndex]['away_predict']) + 1
                }
                if(uid == tmpAry[itemIndex]['home_uid']){
                    tmpAry[itemIndex]['home_predict'] =  parseInt(tmpAry[itemIndex]['home_predict']) + 1
                }
                if(uid == 0){
                    tmpAry[itemIndex]['draw_predict'] =  parseInt(tmpAry[itemIndex]['draw_predict']) + 1
                }
                if(isFirstPick){
                    TourDetail.user_info['user_pick_count'] = apiData.joined_count
                }
                Utilities.showToast(responseJson.message, 3000);
            }
            this.setState({
                TourMatchList: tmpAry
            })
        })
        setTimeout(() => {
            this.setState({
                isNotFirstPick: true
            })
        }, 10);
    }

    renderNoDataView=()=>{
        return(
            <NoDataView 
                BG_IMAGE={Images.no_data_bg_image}
                CENTER_IMAGE={Constants.DARK_THEME_ENABLE ? Images.DT_BRAND_LOGO_FULL : Images.BRAND_LOGO_FULL}
                MESSAGE_1={AL.MORE_COMING_SOON}
                MESSAGE_2={''}//{AL.NO_DATA_TO_SHOW}
            />
        )
    }

    showAlertResetPick=(itemIndex,uid,data)=>{
        this.setState({
            pickUID: uid,
            pickData: data,
            resetPick: true,
            itemIndex: itemIndex
        })
    }

    hideAlertResetPick=()=>{
        this.setState({
            resetPick: false
        })
    }

    editResetPick = (itemIndex,uid,data) => {
        let tmpArry = this.state.TourMatchList;
        let oldTeamUid = tmpArry[itemIndex]['team_uid']
        let param = {
            "user_pickem_season_id":data.user_pickem_season_id,
            "team_uid":uid
        }
        editTournamentPickem(param).then((responseJson) => {
            this.setState({ isListLoading: false })
            if (responseJson.response_code === WSC.successCode) {
                tmpArry[itemIndex]['team_uid'] = uid
                
                if(oldTeamUid != uid){
                    if(uid == tmpArry[itemIndex]['away_uid']){
                        tmpArry[itemIndex]['away_predict'] =  parseInt(tmpArry[itemIndex]['away_predict']) + 1
                    }
                    if(uid == tmpArry[itemIndex]['home_uid']){
                        tmpArry[itemIndex]['home_predict'] =  parseInt(tmpArry[itemIndex]['home_predict']) + 1
                    }
                    if(uid == 0){
                        tmpArry[itemIndex]['draw_predict'] =  parseInt(tmpArry[itemIndex]['draw_predict']) + 1
                    }
                    if(oldTeamUid == tmpArry[itemIndex]['away_uid']){
                        tmpArry[itemIndex]['away_predict'] =  parseInt(tmpArry[itemIndex]['away_predict']) - 1
                    }
                    if(oldTeamUid == tmpArry[itemIndex]['home_uid']){
                        tmpArry[itemIndex]['home_predict'] =  parseInt(tmpArry[itemIndex]['home_predict']) - 1
                    }
                    if(oldTeamUid == 0){
                        tmpArry[itemIndex]['draw_predict'] =  parseInt(tmpArry[itemIndex]['draw_predict']) - 1
                    }
                }
                Utilities.showToast(responseJson.message, 3000);
            }
            this.setState({
                TourMatchList: tmpArry,
                resetPick: false
            })
        })
    }

    fetchMoreData = () => {
        if (!this.state.isListLoading && this.state.hasMore) {
            this.getTournamentMatch(this.state.selectedTab)
        }
    }

    tourLeaderboard=()=>{
        let item = this.state.TourData;
        let isFor = this.state.TourDetail.is_completed == '1' ? Constants.CONTEST_COMPLETED : this.state.TourDetail.is_live == '1' ? Constants.CONTEST_LIVE : 5
        let leaguename = 'league_name';
        let tourPath = '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/pickem/tournament-leaderboard/' + item.pickem_id + '/' + leaguename
       
        this.props.history.push({ 
            pathname: tourPath.toLowerCase(), 
            state: {
                data: item,
                isFor: isFor || 5
            } 
        })
    }

    viewAllLivePickem=()=>{        
        let item = this.state.TourData;
        let leaguename = item.league_name.replace(/ /g, '');
        let dateformaturl = Utilities.getUtcToLocal(item.start_date);
        dateformaturl = new Date(dateformaturl);
        let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
        let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
        dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();

        let tourPath = '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/pickem/live-list/' + item.pickem_id + '/' + leaguename + "/" + dateformaturl
        this.props.history.push({ 
            pathname: tourPath.toLowerCase(), 
            state: {
                data: item
            } 
        })
    }

    showWonAmt=(item)=>{
        // let merchandiseList = this.props && this.props.location && this.props.location.state && this.props.location.state.MerchandiseList ? this.props.location.state.MerchandiseList : [];
        return (
            <>
            {
                item.prize_type == 0 ?
                <span>
                    <i style={{ display: 'inlineBlock', position: 'relative',top: -1 }} className="icon-bonus"></i>
                    {item.amount}
                </span>
                :
                item.prize_type == 1 ?
                <span>
                    {Utilities.getMasterData().currency_code} {item.amount}
                </span>
                :
                item.prize_type == 2 ?
                <span>
                    <img style={{ marginBottom: '2px' }} src={Images.IC_COIN} width="12px" height="12px" /> {item.amount}
                </span>
                :
                item.prize_type == 3 ?
                    <span>{item.name}</span>
                :
                <span>0</span>
            }
            </>
        )
    }

    render() {
        const {
            HOS,
            selectedTab,
            PickemConfigData,
            showShareM,
            showTourModal,
            TourData,
            profileDetail,
            TourMatchList,
            TourLiveMatchList,
            TourDetail,
            correctPts,
            inCorrectPts,
            isListLoading,
            resetPick,
            pickUID,
            pickData,
            ShimmerList,
            itemIndex,
            isLiveListLoading,
            TourRules,
            hasMore
        } = this.state;
        const {
        } = this.props;
        var settings = {
            touchThreshold: 10,
            infinite: false,
            slidesToScroll: 1,
            slidesToShow: 1,
            variableWidth: false,
            initialSlide: 0,
            dots: false,
            autoplay:false,
            autoplaySpeed:5000,
            centerMode: true,
            centerPadding: "13px",
            beforeChange: this.BeforeChange,
            responsive: [
                {
                    breakpoint: 500,
                    settings: {
                        className: "center",
                        centerPadding: "13px",
                    }
    
                },
                {
                    breakpoint: 360,
                    settings: {
                        className: "center",
                        centerPadding: "13px",
                    }
    
                }
            ]
        };
       return (
            <MyContext.Consumer>
                {(context) => (
                    <div className="web-container pick-tour-conatiner">
                        <Helmet titleTemplate={`${MetaData.template} | %s`}>
                            <title>{MetaData.PMPLIST.title}</title>
                            <meta name="description" content={MetaData.PMPLIST.description} />
                            <meta name="keywords" content={MetaData.PMPLIST.keywords}></meta>
                        </Helmet>
                        <CustomHeader 
                            {...this.props} 
                            LobyyData={TourData} 
                            HeaderOption={HOS}  
                        />
                        <div className="pick-tour-header">
                            <div className="primary-head-bg"></div>
                            <div className="tour-data">
                                <div className="tour-data-header">
                                    <a href onClick={()=>this.tourLeaderboard()}>{AL.VIEW_LEADEBOARD}</a>
                                    <span className="circle"></span>
                                    <a href onClick={()=>this.showTourRulesModal()}>{AL.PRIZES_AND_RULES}</a>
                                    <div className="tour-img">
                                        <img src={Utilities.getPickemTourLogo(TourDetail.image)} alt=""/>
                                    </div>
                                </div>
                                <div className="tour-data-body">
                                    <div className="table">
                                        <div className="table-cell usernm">
                                            <div className="value">
                                                {(TourDetail && TourDetail.user_info && TourDetail.user_info.user_name && TourDetail.user_info.user_name != '' && TourDetail.user_info.user_name != null) ? TourDetail.user_info.user_name : profileDetail.user_name}</div>
                                            <div className="label text-capitalize">(you)</div>
                                        </div>
                                        <div className="table-cell text-center">
                                            <div className="value">{(TourDetail && TourDetail.user_info && TourDetail.user_info.game_rank) ? TourDetail.user_info.game_rank : <>--</>}</div>
                                            <div className="label">{AL.RANK}</div>
                                        </div>
                                        <div className="table-cell text-center">
                                            <div className="value">{(TourDetail && TourDetail.user_info && TourDetail.user_info.total_score) ?TourDetail.user_info.total_score : <>--</>}</div>
                                            <div className="label">{AL.POINTS}</div>
                                        </div>
                                    </div>
                                    {
                                        TourDetail.is_prize == 1 && TourDetail.is_completed == 1 && TourDetail.user_info && TourDetail.user_info.prize_data &&
                                        <div className="won-sec">
                                            {AL.WOW_YOU_WON} {this.showWonAmt(TourDetail.user_info.prize_data[0])}
                                        </div>
                                    }
                                </div>
                            </div>
                        </div>
                        {
                            TourDetail.banner && TourDetail.banner.length > 1 &&
                            <div className="tour-sponser-wrap">
                                <Suspense fallback={<div />} ><ReactSlickSlider settings = {settings}> 
                                    {
                                        _Map(TourDetail.banner,(item,idx)=>{
                                            return(
                                                <div className="slider-banner-item">
                                                    <div className="slider-inner-item">
                                                        <img src={Utilities.getPickemTourSponsor(item)} alt=""/>
                                                    </div>
                                                </div>
                                            )
                                        })
                                    }                       
                                </ReactSlickSlider></Suspense>
                            </div>
                        }
                        {
                            TourDetail.banner && TourDetail.banner.length == 1 &&
                            <div className="tour-sponser-wrap single-tour-sponser-wrap">                               
                                <div className="slider-banner-item">
                                    <div className="slider-inner-item">
                                        <img src={Utilities.getPickemTourSponsor(TourDetail.banner[0])} alt=""/>
                                    </div>
                                </div>
                            </div>
                        }
                        {
                            !isLiveListLoading && TourLiveMatchList && TourLiveMatchList.length > 0 &&
                            <div className="tour-live-sec">
                                <div className="head">
                                    <div className="live-head">
                                        <span></span>
                                        {AL.LIVE}
                                    </div>
                                    <a href onClick={()=>this.viewAllLivePickem()}>{AL.VIEW} {AL.ALL}</a>
                                </div>
                                {this.renderLiveListView(TourLiveMatchList,'LTLobby')}
                            </div>
                        }
                        <div className="tour-tab-wrap">
                            <Tab.Container id="tour-tabs" defaultActiveKey={selectedTab}>
                                <Row className="clearfix">
                                    <Col className="my-contest-tab" xs={12}>
                                        <Nav>
                                            <NavItem onClick={() => this.onTabClick('upcoming')} eventKey={'upcoming'}>{AL.UPCOMING}</NavItem>
                                            <NavItem onClick={() => this.onTabClick('completed')} eventKey={'completed'}>{AL.COMPLETED}</NavItem>
                                        </Nav>
                                    </Col>
                                    <Col className="" xs={12}>
                                        <div className="scoring-sec">
                                            <div className="scoring-text correct"><span>+ {correctPts} {AL.PTS}</span> {AL.FOR_CORRECT_PICK}</div>
                                            <div className="scoring-text incorrect"><span>- {inCorrectPts} {AL.PTS}</span> {AL.FOR_INCORRECT_PICK}</div>
                                        </div>
                                        <Tab.Content animation>
                                            <Tab.Pane eventKey='upcoming'>
                                                {
                                                    selectedTab == 'upcoming' &&
                                                    <InfiniteScroll                                    
                                                            dataLength={TourMatchList.length}
                                                            pullDownToRefresh={false}
                                                            hasMore={hasMore && !isListLoading}
                                                            next={this.fetchMoreData.bind(this)}
                                                        >
                                                        {
                                                            !isListLoading && TourMatchList && TourMatchList.length > 0 &&
                                                            this.renderListView(TourMatchList,'UTLobby')
                                                        }
                                                    </InfiniteScroll>
                                                }
                                                {
                                                    !isListLoading && TourMatchList && TourMatchList.length == 0 &&
                                                    this.renderNoDataView()
                                                }
                                                {
                                                    isListLoading && TourMatchList && TourMatchList.length == 0 &&
                                                    ShimmerList.map((item, index) => {
                                                        return (
                                                            <Shimmer key={index} index={index} />
                                                        )
                                                    })
                                                }
                                            </Tab.Pane>
                                            <Tab.Pane eventKey='completed'>
                                                {
                                                    selectedTab == 'completed' &&
                                                    <InfiniteScroll                                    
                                                        dataLength={TourMatchList.length}
                                                        pullDownToRefresh={false}
                                                        hasMore={hasMore && !isListLoading}
                                                        next={this.fetchMoreData.bind(this)}
                                                    >
                                                        {   
                                                            !isListLoading && TourMatchList && TourMatchList.length > 0 &&
                                                            this.renderListView(TourMatchList,'CTLobby')
                                                        }
                                                    </InfiniteScroll>
                                                }
                                                {
                                                    !isListLoading && TourMatchList && TourMatchList.length == 0 &&
                                                    this.renderNoDataView()
                                                }
                                                {
                                                    isListLoading && TourMatchList && TourMatchList.length == 0 &&
                                                    ShimmerList.map((item, index) => {
                                                        return (
                                                            <Shimmer key={index} index={index} />
                                                        )
                                                    })
                                                }
                                            </Tab.Pane>
                                        </Tab.Content>
                                    </Col>
                                </Row>
                            </Tab.Container>
                        </div>
                        {
                            showTourModal &&
                            <TourPrizeRulesModal
                                isShow={showTourModal}
                                isHide={this.hideTourRulesModal}
                                data={TourDetail}
                                TourRules={TourRules}
                            />
                        }
                        {
                            resetPick &&
                            <AlertPickAction
                                itemIndex={itemIndex}
                                isShow={resetPick} 
                                isHide={this.hideAlertResetPick} 
                                message={AL.ARE_YOU_SURE_RESET_PICK} 
                                Action={this.editResetPick}
                                isFrom={''}
                                pickUID={pickUID}
                                pickData={pickData}
                            />
                        }
                    </div>
                )
                }
            </MyContext.Consumer>
        )
    }
}

export default NewPickemTourMatch;