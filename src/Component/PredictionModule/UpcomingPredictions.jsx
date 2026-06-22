import React from 'react';
import { MomentDateComponent } from '../CustomComponent';
import { Utilities, _Map } from '../../Utilities/Utilities';
import { getMyPrediction } from '../../WSHelper/WSCallings';
import Skeleton,{SkeletonTheme} from 'react-loading-skeleton';
import PredictionCard from './PredictionCard';
import CountdownTimer from '../../views/CountDownTimer';
import * as Constants from "../../helper/Constants";
import * as WSC from "../../WSHelper/WSConstants";
import LazyImage from 'LazyImage';
export default class UpcomingPredictions extends React.Component {
    constructor(props) {
        super(props)
        this.state = {
            ucList: [],
            loadingIndex: -1,
            expandedItem: '',
            selectedPredType: 1,
        };
    };
    getMyContestList(item, idx) {
        const {expandedItem} =  this.state;
        if (item.season_id == expandedItem ) {
            this.setState({ expandedItem  : ''})
        } 
        else {
            if (item.contest && item.contest.length > 0) {
                let ucList = this.state.ucList;
                ucList[idx] = item;
                this.setState({ 
                    ucList,
                    expandedItem: item.season_id 
                })
            } else {
                var param = {
                    "season_id": item.season_id,
                    "status": Constants.CONTEST_UPCOMING
                }
                this.setState({ loadingIndex: idx })
                getMyPrediction(param).then((responseJson) => {
                    this.setState({ loadingIndex: -1 })
                    if (responseJson && responseJson.response_code == WSC.successCode) {
                        let ucList = this.state.ucList;
                        item['contest'] = responseJson.data.predictions || [];
                        ucList[idx] = item;
                        this.setState({ 
                            ucList,
                            expandedItem: item.season_id 
                        })
                    }
                })
            }
        }
    }
    UNSAFE_componentWillReceiveProps(nextProps) {
        if (this.state.ucList !== nextProps.ucList) {
            let fItem = nextProps.ucList && nextProps.ucList.length > 0 && nextProps.ucList[0];
            this.setState({ ucList: nextProps.ucList ,expandedItem: '' })
            if(fItem && this.state.expandedItem == '' ){
                this.getMyContestList(fItem,0)
            }
            if(fItem && this.state.expandedItem == fItem.season_id ){
                var param = {
                    "season_id": fItem.season_id,
                    "status": Constants.CONTEST_UPCOMING
                }
                this.setState({ loadingIndex: 0 })
                getMyPrediction(param).then((responseJson) => {
                    this.setState({ loadingIndex: -1 })
                    if (responseJson && responseJson.response_code == WSC.successCode) {
                        let ucList = this.state.ucList;
                        fItem['contest'] = responseJson.data.predictions || [];
                        ucList[0] = fItem;
                        this.setState({ 
                            ucList,
                            expandedItem: fItem.season_id 
                        })
                    }
                })
            }
        }
    }
    render() {
        let { removeFromList } = this.props;
        const { expandedItem } = this.state;
        return (
            <div>
                {
                    this.state.ucList.length > 0 &&
                    _Map(this.state.ucList, (item, idx) => {
                        return (
                            <div key={idx} className={"prediction-wrap-v contest-card upcoming-contest-card-new" + (expandedItem == item.season_id ? ' pb0 open-spcard' : '')}>
                                <div onClick={() => this.getMyContestList(item, idx)} className={"contest-card-header pointer-cursor" + (expandedItem == item.season_id ? ' pb15' : '')}>
                                    <ul>
                                        <li className="team-left-side">
                                            <div className="team-content-img">
                                                <LazyImage src={Utilities.teamFlagURL(item.home_flag)} alt="" />
                                            </div>
                                            <div className="contest-details-action">
                                                <div className="contest-details-first-div">{item.home}</div>
                                            </div>
                                        </li>
                                        <li className="progress-middle">
                                            <div className="team-content">
                                                <p>
                                                    {item.league_name}
                                                    {Constants.AppSelectedSport === '7' &&
                                                        <React.Fragment>- {Constants.MATCH_TYPE[item.format]}</React.Fragment>
                                                    }
                                                </p>
                                                {
                                                    Utilities.showCountDown(item) ?
                                                        <span>
                                                            {item.game_starts_in && <CountdownTimer timerCallback={() => removeFromList(Constants.CONTEST_UPCOMING, idx)} deadlineTimeStamp={item.game_starts_in} />}
                                                        </span>
                                                        :
                                                        <span className="time-line-date"> <MomentDateComponent data={{ date: item.season_scheduled_date, format: "D MMM - hh:mm A" }} /> </span>
                                                }
                                            </div>
                                        </li>
                                        <li className="team-right-side">
                                            <div className="contest-details-action">
                                                <div className="contest-details-first-div">{item.away}</div>
                                            </div>
                                            <div className="team-content-img">
                                                <LazyImage src={Utilities.teamFlagURL(item.away_flag)} alt="" />
                                            </div>
                                        </li>
                                    </ul>
                                </div>
                                {
                                    expandedItem == item.season_id &&
                                    <ul className="list-pred my-pre new-list-pred">
                                        {item.contest.map((childItem, indx) => {
                                            return <PredictionCard
                                                {...this.props}
                                                key={indx}
                                                data={{
                                                    itemIndex: indx,
                                                    item: childItem,
                                                    status: Constants.CONTEST_UPCOMING,
                                                    selectedPredType: this.state.selectedPredType
                                                }} />;
                                        })}
                                    </ul>
                                }
                                {
                                    (this.state.loadingIndex === idx) && 
                                    <SkeletonTheme color={Constants.DARK_THEME_ENABLE ? "#030409" : null} highlightColor={Constants.DARK_THEME_ENABLE ? "#0E2739" : null}>
                                        <div className="contest-list m border shadow-none border-0">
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
            </div>
        )
    }
}