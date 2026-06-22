import React, { lazy, useEffect, useState } from "react";
import MatchInfo from "./MatchInfo";
import { SportsSchedule, Utilities, _Map, _isEmpty, _isUndefined } from "../../Utilities/Utilities";
import { AL, AppLabels } from "../../helper/AppLabels";
import { CommonLabels } from "../../helper/AppLabels";
import { MATCH_TYPE, SELECTED_GAMET } from "../../helper/Constants";
import * as Constants from "../../helper/Constants";
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import Images from "../../components/images";
import { SportsIDs } from "../../JsonFiles";
import LazyImage from "LazyImage";
import ls from 'local-storage';
import WSManager from "WSHelper/WSManager";
import { Trans } from "react-i18next";
const ReactSlickSlider = lazy(() => import('./ReactSlickSlider'));
export default class MatchCard extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            sports_id: ls.get("selectedSports") || Constants.AppSelectedSport,
            timerCallback: this.props.timerCallback,
            featureStrip: [{ name: AppLabels.LEADERBOARD + ' ' + AppLabels.AVAILABLE, icon: 'icon-leaderboard' }, { name: AppLabels.LB_PRIZE_AVA, icon: 'icon-trophy' }],
            currentFIDX: 0
        }
    }
    UNSAFE_componentWillReceiveProps(nextProps) {
        if (nextProps != this.props) {
            this.setState({
                timerCallback: nextProps.timerCallback
            })
        }
    }
    fixtureCardClick = (event, total_team_count) => {
        const { item, gotoDetails } = this.props;
        gotoDetails(item, event, total_team_count)
        if (item.status == 0) {
            Utilities.gtmEventFire('upcoming_matches_screen', { "match_name": item.collection_name })
        }
    }
    gameCenter = (event) => {
        const { item, gotoGameCenter } = this.props;
        gotoGameCenter(item, event)
    }
    showTourList = (event) => {
        this.props.showTourList(event)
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
            beforeChange: (cidx, nextIDX) => this.setState({ currentFIDX: nextIDX, preFIDX: nextIDX - 1, nextINDX: nextIDX + 1 }),
            speed: 600,
            className: 'ldb-strip-slider',
            swipe: false,
            arrows: false
        };
        return (
            <ReactSlickSlider settings={settings}>
                {
                    _Map(fList, (item, indx) => {
                        return (
                            <div key={indx} onClick={onLBClick} className={"ldb-strip d-flex " + (fList.length > 1 ? 'justify-content-start' : '')}>
                                <div className={'anim-v' + (this.state.currentFIDX === indx ? ' slide-in-v' : ' next-s')}><i className={item.icon} /><span>{item.name}</span></div>
                            </div>
                        )
                    })
                }
            </ReactSlickSlider>
        )
    }
    getWinningPrize(item,isTour) {
        let total_prize_pool = parseInt(item.total_prize_pool) || 0;
        let coin_prize_pool = parseInt(item.coin_prize_pool) || 0;

        if(isTour && item.contest_id == "0"){
            return <div className="prize-pool-money"><Trans>Contests will be added soon</Trans></div>
        }else
        if (Utilities.getMasterData().a_free_to_play != 1 && total_prize_pool > 0) {
            return <>
            <span className="ic-mega-cnt">M</span> 
            <div className="prize-pool-money">{Utilities.getMasterData().currency_code}{Utilities.getPrizeInWordFormat(total_prize_pool)} {' '} <span className="ic-plus-sign">+</span></div> </>;
        } else if (Utilities.getMasterData().a_free_to_play != 1 && coin_prize_pool > 0) {
            return <div className="coin-container"><i><LazyImage style={{ width: '14px' }} className="img-fluid" src={Images.IC_COIN} alt="" /></i> <span>{coin_prize_pool}</span></div>;
        }
        else if (item.merchandise_prize_pool != '') {
            return <><i className="icon-gift" /> <div className="prize-pool-money"> {AppLabels.MERCHANDISE}</div></>;
        }
        else {
            return <div className="prize-pool-money practice">{AppLabels.PRACTICE}</div>;
        }
    }
    getWinningPrizeValue(item) {
        let total_prize_pool = item.total_prize_pool || 0;
        let coin_prize_pool = item.coin_prize_pool || 0;
        if (total_prize_pool > 0) {
            return total_prize_pool;
        } else if (coin_prize_pool > 0) {
            return coin_prize_pool;
        }
        else if (item.merchandise_prize_pool != "0") {
            return item.merchandise_prize_pool;
        }
        else {
            return 0;
        }
    }
    getWinningPrizeCheck(item) {
        let total_prize_pool = parseInt(item.total_prize_pool) || 0;
        let coin_prize_pool = parseInt(item.coin_prize_pool) || 0;
        if (total_prize_pool == 0 && coin_prize_pool == 0 && item.merchandise_prize_pool == "0") {
            return false;
        }
        return true;
    }
    render() {
        const { mbtm, item, gotoLeaderBoard, isFromFreeToPlayLandingPage, isFrom, isSecondInning, showTeamCount, isTour, liveText, teamNameText, detail, isFromLB, lobby, isCompletedTour, dfsTeamCard , dfsLineupOutHide} = this.props;
        let isGameCenter = (Utilities.getMasterData().allow_gc == 1 && item.is_gc == 1 && isFrom != 'MyContestSlider') ? true : false
        let isTourinclude = (item.match_list && item.match_list[0] && item.match_list[0].is_tournament && item.match_list[0].is_tournament == 1) ? true : false
        let { int_version } = Utilities.getMasterData()
        isTourinclude = false;
        let lbUserGame = isFromLB == 'fContest' && detail && detail.user_game
        let lbJoined = (isFromLB == 'fContest' && lbUserGame.length != 0) ? Object.keys(lbUserGame) : ''
        let filteredVal = isFromLB == 'fContest' && lbJoined && lbJoined.filter((obj) => obj == item.cm_id)
        let total_team_count = isFromLB == 'fContest' && lbUserGame && lbUserGame[filteredVal] && lbUserGame[filteredVal].total_teams
        let total_team_Score = isFromLB == 'fContest' && lbUserGame && lbUserGame[filteredVal] && lbUserGame[filteredVal].total_score
        return (
            <div
                className={`fixture-card-wrapper ${lobby ? 'dm-lobby' : ''} ${item.is_tour_game == '1' ? 'tour-card' : ''} xhighlighted-card ${(!WSManager.loggedIn() && isTour) && 'fixture-card-wrapper-disable'} ${(this.props.fixtureCardLg ? ' fixture-card-wrapper-lg' : '') + ((parseInt(item.cm_id) > 0 && parseInt(item.contest_id) > 0) ?
                    " " : isTour ? ' fixture-card-wrapper-disable' : ' ')}  ${(isCompletedTour && _isUndefined(total_team_Score)) ? ' fixture-card-wrapper-disable-with-dnp ' : '' } + ${(isCompletedTour && total_team_Score > 0) ? ' fixture-card-Completet-only ' : '' }  ${mbtm & 'margin-btm'} ${(Constants.AppSelectedSport == SportsIDs.tennis) || (Constants.AppSelectedSport == SportsIDs.golf)  ? 'fixture-crd-tennis' : ''}`}
                onClick={(event) => this.fixtureCardClick(event, total_team_count)}>
                {
                    item.is_tour_game == '1' ?
                        <div className="tour-game-card-wrap">
                            <MotorSportsGolfCard {...{
                                ...this.props,
                                item,
                                showTeamCount
                            }} />
                            {
                                !isTour && ((isTourinclude) || (isGameCenter)) &&
                                <div className={`incudes-tour `}
                                >
                                    <div className={`in-sec ${isGameCenter && isTourinclude ? ' start-ani' : ''}`}>
                                        <div className="inn-wrap">
                                            {
                                                (isTourinclude) &&
                                                <div className="ani1 new-tourInclude-view"
                                                    onClick={(event) =>
                                                        item && item.tournament[0] && item.tournament[0].tournament_count == "1" ?
                                                            this.props.goToTourDetailLB(event, item.tournament)
                                                            :
                                                            this.showTourList(event)}
                                                >
                                                    <LazyImage src={Images.LEAD_TROPHY} className="lead-trophy" alt="" />
                                                    {item.tournament && item.tournament[0] && item.tournament[0].tournament_count == "1" ?
                                                        <span className='leadT-name'>{item.tournament[0].tournament_name}</span> :
                                                        <span className='leadT-name'>{item.tournament[0].tournament_name} + <span className='countL-others'> {+ (parseInt(item.tournament[0].tournament_count) - 1) + ' ' + AppLabels.OTHER_TEXT}</span></span>
                                                    }
                                                    {item.tournament.length > 0 && <div className='arrow-container float-right mt-1'>
                                                        <i className="icon-arrow-right iocn-first"></i>
                                                        <i className="icon-arrow-right iocn-second"></i>
                                                        <i className="icon-arrow-right iocn-third"></i>
                                                    </div>}
                                                </div>
                                            }
                                            {
                                                (isGameCenter) &&
                                                <div className="" onClick={(event) => this.gameCenter(event)}>
                                                    <div className={`include-tour-cont ${isGameCenter && isTourinclude ? "mb-1" : "align-item-center"}`}>
                                                        <div className=" go-to-game" >
                                                            <div className='go-to-game-center'>
                                                                <LazyImage src={Images.GAME_CENTER_CIRCLE} alt="" /> {AppLabels.GO_TO_GAME_CENTER}</div>
                                                        </div>
                                                        {(isGameCenter) && <div className='arrow-container'>
                                                            <i className="icon-arrow-right iocn-first"></i>
                                                            <i className="icon-arrow-right iocn-second"></i>
                                                            <i className="icon-arrow-right iocn-third"></i>
                                                        </div>}
                                                    </div>
                                                </div>
                                            }
                                        </div>
                                    </div>
                                </div>
                            }
                        </div>
                        :
                        <div className={`${dfsTeamCard && lobby ? " dcard-six" : ''}  `}>
                            <div className={"fixture-card-body " + (lobby ? ' my-lobby ' : '') + (isSecondInning ? ' sec-innig' : '')}>
                                {/* {
                                    item.custom_message != '' && item.custom_message != null &&
                                    <div className="announcement-custom-msg-wrapper">
                                        <OverlayTrigger rootClose trigger={['click']} placement="left" overlay={
                                            <Tooltip id="tooltip" className="tooltip-featured">
                                                <strong>{item.custom_message} </strong>
                                            </Tooltip>
                                        }>
                                            <i className="icon-megaphone" onClick={(e) => e.stopPropagation()}></i>
                                        </OverlayTrigger>
                                    </div>
                                }
                                {
                                    Utilities.getMasterData().booster == 1 && item.booster && item.booster != '' && !isSecondInning &&
                                    <div className={"booster" + (item.custom_message != '' && item.custom_message != null ? ' is-custom-message' : '')}>
                                        <OverlayTrigger rootClose trigger={['click']} placement="left" overlay={
                                            <Tooltip id="tooltip" className="">
                                                <small style={{  fontWeight: 'lighter' }}>{AppLabels.AVAILABLE_BOOSTER} </small>
                                                <br></br>
                                                <strong>{item.booster} </strong>
                                            </Tooltip>
                                        }>
                                            <LazyImage src={Images.BOOSTER_ICON} alt='' onClick={(e) => e.stopPropagation()}/>
                                        </OverlayTrigger>
                                    </div>
                                } */}
                                <MatchInfo lobby={lobby} isSecondInning={isSecondInning} item={item} timerCallback={this.state.timerCallback} isFrom={isFrom} isTour={isTour} liveText={liveText} teamNameText={teamNameText} isTourinclude={isTourinclude} dfsTeamCard={dfsTeamCard} dfsLineupOutHide={dfsLineupOutHide}/>

                            </div>
                            {
                                isTour ?
                                    <>
                                        {
                                            WSManager.loggedIn() && item.status != 2 ?
                                                <div className={"fixture-card-footer fixture-card-wrapper-dfs-tour " + (lobby ? ' remv-padd' : "")}>
                                                 {
                                                   detail.joined_id > 0 && total_team_count > 0 ?
                                                    <div className="fix-team-couunt-view">
                                                  <div className="fix-team-count">
                                                    <i className="icon-tick-ic"/>
                                                        {
                                                        total_team_count == 1 ? AppLabels.TEAM_TEXT + ' ' + total_team_count :
                                                            AppLabels.JOINED_WITH + ' ' + total_team_count + ' ' + AppLabels.TEAMS_MYCONTEST
                                                        }
                                                    </div>
                                                  </div>
                                                  :
                                                //   <div className="prize-pool-tournament">
                                                //   </div>
                                                <>
                                                            <div className={"match-type" + (process.env.REACT_APP_LOBBY_WINNING_ENABLE == 1 ? '' : ' match-type-only') + (isTour && item.contest_id == "0" ? " match-type-soon" : "")}>
                                                                {
                                                                    <>
                                                                        {parseFloat(this.getWinningPrizeValue(item)) > 10000000 ?
                                                                            <i className="icon-fire-ic" /> : (parseFloat(this.getWinningPrizeValue(item)) > 0 ? '' :
                                                                                this.getWinningPrizeCheck(item)
                                                                                    ? ''
                                                                                    : null)}
                                                                    </>
                                                                }
                                                                <span className="win-prize">
                                                                    {this.getWinningPrize(item,isTour)}
                                                                </span>
                                                            </div>
                                                           {isTour && detail.total_teams == "2" && <div className="match-cont-tour-view"> {item.subtitle}</div>}
                                                            </>
                                                 }
  
                                                    {/* <div>
                                                        <div className={`winning-section ${item.playing_announce == '1' ? " winning-section-linupout " : ""}`}>
                                                            <i className={"icon-lineupout-ic " + (item.playing_announce == '1' ? " linupout " : "")} />
                                                            {
                                                            item.playing_announce == '1' &&
                                                                <span className="sp-linepout">{AppLabels.LINEUP_OUT}</span>}
                                                        </div>
                                                    </div> */}
                                                </div>
                                                :
                                                <>
                                                    {WSManager.loggedIn() && liveText &&
                                                        <div className={"fixture-card-footer justify-center" + (lobby ? ' remv-padd' : "")}>
                                                            <div className="fix-team-count not-part 1">{int_version == "1" ? AppLabels.NOT_PART_OF_THIS_MATCH_INT : AppLabels.NOT_PART_OF_THIS_MATCH}</div>
                                                        </div>
                                                    }
                                                </>
                                        }
                                        {
                                            WSManager.loggedIn() && item.status == 2 &&
                                            <div className={"fixture-card-footer justify-center" + (lobby ? ' remv-padd' : "")}>
                                                {
                                                    showTeamCount && parseInt(item.team_count) > 0 ?
                                                        <div className="fix-team-count ">
                                                            {item.team ? item.team : AppLabels.TEAMS + ' ' + item.team_count}
                                                        </div>
                                                        :
                                                        <>
                                                            {total_team_Score ?
                                                                <div className="total-score-tournament">{parseInt(total_team_Score).toFixed(0)} {AppLabels.POINTS} </div>

                                                                :
                                                                <div className="total-score-tournament">{int_version == "1" ? AppLabels.NOT_PART_OF_THIS_MATCH_INT : AppLabels.YOU_DID_NOT_JOIN}</div>
                                                            }
                                                        </>
                                                }
                                            </div>
                                        }
                                    </>
                                    :
                                    <div className={"fixture-card-footer" + (item.league_name ? '' : ' justify-center') + (SELECTED_GAMET == Constants.GameType.Free2Play ? ' height-league-card' : '') + (lobby ? ' remv-padd ' : "")}>
                                        {process.env.REACT_APP_LOBBY_WINNING_ENABLE == 1 ?
                                            <div className={"match-type" + (process.env.REACT_APP_LOBBY_WINNING_ENABLE == 1 ? '' : ' match-type-only')}>  
                                            {
                                                <>
                                                    {parseFloat(this.getWinningPrizeValue(item)) > 10000000 ? 
                                                    <i className="icon-fire-ic" /> : (parseFloat(this.getWinningPrizeValue(item)) > 0 ? '' : 
                                                    this.getWinningPrizeCheck(item)
                                                     ? '' 
                                                    : null)}
                                                </>
                                            }
                                            <span className="win-prize">
                                                 {/* {
                                                this.getWinningPrizeCheck(item) && <span className="regular">{this.getWinningPrizeValue(item) > 10000000 ? AppLabels.MEGA : AppLabels.WIN}</span>
                                            } */}
                                                {this.getWinningPrize(item,isTour)}
                                            </span>
                                        </div>
                                            : <div />
                                        }
                                        <div className="icon-match-rt">
                                        {
                                            item.second_innings_enable && <div class="live-badge">
                                            <div class="live-dot"></div>
                                           {AL.LIVE}
                                          </div>
                                        }
                                        {
                                            Utilities.getMasterData().booster == 1 && item.booster && item.booster != '' && !isSecondInning &&
                                            <div className={"ic-booster-match" + (item.custom_message != '' && item.custom_message != null ? ' is-custom-message' : '')}>
                                                <OverlayTrigger rootClose trigger={['click']} placement="left" overlay={
                                                    <Tooltip id="tooltip" className="">
                                                        <small style={{  fontWeight: 'lighter' }}>{AppLabels.AVAILABLE_BOOSTER} </small>
                                                        <br></br>
                                                        <strong>{item.booster} </strong>
                                                    </Tooltip>
                                                }>
                                                    <LazyImage src={Images.BOOSTER_ICON} alt='' onClick={(e) => e.stopPropagation()}/>
                                                </OverlayTrigger>
                                            </div>
                                        }
                                        {
                                            item.custom_message != '' && item.custom_message != null &&
                                            <div className="ic-announcement-match">
                                                <OverlayTrigger rootClose trigger={['click']} placement="left" overlay={
                                                    <Tooltip id="tooltip" className="tooltip-featured">
                                                        <strong>{item.custom_message} </strong>
                                                    </Tooltip>
                                                }>
                                                    <i className="icon-megaphone-img" onClick={(e) => e.stopPropagation()}>
                                                    <LazyImage src={Images.MEGAPHONE_ICON_IMG} alt="" />
                                                    </i>
                                                </OverlayTrigger>
                                            </div>
                                        }                                        

                                        </div>
                                        {/* { !dfsTeamCard &&
                                            <div className={`winning-section ${item.playing_announce == '1' ? " linupout " : ""}`}>
                                                <i className={"icon-lineupout-ic " + (item.playing_announce == '1' ? " linupout " : "")} />
                                                {item.playing_announce == '1' &&
                                                    <span className="sp-linepout">{AppLabels.LINEUP_OUT}</span>}
                                            </div>
                                        } */}
                                        {
                                            SELECTED_GAMET == Constants.GameType.Free2Play && !isFromFreeToPlayLandingPage &&
                                            <div className="free-to-play-info no-margin" onClick={(event) => gotoLeaderBoard(item, event)}>
                                                <LazyImage alt='' src={Images.HALL_OF_FAME_SMALL_ICON} className="hall-of-fame-img" />
                                                <div className="text_hall_of_fame">
                                                    {AppLabels.GAIN_POINTS}
                                                </div>
                                                <LazyImage alt='' src={Images.IC_INFO} className="icon-info"/>
                                            </div>
                                        }
                                    </div>
                            }
                            {
                                false && !isTour && ((isTourinclude) || (isGameCenter)) &&
                                <div className={`incudes-tour `}
                                >
                                    <div className={`in-sec ${isGameCenter && isTourinclude ? ' start-ani' : ''}`}>
                                        <div className="inn-wrap">
                                            {
                                                (isTourinclude) &&
                                                <div className="ani1 new-tourInclude-view"
                                                    onClick={(event) =>
                                                        item && item.tournament[0] && item.tournament[0].tournament_count == "1" ?
                                                            this.props.goToTourDetailLB(event, item.tournament)
                                                            :
                                                            this.showTourList(event)}
                                                >
                                                    <LazyImage src={Images.LEAD_TROPHY} className="lead-trophy" alt="" />

                                                    {item.tournament && item.tournament.length > 0 && item.tournament[0] && item.tournament[0].tournament_count == "1" ?
                                                        <span className='leadT-name'>{item.tournament[0].tournament_name}</span> :
                                                        <span className='leadT-name'>{item.tournament && item.tournament.length > 0 && item.tournament[0].tournament_name} + <span className='countL-others'> {+ (item.tournament && item.tournament.length > 0 && parseInt(item.tournament[0].tournament_count) - 1) + ' ' + AppLabels.OTHER_TEXT}</span></span>

                                                    }
                                                    {item.tournament.length > 0 && <div className='arrow-container float-right mt-1'>
                                                        <i className="icon-arrow-right iocn-first"></i>
                                                        <i className="icon-arrow-right iocn-second"></i>
                                                        <i className="icon-arrow-right iocn-third"></i>
                                                    </div>}
                                                </div>
                                            }
                                            {
                                                (isGameCenter) &&
                                                <div className="" onClick={(event) => this.gameCenter(event)}>
                                                    <div className={`include-tour-cont ${isGameCenter && isTourinclude ? "mb-1" : "align-item-center"}`}>
                                                        <div className=" go-to-game" >
                                                            <div className='go-to-game-center'>
                                                                <LazyImage src={Images.GAME_CENTER_CIRCLE} alt="" /> {AppLabels.GO_TO_GAME_CENTER}</div>
                                                        </div>
                                                        {(isGameCenter) && <div className='arrow-container'>
                                                            <i className="icon-arrow-right iocn-first"></i>
                                                            <i className="icon-arrow-right iocn-second"></i>
                                                            <i className="icon-arrow-right iocn-third"></i>
                                                        </div>}
                                                    </div>
                                                </div>
                                            }
                                        </div>
                                    </div>
                                </div>
                            }
                        </div>
                }
            </div>
        )
    }
}
const MotorSportsGolfCard = (props) => {
    const { item, timerCallback, showTeamCount, lobby } = props;
    const sports_id = ls.get("selectedSports") || Constants.AppSelectedSport
    let { int_version } = Utilities.getMasterData()
    const [teamCount, setTeamCount] = useState(0)
    useEffect(() => {
        if (!_isEmpty(item.user_game) && item.user_game[item.cm_id] && item.cm_id != 0) {
            setTeamCount(item.user_game[item.cm_id].total_teams)
        }
    }, [item])
    return (
        <div {...{ className: `${sports_id == SportsIDs.golf ? 'golf-sports-card' : "motor-sports-card"} ${showTeamCount ? 'show-team-count' : ''}` }}>
            {
                item.custom_message != '' && item.custom_message != null &&
                <div className="announcement-custom-msg-wrapper">
                    <OverlayTrigger rootClose trigger={['click']} placement="left" overlay={
                        <Tooltip id="tooltip" className="tooltip-featured">
                            <strong>{item.custom_message} </strong>
                        </Tooltip>
                    }>
                        <i className="icon-megaphone" onClick={(e) => e.stopPropagation()}></i>
                    </OverlayTrigger>
                </div>
            }
            <div {...{ className: `ms-card-title ${sports_id == SportsIDs.tennis ? 'tennis' : "'"}` }}>
                {item.collection_name}
                <LazyImage src={sports_id == SportsIDs.golf ? Images.golf_fixture_img : Images['tourgame_' + item.league_image]} alt="" {...{ className: `${sports_id == SportsIDs.golf ? 'golf-graphics' : "moto-graphics"} ${sports_id == SportsIDs.tennis ? 'tennis' : "'"}` }} />
            </div>
            <div {...{ className: `ms-card-bottom ${sports_id == SportsIDs.tennis ? 'tennis' : "'"}` }}>
                <div className="msc-details">
                    <span {...{ className: `schedule` }}>
                        <SportsSchedule item={item} timerCallback={timerCallback} />
                    </span>
                </div>
                {
                    sports_id == SportsIDs.tennis ?
                        <>
                            <div className="tag-sec">
                                <div className="tag">{item.league_name}</div>
                                <div className="tag no-tag">{item.match_event} {CommonLabels.ROUND_TXT}</div>
                            </div>
                        </>
                        :
                        <div className="btm-sec-golf">
                            {sports_id == SportsIDs.golf && <LazyImage src={Images.golf_logo}/>}
                            <div className="msc-league-name">{item.league_name}</div>
                        </div>
                }
            </div>
            {
                showTeamCount && parseInt(teamCount) > 0 && item.status != 2 &&
                <div className={"fixture-card-footer justify-center" + (lobby ? ' remv-padd' : "")}>
                    <div className="fix-team-count">
                        {
                            AppLabels.JOINED_WITH + ' ' + teamCount + ' ' + AppLabels.TEAMS_MYCONTEST
                        }
                    </div>
                </div>
            }
            {
                item.status == 2 &&
                <div className={"fixture-card-footer justify-center" + (lobby ? ' remv-padd' : "")}>
                    {
                        showTeamCount && parseInt(teamCount) > 0 ?
                            <div className="fix-team-count">
                                {item.team ? item.team : AppLabels.TEAMS + ' ' + teamCount}
                            </div>
                            :
                            <div className="total-score-tournament">{int_version == "1" ? AppLabels.NOT_PART_OF_THIS_MATCH_INT : AppLabels.YOU_DID_NOT_JOIN}</div>
                    }
                </div>
            }
        </div>
    )
}