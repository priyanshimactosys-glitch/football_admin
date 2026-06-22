import React, { lazy, Suspense } from 'react';
import { updateDeviceToken, getLobbyPrediction } from "../../WSHelper/WSCallings";
import { Utilities, _isEmpty, _Map, _debounce, _filter, _isUndefined, isResponsiveModule } from '../../Utilities/Utilities';
import { PredictionContestList } from '.';
import ls from 'local-storage';
import PredictionFixture from './PredictionFixture';
import Images from '../../components/images';
import WSManager from "../../WSHelper/WSManager";
import  { AppLabels } from "../../helper/AppLabels";
import * as WSC from "../../WSHelper/WSConstants";
import * as Constants from "../../helper/Constants";
import Skeleton, { SkeletonTheme } from 'react-loading-skeleton';
import LazyImage from 'LazyImage';
import { Trans } from 'react-i18next';
const ReactSlickSlider = lazy(() => import('../CustomComponent/ReactSlickSlider'));
export class Lobby extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            OriginalContestList: [],
            ContestList: [],
            ShimmerList: [1, 2, 3, 4, 5, 6, 7],
            isListLoading: false,
            showLobbyFitlers: false,
            league_id: "",
            filterArray: [],
            sports_id: Constants.AppSelectedSport,
            canRedirect: true,
            filterLeagueList: [],
            selectedFixture: '',
            seasonGameId: WSManager.getPredictionId(),
            showCM: true,
            CoachMarkStatus: ls.get('coachmark-pred') ? ls.get('coachmark-pred') : 0,
            isUpcomingPred: false,
            preDictionData: props.location.state == null ? false : (!_isUndefined(props.location.state) ? props.location.state.preDictionData ? true : false : false),
            scrollStart: false
        }
    }
    componentDidMount() {
        window.addEventListener('scroll', this.onScrollList);
        if (this.props.location.pathname === '/lobby/prediction') {
            let { sports_id } = this.state;
            WSManager.setFromConfirmPopupAddFunds(false);
            let league_id = this.getSportsLeagueId(sports_id, Constants.LOBBY_FILTER_ARRAY);
            this.setState({ sports_id, league_id, filterArray: Constants.LOBBY_FILTER_ARRAY }, () => {
                this.lobbyContestList();
            })
            WSManager.googleTrack(WSC.GA_PROFILE_ID, 'fixture');
            if (WSManager.loggedIn()) {
                WSManager.googleTrackDaily(WSC.GA_PROFILE_ID, 'loggedInusers');
            }
            this.checkOldUrl();
        }
        Utilities.handelNativeGoogleLogin(this)
        if (!ls.get('isDeviceTokenUpdated') && ls.get('isDeviceTokenUpdated')) {
            let token_data = {
                action: 'push',
                targetFunc: 'push',
                type: 'deviceid',
            }
            this.sendMessageToApp(token_data)
        }
        setTimeout(() => {
            let push_data = {
                action: 'push',
                targetFunc: 'push',
                type: 'receive',
            }
            this.sendMessageToApp(push_data)
        }, 300);
    }
    onScrollList = (event) => {
        let scrollOffset = window.pageYOffset;
        if (scrollOffset > 0) {
            this.setState({
                scrollStart: true
            })
        }
        else {
            this.setState({
                scrollStart: false
            })
        }
    }
    UNSAFE_componentWillMount = () => {
        this.enableDisableBack(false)
        Utilities.scrollToTop()
    }
    enableDisableBack(flag) {
        if (window.ReactNativeWebView) {
            let data = {
                action: 'back',
                type: flag,
                targetFunc: 'handleLoginReceived'
            }
            this.sendMessageToApp(data);
        }
    }
    showCM = () => {
        this.setState({ showCM: true })
    }
    hideCM = () => {
        this.setState({ showCM: false });
    }
    componentWillUnmount() {
        let data = {
            action: 'back',
            targetFunc: 'back',
            type: false,
        }
        this.sendMessageToApp(data);
    }
    UNSAFE_componentWillReceiveProps(nextProps) {
        if (this.state.sports_id != nextProps.selectedSport) {
            this.reload(nextProps);
        }
        if (this.state.showLobbyFitlers !== nextProps.showLobbyFitlers) {
            this.setState({ showLobbyFitlers: nextProps.showLobbyFitlers })
        }
    }
    reload = (nextProps) => {
        if (window.location.pathname.startsWith("/lobby")) {
            let league_id = this.getSportsLeagueId(nextProps.selectedSport, this.state.filterArray);
            this.setState({
                ContestList: [],
                league_id: league_id,
                sports_id: nextProps.selectedSport,
            }, () => {
                WSManager.setFromConfirmPopupAddFunds(false);
                this.lobbyContestList();
            })
        }
    }
    sendMessageToApp(action) {
        if (window.ReactNativeWebView) {
            window.ReactNativeWebView.postMessage(JSON.stringify(action));
        }
    }
    blockMultiRedirection() {
        ls.set('canRedirect', false)
        setTimeout(() => {
            ls.set('canRedirect', true)
        }, 1000 * 5);
    }
    updateDeviceToken = () => {
        let param = {
            "device_type": Utilities.getDeviceType(),
            "device_id": WSC.DeviceToken.getDeviceId(),
        }
        if (WSManager.loggedIn() && !Constants.IS_SPORTS_HUB) {
            updateDeviceToken(param).then((responseJson) => {
            })
        }
    }
    checkOldUrl() {
        let url = window.location.href;
        let sports = '#' + Utilities.getSelectedSportsForUrl();
        if (!url.includes(sports)) {
            url = url + sports
        }
        if (!url.includes('#prediction')) {
            url = url + "#prediction";
        }
        window.history.replaceState("", "", url);
    }
    lobbyContestList = async () => {
        if (Constants.AppSelectedSport == null)
            return;
        let param = {
            "sports_id": Constants.AppSelectedSport
        }
        this.setState({ isListLoading: true })
        delete param.limit;
        var api_response_data = await getLobbyPrediction(param);
        if (api_response_data) {
            let match_list = []
            let u_List=[]
            let l_List=[]
            _Map((api_response_data.match_list || []), (item) => {
                if (!this.state.isUpcomingPred && Utilities.minuteDiffValue({ date: item.game_starts_in }) > 0) {
                    l_List.push(item)
                }
                if (this.state.isUpcomingPred && Utilities.minuteDiffValue({ date: item.game_starts_in }) <= 0) {
                    u_List.push(item)
                }
                match_list.push(item)
            })
            this.setState({
                u_List:u_List,
                l_List:l_List,
                ContestList: match_list,
                OriginalContestList: match_list,
                filterLeagueList: match_list,
                selectedFixture: this.state.preDictionData ? this.props.location.state.preDictionData : match_list.length > 0 ? match_list[0] : ''
            }, () => {
                let tmpLeagues = []
                _Map(this.state.ContestList, (item, idx) => {
                    let obj = { league_id: item.league_id, league_name: item.league_name }
                    if (tmpLeagues.filter(e => e.league_id === obj.league_id).length === 0) {
                        tmpLeagues.push(obj)
                    }
                    if (this.state.seasonGameId && this.state.seasonGameId != '') {
                        if (item.season_id == this.state.seasonGameId) {
                            WSManager.setPredictionId('')
                            this.setState({ selectedFixture: item, seasonGameId: '' })
                            setTimeout(() => {
                                if (this.sliderWrapper) {
                                    this.sliderWrapper.slickGoTo(idx - 1, true);
                                }
                            }, 1000);
                        }
                    }
                })
                this.setState({ filterLeagueList: tmpLeagues }, () => {
                    if (Constants.LOBBY_FILTER_ARRAY.length > 0) {
                        this.filterLobbyResults({ league_id: Constants.LOBBY_FILTER_ARRAY[0].league_id })
                    }
                })
            })
        }
        this.setState({ isListLoading: false })
    }
    getSportsLeagueId(sports_id, filterArray) {
        let league_id = '';
        for (let i = 0; i < filterArray.length; i++) {
            if (filterArray[i].sports_id == sports_id) {
                league_id = filterArray[i].league_id;
            }
        }
        return league_id;
    }
    hideFilter = () => {
        this.setState({ showLobbyFitlers: false })
        this.props.hideFilterData()
    }
    showFilter = () => {
        this.setState({ showLobbyFitlers: true })
    }
    filterLobbyResults = (filterObj) => {
        let league_id = (!_isEmpty(filterObj.league_id) && typeof filterObj.league_id != 'undefined') ? filterObj.league_id : "";
        this.setState({ league_id: league_id }, function () {
            this.filterFixturesLocally(league_id)
        })
        let filterArray = this.setFilterArray(league_id);
        Constants.setValue.setFilter(filterArray);
        this.setState({ league_id: league_id, showLobbyFitlers: false, filterArray: filterArray })
        this.props.hideFilterData()
    }
    filterFixturesLocally(leagueIds) {
        let allFixtures = this.state.OriginalContestList;
        if (leagueIds == '') {
            this.setState({ ContestList: allFixtures })
        }
        else {
            let filteredList = [];
            for (var i = 0; i < allFixtures.length; i++) {
                if (leagueIds.includes(allFixtures[i].league_id)) {
                    filteredList.push(allFixtures[i])
                }
            }
            this.setState({ ContestList: filteredList })
        }
    }
    setFilterArray(league_id) {
        let { filterArray } = this.state;
        let hasFilter = false;
        if (filterArray.length > 0) {
            for (let i = 0; i < filterArray.length; i++) {
                if (filterArray[i].sports_id == this.state.sports_id) {
                    hasFilter = true;
                    filterArray[i].league_id = league_id;
                }
            }
        }
        if (!hasFilter && league_id != "") {
            let filterObj = {
                'sports_id': this.state.sports_id,
                'league_id': league_id,
            }
            filterArray.push(filterObj);
        }
        return filterArray;
    }
    goToDFS = () => {
        WSManager.setPickedGameType(Constants.GameType.DFS);
        let gameType = Utilities.getMasterData().sports_hub;
        let HGLIST = _filter(gameType, (obj) => {
            return obj.game_key == Constants.GameType.DFS;
        })
        let lsSport = ls.get('selectedSports');
        if (HGLIST[0].allowed_sports.includes(lsSport)) {
            window.location.replace("/lobby#" + Utilities.getSelectedSportsForUrl());
        }
        else {
            let sport = HGLIST[0].allowed_sports[0];
            ls.set('selectedSports', sport);
            Constants.setValue.setAppSelectedSport(sport);
            window.location.replace("/lobby#" + Utilities.getSelectedSportsForUrl());
        }
    }
    goToRewards = () => {
        if (WSManager.loggedIn()) {
            this.props.history.push('/rewards')
        }
    }
    clickEarnCoins = () => {
        if (WSManager.loggedIn()) {
            this.props.history.push("/earn-coins")
        } else {
            this.props.history.push("/signup")
        }
    }
    onSelectFixture = _debounce((fxtr) => {
        this.setState({
            selectedFixture: ''
        }, () => {
            this.setState({
                selectedFixture: fxtr
            })
        })
    }, 300)
    onSwitchChange = _debounce((value) => {
        if (this.state.isUpcomingPred != value) {
            this.setState({
                isUpcomingPred: value
            }, () => {
                this.lobbyContestList()
            })
        }
    }, 150)
    renderPredictionFixtures = () => {
        const {
            ContestList,
            isListLoading,
            ShimmerList,
            scrollStart,
            selectedFixture
        } = this.state;
        var settings = {
            infinite: false,
            slidesToShow: 4,
            slidesToScroll: 1,
            variableWidth: false,            
            centerMode: false,
            swipeToSlide: false,
            responsive: [
                {
                    breakpoint: 1024,
                    settings: {
                    slidesToShow: ContestList.length === 1 ? 2.75 : 2,
                    className:false,
                    slidesToScroll: 1,
                    swipeToSlide: true,
                    className: "center slick-prediction" + (ContestList.length === 1 ? ' only-one' : ''),
                    }
                },
                {
                    breakpoint: 450,
                    settings: {
                        slidesToShow: ContestList.length === 1 ? 2 : 2,
                    }
                }
            ],
        };
        return (
            <div >
                <div className={`prediction-fixture-c ${(ContestList.length === 0 && !isListLoading) ? ' stay-tuned-view' : ''}`}>
                    {
                        ContestList.length > 0 && <Suspense fallback={<div />} ><ReactSlickSlider settings={settings}>
                            {
                                ContestList.map((item, index) => {
                                    return (
                                        <React.Fragment key={index} >
                                            <div className="pred-slider">
                                                <PredictionFixture isSP={true} {...this.props} item={item} onSelect={this.onSelectFixture} isActive={selectedFixture.season_id == item.season_id} />
                                            </div>
                                        </React.Fragment>
                                    );
                                })
                            }
                        </ReactSlickSlider></Suspense>
                    }
                </div>
                {
                    selectedFixture.season_id && <PredictionContestList isUpcoming={this.state.isUpcomingPred} {...this.props} goToDFS={this.goToDFS} goToRewards={this.goToRewards} onSwitchChange={this.onSwitchChange} listData={{liveList:this.state.l_List,upcomingListL:this.state.u_List,status:this.state.isUpcomingPred,isShow : ContestList.length === 0 ? false :true}}  data={{ LobyyData: selectedFixture }} />
                }
                <ul className={`collection-list-wrapper stay-tune-pred `}>
                    {
                        (ContestList.length === 0 && !isListLoading) &&
                        <>
                        <div className={`no-content-layout ${scrollStart ? " pos-stat" : ""}`}>
                            <LazyImage className='center-image-pre' src={Images.GAME_CENTER_NODATA} alt=''/>
                            <div className='play-prediction-title'>{AppLabels.NO_FIXTURES_MSG1}</div>
                            <div className='play-prediction-subtitle'>{AppLabels.EXCITING_CONTENT_COMING_YOUR_WAY_SOON}</div>
                         {
                              !this.state.isUpcomingPred &&
                              <div>
                                <div onClick={(e) => this.onSwitchChange(true)} className='predict-now'>{AppLabels.UPCOMING} {AppLabels.MATCHES}</div>
                              </div>
                         }
                        </div>
                       <div className='prediction-img-view'>
                       <LazyImage src={Images.PREDICTION_IMG} alt="" className='prediction-new-img'/>
                       </div>
                        </>
                    }
                    {
                        (ContestList.length === 0 && isListLoading) &&
                        ShimmerList.map((item, index) => {
                            return (
                                <React.Fragment key={index} >
                                    <SkeletonTheme color={Constants.DARK_THEME_ENABLE ? "#030409" : null} highlightColor={Constants.DARK_THEME_ENABLE ? "#0E2739" : null}>
                                        {
                                            index === 0 &&
                                            <div className="shimmer-fixture">
                                                <Skeleton width={'95%'} height={72} />
                                                <Skeleton width={'95%'} height={72} />
                                            </div>
                                        }
                                        <div className="contest-list">
                                            <div className="shimmer-container">
                                                <div className="shimmer-top-view">
                                                    <div className="shimmer-image predict">
                                                        <Skeleton width={24} height={24} />
                                                    </div>
                                                    <div className="shimmer-line predict">
                                                        <div className="m-v-xs">
                                                            <Skeleton height={8} width={'70%'} />
                                                        </div>
                                                        <Skeleton height={34} />
                                                        <Skeleton height={34} />
                                                    </div>
                                                </div>
                                                <div className="shimmer-bottom-view m-0 pt-3">
                                                    <div className="progress-bar-default">
                                                        <Skeleton height={8} width={'70%'} />
                                                        <div className="d-flex justify-content-between">
                                                            <Skeleton height={4} width={110} />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </SkeletonTheme>
                                </React.Fragment>
                            )
                        })
                    }
                </ul>
            </div>
        )
    }
    render() {
        const {
            isListLoading
        } = this.state
        return (
                    <div className={`web-container two-column-row no-tab-two-height pb-2 prediction-wrap-v no-toogle new-pred-lobby ${isResponsiveModule(1)}`}>
                        { isResponsiveModule(1) && <div className={`desk-page-heading ${isResponsiveModule(1)} `}>
                            <h1>
                               <Trans>PREDICT WIN</Trans>
                            </h1>
                        </div>} 
                        <div className='content-dtmain'>
                            {!isListLoading &&
                                this.renderPredictionFixtures()
                            }
                        </div>
                    </div>
        )
    }
}
export default Lobby
