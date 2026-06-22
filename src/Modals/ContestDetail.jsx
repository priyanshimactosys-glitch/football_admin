import React from 'react';
import ls from 'local-storage';
import { Modal, Tabs, Tab, Table, ProgressBar, Panel, Row, Alert, OverlayTrigger, Tooltip, Button } from 'react-bootstrap';
import Images from '../components/images';
import WSManager from "../WSHelper/WSManager";
import * as WSC from "../WSHelper/WSConstants";
import { AppLabels } from "../helper/AppLabels";
import { CommonLabels } from "../helper/AppLabels";
import InfiniteScroll from 'react-infinite-scroll-component';
import CountdownTimer from '../views/CountDownTimer';
import { Utilities, _Map, _filter, withRouter, IsGameTypeEnabled, _isEmpty, convertToTimestamp, isDateTimePast, _isUndefined, isResponsiveModule, formatEntryFee, updatePrizeDistribution } from '../Utilities/Utilities';
import * as Constants from "../helper/Constants";
import util from 'util';
import { SportsIDs } from "../JsonFiles";
import CollectionInfoModal from "../Modals/CollectionInfo";
import { getContestDetails, stockContestDetails, GetPFMyContestTeamCount, getSFUserContestJoinCount, getContestUserList, getStockContestUserList, getFixtureMiniLeague, getMiniLeagueDetails, getContestDetailsNetworkfantasy, getContestUserListNetworkfantasy, getUserContestJoinCountNetworkfantasy, getCollectionBooster, GetPFContestDetail, GetPFContestUsers, getUserContestJoinCount, getUserAadharDetail } from '../WSHelper/WSCallings';
import { MomentDateComponent } from '../Component/CustomComponent';
import { NoDataView } from '../Component/CustomComponent';
import FixtureDetail from "./FixtureDetail";
import { FtpPrizeComponent } from '../Component/FreeToPlayModule';
import BoosterContestDetail from 'DFS/Component/Booster/BoosterContestDetail';
import LazyImage from 'LazyImage';
import { ShareContestModal } from 'Modals';
import { Trans } from 'react-i18next';
var masterDataResponse = null;
var fantasyListArray = null;
var selectedSportsVar = null;
var isTimerOver = false;
var globalThis = null;
var hasMore = false;
const isLeftHeader = true;
class ContestDetailModal extends React.Component {
    constructor(props, context) {
        super(props, context);
        this.state = {
            prizeList: [],
            ContestDetail: "",
            merchandiseList: [],
            MiniLeagueList: [],
            miniLeagueprizeList: [],
            miniLeagueMerchandiseList: [],
            bonus_scoring_rules: [],
            normal_scoring_rules: [],
            strike_scoring_rules: [],
            economy_scoring_rules: [],
            pitching_scoring_rules: [],
            hitting_scoring_rules: [],
            prizeDistributionDetail: [],
            isMiniLeaguePrize: '',
            MiniLeagueData: '',
            userList: [],
            playerCount: 0,
            joinBtnVisibility: false,
            isLoading: false,
            limit: 20,
            sportsSelected: Constants.AppSelectedSport,
            userJoinCount: WSManager.loggedIn() ? -1 : 0,
            contestStatus: this.props.contestStatus,
            showCollectionInfo: false,
            total_user_joined: this.props.OpenContestDetailFor ? this.props.OpenContestDetailFor.total_user_joined : 0,
            page_no: 1,
            maxcurrentStatus: true,
            season_game_uid: '',
            showError: false,
            isPrivateContest: 0,
            showMaxToggle: true,
            activeSTIDx: this.props.activeTabIndex && this.props.activeTabIndex != '' ? this.props.activeTabIndex : 1,
            isXPEnable: Utilities.getMasterData().allow_tp == 0 && Utilities.getMasterData().a_coin == '1' && Utilities.getMasterData().a_xp_point == '1' ? true : false,
            stockFRules: {
                daily: [
                    AppLabels.STOCK_DR1,
                    AppLabels.STOCK_DR2,
                    AppLabels.STOCK_DR3,
                    AppLabels.STOCK_DR4,
                    AppLabels.STOCK_DR5
                ]
            },
            fixtureBoosterList: [],
            newPrizeDistributionList: [],
            isPickFantasy: false,
            bn_state: localStorage.getItem('banned_on'),
            geoPlayFree: localStorage.getItem('geoPlayFree'),
            c_vc: {},
            max_player_per_team: 0,
            team_player_count: 0,
            storedDataPrizeDistribution: [],
            showBox: false,
            hasOriginalMax: false
        };
    }
    convertIntoWhole = (x) => {
        var no = Math.round(x)
        return no;
    }
    ShowProgressBar = (join, total) => {
        return join * 100 / total;
    }
    gPlusDistributionList = (contestDetail, maxcurrentStatus) => {
        const plus_config = this.hanleJsonParser(contestDetail.plus_config);
        const parsedDistribution = this.hanleJsonParser(contestDetail.prize_distibution_detail);
        const topWinnerCount = Object.keys(plus_config.top_winners || {}).length;
        const updatedDistribution = parsedDistribution.map((item, index) => ({
            ...item,
            isPrize: index < topWinnerCount
        }));
        if (contestDetail.guaranteed_prize == '4' && maxcurrentStatus) {
            if (contestDetail.total_user_joined <= Number(plus_config.g_winner_limit)) {
                this.setState({ newPrizeDistributionList: updatedDistribution, storedDataPrizeDistribution: updatedDistribution });
            } else {
                this.setState({
                    newPrizeDistributionList: updatePrizeDistribution(
                        contestDetail.prize_distibution_detail,
                        contestDetail.plus_config,
                        contestDetail.total_user_joined,
                        contestDetail.entry_fee
                    ),
                    storedDataPrizeDistribution: updatePrizeDistribution(
                        contestDetail.prize_distibution_detail,
                        contestDetail.plus_config,
                        contestDetail.total_user_joined,
                        contestDetail.entry_fee
                    )
                }, () => {
                    const anyHasOriginalMax = this.state.storedDataPrizeDistribution.some(item => item.original_max);
                    this.setState({
                        hasOriginalMax: anyHasOriginalMax,
                    });
                });
            }
        } else if (contestDetail.guaranteed_prize == '4' && !maxcurrentStatus) {
            this.setState({
                newPrizeDistributionList: updatePrizeDistribution(
                    contestDetail.prize_distibution_detail,
                    contestDetail.plus_config,
                    plus_config.max_size,
                    contestDetail.entry_fee
                )
            });
        }
    }
    isMaximumSelected = (isSelected) => {
        this.setState({ maxcurrentStatus: isSelected }, () => {
            if (this.state.ContestDetail.guaranteed_prize == '4') {
                this.gPlusDistributionList(this.state.ContestDetail, this.state.maxcurrentStatus);
            }
            if (this.state.ContestDetail.guaranteed_prize == '1' && (this.state.ContestDetail.is_tie_breaker == '0' || this.state.ContestDetail.is_tie_breaker == '1')) {
                if (this.state.maxcurrentStatus) {
                    this.setState({ newPrizeDistributionList: this.state.isPickFantasy ? this.hanleJsonParser(this.state.ContestDetail.prize_distibution_detail) : this.hanleJsonParser(this.state.ContestDetail.prize_distibution_detail) })
                }
                else {
                    this.setState({ newPrizeDistributionList: this.state.isPickFantasy ? this.hanleJsonParser(this.state.ContestDetail.current_prize) : this.state.ContestDetail.current_prize })
                }
            }
            if (this.state.ContestDetail.guaranteed_prize == '0' && (this.state.ContestDetail.is_tie_breaker == '0' || this.state.ContestDetail.is_tie_breaker == '1')) {
                if (this.state.maxcurrentStatus) {
                    this.setState({ newPrizeDistributionList: this.state.isPickFantasy ? this.hanleJsonParser(this.state.ContestDetail.prize_distibution_detail) : this.hanleJsonParser(this.state.ContestDetail.prize_distibution_detail) })
                }
                else {
                    this.setState({ newPrizeDistributionList: this.state.isPickFantasy ? this.hanleJsonParser(this.state.ContestDetail.current_prize) : this.state.ContestDetail.current_prize })
                }
            }
            if (this.state.ContestDetail.guaranteed_prize == '3' && (this.state.ContestDetail.is_tie_breaker == '0' || this.state.ContestDetail.is_tie_breaker == '1')) {
                if (this.state.maxcurrentStatus) {
                    this.setState({ newPrizeDistributionList: this.state.isPickFantasy ? this.hanleJsonParser(this.state.ContestDetail.prize_distibution_detail) : this.hanleJsonParser(this.state.ContestDetail.prize_distibution_detail) })
                }
                else {
                    this.setState({ newPrizeDistributionList: this.state.ContestDetail.current_prize })
                }
            }
        });
    }
    CollectionInfoShow = (event) => {
        event.stopPropagation();
        this.setState({
            showCollectionInfo: true
        }, () => {
        });
    }
    CollectionInfoHide = () => {
        this.setState({
            showCollectionInfo: false,
        });
    }
    componentDidMount() {
        globalThis = this;
        if (this.state.contestStatus == Constants.CONTEST_LIVE || this.state.contestStatus == Constants.CONTEST_COMPLETED) {
            this.isMaximumSelected(false)
        }
        this.ContestDetail(this.props.OpenContestDetailFor);
        this.getMasterDataFromLS();
        if (Constants.SELECTED_GAMET == Constants.GameType.PickFantasy) {
            this.setState({
                isPickFantasy: true
            })
        }
        if (Constants.SELECTED_GAMET == Constants.GameType.Free2Play) {
            this.props.LobyyData.season_ids && this.getFixtureMiniLeagueApi();
        }
        const today = new Date().toDateString();
        const dismissedDate = localStorage.getItem('gplus_dismissed_date');
        if (dismissedDate != today) {
            this.setState({
                showBox: true
            });
        }
    }

