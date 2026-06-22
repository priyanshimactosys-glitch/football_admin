import React from 'react';
import { AL, AppLabels } from "../../helper/AppLabels";
import { Utilities, _filter, _Map, isResponsiveModule, _isUndefined } from '../../Utilities/Utilities';
import LazyImage from 'LazyImage';
import Images from 'components/images';
import { AppSelectedSport } from 'helper/Constants';
import { SportsIDs } from 'JsonFiles';
import { Trans } from 'react-i18next';

export default class Stats extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            sort_order: "ASC",
            sort_field: "points",
            selectedTeam: '',
            teamList: this.props.teamList || [],
            dt_data: this.props.dt_data ? this.props.dt_data : '',
        }
    }
    componentDidMount() {
        const { teamList } = this.state;
        this.setState({ selectedTeam: teamList && teamList.length > 0 ? teamList[0] : [] })
    }
    UNSAFE_componentWillReceiveProps(nextProps) {
        if (nextProps.teamList.length != this.state.teamList.length) {
            this.setState({ teamList: nextProps.teamList, selectedTeam: nextProps.teamList[0] })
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
    isStar(item) {
        const { dt_data } = this.state;
        if (dt_data) {
            return dt_data.includes(item.player_id)
        }
        else
            return false;
    }

    render() {
        const {
            statsData,
            status,
            fixtureData
        } = this.props;
        const { selectedTeam, teamList } = this.state;
        return (
            <div className={`fixture-stats-wrap bg-white ${isResponsiveModule(1)}`}>

                <div className={`stats-section stats-section-new ${isResponsiveModule(1)}`}>
                    <div style={{ backgroundColor: 'white' }}>
                        {status == 2 && this.props.dt_data && this.props.dt_data.length > 0 && fixtureData && _isUndefined(fixtureData.
                            match_list) && AppSelectedSport == SportsIDs.cricket &&
                            <div className='dream-teaml-btn-container'>
                                <span>{AppLabels.DREAM_TEAM_IS_AVAILABLE_NOW}</span>
                                <div className='dream-teaml-btn' onClick={(e) => { this.props.openLineup() }}>
                                    <LazyImage src={Images.DREAM_TEAM_IC} />{AppLabels.DREAM_TEAM}<Trans></Trans>
                                </div>
                            </div>}
                        <div className={`thead-sec text-center ${isResponsiveModule(1)}`}>
                            <div className="dis-tabcell">{AL.SHOWING_PLAYER_STATS_BY_MATCH}</div>
                        </div>
                        <div className={`thead-sec three ${isResponsiveModule(1)}`}>
                            <div className="dis-tabcell">{AL.PLAYER}</div>
                            <div className="dis-tabcell cursor-pointer" onClick={() => {
                                this.setState({
                                    sort_field: 'points',
                                    statsData: statsData.sort((a, b) => (this.state.sort_order == 'ASC' ? a.fantasy_score - b.fantasy_score : b.fantasy_score - a.fantasy_score)),
                                    sort_order: this.state.sort_order == 'ASC' ? 'DESC' : 'ASC'
                                })
                            }}>{AL.POINTS} {this.state.sort_field == 'points' && <i className={this.state.sort_order == 'DESC' ? "icon-arrow-down" : 'icon-arrow-up'}></i>} </div>
                            <div className="dis-tabcell cursor-pointer" onClick={() => {
                                this.setState({
                                    sort_field: 'selBy',
                                    statsData: statsData.sort((a, b) => (this.state.sort_order == 'ASC' ? a.selected_by - b.selected_by : b.selected_by - a.selected_by)),
                                    sort_order: this.state.sort_order == 'ASC' ? 'DESC' : 'ASC'
                                })
                            }}>{AL.SEL_BY} {this.state.sort_field == 'selBy' && <i className={this.state.sort_order == 'DESC' ? "icon-arrow-down" : 'icon-arrow-up'}></i>} </div>
                        </div>
                    </div>
                    <div className={`highlighting-team-cntr ${this.state.status == 1 ? 'live' : ''}`}>
                        <div className='highlighting-lbl'>
                            <span className='h-llb'>{AppLabels.HIGH_LIGHTING}<span className='bld'>{selectedTeam ? selectedTeam.team_name : '-'}</span></span>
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
                    <div>

                        <table>
                            <tbody>
                                {
                                    _Map(statsData, (item, idx) => {
                                        return (
                                            <tr key={item.player_uid + idx} className={this.getSelectedTeamCss(item)}>
                                                <td>
                                                    <div className="player-img">
                                                        <LazyImage src={Utilities.playerJersyURL(item.jersey)} alt="" />
                                                    </div>
                                                    <div className="plyr-nm">{item.display_name}  {this.isStar(item) && fixtureData && _isUndefined(fixtureData.
                                                        match_list) && <LazyImage src={Images.DREAM_TEAM_IC} />}</div>
                                                    <div className="plyr-abbr">{item.team_abbr || item.team_abbreviation} | {item.position}</div>
                                                </td>
                                                <td>{item.fantasy_score}</td>
                                                <td>{item.selected_by}</td>
                                            </tr>
                                        )
                                    })
                                }
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        )
    }
}