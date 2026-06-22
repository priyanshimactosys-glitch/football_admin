import React from 'react';
import { AL, AppLabels } from "helper/AppLabels";
import { Utilities } from 'Utilities/Utilities';
import CountdownTimer from 'views/CountDownTimer';
import { MomentDateComponent } from "Component/CustomComponent";
import Images from 'components/images';
import LazyImage from 'LazyImage';
import { OverlayTrigger } from 'react-bootstrap';
import { Tooltip } from 'recharts';
import moment from "moment";
export default class DMMultiCard extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            slideIndex: 0
        }
    }
    FixtureListFunction = (item) => {
        return (
            <div className="collection-list">
                <div className="display-table">
                    <div className="display-table-cell text-center v-mid w20">
                        <LazyImage src={Utilities.teamFlagURL(item.home_flag)} alt="" className="team-img" />
                    </div>
                    <div className="display-table-cell text-center v-mid w-lobby-40">
                        <div className="team-block">
                            <span className="team-name text-uppercase">{item.home}</span>
                            <span className="verses">{AL.VS}</span>
                            <span className="team-name text-uppercase">{item.away}</span>
                        </div>
                        <div className="match-timing">
                            {
                                item.is_upcoming == 1 ?
                                    Utilities.showCountDown(item) ?
                                        <div className="countdown time-line">
                                            {item.game_starts_in && <CountdownTimer
                                                deadlineTimeStamp={item.game_starts_in}
                                                timerCallback={this.props.timerCallback}
                                            />}
                                        </div> :
                                        <span> <MomentDateComponent data={{ date: item.season_scheduled_date, format: "D MMM - hh:mm A " }} /></span>
                                    :
                                    item.is_live == 1 ?
                                        <span className="text-danger text-bold">
                                            {AL.LIVE}
                                        </span>
                                        :
                                        (item.contest_status == 2 || item.contest_status == 3) ?
                                            <span className="text-success text-bold">
                                                <MomentDateComponent data={{ date: item.season_scheduled_date, format: "D MMM" }} />
                                                - {AL.COMPLETED}
                                            </span>
                                            :
                                            <span> <MomentDateComponent data={{ date: item.season_scheduled_date, format: "D MMM - hh:mm A " }} /></span>
                            }
                        </div>
                    </div>
                    <div className="display-table-cell text-center v-mid w20">
                        <LazyImage src={Utilities.teamFlagURL(item.away_flag)} alt="" className="team-img" />
                    </div>
                </div>
            </div>
        );
    }
    gotoDetails = (ContestListItem, event) => {
        this.props.gotoDetails(ContestListItem, event);
    }
    getWinningPrize(item) {
        let total_prize_pool = parseInt(item.total_prize_pool) || 0;
        let coin_prize_pool = parseInt(item.coin_prize_pool) || 0;
        if (Utilities.getMasterData().a_free_to_play == '0' && total_prize_pool > 0) {
            return <>
                <span className="ic-mega-cnt">M</span> <div className="prize-pool-money">{Utilities.getMasterData().currency_code}{Utilities.getPrizeInWordFormat(total_prize_pool)}</div> </>;
        } else if (Utilities.getMasterData().a_free_to_play == '0' && coin_prize_pool > 0) {
            return <div className="prize-pool-coin"><LazyImage style={{ width: '20px' }} className="img-fluid" src={Images.IC_COIN} alt="" /> <span>{Utilities.getPrizeInWordFormat(coin_prize_pool)}</span></div>;
        } else if (item.merchandise_prize_pool != '0') {
            return <><i className="icon-gift" /> <div className="prize-pool-money"> {AppLabels.MERCHANDISE}</div></>;
        }
        else {
            return <div className="prize-pool-money practice">{AppLabels.PRACTICE}</div>;
        }
    }
    getWinningPrizeValue(item) {
        return 10000000;
        let total_prize_pool = item.total_prize_pool || 0;
        let coin_prize_pool = item.coin_prize_pool || 0;
        if (total_prize_pool > 0) {
            return total_prize_pool;
        } else if (coin_prize_pool > 0) {
            return coin_prize_pool;
        } else {
            return 0;
        }
    }
    getWinningPrizeCheck(item) {
        let total_prize_pool = parseInt(item.total_prize_pool) || 0;
        let coin_prize_pool = parseInt(item.coin_prize_pool) || 0;
        if (total_prize_pool == 0 && coin_prize_pool == 0) {
            return false;
        }
        return true;
    }
    render() {
        const { ContestListItem, indexKey, timerCallback, isFrom, lobbyMatches, dfsTeamCard } = this.props;
        let { int_version } = Utilities.getMasterData()
         const showTime = moment.utc(ContestListItem.season_scheduled_date).diff(moment.utc(), 'minutes') > 60;
        return (
            <div key={indexKey} className={`dfs-team-card ${lobbyMatches ? 'lobby-matches' : ''} `} style={{ position: 'relative' }}>

                <div className={`fixture-card-wrapper ${ContestListItem.week_id != '0' ? 'weekly-matches' : ''} `}>
                    <div className='dcard-six'>
                    <div className="dfs-team-card" onClick={(event) => this.props.gotoDetails(ContestListItem, event)}>
                        <div className="fixture-card-body fixture-card-multi">
                            <div className="tcard-upcoming">
                                <div className="tcard-upper-block">
                                    <div className="tmflag-lf">
                                        <LazyImage className={`tmflag-img multi-img ${ContestListItem.week_id > '0' ? 'weekly-img' : ''}`} src={ContestListItem.week_id > '0' ? Images.DFS_WEEKLY : Images.multigame_logo} alt="" />
                                    </div>
                                    <div className="tm-name">
                                        {ContestListItem.collection_name}
                                    </div>
                                </div>
                                {/* <div className="tcard-mid-block">
                                    <div className="tname-txt">{ContestListItem.season_game_count} {int_version == "1" ? AL.GAMES : AL.FIXTURES}</div>
                                </div> */}
                                {/* <span className="sep-line"></span> */}
                                <div className={`tcard-bttm-block ${ContestListItem.playing_announce == '1' ? " bttm-withlinupout" : ""}`}>
                                    <div className="tcard-lf">
                                        <div className="match-timing">
                                            {
                                                (ContestListItem.is_live == 1) ?
                                                    <span className="live-text">
                                                        <span></span> {AL.LIVE}
                                                    </span>
                                                    :
                                                    ContestListItem.contest_status == 2 || ContestListItem.contest_status == 3 ?
                                                        <span className="completed-text ">
                                                            {Utilities.showTime(ContestListItem) && <MomentDateComponent data={{ date: ContestListItem.season_scheduled_date, format: "D MMM" }} />}
                                                            - {AL.COMPLETED}
                                                        </span>
                                                        :
                                                        Utilities.showCountDown(ContestListItem) ?
                                                           <>
                                                            <div className="countdown time-line">
                                                                {ContestListItem.game_starts_in &&
                                                                    <CountdownTimer timerCallback={timerCallback} deadlineTimeStamp={ContestListItem.game_starts_in} currentDateTimeStamp={ContestListItem.today} />
                                                                }
                                                            </div>
                                                            {showTime && <>
                                                                <span className="sp-line"></span>
                                                                <MomentDateComponent data={{ date: ContestListItem.season_scheduled_date, format: "hh:mm A" }} />
                                                            </>}
                                                           </>
                                                            
                                                            :
                                                            <span> {Utilities.showTime(ContestListItem) && <MomentDateComponent data={{ date: ContestListItem.season_scheduled_date, format: "D MMM, hh:mm A " }} />}</span>
                                            }  
                                        </div>

                                        <div className="match-delay-mark">
                                            {/* {Utilities.showTime(ContestListItem) && <>
                                                <span className="sp-line"></span>
                                                <MomentDateComponent data={{ date: ContestListItem.season_scheduled_date, format: "hh:mm A" }} />
                                            </>} */}
                                            {
                                                ContestListItem.delay_minute > "0" &&
                                                <>
                                                    <span className="sp-line"></span>
                                                    <OverlayTrigger rootClose trigger={['click']} placement="bottom" overlay={
                                                        <Tooltip id="tooltip" className={"tooltip-featured" + (ContestListItem.delay_message != '' ? ' delay-tooltip' : ' hide-tooltip')}>
                                                            <strong> {ContestListItem.delay_message} </strong>
                                                        </Tooltip>
                                                    }>
                                                        <span onClick={(e) => e.stopPropagation()} className="match-delay-info-text"> <span>{AppLabels.DELAYED} {ContestListItem.delay_text}</span></span>
                                                    </OverlayTrigger>
                                                </>
                                            }
                                        </div>
                                        <div className='mult-fiture-grp'>
                                        <span className="sp-line"></span>
                                        
                                        {ContestListItem.season_game_count} {int_version == "1" ? AL.GAMES : AL.FIXTURES}
                                        </div>
                                    </div>
                                    {/* {ContestListItem.playing_announce == '1' && ContestListItem.delay_minute == "0" &&
                                        <div className="linupout-txt-rt"><span className="sp-line"></span>
                                            {AppLabels.LINEUP_OUT}
                                        </div>
                                    } */}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="fixture-card-footer">
                            <div className="match-type">
                                {/* {parseFloat(this.getWinningPrizeValue(ContestListItem))>10000000?<i className="icon-fire-ic"/>:(parseFloat(this.getWinningPrizeValue(ContestListItem))>0?<i className='icon-gift' />: this.getWinningPrizeCheck(ContestListItem)?<i className="icon-gift"/>:null)} */}
                                {
                                    <>
                                        {parseFloat(this.getWinningPrizeValue(ContestListItem)) > 10000000 ?
                                            <i className="icon-fire-ic" /> : (parseFloat(this.getWinningPrizeValue(ContestListItem)) > 0 ? '' :
                                                this.getWinningPrizeCheck(ContestListItem)
                                                    ? ''
                                                    : null)}
                                    </>
                                }

                                <span className="win-prize">
                                    {/* {this.getWinningPrizeCheck(ContestListItem) &&<span className="regular">{parseFloat(ContestListItem.total_prize_pool)>10000000?AppLabels.MEGA:AppLabels.WIN}</span>} */}
                                    {this.getWinningPrize(ContestListItem)}
                                </span>
                            </div>
                            {
                                isFrom == 'MyContestSlider' ?
                                    <React.Fragment>
                                        {
                                            ContestListItem.status == 2 ?
                                                <React.Fragment>
                                                    <div className="user-contest-detail">
                                                        {
                                                            ContestListItem.entry_fee > 0 ?
                                                                <React.Fragment> {Utilities.getMasterData().currency_code + Utilities.kFormatter(ContestListItem.entry_fee)}</React.Fragment>
                                                                :
                                                                <React.Fragment>{AL.PRACTICE}</React.Fragment>
                                                        }
                                                        &nbsp;{AL.ENTRY} |
                                                        <span className={ContestListItem.won_amt > 0 ? "won" : ''}> {Utilities.getMasterData().currency_code + Utilities.kFormatter(ContestListItem.won_amt || 0)}</span>&nbsp;{AL.WON}
                                                    </div>
                                                </React.Fragment>
                                                :
                                                <div className="user-contest-detail ">{ContestListItem.team_count} {AL.TEAMSS} | {ContestListItem.contest_count} {AL.CONTESTS_POPUP}</div>
                                        }
                                    </React.Fragment>
                                    :
                                    ''
                            }
                        </div>
                    </div>
                </div>



                {/* <div className="dfs-multi-card" onClick={(event) => this.props.gotoDetails(ContestListItem, event)}>
                            <div className="dfsmulti-body">
                                <div className="img-sec">
                                    <LazyImage src={Images.multigame_logo} alt="" />
                                </div>
                                <div className="desc-sec">
                                    <div className="multi-fix-name">{ContestListItem.collection_name}</div>
                                    {
                                        isFrom == 'MyContestSlider' &&
                                        <div className="multi-tag-txt"><span>{AL.MULTIGAME}</span></div>
                                    }
                                    <div className="match-timing">  
                                        {
                                            (ContestListItem.is_live == 1) ?
                                            <span className="live-text">
                                                <span></span> {AL.LIVE}
                                            </span>
                                            :
                                            ContestListItem.contest_status == 2 || ContestListItem.contest_status == 3 ?
                                                <span className="completed-text ">
                                                    <MomentDateComponent data={{ date: ContestListItem.season_scheduled_date, format: "D MMM" }} />
                                                    - {AL.COMPLETED}
                                                </span>
                                            :
                                            Utilities.showCountDown(ContestListItem) ?
                                                <div className="countdown time-line">
                                                    {ContestListItem.game_starts_in && 
                                                        <CountdownTimer timerCallback={timerCallback} deadlineTimeStamp={ContestListItem.game_starts_in} currentDateTimeStamp={ContestListItem.today} />
                                                    }
                                                </div> :
                                                <span> <MomentDateComponent data={{ date: ContestListItem.season_scheduled_date, format: "D MMM - hh:mm A " }} /></span>
                                        }
                                            <span className="sep">|</span>
                                            {ContestListItem.season_game_count} {int_version == "1" ? AL.GAMES : AL.FIXTURES}
                                    </div>
                                </div>
                            </div>
                            <div className="dfsmulti-footer">
                                <div className="match-type">
                                {parseFloat(this.getWinningPrizeValue(ContestListItem))>10000000?<i className="icon-fire-ic"/>:(parseFloat(this.getWinningPrizeValue(ContestListItem))>0?<i className="icon-gift"/>: this.getWinningPrizeCheck(ContestListItem)?<i className="icon-gift"/>:null)}
                                                         <span className="win-prize"> {this.getWinningPrizeCheck(ContestListItem) &&<span className="regular">{parseFloat(ContestListItem.total_prize_pool)>10000000?AppLabels.MEGA:AppLabels.WIN}</span>}
                                                          {this.getWinningPrize(ContestListItem)}
                                                          </span>         
                                </div>
                                {
                                    isFrom == 'MyContestSlider' ?
                                    <React.Fragment>
                                        {
                                            ContestListItem.status == 2 ?
                                                <React.Fragment>
                                                    <div className="user-contest-detail">
                                                        {
                                                            ContestListItem.entry_fee > 0 ?
                                                                <React.Fragment> {Utilities.getMasterData().currency_code + Utilities.kFormatter(ContestListItem.entry_fee)}</React.Fragment>
                                                                :
                                                                <React.Fragment>{AL.PRACTICE}</React.Fragment>
                                                        }
                                                        &nbsp;{AL.ENTRY} |
                                                        <span className={ContestListItem.won_amt > 0 ? "won" : ''}> {Utilities.getMasterData().currency_code + Utilities.kFormatter(ContestListItem.won_amt || 0)}</span>&nbsp;{AL.WON}
                                                    </div>
                                                </React.Fragment>
                                                :
                                                <div className="user-contest-detail ">{ContestListItem.team_count} {AL.TEAMSS} | {ContestListItem.contest_count} {AL.CONTESTS_POPUP}</div>
                                        }
                                    </React.Fragment>
                                    :
                                    <>
                                    <div className={`winning-section ${ContestListItem.playing_announce=='1'?" linupout ":""}`}>
                                    </div>
                                    </>
                                }
                            </div>
                        </div> */}
            </div>
        )
    }
}