    handleClose = () => {
        const today = new Date().toDateString();
        localStorage.setItem('gplus_dismissed_date', today);
        this.setState({ showBox: false });
    };
    getMasterDataFromLS() {
        selectedSportsVar = Constants.AppSelectedSport;
        masterDataResponse = Utilities.getMasterData()
        if (masterDataResponse && masterDataResponse != null) {
            fantasyListArray = masterDataResponse.fantasy_list;
            for (var obj of fantasyListArray) {
                if (selectedSportsVar == obj.sports_id) {
                    this.setState({
                        playerCount: obj.team_player_count
                    })
                    break;
                }
            }
        }
    }
    ContestDetail = async (data) => {
        var param = {
            "contest_id": data && data.contest_id,
        }
        if (Constants.SELECTED_GAMET == Constants.GameType.PickFantasy) {
            param['season_id'] = data.season_id
        }
        this.setState({ isLoading: true })
        let isDFSMulti = Constants.SELECTED_GAMET == Constants.GameType.DFS && Utilities.getMasterData().dfs_multi == 1 && this.props.LobyyData.season_game_count > 1 ? true : false
        let isNetworkGame = this.props.OpenContestDetailFor && this.props.OpenContestDetailFor.is_network_contest && this.props.OpenContestDetailFor.is_network_contest == 1 ? true : false
        var apiResponseData = await (
            (isNetworkGame) ? getContestDetailsNetworkfantasy(param) :
                (Constants.SELECTED_GAMET == Constants.GameType.MultiGame || isDFSMulti) ?
                    getContestDetails(param) :
                    this.props.isStockF ?
                        stockContestDetails(param) :
                        (Constants.SELECTED_GAMET == Constants.GameType.PickFantasy) ? GetPFContestDetail(param) : getContestDetails(param)
        );

        let api_response_data = apiResponseData;

        if (api_response_data.match) {
            const { match, current_prize, ..._apiResponseData } = apiResponseData
            let match_list = match.map((item) => {
                item.game_starts_in = convertToTimestamp(api_response_data.scheduled_date)
                return item
            })
            api_response_data = { ..._apiResponseData, match_list, current_prize: this.hanleJsonParser(current_prize) }
        }
        if (api_response_data) {
            if (this.props.isStockF) {
                api_response_data = api_response_data.data;
                api_response_data['season_scheduled_date'] = api_response_data.scheduled_date;
                api_response_data['collection_master_id'] = api_response_data.collection_id;
            }
            if (Constants.SELECTED_GAMET == Constants.GameType.PickFantasy) {
                api_response_data = api_response_data.data;
            }
            this.setState({ isLoading: false })
            if (!isNetworkGame && Constants.SELECTED_GAMET == Constants.GameType.DFS && api_response_data.is_booster && api_response_data.is_booster == '1' && !this.props.isSecIn) {
                this.getBoosterCollection(api_response_data)
            }
            let normal_scoring_rules = [];
            let bonus_scoring_rules = [];
            let strike_scoring_rules = [];
            let economy_scoring_rules = [];
            let pitching_scoring_rules = [];
            let hitting_scoring_rules = [];
            _Map(api_response_data.scoring_rules, (o) => {
                let masterSID = o.master_scoring_category_id;
                if (masterSID === '14' || masterSID === '18' ||
                    masterSID === '19' || masterSID === '20' ||
                    masterSID === '23' || masterSID === '24' ||
                    masterSID === '25' || masterSID === '27' ||
                    masterSID === '28' || masterSID === '29' || masterSID === '30' || masterSID === '31' || masterSID === '32' || masterSID === '34' || masterSID === '33') {
                    normal_scoring_rules.push(o)
                } else if (masterSID === '15' || masterSID === '26') {
                    bonus_scoring_rules.push(o)
                } else if (masterSID === '17') {
                    strike_scoring_rules.push(o)
                } else if (masterSID === '16') {
                    economy_scoring_rules.push(o)
                } else if (masterSID === '21') {
                    pitching_scoring_rules.push(o)
                } else if (masterSID === '22') {
                    hitting_scoring_rules.push(o)
                }
            })

            if (this.props.isSecIn && api_response_data['2nd_inning_date']) {
                api_response_data['game_starts_in'] = new Date(Utilities.getUtcToLocal(api_response_data['2nd_inning_date'])).getTime()
            }



            this.setState({
                c_vc: api_response_data.c_vc || {},
                season_game_uid: api_response_data.season_game_uid,
                ContestDetail: api_response_data,
                normal_scoring_rules: normal_scoring_rules,
                bonus_scoring_rules: bonus_scoring_rules,
                strike_scoring_rules: strike_scoring_rules,
                economy_scoring_rules: economy_scoring_rules,
                pitching_scoring_rules: pitching_scoring_rules,
                hitting_scoring_rules: hitting_scoring_rules,
                prizeDistributionDetail: this.state.isPickFantasy ? this.hanleJsonParser(api_response_data.prize_distibution_detail) : this.hanleJsonParser(api_response_data.prize_distibution_detail),
                prizeList: this.state.isPickFantasy ? this.hanleJsonParser(api_response_data.prize_distibution_detail) : this.hanleJsonParser(api_response_data.prize_distibution_detail),
                merchandiseList: api_response_data.merchandise,
                isPrivateContest: api_response_data.is_private || 0,
                max_player_per_team: api_response_data.max_player_per_team,
                team_player_count: api_response_data.team_player_count
            }, () => {
                if (api_response_data.guaranteed_prize == '4') {
                    this.gPlusDistributionList(api_response_data, this.state.maxcurrentStatus);
                } else if (api_response_data.guaranteed_prize == '1' && (api_response_data.is_tie_breaker == '0' || api_response_data.is_tie_breaker == '1')) {
                    if (this.state.contestStatus == Constants.CONTEST_UPCOMING || this.state.contestStatus == undefined) {
                        this.setState({ maxcurrentStatus: true, newPrizeDistributionList: this.state.isPickFantasy ? this.hanleJsonParser(api_response_data.prize_distibution_detail) : this.hanleJsonParser(api_response_data.prize_distibution_detail) })
                    }
                    else {
                        this.setState({ maxcurrentStatus: false, newPrizeDistributionList: this.state.isPickFantasy ? this.hanleJsonParser(api_response_data.current_prize) : this.hanleJsonParser(api_response_data.current_prize) })
                    }
                }
                else if (api_response_data.guaranteed_prize == '2' && (api_response_data.is_tie_breaker == '1' || api_response_data.is_tie_breaker == '1')) {
                    this.setState({ maxcurrentStatus: true, newPrizeDistributionList: this.state.isPickFantasy ? this.hanleJsonParser(api_response_data.prize_distibution_detail) : this.hanleJsonParser(api_response_data.prize_distibution_detail) }, () => {
                    })
                }
                else if (api_response_data.guaranteed_prize == '2' && (api_response_data.is_tie_breaker == '0' || api_response_data.is_tie_breaker == '1')) {
                    this.setState({ maxcurrentStatus: true, newPrizeDistributionList: this.state.isPickFantasy ? this.hanleJsonParser(api_response_data.prize_distibution_detail) : this.hanleJsonParser(api_response_data.prize_distibution_detail) })
                }
                else if (api_response_data.guaranteed_prize == '0' && (api_response_data.is_tie_breaker == '0' || api_response_data.is_tie_breaker == '1')) {
                    if (this.state.contestStatus == Constants.CONTEST_UPCOMING || this.state.contestStatus == undefined) {
                        this.setState({ maxcurrentStatus: true, newPrizeDistributionList: this.state.isPickFantasy ? this.hanleJsonParser(api_response_data.prize_distibution_detail) : this.hanleJsonParser(api_response_data.prize_distibution_detail) })
                    }
                    else {
                        this.setState({ maxcurrentStatus: false, newPrizeDistributionList: this.state.isPickFantasy ? this.hanleJsonParser(api_response_data.current_prize) : api_response_data.current_prize }, () => {
                        })
                    }
                }
                else if (api_response_data.guaranteed_prize == '3' && (api_response_data.is_tie_breaker == '0' || api_response_data.is_tie_breaker == '1')) {
                    if (this.state.contestStatus == Constants.CONTEST_UPCOMING || this.state.contestStatus == undefined) {
                        this.setState({ maxcurrentStatus: true, newPrizeDistributionList: this.state.isPickFantasy ? this.hanleJsonParser(api_response_data.prize_distibution_detail) : this.hanleJsonParser(api_response_data.prize_distibution_detail) })
                    }
                    else {
                        this.setState({ maxcurrentStatus: false, newPrizeDistributionList: this.state.isPickFantasy ? this.hanleJsonParser(api_response_data.current_prize) : api_response_data.current_prize }, () => {
                        })
                    }
                }
                !this.props.LobyyData.season_ids && Constants.SELECTED_GAMET == Constants.GameType.Free2Play &&
                    this.getFixtureMiniLeagueApi();
                let prizeDisArray = this.state.isPickFantasy ? this.hanleJsonParser(api_response_data.prize_distibution_detail) : this.hanleJsonParser(api_response_data.prize_distibution_detail);
                let prizeListVar = _filter(prizeDisArray, (o) => {
                    return o.max_value != o.min_value;
                })
                let showMaxToggle = (isDateTimePast(api_response_data.season_scheduled_date)) ? false : (prizeListVar && prizeListVar.length > 0);
                this.setState({
                    showMaxToggle: showMaxToggle,
                })
                if (this.state.activeSTIDx == 3 && api_response_data.total_user_joined > 0) {
                    this.getUserList(this.props.OpenContestDetailFor, 1);
                }
            })
            if (api_response_data.sports_id) {
                ls.set('selectedSports', api_response_data.sports_id);
            }
            if (WSManager.loggedIn() && this.state.contestStatus !== 1 && this.state.contestStatus !== 2) {
                if (this.props.fromLeagueCode) {
                    this.getUserJoinCount(data);
                }
                else {
                    if (this.state.ContestDetail && (this.state.ContestDetail.total_user_joined != this.state.ContestDetail.size))
                        this.getUserJoinCount(data);
                }
            }
            else {
                this.setState({
                    joinBtnVisibility: (this.state.contestStatus !== 1 && this.state.contestStatus !== 2)
                })
            }
        }
    }
    getFixtureMiniLeagueApi = async () => {
        if (Constants.AppSelectedSport == null)
            return;
        let param = {
            "sports_id": Constants.AppSelectedSport,
            "season_game_uid": this.props.LobyyData.season_ids ? this.props.LobyyData.season_ids : this.state.season_game_uid
        }
        delete param.limit;
        var api_response_data = await getFixtureMiniLeague(param);
        if (api_response_data) {
            this.setState({
                MiniLeagueList: api_response_data.data
            }, () => {
                this.state.MiniLeagueList && this.state.MiniLeagueList.length == 1 &&
                    this.getMiniLeagueDetails(this.state.MiniLeagueList[0].mini_league_uid)
            })
        }
    }
    getMiniLeagueDetails = async (mini_league_uid) => {
        if (Constants.AppSelectedSport == null)
            return;
        let param = {
            "sports_id": Constants.AppSelectedSport,
            "mini_league_uid": mini_league_uid
        }
        delete param.limit;
        var api_response_data = await getMiniLeagueDetails(param);
        if (api_response_data) {
            this.setState({
                miniLeagueprizeList: this.state.isPickFantasy ? this.hanleJsonParser(api_response_data.data.prize_distibution_detail) : api_response_data.data.prize_distibution_detail,
                miniLeagueMerchandiseList: api_response_data.data.merchandise,
            })
        }
    }
    getUserJoinCount(data) {
        if (data.total_user_joined == 0) {
            this.setState({ userJoinCount: 0 }, () =>
                this.getIsTimerOver(this.state.ContestDetail))
        }
        else {
            if (Constants.SELECTED_GAMET == Constants.GameType.PickFantasy) {
                var param = {
                    "season_id": data.season_id,
                }
            }
            else {
                var param = {
                    "contest_id": data.contest_id,
                }
            }
            this.setState({ isLoading: true })
            if (this.props.OpenContestDetailFor && this.props.OpenContestDetailFor.is_network_contest && this.props.OpenContestDetailFor.is_network_contest == 1) {
                getUserContestJoinCountNetworkfantasy(param).then((responseJson) => {
                    this.setState({ isLoading: false })
                    if (responseJson.response_code == WSC.successCode) {
                        this.setState({ userJoinCount: responseJson.data.user_joined_count }, () =>
                            this.getIsTimerOver(this.state.ContestDetail))
                    }
                })
            }
            else {
                if (Constants.SELECTED_GAMET == Constants.GameType.PickFantasy) {
                    let apiV = GetPFMyContestTeamCount
                    apiV(param).then((responseJson) => {
                        this.setState({ isLoading: false })
                        if (responseJson.response_code == WSC.successCode) {
                            this.setState({ userJoinCount: responseJson.data && responseJson.data.contest_count ? responseJson.data.contest_count : 0 }, () =>
                                this.getIsTimerOver(this.state.ContestDetail))
                        }
                    })
                }
                else {
                    let apiV = this.props.isStockF ? getSFUserContestJoinCount : getUserContestJoinCount
                    apiV(param).then((responseJson) => {
                        this.setState({ isLoading: false })
                        if (responseJson.response_code == WSC.successCode) {
                            this.setState({ userJoinCount: responseJson.data.user_joined_count }, () =>
                                this.getIsTimerOver(this.state.ContestDetail))
                        }
                    })
                }
            }
        }
    }
    getUserList(data = {}, page_no = 1) {
        var param = {
            "contest_id": data.contest_id,
            ...(Constants.SELECTED_GAMET == Constants.GameType.DFS ? { "page": page_no, "limit": this.state.limit } : { "page_no": page_no, "page_size": this.state.limit })
        }
        let IsNetworkFantasy = this.props.OpenContestDetailFor && this.props.OpenContestDetailFor.is_network_contest && this.props.OpenContestDetailFor.is_network_contest == 1;
        if (IsNetworkFantasy) {
            param['collection_master_id'] = data.network_collection_master_id
        }
        else if (this.props.isStockF) {
            param['collection_id'] = this.state.ContestDetail.collection_master_id || data.collection_master_id || data.collection_id
        }
        else if (Constants.SELECTED_GAMET == Constants.GameType.PickFantasy) {
            param['season_id'] = data.season_id
        }
        else {
            param['collection_master_id'] = data.collection_master_id
        }
        this.setState({ isLoadMoreLoaderShow: page_no > 1, isLoading: true })
        if (IsNetworkFantasy) {
            getContestUserListNetworkfantasy(param).then((responseJson) => {
                setTimeout(() => {
                    this.setState({ isLoading: false })
                }, 100);
                if (responseJson.response_code == WSC.successCode) {
                    let mergeList = [];
                    if (page_no == 1) {
                        mergeList = responseJson.data.users;
                        this.setState({ total_user_joined: responseJson.data.total_user_joined })
                    }
                    else {
                        mergeList = [...this.state.userList, ...responseJson.data.users]
                    }
                    hasMore = responseJson.data.users && responseJson.data.users.length === this.state.limit;
                    this.setState({ userList: mergeList, page_no: this.state.page_no + 1 })
                }
            })
        }
        else {
            let apiV = this.props.isStockF ? getStockContestUserList : Constants.SELECTED_GAMET == Constants.GameType.PickFantasy ? GetPFContestUsers : getContestUserList
            apiV(param).then((responseJson) => {
                setTimeout(() => {
                    this.setState({ isLoading: false })
                }, 100);
                if (responseJson.response_code == WSC.successCode) {
                    let mergeList = [];
                    let userRespData = responseJson.data.users ? responseJson.data.users : responseJson.data;
                    if (page_no == 1) {
                        mergeList = userRespData
                        this.setState({ total_user_joined: responseJson.data.users ? responseJson.data.users.length : responseJson.data.total_user_joined })
                    }
                    else {
                        mergeList = [...this.state.userList, ...userRespData]
                    }
                    hasMore = userRespData && userRespData.length === this.state.limit;
                    this.setState({ userList: mergeList, page_no: this.state.page_no + 1 })
                }
            })
        }
    }
    getWinnerCount(prizeDistributionDetail) {
        if (prizeDistributionDetail.length > 0) {
            if ((prizeDistributionDetail[prizeDistributionDetail.length - 1].max) > 1) {
                return prizeDistributionDetail[prizeDistributionDetail.length - 1].max + " " + AppLabels.WINNERS
            } else {
                return prizeDistributionDetail[prizeDistributionDetail.length - 1].max + " " + AppLabels.WINNER
            }
        }
    }
    joinGame() {
        this.props.history.push({ pathname: '/lineup' })
    }
    contestDetailBtnVisibility(contestDetailsState) {
        let totalUserJoined = parseInt(this.state.total_user_joined)
        let maxContestSize = parseInt(contestDetailsState.size)
        let userJoinedCount = this.state.userJoinCount;
        let multiLineupCount = parseInt(contestDetailsState.multiple_lineup)
        if (isTimerOver) {
            this.setState({
                joinBtnVisibility: false,
                showError: this.props.showPCError
            })
        } else {
            if (totalUserJoined >= maxContestSize) {
                this.setState({
                    joinBtnVisibility: false,
                    showError: this.props.showPCError
                })
            } else {
                if ((this.state.contestStatus && this.state.contestStatus == Constants.CONTEST_UPCOMING) || (this.state.ContestDetail.status == Constants.CONTEST_UPCOMING)) {
                    if ((multiLineupCount == 0 || multiLineupCount == 1) && userJoinedCount == 0) {
                        this.setState({
                            joinBtnVisibility: (this.state.contestStatus !== 1 && this.state.contestStatus !== 2),
                            showError: this.props.showPCError
                        })
                    } else if (multiLineupCount > 1 && (userJoinedCount < multiLineupCount)) {
                        this.setState({
                            joinBtnVisibility: (this.state.contestStatus !== 1 && this.state.contestStatus !== 2),
                            showError: this.props.showPCError
                        })
                    } else {
                        this.setState({
                            joinBtnVisibility: false,
                            showError: this.props.showPCError
                        })
                    }
                }
                else {
                    this.setState({
                        joinBtnVisibility: false,
                        showError: this.props.showPCError
                    })
                }
            }
        }
    }
    getIsTimerOver(contestDetailsState) {
        if (contestDetailsState.current_timestamp > contestDetailsState.game_starts_in) {
            isTimerOver = true;
        } else {
            isTimerOver = false;
        }
        this.contestDetailBtnVisibility(contestDetailsState)
    }
    onLoadMore = () => {
        if (!this.state.isLoading && hasMore)
            this.getUserList(this.props.OpenContestDetailFor, this.state.page_no);
    }
    ontabSelect = (tab) => {
        this.setState({
            activeSTIDx: tab
        })
        if (tab == 3 && this.state.ContestDetail.total_user_joined > 0) {
            this.getUserList(this.props.OpenContestDetailFor, 1);
        }
    }
    getContestPrizeDetails = (ContestDetail) => {
        this.setState({
            isMiniLeaguePrize: false,
        }, () => {
            this.props.history.push({
                pathname: '/all-prizes/' + "contestPrize" + "/" + false, state: {
                    LobyyData: this.state.LobyyData,
                    MiniLeagueData: ContestDetail,
                    isMiniLeaguePrize: this.state.isMiniLeaguePrize
                }
            })
        })
    }
    getPrizeDetail = (item, LobyyData) => {
        this.setState({
            isMiniLeaguePrize: true,
        }, () => {
            this.props.history.push({
                pathname: '/all-prizes/' + item.mini_league_uid + "/" + true, state: {
                    LobyyData: this.state.LobyyData,
                    MiniLeagueData: item,
                    isMiniLeaguePrize: this.state.isMiniLeaguePrize
                }
            })
        })
    }
    showPrivateContestError = () => {
        this.setState({
            showError: false
        }, () => {
            Utilities.showToast(AppLabels.ERROR_MSG, 5000);
        })
    }
    setCurrentMaxPrize = (minMaxValue, prizeItem) => {
        var finalPrize;
        var maxMini;

        if (this.state.ContestDetail.guaranteed_prize == "4") {
            const mainAmt = Number(prizeItem.amount).toFixed(2);
            finalPrize = Utilities.numberWithCommas(mainAmt);
        } else {
            if (prizeItem.prize_type == 2) {
                maxMini = prizeItem.max - prizeItem.min + 1;
                finalPrize = (Math.ceil(minMaxValue) / maxMini)
            } else {
                maxMini = prizeItem.max - prizeItem.min + 1;
                finalPrize = (Number(minMaxValue).toFixed(2) / maxMini)
            }
            finalPrize = finalPrize.toFixed(2);
            finalPrize = Utilities.numberWithCommas(finalPrize);
            if (prizeItem.prize_type == 3) {
                finalPrize = prizeItem.max_value
            }
        }
        return formatEntryFee(finalPrize);
    }
    getWinnerCounts(prizeList) {
        if (prizeList != '') {
            if ((prizeList[prizeList.length - 1].max) > 1) {
                return prizeList[prizeList.length - 1].max + " " + AppLabels.WINNERS
            } else {
                return prizeList[prizeList.length - 1].max + " " + AppLabels.WINNER
            }
        } else {
            return '0 Winner';
        }
    }
    getPrizeAmount = (prize_data) => {
        let prizeAmount = this.getWinCalculation(this.state.isPickFantasy ? this.hanleJsonParser(prize_data.prize_distibution_detail) : this.hanleJsonParser(prize_data));

        return (
            <React.Fragment>
                {
                    (prizeAmount.is_tie_breaker == 0 || prizeAmount.is_tie_breaker == 1) && prizeAmount.real > 0 ?
                        <span>
                            {AppLabels.WIN}{' '}
                            {Utilities.getMasterData().currency_code}
                            {Utilities.getPrizeInWordFormat(prizeAmount.real)}
                        </span>
                        : (prizeAmount.is_tie_breaker == 0 || prizeAmount.is_tie_breaker == 1) && prizeAmount.bonus > 0 ? <span>{AppLabels.WIN}{' '}<span className='bonus-txt'>B</span>{Utilities.numberWithCommas(parseFloat(prizeAmount.bonus).toFixed(0))}</span>
                            : (prizeAmount.is_tie_breaker == 0 || prizeAmount.is_tie_breaker == 1) && prizeAmount.point > 0 ? <span>
                                {AppLabels.WIN} {' '}
                                <LazyImage className="img-coin" alt='' src={Images.IC_COIN} width="10px" />
                                {Utilities.numberWithCommas(parseFloat(prizeAmount.point).toFixed(0))}</span>
                                : prizeAmount.merchandise != '' ? <span>{AppLabels.WIN} {prizeAmount.merchandise}</span> : <Trans>Practice Contest</Trans>
                }
            </React.Fragment>
        )
    }
    getPrizeAmountGPLus = (prize_data) => {
        let prizeAmount = this.getWinGPlusCalculation(prize_data);
        return (
            <React.Fragment>
                {
                    (prizeAmount.is_tie_breaker == 0 || prizeAmount.is_tie_breaker == 1) && prizeAmount.real > 0 ?
                        <span>
                            {Utilities.getMasterData().currency_code}
                            {Utilities.getPrizeInWordFormat(prizeAmount.real)}
                        </span>
                        : (prizeAmount.is_tie_breaker == 0 || prizeAmount.is_tie_breaker == 1) && prizeAmount.bonus > 0 ? <span><span className='bonus-txt'>B</span>{Utilities.numberWithCommas(parseFloat(prizeAmount.bonus).toFixed(0))}</span>
                            : (prizeAmount.is_tie_breaker == 0 || prizeAmount.is_tie_breaker == 1) && prizeAmount.point > 0 ? <span>
                                <LazyImage className="img-coin" alt='' src={Images.IC_COIN} width="10px" />
                                {Utilities.numberWithCommas(parseFloat(prizeAmount.point).toFixed(0))}</span>
                                : prizeAmount.merchandise != '' ? <span>{prizeAmount.merchandise}</span> : <Trans>Practice Contest</Trans>
                }
            </React.Fragment>
        )
    }

