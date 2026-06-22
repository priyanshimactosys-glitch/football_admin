import React from 'react';
import { Tab, Row, Col, OverlayTrigger, Tooltip } from "react-bootstrap";
import { SportsIDs } from 'JsonFiles';
import { AL, AppLabels } from "helper/AppLabels";
import * as WSC from "WSHelper/WSConstants";
import { Helmet } from "react-helmet";
import MetaData from "helper/MetaData";
import Skeleton, { SkeletonTheme } from 'react-loading-skeleton';
import CustomHeader from 'components/CustomHeader';
import { MomentDateComponent, NoDataView } from 'Component/CustomComponent';
import { getMatchScorecardStats, getMultigameStats, getUserMatchContest } from 'WSHelper/WSCallings';
import Images from 'components/images';
import { AppSelectedSport, DARK_THEME_ENABLE, GameType, SELECTED_GAMET } from 'helper/Constants';
import { MomentDateComponentNew } from 'Component/CustomComponent';
import * as NC from "WSHelper/WSConstants";
import { Utilities, _filter, _Map, prizeDataInclude, _isEmpty, isResponsiveModule, formatEntryFee, updatePrizeDistribution } from 'Utilities/Utilities';
import Stats from 'views/Leaderboard/Stats';
import ScoreCard from 'views/Leaderboard/ScoreCard';
import ls from 'local-storage';
import FieldViewRight from 'DFS/FieldViewRight';
import WSManager from 'WSHelper/WSManager';
import _ from 'lodash';
import { socketConnect } from 'socket.io-react';
import HeaderStatusComponent from 'views/Leaderboard/HeaderStatusComponent';
import { Trans } from 'react-i18next';
import LazyImage from 'LazyImage';
import Slider from "react-slick";
import MultiFixtureCard from './MultiFixtureCard';
import ViewBreakupModal from './ViewBreakupModal';
const Shimmer = () => {
    return (
        <SkeletonTheme color={DARK_THEME_ENABLE ? "#161920" : null} highlightColor={DARK_THEME_ENABLE ? "#0E2739" : null}>
            <div className="ranking-list shimmer margin-2p">
                <div className="display-table-cell pointer-cursor">
                    <figure className="user-img shimmer">
                        <Skeleton circle={true} width={40} height={40} />
                    </figure>
                    <div className="user-name-container shimmer">
                        <Skeleton width={'50%'} height={5} />
                    </div>
                </div>
                <div className="display-table-cell pointer-cursor">
                    <Skeleton width={'30%'} height={5} />
                </div>
                <div className="display-table-cell pointer-cursor">
                    <Skeleton width={'30%'} height={5} />
                </div>
                <div className="display-table-cell pointer-cursor">
                    <Skeleton width={'30%'} height={5} />
                </div>
                <div className="display-table-cell pointer-cursor">
                    <Skeleton width={'30%'} height={5} />
                </div>
            </div>
        </SkeletonTheme>
    )
}
class FixtureDetail extends React.PureComponent {
    constructor(props) {
        super(props);
        this.state = {
            activeKey: '1',
            fixtureData: this.props.location.state.rootItem,
            fixtureDetail: '',
            scoreCardData: '',
            isLoaderShow: false,
            ShimmerList: [1, 2, 3, 4, 5, 1, 2, 3, 4, 5, 1, 2, 3, 4, 5],
            selectedTab: 0,
            statsData: '',
            isRefresh: false,
            status: 0,
            leagueId: '',
            seasonGameUid: '',
            collectionMasterId: '',
            isMultiDFS: SELECTED_GAMET == GameType.DFS && Utilities.getMasterData().dfs_multi == 1,
            contestList: [],
            teamList: [],
            status: '',
            sideView: false,
            updateTeamDetails: null,
            matchId: this.props.location && this.props.location.state && this.props.location.state.rootItem ? this.props.location.state.rootItem.match_list > 0 && this.props.location.state.rootItem.match_list[0].season_game_uid : '',
            pointsTrigger: false,
            multiStats: [],
            multiScoreData: [],
            isMultiStats: false,
            highlightedCardIndex: 0,
            manageState: true,
            viewBreakup : false
        }
    }
    updateScore = (obj) => {
        const { fixtureData } = this.state
        if (fixtureData.status == 1 && fixtureData.collection_master_id == obj.collection_master_id) {
            this.setState({
                pointsTrigger: true
            });
        }
    }
    addSocketListner = () => {
        const { socket } = this.props;
        let { user_id } = ls.get('profile');
        socket.emit('dfs_points', { user_id: user_id });
        socket.on('dfs_points', (obj) => {
            if (obj != undefined) {
                this.updateScore(obj)
            }
        })
    }
    componentWillUnmount() {
        const { socket } = this.props
        socket.off('dfs_points')
    }
    componentDidMount() {
        if (ls.get('showFDtab')) {
            this.setState({
                selectedTab: ls.get('showFDtab')
            })
        }
        ls.set('showFDtab', this.state.selectedTab)
    }
    // shouldComponentUpdate(nextProps, nextState) {
    //     return this.state.sideView !== nextState.sideView || 
    //            ((this.props.location.state.rootItem && this.props.location.state.rootItem.match_list && this.props.location.state.rootItem.match_list.length > 1) ? this.state.fixtureData == nextState.fixtureData : this.state.fixtureData !== nextState.fixtureData  ) ||  this.state.selectedTab !== nextState.selectedTab;
    // }
    componentWillMount() {
        this.setLocationState()
        this.addSocketListner()
    }
    setLocationState = () => {
        if (this.props.location && this.props.location.state) {
            this.setState({
                fixtureData: this.props.location.state.rootItem,
                status: this.props.location.state.status,
                leagueId: this.props.location.state.rootItem.league_id,
                seasonGameUid: SELECTED_GAMET == GameType.DFS && Utilities.getMasterData().dfs_multi == 1 ? this.props.location.state.rootItem.match_list > 0 && this.props.location.state.rootItem.match_list[0].season_id : this.props.location.state.rootItem.season_id,
                collectionMasterId: this.props.location.state.rootItem.collection_master_id
            }, () => {
                this.getMatchContest()
                this.getScoreCard()
            })
        }
    }
    getScoreCard = () => {
        this.setState({ isLoaderShow: true })
        let param = {
            "sports_id": AppSelectedSport,
            "collection_master_id": this.state.collectionMasterId,
        }
        getMatchScorecardStats(param).then((responseJson) => {
            this.setState({ isLoaderShow: false })
            setTimeout(() => {
                this.setState({
                    isRefresh: false
                })
            }, 2000);
            if (responseJson && responseJson.response_code == NC.successCode) {
                let data = responseJson.data
                this.setState({
                    scoreCardData: data.scorecard,
                    statsData: data.stats,
                    fixtureData: this.state.fixtureData && this.state.fixtureData.match_list && this.state.fixtureData.match_list.length > 1
                        ? this.props.location.state.rootItem
                        : data.fixture_details,
                    dt_data: data.dt_data,
                })
            }
        })
    }
    getMatchContest = () => {
        this.setState({
            isLoaderShow: true
        })
        let param = {
            "collection_master_id": this.state.collectionMasterId,
            "sports_id": AppSelectedSport
        }
        getUserMatchContest(param).then((responseJson) => {
            this.setState({
                isLoaderShow: false
            })
            if (responseJson && responseJson.response_code == NC.successCode) {
                const { contest, teams } = responseJson.data
                let contest_list = _Map(contest, item => {
                    let teams = prizeDataInclude(item.teams)
                    return { ...item, prize_distibution_detail: JSON.parse(item.prize_distibution_detail), teams }
                })
                this.setState({
                    contestList: contest_list,
                    teamList: teams,
                    dt_score: responseJson.data.dt_score,
                })
            }
        })
    }
    goBack() {
        this.props.history.goBack();
    }
    onTabClick = (selectedTab) => {
        const { fixtureData, manageState } = this.state;
        this.setState({
            selectedTab: selectedTab
        }, () => {
            if (fixtureData.match_list && fixtureData.match_list.length > 1 && selectedTab == "2" && manageState) {
                this.getMultistats(fixtureData.match_list && fixtureData.match_list[0].season_id)
            }
        })
    }
    handleRefresh = () => {
        this.setState({
            pointsTrigger: false
        });
        if (!this.state.isLoaderShow) {
            this.setState({ isRefresh: true, statsData: '', scoreCardData: '', }, () => {
                this.getMatchContest()
                this.getScoreCard()
            })
        }
    }
    openLineup = (ritem, teamitem, sideView, event, isDreamTeam) => {
        const regex = /[ \/,\s]/g;
        this.setState({ fieldViewBlink: false }, () => { setTimeout(() => { this.setState({ fieldViewBlink: true }) }, 100) })
        let rootitem = ritem
        rootitem.season_game_count = 1
        if (event) {
            event.stopPropagation();
            event.preventDefault()
        }
        this.setState({
            fieldViewRightData: teamitem,
            rootitem: rootitem,
            updateTeamDetails: new Date().valueOf(),
            isDreamTeam: isDreamTeam
        })
        let urlData = rootitem;
        let dateformaturl = Utilities.getUtcToLocal(urlData.season_scheduled_date);
        dateformaturl = new Date(dateformaturl);
        let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
        let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
        dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();
        ls.set('showMyTeam', 1)
        ls.set('showFDtab', this.state.selectedTab)
        if (sideView == false) {
            let url_collection_name = urlData.collection_name.replaceAll(regex, "-")
            let fieldViewPath = rootitem.is_tour_game != 1 ? ('/field-view/' + urlData.home + "-vs-" + urlData.away + "-" + dateformaturl) : ('/field-view/' + url_collection_name + "-" + dateformaturl)
            this.props.history.push({
                pathname: fieldViewPath.toLowerCase(),
                state: {
                    team: teamitem,
                    rootitem: rootitem,
                    from: 'MyContest',
                    isFromtab: 11,
                    isFromMyTeams: isDreamTeam ? false : true,
                    LobyyData: rootitem,
                    resetIndex: 1,
                    isPlayingAnnounced: 0,
                    isReverseF: false,
                    isFromLeaderboard: isDreamTeam ? false : true,
                    fixtureData: this.state.fixtureData,
                    isDreamTeam: isDreamTeam,
                    dt_score: this.state.dt_score,
                    isFrom: 'fixture-detail',
                }
            });
        } else {
            this.setState({
                sideView: sideView
            })
        }
    }
    sideViewHide = () => {
        this.setState({
            sideView: false
        })
    }
    renderGroupName = (GID, childItem) => {
        let GName = '';
        let clsnm = '';
        if (GID == 2) {
            GName = 'h2h'
            clsnm = 'h2h-con'
        }
        else if (GID == 3) {
            GName = 'Top 50%'
            clsnm = 'top-50-con'
        }
        else if (GID == 4) {
            GName = 'beginners'
            clsnm = 'beginners-con'
        }
        else if (GID == 5) {
            GName = 'more'
            clsnm = 'more-con'
        }
        else if (GID == 6) {
            GName = 'free'
            clsnm = 'free-con'
        }
        else if (GID == 7) {
            GName = 'private'
            clsnm = 'private-con'
        }
        else if (GID == 8) {
            GName = 'gang War'
            clsnm = 'gang-con'
        }
        else if (GID == 9) {
            GName = 'hot'
            clsnm = 'hot-con'
        }
        else if (GID == 10) {
            GName = 'Takes all'
            clsnm = 'winners-con'
        }
        else if (GID == 11) {
            GName = 'All Wins'
            clsnm = 'everone-con'
        }
        else if (GID == 12) {
            GName = 'Contest for Champions'
            clsnm = 'champ-con'
        }
        else if (GID == 13) {
            GName = 'hof'
            clsnm = 'hof-con'
        }
        else if (GID == 1) {
            GName = childItem.is_network_contest && childItem.is_network_contest == 1 ? 'Network Game' : 'mega'
            clsnm = 'mega-con'
        }
        else if (Utilities.getMasterData().h2h_challenge == 1 && (GID == Utilities.getMasterData().h2h_data.group_id)) {
            GName = 'h2h-challenge'
            clsnm = 'h2h-challenge'
        }
        return <div className={"contest-type-sec " + clsnm}>{GName}</div>
    }
    openLeaderboard = (e, childItem) => {
        if (e) {
            e.stopPropagation()
        }
        let rootitem = this.state.fixtureData
        rootitem.season_game_count = 1
        this.props.history.push({
            pathname: '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/leaderboard',
            state: {
                rootItem: rootitem,
                contestItem: childItem,
                isFromFD: true,
                status: this.state.status,
                dreamTeamView: this.state.fixtureData && this.state.fixtureData.match_list && this.state.fixtureData.match_list.length > 1 ? true : false
            }
        })
    }
    handleTabScroll = (eventKey) => {
        const teamDivs = document.querySelectorAll('.team-dt-lft');
        teamDivs.forEach(div => {
            div.scrollTo(0, 0);
        });
        const scoreDivs = document.querySelectorAll('.entry-dt-rgt');
        scoreDivs.forEach(div => {
            div.scrollTo(0, 0);
        });
    }
    getPrizeAmount = (conItem) => {
        if (this.state.status == 1 || this.state.status == 2) {
            return conItem.prize_pool == 0 ? 'Practice Contest' : <span>{Utilities.getMasterData().currency_code}{Utilities.formatPrizePool(parseFloat(conItem.prize_pool).toFixed(0))}</span>
        }
        var prize_data = conItem.prize_distibution_detail;
        let is_tie_breaker = 0;
        let prizeAmount = { 'real': 0, 'bonus': 0, 'point': 0 };
        return (
            <React.Fragment>
                {
                    prize_data && prize_data.map(function (lObj, lKey) {
                        var amount = 0;
                        if (lObj.max_value) {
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
                        <span >{Utilities.getMasterData().currency_code}{Utilities.getPrizeInWordFormat(prizeAmount.real)}</span>
                        : is_tie_breaker == 0 && prizeAmount.bonus > 0 ? <span><i className="icon-bonus" width="13px" height="14px" />{Utilities.numberWithCommas(parseFloat(prizeAmount.bonus).toFixed(0))}</span>
                            : is_tie_breaker == 0 && prizeAmount.point > 0 ? <span style={{ display: 'inlineBlock' }}> <LazyImage style={{ marginTop: '2px' }} src={Images.IC_COIN} width="12px" height="12px" />{Utilities.numberWithCommas(parseFloat(prizeAmount.point).toFixed(0))}</span>
                                : prizeAmount.bonus == 0 && prizeAmount.real == 0 && prizeAmount.point == 0 ? 'Practice Contest' : AppLabels.PRIZES
                }
            </React.Fragment>
        )
    }
    getCurrentWinnigAmount = (data, team_item, prize_data) => {
        var rank = parseInt(team_item.game_rank);
        var winning = 0;
        if (this.state.status == 2) {
            winning = parseFloat(team_item.amount);
        } else {
            if (prize_data) {
                prize_data.map(function (lObj, lKey) {

                    if (rank >= parseInt(lObj.min) && rank <= parseInt(lObj.max)) {
                        if (lObj.prize_type == 1)
                            winning = parseFloat(lObj.amount);
                    }
                })
            }
        }
        return winning;
    }
    isWinner = (team_item, prize_data) => {
        var rank = parseInt(team_item.game_rank);
        var winning = false;
        if (this.state.status == 2) {
            return team_item.is_winner == 1;
        } else {
            if (prize_data) {
                for (let i = 0; i < prize_data.length; i++) {
                    let lObj = prize_data[i]
                    if (rank >= parseInt(lObj.min) && rank <= parseInt(lObj.max)) {
                        if (lObj.prize_type == 0) {
                            winning = parseFloat(lObj.amount) > 0;
                            break;
                        } else if (lObj.prize_type == 1) {
                            winning = parseFloat(lObj.amount) > 0;
                            break;
                        } else if (lObj.prize_type == 2) {
                            winning = lObj.max_value > 0;
                            break;
                        } else if (lObj.prize_type == 3) {
                            winning = lObj.max_value.length > 0;
                            break;
                        }
                    }
                }
            }
        }
        return winning;
    }
    getCurrentWinnigContestAmount = (data, team_item, prize_data, isTotal) => {
        var rank = parseInt(team_item.game_rank);
        var winning = '';
        if (this.state.status == 2) {
            if (parseFloat(team_item.bonus) > 0) {
                winning = <span><i className="icon-bonus" width="13px" height="14px" />{Utilities.numberWithCommas(parseFloat(team_item.bonus).toFixed(2))}</span>;
            } else if (parseFloat(team_item.amount) > 0) {
                winning = `${Utilities.getMasterData().currency_code}${Utilities.formatPrizePool(team_item.amount)}`;
            } else if (parseFloat(team_item.coin) > 0) {
                winning = <span style={{ display: 'inlineBlock' }}> <LazyImage style={{ marginTop: '2px' }} src={Images.IC_COIN} width="12px" height="12px" />{Utilities.numberWithCommas(parseFloat(team_item.coin).toFixed(2))}</span>
            } else if (team_item.merchandise && team_item.merchandise.length > 0) {
                winning = team_item.merchandise;
            }
        } else {
            if (prize_data) {
                prize_data.map(function (lObj, lKey) {
                    if (rank >= parseInt(lObj.min) && rank <= parseInt(lObj.max)) {
                        if (lObj.prize_type == 0) {
                            winning = <span><i className="icon-bonus" width="13px" height="14px" />{Utilities.numberWithCommas(parseFloat(lObj.amount).toFixed(2))}</span>;
                        } else if (lObj.prize_type == 1) {
                            winning = `${Utilities.getMasterData().currency_code}${Utilities.formatPrizePool(lObj.amount)}`;
                        } else if (lObj.prize_type == 2) {
                            winning = <span style={{ display: 'inlineBlock' }}> <LazyImage style={{ marginTop: '2px' }} src={Images.IC_COIN} width="12px" height="12px" />{Utilities.numberWithCommas(parseFloat(lObj.max_value).toFixed(2))}</span>
                        } else if (lObj.prize_type == 3) {
                            if (isTotal)
                                winning = 0;
                            else
                                winning = lObj.max_value;
                        }
                    }
                })
            }
        }
        return winning;
    }
    getTotalCurrentWinnigAmount = (contestList) => {
        var winning = 0;
        contestList.map((item) => {
            item.teams.map((titem, idx) => {
                winning = winning + this.getCurrentWinnigAmount(item, titem, item.prize_distibution_detail, true)
            })
        })
        return parseFloat(winning).toFixed(2);
    }
    getWinnigContest = (contestList) => {
        var contestCount = 0;

        contestList.map((item) => {
            if (this.getWinnerCheck(item))
                contestCount = contestCount + 1;
        })
        return contestCount;
    }
    getWinnerCheck = (data) => {
        var isWinner = false;
        if (data.status == 1) {
            Object.entries(data.teams).map(([key, value], idx) => {
                const fitem = data.prize_distibution_detail.find((pddItem) => pddItem.min >= value.game_rank && pddItem.max <= value.game_rank)
                if (fitem) {
                    isWinner = true;
                }
            })
        } else {
            Object.entries(data.teams).map(([key, value], idx) => {
                if (value.is_winner && value.is_winner == '1') {
                    isWinner = true;
                }
            })
        }
        return isWinner;
    }
    // formatPrizePool = (value) => {
    //     if (typeof value !== 'number') {
    //         value = parseFloat(value);
    //     }
    //     if (value >= 10000000) {
    //         const croreValue = value / 10000000;
    //         return croreValue % 1 === 0 ? `${croreValue.toFixed(0)} crore` : `${croreValue.toFixed(1)} crore`;
    //     } else if (value >= 100000) {
    //         const lakhValue = value / 100000;
    //         return lakhValue % 1 === 0 ? `${lakhValue.toFixed(0)} lakh` : `${lakhValue.toFixed(1)} lakh`;
    //     }
    //     return value % 1 === 0 ? `${value.toFixed(0)}` : `${value}`;
    // }


    formatPrizePool = (value) => {
        if (typeof value !== 'number') {
            value = parseFloat(value);
        }
        value = Math.ceil(value);
        if (value >= 10000000) {
            const croreValue = value / 10000000;
            return croreValue % 1 === 0
                ? `${croreValue.toFixed(0)} crore`
                : `${Math.ceil(croreValue)} crore`;
        } else if (value >= 100000) {
            const lakhValue = value / 100000;
            return lakhValue % 1 === 0
                ? `${lakhValue.toFixed(0)} lakh`
                : `${Math.ceil(lakhValue)} lakh`;
        }
        return `${value}`;
    };


    getPrizeForRank = (rank, _prize, isPrize, data) => {
        const prize_detail = _prize;
        let lastElement = prize_detail.slice(-1);
        const sortedData = prize_detail && prize_detail.sort((a, b) => parseInt(a.min) - parseInt(b.min));
        const prize = sortedData && sortedData.find((prize) => {
            const minRank = parseInt(prize.min);
            const maxRank = parseInt(prize.max);
            return rank >= minRank && rank <= maxRank;
        });
        return prize ? (
            <div className="cell">
                {
                    isPrize && prize.prize_type == 3 ? (
                        <div className="val"> {prize.max_value}</div>
                    ) :
                        prize && prize.prize_type == 0 ? (
                            <div className="val"> {prize.amount > 0 ? <> <i className="icon-bonus" style={{ position: 'relative', bottom: '2px' }}></i> {data.guaranteed_prize == "3" ? this.formatPrizePool(prize.amount) : this.formatPrizePool(prize.max_value)} </> : 'Glory awaits!'}</div>
                        ) : prize && prize.prize_type == 1 ? (
                            <div className="val">
                                {
                                    prize.amount > 0 ? <>
                                        {Utilities.getMasterData().a_free_to_play == '1' ? <LazyImage src={Images.IC_COIN} width="15px" height="15px" /> : Utilities.getMasterData().currency_code}{(data.guaranteed_prize == "3" ? this.formatPrizePool(prize.amount) : this.formatPrizePool(prize.min_value))}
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
                                                style={{ marginTop: "-3px" }}
                                                src={Images.IC_COIN}
                                                width="14px"
                                                height="14px"
                                            /> {data.guaranteed_prize == "3" ? this.formatPrizePool(prize.amount) : this.formatPrizePool(prize.max_value)}
                                        </>
                                        :
                                        'Glory awaits!'
                                }
                            </div>
                        ) : prize && prize.prize_type == 3 ? (
                            <div className="val">{data.guaranteed_prize == "3" ? this.formatPrizePool(prize.amount) : this.formatPrizePool(prize.max_value)}</div>
                        ) : prize && prize.prize_type == 4 ? (
                            <div className="val">{Utilities.getMasterData().a_free_to_play == '1' ? <LazyImage
                                src={Images.IC_COIN} width="15px" height="15px" /> : Utilities.getMasterData().currency_code} {data.guaranteed_prize == "3" ? this.formatPrizePool(prize.amount) : this.formatPrizePool(prize.max_value)}</div>
                        ) : (
                            "--"
                        )}
            </div>
        ) : null
    }
    handleJson = (data) => {
        try {
            return JSON.parse(data)
        } catch {
            return data
        }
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
    getPrizeAmount = (conItem) => {
        if (this.state.status == 1 || this.state.status == 2) {
            return conItem.prize_pool == 0 ? 'Practice Contest' : <span>{Utilities.getMasterData().currency_code}{Utilities.formatPrizePool(parseFloat(conItem.prize_pool).toFixed(0))}</span>
        }
        var prize_data = conItem.prize_distibution_detail;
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
                        <span >{Utilities.getMasterData().currency_code}{Utilities.getPrizeInWordFormat(prizeAmount.real)}</span>
                        : is_tie_breaker == 0 && prizeAmount.bonus > 0 ? <span><i className="icon-bonus" width="13px" height="14px" />{Utilities.numberWithCommas(parseFloat(prizeAmount.bonus).toFixed(0))}</span>
                            : is_tie_breaker == 0 && prizeAmount.point > 0 ? <span style={{ display: 'inlineBlock' }}> <LazyImage style={{ marginTop: '2px' }} src={Images.IC_COIN} width="12px" height="12px" />{Utilities.numberWithCommas(parseFloat(prizeAmount.point).toFixed(0))}</span>
                                : prizeAmount.bonus == 0 && prizeAmount.real == 0 && prizeAmount.point == 0 ? 'Practice Contest' : AppLabels.PRIZES
                }
            </React.Fragment>
        )
    }
    expandComponent = (e, index) => {
        e.preventDefault();
        e.stopPropagation();
        const newStates = this.state.contestList.map((item, idx) => {
            if (index === idx) {
                if (item.expanded) {
                    return { ...item, expanded: false }
                } else {
                    return { ...item, expanded: true }
                }
            }
            return { ...item }
        })
        this.setState({ contestList: newStates })
    }
    getTeamContestJoindedInvestedT = (teamItem, contest_list) => {
        let joinedTeamContest = 0;
        let investedOnTeam = 0;
        _Map(contest_list, (item) => {
            for (let i = 0; i < item.teams.length; i++) {
                if (item.teams[i].lineup_master_id == teamItem.lineup_master_id) {
                    joinedTeamContest = joinedTeamContest + 1;
                    investedOnTeam = investedOnTeam + parseFloat(item.entry_fee)
                    break;
                }
            }
        })
        return { joinedTeamContest, investedOnTeam };
    }
    getTeamContestJoindedInvested = (teamItem) => {
        let joinedTeamContest = 0;
        let investedOnTeam = 0;
        _Map(this.state.contestList, (item) => {
            for (let i = 0; i < item.teams.length; i++) {
                if (item.teams[i].lineup_master_id == teamItem.lineup_master_id) {
                    joinedTeamContest = joinedTeamContest + 1;
                    investedOnTeam = investedOnTeam + parseFloat(item.entry_fee)
                    break;
                }
            }
        })
        return { joinedTeamContest, investedOnTeam };
    }
    getTeamContestWinning = (teamItem) => {
        let winning = 0;
        _Map(this.state.contestList, (item) => {
            let contestTeamItem = item.teams.find((itm) => itm.lineup_master_id == teamItem.lineup_master_id)
            if (contestTeamItem) {
                if (this.state.status == 1) {
                    winning = winning + this.getCurrentWinnigAmount(item, contestTeamItem, item.prize_distibution_detail);
                } else {
                    winning = winning + parseFloat(contestTeamItem.amount);
                }
            }
        })
        return winning;
    }
    isInWinningZone = (teamItem) => {
        let isWinner = false;
        _Map(this.state.contestList, (item) => {
            for (let i = 0; i < item.teams.length; i++) {
                if (item.teams[i].lineup_master_id == teamItem.lineup_master_id && item.teams[i].is_winner == 1) {
                    isWinner = true;
                    break;
                }
            }
        })
        return isWinner;
    }
    getMultistats = async (id) => {
        let param = {
            season_id: id,
            collection_master_id: this.state.collectionMasterId,
            sports_id: AppSelectedSport,
        };
        try {
            let apiResponse = await getMultigameStats(param);
            let data = apiResponse.data;

            this.setState({
                scoreCardData: data.scorecard,
                statsData: data.stats,
                multiStats: data.fixture_details,
                isMultiStats: true,
                manageState: false
            });
        } catch (error) {
            console.error("Error fetching multi stats:", error);
        }
    };
    handleCardClick = (index) => {
        this.setState({
            highlightedCardIndex: index,
        });
    };

    viewBreakupModal = () => {
        this.setState({
            viewBreakup: true
        })
    }
    hideViewBreakup = () => {
        this.setState({
            viewBreakup: false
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
        const HeaderOption = {
            back: true,
            fixture: false,
            hideShadow: true,
            isPrimary: DARK_THEME_ENABLE ? false : true,
            centerStatus: this.state.status == 2 ? AL.COMPLETED : AL.LIVE,
            status: this.state.status,
            isMultiDFS: this.state.isMultiDFS || false
        }
        var settings = {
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
                        slidesToShow: 2.2,
                    }

                },
            ]
        };
        const {
            scoreCardData,
            fixtureData,
            isLoaderShow,
            selectedTab,
            statsData,
            isRefresh,
            contestList,
            teamList,
            matchId,
            pointsTrigger,
            sideView,
            viewBreakup
        } = this.state;
        let scoreData = fixtureData && fixtureData.score_data;
        let windowWidth = window.innerWidth
        let is_tour_game = fixtureData && fixtureData.is_tour_game == 1 ? true : false
        let iFrameUrl = process.env.REACT_APP_IFRAME_URL;
        let replaceColor = !_isEmpty(Utilities.getMasterData().theming) ? Utilities.getMasterData().theming.p_color.replace('#', "") : '#fff';
        let replaceColorText = !_isEmpty(Utilities.getMasterData().theming) ? Utilities.getMasterData().theming.p_text.replace('#', "") : '#fff';
        const team_uid_s = !_isEmpty(fixtureData.team_batting_order) ? fixtureData.team_batting_order[0].team_uid : fixtureData.home_uid;
        const totalWin = this.getTotalCurrentWinnigAmount(contestList);
        const { sponser_footer_banner } = Utilities.getMasterData().sponser_footer_banner;
        let officialBannerList = sponser_footer_banner.filter(banner => banner.category_id == 1)

        const filterData = contestList;
        let totalAmount = 0;
        let totalBonus = 0;
        let totalCoin = 0;
        let totalMerch = 0;
        filterData.forEach(item => {
            totalAmount += parseFloat(item.amount || 0);
            totalBonus += parseFloat(item.bonus || 0);
            totalCoin += parseFloat(item.coin || 0);
            totalMerch += item.merchandise ? item.merchandise.length : 0;
        });

        return (
            <>
                <div {...{ className: `responsive-container fixture-detail ${isResponsiveModule(1)}` }}>
                    <div className="right-column">
                        {
                            isResponsiveModule() &&
                            <div {...{ className: `tour-backheader pad ${isResponsiveModule(1)}` }}>
                                <div className="row">
                                    <div className="col">
                                        <div className="fixture-flex title-center">
                                            <div className='backheader-lft'>
                                                <button className='btn btn-back-custom lobby-tour-view btn-rounded' onClick={() => this.props.history.goBack()}><Trans>Back</Trans></button>
                                                <div className='tour-back-title-container'>
                                                    <div className="tour-back-title">{fixtureData.collection_name}</div>
                                                    <div className="league-name alt-center">{fixtureData.league_name}</div>
                                                </div>
                                            </div>
                                            {Utilities.getMasterData().allow_sponsors == 1 && !_isEmpty(officialBannerList) &&
                                                <div className='sponsor-wrap'>
                                                    <div className='spon-title'><Trans>Official Sponsors</Trans></div>
                                                    <div className='header-sponsor-wrap'>
                                                        {officialBannerList.map((item, idx) => (
                                                            <LazyImage key={item.id} src={Utilities.getUploadURL("sponserimage/" + item.image)} alt={`Banner ${item.id}`} className='head-sp-img' />
                                                        ))}
                                                    </div>
                                                </div>}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        }
                        <HeaderStatusComponent HeaderOption={HeaderOption}
                            {...this.props} />
                        <div className={` bg-white  ${isResponsiveModule(1)}` + (AppSelectedSport == SportsIDs.cricket ? '' : ' only-stats') + (scoreData && scoreData[2] ? ' multi-inn' : '')}>
                            <Helmet titleTemplate={`${MetaData.template} | %s`}>
                                <title>{MetaData.leaderboard.title}</title>
                                <meta name="description" content={MetaData.leaderboard.description} />
                                <meta name="keywords" content={MetaData.leaderboard.keywords}></meta>
                            </Helmet>
                            <CustomHeader
                                HeaderOption={HeaderOption}
                                {...this.props} />
                            {
                                fixtureData && fixtureData.match_list && fixtureData.match_list.length > 1 ?
                                    <div className={`match-header-sec ${fixtureData && fixtureData.match_list && fixtureData.match_list.length > 1 ? " match-header-sec-new-multi" : "match-header-sec-new"} ${isResponsiveModule(1)}`}>
                                        <div className='multigame-name'>
                                            <div className="multigame-collection">{fixtureData.collection_name}</div>
                                            <div className="multigame-collection-time">
                                                {
                                                    this.state.status == 2 ?
                                                        <span><MomentDateComponent data={{ date: fixtureData.season_scheduled_date, format: "D MMMM" }} /> </span>
                                                        : <span className='mobile-view-show'><MomentDateComponent data={{ date: fixtureData.season_scheduled_date, format: "D MMMM" }} /> </span>
                                                }
                                            </div>
                                        </div>
                                    </div>
                                    :
                                    iFrameUrl && this.state.status == 1 && AppSelectedSport == SportsIDs.cricket ?
                                        <div className={`iframe-live-widget ${isResponsiveModule(1)}`}>
                                            <iframe className="" id="player" type="text/html" src={`${iFrameUrl}${matchId}&bg_color=${replaceColor}&bx_color=fff&tx_color=${replaceColorText}`}
                                                frameborder="0"></iframe>
                                        </div>
                                        :
                                        <>
                                            <div className={`match-header-sec ${fixtureData && fixtureData.match_list && fixtureData.match_list.length > 1 ? " match-header-sec-new-multi" : "match-header-sec-new"} ${isResponsiveModule(1)}`}>
                                                <i className='icon-left-arrow backto-scr' onClick={() => this.props.history.goBack()}></i>
                                                {
                                                    AppSelectedSport == SportsIDs.MOTORSPORTS || AppSelectedSport == SportsIDs.tennis || AppSelectedSport == SportsIDs.golf ?
                                                        <>
                                                            <div className="mt-match-stats">
                                                                <div className="coll-nm">{fixtureData.collection_name}</div>
                                                                <div className="coll-dt"><span><MomentDateComponentNew data={{ date: fixtureData.season_scheduled_date, format: "D MMM" }} /></span></div>
                                                            </div>
                                                        </>
                                                        :
                                                        <>
                                                            <div className="matc-stats">
                                                                <div className="left-sec left-sec-desktop">
                                                                    <LazyImage className='left-sec-img' src={Utilities.teamFlagURL(fixtureData.home_uid == team_uid_s ? fixtureData.home_flag : fixtureData.away_flag)} alt="" />
                                                                    <div className="tm-nm">{fixtureData.home_uid == team_uid_s ? fixtureData.home : fixtureData.away}</div>
                                                                    {
                                                                        !isLoaderShow && !isRefresh &&
                                                                        <>
                                                                            {
                                                                                AppSelectedSport == SportsIDs.cricket ?
                                                                                    <>
                                                                                        {
                                                                                            scoreData && scoreData[1] ?
                                                                                                <>
                                                                                                    <>
                                                                                                        {
                                                                                                            fixtureData.home_uid == team_uid_s
                                                                                                                ?
                                                                                                                <div className={"tm-score" + (scoreData[2] ? ' second-inn' : '')}>
                                                                                                                    {scoreData[1].home_team_score}/{scoreData[1].home_wickets}
                                                                                                                    <div className={"tm-over" + (scoreData[2] ? ' second-inn' : '')}>
                                                                                                                        {scoreData[1].home_overs}
                                                                                                                    </div>
                                                                                                                </div>
                                                                                                                :
                                                                                                                <div className={"tm-score" + (scoreData[2] ? ' second-inn' : '')}>
                                                                                                                    {scoreData[1].away_team_score}/{scoreData[1].away_wickets}
                                                                                                                    <div className={"tm-over" + (scoreData[2] ? ' second-inn' : '')}>
                                                                                                                        {scoreData[1].away_overs}
                                                                                                                    </div>
                                                                                                                </div>}
                                                                                                    </>
                                                                                                    {
                                                                                                        scoreData[2] &&
                                                                                                        <>
                                                                                                            {
                                                                                                                fixtureData.home_uid == team_uid_s ?

                                                                                                                    <div className="tm-score second-inn">
                                                                                                                        {scoreData[2].home_team_score}/{scoreData[2].home_wickets}
                                                                                                                        <div className="tm-over second-inn">
                                                                                                                            {scoreData[2].home_overs}
                                                                                                                        </div>
                                                                                                                    </div>
                                                                                                                    :
                                                                                                                    <div className="tm-score second-inn">
                                                                                                                        {scoreData[2].away_team_score}/{scoreData[2].away_wickets}
                                                                                                                        <div className="tm-over second-inn">
                                                                                                                            {scoreData[2].away_overs}
                                                                                                                        </div>
                                                                                                                    </div>}
                                                                                                        </>
                                                                                                    }
                                                                                                </>
                                                                                                :
                                                                                                <>
                                                                                                    <div className="tm-score">
                                                                                                        0/0<div className="tm-over">0</div>
                                                                                                    </div>
                                                                                                </>
                                                                                        }
                                                                                    </>
                                                                                    :
                                                                                    scoreData ?
                                                                                        <div className="tm-score">{fixtureData.home_uid == team_uid_s ? scoreData.home_score : scoreData.away_score}</div>
                                                                                        :
                                                                                        <div className="tm-score">0</div>
                                                                            }
                                                                        </>
                                                                    }
                                                                </div>
                                                                <div className={`middle-sec d-none ${isResponsiveModule(1)}`}>
                                                                    <span> <MomentDateComponentNew data={{ date: fixtureData.season_scheduled_date, format: "D MMM" }} /> </span>
                                                                </div>
                                                                <div className="right-sec right-sec-desktop">
                                                                    <LazyImage className='left-sec-img' src={Utilities.teamFlagURL(fixtureData.home_uid == team_uid_s ? fixtureData.away_flag : fixtureData.home_flag)} alt="" />
                                                                    <div className="tm-nm">{fixtureData.home_uid == team_uid_s ? fixtureData.away : fixtureData.home}</div>
                                                                    {
                                                                        !isLoaderShow && !isRefresh &&
                                                                        <>
                                                                            {
                                                                                AppSelectedSport == SportsIDs.cricket ?
                                                                                    <>
                                                                                        {
                                                                                            scoreData && scoreData[1] ?
                                                                                                <>
                                                                                                    <>
                                                                                                        {
                                                                                                            fixtureData.home_uid == team_uid_s ?

                                                                                                                <div className={"tm-score" + (scoreData[2] ? ' second-inn' : '')}>
                                                                                                                    <div className={"tm-over" + (scoreData[2] ? ' second-inn' : '')}>
                                                                                                                        {scoreData[1].away_overs}
                                                                                                                    </div>
                                                                                                                    {scoreData[1].away_team_score}/{scoreData[1].away_wickets}
                                                                                                                </div>
                                                                                                                :
                                                                                                                <div className={"tm-score" + (scoreData[2] ? ' second-inn' : '')}>
                                                                                                                    <div className={"tm-over" + (scoreData[2] ? ' second-inn' : '')}>
                                                                                                                        {scoreData[1].home_overs}
                                                                                                                    </div>
                                                                                                                    {scoreData[1].home_team_score}/{scoreData[1].home_wickets}
                                                                                                                </div>
                                                                                                        }
                                                                                                    </>
                                                                                                    {
                                                                                                        scoreData[2] &&
                                                                                                        <>
                                                                                                            {fixtureData.home_uid == team_uid_s ?
                                                                                                                <div className="tm-score second-inn">
                                                                                                                    <div className="tm-over second-inn">
                                                                                                                        {scoreData[2].away_overs}
                                                                                                                    </div> {scoreData[2].away_team_score}/{scoreData[2].away_wickets}
                                                                                                                </div>
                                                                                                                :
                                                                                                                <div className="tm-score second-inn">
                                                                                                                    <div className="tm-over second-inn">
                                                                                                                        {scoreData[2].home_overs}
                                                                                                                    </div> {scoreData[2].home_team_score}/{scoreData[2].home_wickets}
                                                                                                                </div>}
                                                                                                        </>
                                                                                                    }
                                                                                                </>
                                                                                                :
                                                                                                <>
                                                                                                    <div className="tm-score"><div className="tm-over">0</div> 0/0</div>
                                                                                                </>
                                                                                        }
                                                                                    </>
                                                                                    :
                                                                                    scoreData ?
                                                                                        <div className="tm-score">{fixtureData.home_uid == team_uid_s ? scoreData.away_score : scoreData.home_score}</div>
                                                                                        :
                                                                                        <div className="tm-score">0</div>
                                                                            }
                                                                        </>
                                                                    }
                                                                </div>
                                                            </div>
                                                            {fixtureData.result_info &&
                                                                <div className='result-info-view'>
                                                                    {fixtureData.result_info}
                                                                </div>
                                                            }
                                                        </>
                                                }
                                            </div>
                                        </>
                            }
                            <Tab.Container id={`my-contest-tabs mt-4`} className={`my-contest-tabs-mob ${isResponsiveModule(1)}`} activeKey={this.state.selectedTab} onSelect={() => { }} defaultActiveKey={this.state.selectedTab}>
                                <Row className="clearfix">
                                    <div className={`my-contest-custom-tab-wrapper ${isResponsiveModule(1)} ${fixtureData && fixtureData.match_list && fixtureData.match_list.length > 1 ? "my-contest-custom-tab-multi" : ''} ${(iFrameUrl && (!isResponsiveModule() || window.innerWidth <= 550) && this.state.status == 1 && AppSelectedSport == SportsIDs.cricket) ? "is-live" : ''}`}>
                                        <div className={`my-contest-custom-tab ${isResponsiveModule(1)}`}>
                                            <div className={`child-tab ${selectedTab == 0 ? 'active' : ''}`} onClick={() => this.onTabClick(0)} eventKey={0}>{AL.MY_CONTEST}{' (' + contestList.length + ')'}</div>
                                            <div className={`child-tab ${selectedTab == 1 ? 'active' : ''}`} onClick={() => this.onTabClick(1)} eventKey={1}>{AL.MYTEAMS}{' (' + teamList.length + ')'}</div>
                                            {
                                                AppSelectedSport == SportsIDs.cricket &&
                                                <div className={`child-tab ${selectedTab == 2 ? 'active' : ''}`} onClick={() => this.onTabClick(2)} eventKey={2}>{AL.SCORECARD}</div>
                                            }
                                            <div className={`child-tab cchild-tab-stats ${selectedTab == 3 ? 'active' : ''}`} onClick={() => this.onTabClick(3)} eventKey={3}>{AL.STATS}</div>
                                        </div>
                                    </div>

                                    <Col className={`${(iFrameUrl && (!isResponsiveModule() || window.innerWidth <= 550) && this.state.status == 1 && AppSelectedSport == SportsIDs.cricket) && fixtureData && this.props.location.state.rootItem.match_list && this.props.location.state.rootItem.match_list.length <= 1 ? " is-live-height" : ''} ${(this.state.status == 1 && AppSelectedSport == SportsIDs.cricket && fixtureData && fixtureData.match_list && fixtureData.match_list.length <= 1) ? `top-tab-margin-live  ${isResponsiveModule(1)} ` : "top-tab-margin top-tab-margin-new-stats"}`} xs={12}>
                                        <Tab.Content animation>
                                            <Tab.Pane eventKey={0}>
                                                {fixtureData.match_list && fixtureData.match_list.length > 1 && <div className="sliderr-multi">
                                                    <Slider {...settings}>
                                                        {
                                                            _.map(fixtureData.match_list, (item, idx) => {
                                                                return (
                                                                    <MultiFixtureCard item={item} msterId={this.state.collectionMasterId} />
                                                                );
                                                            })
                                                        }
                                                    </Slider>
                                                </div>}
                                                {this.state.status == 2 && this.getWinnigContest(contestList) > 0 && <div className='winner-competition-out' onClick={(e) => this.viewBreakupModal(e)}> <div className='winner-competition'>
                                                    <div className='winner-com-group'>
                                                        <div className='win-upper'>
                                                            {this.state.status == 1 ? AppLabels.YOU_ARE_IN_WINNING_ZONE_IN : AppLabels.CONGRATULATIONS_YOUVE_WON_IN}{`${" "} ${this.getWinnigContest(contestList)} ${" "}`}{AppLabels.contest}
                                                        </div>
                                                        <div className='win-only-view'>
                                                            {totalAmount > 0 ? Utilities.getMasterData().currency_code + formatEntryFee(parseFloat(totalAmount).toFixed(2)):
                                                                totalBonus > 0 ? "B" + totalBonus.toFixed(2) :
                                                                    totalCoin > 0 ? <> <LazyImage className="img-coin" style={{width: "20px" , height:"20px"}} alt='' src={Images.IC_COIN} />  {totalCoin.toFixed(2)} </> :
                                                                        totalMerch && totalMerch + " " + AppLabels.MERCHANDISE}
                                                        </div>
                                                        <div className='win-breakup-view' onClick={(e) => this.viewBreakupModal(e)}>
                                                            <Trans>View breakup</Trans> <i className='icon-light-arrow' />
                                                        </div>
                                                        <div className='winner-comp-img'>
                                                            <img src={Images.WINNER_COMPETITION_IMG} className="trophy-img" alt="" />
                                                        </div>
                                                    </div>
                                                    <div className='keep-win-view'>
                                                        {AppLabels.NEVER_ASK_TEXT}
                                                    </div>

                                                </div></div>}
                                                {/* {this.getWinnigContest(contestList) > 0 &&
                                                    <div className={`congratu-win-contest ${fixtureData.match_list && fixtureData.match_list.length > 1 ? ' congratu-win-contest-multi' : ''}`}>{this.state.status == 1 ? AppLabels.YOU_ARE_IN_WINNING_ZONE_IN : AppLabels.CONGRATULATIONS_YOUVE_WON_IN}{`${" "} ${this.getWinnigContest(contestList)} ${" "}`}{AppLabels.contest}</div>
                                                } */}
                                                {/* {this.getWinnigContest(contestList) > 0 &&
                                                    <div className='total-won-prize-fixture-detail-container'>
                                                        <LazyImage className="brand-logo-won" src={Images.WHITE_BRAND_LOGO_HEADER_WON} />
                                                        <span className='total-win-real-money-text'>{`${totalWin > 0 ? Utilities.getMasterData().currency_code : ''}${totalWin > 0 ? totalWin : AppLabels.WINNINGS}`}</span>
                                                    </div>} */}
                                                <div className={`cot-wrp new-bg ${fixtureData.match_list && fixtureData.match_list.length > 1 ? ' cot-wrp-multi' : ''} ${isResponsiveModule(1)}`}>
                                                    {
                                                        pointsTrigger &&
                                                        <div className="socket-msz-trigger" onClick={() => [this.setState({ pointsTrigger: false }), this.setLocationState()]}>
                                                            <span><Trans>Latest points available! press to refresh</Trans></span>
                                                        </div>
                                                    }
                                                    {
                                                        _Map(contestList, (data, idx) => {
                                                            const prizeData = (data && data.prize_distibution_detail) ? data.prize_distibution_detail : '';
                                                            const sortTeam = data.teams.sort((a, b) => a.game_rank - b.game_rank)
                                                            const isPrize = prizeData ? prizeData.some((item) => item.prize_type == 3) : false;
                                                            let guranteedPrizePLus = data.guaranteed_prize == "4" ? this.updatePrizeGPlus(data) : '';
                                                            return (
                                                                <div className={`contest-cwrap ${isResponsiveModule(1)}`} onClick={(e) => this.openLeaderboard(e, data)}>
                                                                    <div className="cwrap-tp">
                                                                        <div className="cwrap-tp-inn">
                                                                            <div className='cont-nm-wrapper'>
                                                                                {
                                                                                    data.guaranteed_prize == 2 ?
                                                                                        <OverlayTrigger rootClose trigger={['click']} placement="bottom" overlay={
                                                                                            <Tooltip id="tooltip" className="tooltip-featured">
                                                                                                <strong>{AppLabels.GUARANTEED_DESCRIPTION}</strong>
                                                                                            </Tooltip>
                                                                                        }>
                                                                                            <span className="gau-feat" onClick={(e) => e.stopPropagation()}>
                                                                                                <i className='icon-guranteed-ic' />{' '} <span className='gurn-sc'><Trans>Guaranteed Prize Pool</Trans></span>
                                                                                            </span>
                                                                                        </OverlayTrigger>
                                                                                        :
                                                                                        data.guaranteed_prize == "3" ?
                                                                                            <OverlayTrigger rootClose trigger={['click']} placement="bottom" overlay={
                                                                                                <Tooltip id="tooltip" className="tooltip-featured">
                                                                                                    <strong><Trans>Prize Pool is subject to change based on spots filled.</Trans></strong>
                                                                                                </Tooltip>
                                                                                            }>
                                                                                                <span className="gau-feat" onClick={(e) => e.stopPropagation()}>
                                                                                                    <i className='icon-flexible-ic' />{' '} <span className='gurn-sc'><Trans>Flexible Prize Pool</Trans></span>
                                                                                                </span>
                                                                                            </OverlayTrigger>
                                                                                            :
                                                                                             data.guaranteed_prize == "4" ?
                                                                                            <OverlayTrigger rootClose trigger={['click']} placement="bottom" overlay={
                                                                                                <Tooltip id="tooltip" className="tooltip-featured">
                                                                                                    <strong><Trans>Prize pool, winners and total spots will increase when current spots are filled.</Trans></strong>
                                                                                                </Tooltip>
                                                                                            }>
                                                                                                <span className="gau-feat" onClick={(e) => e.stopPropagation()}>
                                                                                                    <i className='icon-guranteed-ic' />{' '} <span className='gurn-sc'>{AppLabels.GUARANTEED} {" "} <span className='plus-tag'><Trans>plus⁺</Trans></span></span>
                                                                                                </span>
                                                                                            </OverlayTrigger> :
                                                                                            <span className='gau-feat'>{AppLabels.PRIZE_POOL}</span>
                                                                                }
                                                                                <div className="cont-nm flex-d">
                                                                                    <div className='d-flex-c lft'>
                                                                                        <span>
                                                                                            {data.contest_title ?
                                                                                                data.contest_title + (data.merchandise && data.merchandise.length > 0 ? " + " + data.merchandise[0] : '') :
                                                                                                <>
                                                                                                    {Utilities.getMasterData().a_free_to_play == 0 && this.getPrizeAmount(data)}
                                                                                                    {(data.merchandise && data.merchandise.length > 0 ? " + " + data.merchandise[0] : '')}
                                                                                                </>
                                                                                            }
                                                                                        </span>
                                                                                    </div>
                                                                                    {
                                                                                        data.is_2nd_inning == 1 &&
                                                                                        <OverlayTrigger trigger={['hover']} placement="right" overlay={
                                                                                            <Tooltip id="tooltip" >
                                                                                                <strong>{AL.SEC_INNING_CHANCES}</strong>
                                                                                            </Tooltip>
                                                                                        }><span onClick={(e) => e.stopPropagation()} className='sec-in-tool'>{AL.SEC_INNING}</span></OverlayTrigger>
                                                                                    }
                                                                                </div>
                                                                            </div>
                                                                            {
                                                                                <div className={`cont-winnig ${isResponsiveModule(1)}`}>
                                                                                    <>
                                                                                        <div className="lbl"><Trans>Entry</Trans></div>
                                                                                        <div className={`val`}> <div className='currency'>
                                                                                            {data.currency_type == 2 ?
                                                                                                <LazyImage className="img-coin" alt='' src={Images.IC_COIN} /> : Utilities.getMasterData().currency_code}
                                                                                        </div> <div className='currency-value'>{Number(parseFloat(data.entry_fee).toFixed(2))}</div></div>
                                                                                    </>
                                                                                </div>
                                                                            }
                                                                        </div>
                                                                    </div>
                                                                    <div className='fter-content'>
                                                                        <div className='innr-flt'>
                                                                            <span className='d-flex align-items-center'>
                                                                                {/* <LazyImage src={Images.ICON_ST_IMG} alt="1st" className='icon-st-img' /> */}
                                                                                <span className='icon-first_pos icon-st-img'></span>

                                                                                {data.guaranteed_prize == "4" && guranteedPrizePLus && guranteedPrizePLus.length > 0 ?
                                                                                    <>
                                                                                        {guranteedPrizePLus[0].prize_type == "1" ? Utilities.getMasterData().currency_code :
                                                                                            guranteedPrizePLus[0].prize_type == "0" ? "B" : guranteedPrizePLus[0].prize_type == "2" ?
                                                                                                <LazyImage src={Images.IC_COIN} width="14px" height="14px" /> :
                                                                                                ''}{Utilities.getPrizeInWordFormat(guranteedPrizePLus[0].amount)}
                                                                                    </>
                                                                                    : this.getPrizeForRank(1, prizeData, isPrize, data)}</span>
                                                                            <> {this.getPrizePer(data)}</>
                                                                            <span>
                                                                                {
                                                                                    data.multiple_lineup > 1 &&
                                                                                    <OverlayTrigger rootClose trigger={['click']} placement="right" overlay={
                                                                                        <Tooltip id="tooltip" className="tooltip-featured">
                                                                                            <strong>{AppLabels.MAX_TEAM_FOR_MULTI_ENTRY} {data.multiple_lineup} {AppLabels.MAX_MULTI_ENTRY_TEAM}</strong>
                                                                                        </Tooltip>
                                                                                    }>
                                                                                        <span className="multi-feat-txt" onClick={(e) => e.stopPropagation()}>
                                                                                            <i className='icon-m-lineup-f' />  <span className='mlti-sc'>{AppLabels.MULTI}</span>
                                                                                        </span>
                                                                                    </OverlayTrigger>
                                                                                }
                                                                            </span>
                                                                        </div>
                                                                        <div>
                                                                            <span className='spots-sc'>{`${formatEntryFee(data.total_user_joined)} ${AppLabels.SPOTS}`}</span>
                                                                        </div>
                                                                    </div>
                                                                    <div className={`cwrap-btm cwrap-btm-new ${Object.entries(data.teams).length > 2 ? " cwrap-btm-radius" : ""}`}>
                                                                        {Object.entries(data.teams).map(([key, value], idx) => {
                                                                            if (idx > 1 && !data.expanded) {
                                                                                return;
                                                                            }
                                                                            return (
                                                                                <div className={`td ${isResponsiveModule(1)}`}>
                                                                                    <div className={`team-left-cts ${isResponsiveModule(1)}`}>
                                                                                        <span className='team-name-fd'></span><span className='t-name'>{value.team_name}</span>
                                                                                        {value.is_winner == '1' && <div className={`tmbl-won`}>
                                                                                            {
                                                                                                this.state.status == 2 &&
                                                                                                <>
                                                                                                    {AL.YOU + " "}<span className='wontxt'>{AL.WON + " "}</span>
                                                                                                    <span>
                                                                                                        {
                                                                                                            parseFloat(value.amount) > 0 &&
                                                                                                            <>{Utilities.getMasterData().currency_code}{value.amount}</>
                                                                                                        }
                                                                                                        {
                                                                                                            parseFloat(value.bonus) > 0 &&
                                                                                                            <>{parseFloat(value.amount) > 0 && '/'}{<i style={{ display: 'inlineBlock' }} className="icon-bonus"></i>} {value.bonus}</>
                                                                                                        }
                                                                                                        {
                                                                                                            parseFloat(value.coin) > 0 &&
                                                                                                            <>{(parseFloat(value.amount) > 0 || parseFloat(value.bonus) > 0) && '/'}<LazyImage src={Images.IC_COIN} width="15px" height="15px" style={{ position: 'Relative' }} /> {value.coin}</>
                                                                                                        }
                                                                                                        {
                                                                                                            value.merchandise != '' &&
                                                                                                            <>{(parseFloat(value.amount) > 0 || parseFloat(value.bonus) > 0 || parseFloat(value.coin) > 0) && '/'} {value.merchandise}</>
                                                                                                        }
                                                                                                        {parseFloat(value.amount) == 0 && parseFloat(value.bonus) == 0 && parseFloat(value.coin) == 0 && value.merchandise == '' &&
                                                                                                            <>--</>
                                                                                                        }
                                                                                                    </span>
                                                                                                    {
                                                                                                        data.is_gst_report == "1" &&
                                                                                                        <a href={WSC.userURL + WSC.GET_GST_REPORT + '?lmc_id=' + value.lineup_master_contest_id + '&Sessionkey=' + WSManager.getToken() || WSManager.getTempToken()} target="_blank" onClick={(e) => e.stopPropagation()}><i className='icon-download1 gst-download-new' /></a>
                                                                                                    }
                                                                                                </>
                                                                                            }
                                                                                        </div>}
                                                                                    </div>
                                                                                    <div className={`team-right-cts ${isResponsiveModule(1)}`}>
                                                                                        <div className='leader-icon-add'>{value.total_score ? value.total_score : '-'}</div>
                                                                                        <div className='child-sec rank'>{value.game_rank && parseInt(value.game_rank) > 0 ? '#' + value.game_rank : '-'}</div>
                                                                                    </div>
                                                                                </div>
                                                                            );
                                                                        })}
                                                                    </div>
                                                                    {Object.entries(data.teams).length > 2 &&
                                                                        <div className='show-more-toggle' onClick={(e) => { this.expandComponent(e, idx) }}>
                                                                            <span className='show-more'>{data.expanded ? AppLabels.SHOW_LESS : AppLabels.SHOW_MORE} <i className={data.expanded ? "icon-up-ar" : "icon-down-ar"} /></span>
                                                                        </div>}
                                                                </div>
                                                            )
                                                        })
                                                    }
                                                </div>
                                            </Tab.Pane>
                                            <Tab.Pane eventKey={1}>
                                                <div className={`fd-team-wrapper-parent ${isResponsiveModule(1)}`}>
                                                    {fixtureData.match_list && fixtureData.match_list.length > 1 && <div className="sliderr-multi">
                                                        <Slider {...settings}>
                                                            {
                                                                _.map(fixtureData.match_list, (item, idx) => {
                                                                    return (
                                                                        <MultiFixtureCard item={item} msterId={this.state.collectionMasterId} />
                                                                    );
                                                                })
                                                            }
                                                        </Slider>
                                                    </div>}
                                                    {this.state.dt_score && AppSelectedSport == SportsIDs.cricket &&
                                                        <div className='dream-teaml-btn-container'>
                                                            <div className='dream-teaml-btn' onClick={(e) => { this.openLineup(fixtureData, null, windowWidth > 991 ? true : false, e, true) }}>
                                                                <LazyImage src={Images.DREAM_TEAM_IC} /> {AppLabels.DREAM_TEAM} <Trans>{` : ${parseInt(this.state.dt_score)} pts`}</Trans>
                                                            </div>
                                                        </div>}
                                                    <div className={`fd-team-wrapper ${isResponsiveModule(1)}`}>
                                                        {
                                                            _Map(teamList, (team, indx) => {
                                                                const { investedOnTeam, joinedTeamContest } = this.getTeamContestJoindedInvested(team);
                                                                const currWinning = this.getTeamContestWinning(team);
                                                                return (
                                                                    <div className={`user-team-card ${!((!is_tour_game || (is_tour_game && AppSelectedSport == SportsIDs.MOTORSPORTS)) && (team.c_data.name && team.vc_data.name)) ? ' is-no-field ' : ''} ${isResponsiveModule(1)} ${AppSelectedSport == SportsIDs.tennis ? 'tenis' : ''}`} key={indx}
                                                                        onClick={(e) => { this.openLineup(fixtureData, team, windowWidth > 991 ? true : false, e) }}
                                                                    >
                                                                        {
                                                                            (!is_tour_game || (is_tour_game && AppSelectedSport == SportsIDs.MOTORSPORTS)) && (team.c_data.name && team.vc_data.name) ?
                                                                                <div className={`my-team-middle-fd-parent ${AppSelectedSport == SportsIDs.MOTORSPORTS ? ' motor-sport-bg ' : ''} ${AppSelectedSport == SportsIDs.basketball ? ' basketball-bg' : ''} ${AppSelectedSport == SportsIDs.tennis ? ' tennis-bg ' : ''}`}>
                                                                                    <div {...{ className: `tm-crd-tp tennis ${AppSelectedSport == SportsIDs.tennis ? 'tennis' : ''}` }}>
                                                                                        <span>
                                                                                            {team.team_name}
                                                                                        </span>
                                                                                        <div className='div-scnd'>
                                                                                        </div>
                                                                                    </div>
                                                                                    <div {...{ className: `my-team-middle-fixture-detail` }}>
                                                                                        {
                                                                                            <span className='tm-card-points'>
                                                                                                <span className="lbl">{AL.POINTS_TXT}</span>
                                                                                                <span className="val">{team.score}</span>
                                                                                            </span>
                                                                                        }
                                                                                        <div className='right-view-fd'>
                                                                                            <div className="cvc-block-fd">
                                                                                                <div className='image-container-parent'>
                                                                                                    <div className="image-container">
                                                                                                        <LazyImage className="player-image" alt="" src={Utilities.playerJersyURL(team.c_data.jersey)} />
                                                                                                        <span className="player-post captain">{is_tour_game ? 'T' : AL.C.toLowerCase()}</span>
                                                                                                    </div>
                                                                                                    <div className="player-name-container">
                                                                                                        <div className="player-name"><span className='nowrap'>{team.c_data.name}</span></div>
                                                                                                    </div>
                                                                                                </div>
                                                                                            </div>
                                                                                            {AppSelectedSport != SportsIDs.MOTORSPORTS &&
                                                                                                <div className="cvc-block-fd">
                                                                                                    <div className='image-container-parent'>
                                                                                                        <div className="image-container">
                                                                                                            <LazyImage className="player-image" alt="" src={Utilities.playerJersyURL(team.vc_data.jersey)} />
                                                                                                            {
                                                                                                                !is_tour_game &&
                                                                                                                <span className="player-post vice-captain">{AL.VC.toLowerCase()}</span>
                                                                                                            }
                                                                                                        </div>
                                                                                                        <div className="player-name-container vc">
                                                                                                            <div className="player-name vc"><span className='nowrap'>{team.vc_data.name}</span></div>
                                                                                                        </div>
                                                                                                    </div>
                                                                                                </div>}
                                                                                        </div>
                                                                                    </div>
                                                                                    <div className='plyr-count-wrp'>
                                                                                        <div className={`position-view ${AppSelectedSport == SportsIDs.rugby ? 'posirugby' : ''}`}>
                                                                                            {
                                                                                                Object.entries(team.position).map(([key, value]) => {
                                                                                                    return <div key={key}>
                                                                                                        <span className={`count-txt ${is_tour_game ? "is_tour" : ""}`}>
                                                                                                            {AppSelectedSport == SportsIDs.MOTORSPORTS ?
                                                                                                                key == "DR" ? <Trans>Driver</Trans> : key == "CR" ? <Trans>Constructor</Trans> : ''
                                                                                                                : key}
                                                                                                            <span className={`val  ${is_tour_game ? "is_tour" : ""}`}> {value > 0 ? value : 0}</span></span>
                                                                                                    </div>
                                                                                                })
                                                                                            }
                                                                                        </div>
                                                                                    </div>
                                                                                </div>
                                                                                :
                                                                                <div className={`my-team-middle-fd-parent other-module ${AppSelectedSport == SportsIDs.MOTORSPORTS ? ' motor-sport-bg ' : ''} ${AppSelectedSport == SportsIDs.basketball ? ' basketball-bg' : ''} ${AppSelectedSport == SportsIDs.tennis ? ' tennis-bg ' : ''}`}>
                                                                                    <div {...{ className: `tm-crd-tp tennis ${AppSelectedSport == SportsIDs.tennis ? 'tennis' : ''}` }}>
                                                                                        <span>
                                                                                            {team.team_name}
                                                                                        </span>
                                                                                        <div className='div-scnd'>
                                                                                        </div>
                                                                                    </div>
                                                                                    <div className="my-team-tennis-player-bottom">
                                                                                        <div className="tennis-player-list">
                                                                                            {
                                                                                                (team.c_data.name) &&
                                                                                                <div className='pl-name cap'> <span className="captain-icon">{AL.C}</span> {team.c_data.name}</div>
                                                                                            }
                                                                                            {
                                                                                                (team.vc_data.name) &&
                                                                                                <div className='pl-name cap'> <span className="captain-icon">{AL.VC}</span> {team.vc_data.name}</div>
                                                                                            }
                                                                                            {
                                                                                                _Map(team.other_pl && team.other_pl.slice(0,
                                                                                                    ((team.c_data && !_isEmpty(team.c_data) && team.c_data.name) ?
                                                                                                        ((team.vc_data && !_isEmpty(team.vc_data) && team.vc_data.name) ? 0 : 1)
                                                                                                        : 2)

                                                                                                ), (obj, i) => {
                                                                                                    const isLastIndex = i === (team.other_pl.slice(0,
                                                                                                        ((team.c_data && !_isEmpty(team.c_data) && team.c_data.name) ?
                                                                                                            ((team.vc_data && !_isEmpty(team.vc_data) && team.vc_data.name) ? 0 : 1)
                                                                                                            : 2)

                                                                                                    )).length - 1;

                                                                                                    return (
                                                                                                        <div key={i} {...{ className: `pl-name ${isLastIndex ? 'last' : ''}` }}>{obj}</div>
                                                                                                    )
                                                                                                })
                                                                                            }
                                                                                            {
                                                                                                team.other_pl && team.other_pl.length > (
                                                                                                    (team.c_data && !_isEmpty(team.c_data) && team.c_data.name) ?
                                                                                                        ((team.vc_data && !_isEmpty(team.vc_data) && team.vc_data.name) ? 0 : 1)
                                                                                                        :
                                                                                                        2
                                                                                                )
                                                                                                &&
                                                                                                <OverlayTrigger rootClose trigger={['hover']} placement="bottom" overlay={
                                                                                                    <Tooltip id={`tooltip_${indx}`}
                                                                                                        className="pl-remains">
                                                                                                        {
                                                                                                            _Map(team.other_pl && team.other_pl.slice((team.c_data && !_isEmpty(team.c_data) && team.c_data.name) ?
                                                                                                                ((team.vc_data && !_isEmpty(team.vc_data) && team.vc_data.name) ? 0 : 1)
                                                                                                                : 2), (_obj, j) => {
                                                                                                                    return (
                                                                                                                        <div>{_obj}</div>
                                                                                                                    )
                                                                                                                })
                                                                                                        }
                                                                                                    </Tooltip>
                                                                                                }>
                                                                                                    <div className='pl-name last more'>
                                                                                                        & <span className='underline'> {team.other_pl && team.other_pl.slice((team.c_data && !_isEmpty(team.c_data) && team.c_data.name) ?
                                                                                                            ((team.vc_data && !_isEmpty(team.vc_data) && team.vc_data.name) ? 0 : 1)
                                                                                                            : 2).length} {AL.MORE}</span>
                                                                                                    </div>
                                                                                                </OverlayTrigger>

                                                                                            }
                                                                                        </div>
                                                                                        {
                                                                                            _.size(team.position) == 1 &&
                                                                                            <div className="my-team-tennis-footer">
                                                                                                <span>{AL.VIEW_PLAYERS_TXT}</span> <i className="icon-arrow-right" />
                                                                                            </div>
                                                                                        }
                                                                                    </div>
                                                                                </div>
                                                                        }
                                                                    </div>
                                                                )
                                                            })
                                                        }
                                                    </div>
                                                </div>
                                            </Tab.Pane>
                                            <Tab.Pane eventKey={2}>
                                                {fixtureData.match_list && fixtureData.match_list.length > 1 &&
                                                    <div className="sliderr-multi gaplr-multi">
                                                        <Slider {...settings}>
                                                            {
                                                                _.map(fixtureData.match_list, (item, idx) => {
                                                                    return (
                                                                        <MultiFixtureCard item={item} msterId={this.state.collectionMasterId}
                                                                            getMultistats={this.getMultistats}
                                                                            selTab={"stats"}
                                                                            index={idx}
                                                                            handleCardHighlight={this.handleCardClick} highlightedCardIndex={this.state.highlightedCardIndex}
                                                                        />
                                                                    );
                                                                })
                                                            }
                                                        </Slider>
                                                    </div>}
                                                {
                                                    !isLoaderShow && fixtureData &&
                                                    <ScoreCard scoreCardData={scoreCardData} fixtureDetail={fixtureData.match_list && fixtureData.match_list.length > 1 ? this.state.multiStats : fixtureData} teamList={this.state.teamList} status={this.state.status} />
                                                }
                                                {
                                                    isLoaderShow && fixtureData == '' &&
                                                    <div className="score-card-shimmer">
                                                        {
                                                            this.state.ShimmerList.map((item, index) => {
                                                                return (
                                                                    <Shimmer key={index} />
                                                                )
                                                            })
                                                        }
                                                    </div>
                                                }
                                                {
                                                    !isLoaderShow && fixtureData == '' &&
                                                    <NoDataView
                                                        BG_IMAGE={Images.no_data_bg_image}
                                                        CENTER_IMAGE={Images.teams_ic}
                                                        MESSAGE_1={AL.NO_DATA_AVAILABLE}
                                                        MESSAGE_2={''}
                                                        BUTTON_TEXT={AL.GO_TO_MY_CONTEST}
                                                        onClick={this.goBack.bind(this)}
                                                    />
                                                }
                                            </Tab.Pane>
                                            <Tab.Pane eventKey={3}>
                                                {fixtureData.match_list && fixtureData.match_list.length > 1 && <div className="sliderr-multi gaplr-multi">
                                                    <Slider {...settings}>
                                                        {
                                                            _.map(fixtureData.match_list, (item, idx) => {
                                                                return (
                                                                    <MultiFixtureCard item={item} msterId={this.state.collectionMasterId}
                                                                        getMultistats={this.getMultistats}
                                                                        selTab={"scorecard"}
                                                                        index={idx}
                                                                        handleCardHighlight={this.handleCardClick} highlightedCardIndex={this.state.highlightedCardIndex}
                                                                    />
                                                                );
                                                            })
                                                        }
                                                    </Slider>
                                                </div>}
                                                {
                                                    !isLoaderShow && statsData && this.state.teamList &&
                                                    <Stats status={this.state.status} openLineup={(e) => this.openLineup(fixtureData, null, windowWidth > 991 ? true : false, e, true)} statsData={statsData} teamList={this.state.teamList} dt_data={this.state.dt_data} fixtureData={fixtureData}
                                                    />
                                                }
                                                {
                                                    isLoaderShow && statsData == '' &&
                                                    <div className="stats-shimmer">
                                                        {
                                                            this.state.ShimmerList.map((item, index) => {
                                                                return (
                                                                    <Shimmer key={index} />
                                                                )
                                                            })
                                                        }
                                                    </div>
                                                }
                                                {
                                                    !isLoaderShow && statsData == '' &&
                                                    <NoDataView
                                                        BG_IMAGE={Images.no_data_bg_image}
                                                        CENTER_IMAGE={Images.teams_ic}
                                                        MESSAGE_1={AL.NO_DATA_AVAILABLE}
                                                        MESSAGE_2={''}
                                                        BUTTON_TEXT={AL.GO_TO_MY_CONTEST}
                                                        onClick={this.goBack.bind(this)}
                                                    />
                                                }
                                            </Tab.Pane>
                                        </Tab.Content>

                                        <div className={`refresh-list ${isResponsiveModule(1)}` + (isRefresh ? ' rotate' : '')} onClick={this.handleRefresh}>
                                            <i className="icon-return" />
                                        </div>
                                    </Col>
                                </Row>
                            </Tab.Container>
                            {sideView &&
                                <>
                                    <FieldViewRight
                                        SelectedLineup={this.state.lineupArr ? this.state.lineupArr : []}
                                        MasterData={this.state.masterData}
                                        LobyyData={this.state.LobyyData}
                                        FixturedContest={this.state.FixturedContest}
                                        isFrom={'fixture-detail'}
                                        from={'MyContest'}
                                        isFromtab={11}
                                        isFromLeaderboard={true}
                                        isFromUpcoming={this.state.isDreamTeam ? false : true}
                                        rootDataItem={this.state.rootDataItem}
                                        team={this.state.team}
                                        team_name={this.state.teamName}
                                        resetIndex={1}
                                        TeamMyContestData={this.state.fieldViewRightData}
                                        isFromMyTeams={true}
                                        ifFromSwitchTeamModal={this.state.ifFromSwitchTeamModal}
                                        rootitem={this.state.rootitem}
                                        sideViewHide={this.sideViewHide}
                                        isPlayingAnnounced={false}
                                        isReverseF={this.state.isReverseF}
                                        isSecIn={this.state.isSecIn}
                                        team_count={this.state.team_count}
                                        fixtureData={this.state.fixtureData}
                                        updateTeamDetails={this.state.updateTeamDetails}
                                        isDreamTeam={this.state.isDreamTeam}
                                        dt_score={this.state.dt_score}
                                        history={this.props.history}
                                        showDFSMulti={this.state.fixtureData.match_list && this.state.fixtureData.match_list.length > 1 ? true : false}
                                        rootItemStatus={this.state.status}
                                    />
                                </>
                            }
                            {viewBreakup &&
                                <ViewBreakupModal
                                    MShow={viewBreakup}
                                    MHide={() => this.hideViewBreakup()}
                                    fixtureData={fixtureData}
                                    contestList={contestList}
                                    status={this.state.status}
                                />
                            }
                        </div>
                    </div>
                </div>
            </>
        )
    }
}
export default socketConnect(FixtureDetail)