import React from 'react';
import  { AppLabels } from "helper/AppLabels";
import { Utilities, convertToTimestamp, isResponsiveModule } from 'Utilities/Utilities';
import CountdownTimer from 'views/CountDownTimer';
import { MatchCard, MomentDateComponent } from "Component/CustomComponent";
import LazyImage from 'LazyImage';
export default class FixtureContest extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            allowCollection: Utilities.getMasterData().a_collection,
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
                            <span className="verses">{AppLabels.VS}</span>
                            <span className="team-name text-uppercase">{item.away}</span>
                        </div>
                        <div className="match-timing">
                            {
                                Utilities.showCountDown(item) ?
                                    <div className="countdown time-line">
                                        {item.game_starts_in && <CountdownTimer
                                            deadlineTimeStamp={item.game_starts_in}
                                            timerCallback={this.props.timerCallback}
                                        />}
                                    </div> :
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
    gotoDetails = (ContestListItem, event, total_team_count) => {
        this.props.gotoDetails(ContestListItem, event, total_team_count);
    }
    gotoGameCenter = (ContestListItem, event) => {
        this.props.gotoGameCenter(ContestListItem, event);
    }
    showTourList = (event) => {
        this.props.showTourList(event);
    }
    render() {
        const { ContestListItem, indexKey, timerCallback, onLBClick, showTeamCount, isTour, liveText, teamNameText, detail, isFrom,mbtm,lobby, flexWrapView, dfsTeamCard ,dfsLineupOutHide, dataFixture=null} = this.props;
        let isPinned = ContestListItem.is_pin == 1 ? true : false
        return (
                    <li key={indexKey} style={{ position: 'relative' }} className={`${isPinned ? "lobby-pin" : ''} ${dfsTeamCard ? "dfs-team-card" : ''}`}  data-fixture={dataFixture}>
                        {
                            isPinned && <div {...{ className: `contest-pin ${ContestListItem.second_innings_enable?"is-second-ing":""} ${ContestListItem.is_tour_game == '1' ? 'is_tour_game' : ''}` }}>
                            </div>
                        }
                        {/* {ContestListItem.second_innings_enable &&
                        <div className='sec-ing-fixture-view'>
                        <span className='left'>{AppLabels.JOIN_SEC_INNING}</span>
                        <span className='right'><CountdownTimer timerCallback={timerCallback} deadlineTimeStamp={convertToTimestamp(ContestListItem['2nd_inning_date'])} /></span>
                        </div>} */}
                        <MatchCard item={{
                                ...ContestListItem, 
                                ...(detail ? {
                                    user_game: detail.user_game,
                                    league_name: detail.league
                                } : {})
                            }}
                            mbtm={mbtm}
                            gotoGameCenter={this.gotoGameCenter}
                            gotoDetails={this.gotoDetails}
                            fixtureCardLg={true}
                            timerCallback={timerCallback}
                            onLBClick={onLBClick}
                            showTeamCount={showTeamCount}
                            isTour={isTour} 
                            liveText={liveText} 
                            showTourList={this.showTourList}
                            teamNameText={teamNameText} 
                            detail={detail} 
                            isFromLB={isFrom} 
                            goToTourDetailLB={this.props.goToTourDetailLB} 
                            lobby={lobby}
                            flexWrapView={flexWrapView}
                            lobbyMatches={this.props.lobbyMatches} 
                            isCompletedTour={this.props.isCompletedTour}
                            dfsTeamCard={this.props.dfsTeamCard}
                            dfsLineupOutHide={dfsLineupOutHide}
                             />
                    </li>
        )
    }
}