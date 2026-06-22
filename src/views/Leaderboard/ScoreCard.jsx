import React from 'react';
import { Panel } from "react-bootstrap";
import  { AL, AppLabels } from "../../helper/AppLabels";
import { NoDataView } from '../../Component/CustomComponent';
import Images from '../../components/images';
import { _filter, _Map, _isUndefined, _isEmpty, isResponsiveModule} from '../../Utilities/Utilities';


export default class ScoreCard extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            activeKey: '1',
            fixtureData: '',
            fixtureDetail: '',
            scoreCardData: '',
            isLoaderShow: false,
            ShimmerList: [1, 2, 3, 4, 5, 1, 2, 3, 4, 5, 1, 2, 3, 4, 5],
            teamList: this.props.teamList || []
        }
        this.handleSelect = this.handleSelect.bind(this);
    }
    componentDidMount() {
        const {teamList} =this.state;
        this.setState({selectedTeam: teamList && teamList.length>0?teamList[0]:[] })   
    }
    UNSAFE_componentWillReceiveProps(nextProps){
        if(nextProps.teamList.length!=this.state.teamList.length){
            this.setState({teamList: nextProps.teamList, selectedTeam: nextProps.teamList[0] })
        }
    }
    isTS = (item) => {
        const { selectedTeam } = this.state;
        return (selectedTeam && item.lineup_master_id == selectedTeam.lineup_master_id)
    }
    activeTS = (item) => {

        return this.isTS(item) ? 'active' : '';
    }
    getSelectedTeamCss(item) {
        const { selectedTeam } = this.state;
        return (selectedTeam && selectedTeam.all_player && selectedTeam.all_player.includes(item.player_team_id)) ? 'selected-tr' : ''
    }
    handleSelect(activeKey) {
        this.setState({ activeKey });
    }

    showScoreData = (SData, isFor) => {
        return (
            <>
                {
                    SData && SData.length > 0 && isFor == 'FOW' &&
                    <table>
                        <thead>
                            <tr>
                                <th>{AL.FALL_OF_WICKETS}</th>
                                <th>{AL.SCORE}</th>
                                <th>{AL.OVER}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {
                                _Map(SData, (item, idx) => {
                                    return (
                                        <tr className={`${this.getSelectedTeamCss(item)}`}>
                                            <td>{item.name}</td>
                                            <td>{item.score_at_dismissal}/{item.number}</td>
                                            <td>{item.overs_at_dismissal}</td>
                                        </tr>
                                    )
                                })
                            }
                        </tbody>
                    </table>
                }
                {
                    SData && Object.keys(SData).length > 0 && isFor != 'FOW' &&
                    <table>
                        {
                            isFor == 'batting' ?
                                <>
                                    <thead>
                                        <tr>
                                            <th>{AL.BATSMEN}</th>
                                            <th>R</th>
                                            <th>B</th>
                                            <th>4s</th>
                                            <th>6s</th>
                                            <th>S/R</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {
                                            _Map(SData, (item, idx) => {
                                                return (
                                                    <tr className={`${this.getSelectedTeamCss(item)}`}>                                                        <td>
                                                            {item.player_name}
                                                            <span className='out-of-string-text'>{item.out_string}</span>

                                                        </td>
                                                        <td>
                                                            {item.batting_runs}
                                                        </td>
                                                        <td>
                                                            {item.batting_balls_faced}
                                                        </td>
                                                        <td>
                                                            {item.batting_fours}
                                                        </td>
                                                        <td>
                                                            {item.batting_sixes}
                                                        </td>
                                                        <td>
                                                            {item.batting_strike_rate}
                                                        </td>
                                                    </tr>
                                                )
                                            })
                                        }
                                    </tbody>
                                </>
                                :
                                isFor == 'bowling' &&
                                <>
                                    <thead>
                                        <tr>
                                            <th>{AL.BOWLER}</th>
                                            <th>O</th>
                                            <th>M</th>
                                            <th>R</th>
                                            <th>W</th>
                                            <th>E/R</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {
                                            _Map(SData, (item, idx) => {
                                                return (
                                                    <tr className={`${this.getSelectedTeamCss(item)}`}>
                                                        <td>
                                                            {item.player_name}
                                                        </td>
                                                        <td>
                                                            {item.bowling_overs}
                                                        </td>
                                                        <td>
                                                            {item.bowling_maiden_overs}
                                                        </td>
                                                        <td>
                                                            {item.bowling_runs_given}
                                                        </td>
                                                        <td>
                                                            {item.bowling_wickets}
                                                        </td>
                                                        <td>
                                                            {item.bowling_economy_rate}
                                                        </td>
                                                    </tr>
                                                )
                                            })
                                        }
                                    </tbody>
                                </>
                        }
                    </table>
                }
            </>
        )
    }

    render() {

        const {
            scoreCardData,
            fixtureDetail,
        } = this.props;
        let TeamScoreData = fixtureDetail.score_data;
        const {selectedTeam, teamList} = this.state;
        return (
                    <div className={`scorecard-wrap ${isResponsiveModule(1)}`}>
                        <div className={`highlighting-team-cntr ${this.state.status == 1 ? 'live' : ''}`}>
                             <div className='highlighting-lbl'>
                              <span className='h-llb'>{AppLabels.HIGH_LIGHTING}<span className='bld'>{selectedTeam?selectedTeam.team_name:'-'}</span></span>
                             </div>
                             <div className={`team-divider ${isResponsiveModule(1)}`}>
                                <div className={`line-v ${isResponsiveModule(1)}`}></div>
                             </div>
                            <div className={`team-view-pr ${isResponsiveModule(1)}`}>
                                {_Map(teamList, (item, index) => {
                                    return (
                                        <div className={`team-view ${this.activeTS(item)}`} onClick={() => { this.setState({ selectedTeam: item }) }}>
                                            <span className={`t-name ${this.activeTS(item)}`}>{item.team_name}</span>
                                            <span className={`t-point ${this.activeTS(item)}`}>{item.score} pts</span>

                                        </div>
                                    )

                                })}
                            </div>
                        </div>
                          
                        <div className="table-scoreboard">
                            {
                                fixtureDetail && TeamScoreData &&
                                <>

                                    {
                                        _Map(scoreCardData, (scoreArry, idx) => {
                                            let tmScore = TeamScoreData[idx]
                                            let isHS = !_isUndefined(scoreArry[fixtureDetail.home_uid]) && !_isUndefined(scoreArry[fixtureDetail.home_uid].batting) ? true : false
                                            let isAS = !_isUndefined(scoreArry[fixtureDetail.away_uid]) && !_isUndefined(scoreArry[fixtureDetail.away_uid].batting) ? true : false
                                            return (
                                                <>
                                                    {
                                                        _Map(
                                                            _isEmpty(fixtureDetail.team_batting_order)
                                                                ? [{ team_uid: fixtureDetail.home_uid }, { team_uid: fixtureDetail.away_uid }]
                                                                : fixtureDetail.team_batting_order.filter(
                                                                    (item, index, self) =>
                                                                        index === self.findIndex((t) => t.team_uid === item.team_uid)
                                                                ),
                                                            (item, i) => {
                                                            return (
                                                                <CommonTeam key={i} {...{ 
                                                                    scoreArry, 
                                                                    tmScore, 
                                                                    fixtureDetail, 
                                                                    showScoreData: this.showScoreData,
                                                                    team_uid: item.team_uid, 
                                                                    }}
                                                                    defaultExpanded={i == 0}
                                                                />
                                                            )
                                                        })
                                                    }
                                                    {
                                                        !isAS && !isHS &&
                                                        <NoDataView
                                                            BG_IMAGE={Images.no_data_bg_image}
                                                            CENTER_IMAGE={Images.teams_ic}
                                                            MESSAGE_1={AL.NO_DATA_AVAILABLE}
                                                            MESSAGE_2={''}
                                                        />
                                                    }
                                                </>
                                            )
                                        }
                                        )
                                    }

                                </>
                            }
                        </div>
                    </div>
        )
    }
}
const CommonTeam = ({ scoreArry, tmScore, fixtureDetail, showScoreData, team_uid, defaultExpanded }) => {
    const team_uid_f = team_uid == fixtureDetail.away_uid ? fixtureDetail.away_uid : fixtureDetail.home_uid;
    const team_uid_s = team_uid == fixtureDetail.home_uid ? fixtureDetail.away_uid : fixtureDetail.home_uid;

    const prefix = fixtureDetail.away_uid == team_uid_f ? 'away' : 'home'
    return (
        <Panel id={`collapsible-panel-example-${team_uid_f}`} defaultExpanded={defaultExpanded}>
            <Panel.Heading>
                <Panel.Title toggle>
                    <div className="team-score">
                        <span>({tmScore[prefix + '_overs']})</span> {tmScore[prefix + '_team_score']}/{tmScore[prefix + '_wickets']}
                        <i className="icon-arrow-down"></i>
                        <i className="icon-arrow-up"></i>
                    </div>
                    <div className="team-nm">{fixtureDetail[prefix]}</div>
                </Panel.Title>
            </Panel.Heading>
            <Panel.Collapse>
                <Panel.Body>
                    <>
                        {
                            !_isUndefined(scoreArry[team_uid_f]) && !_isUndefined(scoreArry[team_uid_f].batting) && showScoreData(scoreArry[team_uid_f].batting, 'batting')
                        }
                    </>
                    <>
                        {!_isUndefined(scoreArry[team_uid_s]) && !_isUndefined(scoreArry[team_uid_s].bowling) && showScoreData(scoreArry[team_uid_s].bowling, 'bowling')}
                    </>
                    <>
                        {!_isUndefined(scoreArry[team_uid_f]) && !_isUndefined(scoreArry[team_uid_f].fall_of_wickets) && showScoreData(scoreArry[team_uid_f].fall_of_wickets, 'FOW')}
                    </>
                </Panel.Body>
            </Panel.Collapse>
        </Panel>
    )
}