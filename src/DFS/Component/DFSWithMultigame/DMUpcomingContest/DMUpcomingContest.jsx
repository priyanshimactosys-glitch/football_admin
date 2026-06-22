import React, { lazy } from 'react';
import { ProgressBar, OverlayTrigger, Tooltip, Alert, Dropdown, MenuItem } from 'react-bootstrap';
import Slider from 'react-slick';
import { Utilities, _Map, _isEmpty, formatEntryFee, isDateTimePast, isResponsiveModule, parseURLDate,convertToTimestamp, updatePrizeDistribution } from 'Utilities/Utilities';
import { getMultigameMyContest, getMiniLeagueMyContest, getUserAadharDetail } from 'WSHelper/WSCallings';
import CountdownTimer from 'views/CountDownTimer';
import * as Constants from "helper/Constants";
import { AL, AppLabels } from "helper/AppLabels";
import { CommonLabels } from "helper/AppLabels";
import * as WSC from "WSHelper/WSConstants";
import Skeleton, { SkeletonTheme } from 'react-loading-skeleton';
import { MomentDateComponent, MomentDateComponentNew } from 'Component/CustomComponent';
import Images from 'components/images';
import { DARK_THEME_ENABLE } from "helper/Constants";
import ls from 'local-storage';
import firebase from "firebase";
import WSManager from 'WSHelper/WSManager';
import { SportsIDs } from 'JsonFiles';
import LazyImage from 'LazyImage';
import SwitchTeamModal from 'DFS/SwitchTeam/SwitchTeamModal';
import MultiFixtureCard from '../FixtureDetail/MultiFixtureCard';
import _ from 'lodash';
import { getMyContestAPI, getUserLineUp } from 'DFS/Actions';
import { Trans } from 'react-i18next';
import FieldViewRight from 'DFS/FieldViewRight';
const DFSTourSlider = lazy(() => import('../../DFSTournament/DFSTourSlider'));
var globalThis = null;
export default class DMUpcomingContest extends React.Component {
    constructor(props) {
        super(props)
        this.state = {
            isRefCalled: false,
            upcomingContestList: [],
            loadingIndex: -1,
            expandedItem: '',
            collectionMasterId: '',
            isRFEnable: Utilities.getMasterData().a_reverse == '1',
            isBenchEnable: Utilities.getMasterData().bench_player == '1',
            apicalled: false,
            bn_state: localStorage.getItem('banned_on'),
            geoPlayFree: localStorage.getItem('geoPlayFree'),
            playerlist: [],
            teamList: [],
            showSwitchTeamModal: false,
            activeKey: null,
            showTooltip: true,
            visibleItems: {},
        };
    };
    componentWillMount = (e) => {
        try {
            this.lastReadStatusRef = firebase
                .database()
                .ref()
                .child("user_last_msg_read")
                .child(WSManager.getProfile().user_id);
            this.messageRef = firebase
                .database()
                .ref()
                .child("group_message");
        } catch (e) {
        }
    }
    handleCloseTooltip = () => {
        this.setState({ showTooltip: false });
        setTimeout(() => {
            this.setState({ showTooltip: true });
        }, 500);
    };
    componentDidMount() {
        document.addEventListener("scroll", this.handleCloseTooltip, { passive: true });
        globalThis = this;
    }
    componentWillUnmount() {
        document.removeEventListener("scroll", this.handleCloseTooltip);
    }
    checkUnseen = (fixturesList) => {
        for (let k = 0; k < fixturesList.length; k++) {
            let childContestList = fixturesList[k].contest;
            if (childContestList) {
                childContestList.map((itemContest, indexContest) => {
                    childContestList[indexContest].has_unseen = 0;
                    if ((itemContest.is_private == 1 || itemContest.is_private_contest == 1) && this.lastReadStatusRef && this.lastReadStatusRef.child && this.messageRef.child) {
                        this.lastReadStatusRef.child(itemContest.contest_unique_id).limitToLast(1).on("value", message => {
                            var lastReadStatus = null;
                            if (message.val() != null) {
                                let msgList = Object.values(message.val());
                                lastReadStatus = msgList[0].last_read;
                            }
                            this.messageRef.child(itemContest.contest_unique_id).limitToLast(1).on("value", message => {
                                var lastMsgTime = null;
                                if (message.val() != null) {
                                    let msgList1 = Object.values(message.val());
                                    lastMsgTime = msgList1[0].messageDate;
                                    if (lastReadStatus == null) {
                                        childContestList[indexContest].has_unseen = 1;
                                    }
                                    else if (lastReadStatus == lastMsgTime) {
                                        childContestList[indexContest].has_unseen = 0;
                                    }
                                    else {
                                        childContestList[indexContest].has_unseen = 1;
                                    }
                                }
                                else {
                                    childContestList[indexContest].has_unseen = 0;
                                }
                                this.setState({ isRefCalled: true })
                            });
                        });
                    }
                });
            }
            fixturesList[k].contest = childContestList;
        }
        if (this.state.isRefCalled) {
            this.setState({ upcomingContestList: fixturesList })
        }
    }
    getMyContestList(item, idx, isFromProps) {
        const isVisible = this.state.visibleItems[item.collection_master_id];
        if (isVisible) {
            this.setState(prev => ({
              visibleItems: { ...prev.visibleItems, [item.collection_master_id]: 'exiting' }
            }));
            setTimeout(() => {
              this.setState(prev => ({
                visibleItems: { ...prev.visibleItems, [item.collection_master_id]: false }
              }));
            }, 300);
          } else {
            this.setState(prev => ({
              visibleItems: { ...prev.visibleItems, [item.collection_master_id]: 'entering' }
            }));
            setTimeout(() => {
              this.setState(prev => ({
                visibleItems: { ...prev.visibleItems, [item.collection_master_id]: 'entered' }
              }));
            }, 30); 
          }
          
        let second_innings_enable = isDateTimePast(item.season_scheduled_date) && !isDateTimePast(item['2nd_inning_date'])
        const { expandedItem } = this.state;
        if (item.collection_master_id == expandedItem && !isFromProps) {
            this.setState({ expandedItem: '' })
        }
        else {
            if (item.contest && item.contest.length > 0) {
                let upcomingContestList = this.state.upcomingContestList;
                upcomingContestList[idx] = { ...item, is_2nd_inning: second_innings_enable ? 1 : 0 };
                this.setState({
                    expandedItem: item.collection_master_id
                })
            }
            else {
                if (item.collection_master_id) {
                    var param = {
                        "collection_master_id": item.collection_master_id,
                        "is_player": "1",
                        ...(second_innings_enable ? { is_2nd_inning: 1 } : {})
                    }
                    this.setState({ loadingIndex: idx })
                    let apiStatus = Constants.SELECTED_GAMET == Constants.GameType.Free2Play ? getMiniLeagueMyContest : Constants.SELECTED_GAMET == Constants.GameType.MultiGame ? getMultigameMyContest : getMyContestAPI
                    apiStatus(param).then((responseJson) => {
                        this.setState({ loadingIndex: -1 })
                        if (responseJson && responseJson.response_code == WSC.successCode) {
                            let upcomingContestList = this.state.upcomingContestList;
                            item['contest'] = _Map(responseJson.data.contest, obj => {
                                return { ...obj, prize_distibution_detail: obj.prize_distibution_detail ? JSON.parse(obj.prize_distibution_detail) : "" }
                            });
                            upcomingContestList[idx] = { ...item, merchandise_list: responseJson.data.merchandise_list, playerList: responseJson.data.player_list, is_2nd_inning: second_innings_enable ? 1 : 0, user_team: responseJson.data.user_team };
                            this.setState({
                                expandedItem: item.collection_master_id,
                                merchandise_list: responseJson.data.merchandise_list,
                            }, () => {
                                if (item['contest'] != '') {
                                    this.checkUnseen(upcomingContestList);
                                }
                            })
                        }
                    })
                }
            }
        }
    }
    UNSAFE_componentWillReceiveProps(nextProps) {
        if (this.state.upcomingContestList !== nextProps.upcomingContestList) {
            this.setState({ upcomingContestList: nextProps.upcomingContestList }, () => {
                if (this.state.collectionMasterId && this.state.collectionMasterId != '') {
                    _Map(this.state.upcomingContestList && this.state.upcomingContestList, (item, idx) => {
                        if (item.collection_master_id == this.props.collectionMasterId) {
                            this.getMyContestList(item, idx)
                            this.setState({ collectionMasterId: '' })
                        }
                    })
                }
            })
            let fItem = nextProps.upcomingContestList && nextProps.upcomingContestList.length > 0 && nextProps.upcomingContestList[0];
            this.setState({
                apicalled: true
            })
            this.getMyContestList(fItem, 0, true)
        }
    }
    getPrizeAmount = (prize_data) => {
        let is_tie_breaker = 0;
        let prizeAmount = { 'real': 0, 'bonus': 0, 'point': 0 };
        return (
            <React.Fragment>
                {
                    prize_data && prize_data.map(function (lObj, lKey) {
                        var amount = 0;
                        {/* if (lObj.max_value) {
                            amount = parseFloat(lObj.max_value);
                        } else {
                            amount = parseFloat(lObj.amount);
                        } */}
                        if (lObj.max_value && parseFloat(lObj.max_value) > 0) {
                            amount = parseFloat(lObj.max_value);
                        } else {
                            amount = parseFloat(lObj.amount);
                        }
                        if (lObj.prize_type == 3) {
                            is_tie_breaker = 1;
                        }
                        if (lObj.prize_type == 0) {
                            prizeAmount['bonus'] = parseFloat(prizeAmount['bonus']) + amount;
                        } else if (lObj.prize_type == 2) {
                            prizeAmount['point'] = parseFloat(prizeAmount['point']) + amount;
                        } else {
                            prizeAmount['real'] = parseFloat(prizeAmount['real']) + amount;
                        }
                    })
                }
                {
                    is_tie_breaker == 0 && prizeAmount.real > 0 ?
                        <span className="contest-prizes">{Utilities.getMasterData().currency_code}{Utilities.getPrizeInWordFormat(prizeAmount.real)}</span>
                        : is_tie_breaker == 0 && prizeAmount.bonus > 0 ? <span className="contest-prizes" ><i className="icon-bonus" width="13px" height="14px" />{Utilities.numberWithCommas(parseFloat(prizeAmount.bonus).toFixed(0))}</span>
                            : is_tie_breaker == 0 && prizeAmount.point > 0 ? <span style={{ display: 'inlineBlock' }}> <LazyImage style={{ marginTop: '2px' }} src={Images.IC_COIN} width="12px" height="12px" />{Utilities.numberWithCommas(parseFloat(prizeAmount.point).toFixed(0))}</span>
                                : AppLabels.PRIZES
                }
            </React.Fragment>
        )
    }
    getCSSforChatIcon(contest) {
        let isMulti = false;
        let isGurantied = false;
        if (contest.multiple_lineup > 1) {
            isMulti = true;
        }
        if (parseInt(contest.total_user_joined) >= parseInt(contest.minimum_size)) {
            isGurantied = true;
        }
        if (isGurantied && isMulti) {
            return ' isMultiGuranteed';
        }
        if (isGurantied) {
            return ' isGuranteed';
        }
        if (isMulti) {
            return ' isMulti';
        }
        return '';
    }
    viewAllTournament = () => {
        this.props.history.push({
            pathname: '/tournament-list',
            state: { status: '0' }
        })
    }
    joinTournament = (item) => {
        let isFor = 'upcoming';
        let leaguename = item.league_name.replace(/ /g, '');
        let tournamentId = item.tournament_id;
        let leagueId = item.league_id;
        let dateformaturl = Utilities.getUtcToLocal(item.season_scheduled_date);
        dateformaturl = new Date(dateformaturl);
        let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
        let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
        dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();
        let tourPath = '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/tournament/' + tournamentId + "/" + leagueId + "/" + leaguename + "/" + dateformaturl
        this.props.history.push({
            pathname: tourPath.toLowerCase(),
            state: {
                data: item,
                isFor: isFor || 'upcoming',
                MerchandiseList: this.state.TourMerchandiseList
            }
        })
    }
    gotoGameCenter = (event, data) => {
        event.stopPropagation();
        let gameCenter = '/game-center/' + data.collection_master_id;
        this.props.history.push({ pathname: gameCenter, state: { LobyyData: data } })
    }
    showEntriesLeft = (contest, totalJoined, plusConfig) => {
              const contestFinalSize = (contest.guaranteed_prize == "4" && (Number(contest.size) <= Number(contest.total_user_joined))) ? plusConfig.max_size : contest.size;
              const spotsLeft = contestFinalSize - contest.total_user_joined;
              return spotsLeft ? Utilities.numberWithCommas(spotsLeft) : 0
          }
    aadharConfirmation = (aadharData) => {
        if (WSManager.loggedIn()) {
            if (aadharData.aadhar_status == "0" && aadharData.aadhar_id != "0") {
                Utilities.showToast(AppLabels.VERIFICATION_PENDING_MSG, 3000);
                this.props.history.push({ pathname: '/aadhar-verification' })
            }
            else if (aadharData.aadhar_status == "0" && aadharData.aadhar_id == "0") {
                Utilities.showToast(AppLabels.AADHAAR_NOT_UPDATED, 3000);
                this.props.history.push({ pathname: '/aadhar-verification' })
            }
            else {
                Utilities.showToast(AppLabels.AADHAAR_NOT_UPDATED, 3000);
                this.props.history.push({ pathname: '/aadhar-verification' })
            }
        } else {
            this.goToSignup()
        }
    }
    geoValidate = (event, originalItem, childItem) => {
        const totalTeams = Number(originalItem.user_team.team) + Number(originalItem.user_team['2nd_team'])
        const item = { ...originalItem, totalTeams: totalTeams }
        event.stopPropagation();
        let { getUserLineUpListApi } = this.props;
        let { bn_state } = this.state;
        if (bn_state == 1 || bn_state == 2) {
            if (childItem.entry_fee > 0) {
                Utilities.bannedStateToast(bn_state)
            } else {
                getUserLineUpListApi(event, item, childItem, "teamItem", true)
            }
        }
        if (bn_state == 0) {
            if (Utilities.getMasterData().a_aadhar == "1") {
                if (WSManager.getProfile().aadhar_status == 1 || childItem.entry_fee == "0") {
                    getUserLineUpListApi(event, item, childItem, "teamItem", true)
                }
                else {
                    if (WSManager.getProfile().aadhar_status != 1) {
                        getUserAadharDetail().then((responseJson) => {
                            if (responseJson && responseJson.response_code == WSC.successCode) {
                                this.setState({ aadharData: responseJson.data }, () => {
                                    WSManager.updateProfile(this.state.aadharData)
                                    this.aadharConfirmation(this.state.aadharData)
                                });
                            }
                        })
                    }
                    else {
                        let aadarData = {
                            'aadhar_status': WSManager.getProfile().aadhar_status,
                            "aadhar_id": WSManager.getProfile().aadhar_detail.aadhar_id
                        }
                        this.setState({ aadharData: aadarData }, () => {
                            getUserLineUpListApi(event, item, childItem, "teamItem", true)
                        });
                    }
                }
            }
            else {
                getUserLineUpListApi(event, item, childItem, "teamItem", true)
            }
        }
    }
    getPrizeForRank = (rank, _prize, machnData, isPrize, contest) => {
        const prize_detail = this.handleJson(_prize)
        let lastElement = prize_detail.slice(-1);
        let maxCount = lastElement && lastElement[0].max
        const sortedData = prize_detail && prize_detail.sort((a, b) => parseInt(a.min) - parseInt(b.min));
        const prize = sortedData && sortedData.find((prize) => {
            const minRank = parseInt(prize.min);
            const maxRank = parseInt(prize.max);
            return rank >= minRank && rank <= maxRank;
        });
        const numberOfWinners  = (prize.max - prize.min) + 1 
        const valuePerWinner  = Number(prize.max_value / numberOfWinners).toFixed(0)
        return prize ? (
            <div className="cell">
                {
                    isPrize && prize.prize_type == 3 ? (
                        <div className="val"> {prize.max_value}</div>
                    ) :
                        prize && prize.prize_type == 0 ? (
                            <div className="val"> {valuePerWinner > 0 ? <> <i className="icon-bonus" />  {this.formatPrizePool(contest.is_tie_breaker == 0 ? valuePerWinner : valuePerWinner)} </> : 'Glory awaits!'}</div>
                        ) : prize && prize.prize_type == 1 ? (
                            <div className="val">
                                {
                                    valuePerWinner > 0 ? <>
                                        {Utilities.getMasterData().a_free_to_play == '1' ? <LazyImage src={Images.IC_COIN} width="15px" height="15px" /> : Utilities.getMasterData().currency_code}{this.formatPrizePool(contest.is_tie_breaker == 0 ? valuePerWinner : valuePerWinner)}
                                    </>
                                        :
                                        'Glory awaits!'
                                }
                            </div>
                        ) : prize && prize.prize_type == 2 ? (
                            <div className="val">
                                {
                                    prize.amount > 0 ?
                                        <>
                                            <LazyImage
                                                src={Images.IC_COIN}
                                                width="14px"
                                                height="14px"
                                            /> {this.formatPrizePool(contest.is_tie_breaker == 0 ? valuePerWinner : valuePerWinner)}
                                        </>
                                        :
                                        'Glory awaits!'
                                }
                            </div>
                        ) : prize && prize.prize_type == 3 ? (
                            <div className="val">{this.formatPrizePool(contest.is_tie_breaker == 0 ? prize.max_value : prize.max_value)}</div>
                        ) : prize && prize.prize_type == 4 ? (
                            <div className="val">{Utilities.getMasterData().a_free_to_play == '1' ? <LazyImage
                                src={Images.IC_COIN} width="15px" height="15px" /> : Utilities.getMasterData().currency_code} {this.formatPrizePool(contest.is_tie_breaker == 0 ? prize.max_value : prize.max_value)}</div>
                        ) : (
                            "--"
                        )}
            </div>
        ) : null
    }
    getWinCalculation = (prize_data) => {
        let prizeAmount = { 'real': 0, 'bonus': 0, 'point': 0, 'is_tie_breaker': 0, 'merchandise': '' };
        prize_data && prize_data.map(function (lObj, lKey) {
            var amount = 0;
            // if (lObj.max_value) {
            //     amount = parseFloat(lObj.max_value);
            // } else {
            //     amount = parseFloat(lObj.amount);
            // }
            if (lObj.max_value && parseFloat(lObj.max_value) > 0) {
                amount = parseFloat(lObj.max_value);
            } else {
                amount = parseFloat(lObj.amount);
            }

            if (lObj.prize_type == 1) {
                prizeAmount['real'] = parseFloat(prizeAmount['real']) + amount;
            } else if (lObj.prize_type == 0) {
                prizeAmount['bonus'] = parseFloat(prizeAmount['bonus']) + amount;
            } else if (lObj.prize_type == 2) {
                prizeAmount['point'] = parseFloat(prizeAmount['point']) + amount;
            } else if (lObj.prize_type == 3) {
                prizeAmount['merchandise'] = prize_data[0].max_value;
            } else {
                prizeAmount['real'] = parseFloat(prizeAmount['real']) + amount;
            }
        })
        return prizeAmount;
    }
     getPrizePer = (contest) => {
            const prize_detail = this.handleJson(contest.prize_distibution_detail);
            let lastElement = prize_detail.slice(-1);
            let maxCount = lastElement && lastElement[0].max;
            const value = Number((maxCount * 100)) / Number(contest.size);
            let prizeAmount = this.getWinCalculation(prize_detail);
            const lastMaxValue = prize_detail.length > 0 ? prize_detail[prize_detail.length - 1].max : null;
    
            if (prizeAmount.real == 0 && prizeAmount.bonus == 0 && prizeAmount.point == 0 && prizeAmount.merchandise == '') {
                return null;
            }
            return (
                <>
                    <span className="">
                        {this.state.showTooltip ?
                            <OverlayTrigger rootClose trigger={['click']} placement="bottom" overlay={
                                <Tooltip id="tooltip" className={`tooltip-featured  ${!this.state.showTooltip ? " phase5-tooltip-scroll" : " phase5-tooltip percentage-tip"}`}>
                                    {contest.guaranteed_prize == "4" ? <strong><Trans>Winners will increase when more teams join</Trans></strong> : <strong>{lastMaxValue} <Trans>teams win the contest</Trans></strong>}
                                </Tooltip>
                            }>
                               <span className='win-percntg' onClick={(e) => e.stopPropagation()}>
                                {value.toFixed(0) > 0 ? (
                                    <>
                                        <i className='icon-cup-f' />{' '}{value.toFixed(0)}%
                                    </>
                                ) : null}
                            </span>
                            </OverlayTrigger>
                            :
                            <span className='win-percntg' onClick={(e) => e.stopPropagation()}>
                                {value.toFixed(0) > 0 ? (
                                    <>
                                        <i className='icon-cup-f' />{' '}{value.toFixed(0)}%
                                    </>
                                ) : null}
                            </span>
                        }
                    </span>
                </>
                // <span className='win-percntg'>
                //     {value.toFixed(0) > 0 ? (
                //         <>
                //             <i className='icon-cup-f' />{' '}{value.toFixed(0)}%
                //         </>
                //     ) : null}
                // </span>
            );
        };
    handleJson = (data) => {
        if (typeof text !== "string") {
            return data
        } else {
            return JSON.parse(data)
        }
    }
    getPlayerName = (playerlist, id) => {
        const player = playerlist.find((itm) => itm.player_team_id == id);
        return player ? player.display_name : '';
    }
    expandTeams = (item, idx, e) => {
        e.stopPropagation()
        this.setState({ isShowMore: false })
        this.setState((prevState) => ({
            activeKey: prevState.activeKey === idx ? null : idx
        }));
    }
    isShowMoreTeams(teamRecord) {
        if (isResponsiveModule() && window.innerWidth > 700) {
            return teamRecord.length > 3;
        } else {
            return teamRecord.length > 2;
        }
    }
    redirectToSwitchTeam = (fixtureData, contestData, teamData) => {
        let param = {
            "sports_id": ls.get("selectedSports") || Constants.AppSelectedSport,
            "collection_master_id": fixtureData.collection_master_id,
        }
        getUserLineUp(param).then((responseJson) => {
            if (responseJson && responseJson.response_code == WSC.successCode) {
                let data = responseJson.data
                globalThis.setState({
                    teamList: data
                }, () => {
                    let dateformaturl = Utilities.getUtcToLocal(fixtureData.season_scheduled_date);
                    dateformaturl = new Date(dateformaturl);
                    let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
                    let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
                    dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();
                    let contestListingPath = '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/switch-team/' + fixtureData.collection_master_id;
                    if (window.innerWidth > 550 && isResponsiveModule()) {
                        globalThis.setState({ contestData, teamData, fixtureData }, () => {
                            globalThis.setState({ showSwitchTeamModal: true })
                        })
                    } else {
                        globalThis.props.history.push({ pathname: contestListingPath, state: { fixtureData: fixtureData, LobyyData: fixtureData, contestData, teamData, teamsList: this.state.teamList, isSecondInning: this.props.isSecIn, aadharData: this.props.aadharData } })
                    }
                })
            }
        })
    }
    getMoreTeamsCt() {
        if (isResponsiveModule() && window.innerWidth > 700) {
            return 3;
        } else {
            return 2;
        }
    }
    formatPrizePool(value) {
        if (typeof value !== 'number') {
            value = parseFloat(value);
        }
        if (value >= 10000000) {
            const croreValue = value / 10000000;
            return croreValue % 1 === 0 ? `${croreValue.toFixed(0)} crore` : `${croreValue.toFixed(1)} crore`;
        } else if (value >= 100000) {
            const lakhValue = value / 100000;
            return lakhValue % 1 === 0 ? `${lakhValue.toFixed(0)} lakh` : `${lakhValue.toFixed(1)} lakh`;
        }
        return value % 1 === 0 ? `${value.toFixed(0)}` : `${value}`;
    }
    isShowSwitchTeam = (item, childItem) => {
        if (item.user_team && childItem.is_2nd_inning) {
            const teamval = childItem.is_2nd_inning == 1 ? item.user_team['2nd_team'] : item.user_team.team;
            return teamval > childItem.teams.length;
        } else {
            return true;
        }
    }
    extractTeamInfo = (teamName) => {
        const teamMatch = teamName.match(/^Team\s*(\d+)/i);
        if (teamMatch) {
            return `T${teamMatch[1]}`;
        }
        return teamName;
    };
    goBackPreviousLobby = (data) => {
        const regex = /[ \/,\s]/g;
        if (data.match_list.length >= 1 && data.is_tour_game != 1) {
            data.home = data.match_list[0].home;
            data.home_flag = data.match_list[0].home_flag;
            data.away = data.match_list[0].away;
            data.away_flag = data.match_list[0].away_flag;
            data.league_name = data.league_name || data.match_list[0].league_name;
        } else if (data.is_tour_game == 1) {
            data.tournament_name_url = ((data.tournament_name && data.tournament_name.replaceAll(regex, '-')) || (data.collection_name && data.collection_name.replaceAll(regex, '-')))
            data.league_name_url = data.league_name && data.league_name.replaceAll(regex, '-')
        }
        let dateformaturl = parseURLDate(data.season_scheduled_date);
        this.setState({ LobyyData: data })
        let contestListingPath = Utilities.getSelectedSportsForUrl().toLowerCase() + '/contest-listing/' + data.collection_master_id + '/' + (data.is_tour_game == 1 ? data.league_name_url : data.league_name) + '-' + (data.is_tour_game == 1 ? data.tournament_name_url : (data.home + "-vs-" + data.away)) + "-" + dateformaturl;
        let CLPath = contestListingPath.toLowerCase() + "?sgmty=" + btoa(Constants.SELECTED_GAMET)

        this.props.history.push({ pathname: '/' + CLPath, state: { FixturedContest: this.state.FixtureData, LobyyData: data, lineupPath: CLPath, callTimerCompletion: true } })
    }

