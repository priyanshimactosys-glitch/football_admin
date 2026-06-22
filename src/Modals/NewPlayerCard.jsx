
import React from 'react';
import { Modal, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { SportsIDs } from "../JsonFiles";
import { _Map, addOrdinalSuffix, Utilities, IsGameTypeEnabled, _isUndefined, _isEmpty, isResponsiveModule, formatEntryFee } from "../Utilities/Utilities";
import { getPlayerCard, getPlayerBreakdown, getPlayerBreakdownNF } from '../WSHelper/WSCallings';
import { MomentDateComponent } from '../Component/CustomComponent';
import { AL, AppLabels } from "../helper/AppLabels";
import { CommonLabels } from "../helper/AppLabels";
import Images from '../components/images';
import { AppSelectedSport } from '../helper/Constants';
import Moment from 'react-moment';
import ls from 'local-storage'
import { Trans } from 'react-i18next';
import LazyImage from 'LazyImage';
class NewPlayerCard extends React.Component {
    constructor(props, context) {
        super(props, context);
        this.state = {
            playerParams: { ...props.playerDetails, sports_id: AppSelectedSport },
            playerCard: props.playerDetails || {},
            isLoading: false,
            showPlayeBreakDown: false,
            selectedGame: '',
            is_tour_game: 0,
            isDFSEnable: IsGameTypeEnabled("allow_dfs"),
            playerDetails: props.playerDetails || {},
            team_abbr: props.team_abbr || {},
            gameType: props.gameType ? props.gameType : ls.get('contestType') || 0,
            showTooltip: true
        };
        this.playerBodyRef = React.createRef();
    }
    componentDidMount = () => {
        const { teamDetails, playerDetails } = this.props;
        setTimeout(() => {
            const playerBody = this.playerBodyRef.current;
            if (playerBody) {
                playerBody.addEventListener('scroll', this.handleDivScroll);
            }
        }, 0);
        if (this.props.isFromComplete && teamDetails && teamDetails.collection_master_id) {
            this.setState({ selIds: '0', showPlayeBreakDown: true })
            this.getPlayerDetails(playerDetails.player_team_id, 0)
        } else {
            this.getPlayerCardDetails(this.state.playerParams);
        }
    }
    componentWillUnmount() {
        const playerBody = this.playerBodyRef.current;
        if (playerBody) {
            playerBody.removeEventListener('scroll', this.handleDivScroll);
        }
    }

    getPlayerCardDetails = async (playerParams) => {
        const { LobyyData, teamDetails } = this.props;
        let param = {
            "league_id": playerParams.league_id,
            "player_team_id": playerParams.player_team_id,
            'collection_master_id': LobyyData ? LobyyData.collection_master_id : teamDetails.collection_master_id,
        }
        this.setState({
            isLoading: true
        })
        var apiResponseData = await getPlayerCard(param);
        let api_response_data = apiResponseData
        if (!_isUndefined(api_response_data)) {
            if (api_response_data.match) {
                const { match, ..._apiResponseData } = apiResponseData
                api_response_data = { ..._apiResponseData, match_history: match }
            }
        }
        this.setState({
            isLoading: false
        })
        if (api_response_data) {
            api_response_data['league_id'] = playerParams.league_id;
            this.setState({
                playerCard: api_response_data,
                is_tour_game: api_response_data.is_tour_game
            }, () => {
                if (this.state.playerCard && this.state.playerCard.match_history && this.state.playerCard.match_history.length > 0)
                    this.getPlayerAccordian(this.state.playerCard.match_history[0], 0);
            })
        }
    }
    getPlayerDetails = async (itm) => {
        const { isDFSEnable } = this.state;
        let param = {
            ...(isDFSEnable ? {} : { "league_id": this.state.playerDetails.league_id }),
            "player_team_id": itm,
        }
        var api_response_data = this.props.IsNetworkGameContest ? await getPlayerBreakdownNF(param) : await getPlayerBreakdown(param);
        if (api_response_data) {
            this.setState({
                playerDetails: api_response_data,
            })
            if (this.props.isFromComplete) {
                this.setState({
                    playerCard: api_response_data
                })
            }
        }
    }
    extractTeamInfoShort = (teamName) => {
        const teamMatch = teamName.match(/^Team\s*(\d+)/i);
        if (teamMatch) {
            return `T${teamMatch[1]}`;
        }
        return teamName;
    };
    checkPlayerExistInLineup(player) {
        if (this.props.fromFV) { return }
        else {
            var isExist = false
            for (var selectedPlayer of this.props.lineupArr) {
                if (selectedPlayer.player_uid == player.player_uid) {
                    isExist = true
                    break
                }
            }
            return isExist
        }
    }
    PlayerCardHide = () => {
        this.setState({
            showPlayeBreakDown: false,
            playerDetails: {}
        });
    }
    calculatePercentage = (value, total) => {
        let percentage = ((value / total) * 100);
        return percentage.toFixed(2) + '%';
    }
    getPlayerAccordian(item, idx) {
        const { selIds, showPlayeBreakDown } = this.state
        if (showPlayeBreakDown && idx == selIds) {
            this.setState({ selIds: '', showPlayeBreakDown: false })
        }
        else {
            this.getPlayerDetails(item.player_team_id)
            this.setState({ showPlayeBreakDown: true, selectedGame: item, selIds: idx })
        }
    }
    calculateSum = (obj) => {
        return Object.values(obj).reduce((sum, value) => sum + Number(value), 0);
    }
    calculateSumOther = (obj, val) => {
        let sum = Object.values(obj).reduce((sum, value) => sum + Number(value), 0);
        return sum + Number(val)
    }
    calculatePointSum = (obj) => {
        const { playerCard } = this.state;

        if (this.props.isFromComplete && !playerCard) {
            return '--';
        }

        if (this.props.isFromComplete && playerCard) {
            return playerCard.total_score || '--';
        } else {
            if (!obj)
                return '--'
            return obj.reduce((sum, cur) => sum + parseInt(cur.score), 0) || '--';
        }
    }
    calculateAvgPointSum = (obj) => {
        const { playerCard } = this.state;
        if (this.props.isFromComplete && !playerCard)
            return '--';
        if (this.props.isFromComplete && playerCard) {
            return (!playerCard || !playerCard.total_matches || playerCard.total_matches == 0) ? 0 : parseInt(playerCard.total_score / playerCard.total_matches);
        } else {
            if (!obj)
                return '--'
            const count = obj.reduce((sum, cur) => sum + parseInt(cur.score), 0);
            return obj.length == 0 ? 0 : parseInt(count / obj.length) || '--';
        }
    }
    isTeamSelected(teamKey) {
        const { isShowSelection, editTeam, isClone } = this.props;
        const { playerCard, playerParams, SelectedPlayerPosition } = this.state;
        if (!isClone && isShowSelection && editTeam && editTeam != '' && editTeam.lineup_master_id == teamKey && (this.checkPlayerExistInLineup(playerParams) || (SelectedPlayerPosition == 'ALL' && playerParams.player_uid))) {
            return 'selected'
        } else if (isShowSelection && (!editTeam || editTeam == '' && parseInt(playerCard.total_team) + 1)) {
            return ''
        }
    }
    isInTeamNotSelected(teamKey) {
        const { isShowSelection, editTeam, isClone } = this.props;
        const { playerCard, playerParams, SelectedPlayerPosition } = this.state;
        if (!isClone && isShowSelection && editTeam && editTeam != '' && editTeam.lineup_master_id == teamKey && !(this.checkPlayerExistInLineup(playerParams) || (SelectedPlayerPosition == 'ALL' && playerParams.player_uid))) {
            return 'selected'
        } else if (isShowSelection && (!editTeam || editTeam == '' && parseInt(playerCard.total_team) + 1)) {
            return ''
        }
    }
    isSingleSelected() {
        const { playerParams, SelectedPlayerPosition } = this.state;
        return (this.checkPlayerExistInLineup(playerParams) || (SelectedPlayerPosition == 'ALL' && playerParams.player_uid))
    }
    getTeamAbbr() {
        const { playerCard } = this.state;
        if (this.props.isFromComplete) {
            return playerCard.home_id == playerCard.team_id ? playerCard.home : playerCard.away;
        } else {
            return playerCard.team_abbr.slice(0, 3);
        }
    }
    teamSelectedCount(count, flag) {
        const { isShowSelection, editTeam, isFromRoster } = this.props;
        if (isFromRoster && isShowSelection && (!editTeam || editTeam == '') && this.isSingleSelected()) {
            return count + 1;
        } else {
            return count;
        }
    }
    isCompleted = () => {
        if (this.props.teamDetails && this.props.teamDetails.status) {
            return Number(this.props.teamDetails.status) > 0;
        } else {
            return false;
        }
    }

    handleCloseTooltip = () => {
        this.setState({ showTooltip: false });
        setTimeout(() => {
            this.setState({ showTooltip: true });
        }, 500);
    };

    handleDivScroll = () => {
        this.setState({ showTooltip: false });
        setTimeout(() => {
            this.setState({ showTooltip: true });
        }, 500);
    }

    render() {
        const { IsPlayerCardShow, IsPlayerCardHide, addPlayerToLineup, LobyyData, isShowSelection, editTeam, isFromRoster, isClone } = this.props;
        const { playerCard, playerParams, SelectedPlayerPosition, isLoading, showPlayeBreakDown, playerDetails, selIds } = this.state;
        return (
            <Modal
                onHide={IsPlayerCardHide}
                show={IsPlayerCardShow}
                bsSize="large"
                dialogClassName={isResponsiveModule() && window.innerWidth > 550 ? `custom-modal new-player-card-modal overflow-hidden ${isResponsiveModule(1)}` : "modal-full-screen"}
                className="center-modal new-player-card player-card-phase5"
                bsClass={`${isResponsiveModule() ? 'responsive-modal' : ''} modal`}
                backdropClassName='zIndx1050 playercrd-backdrop'>
                <Modal.Body>
                    <div className={`player-card-headeer ${isResponsiveModule(1)} `}>
                        <div className='head-back-name'>
                            <span className='icon-for-back' onClick={IsPlayerCardHide}>
                                {(isResponsiveModule() && window.innerWidth > 550) ?
                                    <i className='icon-close' /> :
                                    <i className='icon-close' />
                                }
                            </span>
                            <span className={`player-info ${isResponsiveModule(1)}`}>{AppLabels.Player_Info}</span>
                        </div>
                        <div className='player-img-details'>
                            <div className='player-info-upper'>
                                <div className='image-player-jersey'>
                                    <span className='plyr-bel-team'>{this.getTeamAbbr()}</span>
                                    <LazyImage src={playerCard.jersey ? Utilities.playerJersyURL(playerCard.jersey) : Images.DEFAULT_USER} alt="" />
                                </div>
                                <div className='player-point-rt'>
                                    <div className='plyr-card'>
                                        <span className='pt-lbl'>{AL.POINTS}</span>
                                        <span className='pt-val'>{this.calculatePointSum(playerCard.match_history)}</span>
                                    </div>
                                    <div className='plyr-card'>
                                        <span className='pt-lbl'>{AL.CREDITS}</span>
                                        <span className='pt-val'>{formatEntryFee(playerCard.salary || 0) || "--"}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className='player-body-bottom' ref={this.playerBodyRef}>
                        <div className='player-stats-box'>
                            <div className='content-wrap-pbox'>
                                <div className='data-blocks'>
                                    <div className='disc-full-name'>
                                        {playerCard.full_name}
                                    </div>
                                </div>
                                <div className='data-blocks'>
                                    <span className='player-info'><span className='bld'>{playerCard.position}</span>{(playerCard.batting_style || playerCard.bowling_style) ? "," : ''} {' '} {(playerCard.batting_style || playerCard.bowling_style) && playerCard.batting_style + "," + " " + playerCard.bowling_style}</span>
                                </div>
                                <div className='data-blocks data-blocks-top'>
                                    <span className='player-info'>{AppLabels.Nationality + " " + (playerCard.nationality || '--')}</span>
                                    <span className='player-separator'></span>
                                    <span className='player-info'>{AppLabels.Born} <span> {playerCard.dob ? <Moment date={playerCard.dob} format='MMM DD, YYYY'></Moment> : '--'}</span></span>
                                </div>
                                <div className='data-blocks'>
                                    {
                                        this.props.playerDetails.lmp && this.props.playerDetails.lmp == 1 && this.props.playerDetails.playing_announce == 0 &&
                                        <span className="player-info last-play"> <span className="playing_indicator"></span> {AppLabels.PLAYED_LAST_MATCH}</span>
                                    }
                                </div>
                            </div>
                        </div>
                        <div className='team-texts-heading'>
                            <Trans>Tour Fantasy Stats</Trans>
                        </div>
                        <div className='player-fantasy-box'>
                            <div className='fantasy-card'>
                                <span className='fantasy-lbl'>{AppLabels.Matches_Played} </span>
                                <span className='fantasy-val'>
                                    {(this.props.isFromComplete ? (playerCard && playerCard.total_matches ? playerCard.total_matches : '--') : (playerCard && playerCard.match_history) ? playerCard.match_history.length : '--')}
                                </span>
                            </div>
                            <div className='sp-line-mid' />
                            <div className='fantasy-card'>
                                <span className='fantasy-lbl'>{AppLabels.Avg_Points}</span>
                                <span className='fantasy-val'>{this.calculateAvgPointSum(playerCard.match_history)}</span>
                            </div>
                            {AppSelectedSport == '7' && AppSelectedSport == '7' && LobyyData && (_isUndefined(LobyyData.match_list) || LobyyData.match_list && LobyyData.match_list.length == 1) && <div className='sp-line-mid' />}
                            <div className='fantasy-card'>
                                {AppSelectedSport == '7' && AppSelectedSport == '7' && LobyyData && (_isUndefined(LobyyData.match_list) || LobyyData.match_list && LobyyData.match_list.length == 1) && <>
                                    {this.state.showTooltip ? (
                                        <span className='fantasy-lbl'>
                                            <LazyImage src={Images.DREAM_TEAM_IC} />
                                            <Trans>{AppLabels.DREAM_TEAM}</Trans>
                                            <OverlayTrigger trigger='click' placement="left" rootClose overlay={
                                                <Tooltip id="tooltip" className="tooltip-plycard">
                                                    <Trans>Dream team details</Trans>
                                                </Tooltip>
                                            }>
                                                <i className='icon-ic-info' />
                                            </OverlayTrigger>
                                        </span>
                                    ) : (
                                         <span className='fantasy-lbl'>
                                            <LazyImage src={Images.DREAM_TEAM_IC} />
                                            <Trans>{AppLabels.DREAM_TEAM}</Trans>
                                                <i className='icon-ic-info' />
                                        </span>
                                    )}
                                    {/* <span className='fantasy-lbl'>
                                    <LazyImage src={Images.DREAM_TEAM_IC} />
                                    <Trans>{AppLabels.DREAM_TEAM}</Trans>
                                          <OverlayTrigger trigger='click' placement="left" rootClose overlay={
                                            <Tooltip id="tooltip" className="tooltip-plycard">
                                                <Trans>Dream team details</Trans>
                                            </Tooltip>
                                        }>
                                            <i className='icon-ic-info' />
                                        </OverlayTrigger>
                                        
                                    </span> */}
                                    <span className='fantasy-val'><Trans>
                                        {parseFloat(playerCard.percentage_dt) % 1 !== 0
                                            ? parseFloat(playerCard.percentage_dt).toFixed(1)
                                            : parseInt(playerCard.percentage_dt).toFixed(0)}
                                        <span className='prtxt'>%</span></Trans></span>
                                </>}
                            </div>
                        </div>
                        {
                            !isLoading &&
                            <>
                                {playerCard.team_data && !_isEmpty(playerCard.team_data) ?
                                    <>
                                        <div className='team-texts-heading'>
                                            {AppLabels.In_My_Teams}
                                        </div>
                                        <div className='player-teams-joined'>
                                            <div className='player-teams-joined-cl'>
                                                {_Map(Object.keys(playerCard.team_data), (itm, idx) => {
                                                    if (this.isInTeamNotSelected(itm)) {
                                                        return;
                                                    }
                                                    return (<div className={`team-item ${this.isTeamSelected(itm)}`}>{this.isTeamSelected(itm) ? <>{AppLabels.Current + " " + AppLabels.Team}</> :
                                                        <>
                                                            {this.extractTeamInfoShort(playerCard.team_data[itm])}
                                                        </>

                                                    }</div>)
                                                })}
                                                {isShowSelection && isFromRoster && ((!editTeam || editTeam == '' && playerCard.total_team) || isClone) && <div className={`team-item-new ${this.isSingleSelected() ? "selected" : ""}`}>
                                                    {this.isSingleSelected() ? (AppLabels.Current + " " + AppLabels.Team) : ""}
                                                </div>}
                                            </div>
                                        </div>
                                    </>
                                    : <>

                                        {(isShowSelection && isFromRoster && !this.isCompleted()) &&
                                            <div className='team-texts-heading'>
                                                {AppLabels.In_My_Teams}
                                            </div>}
                                        {(isShowSelection && isFromRoster && !this.isCompleted() && ((!editTeam || editTeam == '') || isClone)) ?
                                            <div className='player-teams-joined'>
                                                <div className='player-teams-joined-cl'>
                                                    <div className={`team-item-txt ${this.isSingleSelected() ? "selected" : ""}`}>
                                                        {this.isSingleSelected() ? <div className='team-item selected'>{AppLabels.Current + " " + AppLabels.Team}</div>
                                                            :
                                                            <><Trans>You’ve not added this player in any team</Trans></>
                                                        }
                                                    </div>
                                                </div>
                                            </div>
                                            : ''
                                        }
                                        {(isShowSelection && isFromRoster && !this.isCompleted() && editTeam && !isClone && _isEmpty(playerCard.team_data)) ?
                                            <div className='player-teams-joined'>
                                                <div className='player-teams-joined-cl'>
                                                    <div className={`team-item-txt ${this.isSingleSelected() ? "selected" : ""}`}>
                                                        {this.isSingleSelected() ? <div className='team-item selected'>{AppLabels.Current + " " + AppLabels.Team}</div>
                                                            :
                                                            <><Trans>You’ve not added this player in any team</Trans></>
                                                        }
                                                    </div>
                                                </div>
                                            </div>
                                            : ''
                                        }
                                    </>
                                }
                                <div className={`team-texts-heading ${this.isCompleted() ? ' mt15' : ''}`}><Trans>Matchwise Fantasy Stats</Trans></div>
                                <div className={`player-card-data-container ${this.props.isFromComplete ? 'completed' : ''}`}>
                                    {this.props.isFromComplete ?
                                        <div className="match-list-v">
                                            <div className='match-item   ext-hfix'>
                                                {
                                                    <>
                                                        <div className='points-break-wrap'>
                                                            <div className="player-self-detail">
                                                                {AppLabels.Points_Breakdown}
                                                            </div>
                                                        </div>
                                                        <div className="break-down-h item-title">
                                                            <div className="item-n max">{AppLabels.EVENT}</div>
                                                            <div className="item-n">{AppLabels.POINTS}</div>
                                                            <div className="item-n">{AppLabels.ACTUAL}</div>
                                                        </div>
                                                        {_Map(Object.keys(playerDetails.break_down || {}), (key) => {
                                                            return (
                                                                <>
                                                                    {
                                                                        _Map(playerDetails.break_down[key], (item) => {
                                                                            return (
                                                                                <div key={item.name} className="break-down-h sub">
                                                                                    <div className="item-n max">{item.name}</div>
                                                                                    <div className="item-n">{item.points}</div>
                                                                                    <div className="item-n">{item.score}</div>
                                                                                </div>
                                                                            )
                                                                        })
                                                                    }
                                                                </>
                                                            )
                                                        })}
                                                        <div className="break-down-h total-ptss">
                                                            <div className="item-n max">{AppLabels.TOTAL}</div>
                                                            <div className="item-n"></div>
                                                            <div className="item-n">{playerDetails.score}</div>
                                                        </div>
                                                    </>
                                                }
                                            </div>
                                        </div> :
                                        <div className="match-list-v">
                                            {
                                                (playerCard.match_history && playerCard.match_history.length > 0)
                                                    ?
                                                    <>
                                                        {
                                                            _Map(playerCard.match_history, (item, idx) => {
                                                                let pushID = ''
                                                                if (item.is_tour_game != 1 && playerCard.player_id == item.home_id) {
                                                                    pushID.push(item.away)
                                                                }
                                                                else if (item.is_tour_game != 1 && playerCard.player_id == item.away_id) {
                                                                    pushID.push(item.home)
                                                                }
                                                                return (
                                                                    <div onClick={() => { this.getPlayerAccordian(item, idx) }} key={item.season_game_uid}
                                                                        {...{
                                                                            className: `match-item ${item.is_tour_game == 1 ? 'is_tour_game' : ''} ${playerParams.sports_id == SportsIDs.tennis ? 'tennis' : ''} ${showPlayeBreakDown && selIds == idx && 'ext-hfix'}`
                                                                        }}>
                                                                        {
                                                                            item.is_tour_game == 1 ?
                                                                                <>
                                                                                    {
                                                                                        playerParams.sports_id == SportsIDs.tennis ?
                                                                                            <>
                                                                                                <div className="tennis-d-flex">
                                                                                                    <div className="item-sec">
                                                                                                        <div className="name-h4">
                                                                                                            <div className={"team_name active"}>{item.tournament_name}</div>
                                                                                                        </div>
                                                                                                        <span>
                                                                                                            {AppLabels.VS} {item.away} | <MomentDateComponent data={{ date: item.scheduled_date, format: "DD MMM, YYYY" }} /></span>
                                                                                                    </div>
                                                                                                    <div className="is-tour-game-bottom">
                                                                                                        {SportsIDs.tennis ? <div className="item-sec small"><div className="name-h4">{item.match_points || 0}</div><span className='name-h4-tennis'>{CommonLabels.MATCH_POINTS_TXT}</span></div> : <div className="item-sec small"><div className="name-h4">{item.total_score || 0}</div><span>{CommonLabels.POINTS_TXT}</span></div>
                                                                                                        }
                                                                                                        <div className="item-sec small"><div className="name-h4">{item.winner == '1' ? AppLabels.WON : CommonLabels.LOST_TXT}</div><span>{AppLabels.RESULT}</span></div>
                                                                                                    </div>
                                                                                                </div>
                                                                                                <TennisScoreBottom item={item} player_id={playerCard.player_id} />
                                                                                            </>
                                                                                            :
                                                                                            <>
                                                                                                <div className="item-sec">
                                                                                                    <div className="name-h4">
                                                                                                        <div className={"team_name active"}>{item.tournament_name}</div>
                                                                                                    </div>
                                                                                                    <span><MomentDateComponent data={{ date: item.scheduled_date, format: "MMMM DD, YYYY" }} /></span>
                                                                                                </div>
                                                                                                <div className="is-tour-game-bottom">
                                                                                                    <div className="item-sec small"><div className="name-h4">{item.score || 0}</div><span>{AppLabels.POINTS}</span></div>
                                                                                                    <div className="item-sec small"><div className="name-h4">{item.f_position ? addOrdinalSuffix(item.f_position) : 0}</div><span>{CommonLabels.RACE}</span></div>
                                                                                                    <div className="item-sec small"><div className="name-h4">{item.q3_position ? addOrdinalSuffix(item.q3_position) : 0}</div><span>{CommonLabels.QUALIFIER}</span></div>
                                                                                                    <div className="item-sec track_svg">
                                                                                                        <LazyImage src={Images[item.track_name.replaceAll(' ', '_').toUpperCase()] || Images.TRACK_SVG} alt="" />
                                                                                                        <span className="track_svg_caption">{this.calculatePercentage(item.f_laps, item.f_total_laps)}</span>
                                                                                                    </div>
                                                                                                </div>
                                                                                            </>
                                                                                    }
                                                                                </>
                                                                                :
                                                                                <div className='pyrup-info'>
                                                                                    <div className='itm-cont'>
                                                                                        <div className="item-sec">
                                                                                            <div className="name-h4">
                                                                                                <div className="vs-txt">{AppLabels.VERSES}{' '}</div>
                                                                                                <div className={"team-txt "}>{playerCard.team_id == item.home_id ? item.away : playerCard.team_id == item.away_id ? item.home : item.away}</div>
                                                                                                {item.is_dt == 1 && <LazyImage src={Images.IC_START_BULK} className='star-im' alt='' />}
                                                                                            </div>
                                                                                            <div className='time-wrap'><MomentDateComponent data={{ date: item.scheduled_date, format: "DD MMM YYYY" }} />
                                                                                                {!_isEmpty(item.toss) && JSON.parse(item.toss) &&
                                                                                                    <div className='dot-match-crd' />}
                                                                                                {!_isEmpty(item.toss) && <span className='matchwise-elected-text'>
                                                                                                    {JSON.parse(item.toss) && JSON.parse(item.toss).text}
                                                                                                </span>}
                                                                                            </div>
                                                                                        </div>
                                                                                        <span>{showPlayeBreakDown && selIds == idx ? <i className='ic-gapr icon-arrow-up-fill' /> : <i className='ic-gapr icon-arrow-down-fill' />}</span>
                                                                                    </div>
                                                                                    <div className='stats-cont'>
                                                                                        <div className='btm-stats stcl-first'>
                                                                                            <span className='sts-heading'>{AppLabels.Sel_By}</span>
                                                                                            <span className='sts-txts'>{playerCard.sel_percentage ? parseFloat(playerCard.sel_percentage[item.collection_master_id] || 0).toFixed(2) : '0'}%</span>
                                                                                        </div>
                                                                                        <div className='btm-stats'>
                                                                                            <span className='sts-heading'> {AppLabels.POINTS_TXT}</span>
                                                                                            {<span className='sts-txts'>{item.score} {item.is_dt == "1" && LobyyData && (_isUndefined(LobyyData.match_list) || LobyyData.match_list && LobyyData.match_list.length == 1) && <LazyImage src={Images.DREAM_TEAM_IC} />}</span>}
                                                                                        </div>
                                                                                        <div className='btm-stats stcl-last'>
                                                                                            <span className='sts-heading'>{AL.CREDITS}</span>
                                                                                            <span className='sts-txts'>{playerCard.salary}</span>
                                                                                        </div>
                                                                                    </div>
                                                                                    {AppSelectedSport == SportsIDs.cricket && <div className='stats-cont btm-second-stats'>
                                                                                        {AppSelectedSport == SportsIDs.cricket && item.final_break_down && JSON.parse(item.final_break_down).total &&
                                                                                            <div className='btm-stats stcl-first'>
                                                                                                <span className='sts-heading'>{AppLabels.Bowling_Points}</span>
                                                                                                <span className='sts-txts'>{!_isUndefined(JSON.parse(item.final_break_down).total.bowling) ? this.calculateSum(JSON.parse(item.final_break_down).total.bowling) : '--'}</span>
                                                                                            </div>}
                                                                                        {AppSelectedSport == SportsIDs.cricket && item.final_break_down && JSON.parse(item.final_break_down).total &&
                                                                                            <div className='btm-stats'>
                                                                                                <span className='sts-heading'>{AppLabels.Batting_Points}</span>
                                                                                                <span className='sts-txts'>{JSON.parse(item.final_break_down).total && JSON.parse(item.final_break_down).total.batting ? this.calculateSum(JSON.parse(item.final_break_down).total.batting) : '--'}</span>
                                                                                            </div>
                                                                                        }
                                                                                        <div className='btm-stats stcl-last'>
                                                                                            <span className='sts-heading'>{AppLabels.OTHER_TEXT}</span>
                                                                                            <span className='sts-txts'>{JSON.parse(item.final_break_down).total && JSON.parse(item.final_break_down).total.fielding ? this.calculateSumOther(JSON.parse(item.final_break_down).total.fielding, JSON.parse(item.final_break_down).total.starting_points) : '--'}</span>
                                                                                        </div>
                                                                                    </div>}
                                                                                </div>
                                                                        }
                                                                        {showPlayeBreakDown && selIds == idx &&
                                                                            <>
                                                                                <div className='points-break-wrap'>
                                                                                    <div className="player-self-detail">
                                                                                        {AppLabels.Points_Breakdown}
                                                                                    </div>
                                                                                </div>
                                                                                <div className="break-down-h item-title">
                                                                                    <div className="item-n max">{AppLabels.EVENT}</div>
                                                                                    <div className="item-n">{AppLabels.POINTS}</div>
                                                                                    <div className="item-n">{AppLabels.ACTUAL}</div>
                                                                                </div>
                                                                                {_Map(Object.keys(playerDetails.break_down || {}), (key) => {
                                                                                    return (
                                                                                        <>
                                                                                            {
                                                                                                _Map(playerDetails.break_down[key], (item) => {
                                                                                                    return (
                                                                                                        <div key={item.name} className="break-down-h sub">
                                                                                                            <div className="item-n max">{item.name}</div>
                                                                                                            <div className="item-n">{item.points}</div>
                                                                                                            <div className="item-n">{formatEntryFee(item.score)}</div>
                                                                                                        </div>
                                                                                                    )
                                                                                                })
                                                                                            }
                                                                                        </>
                                                                                    )
                                                                                })}
                                                                                <div className="break-down-h total-ptss">
                                                                                    <div className="item-n max">{AppLabels.TOTAL}</div>
                                                                                    <div className="item-n"></div>
                                                                                    <div className="item-n">{playerDetails.score}</div>
                                                                                </div>
                                                                            </>
                                                                        }
                                                                    </div>
                                                                )
                                                            })
                                                        }
                                                    </>
                                                    :
                                                    <div className="no-data-container player-card">
                                                        <LazyImage alt="" src={Images.NODATA_IMG} />
                                                        <h3><Trans>Data is unavailable at the moment</Trans></h3>
                                                    </div>
                                            }
                                            {
                                                playerCard.match_history && playerCard.match_history.length > 0 &&
                                                LobyyData && (_isUndefined(LobyyData.match_list) || LobyyData.match_list && LobyyData.match_list.length == 1) && AppSelectedSport == '7' && <div className='pyr-d11-icon'>
                                                    <LazyImage src={Images.DREAM_TEAM_IC} />
                                                    <span className='d11-txt'>{AppLabels.DREAM_TEAM}</span>
                                                </div>}
                                        </div>
                                    }
                                </div>
                            </>
                        }
                    </div>
                    {addPlayerToLineup && !this.props.isFromBench && !this.props.fromFV &&
                        <div className='btn-wrap-pcrd'>
                            <div className={`remove-add-btn ${this.checkPlayerExistInLineup(playerParams) || (SelectedPlayerPosition == 'ALL' && playerParams.player_uid) ? " remove-btn " : ' add-wfx '}`} onClick={(e) => addPlayerToLineup(playerParams)}>
                                {this.checkPlayerExistInLineup(playerParams) || (SelectedPlayerPosition == 'ALL' && playerParams.player_uid) ? AppLabels.Remove_From_Team : AppLabels.Add_To_Team}
                            </div>
                        </div>
                    }
                </Modal.Body>
            </Modal>
        );
    }
}
export default NewPlayerCard
const TennisScoreBottom = ({ player_id, item }) => {
    const awayTeam = (obj) => {
        const originalNumber = obj;
        const integerPart = Math.floor(originalNumber);
        const decimalPart = originalNumber - integerPart;
        const formattedNumber = `${integerPart}(${Math.round(decimalPart * 10)})`;
        return decimalPart > 0 ? formattedNumber : originalNumber
    }
    const score = JSON.parse(item.score)
    return (
        <div className="tennis-bottom">
            <span className="lbl-txt">{CommonLabels.ROUND_TXT} -</span>
            {player_id == item.home_id ?
                _Map(score[item.home_id], (obj, i) => {
                    return (
                        <>
                            {SportsIDs.tennis ?
                                (obj > 0 || score[item.away_id][i] > 0) &&
                                <span key={i} className='val-txt'>{`${awayTeam(obj)}-${awayTeam(score[item.away_id][i])}`}</span>
                                : <span key={i} className='val-txt'>{`${obj}-${score[item.away_id][i]}`}</span>}
                        </>
                    )
                })
                :
                _Map(score[item.away_id], (obj, i) => {
                    return (
                        <>
                            {SportsIDs.tennis ?
                                (obj > 0 || score[item.home_id][i] > 0) &&
                                <span key={i} className='val-txt'>{`${awayTeam(obj)}-${awayTeam(score[item.home_id][i])}`}</span>
                                :
                                <span key={i} className='val-txt'>{`${obj}-${score[item.home_id][i]}`}</span>
                            }
                        </>
                    )
                })
            }
        </div>
    )
}