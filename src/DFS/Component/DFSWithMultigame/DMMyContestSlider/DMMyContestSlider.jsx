import React, { Component, lazy, Suspense } from "react";
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import { Trans } from "react-i18next";
import { AL, AppLabels } from "helper/AppLabels";
import { MatchCard, MomentDateComponent, MomentDateComponentNew } from "Component/CustomComponent";
import DMNewMultiCard from "../DMNewMultiCard";
import NewMatchCard from "Component/CustomComponent/NewMatchCard";
import { isDateTimePast, isResponsiveModule, Utilities, addOrdinalSuffix, formatEntryFee } from "Utilities/Utilities";
import CountdownTimer from 'views/CountDownTimer';
import Images from "components/images";
import LazyImage from "LazyImage";
import * as Constants from "helper/Constants";
import { isTablet } from "react-device-detect";
import ls from 'local-storage';
import { SportsIDs } from "JsonFiles";
import moment from "moment";
const ReactSlickSlider = lazy(() => import('Component/CustomComponent/ReactSlickSlider'));


class DMMyContestSlider extends Component {
    constructor(props) {
        super(props);
        this.state = {
            checked: false,
            tooltipOpen: false,
            emailID: '',
            sports_id: ls.get("selectedSports") || Constants.AppSelectedSport,
        };
        this.next = this.next.bind(this);
        this.previous = this.previous.bind(this);
    }

    gotoDetails = (ContestListItem, event) => {
        ls.set('selectedSports', ContestListItem.sports_id);
        Constants.setValue.setAppSelectedSport(ContestListItem.sports_id);
        this.props.gotoDetails(ContestListItem, event);
    }
    next() {
        this.slider.slickNext();
    }
    previous() {
        this.slider.slickPrev();
    }