    openFieldView = (e, team, childItem) => {
        e.stopPropagation();
        e.preventDefault();
        this.setState({ 
            sideView : true,
            fieldViewRightData: team,
            teamName: team.teamName,
            CollectionData : childItem

        })
    }

    sideViewHide = () => {
        this.setState({
            sideView: false
        })
    }


    updatePrizeGPlus = (contest) =>{
                const plus_config = JSON.parse(contest.plus_config || '{}');
                const g_winner_limit = Number(plus_config.g_winner_limit) || 0;
                let guaranteed_plus_prize = [];
                if (Number(contest.total_user_joined) <= g_winner_limit) {
                    guaranteed_plus_prize = contest.prize_distibution_detail;
                } else {
                    guaranteed_plus_prize = updatePrizeDistribution(
                        contest.prize_distibution_detail,
                        contest.plus_config,
                        contest.total_user_joined,
                        contest.entry_fee
                    );
                }
               return guaranteed_plus_prize;
    } 

    render() {
        let { removeFromList, ContestDetailShow, shareContest, openLineup, goToChatMyContest, MerchandiseList, TourList, isTLoading, goToBoosterScreen, goToBench } = this.props;
        let { expandedItem, isRFEnable, isBenchEnable, bn_state } = this.state;
        let user_data = ls.get('profile');
        let h2hID = Utilities.getMasterData().h2h_challenge == '1' ? Utilities.getMasterData().h2h_data && Utilities.getMasterData().h2h_data.group_id : ''
        var settings = {
            infinite: false,
            slidesToScroll: 1,
            variableWidth: true,
            initialSlide: 0,
        };

        var settingsMulti = {
            dots: false,
            infinite: false,
            speed: 500,
            ...(isResponsiveModule() ? {
                slidesToShow: 4,
                slidesToScroll: 1,
                responsive: [
                    {
                        breakpoint: 1024,
                        settings: {
                            slidesToShow: 2.2,
                            slidesToScroll: 1,
                        },
                    },
                    {
                        breakpoint: 768,
                        settings: {
                            slidesToShow: 2.2,
                            slidesToScroll: 1,
                            infinite: true,
                        },
                    },
                ]
            } : {
                slidesToShow: 1.8,
                slidesToScroll: 1
            }),
            responsive: [
                {
                    breakpoint: 767,
                    settings: {
                        slidesToShow: 2.1,
                    }

                },
            ]
        };
        return (
            <div>
                {
                    Constants.SELECTED_GAMET == Constants.GameType.DFS && TourList && TourList.length > 0 && !isTLoading &&
                    <div className="tour-slider-wrapper">
                        <DFSTourSlider
                            viewAll={this.viewAllTournament}
                            List={TourList}
                            MerchandiseList={MerchandiseList}
                            isFrom={0}
                            joinTournament={this.joinTournament.bind(this)}
                        />
                    </div>
                }
                {
                    this.state.upcomingContestList.length > 0 &&
                    <>
                        {
                            TourList && TourList.length > 0 &&
                            <div className="sec-heading-highlight"><span className="label-text">{AppLabels.JOINED_CONTESTS}</span> </div>
                        }
                        {
                            _Map(this.state.upcomingContestList, (item, idx) => {
                                let isMultiDFS = item.season_game_count > 1
                                let prizeData = (item && item.prize_distibution_detail) ? JSON.parse(item.prize_distibution_detail) : '';
                                return (
                                    <div key={idx} className={"contest-card upcoming-contest-card-new upcoming-contest-custom " + (isMultiDFS ? ' contest-card-with-collection' : '') + (expandedItem == item.collection_master_id ? ' open-card' : '')}>
                                        <div
                                            className={"contest-card-header pointer-cursor d-flex" + (item.is_tour_game != 1 ? '' : ' is_tour_game ') + (expandedItem == item.collection_master_id && !isMultiDFS ? ' pb10' : '')} onClick={() => this.goBackPreviousLobby(item)}>
                                            {
                                                item.custom_message != '' && item.custom_message != null &&
                                                <div className="bhopu-mycontest">
                                                    <OverlayTrigger trigger={['click']} placement="left" overlay={
                                                        <Tooltip id="tooltip" className="tooltip-featured">
                                                            <strong>{item.custom_message} </strong>
                                                        </Tooltip>
                                                    }>
                                                        <i className="icon-megaphone" onClick={(e) => e.stopPropagation()}></i>
                                                    </OverlayTrigger>
                                                </div>
                                            }
                                            {/*------------------------------- new structure---------------------------- */}
                                            <div className='dfs-outer-my-contests'>
                                                <div className='fixture-league-name'>

                                                    {Constants.AppSelectedSport == '7' && <span className='fix-format'>
                                                        {Constants.MATCH_TYPE[item.match_list[0].format]}
                                                    </span>
                                                    }
                                                    {item.league_name}
                                                </div>
                                                <div className='dfs-my-contests'>
                                                    <div className='team-content-wrap-lf'>
                                                        {isMultiDFS ?
                                                            <>
                                                                <div className='dfs-my-contests-up'>
                                                                    <div className="team-content-img-lf multiimg-lf">
                                                                        <LazyImage src={item.week_id > '0' ? Images.DFS_WEEKLY : Images.multigame_logo} />
                                                                        <div className='team-content-srt-name'>{item.collection_name}</div>
                                                                    </div>
                                                                </div>
                                                            </>
                                                            :
                                                            <>
                                                                {
                                                                    Constants.AppSelectedSport == SportsIDs.MOTORSPORTS || Constants.AppSelectedSport == SportsIDs.tennis ||
                                                                        Constants.AppSelectedSport == SportsIDs.golf ?
                                                                        <>
                                                                            <div className='dfs-my-contests-up'>
                                                                                <div className={`team-content-img-lf ${Constants.AppSelectedSport == SportsIDs.MOTORSPORTS ? 'motor-lf' : ''}`}>
                                                                                    <div className='team-content-srt-name'>{item.collection_name}</div>
                                                                                    {Constants.AppSelectedSport == SportsIDs.MOTORSPORTS &&
                                                                                        <div className='d-flex-r'>
                                                                                            <>
                                                                                                {!_isEmpty(item.match_list) && item.match_list[0].match_event} {CommonLabels.EVENTS}
                                                                                                <span className="sapbar" />
                                                                                            </>

                                                                                        </div>
                                                                                    }
                                                                                </div>
                                                                            </div>
                                                                        </> :
                                                                        <>
                                                                            <div className='dfs-my-contests-up'>
                                                                                <div className="team-content-img-lf">
                                                                                    <LazyImage src={item.match_list ? Utilities.teamFlagURL(item.match_list[0].home_flag) : ""} alt="" />
                                                                                    <div className='team-content-srt-name'>{item.match_list ? item.match_list[0].home : ''}</div>
                                                                                    <div className='team-content-full-name'>{item.match_list ? item.match_list[0].home_name : ''}</div>
                                                                                </div>
                                                                            </div>
                                                                            <div className='dfs-my-contests-second'>
                                                                                <div className="team-content-img-lf">
                                                                                    <LazyImage src={item.match_list ? Utilities.teamFlagURL(item.match_list ? item.match_list[0].away_flag : '') : ""} alt="" />
                                                                                    <div className='team-content-srt-name'>{item.match_list ? item.match_list[0].away : ''}</div>
                                                                                    <div className='team-content-full-name'>{item.match_list ? item.match_list[0].away_name : ''}</div>
                                                                                </div>
                                                                            </div>
                                                                        </>
                                                                }
                                                            </>

                                                        }
                                                    </div>
                                                    <div className="team-content-img-rt upt-rt">
                                                        <div className="team-content">
                                                        <div className='d-flex-c'>
                                                                                {Utilities.showCountDown(item) &&
                                                                                    <>
                                                                                    {item.game_starts_in && 
                                                                                    <span className='timer-view'>
                                                                                        <CountdownTimer timerCallback={() => removeFromList(Constants.CONTEST_UPCOMING, idx)} deadlineTimeStamp={item.game_starts_in} />
                                                                                    </span>
                                                                                    }
                                                                                    {Utilities.getHourDiff(item.game_starts_in) > 1 && <span className="time-view">
                                                                                        <MomentDateComponent data={{ date: item.season_scheduled_date, format: "hh:mm A" }} />
                                                                                    </span>}
                                                                                    </>
                                                                                    }
                                                                                {(item.match_list[0].playing_announce == '0' && !Utilities.showCountDown(item)) && 
                                                                                <>
                                                                                <span className="time-view">
                                                                                    <MomentDateComponentNew data={{ date: item.season_scheduled_date, format: "D MMM" }} />
                                                                                </span>
                                                                                </>
                                                                                }
                                                                                {
                                                                                    item.is_2nd_inning == 1 && <span className='timer-view'>
                                                                                        <CountdownTimer timerCallback={() => removeFromList(Constants.CONTEST_UPCOMING, idx)} deadlineTimeStamp={convertToTimestamp(item['2nd_inning_date'])} />
                                                                                    </span>
                                                                                }
                                                                                {/* <span className="time-line-date">{item.is_2nd_inning == 1 ? AppLabels.SEC_INNING : ''} </span> */}
                                                                            </div>
                                                            {!isMultiDFS &&
                                                                <React.Fragment>
                                                                    {
                                                                        (item['2nd_inning_date'] && item.status == 1) ? <div>
                                                                            <span className="live-v">{AppLabels.LIVE}</span>
                                                                            <span className="sec-innig-v">{AppLabels.SEC_INNING_STARTIN} <CountdownTimer deadlineTimeStamp={new Date(Utilities.getUtcToLocal(item['2nd_inning_date'])).getTime()} /></span>
                                                                        </div>
                                                                            : <></>
                                                                        // <div className='d-flex-c'>
                                                                        //     {Utilities.showCountDown(item) &&
                                                                        //         <span className='timer-view'>
                                                                        //             {item.game_starts_in && <CountdownTimer timerCallback={() => removeFromList(Constants.CONTEST_UPCOMING, idx)} deadlineTimeStamp={item.game_starts_in} />}
                                                                        //         </span>}
                                                                        //     {(item.match_list[0].playing_announce == '0' && !Utilities.showCountDown(item)) && <span className="time-view">
                                                                        //         <MomentDateComponentNew data={{ date: item.season_scheduled_date, format: "D MMM" }} />
                                                                        //     </span>}
                                                                        //     <span className="time-line-date">{item.is_2nd_inning == 1 ? AppLabels.SEC_INNING : ''} </span>
                                                                        // </div>
                                                                    }
                                                                </React.Fragment>
                                                            }
                                                        </div>
                                                        {!isMultiDFS && item.match_list[0].playing_announce == '1' && item.is_2nd_inning != 1 && item.week_id == '0' &&
                                                            <div className="linupout-txt">
                                                                {AppLabels.LINEUP_OUT}
                                                            </div>
                                                        }
                                                    </div>
                                                </div>
                                                {
                                                    ((Constants.SELECTED_GAMET == Constants.GameType.MultiGame && item && item.match_list && item.match_list.length > 1)
                                                        || isMultiDFS) &&
                                                    <div className="sliderr-multi">
                                                        <Slider {...settingsMulti}>
                                                            {
                                                                _.map(item.match_list, (obj, idx) => {
                                                                    return (
                                                                        <MultiFixtureCard item={obj} msterId={this.props.collectionMasterId} />
                                                                    );
                                                                })
                                                            }
                                                        </Slider>
                                                    </div>
                                                }
                                                <div className='contest-item-bottom'
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        this.getMyContestList(item, idx);
                                                    }}
                                                >
                                                    <div className='my-team-lf'>
                                                        {item.is_2nd_inning == 1 && <span className='second-inning-bx'>
                                                        <span><img src={Images.SECOND_INN_FLASH} style={{width:'16px',height:'16px'}}></img></span>
                                                        <span className="sec-inn-text">{AppLabels.SEC_INNING}</span>
                                                        </span>}
                                                        <span className='my-team-name'>
                                                            {item.team_count} {AL.TEAM} <span className="bullet-ic" />
                                                        </span>
                                                        <span className='my-team-name'>
                                                            {`${item.contest_count ? item.contest_count : '0'} ${Number(item.contest_count ? item.contest_count : '0') > 1 ? AppLabels.CONTEST_S : AppLabels.CONTEST}`}
                                                        </span>
                                                    </div>
                                                    <div className='show-more-toggle' >
                                                        <span className='show-more'> <i className={expandedItem == item.collection_master_id ? "icon-up-ar" : "icon-down-ar"} /></span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div>
                                            </div>
                                        </div>
                                        {item.isExpanded &&
                                            <div className="m-b-15 padding-strip">
                                                {
                                                    item.custom_message != '' && item.custom_message != null &&
                                                    <Alert variant="warning" className="alert-warning msg-alert-container">
                                                        <div className="msg-alert-wrapper">
                                                            <span className=""><i className="icon-megaphone"></i></span>
                                                            <span>{item.custom_message}</span>
                                                        </div>
                                                    </Alert>
                                                }
                                            </div>
                                        }
                                        {Constants.SELECTED_GAMET == Constants.GameType.DFS && item.is_gc == 1 && Utilities.getMasterData().allow_gc == 1 && expandedItem == item.collection_master_id &&
                                            <div onClick={(event) => this.gotoGameCenter(event, item)} className="m-b-15  bg-game-center-container margin-strip-view" >
                                                <div className='inner-view-live'>
                                                    <div className="game-center-view">
                                                        <div className='image-game-center'><LazyImage className='home-img' src={item.match_list[0] && item.match_list[0].home_flag ? Utilities.teamFlagURL(item.match_list[0] && item.match_list[0].home_flag) : Images.NODATA} alt="" />
                                                            <LazyImage className='away-img' src={item.match_list[0] && item.match_list[0].away_flag ? Utilities.teamFlagURL(item.match_list[0] && item.match_list[0].away_flag) : Images.NODATA} alt="" /></div>
                                                        <div className='responsive-view-cotainer'>
                                                            <span className="go-to-game-center-text">{AppLabels.GO_TO_GAME_CENTER_FOR}</span>
                                                            <span className="team-name">
                                                                {item.match_list[0] && item.match_list[0].home}{" " + AppLabels.VS + " "}{item.match_list[0] && item.match_list[0].away}</span>
                                                        </div>
                                                    </div>
                                                    <div className='arrow-icon-container'>
                                                        <i className="icon-arrow-right iocn-first"></i>
                                                        <i className="icon-arrow-right iocn-second"></i>
                                                        <i className="icon-arrow-right iocn-third"></i>
                                                    </div>
                                                </div>
                                            </div>
                                        }
                                        {
                                            expandedItem == item.collection_master_id &&
                                            <>
                                                <>
                                                    {
                                                        _Map(item.contest, (childItem, idx) => {
                                                            let rookie_setting = Utilities.getMasterData().rookie_setting || '';
                                                            let isRookie = childItem.group_id == rookie_setting.group_id;
                                                            const prizeData = childItem.prize_distibution_detail;
                                                            const isPrize = prizeData.some((item) => item.prize_type == 3)
                                                            let merChandise;
                                                            const prData = prizeData.filter((item) => item.prize_type == 3)
                                                            if (prData.length > 0 && this.state.merchandise_list) {
                                                                const orgPrData = prData[0]
                                                                merChandise = this.state.merchandise_list[orgPrData.amount];
                                                            }
                                                            const plusConfig = childItem.guaranteed_prize == "4" ? JSON.parse(childItem.plus_config) : "";
                                                            let guranteedPrizePLus = childItem.guaranteed_prize == "4" ? this.updatePrizeGPlus(childItem) : '';

                                                            return (
                                                                <div key={idx} className={"contest-card-body xmb20 ml15 mr15 " + (idx !== 0 ? "mt15" : '')}>
                                                                    <div className='contest-card-inbd'>
                                                                        <div className="prize-pool-view">
                                                                            {childItem.guaranteed_prize != '1' && this.state.showTooltip ?
                                                                                <OverlayTrigger rootClose trigger={['click']} placement="bottom" overlay={
                                                                                    <Tooltip id="tooltip" className={`tooltip-featured  ${!this.state.showTooltip ? " phase5-tooltip-scroll" : " phase5-tooltip prizepv-tip"}`}>
                                                                                        <strong>{childItem.guaranteed_prize == '2' ? AppLabels.GUARANTEED_DESCRIPTION : childItem.guaranteed_prize == '3' ? <Trans>Prize Pool is subject to change based on spots filled.</Trans> : childItem.guaranteed_prize == "4" ? <Trans>Prize pool, winners and total spots will increase when current spots are filled.</Trans> : ''}</strong>
                                                                                    </Tooltip>
                                                                                }>
                                                                                    <span onClick={(e) => e.stopPropagation()}>
                                                                                        {childItem.guaranteed_prize != '1' &&
                                                                                            <i className={(childItem.guaranteed_prize == '2' || childItem.guaranteed_prize == '4') ? "icon-guranteed-ic" : childItem.guaranteed_prize == '3' ? 'icon-flexible-ic' : ''} />}
                                                                                        {childItem.guaranteed_prize == '2' ? <Trans>Guaranteed Prize Pool</Trans> : childItem.guaranteed_prize == '3' ? <Trans>Flexible Prize Pool</Trans> : childItem.guaranteed_prize == '4' ? <>{AppLabels.GUARANTEED } {" "} <span className='plus-tag'><Trans>plus⁺</Trans></span></> : <Trans>Prize Pool</Trans>}
                                                                                    </span>
                                                                                </OverlayTrigger>
                                                                                :
                                                                                <span onClick={(e) => e.stopPropagation()}>
                                                                                    {childItem.guaranteed_prize != '1' &&
                                                                                        <i className={(childItem.guaranteed_prize == '2' || childItem.guaranteed_prize == '4') ? "icon-guranteed-ic" : childItem.guaranteed_prize == '3' ? 'icon-flexible-ic' : ''} />}
                                                                                    {childItem.guaranteed_prize == '2' ? <Trans>Guaranteed Prize Pool</Trans> : childItem.guaranteed_prize == '3' ? <Trans>Flexible Prize Pool</Trans> : childItem.guaranteed_prize == '4' ? <>{AppLabels.GUARANTEED } {" "} <span className='plus-tag'><Trans>plus⁺</Trans></span></> : <Trans>Prize Pool</Trans>}
                                                                                </span>
                                                                            }
                                                                        </div>
 
                                                                        <div className={`contest-card-body-header cursor-pointer upcoming-contest-header-dsix ${Constants.AppSelectedSport == 15 ? ' motor-contest-card-body-header' : ''}`} onClick={() => ContestDetailShow(childItem, item)}>
                                                                            <div className="contest-details">
                                                                                <div className="contest-details-action">
                                                                                    {
                                                                                        childItem.contest_title ?
                                                                                            <h4 className='position-relative'>
                                                                                                <span className="position-relative merchndise-sec upcoming-view">
                                                                                                    <span className='contest-prize-spanable'>{childItem.contest_title} {' '} {merChandise && isPrize && merChandise.name}</span>
                                                                                                </span>

                                                                                                {
                                                                                                    Constants.SELECTED_GAMET == Constants.GameType.DFS && isRFEnable && childItem.is_reverse == '1' &&
                                                                                                    <OverlayTrigger trigger={['hover', 'focus']} placement="right" overlay={
                                                                                                        <Tooltip id="tooltip" className="tooltip-featured">
                                                                                                            <strong>{AppLabels.RF_TOOLTIP_TEXT}</strong>
                                                                                                        </Tooltip>
                                                                                                    }>
                                                                                                        <LazyImage src={Images.REVERSE_FANTASY_ICON} alt="" className="rev-fan-img" />
                                                                                                    </OverlayTrigger>
                                                                                                }
                                                                                            </h4>
                                                                                            :
                                                                                            <h4 className='position-relative'><span className="text-capitalize">{AppLabels.WIN + " "} </span>
                                                                                                <span className="position-relative merchndise-sec upcoming-view">
                                                                                                    <span>
                                                                                                        {this.getPrizeAmount(childItem.prize_distibution_detail)} {' '} {merChandise && isPrize && merChandise.name}
                                                                                                    </span>
                                                                                                </span>
                                                                                                {
                                                                                                    Constants.SELECTED_GAMET == Constants.GameType.DFS && isRFEnable && childItem.is_reverse == '1' &&
                                                                                                    <OverlayTrigger trigger={['hover', 'focus']} placement="right" overlay={
                                                                                                        <Tooltip id="tooltip" className="tooltip-featured">
                                                                                                            <strong>{AppLabels.RF_TOOLTIP_TEXT}</strong>
                                                                                                        </Tooltip>
                                                                                                    }>
                                                                                                        <LazyImage src={Images.REVERSE_FANTASY_ICON} alt="" className="rev-fan-img" />
                                                                                                    </OverlayTrigger>
                                                                                                }
                                                                                            </h4>
                                                                                    }
                                                                                    <div>
                                                                                        {childItem.is_2nd_inning == 1 &&
                                                                                            <OverlayTrigger trigger={['hover']} placement="right" overlay={
                                                                                                <Tooltip id="tooltip" >
                                                                                                    <strong>{AppLabels.SEC_INNING_CHANCES}</strong>
                                                                                                </Tooltip>
                                                                                            }><span onClick={(e) => e.stopPropagation()} className='sec-inning-tooltip'>{AppLabels.SEC_INNING}</span></OverlayTrigger>}
                                                                                    </div>
                                                                                </div>                                                                                
                                                                            </div>
                                                                            {
                                                                                    <button style={isRookie ? { overflow: 'visible', top: -2 } : {}}
                                                                                        onClick={(event) => this.geoValidate(event, item, childItem)}
                                                                                        className={"btn btn-primary pull-right btn-width100"
                                                                                            + ((bn_state == 1 || bn_state == 2) ? (childItem.entry_fee > 0) ? ' geo-disabled' : ' ' : '')}
                                                                                        disabled={!((parseInt(childItem.user_joined_count) < parseInt(childItem.multiple_lineup)) && (parseInt(childItem.size) > parseInt(childItem.total_user_joined)))}>
                                                                                        {
                                                                                            childItem.entry_fee > 0 ?
                                                                                                <>
                                                                                                    {
                                                                                                        childItem.currency_type == 2 ?
                                                                                                            <LazyImage className="img-coin" alt='' src={Images.IC_COIN} />
                                                                                                            :
                                                                                                            Utilities.getMasterData().currency_code
                                                                                                    }
                                                                                                    {formatEntryFee(childItem.entry_fee)}
                                                                                                </>
                                                                                                : AppLabels.FREE + ' '
                                                                                        }
                                                                                        {isRookie && <LazyImage style={{ top: '-23px' }} src={Images.ROOKIE_LOGO} alt='' className={'rookie-img' + (!((parseInt(childItem.user_joined_count) < parseInt(childItem.multiple_lineup)) && (parseInt(childItem.size) > parseInt(childItem.total_user_joined))) ? ' img-dis' : '')} />}
                                                                                    </button>
                                                                                }
                                                                            {childItem.show_progress_bar == "0" && <div className='display-table-cell'>
                                                                                <div className='participatns-joined-tag'>
                                                                                    <i className='icon-parti-ic' /> {Utilities.numberWithCommas(parseFloat(childItem.total_user_joined))} <Trans>Participant(s) joined</Trans>
                                                                                </div>
                                                                            </div>}
                                                                            {childItem.show_progress_bar == "1" && <div className="contest-progress-block">
                                                                                <div className="progress-bar-default">
                                                                                    <div className="progress-bar-value">
                                                                                        {
                                                                                            (Constants.SELECTED_GAMET == Constants.GameType.DFS) &&
                                                                                            <><span className="total-entries">{this.showEntriesLeft(childItem, childItem.total_user_joined, plusConfig)}  {AppLabels.SPOTS_LEFT}</span>
                                                                                                <span className="min-entries">{Utilities.numberWithCommas((childItem.guaranteed_prize == "4" && Number(childItem.size) <= Number(childItem.total_user_joined)) ? plusConfig.max_size : childItem.size)} {" " + AppLabels.SPOTS}</span></>
                                                                                        }
                                                                                    </div>
                                                                                    <ProgressBar className={parseInt(childItem.total_user_joined) >= parseInt(childItem.minimum_size) ? '' : 'danger-area'} now={((100 / childItem.size) * childItem.total_user_joined)} />
                                                                                </div>                                                                                
                                                                            </div>}
                                                                        </div>
                                                                    </div>
                                                                    {
                                                                        (childItem.is_private == 1 || childItem.is_private_contest == 1) &&
                                                                        <div className="contest-footer">
                                                                            <span className="p-circle">p</span> {AppLabels.PRIVATE_CONTEST}
                                                                            <span className="created-by">
                                                                                <span className="name">{user_data.user_id === childItem.creator.user_id ? 'YOU' : childItem.creator.user_name}</span>
                                                                                <span className="img-wrp">
                                                                                    <LazyImage src={childItem.creator.image !== '' && childItem.creator.image != null ? Utilities.getThumbURL(childItem.creator.image) : Images.DEFAULT_AVATAR} alt="" />
                                                                                </span>
                                                                            </span>
                                                                        </div>
                                                                    }
                                                                    <div className='fter-content'>
                                                                        <div className='innr-flt'>
                                                                            <div className='tool-wrp'>
                                                                                <OverlayTrigger
                                                                                    placement='bottom'
                                                                                    overlay={<Tooltip id="tooltip" className="tooltip-featured phase5-tooltip tooltip"><span className='d-flex align-items-center'>First Prize = {' '}{childItem.guaranteed_prize == "4" && guranteedPrizePLus && guranteedPrizePLus.length > 0 ?
                                                                                            <>
                                                                                                {guranteedPrizePLus[0].prize_type == "1" ? Utilities.getMasterData().currency_code : guranteedPrizePLus[0].prize_type == "0" ? "B" : guranteedPrizePLus[0].prize_type == "2" ? <LazyImage
                                                                                                    src={Images.IC_COIN}
                                                                                                    width="14px"
                                                                                                    height="14px"
                                                                                                /> : ''}{Utilities.getPrizeInWordFormat(guranteedPrizePLus[0].amount)}
                                                                                            </>
                                                                                            : this.getPrizeForRank(1, childItem.prize_distibution_detail, '', isPrize, childItem)}</span></Tooltip>}>
                                                                                    <span className='d-flex align-items-center'>
                                                                                        <LazyImage src={Images.ICON_ST_IMG} alt="1st" className='icon-st-img' />
                                                                                        {childItem.guaranteed_prize == "4" && guranteedPrizePLus && guranteedPrizePLus.length > 0 ?
                                                                                            <>
                                                                                                {guranteedPrizePLus[0].prize_type == "1" ? Utilities.getMasterData().currency_code : guranteedPrizePLus[0].prize_type == "0" ? "B" : guranteedPrizePLus[0].prize_type == "2" ? <LazyImage
                                                                                                    src={Images.IC_COIN}
                                                                                                    width="14px"
                                                                                                    height="14px"
                                                                                                /> : ''}{Utilities.getPrizeInWordFormat(guranteedPrizePLus[0].amount)}
                                                                                            </>
                                                                                            : this.getPrizeForRank(1, childItem.prize_distibution_detail, '', isPrize, childItem)}</span>
                                                                                </OverlayTrigger>
                                                                            </div>
                                                                            <> {this.getPrizePer(childItem)}</>
                                                                            <span>
                                                                                {
                                                                                    <div className='tool-wrp'>
                                                                                        <OverlayTrigger
                                                                                            placement='bottom'
                                                                                            overlay={<Tooltip id="tooltip" className="tooltip-featured phase5-tooltip tmtip">{AppLabels.JoinWithUpto} {childItem.multiple_lineup} {AppLabels.TEAMS}
                                                                                            </Tooltip>}>
                                                                                            <span className="multi-feat-txt" onClick={(e) => e.stopPropagation()}>
                                                                                                {
                                                                                                    childItem.multiple_lineup > 1 ?
                                                                                                        <>
                                                                                                            <i className='icon-m-lineup-f' /> <span className='mlti-sc'>{AppLabels.Upto} {childItem.multiple_lineup}</span>
                                                                                                        </>
                                                                                                        :
                                                                                                        <>
                                                                                                            <i className='icon-single-team' /> <span className='mlti-sc'>{AppLabels.OneTeam}</span>
                                                                                                        </>
                                                                                                }
                                                                                            </span>
                                                                                        </OverlayTrigger>
                                                                                    </div>
                                                                                }
                                                                            </span>
                                                                            <>
                                                                                {
                                                                                    childItem.max_bonus_allowed > 0 &&
                                                                                    <div className='tool-wrp'>
                                                                                        <OverlayTrigger
                                                                                            placement='bottom'
                                                                                            overlay={<Tooltip id="tooltip" className="tooltip-featured phase5-tooltip bonustip">{AppLabels.GET_UPTO_TEXT} {childItem.max_bonus_allowed}% {AppLabels.CASH_BONUS_TEXT}
                                                                                            </Tooltip>}
                                                                                        >
                                                                                            <span className='cb-cash-txt-upcoming' onClick={(e) => e.stopPropagation()}>
                                                                                                <i className='icon-bonus-footer' />
                                                                                                <span>{childItem.max_bonus_allowed}%</span>
                                                                                            </span>
                                                                                        </OverlayTrigger>
                                                                                    </div>
                                                                                }
                                                                            </>
                                                                        </div>                                                                        
                                                                    </div>
                                                                    <div className='frst-clp-sec'>
                                                                        <div className='jned-txt'>{AppLabels.JOINED_WITH} {(childItem && childItem.teams) ? childItem.teams.length : 0} {(childItem && childItem.teams) ? (childItem.teams.length > 1 ? 'teams' : 'team') : ''}</div>
                                                                        <i className={this.state.activeKey === idx.toString() ? 'icon-up-ar' : 'icon-down-ar'} onClick={(e) => this.expandTeams(childItem.teams, idx.toString(), e)} />
                                                                    </div>
                                                                    <div className='slider-team-upcoming'>
                                                                        <Slider {...settings} menuPlacement="right">
                                                                            {childItem.teams.map((itm, idx) => {
                                                                                return(

                                                                                <div style={{ marginRight: 5 }}>
                                                                                    <span
                                                                                        key={idx}
                                                                                        className={`tm-jond-sec`}
                                                                                        
                                                                                    >
                                                                                       { this.extractTeamInfo(itm.team_name)}
                                                                                    </span>
                                                                                </div>
                                                                            )
                                                        })}
                                                                        </Slider>
                                                                    </div>
                                                                    {this.state.activeKey === idx.toString() &&
                                                                        <ul className="contest-listing upcoming jkl contest-team-view-wrap">
                                                                            {
                                                                                _Map(childItem.teams, (teamItem, idx) => {
                                                                                    let isMultiDfs = item.season_game_count > 1 ? true : false
                                                                                    let showBooster = !isMultiDfs && childItem.is_2nd_inning != '1' && childItem.is_network_contest != 1 && childItem.is_reverse != 1 && Utilities.getMasterData().booster == 1 && item.booster != '' && Constants.SELECTED_GAMET == Constants.GameType.DFS;
                                                                                    let showBench = !isMultiDfs && isBenchEnable && childItem.is_2nd_inning != '1' && childItem.is_network_contest != 1 && childItem.is_reverse != 1 && Constants.SELECTED_GAMET == Constants.GameType.DFS && (item.match_list[0].playing_announce == 0 || (item.match_list[0].playing_announce == 1));
                                                                                    let showMore = (showBooster || (showBench && Constants.AppSelectedSport != SportsIDs.rugby)) || false;
                                                                                    let showBenchErr = !isMultiDfs && isBenchEnable && childItem.is_2nd_inning != '1' && childItem.is_network_contest != 1 && childItem.is_reverse != 1 && Constants.SELECTED_GAMET == Constants.GameType.DFS && item.match_list[0].playing_announce == 0 && teamItem.bench_applied == "0";
                                                                                    let showBoosterErr = !isMultiDfs && childItem.is_2nd_inning != '1' && childItem.is_network_contest != 1 && childItem.is_reverse != 1 && Utilities.getMasterData().booster == 1 && item.booster != '' && Constants.SELECTED_GAMET == Constants.GameType.DFS && teamItem.booster_id && parseInt(teamItem.booster_id) == 0;
                                                                                    if (this.isShowMoreTeams(childItem.teams) && !this.state.isShowMore) {
                                                                                        if (idx >= this.getMoreTeamsCt()) {
                                                                                            return;
                                                                                        }
                                                                                    }
                                                                                    return (
                                                                                        <li key={idx} className='team-li'>
                                                                                            <div className="cell-block">
                                                                                                <div className='col'>
                                                                                                    <div>
                                                                                                        <span className='tm-ttl'>
                                                                                                            { this.extractTeamInfo(teamItem.team_name)}
                                                                                                            </span>
                                                                                                        <div className="cell-block contest-details-right">
                                                                                                            {
                                                                                                                Constants.SELECTED_GAMET == Constants.GameType.DFS && Utilities.getMasterData().a_guru == '1' && teamItem.is_pl_team && teamItem.is_pl_team == '1' &&
                                                                                                                <LazyImage style={{ marginTop: -7 }} src={Images.PL_LOGO_SMALL} alt='' />
                                                                                                            }
                                                                                                             {
                                                                                                                (showBoosterErr || showBenchErr) &&
                                                                                                                <OverlayTrigger rootClose trigger={['click']} placement="bottom" overlay={
                                                                                                                    <Tooltip id="tooltip" className="tooltip-featured">
                                                                                                                        <strong>
                                                                                                                            {
                                                                                                                                (showBoosterErr && showBenchErr) ?
                                                                                                                                    AppLabels.ALERT_NO + AppLabels.SETUP_BENCH + AppLabels.ALERT_AND + AppLabels.APPLIED_BOOSTER + AppLabels.FOR_THIS_TEAM
                                                                                                                                    :
                                                                                                                                    showBoosterErr ?
                                                                                                                                        AppLabels.ALERT_NO + AppLabels.APPLIED_BOOSTER + AppLabels.FOR_THIS_TEAM
                                                                                                                                        :
                                                                                                                                        showBenchErr &&
                                                                                                                                        AppLabels.ALERT_NO + AppLabels.SETUP_BENCH + AppLabels.FOR_THIS_TEAM
                                                                                                                            }
                                                                                                                        </strong>
                                                                                                                    </Tooltip>
                                                                                                                }>
                                                                                                                    {Constants.AppSelectedSport != SportsIDs.rugby ? <i className='icon-warning noboot-warning-ic'></i> : <></>}

                                                                                                                </OverlayTrigger>
                                                                                                            }
                                                                                                            <i className='icon-edit-line' onClick={() => openLineup(isMultiDfs,item, item, teamItem, true, Constants.CONTEST_UPCOMING)} />
                                                                                                            {
                                                                                                                (Constants.SELECTED_GAMET != Constants.GameType.Free2Play) ?
                                                                                                                    <>
                                                                                                                        {
                                                                                                                            <a href onClick={(e) => this.isShowSwitchTeam(item, childItem) ? this.redirectToSwitchTeam(item, childItem, teamItem, e, idx.toString()) : null}>
                                                                                                                                <i className={`icon-switch-ic ${!this.isShowSwitchTeam(item, childItem) ? 'dissabled' : ''}`}></i>
                                                                                                                            </a>
                                                                                                                        }
                                                                                                                    </>
                                                                                                                    : ''
                                                                                                            }
                                                                                                            
                                                                                                            {
                                                                                                                showMore &&
                                                                                                                <Dropdown id="dropdown-custom-1" className="more-option-dp">
                                                                                                                    <Dropdown.Toggle>
                                                                                                                        <i className="icon-two-dots"></i>
                                                                                                                    </Dropdown.Toggle>
                                                                                                                    <Dropdown.Menu className="super-colors">
                                                                                                                        {
                                                                                                                            showBench &&
                                                                                                                            <MenuItem eventKey="1" onClick={() => goToBench(item, childItem, teamItem)}>
                                                                                                                                <i className="icon-bench-ic-my-team"></i>
                                                                                                                                <span className='fs8'>{AppLabels.BACKUPS}</span>
                                                                                                                            </MenuItem>
                                                                                                                        }
                                                                                                                        {
                                                                                                                            showBooster &&
                                                                                                                            <MenuItem eventKey="2" onClick={() => goToBoosterScreen(item, childItem, teamItem)}>
                                                                                                                                <i className="icon-booster"></i>
                                                                                                                                <span className='fs8'>
                                                                                                                                    {AppLabels.BOOSTERS}
                                                                                                                                </span>
                                                                                                                            </MenuItem>
                                                                                                                        }
                                                                                                                        {/* <MenuItem eventKey="3" className="visible-for-mobile" onClick={() => openLineup(item, childItem, teamItem, false, Constants.CONTEST_UPCOMING, false)}>
                                                                                                                            {
                                                                                                                                (item.is_tour_game != 1 || Constants.AppSelectedSport == SportsIDs.tennis) ?
                                                                                                                                    <i className="icon-ground" />
                                                                                                                                    :
                                                                                                                                    (Constants.AppSelectedSport == SportsIDs.golf ? <i className="icon-golf-bold" /> : <i className="icon-track" />)
                                                                                                                            }
                                                                                                                            <span className='fs8'>{AppLabels.VIEW}</span>
                                                                                                                        </MenuItem> */}
                                                                                                                        {/* <MenuItem eventKey="3" className="visible-for-desktop" onClick={() => openLineup(item, childItem, teamItem, false, Constants.CONTEST_UPCOMING, true)}>
                                                                                                                            <i className="icon-ground"></i>
                                                                                                                            <span className='fs8'>{AppLabels.VIEW}</span>
                                                                                                                        </MenuItem> */}
                                                                                                                    </Dropdown.Menu>
                                                                                                                </Dropdown>
                                                                                                            }
                                                                                                           
                                                                                                        </div>
                                                                                                    </div>
                                                                                                    {/* <div className='tgroup-row'  onClick={(e) => this.openFieldView(e, teamItem, childItem)}> */}
                                                                                                    <div className='tgroup-row'  onClick={() => openLineup(isMultiDfs,item, childItem, teamItem, false, Constants.CONTEST_UPCOMING, window.innerWidth > 991 ? true : false)}>
                                                                                                        <div className='tgroup'>
                                                                                                            {item.playerList && item.playerList.length > 1 && teamItem.c_id && <div className='cp-lf'>
                                                                                                                <LazyImage src={Utilities.playerJersyURL(item.playerList[1].jersey)} alt="" />
                                                                                                            </div>}
                                                                                                            <div className='cp-rt'>
                                                                                                                {teamItem.c_id && teamItem.c_id != '' && <span className={`cp-txt`}>{Constants.AppSelectedSport == SportsIDs.MOTORSPORTS ? "T" : "C"}</span>}
                                                                                                                {teamItem.c_id && <span className='cp-name'>{this.getPlayerName(item.playerList, teamItem.c_id)}</span>}
                                                                                                            </div>
                                                                                                        </div>
                                                                                                        <div className='tgroup'>
                                                                                                            {teamItem.vc_id && <div className='cp-lf'>
                                                                                                                <LazyImage src={Utilities.playerJersyURL(item.playerList[0].jersey)} alt="" />
                                                                                                            </div>}
                                                                                                            <div className='cp-rt'>
                                                                                                                {teamItem.vc_id && teamItem.vc_id != '' && <span className={`cp-txt `}>VC</span>}
                                                                                                                {teamItem.vc_id && <span className='cp-name'>{this.getPlayerName(item.playerList, teamItem.vc_id)}</span>}
                                                                                                            </div>
                                                                                                        </div>
                                                                                                    </div>
                                                                                                </div>
                                                                                            </div>
                                                                                        </li>
                                                                                    )
                                                                                })
                                                                            }
                                                                        </ul>
                                                                    }
                                                                    {this.state.activeKey === idx.toString() && this.isShowMoreTeams(childItem.teams) &&
                                                                        <div className='more-teams-ctr' onClick={() => { this.setState({ isShowMore: !this.state.isShowMore }) }}>
                                                                            <span>{this.state.isShowMore ? AppLabels.LessTeams : AppLabels.MoreTeams}</span>
                                                                            <i className={this.state.isShowMore ? 'icon-up-ar' : 'icon-down-ar'} />
                                                                        </div>}
                                                                </div>
                                                            );
                                                        })
                                                    }
                                                </>
                                            </>
                                        }
                                        
                                        {
                                            (this.state.loadingIndex === idx) &&
                                            <SkeletonTheme color={DARK_THEME_ENABLE ? "#161920" : null} highlightColor={DARK_THEME_ENABLE ? "#0E2739" : null}>
                                                <div className="contest-list m border shadow-none shimmer-border">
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
                                        }
                                    </div>
                                )
                            })
                        }
                    </>
                }
                <SwitchTeamModal mShow={this.state.showSwitchTeamModal} mHide={() => { this.setState({ showSwitchTeamModal: false }) }}
                    history={this.props.history}
                    refreshModal={() => {
                        this.setState({
                            activeKey: '',
                            showSwitchTeamModal: false,
                        }, () => {
                            this.props.refreshSwitchTeamModal()
                        })
                    }}
                    state={{ fixtureData: this.state.fixtureData, contestData: this.state.contestData, teamData: this.state.teamData, teamsList: this.state.teamList, isSecondInning: this.props.isSecIn, aadharData: this.props.aadharData }}
                />
                {this.state.sideView &&
                    <FieldViewRight
                        isFrom={this.state.isFrom}
                        isFromtab={this.state.isFromtab}
                        isFromUpcoming={true}
                        team={this.state.fieldViewRightData}
                        team_name={this.state.teamName}
                        rootDataItem={this.state.CollectionData}
                        rootitem={this.state.CollectionData}
                        resetIndex={1}
                        from={'MyContest'}
                        TeamMyContestData={this.state.fieldViewRightData}
                        isFromMyTeams={true}
                        sideViewHide={this.sideViewHide}
                        isSecIn={this.props.isSecIn}
                        history={this.props.history}
                        TotalSalary={100}
                    />
                }
            </div>
        )
    }

}
