import React, { Component,lazy, Suspense } from 'react';
import { _times,Utilities } from '../../Utilities/Utilities';
import { AppSelectedSport ,DARK_THEME_ENABLE} from '../../helper/Constants';
import { getMyPicks, getMyPickemTournament } from '../../WSHelper/WSCallings';
import { NoDataView } from '../CustomComponent';
import Skeleton,{SkeletonTheme} from 'react-loading-skeleton';
import NewPickemPredictionCard from './NewPickemPredictionCard';
import Images from '../../components/images';
import * as AppLabels from "../../helper/AppLabels";
import * as WSC from "../../WSHelper/WSConstants";
import InfiniteScroll from 'react-infinite-scroll-component';
import * as Constants from "../../helper/Constants";
const NewPickemTourSlider = lazy(()=>import('./NewPickemTourSlider'));


class NewPickemLive extends React.Component {

    constructor(props) {
        super(props)
        this.state = {
            lcList: this.props.List || [],
            isLoading: false,
            sports_id: AppSelectedSport,
            limit: 20,
            offset: 0,
            hasMore: false,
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
            "sports_id": AppSelectedSport,
            "status": this.props.status || 1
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
                        lcList: data.fixtures,
                        hasMore : data.fixtures.length >= param.limit,
                        offset: data.fixtures.length
                    });
                }
                else{
                    this.setState({
                        lcList: [...this.state.lcList, ...data.fixtures],
                        hasMore : data.fixtures.length >= param.limit,
                        offset: this.state.offset + data.fixtures.length
                    });
                }
            }
        })
    }

    getMyTournamentList() {
        if (this.state.sports_id == null)
            return;

        var param = {
            "sports_id": Constants.AppSelectedSport,
            "status": 1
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
                // if (param.offset == 0) {
                    this.setState({
                        TourList: data.tournament_list,
                        MerchandiseList: data.merchandise_list
                    })
                // }
                // else{
                //     this.setState({
                //         TourList: [...this.state.TourList, ...data],
                //         hasMore : data.length >= param.limit,
                //         offset: data.offset,
                //     })
                // }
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

    viewAllTournament=()=>{
        this.props.history.push({ 
            pathname: '/pickem/tournament-list', 
            state: { status: '1'} 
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
                isFor: 'upcoming',
                merchandiseList: this.state.MerchandiseList
            } 
        })
    }

    render() {
        
        const { lcList, isLoading, hasMore, TourList, isTLoading,MerchandiseList } = this.state;
        return (
            <div>
                {
                    TourList && TourList.length > 0 && !isTLoading &&
                    <div className="tour-slider-wrapper">
                        <NewPickemTourSlider 
                            viewAll={this.viewAllTournament}
                            List={TourList} 
                            MerchandiseList={MerchandiseList}
                            isFrom={1} 
                            joinTournament={this.joinTournament}
                        />
                    </div>
                }
                <InfiniteScroll
                    
                    dataLength={lcList.length}
                    pullDownToRefresh={false}
                    hasMore={hasMore && !isLoading}
                    next={this.fetchMoreData.bind(this)}
                >
                    {
                        lcList.length > 0 && <ul className="list-pred">
                            {
                                lcList.map((item, indx) => {
                                    return (
                                        <NewPickemPredictionCard
                                            {...this.props}
                                            key={item.pickem_id}
                                            isFrom='Live'
                                            item={item}
                                        />
                                    )
                                })
                            }
                        </ul>
                    }
                </InfiniteScroll>
                {
                    lcList.length === 0 && !this.state.isLoading &&
                    <NoDataView
                        BG_IMAGE={Images.no_data_bg_image}
                        CENTER_IMAGE={DARK_THEME_ENABLE ? Images.DT_BRAND_LOGO_FULL : Images.BRAND_LOGO_FULL}
                        MESSAGE_1={AppLabels.NO_LIVE_PICKEM1 + ' ' + AppLabels.NO_LIVE_PICKEM2}
                        MESSAGE_2={''}
                        BUTTON_TEXT={AppLabels.GO_TO_LOBBY}
                        onClick={this.goToLobby}
                    />
                }
                {
                    lcList.length === 0 && this.state.isLoading &&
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

export default NewPickemLive;