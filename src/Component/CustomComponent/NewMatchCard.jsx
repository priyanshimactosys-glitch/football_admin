import React, {Suspense, lazy} from "react";
import { Utilities, _Map,addOrdinalSuffix, formatEntryFee } from "../../Utilities/Utilities";
import  { AL, AppLabels } from "../../helper/AppLabels";
import * as Constants from "../../helper/Constants";
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import CountdownTimer from '../../views/CountDownTimer';
import { MomentDateComponent, MomentDateComponentNew } from "./CustomComponents";
import ls from 'local-storage';
import Images from "components/images";
import LazyImage from "LazyImage";
import { SportsIDs } from "JsonFiles";
const ReactSlickSlider = lazy(()=>import('./ReactSlickSlider'));


export default class NewMatchCard extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            sports_id: ls.get("selectedSports") || Constants.AppSelectedSport,
            timerCallback : this.props.timerCallback,
            featureStrip: [{name:AppLabels.LEADERBOARD + ' ' + AppLabels.AVAILABLE, icon: 'icon-leaderboard'}, {name:AppLabels.LB_PRIZE_AVA,icon: 'icon-trophy'}],
            currentFIDX: 0,
        }
    }

    UNSAFE_componentWillReceiveProps(nextProps) {
        if(nextProps != this.props){
            this.setState({
                timerCallback : nextProps.timerCallback
            })
        }

    }
    fixtureCardClick = (event) => {
        const { item, gotoDetails } = this.props;
        ls.set('selectedSports', item.sports_id);
        Constants.setValue.setAppSelectedSport(item.sports_id);
        let sDate = new Date(Utilities.getUtcToLocal(item.season_scheduled_date))
        let game_starts_in = Date.parse(sDate)
        item['game_starts_in'] = game_starts_in;

        gotoDetails(item, event)
        if(item.status == 0) {
            Utilities.gtmEventFire('upcoming_matches_screen', {"match_name": item.collection_name})
        }
    }
    gameCenter = (event) => {
        const { item, gotoGameCenter } = this.props;
        gotoGameCenter(item, event)
    }


    

    renderFeatureStrip = (onLBClick) => {
        let fList = this.state.featureStrip
        var settings = {
            touchThreshold: 10,
            infinite: true,
            slidesToScroll: 1,
            slidesToShow: 1,
            variableWidth: false,
            initialSlide: this.state.currentFIDX,
            dots: false,
            autoplay: fList.length > 1,
            autoplaySpeed: 6000,
            centerMode: fList.length > 1,
            centerPadding: "25px",
            draggable: false,
            beforeChange:(cidx,nextIDX)=> this.setState({ currentFIDX : nextIDX, preFIDX: nextIDX - 1, nextINDX: nextIDX + 1}),
            speed: 600,
            className:'ldb-strip-slider',
            swipe: false,
            arrows: false,
            sports_id: ls.get("selectedSports") || Constants.AppSelectedSport,
        };
        return (
            <ReactSlickSlider settings={settings}>
                {
                    _Map(fList, (item,indx) => {
                        return (
                            <div key={indx} onClick={onLBClick} className={"ldb-strip d-flex " + (fList.length > 1 ? 'justify-content-start' : '')}>
                                <div className={'anim-v' + (this.state.currentFIDX === indx ? ' slide-in-v' : ' next-s' )}><i className={item.icon} /><span>{item.name}</span></div>
                            </div>
                        )
                    })
                }
            </ReactSlickSlider>
        )
    }

    showTourTimimg = (item) => {
        const date = item.second_innings_enable ? item['2nd_inning_date'] : item.season_scheduled_date
        let sDate = new Date(Utilities.getUtcToLocal(date))
        let game_starts_in = Date.parse(sDate)
        item['game_starts_in'] = game_starts_in;
        return <>
            {
                item.status == 1 ?
                    <div className="tag comp tag-comp-view">
                        <div className="cmt-date">
                            {AL.COMPLETED}
                        </div>
                        <div className="tt-view">
                            <MomentDateComponentNew data={{ date: date, format: "D MMM " , hideTime: true}} />
                        </div>
                    </div>
                    :
                    <>
                        {
                            item.is_live == 1
                                ?
                                <div className="tag live tag-live-view">
                                    {AL.LIVE}
                                    {/* <div className={`arrow-container `}>
                                        <i className="icon-arrow-right iocn-first"></i>
                                        <i className="icon-arrow-right iocn-second"></i>
                                        <i className="icon-arrow-right iocn-third"></i>
                                    </div> */}
                                </div>
                                :
                                <span>
                                    {
                                        Utilities.showCountDown(item) ?
                                        <>
                                        <div className="countdown time-line">
                                            {item.game_starts_in &&
                                                (Utilities.minuteDiffValue({ date: item.game_starts_in }) <= 0) &&
                                                <CountdownTimer deadlineTimeStamp={item.game_starts_in} />
                                            }                                                
                                        </div>
                                        { Utilities.getHourDiff(item.game_starts_in) > 1 && <div className="tt-view">
                                            <MomentDateComponent data={{ date: item.season_scheduled_date, format: "hh:mm A" }} />
                                        </div>}
                                        </>
                                            :
                                            <>
                                            <div className="tt-view">
                                                <MomentDateComponentNew data={{ date: date, format: "D MMM " }} />
                                            </div>
                                            {/* <div className="tt-view">
                                                <MomentDateComponentNew data={{ date: date, format: " hh:mm A " }} />
                                            </div> */}
                                            </>
                                    }
                                </span>
                        }
                    </>
            }
        </>
    }

    renderPrefix=(i)=>{
        var j = i % 10,
            k = i % 100;
        if (j == 1 && k != 11) {
            return i + "st";
        }
        if (j == 2 && k != 12) {
            return i + "nd";
        }
        if (j == 3 && k != 13) {
            return i + "rd";
        }
        return i + "th";
    }
  
    render() {
        const { item, fixtureSingle} = this.props;
        let secInn = item['2nd_inning_count']
        let {int_version} = Utilities.getMasterData()
        const timeRemaining =  Utilities.getFormatedDateTime(Utilities.getUtcToLocal(item.season_scheduled_date), 'YYYY-MM-DD HH:mm ') > Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ')

        return (
                    <div className={`join-dm-fixture-card ${item.tournament_id ? ' with-tour' : ''}`} 
                        onClick={(event) => this.fixtureCardClick(event)}>
                                               
                        <div className="leage-wrap-flex">                            {
                                item.tournament_id ?
                                <div className="team-fixture-view">                                    
                                    <div className="tour-title">{item.name}</div>
                                    <div className="tag-sec">
                                        <div className="tag">{AppLabels.TOURNAMENT}</div>
                                        <div className="tag"> {item.match_count || 0} {int_version == "1" ? AppLabels.GAMES : AppLabels.FIXTURE_TEXT}</div>
                                    </div>
                                </div>
                                :
                                <>
                                {(item.sports_id == SportsIDs.tennis || item.sports_id == SportsIDs.golf || item.sports_id == SportsIDs.MOTORSPORTS) ?
                                    <div className="teamname-txt">{item.collection_name}</div>
                                    :                                    
                                    <div className="team-fixture-view">
                                        <div className={`home-team-container ${(item.is_winner && item.is_winner != '0') ? 'winner' : ''}`}>
                                            <LazyImage src={Constants.SELECTED_GAMET == Constants.GameType.Pickem ? Utilities.getPickemTeamFlag(item.home_flag) : item.home_flag == "flag_default.jpg" ? Images.DEFAULT_FLAG_IMG : Utilities.teamFlagURL(item.home_flag)} alt="" className="home-team-image-slider" />
                                            <div className="teamname-txt">{item.home}</div>
                                            {fixtureSingle.length == 1 && <div className="teamname-full">{item.home_name}</div>}
                                        </div>
                                        <div className="away-team-container">
                                            <LazyImage src={Constants.SELECTED_GAMET == Constants.GameType.Pickem ? Utilities.getPickemTeamFlag(item.away_flag) : item.away_flag == "flag_default.jpg" ? Images.DEFAULT_FLAG_IMG : Utilities.teamFlagURL(item.away_flag)} alt="" className="away-team-image-slider" />
                                            <div className="teamname-txt">{item.away}</div> 
                                            {fixtureSingle.length == 1 && <div className="teamname-full">{item.away_name}</div>} 
                                        </div>
                                    </div>

                                }
                                </>
                                // <>
                                //     <div className="fx-tm-nm">{item.collection_name}</div>
                                // </>
                            }
                            <div className="time-and-fixture">
                            <div className="time-live-comp-view">                            
                                {this.showTourTimimg(item)}
                                    {
                                    item.is_live != 1 && 
                                    item.status == 0 && item.playing_announce == "1" && 
                                    <span className='lineup-tag-mob'>{AppLabels.LINEUP_OUT}</span>
                                    } 
                                </div>
                            </div>
                        </div>
                                                
                        <div className="joined-btm-sec">
                            {
                                item.tournament_id ?
                                <span className={`rank-txt ${item.is_winner && item.is_winner != '0' ? ' succ' : ''}`}> 
                                    {
                                        item.is_winner && item.is_winner != '0' && <i className="icon-trophy"></i>
                                    }
                                    <span>{addOrdinalSuffix(item.rank_value)} {AppLabels.RANK}</span>
                                </span>
                                :
                                <>
                                    {item.is_winner && item.is_winner == '0' &&  <span className="edit-txt regular">{item.team_count} {AL.TEAM} <span className="tt-contest"> <span className="bullet-ic" />  {item.contest_count} {AppLabels.CONTEST}</span>  </span>}
                                    <>
                                        {
                                            secInn && parseInt(secInn) > 0 &&
                                            <>
                                                <OverlayTrigger rootClose trigger={['click']} placement="left" overlay={
                                                        <Tooltip id="tooltip" className={"tooltip-featured"}>
                                                            <strong> {AppLabels.SEC_INNING_CONTEST_JOINED} </strong>
                                                        </Tooltip>
                                                    }>
                                                    <span className="sec-in" onClick={(e)=>e.stopPropagation()}>s</span>
                                                </OverlayTrigger>
                                            </>
                                        }
                                    </>
                                </>
                            }                           
                        
                        <div className="dfs-rank-strip">
                                {
                                    (item.status == 1 || (Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') > Utilities.getFormatedDateTime(Utilities.getUtcToLocal(item.start_date), 'YYYY-MM-DD HH:mm ')))
                                        ?
                                        <span className={`dfs-rank-txt ${item.is_winner && item.is_winner != '0' ? ' succ' : ''}`}>
                                            {item.is_winner && item.is_winner != '0' &&
                                                <div className='winner-view'>
                                                    { (Number(item.amount) > 0) && 
                                                    <span className={`won-sign-ic ${Utilities.getMasterData().currency_code.length>2?'big-currency':''}`}>{Utilities.getMasterData().currency_code}</span>
                                                    }                                                    
                                                        <span className="won-text-dfs-view d-flex">{AL.WON}
                                                        <span className="ml-1 d-flex">
                                                            {item.amount > 0 ? <>{Utilities.getMasterData().currency_code}  {formatEntryFee(parseFloat(item.amount).toFixed(2))}</> : item.bonus > 0 ? <><i style={{ display: 'inlineBlock' }} className="bonus-txt">B</i>{formatEntryFee(parseFloat(item.bonus).toFixed(2))} </> : item.coin > 0 ? <> <LazyImage alt='' style={{ marginRight: '2px', marginBottom: '1px' }} src={Images.IC_COIN} width="14px" height="14px" />{formatEntryFee(item.coin)} </> : item.merchandise ? item.merchandise : '--'}
                                                        </span>
                                                    </span>
                                                </div>
                                            }
                                        </span>
                                        :
                                        item.game_rank !== '0' && 
                                        <span className='rank-txt'>
                                            <span>{item.game_rank || 0} {AL.RANK}</span>
                                        </span>
                                }
                        </div>
                        </div>
                    </div>
        )
    }
}