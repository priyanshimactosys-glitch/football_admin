import React, { Component,lazy, Suspense } from 'react';
import { NoDataView,MomentDateComponent } from '../CustomComponent';
import { _times, _Map,Utilities } from '../../Utilities/Utilities';
import { getMyPicks ,getMyPickemTournament} from '../../WSHelper/WSCallings';
import Skeleton,{SkeletonTheme} from 'react-loading-skeleton';
import NewPickemPredictionCard from './NewPickemPredictionCard';
import * as Constants from "../../helper/Constants";
import * as WSC from "../../WSHelper/WSConstants";
import * as AppLabels from "../../helper/AppLabels";
import Images from '../../components/images';
import InfiniteScroll from 'react-infinite-scroll-component';
const NewPickemTourSlider = lazy(()=>import('./NewPickemTourSlider'));

class NewPickemCompleted extends React.Component {

    constructor(props) {
        super(props)
        this.state = {
            ccList: [],
            isLoading: false,
            showProofModal: false,
            viewProofData: '',
            sports_id: Constants.AppSelectedSport,
            limit: 20,
            offset: 0,
            hasMore: false,
            expandedItem: '',
            isTLoading: false,
            TourList: [],
            MerchandiseList: []
        };
    };

    /**
     * @description This function is responsible to get Live Contests response
     * @param status selected tab (Live, Upcoming, Completed)
     */
    getMyContestList(item) {

        if (this.state.sports_id == null)
            return;

        var param = {
            "sports_id": Constants.AppSelectedSport,
            "status": this.props.status || 2
        }

        param['limit'] = this.state.limit;
        param['offset'] = this.state.offset;
        
        if (!param.offset || param.offset == 0) {
            this.setState({ isLoading: true })
        }
        getMyPicks(param).then((responseJson) => {
            this.setState({
                isLoading: false
            })

            if (responseJson && responseJson.response_code == WSC.successCode) {
                let data = responseJson.data;
                if (param.offset == 0) {
                    this.setState({
                        ccList: data.fixtures,
                        hasMore : data.fixtures.length >= param.limit,
                        offset: data.fixtures.length,
                        expandedItem: data.fixtures.length > 0 ? data.fixtures[0].pickem_id : ''
                    });
                }
                else{
                    this.setState({
                        ccList: [...this.state.ccList, ...data.fixtures],
                        hasMore : data.fixtures.length >= param.limit,
                        offset: this.state.offset + data.fixtures.length
                    });
                }
            }
        })
    }

    getQueList=(item, idx)=>{
        const { expandedItem } = this.state;
        if (item.pickem_id == expandedItem) {
            this.setState({ expandedItem: '' })
        }
        else{
            // if (item.contest && item.contest.length > 0) {
            //     let completedContestList = this.state.completedContestList;
            //     completedContestList[idx] = item;
                this.setState({
                    // completedContestList,
                    expandedItem: item.pickem_id
                })
            // }
        }
    }

    getMyTournamentList() {
        if (this.state.sports_id == null)
            return;

        var param = {
            "sports_id": Constants.AppSelectedSport,
            "status": 2
        }

        param['limit'] = this.state.limit;
        param['offset'] = 0;

        if (!param.offset || param.offset == 0) {
            this.setState({ isTLoading: true })
        }
        getMyPickemTournament(param).then((responseJson) => {
            this.setState({
                isTLoading: false
            })
            if (responseJson && responseJson.response_code == WSC.successCode) {
                let data = responseJson.data;
                this.setState({
                    TourList: data.tournament_list,
                    MerchandiseList: data.merchandise_list
                });
            }
        })
    }

    componentDidMount() {
        this.getMyContestList()
        this.getMyTournamentList()
    }

    /**
     * @description Call this function when you want to go fo lobby screen
    */
    goToLobby = () => {
        this.props.history.push({ pathname: '/' })
    }

    fetchMoreData = () => {
        if (!this.state.isLoading && this.state.hasMore) {
            this.getMyContestList()
        }
    }

    showParticipants = (item) => {
        let pickem_id = item.pickem_id;
        let mURL = Utilities.getSelectedSportsForUrl().toLowerCase() + "/pickem/participants/" + btoa(pickem_id);
        let isLiveCom = 2;
        this.props.history.push({ 
            pathname: '/' + mURL, 
            state: { item: item,status: isLiveCom} 
        });
    }

