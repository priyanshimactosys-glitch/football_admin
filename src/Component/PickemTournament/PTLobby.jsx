import React, { Component, Suspense, lazy } from 'react';
import { getLobbyBanner, getPTTourList, getPTJoinTour, getPTMyJoinedTour, getUserAadharDetail, ptGetPinTournamentList } from "../../WSHelper/WSCallings";
import { NoDataView, LobbyBannerSlider, MomentDateComponent } from '../CustomComponent';
import CustomHeader from '../../components/CustomHeader';
import { Utilities, _filter, _Map, BannerRedirectLink, _isEmpty, isResponsiveModule, getTourStatus, _orderBy, isDateTimePast, SessionStorage, headerFitlerToggle } from '../../Utilities/Utilities';
import MetaComponent from '../MetaComponent';
import * as Constants from "../../helper/Constants";
import WSManager from "../../WSHelper/WSManager";
import * as WSC from "../../WSHelper/WSConstants";
import PTCard from "./PTCard";
import { ConfirmationPopup, SpotLightModal, Thankyou } from '../../Modals';
import { AL } from "../../helper/AppLabels";
import Images from '../../components/images';
import { PickemTournamentHTP, PTRulesScoring } from "../../Modals";
import { Trans } from 'react-i18next';
import PTPrivateContestModal from './PTPrivateContestModal';
import ls from 'local-storage';
import SponsorBanner from 'views/SponsorBanner';
import CountdownTimer from 'views/CountDownTimer';
import Filter from 'components/filter';
import PTMyContestSlider from './PTMyContestSlider';
import store from 'ReduxLib/store';
import { isTablet } from 'react-device-detect';
import LazyImage from 'LazyImage';
import PullToRefresh from 'react-simple-pull-to-refresh';
const ReactSlickSlider = lazy(() => import('Component/CustomComponent/ReactSlickSlider'));
const ReactSelectDD = lazy(() => import('Component/CustomComponent/ReactSelectDD'));
var bannerData = {}
class PTLobby extends Component {
    constructor(props) {
        super(props);
        this.state = {
            BannerList: [],
            ShimmerList: [1, 2, 3, 4, 5],
            tourList: [],
            tourListFilter: [],
            isLoading: true,
            showConfirmationPopUp: false,
            joinedTourList: [],
            sports_id: ls.get("selectedSports") || Constants.AppSelectedSport,
            sportList: [],
            showptHTP: false,
            showPTRulesModal: false,
            aadharData: '',
            league_id: '',
            premierLeagueData: [],
            tournamentListFilter: [],
            filterSatats: false,
            LeagueList: [],
            SelLeague: {},
            LiveTourList: [],
            UpcomingTourList: [],
            TourList: [],
            showPrivate: false,
            showSlider: false,
            PTSports: SessionStorage.get('PTSportList'),
            leaguePopup: false,
            ismodeListLoad: false
        }
    }
    componentDidMount() {
        window.addEventListener("resize", this.resize.bind(this));
        this.resize();
        if (this.props && this.props.AvaSports) {
            this.setState({
                sportList: this.props.AvaSports
            })
        }
        if (WSManager.loggedIn() && Utilities.getMasterData().a_aadhar == "1") {
            if (WSManager.getProfile().aadhar_status != 1) {
                getUserAadharDetail().then((responseJson) => {
                    if (responseJson && responseJson.response_code == WSC.successCode) {
                        this.setState({ aadharData: responseJson.data });
                    }
                })
            }
            else {
                let aadarData = {
                    'aadhar_status': WSManager.getProfile().aadhar_status,
                    "aadhar_id": WSManager.getProfile().aadhar_detail.aadhar_id
                }
                this.setState({ aadharData: aadarData });
            }
        }
        this.getBannerList();
        this.getTourList()

        setTimeout(() => {
            this.setState({ showSlider: true });
        }, 700);
    }
    componentWillUnmount() {
        window.removeEventListener("resize", this.resize.bind(this));
    }
    resize() {
        this.setState({ innerWidthFx: window.innerWidth <= 1000 });
    }
    UNSAFE_componentWillReceiveProps(nextProps) {
        if (this.state.sports_id != nextProps.selectedSport) {
            this.reload(nextProps);
        }
    }
    reload = (nextProps) => {
        if (window.location.pathname.startsWith("/lobby/pickem-tournament")) {
            this.setState({
                tourList: [],
                tourListFilter: [],
                joinedTourList: [],
                LeagueList: [],
                SelLeague: {},
                LiveTourList: [],
                UpcomingTourList: [],
                TourList: [],
                sports_id: nextProps.selectedSport,
                LeagueListFilter: [],
            }, () => {
                this.getTourList();
                this.getBannerList();
                Filter.reloadLobbyFilter();
            })
        }
    }
    getBannerList = () => {
        let sports_id = this.state.sports_id;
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
                if (api_response_data && param.sports_id == this.state.sports_id) {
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
    updateTourList = (data) => {
        const _live = _filter(data, o => (getTourStatus(o) == '2') && (o.user_id == '0' ? true : (o.is_joined == '1' || o.user_id == WSManager.getProfile().user_id)))
        const _upcoming = _filter(data, o => getTourStatus(o) == '1' && (o.user_id == '0' ? true : (o.is_joined == '1' || o.user_id == WSManager.getProfile().user_id)))
        this.setState({
            LiveTourList: _orderBy(_live, ['start_date'], ['asc']),
            UpcomingTourList: _orderBy(_upcoming, ['start_date'], ['asc']),
        });
    } 
    getTourList = async () => {
        const { sports_id } = this.state
        this.setState({
            isLoading: true,
            premierLeagueData: []
        })
        const param = {
            sports_id: ls.get("selectedSports") || sports_id
        }
        const apiStatus = sports_id == '0' ? ptGetPinTournamentList : getPTTourList
        const responseJson = await apiStatus(sports_id == '0' ? {} : param)
        if (responseJson) {
            if (responseJson.response_code == WSC.successCode) {
                let tmpArray = responseJson.data.filter((item, idx) => {
                    return item.is_joined == "0"
                })
                let tmpArrayUpc = responseJson.data.filter((item, idx) => {
                    return item.is_joined == "1" && Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') < Utilities.getFormatedDateTime(Utilities.getUtcToLocal(item.start_date), 'YYYY-MM-DD HH:mm ')
                })
                let tmpArrayLive = responseJson.data.filter((item, idx) => {
                    return item.is_joined == "1" && Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') > Utilities.getFormatedDateTime(Utilities.getUtcToLocal(item.start_date), 'YYYY-MM-DD HH:mm ')
                })
                let data = responseJson.data;

                if (data.length > 0) {
                    this.setState({
                        premierLeagueData: data.filter((value, index, self) =>
                            index == self.findIndex((t) => (
                                t.league == value.league && t.is_featured == "1"
                            ))
                        )
                    })
                }
                let _leagueList = []
                let _leagueListFilter = []
                _Map(data, (obj) => {
                    _leagueList = [{ label: 'All Leagues', value: 0 }, ...this.updateLeagueList(obj, this.state.LeagueList)]
                    return obj;
                })
                _Map(data, (obj) => {
                    _leagueListFilter = [..._leagueListFilter, ...this.updateLeagueListFilter(obj)];
                    return obj;
                });
                this.updateTourList(responseJson.data)
                this.setState({
                    TourList: responseJson.data,
                    tourList: responseJson.data,
                    isLoading: false,
                    tourListFilter: tmpArray && tmpArray.length > 0 ? tmpArray : tmpArrayUpc && tmpArrayUpc.length > 0 ? tmpArrayUpc : tmpArrayLive,
                    LeagueList: _leagueList,
                    SelLeague: { label: 'All Leagues', value: 0 },
                    LeagueListFilter : _leagueListFilter
                })
            } else {
            }
            if (WSManager.loggedIn()) {
                this.getMyJoinedTourList()
            }
        }
    }
    gotoDetails = (item) => {
        Constants.setValue.setAppSelectedSport(item.sports_id);
        this.props.history.push({
            pathname: '/' + Utilities.getPTSelectedSportsForUrl(item.sports_id).toLowerCase() + '/pickem/detail/' + item.tournament_id,
            state: {
                itemContest: item,
                tourId: item.tournament_id,
                aadharData: this.state.aadharData
            }
        })
    }
    joinTournament = (event, item) => {
        event.stopPropagation();
        if (WSManager.loggedIn()) {
            if (Utilities.getMasterData().a_aadhar == "1" && item.entry_fee > 0) {
                if (this.state.aadharData && this.state.aadharData.aadhar_status == "1") {
                    this.setState({
                        LobyyData: item,
                        FixtureData: item,
                        showConfirmationPopUp: true,
                    })
                }
                else {
                    this.aadharConfirmation()
                }
            }
            else {
                this.setState({
                    LobyyData: item,
                    FixtureData: item,
                    showConfirmationPopUp: true,
                })
            }
        }
        else {
            setTimeout(() => {
                this.props.history.push({ pathname: '/signup' })
                Utilities.showToast(AL.Please_Login_Signup_First, 3000);
            }, 10);
        }
    }
    ConfirmatioPopUpShow = () => {
        this.setState({
            showConfirmationPopUp: true,
        });
    }
    ConfirmatioPopUpHide = () => {
        this.setState({
            showConfirmationPopUp: false,
        });
    }
    ConfirmEvent = (dataFromConfirmPopUp,context,totalValuForJoin) => {
        this.JoinGameApiCall(dataFromConfirmPopUp,totalValuForJoin)
    }
    JoinGameApiCall = (dataFromConfirmPopUp,totalValuForJoin) => {
        var currentEntryFee = 0;
        currentEntryFee = dataFromConfirmPopUp.entryFeeOfContest;
        if (
            (dataFromConfirmPopUp.FixturedContestItem.currency_type == 2 && (parseInt(currentEntryFee) <= parseInt(dataFromConfirmPopUp.balanceAccToMaxPercent))) ||
            (dataFromConfirmPopUp.FixturedContestItem.currency_type != 2 && ((parseFloat(currentEntryFee) <= parseFloat(dataFromConfirmPopUp.balanceAccToMaxPercent)) || totalValuForJoin))
        ) {
            this.CallJoinGameApi(dataFromConfirmPopUp);
        }
        else {
            if (dataFromConfirmPopUp.FixturedContestItem.currency_type == 2) {
                if (Utilities.getMasterData().allow_buy_coin == 1) {
                    WSManager.setFromConfirmPopupAddFunds(true);
                    WSManager.setContestFromAddFundsAndJoin(dataFromConfirmPopUp)
                    WSManager.setPaymentCalledFrom("ContestListing")
                    if (Utilities.getMasterData().allow_tp == 1) {
                        this.props.history.push({ pathname: '/my-wallet' });
                    } else {
                        this.props.history.push({ pathname: '/buy-coins', contestDataForFunds: dataFromConfirmPopUp, fromConfirmPopupAddFunds: true, state: { isFrom: 'contestList' } });
                    }
                }
                else {
                    this.props.history.push({ pathname: '/earn-coins', state: { isFrom: 'lineup-flow' } })
                }
            }
            else {
                WSManager.setFromConfirmPopupAddFunds(true);
                WSManager.setContestFromAddFundsAndJoin(dataFromConfirmPopUp)
                WSManager.setPaymentCalledFrom("ContestListing")
                if (Utilities.getMasterData().allow_tp == 1) {
                    this.props.history.push({ pathname: '/my-wallet' });
                } else {
                    this.props.history.push({ pathname: '/add-funds', contestDataForFunds: dataFromConfirmPopUp, fromConfirmPopupAddFunds: true, state: { amountToAdd: dataFromConfirmPopUp.AmountToAdd } });
                }
            }
        }
    }
    CallJoinGameApi(dataFromConfirmPopUp) {
        let ApiAction = getPTJoinTour;
        let param = {
            "tournament_id": dataFromConfirmPopUp.FixturedContestItem.tournament_id,
            "device_type": window.ReactNativeWebView ? WSC.deviceTypeAndroid : WSC.deviceType,
        }
        ApiAction(param).then((responseJson) => {
            if (responseJson.response_code == WSC.successCode) {
                this.ConfirmatioPopUpHide();
                this.setState({
                    lineup_master_idArray: [],
                    lineup_master_id: ''
                })
                setTimeout(() => {
                    WSManager.googleTrackDaily(WSC.GA_PROFILE_ID, 'pickem_contestjoin');

                    WSManager.googleTrackDaily(WSC.GA_PROFILE_ID, 'pickem_contestjoin');
                    this.ThankYouModalShow(dataFromConfirmPopUp.FixturedContestItem)
                }, 300);
                WSManager.clearLineup();
            } else {
                if (Utilities.getMasterData().allow_self_exclusion == 1 && responseJson.data && responseJson.data.self_exclusion_limit == 1) {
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
            fixtureContestItem: data
        });
    }
    ThankYouModalHide = () => {
        this.setState({
            showThankYouModal: false,
        });
    }
    joinMore = () => {
        this.ThankYouModalHide()
        this.getTourList()
    }
    seeMyContest = () => {
        this.props.history.push({ pathname: '/my-contests/pickem-tournament', state: { from: 'Lobby' } });
    }
    goToMyContest = () => {
        this.props.history.push({ pathname: "/my-contests/pickem-tournament" });
    };
    getMyJoinedTourList = () => {
        let param = {
            sports_id: ls.get("selectedSports") || this.state.sports_id
        }
        getPTMyJoinedTour(param).then((responseJson) => {
            if (responseJson.response_code == WSC.successCode) {
                this.setState({
                    joinedTourList: responseJson.data.tournament
                })
            }
        })
    }
    showPTHTPModal = () => {
        this.props.history.push({ pathname: '/htp-pickem-tournament' });  
    }
    hidePTHTPModal = () => {
        this.setState({
            showptHTP: false
        })
    }
    showPTRulesModal = () => {
        this.setState({
            showptHTP: true,
            showPTRulesModal: true
        })
    }
    hideDFSRulesModal = () => {
        this.setState({
            showPTRulesModal: false
        })
    }
    showPrivateModal = () => {
        this.setState({
            showPrivate: true
        })
    }
    hidePrivateModal = () => {
        this.setState({
            showPrivate: false
        })
    }
    aadharConfirmation = () => {
        if (this.state.aadharData.aadhar_status == "0" && this.state.aadharData.aadhar_id) {
            Utilities.showToast(AL.VERIFICATION_PENDING_MSG, 3000);
            this.props.history.push({ pathname: '/aadhar-verification' })
        }
        else {
            Utilities.showToast(AL.AADHAAR_NOT_UPDATED, 3000);
            this.props.history.push({ pathname: '/aadhar-verification' })
        }
    }
    activeTabsPremium = (item) => {
        if (this.state.SelLeague.value == item.league_id) {
            this.handleLeagueChange(this.state.LeagueList[0])
        } else {
            this.handleLeagueChange({
                "label": item.league,
                "value": item.league_id
            })
        }
    }
    updateLeagueListFilter = (item) => {
        const list = []
            list.push({
                league_id: item.league_id,
                league_name: item.league,
            });
            return list;
    };
    updateLeagueList = (item, list) => {
        let isExsist = true;
        isExsist = list.some((obj) => obj.value == item.league_id);
        if (!isExsist) {
            list.push({
                label: item.league,
                value: item.league_id,
            });
            return list;
        }
        return list;
    };
    handleLeagueChange = (item, name) => {
        if (name == "pickem") {
            if (Array.isArray(item.league_id) && item.league_id.length == 0) {
                this.setState({
                    SelLeague: { value: 0, label: 'All' },
                    league_id : ''
                }, () => {
                    this.updateTourList(this.state.TourList);
                    headerFitlerToggle(false);
                });
            } else {
                const matchedLeague = this.state.LeagueList.find(league => league.value == item.league_id);
                this.setState({
                    SelLeague: matchedLeague ? matchedLeague : null,
                    league_id : item.league_id
                }, () => {
                    const filterData = _filter(this.state.TourList, o => (o.league_id == item.league_id || item.league_id == 0));
                    this.updateTourList(filterData);
                    headerFitlerToggle(false);
                });
            }
        } else {
            this.setState({
                SelLeague: item
            }, () => {
                const filterData = _filter(this.state.TourList, o => (o.league_id == item.value || item.value == 0));
                this.updateTourList(filterData);
            });
        }
    };
    gotoPrivateContest = () => {
        if (WSManager.loggedIn()) {
            if (!ls.get('PTPCBool')) {
                ls.set('PTPCBool', true)
                this.showPrivateModal()
            } else {
                this.props.history.push('/pickem-tournament-create')
            }
        } else {
            setTimeout(() => {
                this.props.history.push({ pathname: '/signup' })
                Utilities.showToast(AL.Please_Login_Signup_First, 3000);
            }, 10);
        }
    }
    showTourTimimg = (item) => {
        let sDate = new Date(Utilities.getUtcToLocal(item.start_date))
        let game_starts_in = Date.parse(sDate)
        item['game_starts_in'] = game_starts_in;
        return <>
            {
                item.status == 3 ?
                    <div className="tag comp tag-comp-view">
                        {AL.COMPLETED}
                    </div>
                    :
                    <>
                        {
                            isDateTimePast(item.start_date)
                                ?
                                <div className="tag live tag-live-view">
                                    {AL.LIVE}
                                    <div className={`arrow-container `}>
                                        <i className="icon-arrow-right iocn-first"></i>
                                        <i className="icon-arrow-right iocn-second"></i>
                                        <i className="icon-arrow-right iocn-third"></i>
                                    </div>
                                </div>
                                :
                                <span>
                                    {
                                        Utilities.showCountDown(item) ?
                                            <div className="countdown time-line">
                                                {item.game_starts_in &&
                                                    (Utilities.minuteDiffValue({ date: item.game_starts_in }) <= 0) &&
                                                    <CountdownTimer deadlineTimeStamp={item.game_starts_in} />
                                                }
                                            </div>
                                            :
                                            <MomentDateComponent data={{ date: item.start_date, format: "D MMM  hh:mm A " }} />
                                    }
                                </span>
                        }
                    </>
            }
        </>
    }
    renderPrefix = (i) => {
        var j = i % 10,
            k = i % 100;
        if (j == 1 && k != 11) {
            return i + "st";
        }
        if (j == 2 && k != 12) {
            return i + "nd";
        }
        if (j == 3 && k != 13) {
            return i + "rd";
        }
        return i + "th";
    }
    getSportsName = (data) => {
        const PTSports = SessionStorage.get('PTSportList')
        const selSports = _filter(PTSports, obj => obj.sports_id == data.sports_id)[0] || {}
        return selSports.name || selSports.sports_name
    }
    showLeague = () => {
        this.setState({
            leaguePopup: true
        })
    }
    hideLeague = () => {
        this.setState({
            leaguePopup: false
        })
    }
    hideFilter = () => {
        this.setState({ showLobbyFitlers: false })
        headerFitlerToggle(false)
    }
     handleRefresh = () => {
            return new Promise(res => {
                this.setState({
                    tourList: [],
                    tourListFilter: [],
                    joinedTourList: [],
                    LeagueList: [],
                    SelLeague: {},
                    LiveTourList: [],
                    UpcomingTourList: [],
                    TourList: [],
                    sports_id:'',
                    LeagueListFilter: [],
                }, () => {
                    this.getTourList()
                    Filter.reloadLobbyFilter();
                })
              setTimeout(() => {
                res();
              }, 100);
            });
          }
    render() {
        let isTabletViewPT = isTablet ? 2 : 4;
        const { showFitler } = store.getState()
        const { BannerList, showConfirmationPopUp, showThankYouModal, joinedTourList, sports_id, sportList, showptHTP, showPTRulesModal, LeagueList, SelLeague, LiveTourList, UpcomingTourList, leaguePopup, ismodeListLoad, isLoading,league_id } = this.state;
        let bannerLength = BannerList.length;
        var showLobbySportsTab = process.env.REACT_APP_LOBBY_SPORTS_ENABLE == 1 ? true : false;
        const joinedTourListRes = joinedTourList.slice(0, isTabletViewPT)
        let FitlerOptions = {
            showLobbyFitler: showFitler,
            filtered_league_id: league_id
        }
        const live_settings = {
            dots: false,
            infinite: false,
            speed: 500,
            slidesToShow: 3,
            slidesToScroll: 1,
            centerPadding: "15px",
            responsive: [
                {
                    breakpoint: 1024,
                    settings: {
                        slidesToShow: 2,
                        prevArrow: false,
                        nextArrow: false
                    }
                },
                {
                    breakpoint: 550,
                    settings: {
                        slidesToShow: 1.05,
                        slidesToScroll: 1,
                        centerMode: BannerList.length == 1 ? false : true,
                        prevArrow: false,
                        nextArrow: false
                    }
                },
                {
                    breakpoint: 480,
                    settings: {
                        slidesToShow: 1.05,
                        slidesToScroll: 1,
                        centerMode: BannerList.length == 1 ? false : true,
                        prevArrow: false,
                        nextArrow: false
                    }
                }
            ]
        };
        return (
            <PullToRefresh isPullable={!!window.ReactNativeWebView} onRefresh={this.handleRefresh} pullingContent="" refreshingContent={<div className='pull-loader-cont'><div className="pull-loader"></div></div>}>
                <div className="pick-tour-lobby gap-bttm-none">
                <div className={`page-heading-block pickem-tourn-strip ${isResponsiveModule(1)}`}>
                    <div className="mdl-nm">
                        <Trans>Pickem Tournaments</Trans>
                    </div>
                    <div className="main-action-wrap">
                        <a
                            href
                            onClick={(e) => { this.showPTHTPModal(e) }}
                        >
                            {AL.HOW_TO_PLAY_FREE}
                        </a>
                    </div>
                </div>
                <MetaComponent page="lobby" />
                {
                    !ismodeListLoad &&
                    <Filter customLeagues={this.state.LeagueListFilter} leagueList={this.state.league_id} {...this.props} FitlerOptions={FitlerOptions} hideFilter={this.hideFilter} filterLobbyResults={this.handleLeagueChange}></Filter>
                }
                {
                    bannerLength > 0 &&
                    <div className={`${isResponsiveModule(1)} ${bannerLength > 0 ? 'banner-v animation' : 'banner-v'}`}>
                        {
                            bannerLength > 0 && <LobbyBannerSlider BannerList={BannerList} redirectLink={this.redirectLink.bind(this)} />
                        }
                    </div>
                }
                <div className={"header-fixed-strip" + (showLobbySportsTab ? " header-fixed-strip-2" : '')}>
                    <div className={"strip-content"}>
                        <span><Trans>Pickem Tournaments</Trans></span>
                        <a
                            href
                            onClick={(e) => { this.showPTHTPModal(e) }}
                        >
                            {AL.HOW_TO_PLAY_FREE}
                        </a>
                    </div>
                    {
                        sports_id != 0 && Utilities.getMasterData().pickem_private_tournament == '1' && ((UpcomingTourList && UpcomingTourList.length > 0) || (LiveTourList && LiveTourList.length > 0)) &&
                        <span className="pt-private-btn-wrap">
                            <a class="btn btn-rounded btn-tr-custom private-btn" onClick={() => this.gotoPrivateContest()}><Trans>Create / Join Tournament</Trans></a>
                        </span>
                    }
                </div>
                {joinedTourListRes && joinedTourListRes.length > 0 &&
                    <div className={`my-joined-contest-container ${isTablet ? 'my-joined-Tablet' : ''}`}>
                        <div className="my-joined-contest-view">
                            <div className="my-joined-contest-text">
                                <div className="text-my-joined">
                                    <Trans>My Joined Contests</Trans>
                                </div>
                            </div>
                            <div className="tournament-joind-contest">
                                {joinedTourListRes && joinedTourListRes.length > 0 &&
                                    joinedTourListRes.map((item, idx) => {
                                        return (
                                            <div className={`joined-view ${item.is_winner && item.is_winner != '0' ? " joined-view-winner" : ""}`} key={idx} onClick={() => this.gotoDetails(item)}>
                                                <div className="time-and-fixture">
                                                    <div className="fixture-view">

                                                        {sports_id == 0 ?
                                                            this.getSportsName(item)
                                                            :
                                                            <>{item.match_count || 0} {AL.FIXTURES}</>}</div>
                                                    <div className="time-live-comp-view">
                                                        {this.showTourTimimg(item)}
                                                    </div>
                                                </div>
                                                <div className='league-predict-view'>
                                                    <div className="league-name-view">{item.name}</div>
                                                    <div className="predict-rank-text">
                                                        <div>
                                                            {
                                                                (item.status == 3 || (Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') > Utilities.getFormatedDateTime(Utilities.getUtcToLocal(item.start_date), 'YYYY-MM-DD HH:mm ')))
                                                                    ?
                                                                    <span className={`rank-txt pickem-rank ${item.is_winner && item.is_winner != '0' ? ' succ' : ''}`}>
                                                                        {item.is_winner && item.is_winner != '0' &&
                                                                            <div className='winner-view'>
                                                                                <span>{AL.WON}
                                                                                    <span className='ml-1'>
                                                                                        {item.amount > 0 ? <>{Utilities.getMasterData().currency_code}  {item.amount}</> : item.bonus > 0 ? <><i style={{ display: 'inlineBlock' }} className="icon-bonus"></i>{item.bonus} </> : item.coin > 0 ? <> <LazyImage alt='' style={{ marginRight: '2px', marginBottom: '1px' }} src={Images.IC_COIN} width="14px" height="14px" />{item.coin} </> : item.merchandise ? item.merchandise : '--'}
                                                                                    </span>
                                                                                </span>
                                                                            </div>
                                                                        }
                                                                        {item.game_rank == '0' && <span>--</span>}
                                                                        {item.game_rank !== '0' && <span>{this.renderPrefix(item.game_rank)} {AL.RANK}</span>}
                                                                    </span>
                                                                    :
                                                                    <span className='rank-txt'>
                                                                        <span>{item.predict_count || 0} {AL.PREDICTED}</span>
                                                                    </span>
                                                            }
                                                        </div>
                                                        {item.is_private == '1' && item.is_winner ==  0 && <div className="private-contest-p ">P</div>}
                                                    </div>
                                                </div>
                                            </div>
                                        )
                                    })
                                }
                            </div>
                            <div className="view-all-view" onClick={() => this.goToMyContest()}>
                                <div className="view-all-text">
                                    {AL.VIEW} {AL.All}
                                </div>
                            </div>
                        </div>
                    </div>}
                <div {...{ className: `pickem-tour-container ${isResponsiveModule(1)}` }}>
                    {
                        !isLoading &&
                        <div className="tourna-lft">
                            {
                                WSManager.loggedIn() &&
                                <>
                                    {
                                        (joinedTourList &&
                                            joinedTourList.length > 0) ?
                                            <div className="my-lobby-fixture-wrap mylobby-pickem-only">
                                                <div className="top-section-heading ml-0">
                                                    <Trans>My Joined Contests</Trans>
                                                    <a href onClick={() => this.goToMyContest()}>
                                                        {AL.VIEW} {AL.All}
                                                    </a>
                                                </div>
                                                <PTMyContestSlider
                                                    FixtureData={joinedTourList}
                                                    gotoDetails={this.gotoDetails}
                                                    goToMyContest={this.goToMyContest}
                                                />
                                            </div>
                                            :
                                            <div {...{ className: `my-lobby-fixture-wrap visible-desktop ${isResponsiveModule(1)}` }}>
                                                <div className="top-section-heading ml-0">
                                                    {AL.MY_CONTEST}
                                                </div>
                                                <div className="no-tour-box">
                                                    <>
                                                        <i className="icon-trophy2-ic" />
                                                        <div className="no-tour-title">
                                                            <Trans>NO TOURNAMENT IS COMPLETED</Trans>
                                                        </div>
                                                    </>
                                                </div>
                                            </div>
                                    }
                                </>
                            }
                            {
                                (process.env.REACT_APP_DUMMY_BANNER == '1') &&
                                <div className="default-banner">
                                    <div className='dbnr-title'>
                                        <Trans>FANTASY Banner</Trans>
                                    </div>
                                </div>
                            }
                        </div>
                    }
                    <div className="tourna-rgt tourna-rgt-pickem">
                        {
                            sports_id != 0 && !_isEmpty(LeagueList) &&
                            <div className="leagues-header leagline-none">
                                <div className="league-lft">
                                    {
                                        !ls.get("selectedSpotlight") && !_isEmpty(LeagueList) &&
                                        <Suspense fallback={<div />}>
                                            <ReactSelectDD
                                                onChange={this.handleLeagueChange}
                                                options={LeagueList}
                                                value={SelLeague}
                                                placeholder="ALL"
                                                isSearchable={true}
                                                isClearable={false}
                                            />
                                        </Suspense>
                                    }
                                </div>
                                {Utilities.getMasterData().pickem_private_tournament == '1' && ((UpcomingTourList && UpcomingTourList.length > 0) || (LiveTourList && LiveTourList.length > 0)) && <div className="league-rgt">
                                    <>
                                        <a class="btn btn-rounded btn-tr-custom ptbtn" onClick={() => this.gotoPrivateContest()}><Trans>Create / Join Tournament</Trans></a>
                                    </>
                                </div>}
                            </div>
                        }
                        <div className={((LiveTourList.length == "1" && UpcomingTourList.length == "0") || (LiveTourList.length == "0" && UpcomingTourList.length == "1")) ? "live-upcoming-row-center " : (LiveTourList.length == "1" && UpcomingTourList.length == "1") ? " live-upcoming-row" : " live-upcoming-normal"}>
                            {(ls.get("selectedSpotlight") && (LiveTourList.length == 0 && UpcomingTourList.length == 0)) && <div className='league-card-large'>
                                <div className='league-card-in'>
                                    <div className='league-txt-large'>
                                        {Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') > Utilities.getFormatedDateTime(Utilities.getUtcToLocal(ls.get("selectedSpotlight").ed), 'YYYY-MM-DD HH:mm ') ?
                                            <Trans>This season’s tournament is over</Trans>
                                            :
                                            <Trans>New tournaments are on the way.</Trans>
                                        }
                                    </div>
                                    <button className='btn btn-league-rounded' onClick={() => this.showLeague()}>
                                        <Trans>Switch to Another League</Trans>
                                    </button>
                                </div>
                            </div>}
                            {
                                LiveTourList.length > 0 || UpcomingTourList.length > 0 ?
                                    <>
                                        {
                                            !_isEmpty(LiveTourList) &&
                                            <>
                                                <div className="live-tournament">
                                                    <div className="tourna-heading trna-gap-top">
                                                        <Trans>Live Now</Trans>
                                                    </div>
                                                    {
                                                        LiveTourList.length > 1 ?
                                                            <div className="live-tour-slider">
                                                                <Suspense fallback={<div />} >
                                                                    <ReactSlickSlider settings={live_settings}>
                                                                        {
                                                                            _Map(LiveTourList.sort((a, b) => (b.is_pin - a.is_pin)), (item, idx) => {
                                                                                return (
                                                                                    <PTCard
                                                                                        item={item}
                                                                                        gotoDetails={() => this.gotoDetails(item)}
                                                                                        joinTournament={(e) => this.joinTournament(e, item)}
                                                                                        isFeatured={sports_id == 0 ? true : false}
                                                                                        sportList={sportList}
                                                                                    />
                                                                                )
                                                                            })
                                                                        }
                                                                    </ReactSlickSlider>
                                                                </Suspense>
                                                            </div>
                                                            :
                                                            <div className="upcoming-card-row mb-fx-pt">
                                                                {
                                                                    _Map(LiveTourList.sort((a, b) => (b.is_pin - a.is_pin)), (item, idx) => {
                                                                        return (
                                                                            <PTCard
                                                                                item={item}
                                                                                gotoDetails={() => this.gotoDetails(item)}
                                                                                joinTournament={(e) => this.joinTournament(e, item)}
                                                                                isFeatured={sports_id == 0 ? true : false}
                                                                                sportList={sportList}
                                                                            />
                                                                        )
                                                                    })
                                                                }
                                                            </div>
                                                    }
                                                </div>
                                            </>
                                        }
                                        {
                                            !_isEmpty(UpcomingTourList) &&
                                            <div className="Upcoming-block Upcoming-cl">
                                                <div className="tourna-heading">
                                                    <Trans>Upcoming</Trans>
                                                </div>
                                                <div className="upcoming-card-row">
                                                    {
                                                        _Map(UpcomingTourList.sort((a, b) => (b.is_pin - a.is_pin)), (item, idx) => {
                                                            return (
                                                                <>
                                                                    <PTCard
                                                                        item={item}
                                                                        gotoDetails={() => this.gotoDetails(item)}
                                                                        joinTournament={(e) => this.joinTournament(e, item)}
                                                                        isFeatured={sports_id == 0 ? true : false}
                                                                        sportList={sportList}
                                                                    />
                                                                </>
                                                            )
                                                        })
                                                    }
                                                </div>
                                            </div>
                                        }
                                        {((LiveTourList.length > "1" && UpcomingTourList.length == "0") || (LiveTourList.length == "0" && UpcomingTourList.length > "1")) && Utilities.getMasterData().allow_sponsors == 1 &&
                                            <>
                                                <SponsorBanner id={WSManager.getPickedGameTypeID()} from='pt-live'/>
                                            </>
                                        }
                                        {((LiveTourList.length > "1" && UpcomingTourList.length > "1")) && Utilities.getMasterData().allow_sponsors == 1 &&
                                            <>
                                                <SponsorBanner id={WSManager.getPickedGameTypeID()} from='pt-live'/>
                                            </>
                                        }
                                        {((LiveTourList.length == "1" || UpcomingTourList.length == "1")) && Utilities.getMasterData().allow_sponsors == 1 &&
                                            <>
                                                <SponsorBanner id={WSManager.getPickedGameTypeID()} from='pt-live'/>
                                            </>
                                        }
                                    </>
                                    :
                                    !ls.get("selectedSpotlight") &&
                                    <NoDataView
                                        BG_IMAGE={Images.no_data_bg_image}
                                        CENTER_IMAGE={Constants.DARK_THEME_ENABLE ? Images.DT_BRAND_LOGO_FULL : Images.NO_DATA_VIEW}
                                        MESSAGE_1={AL.NO_FIXTURES_MSG1}
                                        MESSAGE_2={AL.NO_FIXTURES_MSG2}
                                    />
                            }
                        </div>
                    </div>
                </div>
                {
                    showConfirmationPopUp &&
                    <ConfirmationPopup
                        IsConfirmationPopupShow={showConfirmationPopUp}
                        IsConfirmationPopupHide={this.ConfirmatioPopUpHide}
                        TeamListData={''}
                        TotalTeam={0}
                        FixturedContest={this.state.LobyyData}
                        ConfirmationClickEvent={this.ConfirmEvent}
                        lobbyDataToPopup={this.state.LobyyData}
                        fromContestListingScreen={true}
                        createdLineUp={''}
                        selectedLineUps={[]}
                        hideExtraSec={true}
                        isPickemTournament={true}
                        isResponsive={isResponsiveModule()}
                    />
                }
                {
                    showThankYouModal &&
                    <Thankyou ThankyouModalShow={this.ThankYouModalShow}
                        ThankYouModalHide={this.ThankYouModalHide}
                        goToLobbyClickEvent={this.joinMore}
                        seeMyContestEvent={this.seeMyContest}
                        isPickemTournament={true}
                        isResponsive={isResponsiveModule()}
                        gotoDetails={this.gotoDetails}
                        fixtureContestItem={this.state.fixtureContestItem}
                    />
                }
                {
                    showptHTP &&
                    <Suspense fallback={<div />} >
                        <PickemTournamentHTP
                            mShow={showptHTP}
                            mHide={this.hidePTHTPModal}
                            rulesModal={this.showPTRulesModal}
                            isResponsive={isResponsiveModule()}
                        />
                    </Suspense>
                }
                {showPTRulesModal &&
                    <PTRulesScoring MShow={showPTRulesModal} MHide={this.hideDFSRulesModal} isResponsive={isResponsiveModule()} />
                }
                {
                    this.state.showPrivate &&
                    <PTPrivateContestModal
                        ShowPrivate={this.state.showPrivate}
                        MHide={this.hidePrivateModal}
                        isResponsive={isResponsiveModule()}
                        gotoPrivateContest={this.gotoPrivateContest}

                    />
                }
                {leaguePopup &&
                    <SpotLightModal {...this.props} show={leaguePopup} hide={this.hideLeague} />
                }
            </div>
            </PullToRefresh>
        );
    }
}
export default PTLobby;