    getWinGPlusCalculation = (prize_data) => {
        let prizeAmount = {
            'real': 0,
            'bonus': 0,
            'point': 0,
            'is_tie_breaker': 0,
            'merchandise': ''
        };
        prize_data && prize_data.map(function (lObj) {
            let amount = 0;
            const baseAmount = parseFloat(lObj.amount) || 0;
            const min = parseInt(lObj.min, 10);
            const max = parseInt(lObj.max, 10);
            if (!isNaN(min) && !isNaN(max) && min !== max) {
                const count = max - min + 1;
                amount = baseAmount * count;
            } else {
                amount = baseAmount;
            }
            if (lObj.prize_type == 0) {
                prizeAmount['bonus'] += amount;
            } else if (lObj.prize_type == 2) {
                prizeAmount['point'] += amount;
            } else if (lObj.prize_type == 3) {
                prizeAmount['merchandise'] = lObj.max_value || lObj.amount;
            } else {
                prizeAmount['real'] += amount;
            }
        });

        return prizeAmount;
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

            if (lObj.prize_type == 0) {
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
    showNumberOfEntries = (size) => {
        size = Utilities.numberWithCommas(parseInt(size || '0'))
        return size
    }
    showUserProfile = () => {
        this.props.history.push({ pathname: '/my-profile' })
    }
    getBoosterCollection = async (CollectionData) => {
        let param = {
            "sports_id": Constants.AppSelectedSport,
            "collection_master_id": CollectionData.collection_master_id,
        }
        var api_response_data = await getCollectionBooster(param);
        if (api_response_data) {
            if (api_response_data && api_response_data.response_code == WSC.successCode) {
                this.setState({ fixtureBoosterList: api_response_data.data.booster })
            }
        }
    }
    showDoublerPts = (booster) => {
        return booster['2x']
    }
    geoValidate = (event, ContestDetail) => {
        let { bn_state } = this.state;
        let { profileShow } = this.props;
        if (bn_state == 1 || bn_state == 2) {
            if (ContestDetail.entry_fee > 0) {
                Utilities.bannedStateToast(bn_state)
            }
            else {
                this.aadharvalidateFunc(ContestDetail, profileShow)
            }
        }
        else {
            this.aadharvalidateFunc(ContestDetail, profileShow)
        }
    }
    aadharvalidateFunc = (ContestDetail, profileShow) => {
        let { onJoinBtnClick } = this.props;
        if (Utilities.getMasterData().a_aadhar == "1" && WSManager.loggedIn() && ContestDetail.entry_fee > 0) {
            if ((profileShow && profileShow.aadhar_status == "1") || (ContestDetail.entry_fee > 0)) {
                onJoinBtnClick(ContestDetail)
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
                        onJoinBtnClick(ContestDetail)
                    });
                }
            }
        }
        else {
            onJoinBtnClick(ContestDetail)
        }
    }
    aadharConfirmation(aadharData) {
        if (aadharData.aadhar_status == "0" && aadharData.aadhar_id != '0') {
            Utilities.showToast(AppLabels.VERIFICATION_PENDING_MSG, 3000);
            this.props.history.push({ pathname: '/aadhar-verification' })
        }
        else {
            Utilities.showToast(AppLabels.AADHAAR_NOT_UPDATED, 3000);
            this.props.history.push({ pathname: '/aadhar-verification' })
        }
    }
    renderTDSMsg = () => {
        let msg = AppLabels.TDS_TEXT.replace('31.2%', Utilities.getMasterData().allow_tds.percent + '%')
        return msg.replace('10000', Utilities.getMasterData().allow_tds.amt)
    }
    hanleJsonParser = (data) => {
        try {
            return JSON.parse(data)
        }
        catch {
            return data
        }
    }
    getPrizeForRank = (rank, _prize, isPrize, contest) => {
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
                            <div className="val"> {valuePerWinner > 0 ? <> <i className="icon-bonus" />   {this.formatPrizePool(contest.is_tie_breaker == 0 ? valuePerWinner : valuePerWinner)} </> : 'Glory awaits!'}</div>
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
    formatPrizePool(value) {
        if (typeof value !== 'number') {
            value = parseFloat(value);
        }
        
        const intVersion = Utilities.getMasterData().int_version;
        
        if (intVersion == '1') {
            // Use the same logic as getPrizeInWordFormat for int_version == 1
            if (value < 1e6) {
                return new Intl.NumberFormat('en-US').format(Math.round(value));
            }
            if (value < 1e9) {
                return `${new Intl.NumberFormat('en-US').format((value / 1e6).toFixed(2))} Million`;
            }
            return `${new Intl.NumberFormat('en-US').format((value / 1e9).toFixed(2))} Billion`;
        } else {
            // Keep the existing logic for other versions
            if (value >= 10000000) {
                const croreValue = value / 10000000;
                return croreValue % 1 === 0 ? `${croreValue.toFixed(0)} crore` : `${croreValue.toFixed(1)} crore`;
            } else if (value >= 100000) {
                const lakhValue = value / 100000;
                return lakhValue % 1 === 0 ? `${lakhValue.toFixed(0)} lakh` : `${lakhValue.toFixed(1)} lakh`;
            }
            return value % 1 === 0 ? `${value.toFixed(0)}` : `${value}`;
        }
    }
    handleJson = (data) => {
        try {
            return JSON.parse(data)
        } catch {
            return data
        }
    }
    getPrizePer = (contest) => {
        
        const prize_detail = this.handleJson(contest.prize_distibution_detail);
        let lastElement = prize_detail && prize_detail.slice(-1);
        let maxCount = lastElement && lastElement[0].max;
        const value = Number((maxCount * 100)) / Number(contest.size);
        let prizeAmount = this.getWinCalculation(prize_detail);
        const lastMaxValue = prize_detail.length > 0 ? prize_detail[prize_detail.length - 1].max : null;

        if (prizeAmount.real == 0 && prizeAmount.bonus == 0 && prizeAmount.point == 0 && prizeAmount.merchandise == '') {
            return null;
        }
        return (
            <>
                <div className='tool-wrp'>
                    <OverlayTrigger
                        placement='bottom'
                        overlay={<Tooltip id="tooltip" className="tooltip-featured phase5-tooltip percentage-tip">
                       {contest.guaranteed_prize == "4" ? <strong><Trans>Winners will increase when more teams join</Trans></strong> : <strong>{lastMaxValue} <Trans>teams win the contest</Trans></strong>}
                        </Tooltip>}>
                        <span className='cb-cash-txt win-percntg' onClick={(e) => e.stopPropagation()}>
                            {value.toFixed(0) > 0 ? (
                                <>
                                    <i className='icon-cup-f' />{' '}{value.toFixed(0)}%
                                </>
                            ) : null}
                        </span>
                    </OverlayTrigger>
                </div>

            </>
        );
    };
    getPrizePerGplus = (contest, gplusPrize) => {
        const prize_detail = gplusPrize;

        let lastElement = prize_detail && prize_detail.slice(-1);
        let maxCount = lastElement && lastElement[0].max;

        const joinedCount = Number(contest.total_user_joined);
        const value = (Number(maxCount) / joinedCount) * 100;
        let prizeAmount = this.getWinCalculation(prize_detail);
        const lastMaxValue = prize_detail.length > 0
            ? prize_detail[prize_detail.length - 1].max
            : null;

        if (
            prizeAmount.real == 0 &&
            prizeAmount.bonus == 0 &&
            prizeAmount.point == 0 &&
            prizeAmount.merchandise == ''
        ) {
            return null;
        }

        return (
            <div className='tool-wrp'>
                <OverlayTrigger
                    placement='bottom'
                    overlay={
                        <Tooltip id="tooltip" className="tooltip-featured phase5-tooltip percentage-tip">
                            <strong>{lastMaxValue} <Trans>teams win the contest</Trans></strong>
                        </Tooltip>
                    }
                >
                    <span className='cb-cash-txt win-percntg' onClick={(e) => e.stopPropagation()}>
                        {value.toFixed(0) > 0 ? (
                            <>
                                <i className='icon-cup-f' />{' '}{value.toFixed(0)}%
                            </>
                        ) : null}
                    </span>
                </OverlayTrigger>
            </div>
        );
    };

      showEntriesLeft = (contest, totalJoined, plusConfig) => {
          const contestFinalSize = (contest.guaranteed_prize == "4" && (Number(contest.size) <= Number(contest.total_user_joined))) ? plusConfig.max_size : contest.size;
          const spotsLeft = contestFinalSize - contest.total_user_joined;
          return spotsLeft ? Utilities.numberWithCommas(spotsLeft) : 0
      }

    renderContestView() {
        let data = this.props.fixturedContestData;
        let isPinned
        let isGroup
        let isRookie
        let merchandiseData
        let lineup_master_idArray
        let contest;
        if (data) {
            contest = this.props.fixturedContestData.contest;
            isPinned = this.props.fixturedContestData.isPinned;
            isGroup = this.props.fixturedContestData.isGroup;
            isRookie = this.props.fixturedContestData.isRookie;
            merchandiseData = this.props.fixturedContestData.merchandiseData;
            lineup_master_idArray = this.props.fixturedContestData.lineup_master_idArray;
        } else {
            data = this.props.LobyyData;
            contest = this.props.FixtureData;
        }
        contest = this.state.ContestDetail;
        merchandiseData = this.state.ContestDetail.merchandise;
        let remainingJoinCount = (contest.size || 0) - (contest.total_user_joined || 0);
        let lineupAryLength = lineup_master_idArray ? lineup_master_idArray.length : 0;
        let user_join_count = parseInt(contest.user_joined_count || 0);
        let ContestDisabled = lineup_master_idArray ? (lineupAryLength > 1 ? (lineupAryLength > remainingJoinCount || ((lineupAryLength + user_join_count) > contest.multiple_lineup) || contest.multiple_lineup <= 1) : false) : ((lineupAryLength + user_join_count) > contest.multiple_lineup) || contest.multiple_lineup <= 1;
        let user_data = ls.get('profile');
        let merChandise = merchandiseData && merchandiseData[0]
        const prizeData = (typeof contest.prize_distibution_detail === 'string') ? JSON.parse(contest.prize_distibution_detail) : contest.prize_distibution_detail;
        const isPrize = prizeData.some((item) => item.prize_type == 3)
        const updatePrize = contest.guaranteed_prize == '4' ? updatePrizeDistribution(
            contest.prize_distibution_detail,
            contest.plus_config,
            JSON.parse(contest.plus_config).max_size,
            contest.entry_fee
        ) : '';
        const renderPrizePool = () => {
            const isMorePrizePool = (contest && parseFloat(contest.entry_fee) > 0) && contest.guaranteed_prize == 1 && parseInt(contest.total_user_joined) >= parseInt(contest.minimum_size) && contest.currency_type == 1 && Utilities.getMasterData().a_free_to_play != 1 &&
                Utilities.getMasterData().coin_only == 0 && Utilities.getMasterData().a_coin == 0;
            const minPrizePool = parseFloat(contest.entry_fee) * parseFloat(contest.total_user_joined);
            const maxPrizePool = parseFloat(contest.entry_fee) * parseFloat(contest.size);
            if (isMorePrizePool && parseInt(minPrizePool) != parseInt(maxPrizePool)) {
                return <div className='contest-detail-win-prizepool'>
                    <div className='display-column'>
                        <span className='current-prize-pl-lbl dislay-r'>{AppLabels.CURRENT_PRIZE_POOL}
                            <OverlayTrigger trigger={['click']} placement="bottom" overlay={
                                <Tooltip id="tooltip" className="tooltip-featured">
                                    <span>{AppLabels.CURRENT_PRIZE_PULL_INFO_TEXT}</span>
                                </Tooltip>
                            }>
                                <i className="icon-info"></i>
                            </OverlayTrigger>
                        </span>
                        <span className='current-prize-pl-val'>{`${Utilities.getMasterData().currency_code}${Utilities.formatPrizePool(minPrizePool)}`}</span>
                    </div>
                    <div className='display-column fl-end'>
                        <span className='current-prize-pl-lbl'>{AppLabels.MAX_PRIZE_POOL}</span>
                        <span className='current-prize-pl-val'>{`${Utilities.getMasterData().currency_code}${Utilities.formatPrizePool(maxPrizePool)}`}</span>
                    </div>
                </div>
            } else {
                return (<div className="contest-heading">
                    <div className="featured-icon-wrap mobile-featured-icon" onClick={(e) => e.stopPropagation()} >
                        {
                            contest.is_confirmed == 1 && parseInt(contest.total_user_joined) >= parseInt(contest.minimum_size) &&
                            <OverlayTrigger trigger={['click']} placement="left" overlay={
                                <Tooltip id="tooltip" className="tooltip-featured">
                                    <strong>{AppLabels.CONFIRM_DESCRIPTION}</strong>
                                </Tooltip>
                            }>
                                <span className="featured-icon new-featured-icon conf-feat">
                                    {AppLabels.CONFIRMED}
                                </span>
                            </OverlayTrigger>
                        }
                    </div>
                    <div className={`prize-pool-view ${contest.guaranteed_prize == '4' ? "prize-pool-view-gPlus" : ""}`}>
                        <div className='d-flex align-items-center'>
                            {contest.guaranteed_prize != '1' && this.state.showTooltip ?
                                <OverlayTrigger rootClose trigger={['click']} placement="bottom" overlay={
                                    <Tooltip id="tooltip" className={`tooltip-featured  ${!this.state.showTooltip ? " phase5-tooltip-scroll" : " phase5-tooltip prizepv-tip"}`}>
                                        <strong>{contest.guaranteed_prize == '2' ? AppLabels.GUARANTEED_DESCRIPTION : contest.guaranteed_prize == '3' ? <Trans>Prize Pool is subject to change based on spots filled.</Trans> : contest.guaranteed_prize == '4' ? <Trans>Prize pool, winners and total spots will increase when current spots are filled.</Trans> : ''}</strong>
                                    </Tooltip>
                                }>
                                    <span onClick={(e) => e.stopPropagation()}>
                                        {contest.guaranteed_prize != '1' &&
                                            <i className={(contest.guaranteed_prize == '2' || contest.guaranteed_prize == '4') ? "icon-guranteed-ic" : contest.guaranteed_prize == '3' ? 'icon-flexible-ic' : ''} />}
                                        {contest.guaranteed_prize == '2' ? <Trans>Guaranteed Prize Pool</Trans> : contest.guaranteed_prize == '3' ? <Trans>Flexible Prize Pool</Trans> : contest.guaranteed_prize == '4' ? <>{AppLabels.GUARANTEED} {" "} <span className='plus-tag'><Trans>plus⁺</Trans> </span><Trans>Prize Pool</Trans></> : <Trans>Prize Pool</Trans>}
                                    </span>
                                </OverlayTrigger>
                                :
                                <span onClick={(e) => e.stopPropagation()}>
                                    {contest.guaranteed_prize != '1' &&
                                        <i className={(contest.guaranteed_prize == '2' || contest.guaranteed_prize == '4') ? "icon-guranteed-ic" : contest.guaranteed_prize == '3' ? 'icon-flexible-ic' : ''} />}
                                    {contest.guaranteed_prize == '2' ? <Trans>Guaranteed Prize Pool</Trans> : contest.guaranteed_prize == '3' ? <Trans>Flexible Prize Pool</Trans> : contest.guaranteed_prize == '4' ? <>{AppLabels.GUARANTEED} {" "} <span className='plus-tag'><Trans>plus⁺</Trans></span> <Trans>Prize Pool</Trans></> : <Trans>Prize Pool</Trans>}
                                </span>
                            }
                        </div>
                        {contest.guaranteed_prize == '4' && <div className='guaranteed-max-prize-view'>
                            <i className='icon-flexible-ic' /> {AppLabels.MAX_PRIZE_POOL}
                        </div>}
                    </div>

                    <div className={`${contest.guaranteed_prize == '4' ? "prize-pool-view-gPlus" : ""}`}>
                        <h3 className={"win-type " + isResponsiveModule(1)}>
                            {
                                contest.contest_title ?
                                    <span className="position-relative merchndise-sec"><span className='contest-prize-spanable'>{contest.contest_title}
                                    </span>{this.state.hasOriginalMax && <i className='icon-gplus-arrow' />}
                                    </span>
                                    :
                                    <React.Fragment>
                                        <span className="position-relative merchndise-sec">
                                                <span>
                                                    <span className="prize-pool-text">
                                                        {this.getPrizeAmount(contest.prize_distibution_detail)}
                                                    </span> {this.state.hasOriginalMax && <i className='icon-gplus-arrow' />}
                                                </span>
                                        </span>
                                    </React.Fragment>
                            }
                            {contest.is_2nd_inning == 1 &&
                                <OverlayTrigger trigger={['hover']} placement="right" overlay={
                                    <Tooltip id="tooltip" >
                                        <strong>{AppLabels.SEC_INNING_CHANCES}</strong>
                                    </Tooltip>
                                }><div onClick={(e) => e.stopPropagation()} className='sec-inning-tooltip'>{AppLabels.SEC_INNING}</div></OverlayTrigger>}
                        </h3>
                        {contest.guaranteed_prize == '4' &&
                            <h3 className={"win-type " + isResponsiveModule(1)}>
                                <span className="position-relative merchndise-sec">
                                    <span>
                                        <span className="prize-pool-text">
                                            {this.getPrizeAmountGPLus(updatePrize)}
                                        </span>
                                    </span>
                                </span>
                            </h3>
                        }

                    </div>
                    {

                        <div className="text-small-italic mt3x">
                            {
                                this.state.activeContestTab == 1 &&
                                <>
                                    {(parseInt(contest.user_joined_count) > 0) && <span>{' '}{AppLabels.JOINED_WITH}{' '}<span className='team-name-style'>{contest.team_name} {(parseInt(contest.user_joined_count) > 1) ? (' + ' + ((parseInt(contest.user_joined_count) - 1))) + ' more' : ''}</span></span>}
                                </>
                            }
                        </div>
                    }
                </div>)
            }
        }
        const plusConfigs = contest.guaranteed_prize == "4" ? JSON.parse(contest.plus_config) : ''
        return (
            <div className={`contest-list contest-listing-list  ${isResponsiveModule(1)} ${isGroup ? ' contest-card-body' : ' position-relative'} ${isPinned ? ' pinned' : ''}${(contest.sponsor_logo && contest.sponsor_logo != null) ? ' contest-list-sponsor' : ''}`}>
                {contest.guaranteed_prize == "4" && this.state.showBox && <div className='guaranteed-plus-detail-container'>
                    <div className='guaranteed-plus-text'><Trans>This is a Guaranteed plus⁺ contest</Trans></div>
                    <div className={`prize-winner-text ${this.state.hasOriginalMax ? " prize-winner-text-success" : ""}`}>
                        {this.state.hasOriginalMax ? (
                            <Trans>Prizes and winners have increased as more users joined</Trans>
                        ) : (
                            <Trans>Prize pool, winners and total spots will increase when current spots are filled.</Trans>
                        )}
                    </div>

                    <div className="icon-close-gplus" onClick={this.handleClose}><i className='icon-close' /></div>
                </div>}
                <div className={"contest-list-header"}>
                    <div className={`contest-list-new-wraper ${isResponsiveModule(1)}`}>
                        <>
                            {renderPrizePool()}
                            <div className={"display-table"}>
                                {contest.show_progress_bar == "0" &&
                                    <div className='display-table-cell'>
                                        <div className='participatns-joined-tag  mt-2'>
                                            <i className='icon-parti-ic' /> {Utilities.numberWithCommas(parseFloat(contest.total_user_joined))} <Trans>Participant(s) joined</Trans>
                                        </div>
                                    </div>}
                                {contest.show_progress_bar == "1" && <div className={`progress-bar-default display-table-cell v-mid ${isPinned ? "pinned" : ""}`}
                                >
                                    <div clasName="progress-bar-value" >
                                        {
                                            <><span className="total-entries">{this.showEntriesLeft(contest, contest.total_user_joined ,plusConfigs)}{" " + AppLabels.SPOTS_LEFT}</span>
                                                <span className="min-entries">{Utilities.numberWithCommas((contest.guaranteed_prize == "4" && Number(contest.size) <= Number(contest.total_user_joined)) ? plusConfigs.max_size : contest.size)}{" " + AppLabels.SPOTS} </span></>
                                        }
                                    </div>
                                    <ProgressBar now={this.ShowProgressBar(contest.total_user_joined, contest.size)} className={parseInt(contest.total_user_joined) >= parseInt(contest.minimum_size) ? '' : 'danger-area'} />
                                </div>}
                                <div className="display-table-cell v-mid position-relative entry-criteria">
                                    {(!WSManager.loggedIn() || this.state.joinBtnVisibility) &&
                                        <Button className={"white-base btn-ent-mdl btnStyle btn-rounded mt-2" + (
                                            Constants.SELECTED_GAMET == Constants.GameType.StockPredict && !Utilities.minuteDiffValueStock({ date: this.state.ContestDetail ? this.state.ContestDetail.game_starts_in : '' }, -5) ? ' geo-disabled' : ' ') + (isRookie ? ' btn-rookie' : '') + (contest.currency_type == 2 ? ' coin-cont' : '')}
                                            bsStyle="primary"
                                            onClick={(e) => this.geoValidate(e, contest, ContestDisabled)}>
                                            {
                                                contest.entry_fee > 0 ?
                                                    <>
                                                        <span>{`${AppLabels.JOIN} `}</span>
                                                        {((contest.prize_type == 1 || contest.prize_type == 0 || contest.prize_type == 2) ?

                                                            <React.Fragment>
                                                                {
                                                                    (contest.currency_type == 2 || Utilities.getMasterData().a_free_to_play == 1) ?
                                                                        <LazyImage className="img-coin" alt='' src={Images.IC_COIN} />
                                                                        :
                                                                        <span>
                                                                            {Utilities.getMasterData().currency_code}
                                                                        </span>
                                                                }
                                                                {formatEntryFee(parseFloat(Number(contest.entry_fee)).toFixed(2))}
                                                            </React.Fragment>
                                                            :
                                                            <React.Fragment>
                                                                {
                                                                    (contest.currency_type == 2 || Utilities.getMasterData().a_free_to_play == 1) ?
                                                                        <LazyImage className="img-coin" alt='' src={Images.IC_COIN} />
                                                                        :
                                                                        <span>
                                                                            {Utilities.getMasterData().currency_code}
                                                                        </span>
                                                                }
                                                                {formatEntryFee(parseFloat(Number(contest.entry_fee)).toFixed(2))}
                                                                {/* {parseFloat(contest.entry_fee).toFixed(2)} */}
                                                            </React.Fragment>
                                                        )}
                                                    </>
                                                    : AppLabels.FREE
                                            }
                                        </Button>}
                                </div>
                            </div>
                        </>
                    </div>
                    <div className={`fter-content fter-content-contest ${isResponsiveModule(1)} ${contest.sponsor_logo && contest.sponsor_logo != null ? " fter-content-border" : ''} ${(contest && contest.prize_message) ? 'curve' : ''} ${(contest && contest.prize_message) ? 'curve' : ''}`}>
                        <div className='innr-flt'>
                            <div className='innr-flt-round'>
                                <div className='tool-wrp'>
                                <OverlayTrigger
                                    placement='bottom'
                                    overlay={<Tooltip id="tooltip" className="tooltip-featured phase5-tooltip"><span className='d-flex align-items-center'>First Prize = {' '}  {contest.guaranteed_prize == "4" && this.state.storedDataPrizeDistribution && this.state.storedDataPrizeDistribution.length > 0  ?
                                        <> 
                                            {this.state.storedDataPrizeDistribution[0].prize_type == "1" ? Utilities.getMasterData().currency_code : this.state.storedDataPrizeDistribution[0].prize_type == "0" ? "B" : this.state.storedDataPrizeDistribution[0].prize_type == "2" ? <LazyImage
                                                src={Images.IC_COIN}
                                                width="14px"
                                                height="14px"
                                            /> : ''}{Utilities.getPrizeInWordFormat(this.state.storedDataPrizeDistribution[0].amount)}
                                        </>
                                          : this.getPrizeForRank(1, contest.prize_distibution_detail, merChandise, isPrize, contest)}</span></Tooltip>}>
                                    <span className='rnk-tx' onClick={(e) => e.stopPropagation()}>
                                        <LazyImage src={Images.ICON_ST_IMG} alt="1st" className='icon-st-img' />
                                        {contest.guaranteed_prize == "4" && this.state.storedDataPrizeDistribution && this.state.storedDataPrizeDistribution.length > 0  ?
                                        <> 
                                            {this.state.storedDataPrizeDistribution[0].prize_type == "1" ? Utilities.getMasterData().currency_code : this.state.storedDataPrizeDistribution[0].prize_type == "0" ? "B" : this.state.storedDataPrizeDistribution[0].prize_type == "2" ? <LazyImage
                                                src={Images.IC_COIN}
                                                width="14px"
                                                height="14px"
                                            /> : ''}{Utilities.getPrizeInWordFormat(this.state.storedDataPrizeDistribution[0].amount)}
                                        </>
                                          : this.getPrizeForRank(1, contest.prize_distibution_detail, merChandise, isPrize, contest)}
                                    </span>
                                </OverlayTrigger>
                            </div>
                             {/* {(contest.guaranteed_prize == "4" && this.state.storedDataPrizeDistribution && this.state.storedDataPrizeDistribution.length > 0) && this.getPrizePerGplus(contest,this.state.storedDataPrizeDistribution)} */}
                             {
                                //contest.guaranteed_prize != "4" && 
                             this.getPrizePer(contest)}
                            {this.state.hasOriginalMax && <i className='icon-gplus-arrow' />}
                            </div>
                            <span>
                                {
                                    <div className='tool-wrp'>
                                        <OverlayTrigger
                                            placement='bottom'
                                            overlay={<Tooltip id="tooltip" className="tooltip-featured phase5-tooltip tmtip">Join with upto {contest.multiple_lineup} teams
                                            </Tooltip>}
                                        >
                                            <span className="multi-feat-txt" onClick={(e) => e.stopPropagation()}>
                                                {
                                                    contest.multiple_lineup > 1 ?
                                                        <>
                                                            <i className='icon-m-lineup-f' /> <span className='mlti-sc'>Upto {contest.multiple_lineup}</span>
                                                        </>
                                                        :
                                                        <>
                                                            <i className='icon-single-team' /> <span className='mlti-sc'>1 Team</span>
                                                        </>
                                                }
                                            </span>
                                        </OverlayTrigger>
                                    </div>
                                }
                            </span>
                            <>
                                {
                                    contest.max_bonus_allowed > 0 &&
                                    <div className='tool-wrp'>
                                        <OverlayTrigger
                                            placement='bottom'
                                            overlay={<Tooltip id="tooltip" className="tooltip-featured phase5-tooltip bonustip">{AppLabels.GET_UPTO_TEXT} {contest.max_bonus_allowed}%
                                            </Tooltip>}>
                                            <span className='cb-cash-txt' onClick={(e) => e.stopPropagation()}>
                                                <i className='icon-bonus-footer' />
                                                <span>{contest.max_bonus_allowed}%</span>
                                            </span>
                                        </OverlayTrigger>
                                    </div>
                                }
                            </>
                        </div>
                        <div className='right-site-rk'>
                            {contest.guaranteed_prize == "4" &&
                                <div className='total-max-prize-value' onClick={(e) => this.GPlusPopup(e, contest)}><i className='icon-flexible-ic' /> {this.getPrizeAmountGPLus(updatePrize)} <i className='icon-arrow-down-fill' /></div>

                            }
                            {
                                contest.guaranteed_prize == 2 && parseInt(contest.total_user_joined) >= parseInt(contest.minimum_size) &&
                                <OverlayTrigger rootClose trigger={['click']} placement="bottom" overlay={
                                    <Tooltip id="tooltip" className="tooltip-featured">
                                        <strong>{AppLabels.GUARANTEED_DESCRIPTION}</strong>
                                    </Tooltip>
                                }>
                                    <span className='cb-cash-txt' onClick={(e) => e.stopPropagation()}>
                                        <i className='icon-guarnted-f' />
                                        {AppLabels.GUARANTEED}
                                    </span>
                                </OverlayTrigger>
                            }
                        </div>
                    </div>
                </div>
                {
                    contest.group_id == '7' &&
                    <div className='private-contest-box'>
                        <div className='left-content'>
                            <span className='private-logo'>P</span>
                            <span className="box-text">{AppLabels.PRIVATE_CONTEST}</span>
                        </div>
                        <div className='creator-info'>
                            <span className="box-text">{AppLabels.YOU}</span>
                            <span className="img-wrp">
                                <LazyImage src={user_data.image ? Utilities.getThumbURL(user_data.image) : Images.DEFAULT_AVATAR} alt="" />
                            </span>
                        </div>
                    </div>
                }
            </div>
        );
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
    shareContest(shareContestEvent, FixturedContestItem) {
        if (WSManager.loggedIn()) {
            shareContestEvent.stopPropagation();
            this.setState({ showSharContestModal: true, FixtureData: FixturedContestItem })
        } else {
            this.goToSignup()
        }
    }
    getOrdinalSuffix = (i) => {
        const j = i % 10,
            k = i % 100;
        if (j === 1 && k !== 11) return i + "st";
        if (j === 2 && k !== 12) return i + "nd";
        if (j === 3 && k !== 13) return i + "rd";
        return i + "th";
    }

    renderTopPrizeRow = (prizeItem, idx) => (
        <tr key={idx} className={`winning-tbl ${(prizeItem.min <= 3 && prizeItem.min == prizeItem.max) ? 'topThree' : 'rangerank'}`}>
            <td className='rank-fz'>
                <div>
                    # {
                        prizeItem.min === prizeItem.max ? (
                            prizeItem.min
                        ) : (
                            <>
                                {prizeItem.min} - {' '}
                                <span className={`${(this.state.maxcurrentStatus && prizeItem.original_max) ? "lineThrogh-clas  " : ""} `}>
                                    {(this.state.maxcurrentStatus && prizeItem.original_max)
                                        ? prizeItem.original_max
                                        : prizeItem.max}
                                </span>
                            </>
                        )
                    }
                    {
                        (this.state.maxcurrentStatus && prizeItem.original_max)
                            ? ' ' + prizeItem.max
                            : ''
                    }
                </div>
                {/*   <div> # {" "}
                    {(prizeItem.min <= 3 && prizeItem.min == prizeItem.max) && <LazyImage src={Images.LEFT_LEAF_IC} alt='' className='leaf left-leafs' />}
                    {prizeItem.min == prizeItem.max ? prizeItem.min : `${prizeItem.min} - ${prizeItem.max}`}
                    {(prizeItem.min <= 3 && prizeItem.min == prizeItem.max) && <LazyImage src={Images.RIGHT_LEAF_IC} alt='' className='leaf right-leafs' />}
                </div> */}
            </td>
            <td>
                <div className='winning'>
                    {prizeItem.amount != 0 ? (
                        <>
                            {(this.state.maxcurrentStatus && prizeItem.original_amount) && <span className='lineThrogh-clas lineThrogh-clas-new'>
                                {prizeItem.prize_type == 0 && <span className="bonus-txt">B</span>}
                                {prizeItem.prize_type == 1 && <span className="bonus-txt">{Utilities.getMasterData().currency_code}</span>}
                                {prizeItem.prize_type == 2 && <span className="bonus-txt"><LazyImage className="coin-img" src={Images.IC_COIN} alt="" /></span>}
                                {Utilities.numberWithCommas(prizeItem.original_amount)}
                            </span>}
                            {' '}
                            <span className="contest-prizes">
                                {prizeItem.prize_type == 0 ? (
                                    <i style={{ display: "inlineBlock" }} className="icon-bonus"></i>
                                ) : prizeItem.prize_type == 1 || prizeItem.prize_type == 4 ? (
                                    <>{Utilities.getMasterData().currency_code}</>
                                ) : prizeItem.prize_type == 2 ? (
                                    <LazyImage
                                        style={{ position: "relative", top: "-1px" }}
                                        src={Images.IC_COIN}
                                        width="10px"
                                        height="10px"
                                    />
                                ) : (
                                    <></>
                                )}

                                {this.state.maxcurrentStatus ? this.setCurrentMaxPrize(prizeItem.max_value, prizeItem) : this.setCurrentMaxPrize(prizeItem.min_value, prizeItem)}
                            </span>
                            {/* {(this.state.maxcurrentStatus && prizeItem.original_amount) &&
                                <div className='incresed-text-view'><span>{this.getOrdinalSuffix(idx + 1)} <Trans>prize</Trans> </span><Trans>increased as more teams joined</Trans> <span><i className='icon-arrow-up-ic' /></span></div>
                            }
                            {(this.state.maxcurrentStatus && prizeItem.isPrize) && 
                                <div className='incresed-text-view'><strong>{this.getOrdinalSuffix(idx + 1)} <Trans>prize</Trans> </strong><Trans>will increase when the total spots increase</Trans> <i className='icon-arrow-up-ic' /></div>
                            } */}
                        </>
                    ) : (
                        <span className="contest-prizes">-</span>
                    )}
                </div>
            </td>
        </tr>
    );

    renderOtherPrizeRow = (prizeItem, idx) => {
        return (
            <tr key={idx} className='winning-tbl other-prize' style={{border: "none"}}>
                <td className='rank-fz'>
                    {/*  <div># {prizeItem.min === prizeItem.max ? prizeItem.min : `${prizeItem.min} - ${prizeItem.max}`}</div> */}

                    <div>
                        # {
                            prizeItem.min === prizeItem.max ? (
                                prizeItem.min
                            ) : (
                                <>
                                    {prizeItem.min} - {' '}
                                    <span className={`${(this.state.maxcurrentStatus && prizeItem.original_max) ? "lineThrogh-clas" : ""} `}>
                                        {(this.state.maxcurrentStatus && prizeItem.original_max)
                                            ? prizeItem.original_max
                                            : prizeItem.max}
                                    </span>
                                </>
                            )
                        }
                        {
                            (this.state.maxcurrentStatus && prizeItem.original_max)
                                ? ' ' + prizeItem.max
                                : ''
                        }
                    </div>
                </td>
                <td>
                    <div className='winning'>
                        {prizeItem.amount !== 0 ? (
                            <>
                                {(this.state.maxcurrentStatus && prizeItem.original_amount) ?
                                    <span className='lineThrogh-clas lineThrogh-clas-new'>
                                        {prizeItem.prize_type == 0 && <span className="bonus-txt">B</span>}
                                        {prizeItem.prize_type == 1 && <span className="bonus-txt">{Utilities.getMasterData().currency_code}</span>}
                                        {prizeItem.prize_type == 2 && <span className="bonus-txt"><LazyImage className="coin-img" src={Images.IC_COIN} alt="" /></span>}
                                        {Utilities.numberWithCommas(prizeItem.original_amount)}
                                    </span>
                                    : ""}
                                {' '}
                                <span className="contest-prizes">
                                    {prizeItem.prize_type == 0 && <span className="bonus-txt">B</span>}
                                    {prizeItem.prize_type == 1 && <span className="bonus-txt">{Utilities.getMasterData().currency_code}</span>}
                                    {prizeItem.prize_type == 2 && <span className="bonus-txt"><LazyImage className="coin-img" src={Images.IC_COIN} alt="" /></span>}
                                    {this.state.maxcurrentStatus ? this.setCurrentMaxPrize(prizeItem.max_value, prizeItem) : this.setCurrentMaxPrize(prizeItem.min_value, prizeItem)}
                                </span>
                                {/* {(this.state.maxcurrentStatus && prizeItem.original_amount) && <div className='incresed-text-view'><span>{this.getOrdinalSuffix(idx + 4)} <Trans>prize</Trans> </span><Trans>increased as more teams joined</Trans> <span><i className='icon-arrow-up-ic' /></span></div>}
                                 {(this.state.maxcurrentStatus && prizeItem.isPrize) && 
                                <div className='incresed-text-view'><strong>{this.getOrdinalSuffix(idx + 4)} <Trans>prize</Trans> </strong><Trans>will increase when the total spots increase</Trans> <i className='icon-arrow-up-ic' /></div>
                            } */}
                            </>
                        ) : (
                            <span className="contest-prizes">-</span>
                        )}
                    </div>
                </td>
            </tr>
        )

    }
    calculateRequiredUsers = () => {
        const { ContestDetail } = this.state;
        let prizeDataStr = ContestDetail.current_prize;
        const entryFee = parseFloat(ContestDetail.entry_fee);
        const siteRakePercent = parseFloat(ContestDetail.site_rake);

        try {
            const prizeList = Array.isArray(prizeDataStr)
                ? prizeDataStr
                : JSON.parse(prizeDataStr);

            if (!Array.isArray(prizeList) || prizeList.length === 0) return 0;

            const totalPrizeAmount = prizeList.reduce((acc, item) => {
                const maxVal = parseFloat(item.max_value);
                return acc + (isNaN(maxVal) ? 0 : maxVal);
            }, 0);

            if (isNaN(totalPrizeAmount) || isNaN(entryFee) || isNaN(siteRakePercent)) return 0;
            const requiredUsers = Math.ceil(
                totalPrizeAmount / (entryFee * (1 - siteRakePercent / 100))
            );
            const requiredUsersVal = parseFloat(requiredUsers) - parseFloat(ContestDetail.total_user_joined)

            return requiredUsersVal;
        } catch (error) {
            console.error("Invalid prize data", error);
            return 0;
        }
    };



    lastPrizeValue = (valType, valNum) => {
        const { ContestDetail } = this.state;
        let prizeDataStr =
            valType == "1"
                ? ContestDetail.prize_distibution_detail
                : ContestDetail.current_prize;
        if (!prizeDataStr) {
            return 0;
        }
        if (valNum == "1") {
            try {
                const prizeList = Array.isArray(prizeDataStr)
                    ? prizeDataStr
                    : JSON.parse(prizeDataStr);
                if (!Array.isArray(prizeList) || prizeList.length === 0) return 0;
                const lastPrizeObj = prizeList[prizeList.length - 1];
                const lastMaxValue = parseFloat(lastPrizeObj.min_value);
                if (isNaN(lastMaxValue)) return 0;
                return lastMaxValue;
            } catch (error) {
                return 0;
            }
        } else {
            try {
                const prizeList = Array.isArray(prizeDataStr)
                    ? prizeDataStr
                    : JSON.parse(prizeDataStr);
                if (!Array.isArray(prizeList) || prizeList.length === 0) return 0;
                const lastPrizeObj = prizeList[prizeList.length - 1];
                const lastMaxValue = parseFloat(lastPrizeObj.max_value);
                if (isNaN(lastMaxValue)) return 0;
                return lastMaxValue;
            } catch (error) {
                return 0;
            }
        }
    };


    GPlusPopup = (e, contest) => {
        let maximum_plus_prize = [];
        let guaranteed_plus_prize = [];

        if (contest.guaranteed_prize == '4') {
            const plus_config = JSON.parse(contest.plus_config || '{}');
            const g_winner_limit = Number(plus_config.g_winner_limit) || 0;
            const max_size = Number(plus_config.max_size) || 0;
            maximum_plus_prize = updatePrizeDistribution(
                contest.prize_distibution_detail,
                contest.plus_config,
                max_size,
                contest.entry_fee
            );
            if (Number(contest.total_user_joined) <= g_winner_limit) {
                guaranteed_plus_prize = this.hanleJsonParser(contest.prize_distibution_detail);
            } else {
                guaranteed_plus_prize = updatePrizeDistribution(
                    contest.prize_distibution_detail,
                    contest.plus_config,
                    contest.total_user_joined,
                    contest.entry_fee
                );
            }
        }
        contest.maximum_plus_prize = maximum_plus_prize;
        contest.guaranteed_plus_prize = guaranteed_plus_prize;
         this.setState({
            activeSTIDx: 1,
            showtab : true
        },() => this.props.IsContestDetailHide("gPlus",contest))

    //   this.props.IsContestDetailHide("gPlus",contest)
    }

    render() {
        const { IsContestDetailShow, IsContestDetailHide, isResponsive, LobyyData, OpenContestDetailFor } = this.props;
        const { ContestDetail, normal_scoring_rules, bonus_scoring_rules, economy_scoring_rules, pitching_scoring_rules, hitting_scoring_rules, strike_scoring_rules, prizeDistributionDetail, joinBtnVisibility, userList, sportsSelected, showCollectionInfo, showError, isPrivateContest, showMaxToggle, activeSTIDx, isXPEnable, newPrizeDistributionList, c_vc, max_player_per_team, team_player_count, showSharContestModal } = this.state;
        let dateformaturl = Utilities.getUtcToLocal(ContestDetail.season_scheduled_date);
        dateformaturl = new Date(dateformaturl);
        let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
        let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
        dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();
        let ref_url = '/lineup/' + ContestDetail.home + "-vs-" + ContestDetail.away + "-" + dateformaturl
        localStorage.setItem('referral_url', ref_url.toLowerCase())
        let lengthFixture = LobyyData.match_list ? LobyyData.match_list.length : 0
        let match_item = lengthFixture >= 1 ? LobyyData.match_list[0] : LobyyData
        let sponserImage = ContestDetail.sponsor_logo && ContestDetail.sponsor_logo != null ? ContestDetail.sponsor_logo : 0
        let miniLeagueListLengthStatus = this.state.MiniLeagueList && this.state.MiniLeagueList.length > 1 ? 2 : this.state.MiniLeagueList && this.state.MiniLeagueList.length == 1 ? 1 : 0
        var isPrivateEnable = process.env.REACT_APP_PRIVATE_CONTEST_WINNING_DISABLE == 1 ? 1 : 0;
        var showtab = isPrivateContest == 1 ? (process.env.REACT_APP_PRIVATE_CONTEST_WINNING_DISABLE == 1 ? false : true) : true;
        var MULTI_VALIDATION = Constants.SELECTED_GAMET == Constants.GameType.DFS && Utilities.getMasterData().dfs_multi == 1 ? (LobyyData.season_game_count > 1 ? 2 : 1) : 0;
        let user_data = ls.get('profile');
        if (this.props.isSecIn) {
            LobyyData['game_starts_in'] = ContestDetail.game_starts_in
        }
        let sfCat = LobyyData.category_id ? (LobyyData.category_id.toString() === "1" ? AppLabels.DAILY : LobyyData.category_id.toString() === "2" ? AppLabels.WEEKLY : AppLabels.MONTHLY) : '';
        let StockEndDate = this.props.isStockF ? (LobyyData && LobyyData.end_date ? LobyyData.end_date : ContestDetail && ContestDetail.end_date ? ContestDetail.end_date : '') : '';
        let StockSSDate = this.props.isStockF ? (LobyyData && LobyyData.season_scheduled_date ? LobyyData.season_scheduled_date : ContestDetail && ContestDetail.season_scheduled_date ? ContestDetail.season_scheduled_date : '') : '';
        let SCID = this.props.isStockF ? (LobyyData && LobyyData.category_id ? LobyyData.category_id : ContestDetail && ContestDetail.category_id ? ContestDetail.category_id : '') : ''
        if (Constants.SELECTED_GAMET == Constants.GameType.PickFantasy) {
            LobyyData['game_starts_in'] = JSON.parse(LobyyData.game_starts_in)
            LobyyData['season_scheduled_date'] = LobyyData.scheduled_date
        }
        let isPickFantasy = Constants.SELECTED_GAMET == Constants.GameType.PickFantasy ? true : false
        let onlyTitle = sportsSelected == SportsIDs.MOTORSPORTS || sportsSelected == SportsIDs.tennis || sportsSelected == SportsIDs.golf;
        let is_tour_game = ContestDetail.is_tour_game && (sportsSelected == SportsIDs.MOTORSPORTS || sportsSelected == SportsIDs.tennis);
        if (IsGameTypeEnabled("allow_dfs") && !_isEmpty(ContestDetail)) {
            LobyyData['match_list'] = ContestDetail.match_list
        }
        let isDFSMulti = Constants.SELECTED_GAMET == Constants.GameType.DFS && Utilities.getMasterData().dfs_multi == 1 && (ContestDetail && ContestDetail.season_game_count > 1) ? true : false
        const isTopThreeRange = (min, max) => {
            const m = Number(min);
            const n = Number(max);
            const validRanges = [
                [1, 1], [2, 2], [3, 3],
                [1, 2], [1, 3], [2, 3],
            ];
            return validRanges.some(([a, b]) => m === a && n === b);
        };
        const topThreePrizes = newPrizeDistributionList
            .filter(prizeItem => isTopThreeRange(prizeItem.min, prizeItem.max))
            .sort((a, b) => Number(a.min) - Number(b.min))
            .map((prizeItem, idx) => (
                <>
                    {this.renderTopPrizeRow(prizeItem, idx)}
                    {(this.state.maxcurrentStatus && (prizeItem.original_amount || prizeItem.isPrize)) && (
                        <tr>
                            <td colSpan="2" className='p-0 pb-2'>
                                {this.state.maxcurrentStatus && prizeItem.original_amount && (
                                    <div className='incresed-text-view'>
                                        <span>{this.getOrdinalSuffix(idx + 1)} <Trans>prize</Trans> </span>
                                        <Trans>increased as more teams joined</Trans>{" "}
                                        <span><i className='icon-arrow-up-ic' /></span>
                                    </div>
                                )}

                                {this.state.maxcurrentStatus && prizeItem.isPrize && (
                                    <div className='incresed-text-view'>
                                        <span className='text-bold-view'>{this.getOrdinalSuffix(idx + 1)} <Trans>prize</Trans> </span>
                                        <Trans>will increase when the total spots increase</Trans>{" "}
                                        <i className='icon-arrow-up-ic' />
                                    </div>
                                )}
                            </td>
                        </tr>
                    )}
                </>
            ))

        const otherPrizes = newPrizeDistributionList
    .filter(prizeItem => !isTopThreeRange(prizeItem.min, prizeItem.max))
    .sort((a, b) => Number(a.min) - Number(b.min))
    .map((prizeItem, idx) => (
        <>
            {this.renderOtherPrizeRow(prizeItem, idx)}
            {(this.state.maxcurrentStatus && (prizeItem.original_amount || prizeItem.isPrize)) && (
                <tr>
                    <td colSpan="2" className='pt-0'>
                        {this.state.maxcurrentStatus && prizeItem.original_amount && (
                            <div className='incresed-text-view'>
                                <span>{this.getOrdinalSuffix(idx + 4)} <Trans>prize</Trans> </span>
                                <Trans>increased as more teams joined</Trans> {" "}
                                <span><i className='icon-arrow-up-ic' /></span>
                            </div>
                        )}

                        {this.state.maxcurrentStatus && prizeItem.isPrize && (
                            <div className='incresed-text-view'>
                                <span className='text-bold-view'>{this.getOrdinalSuffix(idx + 4)} <Trans>prize</Trans> </span>
                                <Trans>will increase when the total spots increase</Trans>{" "}
                                <i className='icon-arrow-up-ic' />
                            </div>
                        )}
                    </td>
                </tr>
            )}
        </>
    ));


        let prizeDistributionLastMax = this.lastPrizeValue(1, 0)
        let CurrentDistributionLastMax = this.lastPrizeValue(0, 0)
        let CurrentDistributionLastMin = this.lastPrizeValue(0, 1)


        return (
            <div>
                <Modal show={IsContestDetailShow}
                    bsClass={`${isResponsive ? 'responsive-modal' : ''} modal`}
                    className={`contest-detail-dialog ${isResponsiveModule(1)}` + (showCollectionInfo ? ' contest-detail-hide' : ' ')}
                    onHide={IsContestDetailHide} bsSize="large"
                    dialogClassName={"contest-detail-modal contest-detail-modal-new primary-h contest-details-modal-white-lebel " + (!joinBtnVisibility ? 'contest-detail-with-btn' : '') + (isPrivateEnable == 1 && isPrivateContest == 1 ? ' contest-with-two-tabs' : '') +
                        (
                            LobyyData ? (LobyyData.match_list && LobyyData.match_list.length > 1 ? 'contest-detail-with-collection' : '') :
                                (ContestDetail.match_list && ContestDetail.match_list.length > 1 ? 'contest-detail-with-collection' : '')
                        )
                    }>
                    <Modal.Header className={LobyyData ? ((LobyyData.match_list && LobyyData.match_list.length > 1) || LobyyData.is_tour_game == '1' ? 'header-with-collection' : '') : ((ContestDetail.match_list && ContestDetail.match_list.length > 1) || ContestDetail.is_tour_game == '1' ? 'header-with-collection' : '')}>
                        <i onClick={IsContestDetailHide} className='icon-close close-mdl-desk' />
                        <Modal.Title >
                            {!isLeftHeader && !isResponsiveModule() &&
                                <a href onClick={IsContestDetailHide} className={`modal-close ${isLeftHeader ? 'left-header' : ''}`}>
                                    <i className="icon-close"></i>
                                </a>}
                            <div className={`match-heading ${isLeftHeader ? 'left-header-content' : 'header-content'}`}>
                                <div className={`team-img-block`}>
                                    <LazyImage src={Utilities.teamFlagURL(match_item.home_flag || ContestDetail.home_flag)} alt="" />
                                    <i onClick={IsContestDetailHide} className='icon-left-arrow' />
                                </div>
                                <div className={`team-header-detail ${(isDFSMulti) ? ' multigame ' : ''} ${isLeftHeader ? 'left-header' : ''}`}>
                                    {
                                        this.props.isStockF ?
                                            <div style={Constants.SELECTED_GAMET != Constants.GameType.LiveStockFantasy && this.state.contestStatus === Constants.CONTEST_LIVE ? { paddingTop: 12, paddingBottom: 12 } : {}} className="team-header-content ">
                                                <span>
                                                    {LobyyData ?
                                                        <>
                                                            {
                                                                this.props.isStockPF ?
                                                                    <>
                                                                        {
                                                                            LobyyData.contest_title && LobyyData.contest_title != '' ?
                                                                                LobyyData.contest_title :
                                                                                <>{AppLabels.WIN} {this.getPrizeAmount(LobyyData)}</>
                                                                        }
                                                                    </>
                                                                    :
                                                                    (LobyyData.collection_name && LobyyData.collection_name != '' ? LobyyData.collection_name : sfCat) + ' ' + (Constants.SELECTED_GAMET == Constants.GameType.StockFantasy ? AppLabels.STOCK_FANTASY : '')
                                                            }
                                                        </>
                                                        : ''
                                                    }
                                                </span>
                                            </div>
                                            : Constants.SELECTED_GAMET != Constants.GameType.MultiGame && MULTI_VALIDATION != 2 ?
                                                <div className={`team-header-content text-uppercase ${isLeftHeader ? ' left-header ' : ''}`}>
                                                    {
                                                        onlyTitle ?
                                                            <>{LobyyData.collection_name}</>
                                                            :
                                                            <span>{match_item.home || ContestDetail.home} <span className='text-lowercase'> {AppLabels.VS} </span>{match_item.away || ContestDetail.away}</span>
                                                    }
                                                </div>
                                                :
                                                <div className="team-header-content ">
                                                    <span>{LobyyData.collection_name} </span>
                                                </div>
                                    }
                                    {
                                        this.state.contestStatus !== Constants.CONTEST_LIVE && <div className="match-timing">
                                            {
                                                (Utilities.showCountDown(LobyyData ? LobyyData : ContestDetail) && this.state.contestStatus !== Constants.CONTEST_COMPLETED) ?
                                                    <div className="countdown">
                                                        {
                                                            LobyyData && LobyyData.game_starts_in ?
                                                                <>
                                                                    <CountdownTimer deadlineTimeStamp={LobyyData.game_starts_in} />
                                                                    <span className="ml5">left</span>
                                                                    {Constants.SELECTED_GAMET == Constants.GameType.LiveStockFantasy && ','}
                                                                </>
                                                                :
                                                                ContestDetail && ContestDetail.game_starts_in ?
                                                                    <>
                                                                        <CountdownTimer deadlineTimeStamp={ContestDetail.game_starts_in} />
                                                                        <span className="ml5">left</span>
                                                                        {Constants.SELECTED_GAMET == Constants.GameType.LiveStockFantasy && ','}
                                                                    </>
                                                                    :
                                                                    ''
                                                        }
                                                        {
                                                            (this.props.isStockF || this.props.isStockPF) && StockEndDate &&
                                                            <span className="date-sch" style={{ color: '#fff' }}>
                                                                <MomentDateComponent data={{ date: StockSSDate, format: " DD MMM hh:mm a" }} />
                                                                {
                                                                    SCID.toString() === "1" && Constants.SELECTED_GAMET != Constants.GameType.LiveStockFantasy ?
                                                                        <MomentDateComponent data={{ date: StockEndDate, format: " - hh:mm a" }} />
                                                                        :
                                                                        <MomentDateComponent data={{ date: StockEndDate, format: " - DD MMM hh:mm a" }} />
                                                                }
                                                            </span>
                                                        }
                                                    </div>
                                                    :
                                                    <span className="time-line">
                                                        {
                                                            (this.props.isStockF || this.props.isStockPF) && StockEndDate ?
                                                                <>
                                                                    <MomentDateComponent data={{ date: StockSSDate, format: " DD MMM hh:mm a " }} />
                                                                    {
                                                                        SCID.toString() === "1" && Constants.SELECTED_GAMET != Constants.GameType.LiveStockFantasy ?
                                                                            <MomentDateComponent data={{ date: StockEndDate, format: " - hh:mm a" }} />
                                                                            :
                                                                            <MomentDateComponent data={{ date: StockEndDate, format: " - DD MMM hh:mm a" }} />
                                                                    }
                                                                </>
                                                                :
                                                                <MomentDateComponent data={{ date: (LobyyData ? LobyyData.season_scheduled_date : ContestDetail.season_scheduled_date), format: "DD MMM - hh:mm A " }} />
                                                        }
                                                    </span>
                                            }
                                        </div>
                                    }
                                    {
                                        this.state.contestStatus == Constants.CONTEST_LIVE && Constants.SELECTED_GAMET == Constants.GameType.LiveStockFantasy &&
                                        <div className="countdown">
                                            <span className="date-sch" style={{ color: '#fff' }}>
                                                <MomentDateComponent data={{ date: StockSSDate, format: " DD MMM hh:mm a" }} />
                                                <MomentDateComponent data={{ date: StockEndDate, format: " - DD MMM hh:mm a" }} />
                                            </span>
                                        </div>
                                    }
                                </div>
                                {(!onlyTitle && Constants.SELECTED_GAMET != Constants.GameType.MultiGame && !this.props.isStockF && MULTI_VALIDATION != 2) &&
                                    <div className="team-img-block">
                                        <LazyImage src={Utilities.teamFlagURL(match_item.away_flag || ContestDetail.away_flag)} alt="" />
                                    </div>
                                }
                            </div>
                        </Modal.Title>
                    </Modal.Header>
                    <div className='contest-detail-contest-item'>
                        {this.state.ContestDetail && this.renderContestView()}
                    </div>
                    {
                        this.state.ContestDetail.custom_message != '' && this.state.ContestDetail.custom_message != null && <div style={{ marginTop: 5, marginBottom: 5, paddingLeft: 15, paddingRight: 15 }} className="m-b-15 padding-strip">
                            <Alert variant="warning" className="alert-warning msg-alert-container">
                                <div className="msg-alert-wrapper">
                                    <span className=""><i className="icon-megaphone"></i></span>
                                    <span>{this.state.ContestDetail.custom_message}</span>
                                </div>
                            </Alert>
                        </div>
                    }
                    <Modal.Body className='dfs-tab-content-bd'>
                        <Tabs className='conlisting-detail-tab' id={'contest-detail-tab'} onSelect={this.ontabSelect} defaultActiveKey={this.state.activeSTIDx} >
                            {
                                showtab &&
                                <Tab eventKey={1} title={AppLabels.WINNINGS}>
                                    {
                                        Constants.SELECTED_GAMET == Constants.GameType.Free2Play ?
                                            <div>
                                                <div className="free-to-play-info margin-top_wiining">

                                                    <div className="text_hall_of_fame">
                                                        {AppLabels.SPONSORED_BY}
                                                    </div>
                                                    {
                                                        window.ReactNativeWebView ?
                                                            <a
                                                                href
                                                                onClick={(event) => Utilities.callNativeRedirection(Utilities.getValidSponserURL(ContestDetail.sponsor_link, event))}>
                                                                <LazyImage alt='' className="lobby_sponser-image sponser-card-image" style={{ resizeMode: 'contain' }} src={sponserImage == 0 ? Utilities.getbrandImg('brand-logo.webp') : Utilities.getSponserURL(sponserImage)} fallbackSrc={Images.BRAND_LOGO_FULL_PNG} />
                                                            </a>
                                                            :
                                                            <a
                                                                href={Utilities.getValidSponserURL(ContestDetail.sponsor_link)}
                                                                onClick={(event) => event.stopPropagation()}
                                                                target='__blank'>
                                                                <LazyImage alt='' className="lobby_sponser-image sponser-card-image" style={{ resizeMode: 'contain' }} src={sponserImage == 0 ? Utilities.getbrandImg('brand-logo.webp') : Utilities.getSponserURL(sponserImage)} fallbackSrc={Images.BRAND_LOGO_FULL_PNG} />
                                                            </a>
                                                    }
                                                </div>
                                                {this.state.prizeList && this.state.prizeList.length > 0 &&
                                                    <div className="table-heading switch-text-align">
                                                        <div style={{ width: '100%', color: '#212121' }}>
                                                            {AppLabels.Prize_Distribution + " - " + (this.getWinnerCounts(this.state.prizeList))}
                                                        </div>
                                                    </div>
                                                }
                                                {
                                                    this.state.prizeList && this.state.prizeList.length > 0 ?
                                                        <Row className="Ftp-prizes no-margin p-v-ms mt20">
                                                            {
                                                                this.state.prizeList && this.state.prizeList.length > 0 && this.state.prizeList.slice(0, 3).map((item, index) => {
                                                                    return (
                                                                        <FtpPrizeComponent from={"ContestDetail"} prizeListitem={item} merchandiseList={this.state.merchandiseList} />
                                                                    );
                                                                })
                                                            }
                                                        </Row>
                                                        :
                                                        <div className="no-prize-text">{AppLabels.NO_PRIZES_FOR_THIS_CONTEST}</div>
                                                }
                                                {
                                                    this.state.prizeList && this.state.prizeList.length > 3 &&
                                                    <div className="show-more-prizes text-center" >
                                                        <div className="button button-primary-rounded padding-more" onClick={() => this.getContestPrizeDetails(this.state.ContestDetail)}>
                                                            {AppLabels.VIEW_ALL_PRIZES}</div>
                                                    </div>
                                                }
                                                {
                                                    miniLeagueListLengthStatus != 0 &&
                                                    <div className="contest-section-detail">
                                                        <LazyImage alt='' src={Images.HALL_OF_FAME_SMALL_ICON} />
                                                        <div className="Ftp-prizes-label">{AppLabels.HALL_OF_FAME_JOIN_CONTEST_TEXT}</div>
                                                    </div>
                                                }
                                                {
                                                    miniLeagueListLengthStatus == 2 && this.state.MiniLeagueList.map((item, index) => {
                                                        return (
                                                            <div className="league-list-all">
                                                                <div className="sort-contest-wrapper mt10 p-t p-lr ">
                                                                    <div className="contest-detail-section no-border">
                                                                        <div className="league-name contest-detail-text">
                                                                            {item.mini_league_name}

                                                                        </div>
                                                                        <div className="pull-right view-prize-all margin-less" onClick={() => this.getPrizeDetail(item)}>
                                                                            {AppLabels.VIEW_ALL_PRIZES}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        );
                                                    })
                                                }
                                                {
                                                    miniLeagueListLengthStatus == 1 &&
                                                        this.state.miniLeagueprizeList && this.state.miniLeagueprizeList.length > 0 ?
                                                        <Row className="Ftp-prizes  no-margin p-v-ms mt20">
                                                            {
                                                                this.state.miniLeagueprizeList && this.state.miniLeagueprizeList.length > 0 && this.state.miniLeagueprizeList.slice(0, 3).map((item, index) => {
                                                                    return (
                                                                        <FtpPrizeComponent from={"ContestDetail"} prizeListitem={item} merchandiseList={this.state.miniLeagueMerchandiseList} />
                                                                    );
                                                                })
                                                            }
                                                        </Row>
                                                        :
                                                        miniLeagueListLengthStatus != 0 &&
                                                        <div className="no-prize-text">{AppLabels.NO_PRIZES_FOR_THIS_LEAGUES}</div>
                                                }
                                                {
                                                    this.state.miniLeagueprizeList && this.state.miniLeagueprizeList.length > 3 &&
                                                    <div className="show-more-prizes text-center" onClick={() => this.getPrizeDetail(this.state.MiniLeagueList[0])}>
                                                        <div className="button button-primary-rounded padding-more">
                                                            {AppLabels.VIEW_ALL_PRIZES}</div>
                                                    </div>
                                                }
                                            </div>
                                            :
                                            <div className="winning-section">
                                                <div className="center-alignment">
                                                    {
                                                        ContestDetail.sponsor_contest_dtl_image &&
                                                        <div className="sponser-section-strip-header sponser-img-sec">
                                                            {
                                                                <div className="sponser-logo-view">
                                                                    {
                                                                        window.ReactNativeWebView ?
                                                                            <a
                                                                                href
                                                                                onClick={(event) => Utilities.callNativeRedirection(Utilities.getValidSponserURL(ContestDetail.sponsor_link, event))}>
                                                                                <LazyImage alt='' className="lobby_sponser-image sponser-card-image" style={{ resizeMode: 'contain' }} src={Utilities.getSponserURL(ContestDetail.sponsor_contest_dtl_image)} />
                                                                            </a>
                                                                            :
                                                                            <a
                                                                                href={Utilities.getValidSponserURL(ContestDetail.sponsor_link)}
                                                                                onClick={(event) => event.stopPropagation()}
                                                                                target='__blank'>
                                                                                <LazyImage alt='' className="lobby_sponser-image sponser-card-image" style={{ resizeMode: 'contain' }} src={Utilities.getSponserURL(ContestDetail.sponsor_contest_dtl_image)} />
                                                                            </a>
                                                                    }
                                                                </div>
                                                            }
                                                        </div>
                                                    }
                                                </div>
                                                {
                                                    (ContestDetail.is_tie_breaker == 0 || ContestDetail.is_tie_breaker == 1) && (showMaxToggle || ContestDetail.guaranteed_prize == "4") && (this.state.contestStatus != Constants.CONTEST_LIVE && this.state.contestStatus != Constants.CONTEST_COMPLETED) ?
                                                        <div className="max-current-sec">
                                                            <div className="switch-container">
                                                                {ContestDetail.guaranteed_prize == "4" ?
                                                                    <div className="switch" >
                                                                        <input type="radio" className="switch-input" name="view" value="week" id="week" defaultChecked />
                                                                        <label htmlFor="week" className="switch-label switch-label-off" onClick={() => this.isMaximumSelected(true)}><Trans>Guaranteed Breakup</Trans></label>

                                                                        <input type="radio" className="switch-input" name="view" value="month" id="month" />
                                                                        <label htmlFor="month" className="switch-label switch-label-on" onClick={() => this.isMaximumSelected(false)}><Trans>Maximum Breakup</Trans></label>
                                                                        <span className="switch-selection"></span>
                                                                    </div>
                                                                    :
                                                                    <div className="switch" >
                                                                        <input type="radio" className="switch-input" name="view" value="week" id="week" defaultChecked />
                                                                        <label htmlFor="week" className="switch-label switch-label-off" onClick={() => this.isMaximumSelected(true)}>{AppLabels.Maximum}</label>
                                                                        <input type="radio" className="switch-input" name="view" value="month" id="month" />
                                                                        <label htmlFor="month" className="switch-label switch-label-on" onClick={() => this.isMaximumSelected(false)}>{AppLabels.Current}</label>
                                                                        <span className="switch-selection"></span>
                                                                    </div>
                                                                }
                                                            </div>
                                                        </div>
                                                        :
                                                        ''
                                                }
                                                <Table responsive className='winning-tab-box'>
                                                    <thead>
                                                        <tr className='winning-tbl'>
                                                            <td>
                                                                <span className="contest-prizes-tab">
                                                                    {AppLabels.RANK}
                                                                </span>
                                                            </td>
                                                            <td>
                                                                <div className='text-right'>
                                                                    <span className="contest-prizes-tab">
                                                                        {AppLabels.WINNINGS}
                                                                    </span>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    </thead>
                                                    {(ContestDetail.guaranteed_prize != "3" || (this.state.maxcurrentStatus && ContestDetail.guaranteed_prize == "3")) && <tbody>
                                                        {
                                                            (ContestDetail.is_tie_breaker == 0 || ContestDetail.is_tie_breaker == 1) ?
                                                                <>
                                                                    {topThreePrizes.length > 0 && <tr className='topthree-view'>
                                                                        <td colSpan={2}>
                                                                            <Table>
                                                                                <tbody>
                                                                                    {topThreePrizes}
                                                                                </tbody>
                                                                            </Table>
                                                                        </td>
                                                                    </tr>}
                                                                    {otherPrizes.length > 0 && otherPrizes}
                                                                </>
                                                                :
                                                                newPrizeDistributionList
                                                                &&
                                                                <React.Fragment>
                                                                    {
                                                                        ((Constants.SELECTED_GAMET == Constants.GameType.LiveStockFantasy) || (Constants.SELECTED_GAMET == Constants.GameType.DFS) || (Constants.SELECTED_GAMET == Constants.GameType.MultiGame) ||
                                                                            Constants.SELECTED_GAMET == Constants.GameType.StockFantasy || Constants.SELECTED_GAMET == Constants.GameType.StockFantasyEquity
                                                                            || Constants.SELECTED_GAMET == Constants.GameType.StockPredict || Constants.SELECTED_GAMET == Constants.GameType.PickFantasy) &&
                                                                        ContestDetail.is_tie_breaker == 1 &&
                                                                        <>
                                                                            {
                                                                                <Row className="Ftp-prizes no-margin p-v-ms">
                                                                                    {
                                                                                        newPrizeDistributionList.length > 0 && newPrizeDistributionList.map((item, index) => {
                                                                                            return (
                                                                                                <FtpPrizeComponent from={"ContestDetail"} prizeListitem={item} merchandiseList={this.state.merchandiseList} />
                                                                                            );
                                                                                        })
                                                                                    }
                                                                                </Row>
                                                                            }
                                                                        </>
                                                                    }
                                                                </React.Fragment>
                                                        }
                                                        {
                                                            (ContestDetail.consolation_prize && prizeDistributionDetail.length > 0) && <tr>
                                                                <td>{(prizeDistributionDetail[prizeDistributionDetail.length - 1].max + 1) + ' - ' + ContestDetail.size}</td>
                                                                <td className="text-right">
                                                                    <span className="amt-type">
                                                                        {
                                                                            ContestDetail.consolation_prize.prize_type == 0
                                                                                ?
                                                                                <i className="icon-bonus" />
                                                                                :
                                                                                <LazyImage className="coin-img" src={Images.IC_COIN} alt="" />
                                                                        }
                                                                    </span>
                                                                    {ContestDetail.consolation_prize.value}
                                                                </td>
                                                            </tr>
                                                        }
                                                    </tbody>}
                                                    {
                                                        ContestDetail.guaranteed_prize == "3" && !this.state.maxcurrentStatus &&
                                                        <>
                                                            {
                                                                (Number(ContestDetail.total_user_joined) > "1" && (Number(ContestDetail.prize_pool)
                                                                    > Number(ContestDetail.entry_fee))) &&
                                                                <tbody>
                                                                    {
                                                                        (ContestDetail.is_tie_breaker == 0 || ContestDetail.is_tie_breaker == 1) ?
                                                                            _Map(newPrizeDistributionList, (prizeItem, idx) => {
                                                                                if (Constants.SELECTED_GAMET != Constants.GameType.DFS && Constants.SELECTED_GAMET != Constants.GameType.PickFantasy) {
                                                                                    if (showMaxToggle && !this.state.maxcurrentStatus && ContestDetail.total_user_joined) {
                                                                                        if (ContestDetail.total_user_joined == 0 && idx > 0) {
                                                                                            return ''
                                                                                        } else if (prizeItem.min > ContestDetail.total_user_joined && ContestDetail.total_user_joined > 0) {
                                                                                            return ''
                                                                                        }
                                                                                    }
                                                                                }
                                                                                return (
                                                                                    <tr key={idx} className='winning-tbl'>
                                                                                        <td className='rank-fz'><div># {(idx < 3 && (prizeItem.min == 1 || prizeItem.min == 2 || prizeItem.min == 3) && (prizeItem.min == prizeItem.max)) ? <LazyImage src={Images.LEFT_LEAF_IC} alt='' className='leaf left-leafs' /> : ''} {prizeItem.min == prizeItem.max ? prizeItem.min : prizeItem.min + ' - ' + prizeItem.max}{(idx < 3 && (prizeItem.min == 1 || prizeItem.min == 2 || prizeItem.min == 3) && (prizeItem.min == prizeItem.max)) ? <LazyImage src={Images.RIGHT_LEAF_IC} alt='' className='leaf right-leafs' /> : ''}</div></td>
                                                                                        <React.Fragment>
                                                                                            <div>
                                                                                                {
                                                                                                    prizeItem.prize_type ?
                                                                                                        (prizeItem.prize_type == 0) ?
                                                                                                            <div className='winning'>
                                                                                                                {prizeItem.amount != 0 ?
                                                                                                                    <span className="contest-prizes">
                                                                                                                        {<span style={{ display: 'inlineBlock' }} className="bonus-txt">B</span>}

                                                                                                                        {(this.state.maxcurrentStatus ? this.setCurrentMaxPrize(prizeItem.max_value, prizeItem) : this.setCurrentMaxPrize(prizeItem.min_value, prizeItem))}
                                                                                                                    </span>
                                                                                                                    :
                                                                                                                    <span className="contest-prizes">
                                                                                                                        -
                                                                                                                    </span>}
                                                                                                            </div>
                                                                                                            :
                                                                                                            (prizeItem.prize_type == 1) ?
                                                                                                                <div className='winning'>
                                                                                                                    {prizeItem.amount != 0 ? <span className="contest-prizes" style={{ display: 'inlineBlock' }}>
                                                                                                                        <>
                                                                                                                            {(Utilities.getMasterData().a_free_to_play == 1) ? (<LazyImage style={{ marginTop: "0px" }} src={Images.IC_COIN} width="10px" height="10px" />) : (Utilities.getMasterData().currency_code)}
                                                                                                                        </>
                                                                                                                        {(this.state.maxcurrentStatus ? this.setCurrentMaxPrize(prizeItem.max_value, prizeItem) : this.setCurrentMaxPrize(prizeItem.min_value, prizeItem))}
                                                                                                                    </span>
                                                                                                                        :
                                                                                                                        <span className="contest-prizes">
                                                                                                                            -
                                                                                                                        </span>}
                                                                                                                </div>
                                                                                                                :
                                                                                                                (prizeItem.prize_type == 2) ?
                                                                                                                    <div className='winning'>
                                                                                                                        {
                                                                                                                            <>
                                                                                                                                {prizeItem.amount != 0 ? <span className="contest-prizes">
                                                                                                                                    <LazyImage style={{ marginTop: "0px" }} src={Images.IC_COIN} width="10px" height="10px" />
                                                                                                                                    {(this.state.maxcurrentStatus ? this.setCurrentMaxPrize(prizeItem.max_value, prizeItem) : this.setCurrentMaxPrize(prizeItem.min_value, prizeItem))}
                                                                                                                                </span>
                                                                                                                                    :
                                                                                                                                    <span className="contest-prizes">
                                                                                                                                        -
                                                                                                                                    </span>}
                                                                                                                            </>
                                                                                                                        }
                                                                                                                    </div>
                                                                                                                    :
                                                                                                                    (prizeItem.prize_type == 3) ?
                                                                                                                        <div className='winning'>
                                                                                                                            {<span className="contest-prizes" style={{ display: 'inlineBlock' }}>{this.state.maxcurrentStatus ? prizeItem.max_value : prizeItem.min_value}</span>}
                                                                                                                        </div>
                                                                                                                        :
                                                                                                                        (prizeItem.prize_type == 4) ?
                                                                                                                            <div className='winning'>
                                                                                                                                {<span className="contest-prizes" style={{ display: 'inlineBlock' }}>{Utilities.getMasterData().currency_code + prizeItem.amount}</span>}
                                                                                                                            </div>
                                                                                                                            : ''
                                                                                                        :
                                                                                                        (ContestDetail.prize_type == 0) ?
                                                                                                            <React.Fragment>
                                                                                                                {(prizeItem.amount === "0" || prizeItem.amount === "0.00") ?
                                                                                                                    <td className="text-right">{AppLabels.PRACTICE}</td>
                                                                                                                    :
                                                                                                                    <td className="text-right">
                                                                                                                        <span className="amt-type">
                                                                                                                            <i style={{ display: 'inlineBlock' }} className="icon-bonus"></i>
                                                                                                                        </span>
                                                                                                                        {prizeItem.amount}
                                                                                                                    </td>
                                                                                                                }
                                                                                                            </React.Fragment>
                                                                                                            :
                                                                                                            (ContestDetail.prize_type == 1) &&
                                                                                                            <React.Fragment>
                                                                                                                {
                                                                                                                    (prizeItem.amount === "0" || prizeItem.amount === "0.00") ?
                                                                                                                        <td className="text-right">{AppLabels.PRACTICE}</td>
                                                                                                                        :
                                                                                                                        <td className="text-right">
                                                                                                                            <span className="amt-type">
                                                                                                                                {Utilities.getMasterData().currency_code}
                                                                                                                            </span>
                                                                                                                            {this.convertIntoWhole(prizeItem.amount)}
                                                                                                                        </td>
                                                                                                                }
                                                                                                            </React.Fragment>
                                                                                                }
                                                                                            </div>
                                                                                        </React.Fragment>
                                                                                    </tr>
                                                                                )
                                                                            })
                                                                            :
                                                                            newPrizeDistributionList
                                                                            &&
                                                                            <React.Fragment>
                                                                                {
                                                                                    ((Constants.SELECTED_GAMET == Constants.GameType.LiveStockFantasy) || (Constants.SELECTED_GAMET == Constants.GameType.DFS) || (Constants.SELECTED_GAMET == Constants.GameType.MultiGame) ||
                                                                                        Constants.SELECTED_GAMET == Constants.GameType.StockFantasy || Constants.SELECTED_GAMET == Constants.GameType.StockFantasyEquity
                                                                                        || Constants.SELECTED_GAMET == Constants.GameType.StockPredict || Constants.SELECTED_GAMET == Constants.GameType.PickFantasy) &&
                                                                                    ContestDetail.is_tie_breaker == 1 &&
                                                                                    <>
                                                                                        {
                                                                                            <Row className="Ftp-prizes no-margin p-v-ms">
                                                                                                {
                                                                                                    newPrizeDistributionList.length > 0 && newPrizeDistributionList.map((item, index) => {
                                                                                                        return (
                                                                                                            <FtpPrizeComponent from={"ContestDetail"} prizeListitem={item} merchandiseList={this.state.merchandiseList} />
                                                                                                        );
                                                                                                    })
                                                                                                }
                                                                                            </Row>
                                                                                        }
                                                                                    </>
                                                                                }
                                                                            </React.Fragment>
                                                                    }
                                                                    {
                                                                        (ContestDetail.consolation_prize && prizeDistributionDetail.length > 0) && <tr>
                                                                            <td>{(prizeDistributionDetail[prizeDistributionDetail.length - 1].max + 1) + ' - ' + ContestDetail.size}</td>
                                                                            <td className="text-right">
                                                                                <span className="amt-type">
                                                                                    {
                                                                                        ContestDetail.consolation_prize.prize_type == 0
                                                                                            ?
                                                                                            <i className="icon-bonus" />
                                                                                            :
                                                                                            <LazyImage className="coin-img" src={Images.IC_COIN} alt="" />
                                                                                    }
                                                                                </span>
                                                                                {ContestDetail.consolation_prize.value}
                                                                            </td>
                                                                        </tr>
                                                                    }
                                                                </tbody>
                                                            }
                                                        </>
                                                    }
                                                </Table>
                                                {ContestDetail.guaranteed_prize == "3" && !this.state.maxcurrentStatus &&
                                                    (prizeDistributionDetail && prizeDistributionDetail.length == "1" || (CurrentDistributionLastMax != prizeDistributionLastMax)) &&
                                                    <div className='next-winner-stripe'>
                                                        <>
                                                            {(Number(ContestDetail.total_user_joined) > 1 &&
                                                                Number(ContestDetail.prize_pool) > Number(ContestDetail.entry_fee)) ?
                                                                <>
                                                                    {(prizeDistributionDetail && prizeDistributionDetail.length == "1" && (CurrentDistributionLastMin != prizeDistributionLastMax)) ? "" :
                                                                        <Trans
                                                                            i18nKey="Next winner will be added when <0>{{- key}}</0> more spots fill."
                                                                            defaults="Next winner will be added when <0>{{- key}}</0> more spots fill."
                                                                            values={{
                                                                                key: this.calculateRequiredUsers(ContestDetail)
                                                                            }}
                                                                            components={[<span />]}
                                                                        />
                                                                    }
                                                                </>
                                                                :
                                                                ((CurrentDistributionLastMax != prizeDistributionLastMax) && (CurrentDistributionLastMax == CurrentDistributionLastMin))
                                                                    ?
                                                                    <Trans
                                                                        i18nKey="Next winner will be added when <0>{{- key}}</0> more spots fill."
                                                                        defaults="Next winner will be added when <0>{{- key}}</0> more spots fill."
                                                                        values={{
                                                                            key: 1
                                                                        }}
                                                                        components={[<span />]}
                                                                    /> :
                                                                    (
                                                                        <Trans>Next winner will be added when 2 spots fill.</Trans>
                                                                    )}

                                                        </>
                                                    </div>}

                                                {this.state.maxcurrentStatus && ContestDetail.guaranteed_prize == "4" && (() => {

                                                    const plusConfig = JSON.parse(ContestDetail.plus_config);
                                                    const showHide = (plusConfig.max_size - ContestDetail.total_user_joined) >= plusConfig.add_winner_limit
                                                    const topWinners = plusConfig.top_winners;
                                                    const hasTopWinners = topWinners && Object.keys(topWinners).length > 0;

                                                    if (!hasTopWinners) return null;

                                                    const increasedWinners = newPrizeDistributionList.filter(item =>
                                                        item.original_amount && Number(item.original_amount) != Number(item.amount)
                                                    ).length;

                                                    const hasOriginalAmount = newPrizeDistributionList.some(item => item.original_amount);
                                                    const lastItem = newPrizeDistributionList[newPrizeDistributionList.length - 1];

                                                    return (
                                                        <>
                                                            {showHide && <div className='bottom-line-winner'>
                                                                {increasedWinners > 0 && showHide && (
                                                                    <div><Trans
                                                                        i18nKey="Winners increased to <0>{{- key}}</0> as more teams joined"
                                                                        defaults="Winners increased to <0>{{- key}}</0> as more teams joined"
                                                                        values={{
                                                                            key: lastItem.max
                                                                        }}
                                                                        components={[]}
                                                                    /> <span>↑</span></div>
                                                                )}
                                                                {increasedWinners == 0 && !hasOriginalAmount && (
                                                                    <div><Trans>Winners will increase when total spots increase</Trans> ↑</div>
                                                                )}
                                                            </div>}
                                                        </>
                                                    );
                                                })()}
                                            </div>
                                    }
                                </Tab>
                            }
                            <Tab eventKey={3} title={AppLabels.LEADERBOARD}>
                                <div className="entries-section">
                                    <div className="table total-entries-table">
                                        <div className="table-cell">
                                            <div className="label">{AppLabels.MIN} {AppLabels.ENTRIES}</div>
                                            <div className="value">{this.showNumberOfEntries(ContestDetail.minimum_size)}</div>
                                        </div>
                                        <div className="table-cell">
                                            <div className="label">{AppLabels.MAX} {AppLabels.ENTRIES}</div>
                                            <div className="value">{this.showNumberOfEntries(ContestDetail.size)}</div>
                                        </div>
                                    </div>
                                    <InfiniteScroll
                                        dataLength={userList.length}
                                        next={this.onLoadMore}
                                        hasMore={!this.state.isLoading && hasMore}
                                        scrollableTarget='users-scroll-list'>
                                        <div className='user-table-container' id="users-scroll-list" >
                                            <Table responsive>
                                                <tbody className="table-body">
                                                    {
                                                        _Map(userList, (item, idx) => {
                                                            return (
                                                                idx < parseInt(ContestDetail.size) ?
                                                                    <tr key={idx}>
                                                                        <td className={"user-entry" + (isXPEnable ? ' with-user-xp-det' : '')}>
                                                                            {
                                                                                isXPEnable && item.user_id &&
                                                                                <span className="user-xp-detail">
                                                                                    <LazyImage className="xp-bdg" src={item.badge_id == 1 ? Images.XP_BRONZE : item.badge_id == 2 ? Images.XP_SILVER : item.badge_id == 3 ? Images.XP_GOLD : item.badge_id == 4 ? Images.XP_PLATINUM : item.badge_id == 5 ? Images.XP_DIAMOND : item.badge_id == 6 ? Images.XP_ELITE : Images.XP_DEFAULT_BADGE} alt="" />
                                                                                    {
                                                                                        item.level_number &&
                                                                                        <span className="level-no">Level {item.level_number}</span>
                                                                                    }
                                                                                </span>
                                                                            }
                                                                            {item.image === '' &&
                                                                                <LazyImage src={Images.DEFAULT_USER} alt="" className="user-img" />
                                                                            }
                                                                            {item.image !== '' &&
                                                                                <LazyImage src={Utilities.getThumbURL(item.image)} alt="" className="user-img" />
                                                                            }
                                                                            {/* {
                                                                                isXPEnable ?
                                                                                    <>
                                                                                        {
                                                                                            (user_data ? user_data.user_id : '') != item.user_id ?
                                                                                                <div className="user-name">
                                                                                                    <a href={WSC.baseURL + "my-profile/" + item.user_id} target='_blank'>{item.name} </a>
                                                                                                </div>
                                                                                                :
                                                                                                <div className="user-name cursor-pointer" onClick={() => this.showUserProfile(item.user_id)}>{item.name} </div>
                                                                                        }
                                                                                    </>
                                                                                    :
                                                                                    <div className="user-name">{item.name}</div>
                                                                            } */}
                                                                            <div className="user-name">{item.name}</div>
                                                                        </td>
                                                                        {ContestDetail.multiple_lineup > 1 &&
                                                                            <td className="text-right team-joined">
                                                                                {
                                                                                    !_isUndefined(item.user_join_count) ?
                                                                                        <>{item.user_join_count != -1 && item.user_join_count}</>
                                                                                        :
                                                                                        <>{item.team_count != -1 && item.team_count}</>
                                                                                }
                                                                                {
                                                                                    this.props.isStockF || this.props.isStockPF ?
                                                                                        <span>
                                                                                            {!_isUndefined(item.user_join_count) ?
                                                                                                <>{item.user_join_count != -1 && (item.user_join_count > 1 ? ' ' + AppLabels.PORTFOLIOS : ' ' + AppLabels.PORTFOLIO)}</>
                                                                                                :
                                                                                                <>{!_isUndefined(item.team_count) && item.team_count != -1 && (item.team_count > 1 ? ' ' + AppLabels.PORTFOLIOS : ' ' + AppLabels.PORTFOLIO)}</>
                                                                                            }
                                                                                        </span>
                                                                                        :
                                                                                        <span>{item.team_count != -1 && (item.team_count > 1 ? ' ' + AppLabels.TEAMS : ' ' + AppLabels.TEAM)}</span>
                                                                                }
                                                                            </td>
                                                                        }
                                                                    </tr>
                                                                    :
                                                                    ''
                                                            )
                                                        })
                                                    }
                                                </tbody>
                                            </Table>
                                        </div>
                                    </InfiniteScroll>
                                </div>
                            </Tab>
                            <Tab eventKey={2} title={AppLabels.RULES}>
                                <div className="info-section">
                                    {sportsSelected != SportsIDs.tennis &&
                                        <div className="select-player-view">
                                            <div className="players-team-view">
                                                <div className="player-teams">
                                                    <div className="number-view">{ContestDetail.is_tour_game == 1 && sportsSelected != SportsIDs.golf ? team_player_count - 1 : team_player_count}</div>
                                                    <div className="select-text-view">{util.format(ContestDetail.is_tour_game == 1 && sportsSelected != SportsIDs.golf ? CommonLabels.SELECT_DRIVER : (sportsSelected == SportsIDs.golf ? CommonLabels.SELECT_PLAYER_TEXT_GOLF : CommonLabels.SELECT_PLAYER_TEXT), ContestDetail.is_tour_game == 1 && sportsSelected != SportsIDs.golf ? team_player_count - 1 : team_player_count)}</div>
                                                </div>
                                                {sportsSelected != SportsIDs.golf && <div className="player-teams player-teams-color-change">
                                                    <div className="number-view">{ContestDetail.is_tour_game == 1 ? 1 : max_player_per_team}</div>
                                                    <div className="select-text-view">{util.format(ContestDetail.is_tour_game == 1 ? CommonLabels.SELECT_CONSTRUCTOR : CommonLabels.SELECT_PLAYER_COUNT_TEXT, ContestDetail.is_tour_game == 1 ? 1 : max_player_per_team)}</div>
                                                </div>}
                                            </div>
                                            {(c_vc && (c_vc.c_point > 0 || c_vc.vc_point > 0)) &&
                                                <div className="caption-vicecap-section">
                                                    {(c_vc.c_point > 0 && c_vc.vc_point > 0) ? <div className="value-section">{c_vc.c_point}X </div> : c_vc.c_point > 0 ? <div className="value-section">{c_vc.c_point}X</div> : c_vc.vc_point > 0 ? <div className="value-section">{c_vc.vc_point}X </div> : 0}
                                                    <div className="caption-vicecap-text">
                                                        {util.format(ContestDetail.is_tour_game == 1 && sportsSelected != SportsIDs.golf ? CommonLabels.CHOOSE_TURBO_TEXT : (c_vc.c_point > 0 && c_vc.vc_point > 0) ? CommonLabels.CHOOSE_CAPTAIN_TEXT : c_vc.c_point > 0 ? CommonLabels.CHOOSE_CAPTAIN_TEXT : c_vc.vc_point > 0 ? CommonLabels.CHOOSE_VICE_CAPTAIN_TEXT : 0, (c_vc.c_point > 0 && c_vc.vc_point > 0) ? c_vc.c_point : c_vc.c_point > 0 ? c_vc.c_point : c_vc.vc_point > 0 ? c_vc.vc_point : 0)}</div>
                                                </div>
                                            }
                                        </div>
                                    }
                                    {
                                        ContestDetail.is_booster == '1' && !this.props.isSecIn &&
                                        <BoosterContestDetail fixtureBoosterList={this.state.fixtureBoosterList} />
                                    }
                                    {ContestDetail.is_private === '1' &&
                                        <div className='private-info-box'>
                                            <div className='private-contest-detail-box'>
                                                <div className='left-content'><span className='private-logo'>P</span> {AppLabels.PRIVATE_CONTEST}</div>
                                                <div className='creator-info'>
                                                    {(ContestDetail.creator && ContestDetail.creator.length > 0 && user_data) ?
                                                        ((ContestDetail.creator[0].user_id === user_data.user_id) ? 'You' : ContestDetail.creator[0].user_name)
                                                        : ContestDetail.creator[0] ? ContestDetail.creator[0].user_name
                                                            : ''
                                                    }
                                                    {ContestDetail.creator[0] && <LazyImage src={ContestDetail.creator[0].image ? Utilities.getThumbURL(ContestDetail.creator[0].image) : Images.DEFAULT_AVATAR} alt="" />}
                                                </div>
                                            </div>
                                            {ContestDetail.contest_description && <div className='contest-detail-msg'>{ContestDetail.contest_description}</div>}
                                        </div>
                                    }
                                    {(Constants.SELECTED_GAMET == Constants.GameType.MultiGame || MULTI_VALIDATION == 2) && ((LobyyData && LobyyData.match_list && LobyyData.match_list.length > 1) || (ContestDetail.match_list && ContestDetail.match_list.length > 1)) &&
                                        <div className="collection-description">
                                            <div className="collection-info cursor-pointer" onClick={this.CollectionInfoShow}>
                                                <span>{(Constants.SELECTED_GAMET == Constants.GameType.MultiGame || MULTI_VALIDATION == 2) ? AppLabels.MULTIGAME : AppLabels.COLLECTION}</span>
                                            </div>
                                            {(Constants.SELECTED_GAMET == Constants.GameType.MultiGame || MULTI_VALIDATION == 2) ? AppLabels.ML_COLLECTION_CONTEST_DISCRIPTION : AppLabels.COLLECTION_CONTEST_DISCRIPTION}
                                        </div>
                                    }
                                    <div className="header-section">
                                        {(Constants.SELECTED_GAMET == Constants.GameType.DFS || MULTI_VALIDATION == 1) && this.props.isSecIn &&
                                            <div className="rev-fan-header-des">
                                                <div className="upper-wrap"><span className='sec-in-tool'>{AppLabels.SEC_INNING}</span> {AppLabels.SEC_INNING_CONTEST}</div>
                                                <div className="lower-wrap">{AppLabels.SEC_INNING_CHANCES}</div>
                                            </div>
                                        }
                                        <div className="contest-type">
                                            {(ContestDetail.is_private == 1 || ((OpenContestDetailFor || '').is_private == 1)) &&
                                                <div className='contest-item-container'>
                                                    <p className="private-text">{AppLabels.PRIVATE}</p>
                                                    <span className='multi-bold ml-3'>{AppLabels.PRIVATE_CONTEST}</span>
                                                    <div className='contest-type-description ml-3'>{AppLabels.PRIVATE_DISCRIPTION}</div>
                                                </div>
                                            }
                                            {(ContestDetail.multiple_lineup > 1 || ((OpenContestDetailFor || '').multiple_lineup > 1)) &&
                                                <div className='contest-item-container'>
                                                    <p className="text-multi">{AppLabels.MULTI}</p>
                                                    <span className='multi-bold ml-3'>{AppLabels.MULTI_ENTRY_CONTEST}</span>
                                                    <div className='contest-type-description ml-3'>{util.format(AppLabels.MULTI_ENTRY_DISCRIPTION, (ContestDetail.multiple_lineup || OpenContestDetailFor.multiple_lineup))}</div>
                                                </div>
                                            }
                                            {ContestDetail.guaranteed_prize == 2 && parseInt(this.state.total_user_joined) >= parseInt(ContestDetail.minimum_size) &&
                                                <div className='contest-item-container'>
                                                    <p className="guarantee-text">{AppLabels.GUARANTEED}</p>
                                                    <span className='multi-bold ml-3'>{AppLabels.GUARANTEED_CONTEST}</span>
                                                    <div className='contest-type-description ml-3'>{AppLabels.GUARANTEED_DESCRIPTION}</div>
                                                </div>
                                            }
                                            {ContestDetail.is_confirmed == 1 && parseInt(this.state.total_user_joined) >= parseInt(ContestDetail.minimum_size) &&
                                                <div className='contest-item-container'>
                                                    <p className="confirmed-text">{AppLabels.CONFIRMED}</p>
                                                    <span className='multi-bold ml-3'>{AppLabels.CONFIRM_CONTEST}</span>
                                                    <div className='contest-type-description ml-3'>{AppLabels.CONFIRM_DESCRIPTION}</div>
                                                </div>
                                            }
                                        </div>
                                    </div>
                                    <div className="" style={{ paddingBottom: '18px' }}>
                                        <Panel id="collapsible-panel-example-1" defaultExpanded>
                                            <Panel.Heading>
                                                <Panel.Title></Panel.Title>
                                                <a href>
                                                    {Constants.SELECTED_GAMET == Constants.GameType.LiveStockFantasy ? (AppLabels.LIVE_STOCK_FANTASY + ' ' + AppLabels.RULES) : this.props.isStockF ? (AppLabels.STOCK_FANTASY + ' ' + AppLabels.RULES) : AppLabels.SCORING_RULES}
                                                </a>
                                            </Panel.Heading>
                                            <Panel.Collapse>
                                                <Panel.Body>
                                                    {
                                                        !is_tour_game && Constants.SELECTED_GAMET == Constants.GameType.LiveStockFantasy &&
                                                        <Table responsive >
                                                            <tbody>
                                                                <tr>
                                                                    <td className="">
                                                                        • {AppLabels.LSF_CONTEST_RULE1}
                                                                    </td>
                                                                </tr>
                                                                <tr>
                                                                    <td className="">
                                                                        • {AppLabels.LSF_CONTEST_RULE2}
                                                                    </td>
                                                                </tr>
                                                                <tr>
                                                                    <td className="">
                                                                        • {AppLabels.LSF_CONTEST_RULE3}
                                                                    </td>
                                                                </tr>
                                                                <tr>
                                                                    <td className="">
                                                                        • {AppLabels.LSF_CONTEST_RULE4}
                                                                    </td>
                                                                </tr>
                                                                <tr>
                                                                    <td className="">
                                                                        • {AppLabels.LSF_CONTEST_RULE5}
                                                                    </td>
                                                                </tr>
                                                                <tr>
                                                                    <td className="">
                                                                        • {AppLabels.LSF_CONTEST_RULE6}
                                                                    </td>
                                                                </tr>
                                                                <tr>
                                                                    <td className="">
                                                                        • {AppLabels.LSF_CONTEST_RULE7}
                                                                    </td>
                                                                </tr>
                                                            </tbody>
                                                        </Table>
                                                    }
                                                    {
                                                        !is_tour_game && isPickFantasy &&
                                                        <Table responsive>
                                                            <tbody>
                                                                <tr>
                                                                    <td className="">
                                                                        Every correct answer
                                                                    </td>
                                                                    <td className="text-right">
                                                                        {ContestDetail.scoring_rules && ContestDetail.scoring_rules.picks_data && ContestDetail.scoring_rules.picks_data.correct}
                                                                    </td>
                                                                </tr>
                                                                <tr>
                                                                    <td className="">
                                                                        Every wrong answer
                                                                    </td>
                                                                    <td className="text-right">
                                                                        {ContestDetail.scoring_rules && ContestDetail.scoring_rules.picks_data &&
                                                                            <>{parseInt(ContestDetail.scoring_rules.picks_data.wrong) > 0 && '-'}{ContestDetail.scoring_rules.picks_data.wrong}</>
                                                                        }
                                                                    </td>
                                                                </tr>
                                                                <tr>
                                                                    <td className="">
                                                                        Doubler Question
                                                                    </td>
                                                                    <td className="text-right">
                                                                        {ContestDetail.scoring_rules && this.showDoublerPts(ContestDetail.scoring_rules.booster)}
                                                                    </td>
                                                                </tr>
                                                                <tr>
                                                                    <td className="">
                                                                        No Negative Questions
                                                                    </td>
                                                                    <td className="text-right">
                                                                        {ContestDetail.scoring_rules && ContestDetail.scoring_rules.booster.NN}
                                                                    </td>
                                                                </tr>
                                                            </tbody>
                                                        </Table>
                                                    }
                                                    {
                                                        !is_tour_game && !isPickFantasy && this.props.isStockF && Constants.SELECTED_GAMET != Constants.GameType.LiveStockFantasy &&
                                                        <>
                                                            {
                                                                _Map(Object.keys(this.state.stockFRules), (key, idx) => {
                                                                    let keyName = key === 'daily' ? AppLabels.DAILY : key === 'weekly' ? AppLabels.WEEKLY : AppLabels.MONTHLY
                                                                    return (
                                                                        <Table key={key} responsive>
                                                                            <thead>
                                                                                <tr>
                                                                                    <th>{keyName.toUpperCase()}</th>
                                                                                    <th></th>
                                                                                </tr>
                                                                            </thead>
                                                                            <tbody>
                                                                                {
                                                                                    _Map(this.state.stockFRules[key], (item, idx) => {
                                                                                        return (
                                                                                            <tr key={idx}>
                                                                                                <td className="">
                                                                                                    • {item}
                                                                                                </td>
                                                                                            </tr>
                                                                                        )
                                                                                    })
                                                                                }
                                                                            </tbody>
                                                                        </Table>
                                                                    )
                                                                })
                                                            }
                                                        </>
                                                    }
                                                    {
                                                        !isPickFantasy && !this.props.isStockF && Constants.SELECTED_GAMET != Constants.GameType.LiveStockFantasy &&
                                                        <Table responsive>
                                                            <thead>
                                                                <tr>
                                                                    <th>{normal_scoring_rules && normal_scoring_rules.length > 0 ? AppLabels.NORMAL : ''}</th>
                                                                    <th></th>
                                                                </tr>
                                                            </thead>
                                                            <tbody>
                                                                {
                                                                    _Map(normal_scoring_rules, (item, idx) => {
                                                                        return (
                                                                            <tr key={idx}>
                                                                                <td className="">
                                                                                    {item.score_position}
                                                                                </td>
                                                                                <td className="text-right right-text">
                                                                                    {item.score_points}
                                                                                </td>
                                                                            </tr>
                                                                        )
                                                                    })
                                                                }
                                                            </tbody>
                                                        </Table>}
                                                    {
                                                        (!isPickFantasy && Constants.SELECTED_GAMET != Constants.GameType.LiveStockFantasy && c_vc) &&
                                                        <div>
                                                            <Table responsive className="mb-0">
                                                                {
                                                                    (!_isEmpty(bonus_scoring_rules) || (c_vc.c_point > 0 || c_vc.vc_point > 0))
                                                                    &&
                                                                    <thead>
                                                                        <tr>
                                                                            <th>{AppLabels.BONUS}</th>
                                                                            <th></th>
                                                                        </tr>
                                                                    </thead>
                                                                }
                                                                <tbody>
                                                                    {
                                                                        _Map(bonus_scoring_rules, (item, idx) => {
                                                                            return (
                                                                                <tr key={idx}>
                                                                                    <td className="">
                                                                                        {item.score_position}
                                                                                    </td>
                                                                                    <td className="text-right right-text">
                                                                                        {item.score_points}
                                                                                    </td>
                                                                                </tr>
                                                                            )
                                                                        })
                                                                    }
                                                                </tbody>
                                                            </Table>
                                                            {
                                                                (c_vc.c_point > 0 || c_vc.vc_point > 0) &&
                                                                <Table responsive>
                                                                    <tbody>
                                                                        {c_vc.c_point > 0 &&
                                                                            <tr>
                                                                                <td>{(is_tour_game && sportsSelected != SportsIDs.tennis) ? CommonLabels.TURBO : AppLabels.CAPTAIN}</td>
                                                                                <td className="text-right right-text">
                                                                                    {(sportsSelected != SportsIDs.badminton)
                                                                                        ?
                                                                                        c_vc.c_point + ' X'
                                                                                        :
                                                                                        c_vc.vc_point + ' X'
                                                                                    }
                                                                                </td>
                                                                            </tr>
                                                                        }
                                                                        {c_vc.vc_point > 0 && !is_tour_game &&
                                                                            (sportsSelected != SportsIDs.badminton) &&
                                                                            <tr>
                                                                                <td>{AppLabels.VICE_CAPTAIN}</td>
                                                                                <td className="text-right right-text">
                                                                                    {
                                                                                        c_vc.vc_point + ' X'
                                                                                    }
                                                                                </td>
                                                                            </tr>
                                                                        }
                                                                    </tbody>
                                                                </Table>
                                                            }
                                                        </div>
                                                    }
                                                    {
                                                        !_isEmpty(economy_scoring_rules) && (!is_tour_game && !isPickFantasy && Constants.SELECTED_GAMET != Constants.GameType.LiveStockFantasy) && <Table responsive>
                                                            <thead>
                                                                <tr>
                                                                    <th>{AppLabels.ECONOMY_RATE}</th>
                                                                    <th></th>
                                                                </tr>
                                                            </thead>
                                                            <tbody>
                                                                {
                                                                    _Map(economy_scoring_rules, (item, idx) => {
                                                                        return (
                                                                            <tr key={idx}>
                                                                                <td className="">
                                                                                    {item.score_position}
                                                                                </td>
                                                                                <td className="text-right right-text">
                                                                                    {item.score_points}
                                                                                </td>
                                                                            </tr>
                                                                        )
                                                                    })
                                                                }
                                                            </tbody>
                                                        </Table>}
                                                    {
                                                        !is_tour_game && !isPickFantasy && Constants.SELECTED_GAMET != Constants.GameType.LiveStockFantasy && <Table responsive>
                                                            <thead>
                                                                <tr>
                                                                    <th></th>
                                                                </tr>
                                                            </thead>
                                                            <tbody>
                                                                {
                                                                    _Map(pitching_scoring_rules, (item, idx) => {
                                                                        return (
                                                                            <tr key={idx}>
                                                                                <td className="">
                                                                                    {item.score_position}
                                                                                </td>
                                                                                <td className="text-right right-text">
                                                                                    {item.score_points}
                                                                                </td>
                                                                            </tr>
                                                                        )
                                                                    })
                                                                }
                                                            </tbody>
                                                        </Table>}
                                                    {
                                                        !is_tour_game && !isPickFantasy && hitting_scoring_rules.length > 0 && Constants.SELECTED_GAMET != Constants.GameType.LiveStockFantasy &&
                                                        <Table responsive>
                                                            <thead>
                                                                <tr>
                                                                    <th>{hitting_scoring_rules[0].scoring_category_name}</th>
                                                                    <th></th>
                                                                </tr>
                                                            </thead>
                                                            <tbody>
                                                                {
                                                                    _Map(hitting_scoring_rules, (item, idx) => {
                                                                        return (
                                                                            <tr key={idx}>
                                                                                <td className="">
                                                                                    {item.score_position}
                                                                                </td>
                                                                                <td className="text-right right-text">
                                                                                    {item.score_points}
                                                                                </td>
                                                                            </tr>
                                                                        )
                                                                    })
                                                                }
                                                            </tbody>
                                                        </Table>
                                                    }
                                                    {
                                                        !is_tour_game && !isPickFantasy && strike_scoring_rules.length > 0 && Constants.SELECTED_GAMET != Constants.GameType.LiveStockFantasy &&
                                                        <Table responsive>
                                                            <thead>
                                                                <tr>
                                                                    <th>{AppLabels.STRIKE_RATE}</th>
                                                                    <th></th>
                                                                </tr>
                                                            </thead>
                                                            <tbody>
                                                                {
                                                                    _Map(strike_scoring_rules, (item, idx) => {
                                                                        return (
                                                                            <tr key={idx}>
                                                                                <td className="">
                                                                                    {item.score_position}
                                                                                </td>
                                                                                <td className="text-right right-text">
                                                                                    {item.score_points}
                                                                                </td>
                                                                            </tr>
                                                                        )
                                                                    })
                                                                }
                                                            </tbody>
                                                        </Table>
                                                    }
                                                </Panel.Body>
                                            </Panel.Collapse>
                                        </Panel>
                                    </div>
                                </div>
                                <div className='quizrules-wrap' style={{ display: "none" }} >
                                    <div className='quizrules-heading'>Live Quiz</div>
                                    <p>Participate in multiple contests for the quiz for more returns</p>
                                    <div className='quizrules-shadow sh-lt-green'>
                                        8 Questions, 10 seconds each
                                    </div>
                                    <div className='quizrules-quote'>
                                        This quiz consists of <strong>8 questions</strong> and you get <span className='quiz-noti qn-primary'>10 sec</span> to answer for every question
                                    </div>
                                    <div className='quizrules-quote'>
                                        Max quiz points that can be earned is <span className='quiz-noti qn-success'>230</span> in case all your answers are correct.
                                    </div>
                                    <div className='quizrules-shadow sh-orange'>
                                        Score extra for quick answers
                                    </div>
                                    <div className='quizrules-quote'>
                                        Earn   <span className='quiz-noti qn-success'>2</span>   extra points for each second saved with a correct answer
                                    </div>
                                    <div className='quizrules-shadow sh-lt-blue'>
                                        Accuracy Bonus
                                    </div>
                                    <div className='quizrules-quote'>
                                        Receive an additional  <span className='quiz-noti qn-success'>10</span>  points if your accuracy exceeds <strong>70%</strong>
                                    </div>
                                    <div className='quizrules-shadow sh-green'>
                                        Join more win more
                                    </div>
                                    <div className='quizrules-quote'>
                                        Accumulate winnings from all contests joined when the quiz concludes
                                    </div>
                                    <div className='quizrules-shadow sh-alice-blue'>
                                        Leaderboard
                                    </div>
                                    <div className='quizrules-quote'>
                                        Your total category points earned determines your position on the leaderboard
                                    </div>
                                </div>
                            </Tab>

                            {(Constants.SELECTED_GAMET == Constants.GameType.MultiGame || MULTI_VALIDATION == 2) ?
                                <Tab eventKey={4} title={AppLabels.FIXTURE_TAB}>
                                    <InfiniteScroll
                                        style={{ overflow: 'hidden !important' }}
                                        pullDownToRefresh={false}
                                        dataLength={!_isUndefined(LobyyData.match_list) && LobyyData.match_list && LobyyData.match_list.length}
                                        scrollableTarget='test'>
                                        <div className="collection-list-wrapper p0 fixture-multigame">
                                            {
                                                (!_isUndefined(LobyyData.match_list) && LobyyData.match_list.length > 0 ?
                                                    <FixtureDetail data={ContestDetail} LobyyData={LobyyData} />
                                                    :
                                                    (!_isUndefined(LobyyData.match_list) && LobyyData.match_list.length === 0) &&
                                                    <NoDataView
                                                        BG_IMAGE={Images.no_data_bg_image}
                                                        CENTER_IMAGE={Images.NO_DATA_VIEW}
                                                        MESSAGE_1={AppLabels.NO_FIXTURES_MSG1}
                                                        MESSAGE_2={AppLabels.NO_FIXTURES_MSG2}
                                                        onClick_2={this.joinContest} />
                                                )}
                                        </div>
                                    </InfiniteScroll>
                                </Tab> : ''
                            }
                            <span style={{ width: 'calc(100% / ' + ((Constants.SELECTED_GAMET == Constants.GameType.MultiGame || MULTI_VALIDATION == 2) ? (showtab ? 4 : 3) : (showtab ? 3 : 2)) + ')', left: 'calc(' + (100 / ((Constants.SELECTED_GAMET == Constants.GameType.MultiGame || MULTI_VALIDATION == 2) ? (showtab ? 4 : 3) : (showtab ? 3 : 2)) * (activeSTIDx - 1)) + '%)' }} className="active-nav-indicator con-detail"></span>
                        </Tabs>
                        {
                            !joinBtnVisibility && showError && this.showPrivateContestError()
                        }
                    </Modal.Body>
                </Modal>
                {
                    showSharContestModal &&
                    <ShareContestModal
                        IsShareContestModalShow={this.shareContestModalShow}
                        IsShareContestModalHide={this.shareContestModalHide}
                        FixturedContestItem={this.state.FixtureData}
                        LobyyData={this.state.LobyyData}
                        isResponsive={isResponsiveModule()} />
                }
                {
                    showCollectionInfo &&
                    <CollectionInfoModal IsCollectionInfoShow={showCollectionInfo} IsCollectionInfoHide={this.CollectionInfoHide} />
                }
            </div >
        );
    }
}
ContestDetailModal.defaultProps = {
    isResponsive: false,
}
export default withRouter(ContestDetailModal)