    viewAllTournament=()=>{
        this.props.history.push({ 
            pathname: '/pickem/tournament-list', 
            state: { status: '2'} 
        })
    }

    joinTournament=(item)=>{
        // let isFor = (item.status != 2 || item.status != 3) ? 'completed' : ''
        // let leaguename = 'league_name';
        let leaguename = item.league_name.replace(/ /g, '');
        let dateformaturl = Utilities.getUtcToLocal(item.start_date);
        dateformaturl = new Date(dateformaturl);
        let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
        let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
        dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();

        let tourPath = '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/pickem/match-list/' + item.pickem_id + '/' + leaguename + "/" + dateformaturl
        this.props.history.push({ 
            pathname: tourPath.toLowerCase(), 
            state: {
                data: item,
                isFor: 'completed',
                merchandiseList: this.state.MerchandiseList
            } 
        })
    }

    showWonPrize=(item)=>{
        let WonAmt = item.prize_data && item.prize_data.length > 0 && item.prize_data[0].amount ? item.prize_data[0].amount : 0;
        return(
            <div className={"total-won-amt" + (WonAmt > 0 ? ' text-success' : '')}>
                <React.Fragment>
                    <span style={{ display: 'inlineBlock' }}>
                        <img src={Images.IC_COIN} alt="" className="coin-img" /> 
                    </span>
                    {Utilities.kFormatter(WonAmt)} 
                </React.Fragment>
            </div>
        )
    }

