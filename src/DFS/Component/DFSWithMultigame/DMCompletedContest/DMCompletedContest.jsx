import React, { lazy } from 'react';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import * as WSC from "WSHelper/WSConstants";
import { Utilities, _Map, _isEmpty, formatEntryFee, isResponsiveModule } from 'Utilities/Utilities';
import { AppSelectedSport } from 'helper/Constants';
import * as Constants from "helper/Constants";
import { getMyContest, getMiniLeagueMyContest, getMultigameMyContest } from 'WSHelper/WSCallings';
import { MomentDateComponentNew } from 'Component/CustomComponent';
import Images from 'components/images';
import LazyImage from 'LazyImage';
import ls from 'local-storage';
import _ from 'lodash';
import Slider from 'react-slick';
import { AL, AppLabels } from "helper/AppLabels";
import { CommonLabels } from "helper/AppLabels";
import { SportsIDs } from 'JsonFiles';
import MultiFixtureCard from '../FixtureDetail/MultiFixtureCard';

const DFSTourSlider = lazy(() => import('../../DFSTournament/DFSTourSlider'));
export default class DMCompletedContest extends React.Component {
    constructor(props) {
        super(props)
        this.state = {
            sports_id: ls.get("selectedSports") || Constants.AppSelectedSport,
            completedContestList: [],
            loadingIndex: -1,
            expandedItem: '',
            collectionMasterId: this.props.collectionMasterId,
            isRFEnable: Utilities.getMasterData().a_reverse == '1',
            isStatsEnable: Utilities.getMasterData().a_stats == '1',
        };
    }
    getMyContestList(item, idx) {
        if (item.season_game_count > 1) {
            const { expandedItem } = this.state;
            if (item.collection_master_id == expandedItem) {
                this.setState({ expandedItem: '' })
            }
            else {
                if (item.contest && item.contest.length > 0) {
                    let completedContestList = this.state.completedContestList;
                    completedContestList[idx] = item;
                    this.setState({
                        completedContestList,
                        expandedItem: item.collection_master_id
                    })
                } else {
                    var param = {
                        "sports_id": AppSelectedSport,
                        "status": 2,
                        "collection_master_id": item.collection_master_id
                    }
                    this.setState({ loadingIndex: idx })
                    let apiStatus = Constants.SELECTED_GAMET == Constants.GameType.Free2Play ? getMiniLeagueMyContest : Constants.SELECTED_GAMET == Constants.GameType.MultiGame ? getMultigameMyContest : getMyContest
                    apiStatus(param).then((responseJson) => {
                        this.setState({ loadingIndex: -1 })
                        if (responseJson && responseJson.response_code == WSC.successCode) {
                            let completedContestList = this.state.completedContestList;
                            item['contest'] = responseJson.data;
                            completedContestList[idx] = item;
                            this.setState({
                                completedContestList,
                                expandedItem: item.collection_master_id
                            })
                        }
                    })
                }
            }
        }
        else {
            this.props.goToMyContDetail(item)
        }
    }
    UNSAFE_componentWillReceiveProps(nextProps) {
        if (this.state.completedContestList !== nextProps.completedContestList) {
            this.setState({ completedContestList: nextProps.completedContestList })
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
    renderWonSection = (data) => {
        let teamItem = data[0];
        let prizeItem = teamItem.prize_data && teamItem.prize_data.length > 0 ? teamItem.prize_data[0] : '';
        return <React.Fragment>
            {prizeItem != '' &&
                (prizeItem.prize_type == 0) ?
                <div className='  d-flex justify-content-center'>
                    <React.Fragment><span className='won-txt'> {AppLabels.YOU_WON}</span></React.Fragment>
                    {
                        <span className={"won-txt" + (prizeItem.amount > 0 ? ' ' : '')} >
                            <i style={{ display: 'inlineBlock' }} className="icon-bonus"></i>
                            {prizeItem.amount}
                        </span>
                    }
                </div>
                :
                (prizeItem.prize_type == 1) ?
                    <div className='winning winning-new-prize'>
                        <React.Fragment> {AppLabels.YOU_WON}</React.Fragment>
                        {
                            <span className={"contest-prizes" + (prizeItem.amount > 0 ? ' ' : '')}>
                                {Utilities.getMasterData().currency_code}
                                {parseFloat(prizeItem.amount).toFixed(2)}
                            </span>
                        }
                    </div>
                    :
                    (prizeItem.prize_type == 2) ?
                        <div className='  d-flex justify-content-center'>
                            <React.Fragment><span className='won-txt'> {AppLabels.YOU_WON}</span></React.Fragment>
                            {
                                <span className={"won-txt" + (prizeItem.amount > 0 ? ' ' : '')} >
                                    <LazyImage src={Images.IC_COIN}
                                        width="15px" height="15px"
                                        style={{ position: 'Relative' }}
                                    />
                                    {prizeItem.amount}
                                </span>
                            }
                        </div>
                        :
                        (prizeItem.prize_type == 3) ?
                            <div className=' d-flex justify-content-center'>
                                <React.Fragment><span className='won-txt'> {AppLabels.YOU_WON}</span></React.Fragment>
                                {
                                    <span className={"won-txt" + (prizeItem.amount > 0 ? ' ' : '')} >
                                        {prizeItem.name}
                                    </span>
                                }
                            </div>
                            :
                            <div className='winning winning-new'>
                                <React.Fragment> {AppLabels.YOU_WON}</React.Fragment>
                                <span className="contest-prizes">
                                    {Utilities.getMasterData().currency_code}0
                                </span>
                            </div>
            }
        </React.Fragment>
    }
    renderGroupName = (GID, childItem) => {
        let GName = '';
        let clsnm = '';
        if (GID == 2 || GID == 20) {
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
        else if (GID == 13) {
            GName = 'hof'
            clsnm = 'hof-con'
        }
        else if (GID == 19) {
            GName = 'Rookie'
            clsnm = 'hof-con'
        }
        else if (GID == 12) {
            GName = 'Contest for Champions'
        }
        else if (GID == 1) {
            GName = childItem.is_network_contest && childItem.is_network_contest == 1 ? 'Network Game' : 'mega'
            clsnm = 'mega-con'
        }
        else if (Utilities.getMasterData().h2h_challenge == 1 && (GID == Utilities.getMasterData().h2h_data.group_id)) {
            GName = 'H2H Challange'
            clsnm = 'h2h-con'
        }
        return <div className={"contest-type-sec new-contest-type-sec " + clsnm}>{GName}</div>
    }
    viewAllTournament = () => {
        this.props.history.push({
            pathname: '/tournament-list',
            state: { status: '2' }
        })
    }
    joinTournament = (item) => {
        let isFor = 'completed';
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
                MerchandiseList: this.state.TourMerchandiseList,
                isFromCompl: true
            }
        })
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
        let { MerchandiseList, TourList, isTLoading,  } = this.props;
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
                            isFrom={2}
                            joinTournament={this.joinTournament.bind(this)}
                        />
                    </div>
                }
                {
                    this.state.completedContestList.length > 0 &&

                    _Map(this.state.completedContestList, (item, idx) => {
                        let isMultiDFS = item.season_game_count > 1
                        let isTour = item.is_tour_game == 1;
                        if (!item.match_list || item.match_list.length == 0) {
                            return;
                        }
                        return (
                            <div className='contest-item-main' onClick={(e) => {
                                this.props.goToMyContDetail(item)
                            }}>
                                 {/*------------------------------- new structure---------------------------- */}
                                 <div className={`dfs-outer-my-contests ${item.won_amt > 0 || item.won_bonus > 0 || item.won_coins > 0 || !_isEmpty(item.won_merchandise) ? "win-success-highligt" : ''}`}>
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
                                                        <div className="team-content-img-rt cmt-rt">
                                                        { <div className="team-content"> 
                                                            <div className='d-flex-c'>
                                                            <span className='date-view'>
                                                                <MomentDateComponentNew data={{ date: item.season_scheduled_date, format: 'D MMM' }} />
                                                            </span>
                                                            </div>

                                                             </div>}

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
                                            <div className='contest-item-bottom'>
                                                <div className='my-team-lf'>
                                                    <span className='my-team-name'>
                                                        {item.team_count} {AL.TEAM} <span className="bullet-ic" />
                                                    </span>
                                                    <span className='my-team-name'>
                                                        {`${item.contest_count ? item.contest_count : '0'} ${Number(item.contest_count ? item.contest_count : '0') > 1 ? AppLabels.CONTEST_S : AppLabels.CONTEST}`}
                                                    </span>
                                                </div>
                                                <div className='my-team-lf-win'>
                                                    <div className='contest-common-row'>
                                                {(Number(item.total_entry_fee) > 0 || Number(item.coin_entry_fee) > 0) && <div className='dot-view' />}
                                                <>
                                                   { (Number(item.won_amt) > 0) && 
                                                    <span className={`won-sign ${Utilities.getMasterData().currency_code.length>2?'big-currency':''}`}>{Utilities.getMasterData().currency_code}</span>}
                                                    <span className={`total-amount ${item.won_amt > 0 || item.won_bonus > 0 || item.won_coins > 0 || item.won_merchandise > 0 ? "success" : ''}`}> {item.won_amt > 0 ?
                                                        <React.Fragment>
                                                            <span style={{ display: 'inlineBlock' }}>
                                                                {Utilities.getMasterData().currency_code}
                                                            </span>
                                                            {Utilities.formatPrizePool(item.won_amt || 0)}
                                                        </React.Fragment>
                                                        :
                                                        item.won_bonus > 0 ?
                                                            <React.Fragment>
                                                                <i className="icon-bonus"></i> {Number(parseFloat(item.won_bonus || 0).toFixed(2))}
                                                            </React.Fragment>
                                                            :
                                                            item.won_coins > 0 ?
                                                                <React.Fragment>
                                                                    <LazyImage style={{ marginBottom: '2px', marginRight: '4px', width: '14px', height: '14px' }} src={Images.IC_COIN} width="20px" height="20px" />
                                                                    {item.won_coins}
                                                                </React.Fragment>
                                                                :
                                                                item.won_merchandise && !_isEmpty(item.won_merchandise) ?
                                                                    <OverlayTrigger rootClose trigger={['click']} placement="left" overlay={
                                                                        <Tooltip id="tooltip" className="tooltip-featured">
                                                                            <strong>{item.won_merchandise}</strong>
                                                                        </Tooltip>
                                                                    }>
                                                                        <span className="success-txt">
                                                                            {item.won_merchandise}
                                                                        </span>
                                                                    </OverlayTrigger>
                                                                    :
                                                                    ''
                                                    }</span>
                                                </>
                                            </div>
                                                </div>
                                            </div>
                                            </div>
                                            {/* -----------------------------------end  new structure---------------------*/}
                            </div>
                        )
                    })
                }
            </div>
        )
    }
}
