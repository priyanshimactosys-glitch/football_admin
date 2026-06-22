import React, { Component } from 'react';
import { Button } from 'react-bootstrap';
import Images from '../../components/images';
import { AL } from "../../helper/AppLabels";
import { Utilities, _filter, formatEntryFee } from '../../Utilities/Utilities';
import CountdownTimer from '../../views/CountDownTimer';
import { MomentDateComponent } from '../CustomComponent';
import PrizeContainer from './PrizeContainer';
import TourCardType from './TourCardType';
import WSManager from 'WSHelper/WSManager';
import { Trans } from 'react-i18next';
import LazyImage from 'LazyImage';
export default class PTCard extends Component {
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
    showSportname = (ID) => {
        let Sname = this.props.sportList.filter(obj => obj.value == ID)
        return Sname[0].label
    }
    probaableWin = (item) => {
        const prize = this.prizeDetail(item.prize_detail);
        const game_rank = Number(item.game_rank);
        const _ftl = _filter(prize, obj => (Number(obj.max) >= game_rank && Number(obj.min) <= game_rank)).length
        return _ftl > 0 ? 'probaable-win' : ''
    }
    render() {
        const { item } = this.props
        let tourPrize = this.prizeDetail(item.prize_detail)
        let perfectScore = this.prizeDetail(item.perfect_score)
        let sDate = new Date(Utilities.getUtcToLocal(item.start_date))
        let game_starts_in = Date.parse(sDate)
        item['game_starts_in'] = game_starts_in;
        let gameRank = item.game_rank == 1 ? '1st' : item.game_rank == 2 ? "2nd" : item.game_rank == 3 ? "3rd" : item.game_rank;
        return (
            <div className="PTCard-wrap">
                <div className={`dfs-tcard ${item.image ? '' : 'dfs-tcard-new'}`}>
                    <TourCardType item={item} shareProps={true} pin={item.is_pin} />
                    <div className='dfs-view-card'>
                        <div className={`dfs-tournament-card-new ${item.is_pin == '1' && ' border-pin-cont'}`} onClick={() => this.props.gotoDetails(item)}>
                            <div style={{ backgroundImage: item.image && `url(${Utilities.getPickemTour(item.image)})` }} className='first-part-tournament' >
                                {perfectScore &&
                                    <LazyImage src={Images.PERFECT_SCORE_IMG} className='img-view-perfect-new' />
                                }
                                {(item.image == '' || (item.image && item.is_display_name == "1")) && <h2 className='ellipse-view two-lines-view'>{item.name}</h2>}
                                {
                                    item.status == 3 ?
                                        <div className="tag-sec tag-sec-new comp">{AL.COMPLETED}</div>
                                        :
                                        <>
                                            {
                                                Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') > Utilities.getFormatedDateTime(Utilities.getUtcToLocal(item.start_date), 'YYYY-MM-DD HH:mm ')
                                                    ?
                                                    <div className={`tag-sec tag-sec-new live ${WSManager.loggedIn() && ' live-pt-rt'} `}> <span></span>{AL.LIVE}</div>
                                                    :
                                                    <div className='tag-sec tag-sec-new timmer-rgt live-pt-rt'>
                                                        {
                                                            Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') < Utilities.getFormatedDateTime(Utilities.getUtcToLocal(item.start_date), 'YYYY-MM-DD HH:mm ') &&
                                                            <>
                                                                {
                                                                    Utilities.showCountDown({ game_starts_in: item.game_starts_in })
                                                                        ?
                                                                        <div className={`countdown-timer-section ${item.is_pin == '1' && 'live-wt-pin-time'}`}>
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
                            <div className={`second-part-tournament second-part-tournament-view tournament-card-alignments ${item.is_week == "1" ? " second-part-tournament-weekly " : ""}`} >
                                <div className='view-second-tourament alignment-fix-przs'>
                                    <div>
                                        {<div className="section-new-date">
                                            {
                                                item.status == 3 ?
                                                    <div className="tag-sec comp ">{AL.COMPLETED}</div>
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
                                                                                    <div className={`countdown-timer-section ${item.is_pin == '1' && 'live-wt-pin-time'}`}>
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
                                        </div>}
                                        <>
                                            {tourPrize ?
                                                <div className='prize-sec'>
                                                    {item.status == 3 ? AL.WON : AL.WIN}
                                                    <PrizeContainer item={item} PTLobby={true} />
                                                </div>
                                                :
                                                <div className='prize-sec'>
                                                    {AL.PRACTICE}
                                                </div>}
                                        </>
                                       <span className="league-name-view"> {item.league}</span> 
                                        <div className={`time-text`}>
                                           {/* {item.is_week == "1" && <div className="weekly-tag"><Trans>weekly</Trans></div>} */}
                                            <MomentDateComponent data={{ date: item.start_date, format: "D MMM" }} /> -
                                            <MomentDateComponent data={{ date: item.end_date, format: " D MMM" }} />
                                        </div></div>
                                    {WSManager.loggedIn() && item.is_joined == 1 && Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') > Utilities.getFormatedDateTime(Utilities.getUtcToLocal(item.start_date), 'YYYY-MM-DD HH:mm ') ?
                                        <div className="tour-user-rank">
                                            <div {...{ className: `hg-sec ${item.is_winner == '1' ? 'rankfirst' : ''} ${this.probaableWin(item)}` }}>
                                                <p>{
                                                    item.is_winner == '1' ? <i><LazyImage src={Images.TROPHY_WON_DFS} /></i> : ''} {item.game_rank > 0 ? gameRank : "--"} </p>
                                                <span>{AL.YOUR_RANK}</span>
                                            </div>
                                        </div>
                                        :
                                        <div>
                                            {
                                                item.entry_fee &&
                                                <Button {...{ className: `btn btn-primary btn-rounded ${WSManager.loggedIn() && item.is_joined == '1' ? 'btn-joined' : ''} ${item.currency_type == 2 ? 'btnwtimg-coin' : ''}` }}
                                                    onClick={(e) => item.is_joined == 1 ? this.props.gotoDetails(item) : this.props.joinTournament(e, item)}
                                                >
                                                    {
                                                        WSManager.loggedIn() && item.is_joined == 1 ? <>{AL.JOINED_CAP}</> :
                                                            <>
                                                                {
                                                                    parseFloat(item.entry_fee) > 0 ?
                                                                        <>
                                                                            {item.currency_type == 2 ?
                                                                                <LazyImage className="img-coin" style={{ height: 15, width: 15, margin: "3px 2px " }} alt='' src={Images.IC_COIN} /> : Utilities.getMasterData().currency_code
                                                                            } {" "}
                                                                            {formatEntryFee(item.entry_fee)}
                                                                        </>
                                                                        :
                                                                        <>
                                                                        {AL.FREE}</>
                                                                }</>
                                                    }
                                                </Button>
                                            }
                                        </div>
                                    }
                                </div>
                                {
                                    (item.status == 2 || item.status == 3) && item.rank_value && item.rank_value != '-' &&
                                    <div className="tour-user-rank">
                                        <div className="hg-sec">
                                            <p>{item.rank_value == '1' ? <i><LazyImage src={Images.TROPHY_WON_DFS} /></i> : ''} {item.rank_value ? item.rank_value : "--"} </p>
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