    render() {
        const {ccList, isLoading, hasMore,expandedItem,TourList,MerchandiseList} = this.state;
        return (
            <div>
                {
                    TourList && TourList.length > 0 &&
                    <div className="tour-slider-wrapper">
                        <NewPickemTourSlider 
                            viewAll={this.viewAllTournament} 
                            List={TourList} 
                            MerchandiseList={MerchandiseList} 
                            isFrom={2} 
                            joinTournament={this.joinTournament}
                        />
                    </div>
                }
                <InfiniteScroll
                    
                    dataLength={ccList.length}
                    pullDownToRefresh={false}
                    hasMore={hasMore && !isLoading}
                    next={this.fetchMoreData.bind(this)}
                >
                    {
                        ccList.length > 0 && <ul className="list-pred pickem-comp-list">
                            {
                                ccList.map((item, indx) => {
                                    return (
                                        <div key={indx} className={"contest-card completed-contest-card-new  new-contest-card" +
                                        (expandedItem == item.pickem_id ? ' expanded-card' : '')
                                        }>
                                            <div onClick={() => this.getQueList(item, indx)} className={"contest-card-header pointer-cursor" + (expandedItem == item.pickem_id ? ' pb12' : '')}>
                                            <ul>
                                                <li class="team-info-section">
                                                    <div class="display-table">
                                                        <div class="left-part">
                                                            <div className="flag-img left">
                                                                <img src={item.home_flag ? Utilities.getPickemTeamFlag(item.home_flag) : ""} alt="" />
                                                            </div>
                                                            <div className="team-name">{item.home}</div>
                                                            <div className="verses text-lowercase">{AppLabels.VC}</div>
                                                            <div className="team-name">{item.away}</div>
                                                            <div className="flag-img right">
                                                                <img src={item.away_flag ? Utilities.getPickemTeamFlag(item.away_flag) : ""} alt="" />
                                                            </div>
                                                            <div className="match-info">
                                                                {item.status == 2 ?
                                                                    <span className="time-line"> <MomentDateComponent data={{ date: item.season_scheduled_date, format: "D MMM" }} /> </span>
                                                                    :
                                                                    <span className="time-line"> <MomentDateComponent data={{ date: item.season_scheduled_date, format: "D MMM - hh:mm A" }} /> </span>
                                                                }
                                                                <span className="entry-fee"> <span className="entry-separation">|</span>{AppLabels.YOUR_BET} 
                                                                {/* <React.Fragment>{Utilities.getMasterData().currency_code}</React.Fragment>  */}
                                                                <img src={Images.IC_COIN} alt="" className="coin-img" /> <span className="white-text">{item.bet_coins}</span></span>
                                                            </div>
                                                        </div>
                                                        <div class="right-part">
                                                            <div className="total-won-label">{AppLabels.YOU_WON}</div>
                                                            <>{this.showWonPrize(item)}</>
                                                            {/* <div className={"total-won-amt" + (item.won_amount > 0 ? ' text-success' : '')}>
                                                                <React.Fragment>
                                                                    <span style={{ display: 'inlineBlock' }}>
                                                                        <img src={Images.IC_COIN} alt="" className="coin-img" /> 
                                                                    </span>
                                                                    {Utilities.kFormatter(item.won_amount)} 
                                                                </React.Fragment>
                                                            </div> */}
                                                        </div>
                                                    </div>
                                                    <div class="gry-team-section">
                                                        <span class="league-nm">{item.league_name}</span>
                                                        <span class="contest-joined">
                                                            <a 
                                                                href
                                                                onClick={()=>this.showParticipants(item)}
                                                                >
                                                                {item.total_user_joined} {AppLabels.PARTICIPANTS}
                                                            </a>
                                                        </span>
                                                    </div>
                                                </li>
                                            </ul> 
                                            </div>
                                            {
                                                expandedItem == item.pickem_id &&
                                                <NewPickemPredictionCard
                                                    {...this.props}
                                                    key={item.pickem_id}
                                                    isFrom='Completed'
                                                    item={item} 
                                                />
                                            }
                                        </div>
                                    )
                                })
                            }
                        </ul>
                    }
                </InfiniteScroll>
                {
                    ccList.length === 0 && !this.state.isLoading &&
                    <NoDataView
                        BG_IMAGE={Images.no_data_bg_image}
                        CENTER_IMAGE={Constants.DARK_THEME_ENABLE ? Images.DT_BRAND_LOGO_FULL : Images.BRAND_LOGO_FULL}
                        MESSAGE_1={AppLabels.NO_COMPLETED_PICKEM1 + ' ' + AppLabels.NO_COMPLETED_PICKEM2}
                        MESSAGE_2={''}
                        BUTTON_TEXT={AppLabels.GO_TO_LOBBY}
                        onClick={this.goToLobby}
                    />
                }
                {
                    ccList.length === 0 && this.state.isLoading &&
                    <div className="mycontest-shimmer-wrap">
                    {
                        _times(7, (idx) => {
                            return (
                                this.Shimmer(idx)
                            )
                        })
                    }
                    </div>
                }
            </div>
        )
    }
    Shimmer = (index) => {
        return (
            <SkeletonTheme key={index} color={Constants.DARK_THEME_ENABLE ? "#030409" : null} highlightColor={Constants.DARK_THEME_ENABLE ? "#0E2739" : null}>  
                <div className="contest-list pickem-lobby-shimmer">
                    <div className="shimmer-container">
                        <div className="shimmer-top-view">
                            <div className="shimmer-top-inner-view">
                                <div className="shimmer-image predict ">
                                    <Skeleton width={24} height={24} circle={true} />
                                </div>
                                <div className="shimmer-line predict">
                                    <Skeleton height={34} width={34} />
                                </div>                                                        
                                <div className="shimmer-line predict">
                                    <Skeleton height={14} width={'50%'} />
                                </div>                                                        
                            </div>
                            <div className="shimmer-top-inner-view">
                                <div className="shimmer-image predict">
                                    <Skeleton width={24} height={24} circle={true} />
                                </div>
                                <div className="shimmer-line predict">
                                    <Skeleton height={34} width={34} />
                                </div>                                                        
                                <div className="shimmer-line predict">
                                    <Skeleton height={14} width={'50%'} />
                                </div>                                                        
                            </div>
                        </div>
                        <div className="shimmer-bottom-view m-0">
                            <div className="progress-bar-default">
                                <Skeleton height={8} width={'100%'} />
                            </div>
                            <div className="progress-bar-default">
                                <Skeleton height={8} width={'100%'} />
                            </div>
                        </div>
                    </div>
                </div>
            </SkeletonTheme>
        )
    }
}
export default NewPickemCompleted;