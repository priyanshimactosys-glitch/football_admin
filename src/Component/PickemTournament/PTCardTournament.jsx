import React, { Component } from 'react';
import Images from '../../components/images';
import { AL } from "../../helper/AppLabels";
import { Utilities, _Map, _filter, addOrdinalSuffix, isResponsiveModule, _isEmpty } from '../../Utilities/Utilities';
import { MomentDateComponent } from '../CustomComponent';
import PrizeContainer from './PrizeContainer';
import CountdownTimer from '../../views/CountDownTimer';
import { Trans } from 'react-i18next';
import TourCardType from './TourCardType';
import WSManager from 'WSHelper/WSManager';
import LazyImage from 'LazyImage';
export default class PTCardTournament extends Component {
    prizeDetail = (data) => {
        try {
            return JSON.parse(data)
        }
        catch {
            return data
        }
    }
    renderPrize = (prizeData) => {
        return (
            <>{' '}
                {prizeData.prize_type == 0 && <i style={{ display: 'inlineBlock' }} className="icon-bonus"></i>}
                {prizeData.prize_type == 1 && Utilities.getMasterData().currency_code}
                {prizeData.prize_type == 2 && <LazyImage src={Images.IC_COIN} width="14px" height="14px" />}
                {prizeData.amount}
            </>
        )
    }
    probaableWin = (item) => {
        const prize = this.prizeDetail(item.prize_detail);
        const game_rank = Number(item.game_rank);
        const _ftl = _filter(prize, obj => (Number(obj.max) >= game_rank && Number(obj.min) <= game_rank)).length
        return _ftl > 0 ? 'probaable-win' : ''
    }
    render() {
        const { item, is_completed = false, KEY } = this.props
        let tourPrize = this.prizeDetail(item.prize_detail)
        let perfectScore = this.prizeDetail(item.perfect_score)
        let sDate = new Date(Utilities.getUtcToLocal(item.start_date))
        let game_starts_in = Date.parse(sDate)
        item['game_starts_in'] = game_starts_in;
        return (
            <div {...{ className: `PTCard-wrap ${is_completed ? 'ptcard-completed' : ''} ${isResponsiveModule(1)}` }}>
                {
                    is_completed &&
                    <>
                        {
                            KEY == 0 &&
                            <div className="ptcard-completed-item head">
                                <div className="tname cell">
                                    <Trans>Tournament Name</Trans>
                                </div>
                                <div className="cell">
                                    <Trans>Duration</Trans>
                                </div>
                                <div className="cell">
                                    <Trans>League Name</Trans>
                                </div>
                                <div className="cell rank">
                                    <Trans>Your Rank</Trans>
                                </div>
                                <div {...{ className: `cell win` }}>
                                    <Trans>Winnings</Trans>
                                </div>
                                <div className="cell arrow"></div>
                            </div>
                        }
                        <div className="ptcard-completed-item" onClick={() => this.props.gotoDetails(item)}>
                            <TourCardType item={item} shareProps={true} />

                            <div className="tname cell">
                                <div className="text-overflow d-flex">
                                    {item.name} {item.creator && !_isEmpty(item.creator) && <div className='private-contest-p private-contest-completed'>P</div>}{item.is_week == "1"&& <div className='private-contest-p private-contest-completed'>W</div>}
                                </div>
                            </div>
                            <div className="cell">
                                <MomentDateComponent data={{ date: item.start_date, format: "D MMM" }} /> -
                                <MomentDateComponent data={{ date: item.end_date, format: " D MMM" }} />
                            </div>
                            <div className="cell">
                                <div className="text-overflow">{item.league}</div>
                            </div>
                            <div className="cell rank">{item.game_rank > 0 ? addOrdinalSuffix(item.game_rank) : "--"}</div>
                            <div {...{ className: `cell win ${item.is_winner == '1' ? 'won-prize' : ''}` }}><PrizeContainer item={item} /></div>
                            <div className="cell arrow">
                                <i className="icon-next-arrow" />
                            </div>
                        </div>
                    </>
                }
                <div className={`dfs-tcard mb20 ${item.image ? '' : 'dfs-tcard-new'}`}
                    onClick={() => this.props.gotoDetails(item)}
                >
                    <TourCardType item={item} shareProps={true} />
                    <div className='dfs-view-card'>
                        <div className={`dfs-tournament-card-new ${item.is_pin == '1' && ' border-pin-cont'}`}>
                            <div style={{ backgroundImage: item.image && `url(${Utilities.getPickemTour(item.image)})` }} className='first-part-tournament'>
                                {perfectScore &&
                                    <LazyImage src={Images.PERFECT_SCORE_IMG} className='img-view-perfect-new' />
                                }
                               {(item.image == '' || (item.image && item.is_display_name == "1")) && <h2 className='ellipse-view two-lines-view'>{item.name}</h2>}
                                {
                                    item.status == 3 ?
                                        <div className="tag-sec comp">{AL.COMPLETED}</div>
                                        :
                                        <>
                                            {
                                                Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') > Utilities.getFormatedDateTime(Utilities.getUtcToLocal(item.start_date), 'YYYY-MM-DD HH:mm ')
                                                    ?
                                                    <div className={`tag-sec live ${WSManager.loggedIn() && ' live-pt-rt'}`}> <span></span>{AL.LIVE}</div>
                                                    :
                                                    <div className='tag-sec timmer-rgt live-pt-rt'>
                                                        {
                                                            Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') < Utilities.getFormatedDateTime(Utilities.getUtcToLocal(item.start_date), 'YYYY-MM-DD HH:mm ') &&
                                                            <>
                                                                {
                                                                    Utilities.showCountDown({ game_starts_in: item.game_starts_in })
                                                                        ?
                                                                        <div className={"countdown-timer-section"}>
                                                                            {
                                                                                item.game_starts_in &&
                                                                                <CountdownTimer
                                                                                    timerCallback={this.props.timerCompletionCall}
                                                                                    deadlineTimeStamp={item.game_starts_in} />
                                                                            }
                                                                        </div>
                                                                        :
                                                                        ''
                                                                }
                                                            </>
                                                        }
                                                    </div>
                                            }
                                        </>
                                }
                            </div>
                            {item.is_week == "1" && <div className="weekly-tag"><Trans>weekly</Trans></div>}
                            <div className={`second-part-tournament second-part-tournament-width ${item.is_week == "1" ? " second-part-tournament-weekly " : ""}`}>
                                <div className='second-part-left'>
                                    {<>
                                        {tourPrize ?
                                            <div className={item.is_winner == '1' ? 'prize-sec won-prize' : 'prize-sec'}>
                                                {item.status == 3 ? AL.WON : AL.WIN}
                                                <PrizeContainer item={item} PTLobby={true} />
                                            </div>
                                            :
                                            <div className='prize-sec'>
                                                {AL.PRACTICE}
                                            </div>}
                                    </>
                                    }
                                    <span className="league-name-view"> {item.league}</span>
                                    
                                    <div className={`time-text`}>
                                    {/* {item.is_week == "1" && <div className="weekly-tag"><Trans>weekly</Trans></div>} */}
                                        <MomentDateComponent data={{ date: item.start_date, format: "D MMM" }} /> -
                                        <MomentDateComponent data={{ date: item.end_date, format: " D MMM" }} />
                                    </div>
                                </div> 
                                {/* <div className="league-name-view"> {item.league}</div> {item.is_week == "1" && <div className="weekly-tag"><Trans>weekly</Trans></div>} */}
                                {
                                    <div className="tour-user-rank">
                                        <div {...{ className: `hg-sec ${item.is_winner == '1' ? 'rankfirst' : ''} ${this.probaableWin(item)}` }}>
                                            <p>{
                                                item.is_winner == '1' ? <i><LazyImage src={Images.TROPHY_WON_DFS} /></i> : ''} {item.game_rank > 0 ? item.game_rank : "--"} </p>
                                            <span>{AL.YOUR_RANK}</span>
                                        </div>
                                    </div>
                                }
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }
}
