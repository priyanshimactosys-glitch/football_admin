import React from "react";
import { Utilities, _isEmpty, _isUndefined, convertToTimestamp, isResponsiveModule } from '../../Utilities/Utilities';
import CountdownTimer from '../../views/CountDownTimer';
import { MomentDateComponent } from "./CustomComponents";
import { AppLabels } from "../../helper/AppLabels";
import * as Constants from "../../helper/Constants";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import LazyImage from "LazyImage";
import { Trans } from "react-i18next";
import moment from "moment";
import Images from "components/images";
import SecondIngFanRules from "Modals/SecondIngFanRules";
class MatchInfo extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
          showSecInnigM: false,
        };
      }
    getMSCss(item, isHome) {
        const len = isResponsiveModule() ? 19 : 13;
        const csss = isResponsiveModule() ? ' is-scnd-line-dsk ' : ' is-scnd-line-mob ';
        if (isHome) {
            if (item.away_name && item.away_name.length > len) {
                return csss
            } else return '';
        } else {
            if (item.home_name && item.home_name.length > len) {
                return csss
            } else return '';
        }
    }
    startTimer(durationInSeconds) {
        let timeLeft = durationInSeconds;

        const timerInterval = setInterval(() => {
            timeLeft--;

            if (timeLeft < 0) {
                clearInterval(timerInterval);
            }
        }, 1000);
    }
    render() {
        const { lobby, item, status, timerCallback, onlyTimeShow, isFrom, UserData, isSecondInning, isHSI, over, boosterdata, isbooster, isTour, liveText, teamNameText, isHideFlag, withoutSub = false, isTourinclude, isHideImages, isAllowLeftAlignContent, extraTitle, customTitle, ContestShareNew, isSwitchTeam, dfsTeamCard, dfsLineupOutHide } = this.props;
        const {showSecInnigM}=this.state;
        let lengthFixture = item.match_list ? item.match_list.length : 0
        let match_item = lengthFixture >= 1 ? item.match_list && item.match_list[0] : item
        let is_Tournament = (item.is_tournament == 1 || item.tournament == 1) && isTourinclude ? true : false
        let isDFSMulti = Constants.SELECTED_GAMET == Constants.GameType.DFS && Utilities.getMasterData().dfs_multi == 1 && item && item.season_game_count > 1 ? true : false
        let isPickFantasy = Constants.SELECTED_GAMET == Constants.GameType.PickFantasy ? true : false
        if (item.game_starts_in && !_isEmpty(item.game_starts_in) && !_isUndefined(item.game_starts_in)) {
            item['game_starts_in'] = parseInt(item.game_starts_in)
        }
        else {
            let sDate = new Date(Utilities.getUtcToLocal(item.season_scheduled_date))
            let game_starts_in = Date.parse(sDate)
            item['game_starts_in'] = game_starts_in;
        }
        let onlyTitle = item.is_tour_game == 1;
        const showTime = moment.utc(item.season_scheduled_date).diff(moment.utc(), 'minutes') > 60;
        return (
            <>
                {
                    dfsTeamCard ?
                        <div className="tcard-upcoming">
                            <div className="tcard-upper-block">
                                <div className="tmflag-lf">
                                    <LazyImage className="tmflag-img" src={Utilities.teamFlagURL(match_item.home_flag)} alt="" />
                                </div>
                                <div className="tm-name">
                                    <span className="tm-name-txt">{match_item.home}</span><span className="vs">v</span><span className="tm-name-txt">{match_item.away}</span>
                                </div>
                                <div className="tmflag-rt">
                                    <LazyImage className="tmflag-img" src={Utilities.teamFlagURL(match_item.away_flag)} alt="" />
                                </div>
                            </div>
                            <div className="tcard-mid-block">
                                <div className="tname-txt">{match_item.home_name}</div> / <div className="tname-txt">{match_item.away_name}</div>
                            </div>
                            <span className="sep-line"></span>
                            <div className={`tcard-bttm-block ${item.playing_announce == '1' ? " bttm-withlinupout" : ""}`}>
                                <div className="tcard-lf">
                                    {!is_Tournament && status !== Constants.CONTEST_LIVE && <div className={`match-timing ${isAllowLeftAlignContent ? ' flex-left ' : ''}`}>
                                        {
                                            !over && Utilities.showCountDown(item) && status !== Constants.CONTEST_COMPLETED ?
                                                <>
                                                    {item.delay_minute > "0" ? (
                                                        <div className="timer-wrapper">
                                                            <div className="animated-item show-delay">
                                                                <span onClick={(e) => e.stopPropagation()} className="match-delay-info-text">
                                                                    {AppLabels.DELAYED} {item.delay_text}
                                                                </span>
                                                            </div>

                                                            <div className="animated-item show-timer countdown time-line">
                                                                {item.game_starts_in && Utilities.minuteDiffValue({ date: item.game_starts_in }) <= 0 && (
                                                                    <CountdownTimer timerCallback={timerCallback} deadlineTimeStamp={item.game_starts_in} />
                                                                )}
                                                            </div>
                                                        </div>
                                                    )
                                                    : 
                                                      <div className="countdown time-line">
                                                            {item.game_starts_in &&
                                                                (Utilities.minuteDiffValue({ date: item.game_starts_in }) <= 0) &&
                                                                <CountdownTimer timerCallback={timerCallback} deadlineTimeStamp={item.game_starts_in} />
                                                            }

                                                        </div>
                                                    }


                                                    {/* {
                                                        item.delay_minute == "0" &&
                                                     (
                                                        <div className="countdown time-line">
                                                            {item.game_starts_in &&
                                                                (Utilities.minuteDiffValue({ date: item.game_starts_in }) <= 0) &&
                                                                <CountdownTimer timerCallback={timerCallback} deadlineTimeStamp={item.game_starts_in} />
                                                            }

                                                        </div>
                                                    )} */}
                                                    {showTime && <>
                                                        <span className="sp-line"></span>
                                                        <MomentDateComponent data={{ date: item.season_scheduled_date, format: "hh:mm A" }} />
                                                    </>}
                                                </>
                                                :
                                                <React.Fragment>
                                                    {
                                                        isFrom == 'MyContestSlider' ?

                                                            <React.Fragment>
                                                                <>
                                                                    {(item.is_live == 1) ?
                                                                        <div className="live-text">
                                                                            <span className="live-text-child">
                                                                                {AppLabels.LIVE}
                                                                            </span>
                                                                        </div>
                                                                        :
                                                                        item.status == 2 ?
                                                                            <span className="completed-text">
                                                                                <>
                                                                                    <MomentDateComponent data={{ date: item.season_scheduled_date, format: "D MMM" }} />
                                                                                    <span>
                                                                                        <MomentDateComponent data={{ date: item.season_scheduled_date, format: "hh:mm A" }} />
                                                                                    </span>
                                                                                </>
                                                                                - {AppLabels.COMPLETED}
                                                                            </span>
                                                                            :
                                                                            <span>
                                                                                <MomentDateComponent data={{ date: item.season_scheduled_date, format: "D MMM - hh:mm A " }} />
                                                                            </span>}
                                                                </>
                                                        
                                                    </React.Fragment>
                                                    :
                                                    <>
                                                    {(!over && isTour ) &&
                                                    <span>
                                                        {
                                                            
                                                                
                                                                    <>
                                                                        {
                                                                            <div className={`date-time-tcard ${ContestShareNew ? " date-time-box-tour" : ""}`}>
                                                                                {
                                                                                    ContestShareNew ?
                                                                                        <MomentDateComponent data={{ date: item.scheduled_date ? item.scheduled_date : item.season_scheduled_date, format: "D MMM - hh:mm A" }} /> :
                                                                                        <MomentDateComponent data={{ date: item.scheduled_date ? item.scheduled_date : item.season_scheduled_date, format: "D MMM" }} />
                                                                                }
                                                                                {/*{!ContestShareNew &&  <> 
                                                                                <span className="sp-line"></span> <MomentDateComponent data={{ date: item.season_scheduled_date, format: "hh:mm A" }} />
                                                                                </>}*/}
                                                                            </div>
                                                                        }
                                                                    </>
                                                                    }
                                                    </span>}
                                                    {(!over && item.second_innings_enable==false ) &&
                                                    <span>
                                                        {
                                                                    <>
                                                                        {
                                                                            <div className={`date-time-tcard ${ContestShareNew ? " date-time-box-tour" : ""}`}>
                                                                                {
                                                                                    ContestShareNew ?
                                                                                        <MomentDateComponent data={{ date: item.scheduled_date ? item.scheduled_date : item.season_scheduled_date, format: "D MMM - hh:mm A" }} /> :
                                                                                        <MomentDateComponent data={{ date: item.scheduled_date ? item.scheduled_date : item.season_scheduled_date, format: "D MMM" }} />
                                                                                }
                                                                                {/*{!ContestShareNew &&  <> 
                                                                                <span className="sp-line"></span> <MomentDateComponent data={{ date: item.season_scheduled_date, format: "hh:mm A" }} />
                                                                                </>}*/}
                                                                            </div>
                                                                        }
                                                                    </>
                                                                    }
                                                    </span>}
                                                    {!over && item.second_innings_enable==true &&
                                                    <div className="second-inning-block">
                                                        <span className="tcard-timer"><CountdownTimer timerCallback={timerCallback} deadlineTimeStamp={convertToTimestamp(item['2nd_inning_date'])} /></span>
                                                        <span>|</span>
                                                        <span ><img src={Images.SECOND_INN_FLASH} style={{width:'16px',height:'16px'}}></img></span>
                                                        <span className="sec-inn-text">{AppLabels.SEC_INNING}</span>
                                                        {/* <span onClick={(e) => {e.stopPropagation();this.setState({ showSecInnigM: true });}}><i className="icon-info"></i></span> */}
                                                    </div>
                                                    }
                                                    </>
                                            }
                                        </React.Fragment>
                                }
                            </div>
                                    }

                                    {
                                        lobby && (item.delay_minute > "0") &&
                                        <div className="match-delay-mark">
                                            {/* {showTime && <>
                                                    <span className="sp-line"></span>
                                                    <MomentDateComponent data={{ date: item.season_scheduled_date, format: "hh:mm A" }} />
                                                </>} */}

                                            {/* {
                                                item.delay_minute > "0" &&
                                                <span>
                                                    <span className="sp-line"></span>
                                                    <OverlayTrigger rootClose trigger={['click']} placement="bottom" overlay={
                                                        <Tooltip id="tooltip" className={"tooltip-featured" + (item.delay_message != '' ? ' delay-tooltip' : ' hide-tooltip')}>
                                                            <strong> {item.delay_message} </strong>
                                                        </Tooltip>
                                                    }>
                                                        <span onClick={(e) => e.stopPropagation()} className="match-delay-info-text"> <span>{AppLabels.DELAYED} {item.delay_text}</span> </span>
                                                    </OverlayTrigger>
                                                </span>
                                            } */}
                                        </div>
                                    }
                                </div>

                                {item.playing_announce == '1' && item.status == "0" &&
                                    <div className="linupout-txt-rt"><span className="sp-line"></span>
                                        {AppLabels.LINEUP_OUT}
                                    </div>
                                }
                            </div>
                        </div>
                        :
                        <div
                            {...{
                                className: `match-info-section ${ContestShareNew ? " text-left " : ''} ${isAllowLeftAlignContent ? ' margin-mns-t ' : ''} ${lobby ? 'my-lobby' : ''} ${onlyTimeShow && !isDFSMulti ? 'match-time-only' : ''} ${_isUndefined(item.team_batting_order) ? ' home-team' : (_isEmpty(item.team_batting_order) ? ' home-team' : (item.team_batting_order[0].team_uid == item.home_uid ? ' home-team' : ' away-team'))} 
                        ${_isUndefined(item.status) ? (withoutSub ? '' : 'completed') : (_isEmpty(item.status) ? '' : (withoutSub ? (item.status == '2' ? 'completed' : '') : ' completed'))}`
                            }}>
                            {
                                this.props.isH2H && !isAllowLeftAlignContent &&
                                <div className="h2h-label">H2H</div>
                            }
                            {
                                (!onlyTitle && (Constants.SELECTED_GAMET == Constants.GameType.Pred || lengthFixture <= 1) && !onlyTimeShow) &&
                                Constants.SELECTED_GAMET != Constants.GameType.MultiGame && !is_Tournament && !UserData && !over && !isDFSMulti && !isbooster &&
                                <div className={"section-left " + (this.getMSCss(item)) + (lobby ? ' my-lobby ' : '') + (isAllowLeftAlignContent ? " left-align-header " : '') + isResponsiveModule(1) + (isHideFlag ? "d-none" : "") + (teamNameText ? " d-flex flex-column align-items-center" : '')}>
                                    {!isSwitchTeam && !isHideImages && <div className={`fixture-team-logo-bg ${lobby ? 'left-before' : ''} ${isResponsiveModule(1)}`}>
                                        <LazyImage src={Constants.SELECTED_GAMET == Constants.GameType.Pickem ? Utilities.getPickemTeamFlag(match_item.home_flag) : Utilities.teamFlagURL(match_item.home_flag)} alt="" className={`home-team-flag-img ${lobby ? ' lobby ' : ''}`} />
                                    </div>}
                                    {teamNameText &&
                                        <div className="tooltip-team team-name-text">
                                            <span className={"team-name-text"}>{match_item.home_name}</span>
                                        </div>
                                    }
                                </div>
                            }
                            <div className={`section-middle ${isSwitchTeam ? ' switch-team ' : ''} ${isAllowLeftAlignContent ? " left-align-header " : ''} ${lobby ? 'my-lobby' : ''} ${isResponsiveModule(1)}`}>
                                {isAllowLeftAlignContent && extraTitle && <span className="create-team-title"><Trans>{extraTitle}</Trans></span>}
                                <div className={lobby ? "section-middle-inner my-lobby" : ""}>
                                    {
                                        UserData ?
                                            <span className="userinfo-sec">
                                                <span className="usr-nm">{item.user_name}</span>
                                                <span className="user-data">{AppLabels.RANK}# {item.game_rank}</span>
                                            </span>
                                            :
                                            <>
                                                {
                                                    ContestShareNew ?
                                                        <div className="team-home team-home-header-view">
                                                            {extraTitle ? '' : item.collection_name}
                                                        </div>
                                                        :
                                                        customTitle ?
                                                            <span className="team-home capitalize">{customTitle}</span>
                                                            :
                                                            isbooster && boosterdata ?
                                                                <div className="boostername">{boosterdata}</div>
                                                                :
                                                                isDFSMulti ?
                                                                    <div className="team-home team-home-header-view">
                                                                        {item.collection_name}
                                                                    </div>
                                                                    :
                                                                    ((Constants.SELECTED_GAMET == Constants.GameType.Pred) || Constants.SELECTED_GAMET != Constants.GameType.MultiGame)
                                                                        ?
                                                                        is_Tournament ?
                                                                            <span className="team-home">
                                                                                {item.name}
                                                                            </span>
                                                                            :
                                                                            !onlyTimeShow && !lobby &&
                                                                            <>
                                                                                {
                                                                                    onlyTitle ?
                                                                                        <div className="team-home team-home-header-view">
                                                                                            {item.collection_name}
                                                                                        </div>
                                                                                        :
                                                                                        <div className={`contest-list-vs-text ${isAllowLeftAlignContent ? ' flex-left ' : ''}`}>
                                                                                            <span className="team-home">{match_item.home}</span>
                                                                                            <span className="vs-text">{AppLabels.VERSES}</span>
                                                                                            <span className="team-away">{match_item.away}
                                                                                                {
                                                                                                    over && <span style={{ textTransform: 'none' }}>{over ? ' Over ' + over : ''}</span>
                                                                                                }
                                                                                            </span>
                                                                                        </div>
                                                                                }
                                                                            </>
                                                                        :
                                                                        <span className="team-home">
                                                                            {item.collection_name}
                                                                        </span>
                                                }
                                                {(isHSI || (liveText && isTour)) ?
                                                    <div className="match-timing h-match-timing">
                                                        <div className="live-text lv-txt">
                                                            <span className="live-text-child">
                                                                {AppLabels.LIVE}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    : item.second_innings_enable ?
                                                        <div className="match-timing a2">
                                                            <div className="live-text">
                                                                <span className="live-text-child">
                                                                    {AppLabels.LIVE}
                                                                </span>
                                                            </div>
                                                        </div>
                                                        :
                                                        !is_Tournament && status !== Constants.CONTEST_LIVE && <div className={`match-timing ${isAllowLeftAlignContent ? ' flex-left ' : ''}`}>
                                                            {
                                                                !over && Utilities.showCountDown(item) && status !== Constants.CONTEST_COMPLETED ?
                                                                    <div className={lobby ? `timer-bg fixture` : ''}>
                                                                        <div className="countdown time-line">
                                                                            {item.game_starts_in && match_item.away && match_item.home &&
                                                                                (Utilities.minuteDiffValue({ date: item.game_starts_in }) <= 0) &&
                                                                                <CountdownTimer timerCallback={timerCallback} deadlineTimeStamp={item.game_starts_in} />
                                                                            }
                                                                            {this.props.isHeader && match_item.away && match_item.home && <span className="ml5">left</span>}
                                                                        </div>
                                                                    </div>
                                                                    :
                                                                    <React.Fragment>
                                                                        {
                                                                            isFrom == 'MyContestSlider' ?
                                                                                <React.Fragment>
                                                                                    {
                                                                                        Constants.SELECTED_GAMET == Constants.GameType.DFS && Utilities.getMasterData().dfs_multi == 1 ?
                                                                                            <>
                                                                                                {(item.is_live == 1 || item.match_list[0] && item.match_list[0].status == 1) ?
                                                                                                    <div className="live-text">
                                                                                                        <span className="live-text-child">
                                                                                                            {AppLabels.LIVE}
                                                                                                        </span>
                                                                                                    </div>
                                                                                                    :
                                                                                                    item.match_list[0].status == 2 ?
                                                                                                        <span className="completed-text">
                                                                                                            {
                                                                                                                isPickFantasy ?
                                                                                                                    <>
                                                                                                                        <MomentDateComponent data={{ date: item.match_list[0] && item.match_list[0].scheduled_date, format: "D MMM" }} />
                                                                                                                    </>
                                                                                                                    :
                                                                                                                    <>
                                                                                                                        <MomentDateComponent data={{ date: item.match_list[0] && item.match_list[0].season_scheduled_date, format: "D MMM" }} />
                                                                                                                    </>
                                                                                                            }
                                                                                                            - {AppLabels.COMPLETED}
                                                                                                        </span>
                                                                                                        :
                                                                                                        <span>
                                                                                                            {
                                                                                                                isPickFantasy ?
                                                                                                                    <MomentDateComponent data={{ date: item.match_list[0] && item.match_list[0].scheduled_date, format: "D MMM - hh:mm A " }} />
                                                                                                                    :
                                                                                                                    <MomentDateComponent data={{ date: item.match_list[0] && item.match_list[0].season_scheduled_date, format: "D MMM - hh:mm A " }} />
                                                                                                            }
                                                                                                        </span>
                                                                                                }
                                                                                            </>
                                                                                            :
                                                                                            <>
                                                                                                {(item.is_live == 1) ?
                                                                                                    <div className="live-text">
                                                                                                        <span className="live-text-child">
                                                                                                            {AppLabels.LIVE}
                                                                                                        </span>
                                                                                                    </div>
                                                                                                    :
                                                                                                    item.status == 2 ?
                                                                                                        <span className="completed-text">
                                                                                                            <>
                                                                                                                {
                                                                                                                    isPickFantasy
                                                                                                                        ?
                                                                                                                        <MomentDateComponent data={{ date: item.scheduled_date, format: "D MMM" }} />
                                                                                                                        :
                                                                                                                        <MomentDateComponent data={{ date: item.season_scheduled_date, format: "D MMM" }} />
                                                                                                                }
                                                                                                            </>
                                                                                                            - {AppLabels.COMPLETED}
                                                                                                        </span>
                                                                                                        :
                                                                                                        <span>
                                                                                                            {
                                                                                                                isPickFantasy ?
                                                                                                                    <MomentDateComponent data={{ date: item.scheduled_date, format: "D MMM - hh:mm A " }} />
                                                                                                                    :
                                                                                                                    <MomentDateComponent data={{ date: item.season_scheduled_date, format: "D MMM - hh:mm A " }} />
                                                                                                            }
                                                                                                        </span>}
                                                                                            </>
                                                                                    }
                                                                                </React.Fragment>
                                                                                :
                                                                                !over &&
                                                                                <span>
                                                                                    {
                                                                                        isPickFantasy ?
                                                                                            lobby ? <div className="date-time-box"><MomentDateComponent data={{ date: item.scheduled_date ? item.scheduled_date : item.scheduled_date, format: "D MMM" }} /></div> : <MomentDateComponent data={{ date: item.scheduled_date ? item.scheduled_date : item.scheduled_date, format: "D MMM - hh:mm A" }} />
                                                                                            :
                                                                                            lobby ?
                                                                                                <>
                                                                                                    {
                                                                                                        <div className={`date-time-box ${ContestShareNew ? " date-time-box-tour" : ""}`}>
                                                                                                            {
                                                                                                                ContestShareNew ?
                                                                                                                    <MomentDateComponent data={{ date: item.scheduled_date ? item.scheduled_date : item.season_scheduled_date, format: "D MMM - hh:mm A" }} /> :
                                                                                                                    <MomentDateComponent data={{ date: item.scheduled_date ? item.scheduled_date : item.season_scheduled_date, format: "D MMM" }} />
                                                                                                            }
                                                                                                        </div>
                                                                                                    }
                                                                                                </>
                                                                                                :
                                                                                                <MomentDateComponent data={{ date: item.scheduled_date ? item.scheduled_date : item.season_scheduled_date, format: "D MMM - hh:mm A" }} />
                                                                                    }
                                                                                </span>
                                                                        }
                                                                    </React.Fragment>
                                                            }
                                                        </div>
                                                }
                                                {
                                                    is_Tournament ?
                                                        <div className="match-timing a1">
                                                            <span>
                                                                <MomentDateComponent data={{ date: item.start_date, format: "D MMM " }} /> - <MomentDateComponent data={{ date: item.end_date, format: "D MMM " }} />
                                                            </span>
                                                        </div> :
                                                        lobby && <div className={`match-time-only ${(onlyTitle || isDFSMulti) ? " match-time-only-left" : ''}`}>
                                                            {/* <span>
                                                                {!ContestShareNew && <MomentDateComponent data={{ date: item.season_scheduled_date, format: "hh:mm A" }} />}
                                                            </span> */}
                                                        </div>
                                                }
                                                {
                                                    lobby && (item.delay_minute > "0") &&
                                                    <div className="match-delay-info">
                                                        {
                                                            item.delay_minute > "0" &&
                                                            <span>
                                                                <OverlayTrigger rootClose trigger={['click']} placement="bottom" overlay={
                                                                    <Tooltip id="tooltip" className={"tooltip-featured" + (item.delay_message != '' ? ' delay-tooltip' : ' hide-tooltip')}>
                                                                        <strong> {item.delay_message} </strong>
                                                                    </Tooltip>
                                                                }>
                                                                    <div onClick={(e) => e.stopPropagation()} className="match-delay-info-text"> <span>{AppLabels.DELAYED} {item.delay_text}</span> <i className="icon-nextArrow1" /></div>
                                                                </OverlayTrigger>
                                                            </span>
                                                        }
                                                    </div>
                                                }
                                            </>
                                    }
                                </div>
                            </div>
                            {
                                !onlyTitle && !is_Tournament && !UserData && !over && ((Constants.SELECTED_GAMET == Constants.GameType.Pred || lengthFixture <= 1) && !onlyTimeShow) && Constants.SELECTED_GAMET != Constants.GameType.MultiGame && !isDFSMulti && !isbooster &&
                                <div className={"section-right " + (this.getMSCss(item)) + (lobby ? ' my-lobby ' : '') + isResponsiveModule(1) + (isHideFlag ? " d-none " : "") + (teamNameText ? " d-flex flex-column align-items-center" : "")}>
                                    {!isHideImages && <div className={`fixture-team-logo-bg ${lobby ? 'right-before' : ''} ${isResponsiveModule(1)}`}>
                                        <LazyImage src={Constants.SELECTED_GAMET == Constants.GameType.Pickem ? Utilities.getPickemTeamFlag(match_item.away_flag) : Utilities.teamFlagURL(match_item.away_flag)} alt="" className={`home-team-flag-img ${lobby ? ' lobby ' : ''}`} />
                                    </div>}
                                    {teamNameText &&
                                        <div className="tooltip-team team-name-text">
                                            <span className="team-name-text">{match_item.away_name}</span>
                                        </div>
                                    }
                                </div>}
                        </div>
                }
                {
                    showSecInnigM &&
                    <SecondIngFanRules
                        {...this.props}
                        mShow={showSecInnigM}
                        mHide={() => this.setState({ showSecInnigM: false })}
                        isResponsive={isResponsiveModule()}
                    />
                }

            </>
        )
    }
}
MatchInfo.defaultProps = {
    withoutSub: false
}
export default MatchInfo 