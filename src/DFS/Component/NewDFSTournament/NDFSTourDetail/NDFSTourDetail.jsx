import React, { Component, lazy, Suspense } from 'react';
import { AL, AppLabels } from "helper/AppLabels";
import Images from 'components/images';
import { getDFSJoinTour, getDFSTTournamentDetail, getUserAadharDetail } from 'WSHelper/WSCallings';
import * as WSC from "WSHelper/WSConstants";
import { Helmet } from "react-helmet";
import MetaData from "helper/MetaData";
import { _times, Utilities, _Map, parseURLDate, isResponsiveModule, _isEmpty, addOrdinalSuffix, _isNull, _filter, checkBanState } from 'Utilities/Utilities';
import CustomHeader from 'components/CustomHeader';
import { AppSelectedSport, DARK_THEME_ENABLE, CONTEST_UPCOMING, SELECTED_GAMET } from 'helper/Constants';
import { NoDataView } from 'Component/CustomComponent';
import FixtureContest from "DFS/FixtureContest";
import NDFSContestDetail from '../NDFSContestDetail';
import NDFSFixtureDetailModal from '../NDFSFixtureDetailModal';
import FieldView from "DFS/FieldView/FieldView";
import { SportsIDs } from 'JsonFiles';
import { ConfirmationPopup, Thankyou, WhatsTourModalDFS } from 'Modals';
import { Trans } from 'react-i18next';
import moment from 'moment';
import LazyImage from 'LazyImage';
import WSManager from 'WSHelper/WSManager';
import { CommonLabels } from "helper/AppLabels";
import AppConfig from 'InitialSetup/AppConfig';
import { getTeamDetails } from 'DFS/Actions';
const ReactSlickSlider = lazy(() => import('Component/CustomComponent/ReactSlickSlider'));
class NDFSTourDetail extends Component {
    constructor(props) {
        super(props);
        this.state = {
            detail: [],
            tournamenId: this.props.match.params.tid,
            selectedTab: CONTEST_UPCOMING,
            fixtureList: [],
            fixtureListNo: [],
            isLoading: false,
            showContestDetail: false,
            detailData: '',
            activeTab: '0',
            showFixDetail: false,
            activeUserDetail: '',
            AllLineUPData: '',
            showFieldView: false,
            activeFix: '',
            completedItem: this.props.location.state && this.props.location.state.completedItem ? this.props.location.state.completedItem : false,
            showTourNew: false,
            aadharData: null,
            lobyyData: null,
            showConfirmationPopUp: false,
            showThankYouModal: false,
            fixtureContestItem: null
        }
    }
    componentDidMount = () => {
        this.callTournamentdeatilApi()
    }
    callTournamentdeatilApi = async () => {
        if (AppSelectedSport == null)
            return;
        this.setState({
            isLoading: true
        })
        let param = {
            "sports_id": AppSelectedSport,
            "tournament_id": this.state.tournamenId,
            "is_dsk": window.innerWidth >= 550 ? 1 : 0
        }
        let apiResponse = await getDFSTTournamentDetail(param)
         if (apiResponse.response_code == WSC.successCode) {
            this.setState({
                detail: apiResponse.data ? apiResponse.data : [],
                fixtureList: apiResponse.data.match ? apiResponse.data.match : [],
                fixtureListNo: apiResponse.data.match ? apiResponse.data.match : [],
                isLoading: false
            })
        }
    }
    onTabClick = (selectedTab) => {
        this.setState({ selectedTab: selectedTab });
    }
    handleIconClick(e) {
        this.props.history.push({
            pathname: '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/dfs-Leaderboard/' + e.tournament_id,
            state: {
                tourId: e.tournament_id,
                detailData: e
            }
        })
    }
    gotoDetails = (data, event, total_team_count) => {
        if (WSManager.loggedIn()) {
            if ((Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') > Utilities.getFormatedDateTime(Utilities.getUtcToLocal(data.season_scheduled_date), 'YYYY-MM-DD HH:mm ') || data.status == 2 || data.status == 3)) {
                if (data.status == 2 && data.team_count != '0' && parseInt(total_team_count) > 0) {
                    this.props.history.push({
                        pathname: '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/leaderboard',
                        state: {
                            rootItem: data,
                            contestItem: data,
                            isFromFD: true,
                            status: data.status
                        }
                    })
                }
                if (data.status != 2 && parseInt(total_team_count) > 0) {
                    this.props.history.push({
                        pathname: '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/leaderboard',
                        state: {
                            rootItem: data,
                            contestItem: data,
                            isFromFD: true,
                            status: data.status
                        }
                    })
                }
            }
            else if (this.state.detail.joined_id == 0) {
                this.joinTournament(event, this.state.detail)
            } else {
                let dateformaturl = parseURLDate(data.season_scheduled_date);
                this.setState({ LobyyData: this.state.detail })
                let contestListingPath =
                    (AppSelectedSport == SportsIDs.tennis || AppSelectedSport == SportsIDs.MOTORSPORTS || AppSelectedSport == SportsIDs.golf) ?
                        '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/contest-listing/' + data.cm_id + '/' + this.state.detail.league + '-' + "-" + dateformaturl
                        :
                        '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/contest-listing/' + data.cm_id + '/' + this.state.detail.league + '-' + data.home + "-vs-" + data.away + "-" + dateformaturl;

                let CLPath = contestListingPath.toLowerCase() + "?sgmty=" + btoa(SELECTED_GAMET)
                this.props.history.push({ pathname: CLPath, state: { FixturedContest: data, LobyyData: data, lineupPath: CLPath, isDFSTour: true, isFromTour: 'yes' } })
            }
        } else {
            setTimeout(() => {
                this.props.history.push({ pathname: '/signup' })
                Utilities.showToast(AL.Please_Login_Signup_First, 3000);
            }, 10);
        }
    }
    timerCompletionCall = (item) => {
    }
    renderFixtureView = (fixtureList, isFor) => {
        const { detail } = this.state;
        let List = isFor == 'comp' ?
            fixtureList.filter(obj => obj.status == 2)
            :
            (isFor == 'live' ?
                fixtureList.filter(
                    obj => (
                        obj.status != 2 && (obj.contest_id > 0 && obj.cm_id > 0) && Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') > Utilities.getFormatedDateTime(Utilities.getUtcToLocal(obj.season_scheduled_date), 'YYYY-MM-DD HH:mm ')
                    )
                )
                :
                fixtureList.filter(
                    obj => (
                        obj.status != 2 && Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') < Utilities.getFormatedDateTime(Utilities.getUtcToLocal(obj.season_scheduled_date), 'YYYY-MM-DD HH:mm ')
                    )
                )
            )
        let ListUpc =
            (isFor == 'upc' ?
                fixtureList.filter(
                    obj => (
                        obj.status != 2 && Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') < Utilities.getFormatedDateTime(Utilities.getUtcToLocal(obj.season_scheduled_date), 'YYYY-MM-DD HH:mm ')
                    )
                )
                : ''
            )
        if (isFor == 'upc') {
            localStorage.setItem("ListUpc", ListUpc.length)
        }
        List = (isFor == 'comp' || isFor == 'live') ? List.reverse() : List
        let countList = localStorage.getItem("ListUpc");
        if ((fixtureList.length == 0 || (detail.joined_id == "0" && isFor == 'live' && List.length > 0)) && isFor != 'live') {
            return (
                <NoDataView
                    BG_IMAGE={Images.no_data_bg_image}
                    CENTER_IMAGE={DARK_THEME_ENABLE ? Images.DT_BRAND_LOGO_FULL : Images.NO_DATA_VIEW}
                    MESSAGE_1={AL.NO_DATA_AVAILABLE}
                />
            );
        }
        return (
            <React.Fragment>
                {
                    (isFor != 'live' && List.length > 0) ?
                        ((WSManager.loggedIn() && isFor != 'comp') || (!WSManager.loggedIn())) ?
                            <>
                                <li className='dfs-tourna-detail-heading'>
                                    <h2>{AL.UPCOMING}{' '}{AL.MATCHES}</h2>
                                </li>
                                {(_Map(List, (item, idx) => {
                                    let sDate = new Date(Utilities.getUtcToLocal(item.season_scheduled_date))
                                    let game_starts_in = Date.parse(sDate)
                                    item['game_starts_in'] = game_starts_in;
                                    item['collection_master_id'] = item.cm_id;
                                    return (
                                        <FixtureContest
                                            {...this.props}
                                            indexKey={item.season_id}
                                            ContestListItem={item}
                                            gotoDetails={this.gotoDetails}
                                            timerCallback={() => this.timerCompletionCall(item)}
                                            showTeamCount={true}
                                            isTour={true}
                                            liveText={isFor == 'live' ? true : false}
                                            detail={this.state.detail}
                                            isFrom="fContest"
                                            idx={idx}
                                            teamNameText={true}
                                            lobby={true}
                                            dfsTeamCard={true}
                                            dfsLineupOutHide={true}
                                        />
                                    )
                                }))} </> :
                            <>
                                <li className={`dfs-tourna-detail-heading ${countList == 0 ? 'fixtures-heading-negative' : ''}`}>
                                    <h2>{AL.COMPLETED}{' '}{AL.MATCHES}</h2>
                                </li>
                                {(_Map(List, (item, idx) => {
                                    let sDate = new Date(Utilities.getUtcToLocal(item.season_scheduled_date))
                                    let game_starts_in = Date.parse(sDate)
                                    item['game_starts_in'] = game_starts_in;
                                    item['collection_master_id'] = item.cm_id;
                                    return (
                                        <FixtureContest
                                            {...this.props}
                                            indexKey={item.season_id}
                                            ContestListItem={item}
                                            gotoDetails={this.gotoDetails}
                                            timerCallback={() => this.timerCompletionCall(item)}
                                            showTeamCount={true}
                                            isTour={true}
                                            detail={this.state.detail}
                                            showFieldView={this.showFieldView}
                                            isFrom="fContest"
                                            idx={idx}
                                            teamNameText={true}
                                            lobby={true}
                                            isCompletedTour={true}
                                            dfsTeamCard={true}
                                            dfsLineupOutHide={true}
                                        />
                                    )
                                }))}
                            </>
                        :
                        ''
                }
            </React.Fragment>
        )
    }
    ContestDetailShow = (data, activeTab, event) => {
        if (WSManager.loggedIn()) {
            event.stopPropagation();
            event.preventDefault();
            this.setState({
                showContestDetail: true,
                detailData: data,
                activeTab: activeTab,
            });
        } else {
            this.props.history.push({ pathname: "/signup" });
        }
    }
    ContestDetailHide = () => {
        this.setState({
            showContestDetail: false,
        });
    }
    onSubmitBtnClick = () => {
    }
    bannerImg = (data) => {
        try {
            return JSON.parse(data)
        }
        catch {
            return data
        }
    }
    sideViewHide = () => {
        this.setState({
            showFieldView: false,
        })
    }
    renderBannerSection = (banner_images) => {
        let bannImg = this.bannerImg(banner_images)
        var settings = {
            touchThreshold: 10,
            infinite: true,
            slidesToScroll: 1,
            slidesToShow: 1,
            variableWidth: false,
            initialSlide: 0,
            dots: false,
            autoplay: true,
            autoplaySpeed: 5000,
            centerMode: bannImg.length == 1 ? false : true,
            responsive: [
                {
                    breakpoint: 500,
                    settings: {
                        className: "center",
                        centerPadding: "20px",
                    }
                },
                {
                    breakpoint: 360,
                    settings: {
                        className: "center",
                        centerPadding: "15px",
                    }
                }
            ]
        };
        if (bannImg.length > 0) {
            return <div className="banner-sec">
                <Suspense fallback={<div />} ><ReactSlickSlider settings={settings}>
                    {
                        bannImg.map((item, idx) => {
                            return (
                                <div className={`bann-item ${bannImg.length == 1 ? ' single-ban' : ''}`}>
                                    <div className="bann-inn">
                                        <LazyImage src={Utilities.getDFSTour(item)} alt="" />
                                    </div>
                                </div>
                            )
                        })
                    }
                </ReactSlickSlider>
                </Suspense>
            </div>
        }
        else {
            return <></>
        }
    }
    openFixDetail = (item) => {
        this.setState({
            showFixDetail: true,
            activeUserDetail: item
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
        let teamname = item.collection_name ? item.collection_name.split(" vs ") : item.name.split(" vs ")
        item['home'] = teamname[0]
        item['away'] = teamname[1]
        let param = {
            'lineup_master_contest_id': val == "1" ? lm.lmc_id : item.lmc_id,
            "sports_id": AppSelectedSport,
            "lineup_master_id": val == "1" ? lm.lm_id : item.lm_id,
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
    closeTourNew = () => {
        this.setState({
            showTourNew: false
        })
    }
    handleJson = (data) => {
        try {
            return JSON.parse(data)
        } catch {
            return data
        }
    }
    getPrizeForRank = (rank, _prize) => {
        const prize_detail = this.handleJson(_prize)
        const sortedData = prize_detail && prize_detail.sort((a, b) => parseInt(a.min) - parseInt(b.min));
        const prize = sortedData && sortedData.find((prize) => {
            const minRank = parseInt(prize.min);
            const maxRank = parseInt(prize.max);
            return rank >= minRank && rank <= maxRank;
        });
        return prize && prize.amount ? (
            <div className="cell">
                {
                    rank == 1 &&
                    <LazyImage className='first-img' src={Images.PRIZE_BADGE_IMG} alt="" />
                }
                <div className="lbl">{addOrdinalSuffix(rank)}{" "}{AL.PRIZE}</div>

                {prize && prize.prize_type == 0 ? (
                    <div className="val"><i className="icon-bonus" style={{ position: 'relative', bottom: '2px' }}></i> {prize && prize.amount}</div>
                ) : prize && prize.prize_type == 1 ? (
                    <div className="val">{Utilities.getMasterData().a_free_to_play == '1' ? <LazyImage
                        src={Images.IC_COIN} width="15px" height="15px" /> : Utilities.getMasterData().currency_code}  {prize && prize.amount}</div>
                ) : prize && prize.prize_type == 2 ? (
                    <div className="val">
                        <LazyImage
                            style={{ marginTop: "-3px" }}
                            src={Images.IC_COIN}
                            width="14px"
                            height="14px"
                        /> {prize && prize.amount}</div>
                ) : prize && prize.prize_type == 3 ? (
                    <div className="val">{prize && prize.amount}</div>
                ) : prize && prize.prize_type == 4 ? (
                    <div className="val">{Utilities.getMasterData().a_free_to_play == '1' ? <LazyImage
                        src={Images.IC_COIN} width="15px" height="15px" /> : Utilities.getMasterData().currency_code} {prize && prize.amount}</div>
                ) : (
                    "--"
                )}
            </div>
        ) : null
    }
    componentDidMount() {
        this.fetchAadharData();
    }
    fetchAadharData = () => {
        if (WSManager.loggedIn() && Utilities.getMasterData().a_aadhar === "1") {
            const profile = WSManager.getProfile();
            if (profile.aadhar_status !== 1) {
                getUserAadharDetail().then((responseJson) => {
                    if (responseJson && responseJson.response_code === WSC.successCode) {
                        this.setState({ aadharData: responseJson.data });
                    }
                });
            } else {
                const aadharData = {
                    'aadhar_status': profile.aadhar_status,
                    "aadhar_id": profile.aadhar_detail.aadhar_id,
                };
                this.setState({ aadharData });
            }
        }
    };
    joinTournament = (event, item) => {
        event.stopPropagation();
        if (WSManager.loggedIn()) {
            if (checkBanState(item, CustomHeader)) {
                const masterData = Utilities.getMasterData();
                if (masterData.a_aadhar === "1" && item.entry_fee > 0) {
                    if (this.state.aadharData && this.state.aadharData.aadhar_status === "1") {
                        this.setState({
                            lobyyData: item,
                            showConfirmationPopUp: true
                        });
                    } else {
                        this.aadharConfirmation();
                    }
                } else {
                    this.setState({
                        lobyyData: item,
                        showConfirmationPopUp: true
                    });
                }
            }
        } else {
            setTimeout(() => {
                this.props.history.push({ pathname: '/signup' });
                Utilities.showToast(AL.Please_Login_Signup_First, 3000);
            }, 10);
        }
    };
    aadharConfirmation = () => {
        if (this.state.aadharData && this.state.aadharData.aadhar_status === "0" && this.state.aadharData.aadhar_id) {
            Utilities.showToast(AL.VERIFICATION_PENDING_MSG, 3000);
            this.props.history.push({ pathname: '/aadhar-verification' });
        } else {
            Utilities.showToast(AL.AADHAAR_NOT_UPDATED, 3000);
            this.props.history.push({ pathname: '/aadhar-verification' });
        }
    };
    ConfirmEvent = (dataFromConfirmPopUp) => {
        this.JoinGameApiCall(dataFromConfirmPopUp);
    };
    JoinGameApiCall = (dataFromConfirmPopUp) => {
        const currentEntryFee = dataFromConfirmPopUp.entryFeeOfContest;
        if (
            (dataFromConfirmPopUp.FixturedContestItem.currency_type === 2 && parseInt(currentEntryFee) <= parseInt(dataFromConfirmPopUp.balanceAccToMaxPercent)) ||
            (dataFromConfirmPopUp.FixturedContestItem.currency_type !== 2 && parseFloat(currentEntryFee) <= parseFloat(dataFromConfirmPopUp.balanceAccToMaxPercent))
        ) {
            this.CallJoinGameApi(dataFromConfirmPopUp);
        } else {
            this.handleInsufficientBalance(dataFromConfirmPopUp);
        }
    };
    handleInsufficientBalance = (dataFromConfirmPopUp) => {
        const { history } = this.props;
        if (dataFromConfirmPopUp.FixturedContestItem.currency_type == 2) {
            if (Utilities.getMasterData().allow_buy_coin == 1) {
                WSManager.setFromConfirmPopupAddFunds(true);
                WSManager.setContestFromAddFundsAndJoin(dataFromConfirmPopUp);
                WSManager.setPaymentCalledFrom("ContestListing");
                if (Utilities.getMasterData().allow_tp == 1) {
                    // history.push({ pathname: '/my-wallet' });
                    Utilities.showToast(AppLabels.INSUFFICIENT_FUNDS, 3000);
                    this.ConfirmatioPopUpHide()
                } else {
                    history.push({
                        pathname: '/buy-coins',
                        contestDataForFunds: dataFromConfirmPopUp,
                        fromConfirmPopupAddFunds: true,
                        state: { isFrom: 'contestList' },
                    });
                }
            } else {
                history.push({ pathname: '/earn-coins', state: { isFrom: 'lineup-flow' } });
            }
        } else {
            WSManager.setFromConfirmPopupAddFunds(true);
            WSManager.setContestFromAddFundsAndJoin(dataFromConfirmPopUp);
            WSManager.setPaymentCalledFrom("ContestListing");
            if (Utilities.getMasterData().allow_tp == 1) {
                // history.push({ pathname: '/my-wallet' });
                Utilities.showToast(AppLabels.INSUFFICIENT_FUNDS, 3000);
                this.ConfirmatioPopUpHide()
            } else {
                history.push({
                    pathname: '/add-funds',
                    contestDataForFunds: dataFromConfirmPopUp,
                    fromConfirmPopupAddFunds: true,
                    state: { amountToAdd: dataFromConfirmPopUp.AmountToAdd, isDFSTournamentJoin: true },
                });
            }
        }
    };
    CallJoinGameApi = (dataFromConfirmPopUp) => {
        const ApiAction = getDFSJoinTour;
        const param = {
            tournament_id: dataFromConfirmPopUp.FixturedContestItem.tournament_id,
            device_type: window.ReactNativeWebView ? WSC.deviceTypeAndroid : WSC.deviceType,
        };
        this.ConfirmatioPopUpHide();
        ApiAction(param).then((responseJson) => {
            if (responseJson.response_code === WSC.successCode) {
                this.ConfirmatioPopUpHide();
                setTimeout(() => {
                    WSManager.googleTrackDaily(WSC.GA_PROFILE_ID, 'dfs_contestjoin');
                    this.ThankYouModalShow(dataFromConfirmPopUp.FixturedContestItem);
                }, 300);
                WSManager.clearLineup();
            } else {
                if (Utilities.getMasterData().allow_self_exclusion === 1 && responseJson.data && responseJson.data.self_exclusion_limit === 1) {
                    this.ConfirmatioPopUpHide();
                } else {
                    Utilities.showToast(responseJson.global_error || responseJson.message, 2000);
                }
            }
        });
    };
    ConfirmatioPopUpHide = () => {
        this.setState({ showConfirmationPopUp: false });
    };
    ThankYouModalShow = (data) => {
        this.setState({
            showThankYouModal: true,
            fixtureContestItem: data
        });
    };
    ThankYouModalHide = () => {
        this.setState({ showThankYouModal: false });
    };
    joinMore = () => {
        this.ThankYouModalHide();
        this.callTournamentdeatilApi()
    }
    seeMyContest = (item) => {
        this.ThankYouModalHide();
        this.callTournamentdeatilApi()
    }
    goToDetail = () => {
        this.callTournamentdeatilApi()
        this.ThankYouModalHide()
    }
    renderFixtureViewLive = (fixtureList, isFor) => {
        const { detail } = this.state
        let List =
            isFor == "comp"
                ? fixtureList.filter(
                    (obj) =>
                        (obj.status == 2 || obj.status == 3 || obj.status == 4)
                )
                : isFor == "live"
                    ? fixtureList.filter(
                        (obj) =>
                            obj.status != 2 &&
                            obj.status != 4 &&
                            Utilities.getFormatedDateTime(Date.now(), "YYYY-MM-DD HH:mm ") >=
                            Utilities.getFormatedDateTime(
                                Utilities.getUtcToLocal(obj.season_scheduled_date),
                                "YYYY-MM-DD HH:mm "
                            )
                    )
                    : fixtureList.filter(
                        (obj) =>
                            obj.status != 2 &&
                            obj.status != 4 &&
                            Utilities.getFormatedDateTime(Date.now(), "YYYY-MM-DD HH:mm ") <
                            Utilities.getFormatedDateTime(
                                Utilities.getUtcToLocal(obj.season_scheduled_date),
                                "YYYY-MM-DD HH:mm "
                            )
                    );
        List = isFor == "comp" || isFor == "live" ? List.reverse() : List;
        let fArray = _filter(List, (obj) => {
            return obj.status != 4;
        });
        let only_live_settings = {
            touchThreshold: 10,
            infinite: false,
            slidesToScroll: 1,
            slidesToShow: 5,
            variableWidth: false,
            initialSlide: 0,
            dots: false,
            autoplay: false,
            centerMode: false,
            centerPadding: 5,
            arrows: true,
            responsive: [
                {
                    breakpoint: 1199,
                    settings: {
                        slidesToShow: 3,
                        slidesToScroll: 1,
                        variableWidth: true,
                    },
                },
                {
                    breakpoint: 820,
                    settings: {
                        slidesToShow: 2,
                        slidesToScroll: 1,
                        variableWidth: true,
                    },
                },
                {
                    breakpoint: 500,
                    settings: {
                        variableWidth: true,
                        slidesToShow: 1.2,
                        initialSlide: 0,
                        className: "center",
                    },
                },
                {
                    breakpoint: 360,
                    settings: {
                        variableWidth: true,
                        slidesToShow: 1,
                        initialSlide: 0,
                        className: "center",
                    },
                },
            ],
        };
        let detailData = detail ? Object.keys(detail.user_game) : ''
        let userGameData = detail.user_game
        return (
            <>
                {fArray && fArray.length > 0 &&
                    <div className="only-live-contest-view dfs-only-live-contest-top">
                        <div className="only-live-contest-text">
                            <div className="txt-my-joined">
                                <Trans>Live Matches</Trans>
                            </div>
                        </div>
                        <div className="only-live-rgt-contest">
                            <ReactSlickSlider settings={only_live_settings}>
                                {_Map(fArray, (item, idx) => {
                                    let CLItem = item.cm_id;
                                    let isInclude = userGameData && userGameData[CLItem] && userGameData[CLItem].is_included
                                    let filterData = isInclude == "0" ? '2' :
                                        ((detailData.length == 0) ||
                                            (detailData.filter((obj) => obj == CLItem)).length == 0) ? '1' : '0'
                                    let lbUserGame = detail && detail.user_game
                                    let lbJoined = (lbUserGame.length != 0) ? Object.keys(lbUserGame) : ''
                                    let filteredVal = lbJoined && lbJoined.filter((obj) => obj == item.cm_id)
                                    let total_team_count = lbUserGame && lbUserGame[filteredVal] && lbUserGame[filteredVal].total_teams
                                    let rank_team = lbUserGame && lbUserGame[filteredVal] && lbUserGame[filteredVal].game_rank
                                    return (
                                        <div className={`live-item-grp ${fArray && fArray.length == "1" ? " live-item-grp-single" : ""}`} onClick={(e) => this.gotoDetails(item, e, total_team_count)} key={idx}>
                                            <div className="lv-time-comp-view">
                                                <div className="lv-live-view">
                                                    <span className="lv-tag">{AL.LIVE}</span>
                                                    <div className={`arrow-container `}>
                                                        <i className="icon-arrow-right iocn-first"></i>
                                                        <i className="icon-arrow-right iocn-second"></i>
                                                        <i className="icon-arrow-right iocn-third"></i>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="lv-team-flag">
                                                <LazyImage className='lv-img-ngt' src={item.away_flag ? Utilities.teamFlagURL(item.home_flag) : Images.NODATA} alt="" />
                                                <LazyImage className='lv-img-ngt lv-away-img' src={item.away_flag ? Utilities.teamFlagURL(item.away_flag) : Images.NODATA} alt="" />
                                            </div>
                                            <div className="lv-bttm-group">
                                                {
                                                    AppSelectedSport == SportsIDs.tennis ?
                                                        <div className="lv-team-name tennis-cl-name">
                                                            {item.collection_name}
                                                        </div>
                                                        :
                                                        <>
                                                            <div className="lv-team-name">
                                                                <div className="lv-team lf">{item.home}</div>
                                                                <span className="lv-vs">{AppLabels.VS}</span>
                                                                <div className="lv-team rf">{item.away}</div>
                                                            </div>
                                                        </>
                                                }
                                                <div className="lv-status lv-status-dfs-tournament">
                                                    <div className="rank-view">
                                                        {
                                                            filterData == "1" ? AL.YOU_DID_NOT_ATTEMPT :
                                                                (!_isNull(rank_team) || rank_team > 0) ? rank_team + " " + AL.RANK : "--"
                                                        }</div>
                                                    {rank_team > 0 && <div className="icon-stading">
                                                        <i className='icon-standings' onClick={(e) => this.gotoDetails(item, e, total_team_count)} />
                                                    </div>}
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })}
                            </ReactSlickSlider>
                        </div>
                    </div>
                }
            </>
        );
    };
    render() {
        const { detail, fixtureList, isLoading, showContestDetail, activeTab, showFixDetail, activeUserDetail, AllLineUPData, showFieldView, activeFix, completedItem, showTourNew, showConfirmationPopUp, showThankYouModal, lobyyData, fixtureContestItem } = this.state
        const prize_detail = this.handleJson(detail.prize_detail)
        const sortedData = prize_detail && prize_detail.sort((a, b) => parseInt(a.min) - parseInt(b.min));
        const prize = sortedData && sortedData.find((prize) => {
            const minRank = parseInt(prize.min);
            const maxRank = parseInt(prize.max);
            return 1 >= minRank && 1 <= maxRank;
        });
        const HeaderOption = {
            back: true,
            hideShadow: true,
            isPrimary: DARK_THEME_ENABLE ? false : true,
            notification: false,
            tourData: detail,
            share: true,
            isFrom: "DFSDetail"
        }
        let isUpcoming = Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') < Utilities.getFormatedDateTime(Utilities.getUtcToLocal(detail.start_date), 'YYYY-MM-DD HH:mm ') ? true : false
        return (
            <div className="web-container web-container-fixed dfs-tour-container dfs-detail-wrap pickem-dfs-wrap pickem_value">
                <Helmet titleTemplate={`${MetaData.template} | %s`}>
                    <title>{MetaData.DFSTourList.title}</title>
                    <meta name="description" content={MetaData.DFSTourList.description} />
                    <meta name="keywords" content={MetaData.DFSTourList.keywords}></meta>
                </Helmet>
                <CustomHeader {...this.props} HeaderOption={HeaderOption} />
                <div {...{ className: `tour-backheader ${isResponsiveModule(1)}` }}>
                    <div className="row">
                        <div className="col">
                            <div className="backheader-lft">
                                <button className='btn btn-back-link' onClick={() => this.props.history.goBack()}>
                                    <i className='icon-left-arrow' />
                                </button>

                                <div className="tour-back-title">
                                    {detail.name}
                                </div>
                                <div class="tour-status-wrap">
                                    {
                                        detail.status == 3 ?
                                            <div {...{ className: `tour-status comp` }}><Trans>Completed</Trans></div>
                                            :
                                            <>
                                                {
                                                    Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') > Utilities.getFormatedDateTime(Utilities.getUtcToLocal(detail.start_date), 'YYYY-MM-DD HH:mm ')
                                                    &&
                                                    <div {...{ className: `tour-status live` }}><div className="dot"></div> <Trans>Live</Trans></div>
                                                }
                                            </>
                                    }
                                </div>
                                <div className="tt-tour-date line">  {moment(detail.start_date).format("DD MMM")}
                                    {" - "}
                                    {moment(detail.end_date).format("DD MMM")}</div>
                            </div>
                        </div>
                        <div className="col-auto main-action-wrap">
                            {WSManager.loggedIn() && <a className='none-line' onClick={(e) => this.ContestDetailShow(detail, '1', e)}>
                                {CommonLabels.TOURNAMENT_RULES}
                            </a>}
                        </div>
                    </div>
                </div>
                <div className={`dfs-dtl-inn-sec dfs-tabinn-show ${isResponsiveModule(1)}`}>
                    <div {...{ className: `league-info txt-tour-nm ${isResponsiveModule(1)}` }}>
                        <div className='head-bg-strip'><span><Trans>DFS Tournament</Trans></span></div>
                    </div>
                    <div className={`mour-tour-wrap pickem pickem-mob ${isResponsiveModule(1)}`}>
                        <div className={`more-tour-info ${isResponsiveModule(1)}`}>
                            <div className="top-sec LB-top">
                                {detail && detail.joined_id > "0" && <span className='dfs-joined-tag'>{AL.JOINED}</span>}
                                <div className="img-sec lb-img-sec">

                                    {detail.no_of_fixture != "0" ?
                                        <div className='all-fix'>
                                            <LazyImage src={Images.OTHER_TEAM} alt="" className='lb-other-team' />
                                            <h6 className='no-of-fix'>{detail.no_of_fixture}</h6>
                                        </div>
                                        :
                                        <>
                                            {
                                                detail.is_top_team == "0" ?
                                                    <div className='all-fix back'>
                                                        <LazyImage src={Images.DFS_TMENT_IMG} alt="" className='g-games' />
                                                    </div>
                                                    :
                                                    <div className='all-fix front'>
                                                        <LazyImage src={Images.TOP_GAMES_THREE} alt="" className='g-games' />
                                                    </div>
                                            }
                                        </>
                                    }
                                </div>
                                <div className="txt-sec">
                                    <div className="winn-txt">
                                        {detail.league}
                                    </div>
                                    <p>
                                        {detail.no_of_fixture != "0" ?
                                            <>
                                                {AL.TOP_NEW_N_FIXTURES1} {detail.no_of_fixture} {AL.TOP_NEW_N_FIXTURES2}
                                            </>
                                            :
                                            <>
                                                {
                                                    detail.is_top_team == "0" ?
                                                        <>{AL.ALL_TEAM_ALL_FIXTURES}</> :
                                                        <>{AL.TOP_TEAM_ALL_FIXTURE}</>
                                                }
                                            </>
                                        }
                                    </p>
                                </div>
                            </div>
                            {WSManager.loggedIn() && <div className="btm-sec">
                                {detail.joined_id != "0" && <div className='info rank-sec' onClick={(e) => this.ContestDetailShow(detail, '2', e)}>
                                    <div className="graphic-sec">
                                        <i className="icon-standings"></i>
                                    </div>
                                    <div>
                                        <div className="val text-center">
                                            {detail.rank_value > 0 ? detail.rank_value : "--" || '-'}
                                        </div>
                                        <div className="lbl">{AL.RANK}</div>
                                    </div>
                                </div>}
                                {prize && prize.amount != 0 && <div className='info' onClick={(e) => this.ContestDetailShow(detail, '0', e)}>
                                    <div className="graphic-sec">
                                        <LazyImage src={Images.PRIZE_BADGE_IMG} alt="" />
                                    </div>
                                    <div className="lbl">{AL.PRIZES}</div>
                                </div>}
                                <div className='info' onClick={(e) => this.ContestDetailShow(detail, '1', e)}>
                                    <div className="graphic-sec">
                                        <LazyImage src={Images.RANK_BADGE_IMG} alt="" />
                                    </div>
                                    <div className="lbl">{AL.RULES}</div>
                                </div>
                                {((detail.joined_id == "0" && detail.status != "3")) && <div className='info col-info-join'>
                                    <>
                                        {Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') > Utilities.getFormatedDateTime(Utilities.getUtcToLocal(detail.start_date), 'YYYY-MM-DD HH:mm ')}
                                        {<button className="btn btn-primary" disabled={detail.joined_id > 0} onClick={(e) => this.joinTournament(e, detail)}>
                                            {
                                                <>
                                                    {parseFloat(detail.entry_fee) > 0 ? (
                                                        <>
                                                            {detail.currency_type == 2 ? (
                                                                <LazyImage
                                                                    className="img-coin"
                                                                    style={{
                                                                        height: 15,
                                                                        width: 15,
                                                                        margin: "3px 2px ",
                                                                    }}
                                                                    alt=""
                                                                    src={Images.IC_COIN}
                                                                />
                                                            ) : (
                                                                Utilities.getMasterData().currency_code
                                                            )}{" "}
                                                            {detail.entry_fee}
                                                        </>
                                                    ) : (
                                                        <>
                                                            {AL.FREE}
                                                        </>
                                                    )}
                                                </>
                                            }
                                        </button>}
                                    </>
                                </div>}
                            </div>}
                        </div>
                    </div>
                    <div {...{ className: `team-tour-main ${isResponsiveModule(1)} ${!WSManager.loggedIn() ? " team-tour-main-logged" : ""}` }}>
                        <div className="team-tour-left">
                            <div className="ttl-top">
                                {detail && detail.joined_id > "0" && <span className='dfs-joined-tag'>{AL.JOINED}</span>}
                                <div className="tour-img">
                                    {detail.no_of_fixture != "0" ?
                                        <div className='all-fix'>

                                            <LazyImage src={Images.OTHER_TEAM} alt="" className='lb-other-team' />
                                            <h6 className='no-of-fix'>{detail.no_of_fixture}</h6>
                                        </div>
                                        :
                                        <>
                                            {
                                                detail.is_top_team == "0" ?
                                                    <div className='all-fix back'>
                                                        <LazyImage src={Images.DFS_TMENT_IMG} alt="" className='g-games' />
                                                    </div>
                                                    :
                                                    <div className='all-fix front'>
                                                        <LazyImage src={Images.TOP_GAMES_THREE} alt="" className='g-games' />
                                                    </div>
                                            }
                                        </>
                                    }
                                </div>
                                <div className="tour-top-details">
                                    <h1>{detail.league}
                                        {WSManager.loggedIn() && <i
                                            className="icon-info info-ic-primary"
                                            onClick={(e) =>
                                                this.ContestDetailShow(detail, "1", e)
                                            }
                                        />}  <span className='dfs-fantasy-tag'><Trans>Daily Fantasy</Trans></span> </h1>
                                    <p>
                                        {detail.no_of_fixture != "0" ?
                                            <>
                                                {AL.TOP_NEW_N_FIXTURES1} {detail.no_of_fixture} {AL.TOP_NEW_N_FIXTURES2}
                                            </>
                                            :
                                            <>
                                                {
                                                    detail.is_top_team == "0" ?
                                                        <>{AL.ALL_TEAM_ALL_FIXTURES}</> :
                                                        <>{AL.TOP_TEAM_ALL_FIXTURE}</>
                                                }
                                            </>
                                        }
                                    </p>
                                    {WSManager.loggedIn() && <div className="prize-container" >
                                        {prize && prize.amount != 0 && this.getPrizeForRank(1, detail.prize_detail)}
                                        {prize && prize.amount != 0 && this.getPrizeForRank(2, detail.prize_detail)}
                                        {prize && prize.amount != 0 && this.getPrizeForRank(3, detail.prize_detail)}
                                       
                                        {prize && prize.amount == 0 && <div className='pract'> {AL.PRACTICE} {AL.TOURNAMENT}</div>}
                                        {prize && prize.amount != "0" && <a className="btn-back-custom link-btn" onClick={(e) => this.ContestDetailShow(detail, '0', e)}><Trans>View All Prizes</Trans></a>}
                                    </div>}
                                </div>
                            </div>
                        </div>
                        {
                            WSManager.loggedIn() && (detail.leaderboard) &&
                            <div {...{
                                className: `team-tour-right pickem-tour-rig-sm team-tourright-new 
                                        ${(isUpcoming && !_isNull(detail.leaderboard.own) || detail.joined_id == "0") ? 'isUpcoming' : ''}
                                        ${(_isNull(detail.leaderboard.own) && !_isEmpty(detail.leaderboard.users)) ? (isUpcoming ? 'hide' : 'not-joined') : ''}                                   
                                        ${(_isNull(detail.leaderboard.own) && _isEmpty(detail.leaderboard.users)) ? 'hide' : ''}
                                    `}}>
                                {
                                    (isUpcoming || (detail.joined_id == "0" && detail.status != "3")) &&
                                    <>
                                        {Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') > Utilities.getFormatedDateTime(Utilities.getUtcToLocal(detail.start_date), 'YYYY-MM-DD HH:mm ') && <i className='icon-standings dfs-ldr-icon' onClick={(e) => this.ContestDetailShow(detail, '2', e)} />}
                                        {
                                            detail.joined_id > 0 ?
                                                <div className="tour-your-rank">
                                                    <LazyImage className='img' alt="" src={detail.leaderboard.own && detail.leaderboard.own.image ? Utilities.getThumbURL(detail.leaderboard.own.image) : Images.DEFAULT_AVATAR} />
                                                    <div className="rank">
                                                            <i onClick={(e) => this.ContestDetailShow(detail, "2", e)} className="icon-standings ldr-icon" />
                                                        <span>{detail.leaderboard.own && detail.leaderboard.own.rank_value}</span></div>
                                                    <div className="tlt"><Trans>Your Rank</Trans></div>
                                                </div>
                                                :
                                                <button className="btn btn-primary btn-rounded"
                                                    disabled={detail.joined_id > 0}
                                                    onClick={(e) => this.joinTournament(e, detail)}>
                                                    {
                                                        <>
                                                            {parseFloat(detail.entry_fee) > 0 ? (
                                                                <>
                                                                    {detail.currency_type == 2 ? (
                                                                        <LazyImage
                                                                            className="img-coin"
                                                                            style={{
                                                                                height: 15,
                                                                                width: 15,
                                                                                margin: "3px 2px ",
                                                                            }}
                                                                            alt=""
                                                                            src={Images.IC_COIN}
                                                                        />
                                                                    ) : (
                                                                        Utilities.getMasterData().currency_code
                                                                    )}{" "}
                                                                    {detail.entry_fee}
                                                                </>
                                                            ) : (
                                                                <>
                                                                    {AL.FREE}
                                                                </>
                                                            )}
                                                        </>
                                                    }
                                                </button>
                                        }
                                    </>
                                }
                                {
                                    detail.joined_id != "0" && !isUpcoming &&
                                    detail.leaderboard.own &&
                                    <div className="tour-your-rank">
                                        <LazyImage className='img' alt="" src={detail.leaderboard.own.image ? Utilities.getThumbURL(detail.leaderboard.own.image) : Images.DEFAULT_AVATAR} />
                                        <div className="rank">
                                            {
                                                !isUpcoming &&
                                                <i onClick={(e) => this.ContestDetailShow(detail, "2", e)} className="icon-standings ldr-icon" />
                                            }
                                            <span>{detail.leaderboard.own.rank_value}</span></div>
                                        <div className="tlt"><Trans>Your Rank</Trans></div>
                                    </div>
                                }
                                {
                                    (detail.joined_id == "0" && Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') < Utilities.getFormatedDateTime(Utilities.getUtcToLocal(detail.start_date), 'YYYY-MM-DD HH:mm ')) &&
                                    <div className="rank">
                                        {
                                            <i onClick={(e) => this.ContestDetailShow(detail, "2", e)} className="icon-standings ldr-icon" />
                                        }
                                    </div>
                                }
                            </div>
                        }
                    </div>
                    {detail.image !== "" && (
                        <div style={{
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            paddingInline: '5%',
                            marginBottom: 10
                        }}>
                            <style>
                                {`
                                    @media (max-width: 768px) {
                                        .mobile-banner {
                                            width: 100%; 
                                            max-width: 100%;
                                            aspect-ratio: auto;
                                            height: auto;
                                            margin-inline: 0;
                                            border-radius:10px;
                                        }
                                    }
                                         @media (min-width: 769px) {
                                        .mobile-banner {
                                            width: 50%;
                                            height: 100px;
                                            max-width: 980px;
                                            aspect-ratio: 980 / 280;
                                            border-radius: 10px; 
                                        }
                                    }
                                `}
                            </style>
                            <LazyImage
                                src={`${AppConfig.s3.BUCKET}upload/dfstournament/${detail.image}`}
                                alt="Tournament image"
                                className="mobile-banner"
                            />
                        </div>
                    )}
                    {completedItem ?
                        <React.Fragment>
                            <div className="fixture-list comp-fix-list new-comp-fix-list">
                                {
                                    !isLoading && fixtureList && fixtureList.length > 0 &&
                                    <ul className={`tour-res-container dfs-container-row tour-res-container-com ${isResponsiveModule(1)} `}>
                                        {this.renderFixtureView(fixtureList, 'comp')}
                                    </ul>
                                }
                            </div>
                        </React.Fragment>

                        :
                        <>
                            {detail.joined_id > "0" && <div className="fixture-list">
                                {
                                    (!isLoading && (fixtureList && fixtureList.length > 0)) &&
                                    <>
                                        <ul className={`tour-res-container dfs-container-row  ${isResponsiveModule(1)}`}>
                                            {this.renderFixtureViewLive(fixtureList, 'live')}
                                        </ul>
                                    </>
                                }
                            </div>}
                            <div className={`dfs-tourna-main-wrp ${isResponsiveModule(1)}`}>
                                <div className="fixture-list">
                                    {
                                        (!isLoading && (fixtureList && fixtureList.length > 0)) &&
                                        <>
                                            <ul className={`tour-res-container dfs-container-row  ${isResponsiveModule(1)}`}>
                                                {this.renderFixtureView(fixtureList, 'upc')}
                                            </ul>
                                        </>
                                    }
                                </div>
                                {detail.joined_id == "0" && <div className="fixture-list">
                                    {
                                        (!isLoading && (fixtureList && fixtureList.length > 0)) &&
                                        <>
                                            <ul className={`tour-res-container dfs-container-row  ${isResponsiveModule(1)}`}>
                                                {this.renderFixtureView(fixtureList, 'live')}
                                            </ul>
                                        </>
                                    }
                                </div>
                                }
                                <div className="fixture-list comp-fix-list">
                                    {
                                        !isLoading && fixtureList && fixtureList.length > 0 &&
                                        <>
                                            <ul className={`tour-res-container  dfs-container-row dfs-container-comp ${isResponsiveModule(1)}`}>
                                                {this.renderFixtureView(fixtureList, 'comp')}
                                            </ul>
                                        </>
                                    }
                                </div>
                            </div>
                        </>
                    }
                </div>
                {
                    showContestDetail &&
                    <NDFSContestDetail
                        {...this.props}
                        show={showContestDetail}
                        hide={this.ContestDetailHide}
                        detailData={detail}
                        activeTab={activeTab}
                        openFixDetail={this.openFixDetail}
                        isResponsive={isResponsiveModule()}
                    />
                }
                {
                    showFixDetail &&
                    <NDFSFixtureDetailModal
                        {...this.props}
                        show={showFixDetail}
                        hide={this.hideFixDetail}
                        activeUserDetail={activeUserDetail}
                        showFieldView={this.showFieldView}
                        details={detail}
                    />
                }
                {showConfirmationPopUp && (
                    <ConfirmationPopup
                        IsConfirmationPopupShow={showConfirmationPopUp}
                        IsConfirmationPopupHide={this.ConfirmatioPopUpHide}
                        TeamListData={''}
                        TotalTeam={0}
                        FixturedContest={lobyyData}
                        ConfirmationClickEvent={this.ConfirmEvent}
                        lobbyDataToPopup={lobyyData}
                        fromContestListingScreen={true}
                        createdLineUp={''}
                        selectedLineUps={[]}
                        hideExtraSec={true}
                        isDFSTournament={true}
                        isResponsive={isResponsiveModule()}
                    />
                )}
                {showThankYouModal && (
                    <Thankyou
                        ThankyouModalShow={this.ThankYouModalShow}
                        ThankYouModalHide={this.ThankYouModalHide}
                        goToLobbyClickEvent={this.joinMore}
                        seeMyContestEvent={this.seeMyContest}
                        isDFSTournament={true}
                        isResponsive={isResponsiveModule()}
                        gotoDetails={() => this.goToDetail()}
                        fixtureContestItem={fixtureContestItem}
                    />
                )}
                {
                    showFieldView &&
                    <FieldView
                        SelectedLineup={AllLineUPData ? AllLineUPData.lineup : ''}
                        MasterData={AllLineUPData || ''}
                        isFrom={'rank-view'}
                        showTeamCount={true}
                        LobyyData={activeFix}
                        isLeaderboard='leaderboard'
                        team_name={AllLineUPData ? (AllLineUPData.team_name || '') : ''}
                        showFieldV={showFieldView}
                        userName={activeUserDetail.user_name}
                        hideFieldV={this.hideFieldView.bind(this)}
                        current_sport={AppSelectedSport}
                        team_count={AllLineUPData ? AllLineUPData.team_count : []}
                        teamDetails={AllLineUPData || ''}
                        isTourLB={true}
                        sideViewHide={this.sideViewHide}
                        benchPlayer={AllLineUPData ? AllLineUPData.bench : ''}
                        isFromLb={true}
                        updateTeamDetails={new Date().valueOf()}
                        isResponsive={isResponsiveModule()}
                    />
                }
                {
                    showTourNew &&
                    <WhatsTourModalDFS showTourNew={showTourNew} closeTourNew={this.closeTourNew} rules={detail.rules} isResponsive={isResponsiveModule()} />
                }
            </div>
        );
    }
}
export default NDFSTourDetail;