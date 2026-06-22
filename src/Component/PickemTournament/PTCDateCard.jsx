import React from 'react';
import { Utilities, _Map, _isEmpty, _isNull, _isUndefined } from '../../Utilities/Utilities';
import CountdownTimer from '../../views/CountDownTimer';
import { MomentDateComponent } from "../CustomComponent";
import { AL } from "../../helper/AppLabels";
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
const PTCDateCard = (props) => {
    const {item, isFor, timerCallback, win_result, detail, win_margin, winGoalDiff, winOnly, winGoal, isCorrectMargin} = props
  return (
    <>
    <div className={`ptcdate-box ${detail.is_predict_margin == 1 ? 'is-premrg-date' : '' }`}>
        {
            isFor != 'live' && isFor != 'comp' &&
            <>      
            <div className={`countdown-timer-view`}>
                {
                    Utilities.showCountDown({ game_starts_in: item.game_starts_in })
                        ?
                        <div className={"countdown-timer-section" + (isFor == 'upc' ? ' text-center' : '')}>
                            {
                                item.game_starts_in && <CountdownTimer
                                    timerCallback={timerCallback}
                                    deadlineTimeStamp={item.game_starts_in} />
                            }
                        </div>
                        :
                        <div className={"timer-section" + (isFor == 'upc' ? ' text-center' : '')}>
                            <MomentDateComponent data={{ date: item.scheduled_date, format: "D MMM - hh:mm A " }} />
                        </div>
                }
            </div>
            </>
        }
        {
            isFor == 'live' &&
            <div className='countdown-timer-view'>
                <div className="timer-section text-center ttl-par justify-content-between">
                    <a className={item.total_season_count && item.total_season_count > 0 && detail.is_score_predict == 0 ? "anker-tg-view" : ""}
                        href
                        onClick={item.total_season_count && item.total_season_count > 0 && detail.is_score_predict == 0 ? () => this.showParticipantsModal(item) : ''}
                    >
                        {item.total_season_count ? item.total_season_count : 0} {AL.PARTICIPANTS}
                    </a>
                </div>
            </div>
        }
            <div className='countdown-timer-view'>
                {
                    isFor == 'comp' &&
                    <>
                        {
                            item.status == 4 ?
                                <div className="countdown-timer-section text-uppercase">
                                    {AL.MATCH_CANCELLED}
                                </div>
                                :
                                <>
                {
                    <div className=" comp-timer-section">
                        <div className='com-timer-view text-uppercase'><MomentDateComponent data={{ date: item.scheduled_date, format: "MMM D - hh:mm A " }} /></div>
                        {
                            detail.is_score_predict && detail.is_score_predict == 1 ?
                                <OverlayTrigger rootClose trigger={['click']} placement="left" overlay={
                                    <Tooltip id="tooltip" className="tooltip-featured">
                                        {detail.is_score_predict && detail.is_score_predict == 1 && parseInt(item.score) != 0 ? "+" : ""}
                                        {
                                            (item.is_booster == 1 ? Number(item.score) / 2 : Number(item.score)) == parseInt(winGoal) ?
                                                (item.is_booster == 1 ? Number(item.score) / 2 : Number(item.score)) + ' ' + AL.COMPLTED_TOOLTIP_TEXT1 :
                                                (item.is_booster == 1 ? Number(item.score) / 2 : Number(item.score)) == parseInt(winGoalDiff) ?
                                                    (item.is_booster == 1 ? Number(item.score) / 2 : Number(item.score)) + ' ' + AL.COMPLTED_TOOLTIP_TEXT2 :
                                                    (item.is_booster == 1 ? Number(item.score) / 2 : Number(item.score)) == parseInt(winOnly) ?
                                                        (item.is_booster == 1 ? Number(item.score) / 2 : Number(item.score)) + ' ' + AL.COMPLTED_TOOLTIP_TEXT3 :
                                                        Number(item.score) == 0 ?
                                                            AL.COMPLTED_TOOLTIP_TEXT4 : ""
                                        }
                                    </Tooltip>
                                }>
                                    <div className={`pts-score pts-score-view txt-underline ${item.is_correct == 1 ? ' succ ' : item.is_correct == 0 ? ' zero-color-change ' : ' dan '} ${!item.team_id ? 'zero-point' : ''}`}>
                                        {
                                            (item.is_booster == 1 && item.is_correct == 1 && item.score > 0) ?
                                                <>
                                                    <span className="pt-ori-score">{item.score > 0 && "+"}{Number(item.score) / 2}</span>{" "}
                                                    {item.score > 0 && "+"}{Number(item.score) || 0}
                                                </>
                                                :
                                                <>{item.score > 0 && "+"}{Number(item.score) || 0}</>
                                        }
                                        {" "}
                                        {AL.PTS}
                                    </div>
                                </OverlayTrigger>
                                :
                                <>
                                    {
                                        detail.is_predict_margin == '1' ?
                                            <div className={`pts-score pts-score-view ${item.score == 0 ? " loss" : ''} + ${isCorrectMargin(item, win_result, win_margin)}`}>
                                                <div className="icon-info pts-info-icn">
                                                    <div className="pts-info-body">
                                                    </div>
                                                </div>
                                                {
                                                    (item.is_booster == 1 && item.is_correct == 1 && item.score > 0) ?
                                                        <>
                                                            <span className="pt-ori-score">{item.score > 0 && "+"}{Number(item.score) / 2}</span>{" "}
                                                            {item.score > 0 && "+"}{Number(item.score) || 0}
                                                        </>
                                                        :
                                                        <>{item.score > 0 && "+"}{Number(item.score) || 0}</>
                                                }
                                                {" "}{AL.PTS}
                                            </div>
                                            :
                                            <div className={`pts-score pts-score-view Anml ${item.is_correct == 1 ? 'succ' : 'dan'} ${!item.team_id ? 'zero-point' : ''}`}>
                                                {
                                                    (item.is_booster == 1 && item.is_correct == 1 && item.score > 0) ?
                                                        <>
                                                            <span className="pt-ori-score">{item.score > 0 && "+"}{Number(item.score) / 2}</span>{" "}
                                                            {item.score > 0 && "+"}{Number(item.score) || 0}
                                                        </>
                                                        :
                                                        <>{item.score > 0 && "+"}{Number(item.score) || 0}</>
                                                }
                                                {" "}{AL.PTS}
                                            </div>
                                    }
                                </>
                        }
                    </div>
                }
            </>
        }
        </>
        }
        </div>
    </div>
    </>
  );
};

export default PTCDateCard;
