import React, { lazy } from 'react';
import { Alert,OverlayTrigger, Tooltip  } from 'react-bootstrap';
import { SportsIDs } from "JsonFiles";
import { _Map, Utilities, _isEmpty, _cloneDeep,isResponsiveModule } from 'Utilities/Utilities';
import { AppSelectedSport, GameType, SELECTED_GAMET} from 'helper/Constants';
import { getMyContest,getMultigameMyContest, getMiniLeagueMyContest } from 'WSHelper/WSCallings';
import  { AppLabels } from "helper/AppLabels";
import * as WSC from "WSHelper/WSConstants";
import Skeleton,{SkeletonTheme} from 'react-loading-skeleton';
import WSManager from "WSHelper/WSManager";
import * as Constants from "helper/Constants";
import Images from 'components/images';
import { DARK_THEME_ENABLE } from "helper/Constants";
import ls from "local-storage";
import firebase from "firebase";
import DMCollectionSlider from '../DMCollectionSlider';
import { socketConnect } from 'socket.io-react';
import LazyImage from 'LazyImage';
const DFSTourSlider = lazy(()=>import('../../DFSTournament/DFSTourSlider'));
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
            if(!_isEmpty(_obj)) {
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
        if(item.season_game_count > 1 && window.innerWidth<550){
            const {expandedItem} =  this.state;
            if (item.collection_master_id == expandedItem ) {
                this.setState({ expandedItem  : ''})
            }
            else {
                if (item.contest && item.contest.length > 0) {
                    let liveContestList = this.state.liveContestList;
                    liveContestList[idx] = item;
                    this.setState({
                        expandedItem : item.collection_master_id
                    })
                } 
                else {
                    if(item.collection_master_id){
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
                                    expandedItem : item.collection_master_id
                                }, () => {
                                        if (item['contest'] != '') {
                                            this.checkUnseen(liveContestList);
                                        }})
                                this.setState({ prizeList: responseJson.prize_distibution_detail })
                            }
                        })
                    }
                }
            }
        }
        else{
            this.props.goToMyContDetail(item,1)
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
        } catch  {
            prize_data = pdata
        }
        let prize_text = "Prizes";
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
                    :is_tie_breaker == 0 && prizeAmount.point > 0 ? <span style={{ display: 'inlineBlock' }}> <LazyImage style={{ marginTop: '3px' }} src={Images.IC_COIN} width="12px" height="12px" />{Utilities.numberWithCommas(parseFloat(prizeAmount.point).toFixed(0))}</span>
                    : AppLabels.PRIZES
                }
            </React.Fragment>
        )
     }
    viewAllTournament=()=>{
        this.props.history.push({ 
            pathname: '/tournament-list', 
            state: { status: '1'} 
        })
    }
    joinTournament=(item)=>{
        let isFor = 'upcoming';
        let leaguename = item.league_name.replace(/ /g, '');
        let tournamentId = item.tournament_id;
        let leagueId = item.league_id;
        let dateformaturl = Utilities.getUtcToLocal(item.season_scheduled_date);
        dateformaturl = new Date(dateformaturl);
        let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
        let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
        dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();
        let tourPath = '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/tournament/' + tournamentId + "/" + leagueId + "/"  + leaguename + "/" + dateformaturl
        this.props.history.push({ 
            pathname: tourPath.toLowerCase(), 
            state: {
                data: item,
                isFor: isFor || 'upcoming',
                MerchandiseList: this.state.TourMerchandiseList
            } 
        })
    }
    gotoGameCenter=(event,data)=>{
        event.stopPropagation();
       let gameCenter = '/game-center/' + data.collection_master_id ;
       this.props.history.push({ pathname: gameCenter,state:{LobyyData: data}})
    }
    render() {
        let { ContestDetailShow, openLeaderboard,goToChatMyContest,MerchandiseList,TourList ,isTLoading} = this.props;
        let { expandedItem, isRFEnable,isStatsEnable } = this.state;
        let user_data = ls.get('profile');
        const liveHtml=
            _Map(this.state.liveContestList, (item, idx) => {
                let isMultiDFS = item.season_game_count > 1 
                const team_batting_order = item.is_tour_game!='1' && JSON.parse(item.match_list[0].team_batting_order)
                return (
                    <div key={idx} 
                        {...{ className: `contest-card live-contest-card live-contest-card-new ${isMultiDFS ? 'contest-card-with-collection' : ''} ${_isEmpty(team_batting_order) ? 'home-team' : (team_batting_order[0].team_uid == item.match_list[0].home_uid ? 'home-team' : 'away-team')}` }} 
                    >
                        <div onClick={() => this.getMyContestList(item, idx)} 
                        className={"contest-card-header pointer-cursor" + (item.is_tour_game != 1 ? '' : ' is_tour_game ') + ((expandedItem == item.collection_master_id) ? ' pb15' : '')}>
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
                            <ul>
                                {
                                    !isMultiDFS &&
                                    <React.Fragment>
                                        {
                                            item.is_tour_game != 1 && 
                                            <li className="team-left-side">
                                                <div className="team-content-img">
                                                        <LazyImage src={item.match_list ? Utilities.teamFlagURL(item.match_list[0].home_flag) : ""} alt="" />
                                                </div>
                                                <div className="contest-details-action">
                                                    {!isMultiDFS &&
                                                        <React.Fragment>
                                                            <div className="contest-details-first-div">{item.match_list[0].home}</div>
                                                            {
                                                                AppSelectedSport == SportsIDs.cricket ?
                                                                    item.match_list[0].score_data && item.match_list[0].score_data[1] ?
                                                                        <div className="contest-details-sec-div">
                                                                            {item.match_list[0].score_data[1].home_team_score}-{(item.match_list[0].score_data[1].home_wickets) ? item.match_list[0].score_data[1].home_wickets : 0}
                                                                            <span className="gray-color-class"> {(item.match_list[0].score_data[1].home_overs) ? item.match_list[0].score_data[1].home_overs : 0} {item.match_list[0].score_data[2] ? ' & ' : ''} </span>
                                                                            {
                                                                                item.match_list[0].score_data[2] && <div className="contest-details-sec-div second-inning">
                                                                                {item.match_list[0].score_data[2].home_team_score}-{(item.match_list[0].score_data[2].home_wickets) ? item.match_list[0].score_data[2].home_wickets : 0}
                                                                                <span className="gray-color-class"> {(item.match_list[0].score_data[2].home_overs) ? item.match_list[0].score_data[2].home_overs : 0} </span>
                                                                                </div>
                                                                            }
                                                                            </div>
                                                                        :
                                                                        <div className="contest-details-sec-div">{0}-{0}<span className="gray-color-class"> 0 </span></div>
                                                                    :
                                                                    (item.match_list[0].score_data) ?
                                                                        <div className="contest-details-sec-div">{item.match_list[0].score_data.home_score}</div>
                                                                        :
                                                                        <div className="contest-details-sec-div">0</div>
                                                            }
                                                        </React.Fragment>
                                                    }
                                                </div>
                                            </li>
                                        }
                                        {
                                            item.is_tour_game != 1 ?
                                            <li className="progress-middle">
                                                <div className="progress-middle-div">
                                                    {
                                                        Constants.SELECTED_GAMET == Constants.GameType.DFS && isStatsEnable ?
                                                        <div className="contest-details-right score-card"></div>
                                                        :
                                                        <span className="progress-span">
                                                            {AppLabels.IN_PROGRESS}
                                                        </span>
                                                    }
                                                </div>
                                            </li>
                                            :
                                            <li className="progress-middle full-width">
                                                <div className="team-content">
                                            <div className='mlti-nm-img'>
                                            <div className={`mltigame-logo-desk ${isResponsiveModule(1)}`}><LazyImage src={AppSelectedSport == SportsIDs.golf?Images.golf_live_logo:''}/></div>
                                            <p className="collection_name">{item.collection_name}</p>
                                            </div>
                                            <div className='progress-middle-div'>
                                            <p>
                                                        {item.league_name}
                                                        <div className={`arrow-container arr-cnt-desk ${isResponsiveModule(1)}`}>
                                                            <i className="icon-arrow-right iocn-first"></i>
                                                            <i className="icon-arrow-right iocn-second"></i>
                                                            <i className="icon-arrow-right iocn-third"></i>
                                                        </div>
                                                    </p>
                                            </div>
                                        </div>
                                            </li>
                                        }
                                        {
                                            item.is_tour_game != 1 && 
                                            <li className="team-right-side">
                                                <div className="contest-details-action">
                                                {!isMultiDFS &&
                                                        <React.Fragment>
                                                            <div className="contest-details-first-div">{item.match_list[0].away}</div>
                                                            {
                                                                AppSelectedSport == SportsIDs.cricket ?
                                                                item.match_list[0] && item.match_list[0].score_data && item.match_list[0].score_data[1] ?
                                                                        <div className="contest-details-sec-div">
                                                                            {item.match_list[0].score_data[1].away_team_score}-{(item.match_list[0].score_data[1].away_wickets) ? item.match_list[0].score_data[1].away_wickets : 0}
                                                                            <span className="gray-color-class"> 
                                                                                { item.match_list[0] && 
                                                                                    (item.match_list[0].score_data[1].away_overs) ? 
                                                                                        item.match_list[0].score_data[1].away_overs : 
                                                                                    0} 
                                                                                {item.match_list[0] && item.match_list[0].score_data[2] ? ' & ' : ''} 
                                                                            </span>
                                                                            {
                                                                                item.match_list[0] && item.match_list[0].score_data[2] && 
                                                                                <div className="contest-details-sec-div second-inning">
                                                                                    {item.match_list[0].score_data[2].away_team_score}-{(item.match_list[0].score_data[2].away_wickets) ? item.match_list[0].score_data[2].away_wickets : 0}
                                                                                    <span className="gray-color-class"> {(item.match_list[0].score_data[2].away_overs) ? item.match_list[0].score_data[2].away_overs : 0} </span>
                                                                                </div>
                                                                            }
                                                                            </div>
                                                                        :
                                                                        <div className="contest-details-sec-div">{0}-{0}<span className="gray-color-class"> 0 </span></div>
                                                                    :
                                                                    (item.match_list[0] && item.match_list[0].score_data) ?
                                                                        <div className="contest-details-sec-div">{item.match_list[0].score_data.away_score}</div>
                                                                        :
                                                                        <div className="contest-details-sec-div">0</div>
                                                            }
                                                        </React.Fragment>
                                                    }
                                                </div>
                                                <div className="team-content-img">
                                                        <LazyImage src={item.match_list ? Utilities.teamFlagURL(item.match_list[0].away_flag) : ""} alt="" />
                                                </div>
                                            </li>
                                        }
                                    </React.Fragment>
                                }
                                {isMultiDFS &&
                                    <li className="progress-middle">
                                        <div className="team-content">
                                            <div className='mlti-nm-img'>
                                            <div className={`mltigame-logo-desk ${isResponsiveModule(1)}`}><LazyImage src={item.week_id > '0' ? Images.DFS_WEEKLY : Images.multigame_logo}/></div>
                                            <p className="collection_name">{item.collection_name}</p>
                                            </div>
                                            <div className="collection-match-info">
                                                {item.match_list.length} {AppLabels.MATCHES_SM}
                                                <span className="circle-divider"></span>
                                                {item.league_name}
                                            </div>
                                        </div>
                                    </li>
                                }
                            </ul>
                        </div>
                        <div className="contest-card-body-wrapper">
                            {expandedItem == item.collection_master_id && isMultiDFS &&
                                <div onClick={() => this.getMyContestList(item, idx)} className="mycontest-collection-wrapper mt-0">
                                    <DMCollectionSlider contestSliderData={item} collectionInfo={false} isFrom={'LiveContest'} />
                                </div>
                            }
                            {expandedItem == item.collection_master_id &&
                                <div className="m-b-15">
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
                            {SELECTED_GAMET== GameType.DFS && Utilities.getMasterData().allow_gc == 1 &&  item.is_gc ==1 && expandedItem == item.collection_master_id &&
                                <div  onClick={(event) => this.gotoGameCenter(event, item)} className="m-b-15  bg-game-center-container padding-strip" >
                                <div className='inner-view-live'>
                                            <div className="game-center-view ">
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
                                _Map(item.contest, (childItem, idx) => {
                                    return (
                                        <div key={idx} className={"contest-card-body xmb20 " + (idx != 0 ? "mt15" : '')}>
                                            <div className="contest-card-body-header cursor-pointer" onClick={() => ContestDetailShow(childItem, item)}>
                                                <div className="contest-details">
                                                    <div className="contest-details-action">
                                                        {
                                                            childItem.contest_title ?
                                                            <h4 className='position-relative'>
                                                                <span>{childItem.contest_title}</span>
                                                                {childItem.is_2nd_inning == '1' && 
                                                                    <OverlayTrigger trigger={['hover']} placement="right" overlay={
                                                                        <Tooltip id="tooltip" >
                                                                            <strong>{AppLabels.SEC_INNING_CHANCES}</strong>
                                                                        </Tooltip>
                                                                    }><span onClick={(e) => e.stopPropagation()} className='sec-in-tool'>{AppLabels.SEC_INNING}</span></OverlayTrigger>}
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
                                                            <h4 className='position-relative'>
                                                                <span className=" text-capitalize">{AppLabels.WIN} </span>
                                                                <span>
                                                                    {this.getPrizeAmount(childItem.prize_distibution_detail)}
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
                                                                {childItem.is_2nd_inning == '1' && 
                                                                    <OverlayTrigger trigger={['hover']} placement="right" overlay={
                                                                        <Tooltip id="tooltip" >
                                                                            <strong>{AppLabels.SEC_INNING_CHANCES}</strong>
                                                                        </Tooltip>
                                                                    }><span onClick={(e) => e.stopPropagation()} className='sec-in-tool'>{AppLabels.SEC_INNING}</span></OverlayTrigger>}
                                                            </h4>
                                                        }
                                                        {
                                                            childItem.max_bonus_allowed != '0' &&
                                                                <ul className="list-inner hide">
                                                                    <li className='f-red'>
                                                                        {childItem.max_bonus_allowed}{'% '}{AppLabels.BONUS}
                                                                    </li>
                                                                </ul>
                                                        }
                                                    </div>
                                                </div>
                                                {
                                                (childItem.contest_access_type ==1 || childItem.is_private_contest ==1) &&
                                                <React.Fragment>
                                                    {
                                                    (childItem.has_unseen != undefined && childItem.has_unseen == 0) ?
                                                        <div onClick={(e) => goToChatMyContest(e,childItem.contest_unique_id,childItem)} className={'chat-icon-upcoming live-match'}>
                                                            <i className='icon-ic-chat'  ></i>
                                                            <span className='unread-tick-live'>.</span>      
                                                        </div>
                                                    :
                                                        <div onClick={(e) => goToChatMyContest(e,childItem.contest_unique_id,childItem)} className={'chat-icon-upcoming live-match'}>
                                                            <i className='icon-ic-chat'></i>
                                                            <span className='unread-tick-live'>.</span>      
                                                        </div>
                                                    }
                                                </React.Fragment>
                                                }
                                                <div onClick={(e) => openLeaderboard(e, childItem, item)} className="contest-details-right absolute">
                                                    <a>
                                                        <div className='everlib-logo'>
                                                            <div className='everlib-logo-first-bar'></div>
                                                            <div className='everlib-logo-second-bar'></div>
                                                            <div className='everlib-logo-third-bar'></div>
                                                        </div>
                                                        <span>{AppLabels.STANDINGS}</span>
                                                    </a>
                                                </div>
                                            </div>
                                            <div>
                                                <table className="contest-listing-table">
                                                    <thead>
                                                        <tr>
                                                            <th><span>{AppLabels.Team}</span></th>
                                                            <th><span>{AppLabels.Pts}</span></th>
                                                            <th><span className="rank-label">{AppLabels.RANK}</span></th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {
                                                            _Map(childItem.teams, (teamItem, idx) => {
                                                                return (
                                                                    <tr key={teamItem.lineup_master_id}>
                                                                        <td className="team-name">
                                                                            {teamItem.team_name}
                                                                            {
                                                                                Constants.SELECTED_GAMET == Constants.GameType.DFS && Utilities.getMasterData().a_guru == '1' && teamItem.is_pl_team && teamItem.is_pl_team == '1' &&
                                                                                <LazyImage style={{ marginLeft: 10 }} src={Images.PL_LOGO_SMALL} alt=''/>
                                                                            }
                                                                        </td>
                                                                        <td>{teamItem.total_score}</td>
                                                                        <td className={"contest-rank" + (teamItem.is_winner == 1 ? ' success' : '')}>
                                                                            <a>
                                                                                <span>
                                                                                    {
                                                                                        teamItem.is_winner == 1 &&
                                                                                        <i className="icon-trophy"></i>
                                                                                    }
                                                                                </span>
                                                                                {teamItem.game_rank}
                                                                            </a>
                                                                        </td>
                                                                    </tr>
                                                                )
                                                            })
                                                        }
                                                    </tbody>
                                                </table>
                                                {childItem.is_private_contest==='1'&&
                                                    <div className='private-contest-box live-box'>
                                                        <div className='left-content'>
                                                            <span className='private-logo'>P</span> 
                                                            <span className="box-text">Private</span>
                                                        </div>
                                                        {childItem.user_name===user_data.user_name ?
                                                        <div className='creator-info'>
                                                            <span className="box-text">You</span>
                                                            <span className="img-wrp">
                                                                <LazyImage src={user_data.image? Utilities.getThumbURL(user_data.image):Images.DEFAULT_AVATAR} alt=""/>
                                                            </span>
                                                        </div>
                                                        :
                                                        <div className='creator-info'>
                                                            <span className="box-text">{childItem.user_name}</span>
                                                            <span className="img-wrp">
                                                                <LazyImage src={childItem.image? Utilities.getThumbURL(childItem.image):Images.DEFAULT_AVATAR} alt=""/>
                                                            </span>
                                                        </div>
                                                        }
                                                    </div>
                                                }
                                            </div> 
                                        </div>
                                    )
                                })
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
                    <div className="sec-heading-highlight live-mobile"><span className="label-text">{AppLabels.JOINED_CONTESTS}</span> </div>
                        <div className='live-mobile'>{liveHtml}</div>
                    </>
                }
            </div>
        )
    }
}
export default socketConnect(DMLiveContest)