import React, { lazy } from 'react';
import { _Map, Utilities, _isEmpty, _cloneDeep, isResponsiveModule, formatEntryFee } from 'Utilities/Utilities';
import { AppSelectedSport } from 'helper/Constants';
import { getMyContest, getMultigameMyContest, getMiniLeagueMyContest } from 'WSHelper/WSCallings';
import { AL, AppLabels } from "helper/AppLabels";
import * as WSC from "WSHelper/WSConstants";
import WSManager from "WSHelper/WSManager";
import * as Constants from "helper/Constants";
import Images from 'components/images';
import ls from "local-storage";
import firebase from "firebase";
import { socketConnect } from 'socket.io-react';
import LazyImage from 'LazyImage';
import { SportsIDs } from 'JsonFiles';
const DFSTourSlider = lazy(() => import('../../DFSTournament/DFSTourSlider'));
class DMLiveContest extends React.Component {
    constructor(props) {
        super(props)
        this.state = {
            liveContestList: [],
            loadingIndex: -1,
            prizeList: [],
            expandedItem: '',
            isRefCalled: false,
            isRFEnable: Utilities.getMasterData().a_reverse == '1',
            isStatsEnable: Utilities.getMasterData().a_stats == '1',
        };
    }
    updateScore = (scoreData) => {
        const { liveContestList } = this.state;
        const _LCList = _Map(_cloneDeep(liveContestList), item => {
            const _obj = scoreData[item.season_ids] || {}
            if (!_isEmpty(_obj)) {
                item.match_list[0].score_data = JSON.parse(_obj.score)
            }
            return item
        });
        this.setState({
            liveContestList: _LCList
        });
    }
    addSocketListner = () => {
        const { socket } = this.props;
        let { user_id } = ls.get('profile');
        socket.emit('dfs_score', { user_id: user_id });
        socket.on('dfs_score', (obj) => {
            if (obj != undefined) {
                this.updateScore(obj)
            }
        })
    }
    componentDidMount() {
        this.addSocketListner()
    }
    componentWillUnmount() {
        const { socket } = this.props
        socket.off('dfs_score')
    }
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
    checkUnseen = (fixturesList) => {
        for (let k = 0; k < fixturesList.length; k++) {
            let childContestList = fixturesList[k].contest;
            if (childContestList) {
                childContestList.map((itemContest, indexContest) => {
                    childContestList[indexContest].has_unseen = 0;
                    if ((itemContest.contest_access_type == 1 || itemContest.is_private_contest == 1) && this.lastReadStatusRef && this.lastReadStatusRef.child && this.messageRef.child) {
                        this.lastReadStatusRef.child(itemContest.contest_unique_id).limitToLast(1).on("value", message => {
                            var lastReadStatus = null;
                            if (message.val() != null) {
                                let msgList = Object.values(message.val());
                                lastReadStatus = msgList[0].last_read;
                            }
                            this.messageRef.child(itemContest.contest_unique_id).limitToLast(1).on("value", message => {
                                var lastMsgTime = null;
                                if (message.val() != null) {
                                    this.setState({ isRefCalled: true })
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
                            });
                        });
                    }
                });
            }
            fixturesList[k].contest = childContestList;
        }
        if (this.state.isRefCalled) {
            this.setState({ liveContestList: fixturesList })
        }
    }
    getMyContestList(item, idx) {
        if (item.season_game_count > 1 && window.innerWidth < 550) {
            const { expandedItem } = this.state;
            if (item.collection_master_id == expandedItem) {
                this.setState({ expandedItem: '' })
            }
            else {
                if (item.contest && item.contest.length > 0) {
                    let liveContestList = this.state.liveContestList;
                    liveContestList[idx] = item;
                    this.setState({
                        expandedItem: item.collection_master_id
                    })
                }
                else {
                    if (item.collection_master_id) {
                        var param = {
                            "sports_id": AppSelectedSport,
                            "status": 1,
                            "collection_master_id": item.collection_master_id
                        }
                        this.setState({ loadingIndex: idx })
                        let apiStatus = Constants.SELECTED_GAMET == Constants.GameType.Free2Play ? getMiniLeagueMyContest : Constants.SELECTED_GAMET == Constants.GameType.MultiGame ? getMultigameMyContest : getMyContest
                        apiStatus(param).then((responseJson) => {
                            this.setState({ loadingIndex: -1 })
                            if (responseJson && responseJson.response_code == WSC.successCode) {
                                let liveContestList = this.state.liveContestList;
                                item['contest'] = responseJson.data;
                                liveContestList[idx] = item;
                                this.setState({
                                    expandedItem: item.collection_master_id
                                }, () => {
                                    if (item['contest'] != '') {
                                        this.checkUnseen(liveContestList);
                                    }
                                })
                                this.setState({ prizeList: responseJson.prize_distibution_detail })
                            }
                        })
                    }
                }
            }
        }
        else {
            this.props.goToMyContDetail(item, 1)
        }
    }
    UNSAFE_componentWillReceiveProps(nextProps) {
        if (this.state.liveContestList !== nextProps.liveContestList) {
            let fItem = nextProps.liveContestList && nextProps.liveContestList.length > 0 && nextProps.liveContestList[0];
            this.setState({
                liveContestList: nextProps.liveContestList
            })
        }
    }
    getPrizeAmount = (pdata) => {
        let prize_data = ''
        try {
            prize_data = JSON.parse(pdata)
        } catch {
            prize_data = pdata
        }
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
                        <span className="contest-prizes">{Utilities.getMasterData().currency_code}{Utilities.getPrizeInWordFormat(prizeAmount.real)}</span>
                        : is_tie_breaker == 0 && prizeAmount.bonus > 0 ? <span className="contest-prizes" ><i className="icon-bonus" width="13px" height="14px" />{Utilities.numberWithCommas(parseFloat(prizeAmount.bonus).toFixed(0))}</span>
                            : is_tie_breaker == 0 && prizeAmount.point > 0 ? <span style={{ display: 'inlineBlock' }}> <LazyImage style={{ marginTop: '3px' }} src={Images.IC_COIN} width="12px" height="12px" />{Utilities.numberWithCommas(parseFloat(prizeAmount.point).toFixed(0))}</span>
                                : AppLabels.PRIZES
                }
            </React.Fragment>
        )
    }
    viewAllTournament = () => {
        this.props.history.push({
            pathname: '/tournament-list',
            state: { status: '1' }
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
    isHomeTeam = (item) => {
        let obj = item.match_list[0];
        if (_isEmpty(JSON.parse(obj.team_batting_order))) {
            return true;
        } else {
            if (JSON.parse(obj.team_batting_order)[0].team_uid == obj.home_uid) {
                return true;
            } else {
                return false;
            }
        }
    }
    render() {
        let { MerchandiseList, TourList, isTLoading } = this.props;
        const liveHtml =
            _Map(this.state.liveContestList, (item, idx) => {
                let isMultiDFS = item.season_game_count > 1;
                let isTour = item.is_tour_game == '1'
                if (!item.match_list || item.match_list.length == 0) {
                    return;
                }
                return (
                    <div className='contest-item-main' onClick={(e) => {
                        this.props.goToMyContDetail(item, item.status)
                    }}>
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
                                                                        <div className="team-content-img-lf">                                                                          
                                                                            <div className='team-content-srt-name'>{item.collection_name}</div>                                                                            
                                                                        </div>
                                                                    </div>
                                                                     </>:
                                                                     <>
                                                                     <div className='dfs-my-contests-up'>
                                                                    <div className="team-content-img-lf">
                                                                    <LazyImage className="team-img" src={item.match_list ? Utilities.teamFlagURL(item.match_list[0]["home_flag"]) : ""} alt="" />
                                                                        <div className='team-content-srt-name'>{item.match_list ? item.match_list[0]["home"] : ""}</div>
                                                                        <div className='team-content-full-name'>{item.match_list ? item.match_list[0]["home_name"] : ''}</div>                                                                        
                                                                    </div>
                                                                </div>  
                                                                <div className='dfs-my-contests-second'>
                                                                    <div className="team-content-img-lf">
                                                                    <LazyImage className="team-img" src={item.match_list ? Utilities.teamFlagURL(item.match_list[0]["away_flag"]) : ""} alt="" />
                                                                        <div className='team-content-srt-name'>{item.match_list ? item.match_list[0]["away"] : ''}</div>
                                                                        <div className='team-content-full-name'>{item.match_list ? item.match_list[0]["away_name"] : ""}</div>                                                                        
                                                                    </div>  
                                                                </div>
                                                                     </>
                                                                }  
                                                            </>

                                           }                           
                                    </div>
                                    <div className="team-content-img-rt">   
                                        <div className='d-flex-c'>
                                            <div className={`tlive-v ${(!isMultiDFS && !isTour) ? '' : 'is-ml'}`}>
                                                <div className='dot' /><span>{AppLabels.LIVE}</span>
                                            </div>                                        
                                        </div>                                     
                                    </div>
                                </div>
                                <div className={`contest-item-bottom completed`}>
                                    <div className='my-team-lf'>
                                        <span className='my-team-name'>
                                            {item.team_count} {AL.TEAM} <span className="bullet-ic" />
                                        </span>
                                        <span className='my-team-name'>
                                            {`${item.contest_count ? item.contest_count : '0'} ${Number(item.contest_count ? item.contest_count : '0') > 1 ? AppLabels.CONTEST_S : AppLabels.CONTEST}`}
                                        </span>
                                    </div>
                                </div>
                            </div>
                    </div>
                )
            })
        return (
            <div>
                {
                    Constants.SELECTED_GAMET == Constants.GameType.DFS && TourList && TourList.length > 0 && !isTLoading &&
                    <div className="tour-slider-wrapper">
                        <DFSTourSlider
                            viewAll={this.viewAllTournament}
                            List={TourList}
                            MerchandiseList={MerchandiseList}
                            isFrom={1}
                            joinTournament={this.joinTournament.bind(this)}
                        />
                    </div>
                }
                {
                    this.state.liveContestList.length > 0 &&
                    <>
                        <div className='live-mobile'>{liveHtml}</div>
                    </>
                }
            </div>
        )
    }
}
export default socketConnect(DMLiveContest)