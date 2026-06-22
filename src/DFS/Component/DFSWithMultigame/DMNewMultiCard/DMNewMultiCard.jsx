import React from 'react';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import  { AL, AppLabels } from "helper/AppLabels";
import { addOrdinalSuffix, Utilities } from 'Utilities/Utilities';
import CountdownTimer from 'views/CountDownTimer';
import { MomentDateComponent } from "Component/CustomComponent";
import Images from "components/images";
import LazyImage from "LazyImage";

export default class DMNewMultiCard extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            slideIndex: 0
        }
    }

    gotoDetails = (ContestListItem, event) => {
        this.props.gotoDetails(ContestListItem, event);
    }

    render() {
        const { ContestListItem, indexKey, timerCallback } = this.props;

        let sDate = new Date(Utilities.getUtcToLocal(ContestListItem.season_scheduled_date))
        let game_starts_in = Date.parse(sDate)
        ContestListItem['game_starts_in'] = game_starts_in;
        return (
                    <div key={indexKey} className={`join-dm-fixture-card dfsmulti-fixture-card`} onClick={(event) => this.props.gotoDetails(ContestListItem, event)}>
                        <div className="leage-wrap-flex">
                            <div className="team-fixture-view">
                                <div className='home-team-container'>
                                    <LazyImage className="home-team-image-slider multi-gmimg" src={ContestListItem.week_id > '0' ? Images.DFS_WEEKLY : Images.multigame_logo} /> 
                                    <div className="teamname-txt multi-gmtxt">{ContestListItem.collection_name}</div>  
                                </div> 
                                {/* <div className="tag-sec">
                                    <div className="tag">{AL.MULTIGAME}</div>
                                    <div className="tag"> {ContestListItem.season_game_count} {AL.FIXTURES}</div>
                                </div> */}
                            </div>
                            <div className="time-and-fixture">
                                <div className="time-live-comp-view">
                                {
                                    ContestListItem.is_live == 1 ?
                                    <div className="tag live tag-live-view">
                                        <span></span>{AL.LIVE}
                                    </div>
                                    :
                                    <>
                                    {
                                        ContestListItem.status == 1 ?
                                        <div className="tag comp">
                                            {AL.COMPLETED}
                                        </div>
                                        :
                                        Utilities.showCountDown(ContestListItem) ?
                                        <>
                                        <div className="countdown time-line">
                                            {ContestListItem.game_starts_in &&
                                                (Utilities.minuteDiffValue({ date: ContestListItem.game_starts_in }) <= 0) &&
                                                <CountdownTimer deadlineTimeStamp={ContestListItem.game_starts_in} />
                                            }                                                
                                        </div>
                                        {Utilities.showTime(ContestListItem) && <div className="tt-view">
                                            <MomentDateComponent data={{ date: ContestListItem.season_scheduled_date, format: "hh:mm A" }} />
                                        </div>}
                                        </> :
                                        <> 
                                            <div className="tt-view">
                                                <MomentDateComponent data={{ date: ContestListItem.season_scheduled_date, format: "D MMM " }} />
                                            </div>
                                            {/* <div className="tt-view">
                                                <MomentDateComponent data={{ date: ContestListItem.season_scheduled_date, format: "hh:mm A " }} />
                                            </div> */}
                                        </>
                                    }
                                    {/* {
                                        ContestListItem.is_live != 1 && 
                                        ContestListItem.status == 0 && ContestListItem.playing_announce == "1" && 
                                        <span className='lineup-tag-mob'>{AppLabels.LINEUP_OUT}</span>
                                        } */}
                                    </>
                                }
                            </div>
                            </div>
                        </div>                        
                        {/* <div className="time-sec">
                            {
                                ContestListItem.is_live == 1 ?
                                <div className="tag live">
                                    <span></span>{AL.LIVE}
                                </div>
                                :
                                <>
                                {
                                    ContestListItem.status == 1 ?
                                    <div className="tag comp">
                                        {AL.COMPLETED}
                                    </div>
                                    :
                                    Utilities.showCountDown(ContestListItem) ?
                                    <div className="countdown time-line">
                                        {ContestListItem.game_starts_in && 
                                            <CountdownTimer timerCallback={timerCallback} deadlineTimeStamp={ContestListItem.game_starts_in} currentDateTimeStamp={ContestListItem.today} />
                                        }
                                    </div> :
                                    <span> <MomentDateComponent data={{ date: ContestListItem.season_scheduled_date, format: "D MMM - hh:mm A " }} /></span>
                                }
                                </>
                            }
                        </div> */}
                        {/* <div className="multi-title">{ContestListItem.collection_name}</div>
                        <div className="tag-sec">
                            <div className="tag">{AL.MULTIGAME}</div>
                            <div className="tag"> {ContestListItem.season_game_count} {AL.FIXTURES}</div>
                        </div> */}
                        <div className="joined-btm-sec">
                            {
                                ContestListItem.tournament_id ?
                                <span className={`rank-txt ${ContestListItem.is_winner && ContestListItem.is_winner != '0' ? ' succ' : ''}`}> 
                                    {
                                        ContestListItem.is_winner && ContestListItem.is_winner != '0' && <i className="icon-trophy"></i>
                                    }
                                    <span>{addOrdinalSuffix(ContestListItem.rank_value)} {AppLabels.RANK}</span>
                                </span>
                                :
                                // <>
                                //     <span className={`rank-txt mobile-card ${ContestListItem.is_winner && ContestListItem.is_winner != '0' ? ' succ' : ''}`}>
                                //     {
                                //         ContestListItem.is_winner && ContestListItem.is_winner != '0' && <i className="icon-trophy"></i>
                                //     }
                                //         {addOrdinalSuffix(ContestListItem.game_rank) || 0} {AppLabels.RANK}</span>
                                // </>
                                <>
                                {ContestListItem.is_winner && ContestListItem.is_winner == '0' &&  <span className="edit-txt regular">{ContestListItem.team_count} {AL.TEAM} <span className="tt-contest"> <span className="bullet-ic" />  {ContestListItem.contest_count} {AppLabels.CONTEST}</span>  </span>}
                                </>
                            }                            
                        </div>
                        {/* {
                            ContestListItem.delay_minute > "0" &&
                            <span>
                                <span className="bullet-ic" />
                                <OverlayTrigger rootClose trigger={['click']} placement="left" overlay={
                                    <Tooltip id="tooltip" className={"tooltip-featured" + (ContestListItem.delay_message != '' ? ' display-tooltip' : ' hide-tooltip')}>
                                        <strong> {ContestListItem.delay_message} </strong>
                                    </Tooltip>
                                }>
                                <span  onClick={(e)=>e.stopPropagation()} className="cursor-pointer delayed-tag">{AL.DELAYED}</span>
                                </OverlayTrigger>
                            </span>
                        } */}
                    </div>
        )
    }
}