    renderPrefix = (i) => {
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

    showTourTimimg = (item) => {
        const date = item.second_innings_enable ? item['2nd_inning_date'] : item.season_scheduled_date
        let sDate = new Date(Utilities.getUtcToLocal(date))
        let game_starts_in = Date.parse(sDate)
        item['game_starts_in'] = game_starts_in;
        // const showTime = moment.utc(item.season_scheduled_date).diff(moment.utc(), 'minutes') > 60;

        return <>
            {
                item.status == 1 ?
                    <div className="tag comp tag-comp-view">
                        <div className="cmt-date">
                            {AL.COMPLETED}
                        </div>
                        <div className="tt-view">
                            <MomentDateComponentNew data={{ date: date, format: "D MMM " , hideTime: true}}  />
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
                                                {Utilities.showTime(item) && <div className="tt-view">
                                                    <MomentDateComponent data={{ date: item.season_scheduled_date, format: "hh:mm A" }} />
                                                </div>}
                                            </>
                                            :
                                            <>
                                                <div className="tt-view">
                                                    <MomentDateComponent data={{ date: date, format: "D MMM " }} />
                                                </div>
                                            </>
                                    }
                                </span>
                        }
                    </>
            }
        </>
    }

    render() {
        let isTabletView = isTablet ? 2 : 4;

        const { FixtureData, timerCallback, isSecondInning } = this.props;
        var settings = {
            touchThreshold: 10,
            infinite: false,
            slidesToScroll: 1,
            slidesToShow: 2.2,
            variableWidth: false,
            initialSlide: 0,
            dots: false,
            autoplay: false,
            autoplaySpeed: 5000,
            centerMode: false,
            centerPadding: "13px",
            ...(isResponsiveModule() ? {
                responsive: [
                    {
                        breakpoint: 500,
                        settings: {
                            slidesToShow: 1.6,
                        }
                    },
                    {
                        breakpoint: 360,
                        settings: {
                            slidesToShow: 1.6,
                        }
                    }
                ]
            } : {
                responsive: [
                    {
                        breakpoint: 500,
                        settings: {
                            // slidesToShow: 1.6,
                            slidesToShow: FixtureData.length == 1 ? 1.09 : 1.6,
                        }
                    },
                ]
            }),

        };

        return (
            <div
                {...{
                    className: `my-lobby-fixture ${FixtureData && FixtureData.length == 0 ? ' m-t-10' : ''} ${!isSecondInning ? ' new-lobby-fix-slide' : ''}`
                }}>
                {!isResponsiveModule() &&
                    <div className="my-contest-viewall-con">
                        <span className="my-contest-label">{AppLabels.MY_MATCHES}</span>
                        <div className="my-contest-viewall" onClick={() => { this.props.goToMyContest() }}>{AppLabels.VIEW_ALL}  <i className="icon-light-arrow" /> </div>
                    </div>}
                {!isResponsiveModule() &&
                    <div className={`${FixtureData && FixtureData.length == "1" ? "single-itemwrap" : ""}`}>
                        <ReactSlickSlider settings={settings}>
                            {
                                FixtureData.map((item, idx) => {
                                    return (
                                        <ul key={item.collection_master_id + idx} >
                                            <li key={idx}>
                                                {
                                                    item.season_game_count > 1 ?
                                                        <>
                                                            <DMNewMultiCard
                                                                {...this.props}
                                                                key={item.collection_master_id}
                                                                indexKey={item.collection_master_id}
                                                                ContestListItem={item}
                                                                gotoDetails={this.gotoDetails}
                                                                isFrom='MyContestSlider'
                                                            />
                                                        </>
                                                        :
                                                        <>
                                                            {
                                                                (item.status == 0 && item.is_live != 1) && (item.playing_announce == "1" || item.delay_minute > "0") && false &&
                                                                <div className="match-delay-info">
                                                                    {
                                                                        item.playing_announce == "1" && item.week_id == '0' &&
                                                                        <span >{AppLabels.LINEUP_OUT}</span>
                                                                    }
                                                                    {
                                                                        item.playing_announce == "1" && item.delay_minute
                                                                        > "0" &&
                                                                        <span className="seperator-class"> | </span>
                                                                    }
                                                                    {
                                                                        item.delay_minute > "0" &&
                                                                        <span>
                                                                            <OverlayTrigger rootClose trigger={['click']} placement="left" overlay={
                                                                                <Tooltip id="tooltip" className={"tooltip-featured" + (item.delay_message != '' ? ' display-tooltip' : ' hide-tooltip')}>
                                                                                    <strong> {item.delay_message} </strong>
                                                                                </Tooltip>
                                                                            }>
                                                                                <span onClick={(e) => e.stopPropagation()} className="cursor-pointer">{AppLabels.DELAYED} {item.delay_text}</span>
                                                                            </OverlayTrigger>
                                                                        </span>
                                                                    }
                                                                </div>
                                                            }
                                                            {
                                                                isSecondInning ?
                                                                    <MatchCard item={item} gotoDetails={this.gotoDetails} fixtureCardLg={true}
                                                                        isSecondInning={isSecondInning}
                                                                        timerCallback={isSecondInning ? () => timerCallback(item) : timerCallback} isFrom='MyContestSlider' />
                                                                    :
                                                                    <NewMatchCard item={item} gotoDetails={this.gotoDetails} fixtureCardLg={true}
                                                                        timerCallback={timerCallback} isFrom='MyContestSlider'
                                                                        isDfsTour={this.props.isDfsTour} fixtureSingle={FixtureData}
                                                                    />
                                                            }
                                                        </>
                                                }
                                            </li>
                                        </ul>

                                    )
                                })
                            }
                        </ReactSlickSlider>
                    </div>
                }

                {!isResponsiveModule(3) && FixtureData && FixtureData.length > 0 &&
                    <div className="my-joined-loby-contest-container">
                        <div className="my-joined-contest-view">
                            <div className="my-joined-contest-text">
                                <div className="text-my-joined">
                                    {AppLabels.MY_MATCHES}
                                    <div className="view-all-text-link" onClick={() => this.props.goToMyContest()}>
                                        {AL.VIEW} {AL.All}
                                    </div>
                                </div>
                            </div>
                            <div className="tournament-joind-contest dfs-tournament-joined">
                                {FixtureData && FixtureData.length > 0 &&
                                    FixtureData.slice(0, isTabletView).map((item, idx) => {
                                        const isMultiple = item.season_game_count > 1;
                                        const isTour = item.is_tour_game == 1;
                                        return (
                                            <div className="joined-view" key={idx} onClick={(e) => this.gotoDetails(item, e)}>

                                                <div className='league-predict-view'>
                                                    <div className="leage-wrap-flex">
                                                        <div className="team-fixture-view">
                                                            {(!isTour && !isMultiple) ?
                                                                <>
                                                                    <div className={`home-team-container ${(item.is_winner && item.is_winner != '0') ? 'winner' : ''}`}>
                                                                        <LazyImage src={Constants.SELECTED_GAMET == Constants.GameType.Pickem ? Utilities.getPickemTeamFlag(item.home_flag) : item.home_flag == "flag_default.jpg" ? Images.DEFAULT_FLAG_IMG : Utilities.teamFlagURL(item.home_flag)} alt="" className="home-team-image-slider" />
                                                                        <div className="teamname-txt">{item.home}</div>
                                                                    </div>
                                                                    <div className="away-team-container">
                                                                        <LazyImage src={Constants.SELECTED_GAMET == Constants.GameType.Pickem ? Utilities.getPickemTeamFlag(item.away_flag) : item.away_flag == "flag_default.jpg" ? Images.DEFAULT_FLAG_IMG : Utilities.teamFlagURL(item.away_flag)} alt="" className="away-team-image-slider" />
                                                                        <div className="teamname-txt">{item.away}</div>
                                                                    </div>
                                                                </>
                                                                :
                                                                (item.sports_id == SportsIDs.tennis || item.sports_id == SportsIDs.golf || item.sports_id == SportsIDs.MOTORSPORTS) ?
                                                                    <div className="teamname-txt">{item.collection_name}</div>
                                                                    :
                                                                    <>
                                                                        <div className={`home-team-container ${isMultiple ? "" : " is-tour-only "} ${(item.is_winner && item.is_winner != '0') ? 'winner' : ''}`}>
                                                                            {isMultiple ? <><LazyImage className="home-team-image-slider multi-gmimg" src={item.week_id > '0' ? Images.DFS_WEEKLY : Images.multigame_logo} /> <div className="teamname-txt multi-gmtxt">{item.collection_name}</div>  </> : <div className="home-team-image-slider" />}
                                                                        </div>
                                                                    </>}
                                                        </div>
                                                        <div className="time-and-fixture">
                                                            <div className="time-live-comp-view">
                                                                {this.showTourTimimg(item)}
                                                                {
                                                                    item.is_live != 1 &&
                                                                    item.status == 0 && item.playing_announce == "1" && !isMultiple && item.week_id == '0' &&
                                                                    <span className='lineup-tag-mob'>{AppLabels.LINEUP_OUT}</span>
                                                                }
                                                            </div>
                                                        </div>
                                                    </div>
                                                    {/* {(!isTour && !isMultiple) ? <div className="team1-vs-team2">{item.home + " vs " + item.away}</div> : <div className="team1-vs-team2">{item.collection_name}</div>} */}
                                                    {/* <div className="predict-rank-text">
                                                        <div>
                                                            
                                                        </div>
                                                        
                                                    </div> */}
                                                    <div className="joined-btm-sec">
                                                        <div className="predict-rank-text">
                                                            {
                                                                (item.status == 1 || (Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') > Utilities.getFormatedDateTime(Utilities.getUtcToLocal(item.start_date), 'YYYY-MM-DD HH:mm ')))
                                                                    ?
                                                                    <span className={`rank-txt pickem-rank ${item.is_winner && item.is_winner != '0' ? ' succ' : ''}`}>
                                                                        {item.is_winner && item.is_winner != '0' &&
                                                                            <div className='winner-view'>
                                                                                {/* <LazyImage alt="" className='won-img' src={Images.XP_GOLD} /> */}
                                                                                {(Number(item.amount) > 0) &&
                                                                                    <span className={`won-sign-ic ${Utilities.getMasterData().currency_code.length>2?'big-currency':''}`}>{Utilities.getMasterData().currency_code}</span>
                                                                                }
                                                                                <span >{AL.WON}
                                                                                    <span className="won-text-dfs-view ml-1" >
                                                                                        {item.amount > 0 ? <>{Utilities.getMasterData().currency_code}  {formatEntryFee(parseFloat(item.amount).toFixed(2))}</> : item.bonus > 0 ? <><i style={{ display: 'inlineBlock' }} className="icon-bonus"></i>{formatEntryFee(parseFloat(item.bonus).toFixed(2))}</> : item.coin > 0 ? <> <LazyImage alt='' style={{ marginRight: '2px', marginBottom: '1px' }} src={Images.IC_COIN} width="14px" height="14px" />{formatEntryFee(item.coin)} </> : item.merchandise ? item.merchandise : '--'}
                                                                                    </span>
                                                                                </span>
                                                                            </div>
                                                                        }
                                                                        {/* {item.game_rank !== '0' && <span>{this.renderPrefix(item.game_rank)} {AL.RANK}</span>} */}
                                                                    </span>
                                                                    :
                                                                    item.game_rank !== '0' &&
                                                                    <span className='rank-txt'>
                                                                        <span>{item.game_rank || 0} {AL.RANK}</span>
                                                                    </span>
                                                            }
                                                        </div>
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
                                                                    {item.is_winner && item.is_winner == '0' && <span className="edit-txt regular">{item.team_count} {AL.TEAM} <span className="tt-contest"> <span className="bullet-ic" />  {item.contest_count} {AppLabels.CONTEST}</span> </span>}

                                                                </>
                                                        }
                                                        {/* {item.is_private == '1' && <div className="private-contest-p ">P</div>}                         */}
                                                    </div>

                                                </div>
                                            </div>
                                        )
                                    })
                                }
                            </div>

                            {/* <div className="view-all-view" onClick={() => this.props.goToMyContest()}>
                                <div className="view-all-text">
                                    {AL.VIEW} {AL.All}
                                </div>
                            </div> */}
                        </div>
                    </div>}
            </div>
        );
    }
}

export default DMMyContestSlider;
