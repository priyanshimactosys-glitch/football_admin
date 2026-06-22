import React,{lazy, Suspense} from 'react';
import { Table, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { MyContext } from '../../views/Dashboard';
import { NoDataView} from '../CustomComponent';
import Images from '../../components/images';
import { _times, _Map } from '../../Utilities/Utilities';
import { getPickemLeagueFilter, getPickemLeaderboard } from "../../WSHelper/WSCallings";
import * as AL from "../../helper/AppLabels";
import * as WSC from "../../WSHelper/WSConstants";
import Skeleton from 'react-loading-skeleton';
import InfiniteScroll from 'react-infinite-scroll-component';
import WSManager from '../../WSHelper/WSManager';
import { Utilities } from '../../Utilities/Utilities';
import ls from 'local-storage';
import { GameType ,AppSelectedSport, DARK_THEME_ENABLE} from '../../helper/Constants';
import Filter from "../../components/filter";
import LBAnimation from '../../Component/FantasyRefLeaderboard/LeaderboardAnimation';


class NewPickemLeaderboard extends React.Component {
    constructor(props, context) {
        super(props, context);
        this.state = {
            sports_id: AppSelectedSport,
            PLIST: [],
            OWNDATA: '',
            TOPTHREE: [],
            SPONSORDATA: [],
            PNO: 1,
            PSIZE: 20,
            filterArray: [],
            HMORE: false,
            ISLOAD: false,
            refreshList: true,
            showLFitlers: false,
            filterDataBy: 'today',
            CFilter : '',
            filterById: '1',
            OwnUserName: ls.get('profile'),
            showSponsorData: '',
            STARTDATE: '',
            ENDDATE: '',
            leadStatus: '',
            filerByTime: [
                {
                    value: 'today',
                    label: AL.TODAY,
                    prize_cat_id: '1'
                },
                {
                    value: 'this_week',
                    label: AL.THIS_WEEK,
                    prize_cat_id: '2'
                },
                {
                    value: 'this_month',
                    label: AL.THIS_MONTH,
                    prize_cat_id: '3'
                },
            ],
            filerByPreTime: [
                {
                    value: 'yesterday',
                    label: AL.YESTERDAY,
                    prize_cat_id: '1'
                },
                {
                    value: 'last_week',
                    label: AL.LAST_WEEK,
                    prize_cat_id: '2'
                },
                {
                    value: 'last_month',
                    label: AL.LAST_MONTH,
                    prize_cat_id: '3'
                },
            ],
            merchandiseList: [],
            prizeData: [],
            allowPrize: false
        };

    }

    UNSAFE_componentWillMount() {
        WSManager.setPickedGameType(GameType.Pickem);
        let url = window.location.href;
        if (!url.includes('#pickem')) {
            url = url + "#pickem";
        }
        window.history.replaceState("", "", url);
    }

    componentDidMount() {
        // this.getLeagueFilter();
        this.getLeaderboardData();
    }

    UNSAFE_componentWillReceiveProps(nextProps) {
        if (this.state.sports_id != nextProps.selectedSport) {
            this.setState({
                sports_id: nextProps.selectedSport
            },()=>{
                // this.getLeagueFilter();
                this.setState({
                    showLFitlers: false,
                    CFilter : '',
                    PLIST: [],
                    PNO: 1,
                    PSIZE: 20,
                    OWNDATA: ''
                }, () => {
                    this.getLeaderboardData();
                })
            })
        }
        if (this.state.showLFitlers != nextProps.showLobbyFitlers) {
            this.setState({ showLFitlers: nextProps.showLobbyFitlers })
        }
    }

    /** 
    @description hide filters 
    */
    hideFilter = () => {
        this.setState({ showLFitlers: false })
        if(this.props.hideFilter){
            this.props.hideFilter()
        }
    }

    getLeagueFilter = async () => {
        if (this.state.sports_id == null)
            return;

        let param = {
            "sports_id": this.state.sports_id
        }

        this.setState({ isListLoading: true })
        delete param.limit;
        var api_response_data = await getPickemLeagueFilter(param);
        if (api_response_data) {
            this.setState({
                filterArray: api_response_data.data ? api_response_data.data.league_list : []
            })
        }
        this.setState({ isListLoading: false })
    }


    /**
    * @description - method to get leaderboard list
    */

    getLeaderboardData() {
        const { PNO, PSIZE, PLIST, CFilter, OWNDATA, filterDataBy , TOPTHREE,SPONSORDATA,sports_id} = this.state;
        let today = new Date();
        today = Utilities.getLocalToUtc(today,'YYYY-MM-DD hh:mm:ss')
        let param = {
            "sports_id": sports_id,
            "league_id": CFilter.league_id,
            "page_no": PNO,
            "page_size": PSIZE,
            "filter": filterDataBy,
            "current_date" : today
        }
        if(CFilter.feed_type != ''){
            param['feed_type'] = CFilter.feed_type;
        }
        this.setState({ ISLOAD: true });
        getPickemLeaderboard(param).then((responseJson) => {
            this.setState({ ISLOAD: false });
            if (responseJson.response_code === WSC.successCode) {
                let ownData = responseJson.data.own || '';
                let listOther = responseJson.data.other_list || [];
                let topThree = responseJson.data.top_three || [];
                let sponserData = responseJson.data.sponsors || [];
                let startDate = responseJson.data.start_date || '';
                let endDate = responseJson.data.end_date || '';
                let status = responseJson.data.status;
                let merchandiseList = responseJson.data.merchandise_list || [];
                let PrizeData = responseJson.data.prize_distribution_detail || [];
                let allow_prize = responseJson.data.allow_prize && responseJson.data.allow_prize == 1 ? true : false;
                this.setState({
                    PLIST: [...PLIST, ...listOther],
                    OWNDATA: PNO === 1 ? ownData : OWNDATA,
                    TOPTHREE: PNO === 1 ? topThree : TOPTHREE,
                    SPONSORDATA: PNO === 1 ? sponserData : SPONSORDATA ,
                    HMORE: listOther.length >= (PSIZE - (ownData || OWNDATA ? 1 : 0)),
                    PNO: PNO + 1,
                    STARTDATE: startDate,
                    ENDDATE: endDate,
                    leadStatus: status,
                    merchandiseList: merchandiseList,
                    prizeData: PrizeData,
                    allowPrize: allow_prize
                },()=>{
                    
                })
            }
        })
    }


    getMoreLData() {
        const { PNO, PSIZE, PLIST, CFilter, OWNDATA, filterDataBy , TOPTHREE,SPONSORDATA,sports_id} = this.state;
        let today = new Date();
        today = Utilities.getLocalToUtc(today)
        let param = {
            "league_id": CFilter.league_id,
            "page_no": PNO,
            "page_size": PSIZE,
            "filter": filterDataBy,
            "sports_id": sports_id,
            "current_date" : today
        }
        this.setState({ ISLOAD: true });
        getPickemLeaderboard(param).then((responseJson) => {
            this.setState({ ISLOAD: false });
            if (responseJson.response_code === WSC.successCode) {
                let ownData = responseJson.data.own || '';
                let listOther = responseJson.data.other_list || [];
                let topThree = responseJson.data.top_three || [];
                let sponserData = responseJson.data.sponsors || [];
                this.setState({
                    PLIST: [...PLIST, ...listOther],
                    OWNDATA: PNO === 1 ? ownData : OWNDATA,
                    TOPTHREE: PNO === 1 ? topThree : TOPTHREE,
                    SPONSORDATA: PNO === 1 ? sponserData : SPONSORDATA ,
                    HMORE: listOther.length >= (PSIZE - (ownData || OWNDATA ? 1 : 0)),
                    PNO: PNO + 1
                },()=>{
                    
                })
            }
        })
    }

    renderShimmer = (idx) => {
        return (
            <div key={idx} className="list-item">
                <span className="shimmer">
                    <Skeleton height={6} width={'90%'} />
                    <Skeleton height={4} width={'50%'} />
                </span>
                <span className="amount">
                    <Skeleton height={6} width={'30%'} />
                </span>
                <span className="amount">
                    <Skeleton height={6} width={'40%'} />
                </span>
            </div>
        )
    }

    renderItem = (item, isown, idx) => {
        const {prizeData,allowPrize} = this.state;
        return (
            <div key={item.user_id + idx} id={item.user_id + idx} className={"list-item" + (isown ? ' own-v' : '')}>
                <span className="u-rank">{item.rank_value}</span>
                <span className="usernm">
                    <div className="img-sec">
                        <img src={item.image ? Utilities.getThumbURL(item.image) : Images.DEFAULT_USER} alt=""/>
                    </div>
                    <span>
                    {
                        isown ?
                            // <React.Fragment>
                            //     <div className="usrnm-text">{this.state.OwnUserName.user_name}</div>
                            //     <div className="you-text">[{AL.YOU}]</div>
                            // </React.Fragment>
                            AL.YOU
                            :
                            item.user_name
                    }
                    </span>
                </span>
                <span className="amount">
                    {
                        item.coins ?
                        <div className="val val-section">
                            <img src={Images.IC_COIN} alt="" /> {Utilities.numberWithCommas(parseInt(item.coins))}
                        </div>
                            :
                        <div className="val val-section">-</div>
                    }
                </span>
                {
                    allowPrize &&
                    <span className="amount">
                        {
                            item.prize_data && item.prize_data.length > 0 ?
                            <>
                            {
                                <div className="val val-section" key={idx}>
                                    {this.showPrizes(item.prize_data[0],idx)}
                                </div>
                            }
                            </>
                            :
                            this.showLivePrizeData(item, prizeData)
                        }
                    </span>
                }
            </div>
        )
    }

    showPrizes=(prizeItem,idx)=>{
        let merchandiseList = this.state.merchandiseList || []
        return(
            <>                            
                {/* {
                    idx != 0 && <span className="slash">/</span>
                } */}
                {prizeItem != 'undefined' && prizeItem && prizeItem.prize_type &&
                    (prizeItem.prize_type == 0) ?
                    <span className="contest-prizes">
                        {<i style={{ display: 'inlineBlock' , position: 'relative', top: -1}} className="icon-bonus"></i>}
                        {Utilities.kFormatter(Number(parseFloat(prizeItem.amount || 0).toFixed(2)))}
                    </span>
                    :
                    (prizeItem.prize_type == 1) ?
                        <span className="contest-prizes">
                            {
                                <span style={{ display: 'inlineBlock' }}>
                                    {Utilities.getMasterData().currency_code}</span>
                            }
                            {Utilities.kFormatter(Number(parseFloat(prizeItem.amount || 0).toFixed(2)))}
                        </span>
                            :
                            (prizeItem.prize_type == 2) ?
                                <span className="contest-prizes">
                                    {
                                        <span style={{ display: 'inlineBlock' }}>
                                            <img style={{ marginBottom: '2px' }} src={Images.IC_COIN} width="12px" height="12px" />
                                            {Utilities.kFormatter(prizeItem.amount)}
                                        </span>
                                    }
                                </span>
                                :
                                (prizeItem.prize_type == 3) ?
                                    <span className="contest-prizes p-0" onClick={(e) => e.stopPropagation()}>
                                        {
                                            prizeItem.name ?
                                            <span>{prizeItem.name}</span>
                                            :
                                            prizeItem.amount &&
                                            <>
                                                {
                                                    merchandiseList && merchandiseList.map((merchandise, index) => {
                                                        return (
                                                            <React.Fragment key={index}>
                                                                {prizeItem.amount == merchandise.merchandise_id &&
                                                                    <OverlayTrigger rootClose trigger={['click']} placement="bottom" overlay={
                                                                        <Tooltip id="tooltip" className="tooltip-featured">
                                                                            <strong>{merchandise.name}</strong>
                                                                        </Tooltip>
                                                                    }>
                                                                        {
                                                                            <span className="merch-prize-sec" style={{ display: 'inlineBlock' }}>
                                                                                {merchandise.name}
                                                                            </span>
                                                                        }
                                                                    </OverlayTrigger>
                                                                }
                                                            </React.Fragment>
                                                        );
                                                    })
                                                }
                                            </>
                                        }
                                        
                                    </span>
                                    : 0
                }
            </>
        )
    }

    renderTopUser = (item) =>{
        const {allowPrize,prizeData} = this.state;
        let itemLength = item ? item.length : 0;
        let FirstUser = itemLength > 0 ? item[0] : '';
        let SecondUser = itemLength > 1 ? item[1] : '';
        let ThirdUser = itemLength > 2 ? item[2] : '';
        return (
            <React.Fragment>
                <div className={"rank-section second-rank" + (itemLength > 1 ? '' : ' disabled')}>
                    <div className="section-data">
                        <div className="circle-wrap">
                            <span className="rank-pos second">
                                {/* <span className="img-section"></span> */}
                                {/* <span className="pos-text">2</span> */}
                                2
                            </span>
                            <div>{item.rank_value}</div>
                            <div className="win-img-sec">
                                <img src={item.image ? Utilities.getThumbURL(item.image) : Images.DEFAULT_USER} alt=""/>
                                {/* {
                                    SecondUser.coins ?
                                    <span className="coin-span">
                                        <img src={Images.IC_COIN} alt="" /> {SecondUser.coins}
                                    </span>
                                    :
                                    <span className="coin-span">-</span>
                                }
                                <span className="coin-txt">{AL.COINS}</span> */}
                            </div>
                        </div>
                        <div className="winner-name">{SecondUser.user_name || 'User Name'}</div>
                        <div className="won-amt">
                            {/* <span className="contest-prizes"><span>₹</span>9</span> */}
                            {
                                SecondUser.coins ?
                                <span className="contest-prizes">
                                    <img src={Images.IC_COIN} alt="" /> {Utilities.numberWithCommas(parseInt(SecondUser.coins))}
                                </span>
                                :
                                <span className="contest-prizes">-</span>
                            }
                        </div>
                        {
                            allowPrize &&
                            <div className="prize-amt"> 
                                {
                                    SecondUser != '' && SecondUser.prize_data && SecondUser.prize_data.length > 0 ?
                                    <>
                                        {/* {
                                            _Map(SecondUser.prize_data,(pItem,idx)=>{
                                                return(
                                                    <span className="contest-prizes" key={idx}>
                                                        {this.showPrizes(pItem,idx)}                                        
                                                    </span>
                                                )
                                            })
                                        } */}
                                        <span className="contest-prizes">
                                            {this.showPrizes(SecondUser.prize_data[0])}                                        
                                        </span>
                                    </>
                                    :
                                    this.showLivePrizeData(2, prizeData)
                                    // <span className="contest-prizes">-</span>
                                }
                            </div>
                        }
                    </div>
                </div>
                <div className={"rank-section first-rank" + (itemLength > 0 ? '' : ' disabled')}>
                    <div className="section-data">
                        <div className="circle-wrap">
                            <span className="rank-pos first">
                                {/* <span className="img-section"></span> */}
                            {/* <span className="pos-text">1</span> */}
                            1
                            </span>
                            <div className="win-img-sec">
                                <img src={item.image ? Utilities.getThumbURL(item.image) : Images.DEFAULT_USER} alt=""/>
                                {/* {
                                    FirstUser.coins ?
                                    <span className="coin-span">
                                        <img src={Images.IC_COIN} alt="" /> {FirstUser.coins}
                                    </span>
                                    :
                                    <span className="coin-span">-</span>
                                }
                                <span className="coin-txt">{AL.COINS}</span> */}
                            </div>
                        </div>
                        <div className="winner-name">{FirstUser.user_name || 'User Name'}</div>
                        <div className="won-amt">
                            {
                                FirstUser.coins ?
                                <span className="contest-prizes">
                                    <img src={Images.IC_COIN} alt="" /> {Utilities.numberWithCommas(parseInt(FirstUser.coins))}
                                </span>
                                :
                                <span className="contest-prizes">-</span>
                            }
                            {/* <span className="contest-prizes"><span>₹</span>9</span> */}
                        </div>
                        {
                            allowPrize &&
                            <div className="prize-amt">
                                {
                                    FirstUser && FirstUser.prize_data && FirstUser.prize_data.length > 0 ?
                                    <>
                                        {/* {
                                            _Map(FirstUser.prize_data,(pItem,idx)=>{
                                                return(
                                                    <span className="contest-prizes" key={idx}>
                                                        {this.showPrizes(pItem,idx)}                                        
                                                    </span>
                                                )
                                            })
                                        } */}
                                        <span className="contest-prizes">
                                            {this.showPrizes(FirstUser.prize_data[0])}                                        
                                        </span>
                                    </>
                                    :
                                    this.showLivePrizeData(1, prizeData)
                                    // <span className="contest-prizes">-</span>
                                }
                            </div>
                        }
                    </div>
                </div>
                <div className={"rank-section third-rank" + (itemLength > 2 ? '' : ' disabled')}>
                    <div className="section-data">
                        <div className="circle-wrap">
                            <span className="rank-pos third">
                                {/* <span className="img-section"></span> */}
                                {/* <span className="pos-text">3</span> */}
                                3
                            </span>
                            <div className="win-img-sec">
                                <img src={item.image ? Utilities.getThumbURL(item.image) : Images.DEFAULT_USER} alt=""/>
                                {/* {
                                    ThirdUser.coins ?
                                    <span className="coin-span">
                                        <img src={Images.IC_COIN} alt="" /> {ThirdUser.coins}
                                    </span>
                                        :
                                    <span className="coin-span">-</span>
                                } */}
                                {/* <span className="coin-txt">{AL.COINS}</span> */}
                            </div>
                        </div>
                        <div className="winner-name">{ThirdUser.user_name || 'User Name'}</div>
                        <div className="won-amt">
                            {
                                ThirdUser.coins ?
                                <span className="contest-prizes">
                                    <img src={Images.IC_COIN} alt="" /> {Utilities.numberWithCommas(parseInt(ThirdUser.coins))}
                                </span>
                                    :
                                <span className="contest-prizes">-</span>
                            }
                        </div>
                        {
                            allowPrize &&
                            <div className="prize-amt">
                                {
                                    ThirdUser && ThirdUser.prize_data && ThirdUser.prize_data.length > 0 ?
                                    <>
                                        {/* {
                                            _Map(ThirdUser.prize_data,(pItem,idx)=>{
                                                return(
                                                    <span className="contest-prizes" key={idx}>
                                                        {this.showPrizes(pItem,idx)}                                        
                                                    </span>
                                                )
                                            }) 
                                        } */}
                                        <span className="contest-prizes">
                                            {this.showPrizes(ThirdUser.prize_data[0])}                                        
                                        </span>
                                    </>
                                    :
                                    this.showLivePrizeData(3, prizeData)
                                    // <span className="contest-prizes">-</span>
                                }
                            </div>
                        }
                    </div>
                </div>
                
            </React.Fragment>
        )
    }

    showLivePrizeData = (data, prizeData) => {
        let traverse = true;
        let showData = ''
        let gameRank = data.game_rank ? data.game_rank : data.rank_value ? data.rank_value : data;
        _Map(prizeData, (item, idx) => {
            let max = parseInt(item.max)
            let min = parseInt(item.min)
            if (traverse && (gameRank == max || gameRank == min || (gameRank < max && gameRank > min))) {
                showData = item;
                traverse = false
            }
        })

        return (
            <>
                {
                    (showData.prize_type == 0) ?
                        <span className="contest-prizes">
                            {<i style={{ display: 'inlineBlock' }} className="icon-bonus"></i>}
                            {Utilities.kFormatter(Number(parseFloat(showData.amount || 0).toFixed(2)))}
                        </span>
                        :
                        (showData.prize_type == 1) ?
                            <span className="contest-prizes">
                                {
                                    <span style={{ display: 'inlineBlock' }}>
                                        {Utilities.getMasterData().currency_code}</span>
                                }
                                {Utilities.kFormatter(Number(parseFloat(showData.amount || 0).toFixed(2)))}
                            </span>
                            :
                            (showData.prize_type == 2) ?
                                <span className="contest-prizes">
                                    {
                                        <span style={{ display: 'inlineBlock' }}>
                                            <img style={{ marginBottom: '2px' }} src={Images.IC_COIN} width="12px" height="12px" />
                                            {Utilities.kFormatter(showData.amount)}
                                        </span>
                                    }
                                </span>
                                :
                                (showData.prize_type == 3) ?
                                    <span className="contest-prizes p-0" onClick={(e) => e.stopPropagation()}>
                                        <OverlayTrigger rootClose trigger={['click']} placement="left" overlay={
                                            <Tooltip id="tooltip" className="tooltip-featured">
                                                <strong>{showData.amount}</strong>
                                            </Tooltip>
                                        }>
                                            {
                                                <span className="merch-prize-sec" style={{ display: 'inlineBlock' }}>
                                                    {showData.amount}
                                                </span>
                                            }
                                        </OverlayTrigger>
                                    </span>
                                    : 0
                }
            </>
        )
    }

    filterLeaderboard = (filterBy) => {
        this.setState({
            showLFitlers: false,
            CFilter : filterBy,
            PLIST: [],
            PNO: 1,
            PSIZE: 20,
            OWNDATA: ''
        }, () => {
            this.getLeaderboardData();
        })
    }

    handleTimeFilter=(filterBy, id) =>{
        if(this.state.filterDataBy != filterBy){
            this.setState({
                filterDataBy: filterBy,
                filterById: id,
                PLIST: [],
                PNO: 1,
                PSIZE: 20,
                OWNDATA: ''
            }, () => {
                this.getLeaderboardData();
            })
        }
    }

    render() {
        const {
            filterArray,
            PLIST,
            OWNDATA,
            ISLOAD,
            HMORE,
            refreshList,
            CFilter,
            showLFitlers,
            filerByTime,
            filterDataBy,
            TOPTHREE,
            SPONSORDATA,
            filerByPreTime,
            filterById,
            STARTDATE,
            ENDDATE,
            leadStatus,
            prizeData,
            allowPrize
        } = this.state;

        let FitlerOptions = {
            showLFitler: showLFitlers
        }

        let showStatus = (filterDataBy === 'last_week' || filterDataBy === 'last_month' || filterDataBy === 'yesterday') && ((TOPTHREE && TOPTHREE.length == 0) || (OWNDATA && OWNDATA.length == 0) || (PLIST && PLIST.length == 0))
        return (
            <MyContext.Consumer>
                {(context) => (
                    <div className="prediction-wrap-v prediction-part-v open-predict-leaderboard is-leaderboard fpp-leaderboard pickem-leaderboard">
                        <div className="fixed-ch-view">                              
                            <div className="filter-time-section">
                                <ul className="filter-time-wrap">
                                    {
                                        _Map(filerByTime,(item,idx)=>{
                                            return(
                                                <li
                                                    href 
                                                    className={"filter-time-btn" + 
                                                        (item.value == filterDataBy ? ' active' : '') + 
                                                        (item.prize_cat_id == 2 && filterById == 2 && STARTDATE ? ' xwith-date' : '')
                                                        } 
                                                        onClick={()=>this.handleTimeFilter(item.value, item.prize_cat_id)}
                                                >
                                                    {item.label} 
                                                </li>
                                            )
                                        })
                                    }
                                </ul>
                            </div>

                        </div>
                        <div className="table-view">
                            <div className="previous-data">
                                {
                                    _Map(filerByPreTime,(item,idx)=>{
                                        return(
                                            <React.Fragment>
                                                {
                                                    filterById === item.prize_cat_id &&
                                                    <a 
                                                        href 
                                                        className={"previous-time-btn" + ((filterDataBy === 'last_week' || filterDataBy === 'last_month' || filterDataBy === 'yesterday') ? ' active' : '')}
                                                        onClick={()=>this.handleTimeFilter(item.value, item.prize_cat_id)}
                                                        >
                                                            <i className="icon-arrow-up"></i>
                                                            <i className="icon-arrow-up"></i>
                                                            {item.label}
                                                    </a>
                                                }
                                            </React.Fragment>
                                        )
                                    })
                                }
                                {
                                    (!showStatus && leadStatus == 0) && 
                                    <div className="leader-status">
                                        <span></span>{AL.LIVE}
                                    </div>
                                }
                                {
                                    !showStatus && leadStatus == 3 && leadStatus == 2 &&
                                    <div className="leader-status comp">
                                        {AL.COMPLETED}
                                    </div>
                                }
                            </div>
                            <div className="top-three-users">                                
                                {
                                    // TOPTHREE && TOPTHREE.length > 0 && 
                                    this.renderTopUser(TOPTHREE)
                                }
                                {/* <div className="white-section"></div> */}
                            </div>
                            {
                                ((PLIST && PLIST.length > 0) || (OWNDATA && OWNDATA.length > 0) || (TOPTHREE && TOPTHREE.length > 0) ) &&
                                <div className="header-v">
                                    <span className="u-rank">{AL.RANK}</span>
                                    <span className="usernm">{AL.USER_NAME}</span>
                                    <span className="amount">{AL.COINS}</span>
                                    {
                                        allowPrize &&
                                        <span className="amount">{AL.PRIZES}</span>
                                    }
                                </div>
                            }
                        
                            {
                                refreshList && OWNDATA && OWNDATA.user_id && this.renderItem(OWNDATA, true, -1)
                            }
                            {
                                PLIST.length > 0 && 
                                <InfiniteScroll
                                    dataLength={PLIST.length}
                                    hasMore={!ISLOAD && HMORE}
                                    next={() => this.getMoreLData()}
                                >
                                    <div className="list-view">
                                        {
                                            PLIST.map((item, idx) => {
                                                return this.renderItem(item, false, idx)
                                            })
                                        }
                                    </div>
                                </InfiniteScroll>
                            }
                            {/* {
                                PLIST.length === 0 && OWNDATA.length === 0 && TOPTHREE.length === 0 && !ISLOAD &&
                                <div className="no-data-leaderboard">
                                    <NoDataView
                                        BG_IMAGE={Images.no_data_bg_image}
                                        CENTER_IMAGE={DARK_THEME_ENABLE ? Images.DT_BRAND_LOGO_FULL : Images.BRAND_LOGO_FULL}
                                        MESSAGE_1={AL.NOT_ENOUGH_DATA}
                                        MESSAGE_2={AL.ON_LEADERBOARD}
                                    />
                                </div>
                            } */}
                            {
                                PLIST.length === 0 && (OWNDATA.length === 0 || !OWNDATA) && !ISLOAD && (TOPTHREE.length != 0 || TOPTHREE.length == 0) &&
                                // <NoDataView
                                //     BG_IMAGE={Images.no_data_bg_image}
                                //     CENTER_IMAGE={DARK_THEME_ENABLE ? Images.DT_BRAND_LOGO_FULL : Images.BRAND_LOGO_FULL}
                                //     MESSAGE_1={AL.MORE_COMING_SOON}
                                //     MESSAGE_2={''}//{AL.NO_DATA_FOR_FILTER}
                                // />
                                <div className="leaderbrd-ani-wrapper">
                                    <LBAnimation />
                                </div>
                            }
                            {
                                PLIST.length === 0 && ISLOAD &&
                                _times(16, (idx) => {
                                    return this.renderShimmer(idx)
                                })
                            }
                        </div>
                    </div>
                )}
            </MyContext.Consumer>
        );
    }
}

export default NewPickemLeaderboard;
