import React, { useEffect, useState } from 'react';
import { AL, AppLabels } from "helper/AppLabels";
import { MomentDateComponent } from 'Component/CustomComponent';
import Images from 'components/images';
import { formatEntryFee, isResponsiveModule, Utilities, checkBanState } from 'Utilities/Utilities';
import { getDFSJoinTour, getDFSTTournamentDetail } from 'WSHelper/WSCallings';
import { ConfirmationPopup, Thankyou } from 'Modals';
import WSManager from 'WSHelper/WSManager';
import { useHistory } from 'react-router-dom';
import * as WSC from "WSHelper/WSConstants";
import * as Constants from "helper/Constants";
import AppConfig from 'InitialSetup/AppConfig';
import NDFSContestDetail from '../NDFSContestDetail';
import NDFSFixtureDetailModal from '../NDFSFixtureDetailModal';
import { FieldView } from 'DFS';
import ls from 'local-storage';
import CustomHeader from 'components/CustomHeader';
import CountdownTimer from 'views/CountDownTimer';
import LazyImage from 'LazyImage';
import { getTeamDetails } from 'DFS/Actions';
const DFSTourCard = ({ item, officialBannerList, merchandiseList, getTourList, indexNumber, goToDetail, timerCompletionCall, aadharData, ...props }) => {
    const [lobyyData, setLobyyData] = useState(null);
    const [showConfirmationPopUp, setShowConfirmationPopUp] = useState(false);
    const [showThankYouModal, setShowThankYouModal] = useState(false);
    const [fixtureContestItem, setFixtureContestItem] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [detail, setDetail] = useState([]);
    const [showContestDetail, setShowContestDetail] = useState(false);
    const [activeTab, setActiveTab] = useState(null);
    const [showFixDetail, setShowFixDetail] = useState(false);
    const [activeUserDetail, setActiveUserDetail] = useState(null);
    const [showFieldView, setShowFieldView] = useState(false);
    const [activeFix, setActiveFix] = useState(null);
    const [allLineUpData, setAllLineUpData] = useState(null);
    const history = useHistory();
    const joinTournament = (event, item) => {
        event.stopPropagation();
        if (WSManager.loggedIn()) {
            if (checkBanState(item, CustomHeader)) {
                const masterData = Utilities.getMasterData();
                if (masterData.a_aadhar == "1" && item.entry_fee > 0) {
                    if (aadharData && aadharData.aadhar_status == "1") {
                        setLobyyData(item);
                        setShowConfirmationPopUp(true);
                    } else {
                        aadharConfirmation();
                    }
                } else {
                    setLobyyData(item);
                    setShowConfirmationPopUp(true);
                }
            }
        } else {
            setTimeout(() => {
                history.push({ pathname: '/signup' });
                Utilities.showToast(AL.Please_Login_Signup_First, 3000);
            }, 10);
        }
    };
    const aadharConfirmation = () => {
        if (aadharData && aadharData.aadhar_status == "0" && aadharData.aadhar_id) {
            Utilities.showToast(AL.VERIFICATION_PENDING_MSG, 3000);
            history.push({ pathname: '/aadhar-verification' });
        } else {
            Utilities.showToast(AL.AADHAAR_NOT_UPDATED, 3000);
            history.push({ pathname: '/aadhar-verification' });
        }
    };
    const ConfirmEvent = (dataFromConfirmPopUp) => {
        JoinGameApiCall(dataFromConfirmPopUp);
    };
    const JoinGameApiCall = (dataFromConfirmPopUp) => {
        const currentEntryFee = dataFromConfirmPopUp.entryFeeOfContest;
        if (
            (dataFromConfirmPopUp.FixturedContestItem.currency_type == 2 && parseInt(currentEntryFee) <= parseInt(dataFromConfirmPopUp.balanceAccToMaxPercent)) ||
            (dataFromConfirmPopUp.FixturedContestItem.currency_type != 2 && parseFloat(currentEntryFee) <= parseFloat(dataFromConfirmPopUp.balanceAccToMaxPercent))
        ) {
            CallJoinGameApi(dataFromConfirmPopUp);
        } else {
            handleInsufficientBalance(dataFromConfirmPopUp);
        }
    };
    const handleInsufficientBalance = (dataFromConfirmPopUp) => {
        if (dataFromConfirmPopUp.FixturedContestItem.currency_type == 2) {
            if (Utilities.getMasterData().allow_buy_coin == 1) {
                WSManager.setFromConfirmPopupAddFunds(true);
                WSManager.setContestFromAddFundsAndJoin(dataFromConfirmPopUp);
                WSManager.setPaymentCalledFrom("ContestListing");
                if (Utilities.getMasterData().allow_tp == 1) {
                    // history.push({ pathname: '/my-wallet' });
                    Utilities.showToast(AppLabels.INSUFFICIENT_FUNDS, 3000);
                    ConfirmatioPopUpHide()
                } else {
                    history.push({
                        pathname: '/buy-coins',
                        contestDataForFunds: dataFromConfirmPopUp,
                        fromConfirmPopupAddFunds: true,
                        state: { isFrom: 'contestList' }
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
                ConfirmatioPopUpHide()
            } else {
                history.push({
                    pathname: '/add-funds',
                    contestDataForFunds: dataFromConfirmPopUp,
                    fromConfirmPopupAddFunds: true,
                    state: { amountToAdd: dataFromConfirmPopUp.AmountToAdd, isDFSTournamentJoin: true }
                });
            }
        }
    };
    const CallJoinGameApi = (dataFromConfirmPopUp) => {
        const ApiAction = getDFSJoinTour;
        const param = {
            tournament_id: dataFromConfirmPopUp.FixturedContestItem.tournament_id,
            device_type: window.ReactNativeWebView ? WSC.deviceTypeAndroid : WSC.deviceType,
        };
        ConfirmatioPopUpHide();
        ApiAction(param).then((responseJson) => {
            if (responseJson.response_code == WSC.successCode) {
                ConfirmatioPopUpHide();
                setTimeout(() => {
                    WSManager.googleTrackDaily(WSC.GA_PROFILE_ID, 'dfs_contestjoin');
                    ThankYouModalShow(dataFromConfirmPopUp.FixturedContestItem);
                }, 300);
                WSManager.clearLineup();
            } else {
                if (Utilities.getMasterData().allow_self_exclusion == 1 && responseJson.data && responseJson.data.self_exclusion_limit == 1) {
                    ConfirmatioPopUpHide();
                } else {
                    Utilities.showToast(responseJson.global_error || responseJson.message, 2000);
                }
            }
        });
    };
    const ConfirmatioPopUpHide = () => {
        setShowConfirmationPopUp(false);
    };
    const ThankYouModalShow = (data) => {
        setShowThankYouModal(true);
        setFixtureContestItem(data);
    };
    const ThankYouModalHide = () => {
        setShowThankYouModal(false);
    };
    const joinMore = () => {
        ThankYouModalHide()
        getTourList()
    }
    const seeMyContest = (item) => {
        history.push({
            pathname: '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/dfs-tournament-detail/' + item.tournament_id,
            state: {
                tourId: item.tournament_id,
                completedItem: item.status == 3 ? true : false,
                isFrom: 'ndfs-tour'
            }
        })
    }
    const prizeDistribution = JSON.parse(item.prize_detail);
    const expandedPrizeData = preparePrizeDataForBackend(prizeDistribution);
    function preparePrizeDataForBackend(prizeDistribution){
        const expandedPrizes = [];
        prizeDistribution.forEach((prize) => {
            const minRank = parseInt(prize.min);
            const maxRank = parseInt(prize.max);
            for (let rank = minRank; rank <= maxRank; rank++) {
                expandedPrizes.push({
                    rank,
                    prize_type: prize.prize_type,
                    amount: prize.amount,
                    merchanidse_id: prize.merchanidse_id || null,
                });
            }
        });
        return expandedPrizes;
    };
    const PrizeDisplay = (prizeDistribution) => {
        if (prizeDistribution.prize_type == "3") {
            const matchingMerchandise = merchandiseList.find(
                (merchandise) =>
                    merchandise.merchandise_id == prizeDistribution.merchanidse_id
            );
            return matchingMerchandise && (
                <span className='dfs-winimg'>
                    <LazyImage src={matchingMerchandise.image_name && AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.MERCHANDISE + matchingMerchandise.image_name}
                        alt={matchingMerchandise.name} />
                </span>
            )
        }
        else if (prizeDistribution.prize_type == "2") {
            return (<div className='dfscard-coin-amt'>
                <LazyImage src={Images.IC_COIN}
                    alt='' />
                 <div className='prizeDistribution-amount'>{Utilities.kFormatter(Number(parseFloat(prizeDistribution.amount || 0).toFixed(2)))}</div>
            </div>
            )
        }
        else if (prizeDistribution.prize_type == "1") {
            return (<div className='dfscard-coin-amt'>
            {Utilities.getMasterData().currency_code == "USDT" ? 
            <LazyImage src={Images.USDT_ICON} alt=""/>
            :
                <div className='dfscard-real-amt'>
                    {Utilities.getMasterData().currency_code}
                </div>
            }
                 <div className='prizeDistribution-amount'>{Utilities.kFormatter(Number(parseFloat(prizeDistribution.amount || 0).toFixed(2)))}</div>
            </div>
            )
        }
        else if (prizeDistribution.prize_type == "0") {
            return (<div className='dfscard-coin-amt'>
            <LazyImage src={Images.BONUS_ICON} alt=""/>
             <div className='prizeDistribution-amount'>{Utilities.kFormatter(Number(parseFloat(prizeDistribution.amount || 0).toFixed(2)))}</div>
            </div>
            )
        }
        else if (prizeDistribution.amount) {    
            return (<LazyImage src={Images.SDVC_IMG}
                alt='' />
            )
        }
    }
    const callTournamentDetailApi = async (e, tournamenId, activeTab) => {
        e.stopPropagation();
        e.preventDefault();
        if (!Constants.AppSelectedSport) return;
        if (WSManager.loggedIn()) {
            setIsLoading(true);
            const param = {
                sports_id: Constants.AppSelectedSport,
                tournament_id: tournamenId,
                is_dsk: window.innerWidth >= 550 ? 1 : 0,
            };
            try {
                const apiResponse = await getDFSTTournamentDetail(param);
                if (apiResponse) {
                    setDetail(apiResponse.data || []);
                    setActiveTab(activeTab);
                }
                if (activeTab == "5") {
                    history.push({
                        pathname: '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/dfs-Leaderboard/' + item.tournament_id,
                        state: {
                            tourId: item.tournament_id,
                            detailData: apiResponse.data
                        }
                    })
                }
            } catch (error) {
                console.error("Error fetching tournament details:", error);
            } finally {
                setIsLoading(false);
            }
        } else {
            history.push({ pathname: "/signup" });
        }
    };
    const ContestDetailShow = () => {
        setShowContestDetail(true);
    };
    const ContestDetailHide = () => {
        setShowContestDetail(false);
    };
    useEffect(() => {
        if (detail.length != 0) {
            ContestDetailShow();
        }
    }, [detail]);
    const openFixDetail = (item) => {
        setShowFixDetail(true);
        setActiveUserDetail(item);
    };
    const hideFixDetail = () => {
        setShowFixDetail(false);
        setActiveUserDetail('');
    };
    const showFieldViewHandler = (item, lm, val) => {
        setShowFieldView(false);
        let teamname = item.collection_name
            ? item.collection_name.split(" vs ")
            : item.name.split(" vs ");
        item["home"] = teamname[0];
        item["away"] = teamname[1];
        let param = {
            lineup_master_contest_id: val == "1" ? lm.lmc_id : item.lmc_id,
            sports_id: Constants.AppSelectedSport,
            lineup_master_id: val == "1" ? lm.lm_id : item.lm_id,
        };
        getTeamDetails(param, lobyyData.collection_master_id).then((responseJson) => { // Need to verify "collection_master_id"
            if (responseJson.response_code == WSC.successCode) {
                let data = responseJson.data;
                data["all_position"] = responseJson.data.pos_list;
                setAllLineUpData(data);
                setShowFieldView(true);
                setActiveFix(item);
            }
        });
    };
    const hideFieldViewHandler = () => {
        setShowFieldView(false);
        setActiveFix(null);
    };
    const sideViewHideHandler = () => {
        setShowFieldView(true);
    }
    const goToLeaderboard = (e) => {
        e.stopPropagation();
        e.preventDefault();
        callTournamentDetailApi(e, item.tournament_id, "5")
    }
    const handleIconClick = (e) => goToLeaderboard(e, item);
    let userUniqueId = WSManager.loggedIn() ? ls.get('profile').user_unique_id : ""
    return (
        <>
            <div className={`dfs-card-view dfscard-${(indexNumber % 4) + 1} ${item.joined_id > "0" && (Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') > Utilities.getFormatedDateTime(Utilities.getUtcToLocal(item.start_date), 'YYYY-MM-DD HH:mm ')) ? "dfscard-bg-none" : ""}`} onClick={() => goToDetail(item)}>
                {(item.joined_id == "0" || (item.joined_id > "0" && (Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') < Utilities.getFormatedDateTime(Utilities.getUtcToLocal(item.start_date), 'YYYY-MM-DD HH:mm ')))) &&
                    <div className='dfscard-upper'>
                        {item.joined_id > "0" && <span className='dfs-joined-tag'>{AL.JOINED}</span>}
                        <div className='dfs-tr-name'>
                            <span className='dfstr-type'>{item.league}</span>
                            <div className='dfs-name'>{item.name}</div>
                        </div>
                        <div className='dfs-tr-date'>
                            <div className='dfs-tr-date-in'>
                                {item.status == 0 && <i className='icon-clock-five' />}
                                <MomentDateComponent data={{ date: item.start_date, format: "D MMM" }} /> -
                                <MomentDateComponent data={{ date: item.end_date, format: " D MMM" }} />
                            </div>
                            {
                                item.status == 3 ?
                                    <div className="dfs-tr-compt">{AL.COMPLETED}</div>
                                    :
                                    <>
                                        {
                                            Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') > Utilities.getFormatedDateTime(Utilities.getUtcToLocal(item.start_date), 'YYYY-MM-DD HH:mm ')
                                                ?
                                                <div className={`dfs-tr-live ${WSManager.loggedIn() && ' live-pt-rt'}`}> <span></span>{AL.LIVE}</div>
                                                :
                                                <>
                                                    {
                                                        Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') < Utilities.getFormatedDateTime(Utilities.getUtcToLocal(item.start_date), 'YYYY-MM-DD HH:mm ') &&
                                                        <>
                                                            {
                                                                item.game_starts_in && Utilities.showCountDown({ game_starts_in: item.game_starts_in })
                                                                    ?
                                                                    <div className={`dfs-tr-upcoming`}>
                                                                        {
                                                                            item.game_starts_in &&
                                                                            <CountdownTimer
                                                                                timerCallback={timerCompletionCall}
                                                                                deadlineTimeStamp={item.game_starts_in} />
                                                                        }
                                                                    </div>
                                                                    :
                                                                    ''
                                                            }
                                                        </>
                                                    }
                                                </>
                                        }
                                    </>
                            }
                        </div>
                    </div>}
                {item.joined_id > "0" && Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') > Utilities.getFormatedDateTime(Utilities.getUtcToLocal(item.start_date), 'YYYY-MM-DD HH:mm ') && <div className='dfscard-upper'>
                    <span className='dfs-joined-tag'>{AL.JOINED}</span>
                    <div className='dfs-tr-name'>
                        <div className='dfs-name'>{item.name}</div>
                    </div>
                    <div className='dfs-tr-date'>
                        {
                            item.status == 3 ?
                                <div className="tag-sec tag-sec-new comp">{AL.COMPLETED}</div>
                                :
                                <>
                                    {
                                        Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') > Utilities.getFormatedDateTime(Utilities.getUtcToLocal(item.start_date), 'YYYY-MM-DD HH:mm ')
                                            ?
                                            <div className={`dfs-tr-live ${WSManager.loggedIn() && ' live-pt-rt'}`}> <span></span>{AL.LIVE}</div>
                                            :
                                            <div className='tag-sec tag-sec-new timmer-rgt live-pt-rt'>
                                                {
                                                    Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') < Utilities.getFormatedDateTime(Utilities.getUtcToLocal(item.start_date), 'YYYY-MM-DD HH:mm ') &&
                                                    <>
                                                        {
                                                            item.game_starts_in && Utilities.showCountDown({ game_starts_in: item.game_starts_in })
                                                                ?
                                                                <div className={`dfs-tr-upcoming`}>
                                                                    {
                                                                        item.game_starts_in &&
                                                                        <CountdownTimer
                                                                            timerCallback={props.timerCompletionCall}
                                                                            deadlineTimeStamp={item.game_starts_in} />
                                                                    }
                                                                </div>
                                                                :
                                                                ''
                                                        }
                                                    </>
                                                }
                                            </div>
                                    }
                                </>
                        }
                        <div className='dfs-tr-date-in'>
                            <MomentDateComponent data={{ date: item.start_date, format: "D MMM" }} /> -
                            <MomentDateComponent data={{ date: item.end_date, format: " D MMM" }} />
                            <span className='dfs-league-name'>
                                {item.league}
                            </span>
                        </div>
                    </div>
                    <div className='dfs-txtlf'>
                        <span className='txt-link' onClick={(e) => callTournamentDetailApi(e, item.tournament_id, "0")}>{AL.VIEW + " " + AL.PRIZES}</span>
                        <span className='txt-link cr-sym'></span>
                        <span className='txt-link' onClick={(e) => callTournamentDetailApi(e, item.tournament_id, "1")}>{AL.SCORING_RULES}</span>
                    </div>
                </div>}
                {(!WSManager.loggedIn() || (Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') < Utilities.getFormatedDateTime(Utilities.getUtcToLocal(item.start_date), 'YYYY-MM-DD HH:mm '))) && (prizeDistribution.length == 1 && (prizeDistribution[0].amount == '' || prizeDistribution[0].amount == "0")) && item.image == "" && 
                    <div className='dfscard-mid-sdw-out'>
                        <div className='dfscard-mid-shadow'>
                            <div className='dfscard-win-prize'>{AppLabels.DFS_GUESS_THE_MATCH}</div>
                        </div>
                    </div>
                }
                {WSManager.loggedIn() && Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') > Utilities.getFormatedDateTime(Utilities.getUtcToLocal(item.start_date), 'YYYY-MM-DD HH:mm ')
                    && item.leaderboard && ((item.leaderboard.own && item.leaderboard.own.length == 0) && (item.leaderboard.users && item.leaderboard.users.length == 0))  &&
                    item.image == "" &&
                    <div className='dfscard-mid-sdw-out'>
                        <div className='dfscard-mid-shadow'>
                            <div className='dfscard-win-prize'>{AppLabels.DFS_GUESS_THE_MATCH}</div>
                        </div>
                    </div>
                }
                {(
                     ((item.joined_id == 0  && (Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') < Utilities.getFormatedDateTime(Utilities.getUtcToLocal(item.start_date), 'YYYY-MM-DD HH:mm '))) || (item.joined_id > 0 && (Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') < Utilities.getFormatedDateTime(Utilities.getUtcToLocal(item.start_date), 'YYYY-MM-DD HH:mm ')))) && (prizeDistribution.length == 1)) && item.image &&
                    <div className='dfscard-sp'>
                        <div className='dfscard-win-prize'>{AppLabels.DFS_GUESS_THE_MATCH}</div>
                        <LazyImage className='img-fluid' src={item.image && AppConfig.s3.BUCKET + "upload/dfstournament/" + item.image}
                            alt="" />
                    </div>}
                {(!WSManager.loggedIn() || (Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') < Utilities.getFormatedDateTime(Utilities.getUtcToLocal(item.start_date), 'YYYY-MM-DD HH:mm '))) && <>
                    {prizeDistribution.length == 1 && (prizeDistribution[0].amount == '' || prizeDistribution[0].amount == "0") ? null :
                        prizeDistribution && prizeDistribution.length >= 1 && <div className='dfscard-mid-win'>
                            <div className='dfscard-win-prize'>{AppLabels.DFS_GUESS_THE_MATCH}</div>
                            <div className='dfscard-rnk-list'>
                                {prizeDistribution.length == 2 && !prizeDistribution[0].amount ? null : (
                                    expandedPrizeData.slice(0, 3).map((prize, idx) => {
                                        const getRankSuffix = (index) => {
                                            if (index == 0) return 'st';
                                            if (index == 1) return 'nd';
                                            if (index == 2) return 'rd';
                                            return 'th';
                                        };
                                        return (
                                            <div className='rnk-status' key={idx}>
                                                <span className='rnkview'>{`${idx + 1}${getRankSuffix(idx)}`}</span>
                                                {PrizeDisplay(prize)}
                                            </div>
                                        );
                                    })
                                )}
                                {expandedPrizeData.length > 1 &&
                                    <div className='rnk-status dfs-viewall' onClick={(e) => callTournamentDetailApi(e, item.tournament_id, "0")}>{AL.VIEW} {AL.All} </div>}
                            </div>
                        </div>}
                </>
                }
                {WSManager.loggedIn() && Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') > Utilities.getFormatedDateTime(Utilities.getUtcToLocal(item.start_date), 'YYYY-MM-DD HH:mm ')
                    && item.leaderboard && ((item.leaderboard.own && item.leaderboard.own.length != 0) || (item.leaderboard.users && item.leaderboard.users.length > 0)) &&
                    <div className='dfscard-mid'>
                        <div className='dfscard-ldr-with-your'>
                            {item.joined_id > "0" && <div className='dfscard-ldr-rnk-lf'>
                                <span className='yr-rnk-txt'>{AL.YOUR_RANK}</span>
                                <span className='yr-rnk-img'><LazyImage src={item.leaderboard.own.image ? Utilities.getThumbURL(item.leaderboard.own.image) : Images.DEFAULT_AVATAR} alt='' /></span>
                                <div className='yr-rnk-view'> {item.leaderboard.own.rank_value} <i className='icon-down-arrow' /> </div>
                            </div>}
                            {/* <div className='dfscard-ldr-rnk-rt' onClick={handleIconClick}> */}
                            <div className='dfscard-ldr-rnk-rt' onClick={(e) => callTournamentDetailApi(e, item.tournament_id, "2")}>
                                <div className='dfs-hd-row'>
                                    <div className={`dfs-txt-lf ${item.joined_id > "0" ? 'for-mobile-hide' : ''}`}>{AL.LEADERBOARD}</div>
                                    {item.joined_id > "0" &&
                                        <div className='dfs-txt-lf for-mobile-rank-txt'>{AL.YOUR_RANK}</div>
                                    }
                                    <div className='dfs-rk-rt'>
                                        {item.joined_id > "0" && <span className='for-mobile-rank'>
                                            {item.leaderboard.own.rank_value}
                                        </span>}
                                        {/* <i className='icon-stand-ldr ldr-icon' onClick={handleIconClick} /> */}
                                        <i className='icon-stand-ldr ldr-icon' />
                                    </div>
                                </div>
                                {item.leaderboard && item.leaderboard.users && item.leaderboard.users.length > 0 && <div className='dfscard-rank-view'>
                                    {item.leaderboard.users.map((obj, idx) => {
                                        const getRankTxt = (value) => {
                                            if (value == 1) return 'st';
                                            if (value == 2) return 'nd';
                                            if (value == 3) return 'rd';
                                            return 'th';
                                        };
                                        return (
                                            <div className='rnk-card' key={idx}>
                                                <div className='rnk-img'><LazyImage src={obj.image ? Utilities.getThumbURL(obj.image) : Images.DEFAULT_AVATAR} alt='' /></div>
                                                <div className='rnk-view'>
                                                    {
                                                        obj.user_unique_id == userUniqueId ? AL.YOU : obj.user_name 
                                                    }
                                                    <span className='rnk-st'>{`${obj.rank_value}${obj.rank_value > 0 ? getRankTxt(obj.rank_value) : ''}`} </span> 
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>}
                            </div>
                        </div>
                        {item.joined_id > 0 && item.image != "" ? <div className='sp-banner-only'>
                            <LazyImage className='img-fluid' src={item.image && AppConfig.s3.BUCKET + "upload/dfstournament/" + item.image}
                            alt="sp-banner-only" />
                        </div> :
                        <>
                        {item.joined_id > 0 && <div className='no-bnr-view-all'>
                            <div className='dfs-view-gm'>{AL.VIEW + " " + AL.GAMES}</div>
                        </div>}
                        </>
                        }
                    </div>}
                {item.joined_id == "0" && item.entry_fee &&
                    <div className='dfscard-mid-bl-btn' onClick={(e) => joinTournament(e, item)}>
                        <>
                            {AL.JOIN + " "}
                            {
                                parseFloat(item.entry_fee) > 0 ?
                                    <>
                                        {item.currency_type == 2 ?
                                            <LazyImage className="img-coin" style={{ height: 15, width: 15, margin: "3px 2px " }} alt='' src={Images.IC_COIN} />
                                            :
                                            Utilities.getMasterData().currency_code} {" "}
                                        {formatEntryFee(item.entry_fee)}
                                    </>
                                    : AL.FREE
                            }
                        </>
                    </div>}
                {item.joined_id > "0" && Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') < Utilities.getFormatedDateTime(Utilities.getUtcToLocal(item.start_date), 'YYYY-MM-DD HH:mm ') &&
                    <div className='dfscard-mid-bl-btn dfsbtn-outline' >
                        <>
                            {AL.VIEW + " " + AL.GAMES}
                        </>
                    </div>}
                <div className={`dfscard-sponsor ${item.sponser_image.length == "0" ? 'no-gap' : '' }`}>
                    {
                        item.joined_id > "0" && Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') > Utilities.getFormatedDateTime(Utilities.getUtcToLocal(item.start_date), 'YYYY-MM-DD HH:mm ') ?
                        <>
                        {item.joined_id > 0 && item.image != "" &&
                            <div className='dfs-view-gm'>{AL.VIEW + " " + AL.GAMES}</div>
                        }
                        </>    
                            :
                            <>
                                <div className='dfs-txtlf'>
                                    <span className='txt-link' onClick={(e) => callTournamentDetailApi(e, item.tournament_id, "1")}>{AL.SCORING_RULES}</span>
                                </div>
                            </>
                    }
                    {item.sponser_image != "" && <div className='dfscard-sponsor-img-div'>
                        <LazyImage className='dfscard-sponsor-img'
                            src={Utilities.getUploadURL("sponserimage/" + item.sponser_image)}
                            alt={`Banner logo`}
                        />
                    </div>}
                </div>
            </div>
            {showConfirmationPopUp && (
                <ConfirmationPopup
                    IsConfirmationPopupShow={showConfirmationPopUp}
                    IsConfirmationPopupHide={ConfirmatioPopUpHide}
                    TeamListData={''}
                    TotalTeam={0}
                    FixturedContest={lobyyData}
                    ConfirmationClickEvent={ConfirmEvent}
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
                    ThankyouModalShow={ThankYouModalShow}
                    ThankYouModalHide={ThankYouModalHide}
                    goToLobbyClickEvent={joinMore}
                    seeMyContestEvent={seeMyContest}
                    isDFSTournament={true}
                    isResponsive={isResponsiveModule()}
                    gotoDetails={() => props.goToDetail()}
                    fixtureContestItem={fixtureContestItem}
                />
            )}
            {
                showContestDetail &&
                <NDFSContestDetail
                    {...props}
                    show={showContestDetail}
                    hide={ContestDetailHide}
                    detailData={detail}
                    activeTab={activeTab}
                    openFixDetail={openFixDetail}
                    isResponsive={isResponsiveModule()}
                />
            }
            {
                showFixDetail &&
                <NDFSFixtureDetailModal
                    {...props}
                    show={showFixDetail}
                    hide={hideFixDetail}
                    activeUserDetail={activeUserDetail}
                    showFieldView={showFieldViewHandler}
                    details={detail}
                    isResponsive={isResponsiveModule()}
                />
            }

            {showFieldView && (
                <FieldView
                    SelectedLineup={allLineUpData ? allLineUpData.lineup : ""}
                    MasterData={allLineUpData || ""}
                    isFrom={"rank-view"}
                    showTeamCount={true}
                    LobyyData={activeFix}
                    team_name={allLineUpData ? allLineUpData.team_name || "" : ""}
                    showFieldV={showFieldView}
                    userName={activeUserDetail.user_name}
                    hideFieldV={hideFieldViewHandler}
                    current_sport={Constants.AppSelectedSport}
                    team_count={allLineUpData ? allLineUpData.team_count : []}
                    allPosition={allLineUpData ? allLineUpData.all_position : []}
                    teamDetails={allLineUpData || ""}
                    isTourLB={true}
                    benchPlayer={allLineUpData ? allLineUpData.bench : ""}
                    sideViewHide={sideViewHideHandler}
                />
            )}
        </>
    )
};

export default DFSTourCard;