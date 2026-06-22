import React, { Component } from 'react';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import Images from '../../components/images';
import { Utilities, _Map, _isEmpty, _isNull, _isUndefined, isResponsiveModule } from '../../Utilities/Utilities';
import { AL } from "../../helper/AppLabels";
import { CommonLabels } from '../../helper/AppLabels';
import { MomentDateComponent } from "../CustomComponent";
import CountdownTimer from '../../views/CountDownTimer';
import { ParticipantsModal, PickemStats } from 'Modals';
import PTScoreSelModalInside from './PTScoreSelModalInside';
import { SportsIDs } from "../../JsonFiles";
import { Trans } from 'react-i18next';
import LazyImage from 'LazyImage';
import ls from 'local-storage';
import WSManager from 'WSHelper/WSManager';
class PTTourQueList extends Component {
    constructor(props) {
        super(props)

        this.state = {
            showParticipants: false,
            participantsData: '',
            statsModal: false,
            SelectedFixture: {}
        }
    }
    PickedPercentage = (picked, total) => {
        let pickedPer = picked == 0 ? 0 : ((picked / total) * 100).toFixed(2);
        let checkpickedPer = (pickedPer % 1) == 0 ? Math.floor(pickedPer) : pickedPer;
        pickedPer = Math.round(checkpickedPer);
        return pickedPer;
    }
    callJsonParse = (data) => {
        try {
            return JSON.parse(data)
        } catch {
            return data
        }
    }
    showLiveMsg = () => {
        Utilities.showToast(AL.YOU_CANNOT_UPDATE_THE_SELECTION_NOW, 2000);
    }
    showParticipantsModal = (item) => {
        if (WSManager.loggedIn()) {
            if (item.total_season_count && item.total_season_count > 0) {
                this.setState({ showParticipants: !this.state.showParticipants, participantsData: item })
            } else {
                Utilities.showToast(CommonLabels.NO_PARTICIPATION_TEXT, 2000);
            }
        } else {
            setTimeout(() => {
                this.props.history.push({ pathname: '/signup' })
                Utilities.showToast(AL.Please_Login_Signup_First, 3000);
            }, 10);
        }
    }
    statsOpen = () => {
        if (WSManager.loggedIn()) {
            this.setState({ statsModal: true })
        } else {
            setTimeout(() => {
                this.props.history.push({ pathname: '/signup' })
                Utilities.showToast(AL.Please_Login_Signup_First, 3000);
            }, 10);
        }
    }
    statsClose = () => {
        this.setState({ statsModal: false })
    }
    handlePerfectScore = (data) => {
        try {
            return JSON.parse(data)
        }
        catch {
            return data
        }
    }
    isCorrectMargin = (Item, winResult, winMargin, key = null) => {
        try {
            if (!Item.team_id) return '';
            const teamId = winResult.team_id;
            if (!winMargin[teamId]) return '';
            const predictions = winMargin[teamId];
            if (_isEmpty(winResult)) return '';
            if (!winResult.option_id || winResult.option_id.length === 0) return 'panding';
            if (winResult.option_id.length > 0 && Item.team_id !== winResult.team_id) return 'loss';
            let allOptionsMatch = true;
            winResult.option_id.forEach(optionId => {
                const pointObject = winResult.point.find(p => p.option_id === optionId);
                const point = pointObject ? pointObject.point : undefined;
                const match = predictions.find(prediction => prediction.point === point);
                if (!match) {
                    allOptionsMatch = false;
                }
            });
            if (allOptionsMatch) {
                return 'won';
            } else {
                return 'loss';
            }
        } catch (error) {
            return '';
        }
    }
    wicketRunOption = (toss_data, obj, SelectedFixture, value) => {
        if (!_isNull(toss_data)) {
            if (obj.team_id == toss_data.winner) {
                if (toss_data.decision == "1") {
                    return (
                        <>
                            <Trans
                                i18nKey="runText"
                                values={{ run: obj.run }}
                            />
                            {value == "2" && <span>{Number(obj.point) > 0 ? '+' : ''}{obj.point}</span>}
                        </>
                    );
                } else if (toss_data.decision == "2") {
                    return (
                        <>
                            <Trans
                                i18nKey="wicketText"
                                values={{ wicket: obj.wicket }}
                            />
                            {value == "2" && <span>{Number(obj.point) > 0 ? '+' : ''}{obj.point}</span>}
                        </>
                    );
                }
            } else {
                if (toss_data.decision == "1") {
                    return (
                        <>
                            <Trans
                                i18nKey="wicketText"
                                values={{ wicket: obj.wicket }}
                            />
                            {value == "2" && <span>{Number(obj.point) > 0 ? '+' : ''}{obj.point}</span>}
                        </>
                    );
                } else if (toss_data.decision == "2") {
                    return (
                        <>
                            <Trans
                                i18nKey="runText"
                                values={{ run: obj.run }}
                            />
                            {value == "2" && <span>{Number(obj.point) > 0 ? '+' : ''}{obj.point}</span>}
                        </>
                    );
                }
            }
        } else {
            return (
                <>
                    <Trans
                        i18nKey="winMarginItem"
                        values={{
                            team_name: SelectedFixture.team,
                            run: obj.run,
                            wicket: obj.wicket,
                        }}
                    />
                    <span>{Number(obj.point) > 0 ? '+' : ''}{obj.point}</span>
                </>
            );
        }
    };
    wicketRunOptionComp = (toss_data, obj, item) => {
        if (!_isNull(toss_data)) {
            if (obj.team_id == toss_data.winner) {
                if (toss_data.decision == "1") {
                    return (
                        <>
                            <Trans
                                i18nKey="runText"
                                values={{ run: obj.run }}
                            />
                        </>
                    );
                } else if (toss_data.decision == "2") {
                    return (
                        <>
                            <Trans
                                i18nKey="wicketText"
                                values={{ wicket: obj.wicket }}
                            />
                        </>
                    );
                }
            } else {
                if (toss_data.decision == "1") {
                    return (
                        <>
                            <Trans
                                i18nKey="wicketText"
                                values={{ wicket: obj.wicket }}
                            />
                        </>
                    );
                } else if (toss_data.decision == "2") {
                    return (
                        <>
                            <Trans
                                i18nKey="runText"
                                values={{ run: obj.run }}
                            />
                        </>
                    );
                }
            }
        }
    };
    wicketRunOptionAns = (item, data) => {
        if (data.team_id == item.home_id) {
            return data.type == "run" ? (
                <Trans i18nKey="runTextWinner"
                    values={{
                        team_name: item.home,
                        run: data.value
                    }} />
            ) : (
                <Trans i18nKey="wicketTextWinner"
                    values={{
                        team_name: item.home,
                        wicket: data.value
                    }} />
            );
        } else if (data.team_id == item.away_id) {
            return data.type == "run" ? (
                <Trans i18nKey="runTextWinner"
                    values={{
                        team_name: item.away,
                        run: data.value
                    }} />
            ) : (
                <Trans i18nKey="wicketTextWinner"
                    values={{
                        team_name: item.away,
                        wicket: data.value
                    }} />
            );
        }
    };
    render() {
        const { showParticipants, participantsData, statsModal } = this.state;
        const { item, isFor, detail, selectedawayScore, selectedhomeScore, activeSeasonId, scorePredictFor, ScoreModalProps, handlePredictFixture, SelectedFixture, handleSubmitMargin, handleBooster, idx, fxlength} = this.props
        if (isFor == 'comp') {
            item['is_correct'] = item.team_id && item.team_id != '' && item.winning_team_id == item.team_id ? 1 : 0
        }
        let ScoreData = this.callJsonParse(item.score_data)
        let winGoal = Utilities.getMasterData().pickem_win_goal
        let winGoalDiff = Utilities.getMasterData().pickem_win_goal_diff
        let winOnly = Utilities.getMasterData().pickem_win_only
        const win_margin = this.handlePerfectScore(item.win_margin)
        const win_result = this.handlePerfectScore(item.win_result)
        const toss_data = this.handlePerfectScore(item.toss_data)
        const shouldBe = fxlength <= 3 ? 3 : Math.floor(fxlength / 3)
        return (
            <div className={`pickem-fixture-item ${(!(detail.data_type == 1 && ls.get("selectedSports") != SportsIDs.soccer) && ls.get("selectedSports") != SportsIDs.tennis &&
                ls.get("selectedSports") != SportsIDs.cricket && detail.is_predict_margin != "1" && detail.is_score_predict != "1") ? " pickem-fixture-item-draw" : ""} ${(fxlength - shouldBe) == idx ? ' last-item' : ''} ${detail.is_predict_margin == '1' && _isEmpty(win_margin) ? 'is-disabled' : ''} ${isResponsiveModule(1)} ${!_isEmpty(SelectedFixture) && (SelectedFixture.season_id == item.season_id) ? 'item-hover' : ''} ${(item.team_id && detail.is_predict_margin == '1') && isFor == 'upc' ? "active_card_open" : ''} ${activeSeasonId == item.season_id ? 'pickem-prediction-selected' : ''} ${detail.is_score_predict && detail.is_score_predict == 1 && isFor == 'comp' ? (!_isUndefined(item.team_id) ? '' : 'not-attempt-card') : ''}
            ${(!item.team_id) && Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') > Utilities.getFormatedDateTime(Utilities.getUtcToLocal(item.scheduled_date), 'YYYY-MM-DD HH:mm ') ? 'is-not-attend is-not-attend-predict ' : ''}
            `}>
                {
                    isFor != 'live' && isFor != 'comp' &&
                    <div className="countdown-timer-view">
                        {
                            (isFor == 'upc' && detail.data_type != '1') &&
                            <i className='icon-stats-chart icn-stats' onClick={() => this.statsOpen(item)} />
                        }
                        {
                            Utilities.showCountDown({ game_starts_in: item.game_starts_in })
                                ?
                                <div className={"countdown-timer-section" + (isFor == 'upc' ? ` predict-timer-view ${(WSManager.loggedIn() && !(detail.data_type == 1 && ls.get("selectedSports") != SportsIDs.soccer) && ls.get("selectedSports") != SportsIDs.tennis &&
                                    ls.get("selectedSports") != SportsIDs.cricket && detail.is_predict_margin != "1" && detail.is_score_predict != "1") ? " draw-case-timer" : ''} ${(detail.is_score_predict == 1 || detail.is_set_prediction == 1) ? " predict-timer-view-score" : ""} ${((detail.is_score_predict == 1 || detail.is_set_prediction == 1) && (isFor == "upc" && item.home_predict >= "0" && item.away_predict >= "0")) ? " predict-timer-view-score-picked" : ""} ${item.game_starts_in ? 'time-bdr' : ''}` : '')}>
                                    {
                                        item.game_starts_in && <CountdownTimer
                                            timerCallback={this.props.timerCallback}
                                            deadlineTimeStamp={item.game_starts_in} />
                                    }
                                </div>
                                :
                                <div className={"timer-section" + (isFor == 'upc' ? ` predict-timer-view ${(WSManager.loggedIn() && !(detail.data_type == 1 && ls.get("selectedSports") != SportsIDs.soccer) && ls.get("selectedSports") != SportsIDs.tennis &&
                                    ls.get("selectedSports") != SportsIDs.cricket && detail.is_predict_margin != "1" && detail.is_score_predict != "1") ? " draw-case-timer" : ''} ${(detail.is_score_predict == 1 || detail.is_set_prediction == 1) ? " predict-timer-view-score" : ""} ${((detail.is_score_predict == 1 || detail.is_set_prediction == 1) && (isFor == "upc" && item.home_predict >= "0" && item.away_predict >= "0")) ? " predict-timer-view-score-picked" : ""}` : '')}>
                                    <MomentDateComponent data={{ date: item.scheduled_date, format: "MMM D - hh:mm A " }} />
                                </div>
                        }
                    </div>
                }
                {
                    isFor == 'live' &&
                    <div className={`countdown-timer-view predict-timer-view-participants ${(WSManager.loggedIn() && !(detail.data_type == 1 && ls.get("selectedSports") != SportsIDs.soccer) && ls.get("selectedSports") != SportsIDs.tennis &&
                        ls.get("selectedSports") != SportsIDs.cricket && detail.is_predict_margin != "1" && detail.is_score_predict != "1") ? " draw-case-timer" : ''} ${(detail.is_score_predict == 1 || detail.is_set_prediction == 1) ? " predict-timer-view-score" : ""}`}>
                        <div className="timer-section text-center ttl-par justify-content-between">
                            <a className={item.total_season_count && item.total_season_count > 0 && (detail.is_score_predict == 0 && detail.is_set_prediction == "0") ? "anker-tg-view" : ""}
                                href
                                onClick={item.total_season_count && item.total_season_count > 0 && (detail.is_score_predict == 0 && detail.is_set_prediction == "0") ? () => this.showParticipantsModal(item) : ''}
                            >
                                {item.total_season_count ? item.total_season_count : 0}{' '}{AL.PARTICIPANTS}
                            </a>
                        </div>
                    </div>
                }
                <div className="countdown-timer-view">
                    {
                        isFor == 'comp' &&
                        <>
                            {
                                item.status == 4 ?
                                    <div className={`countdown-timer-section text-uppercase predict-timer-view  ${(detail.is_score_predict == 1 || detail.is_set_prediction == 1) ? " predict-timer-view-score-comp-cancel" : ""} ${(WSManager.loggedIn() && !(detail.data_type == 1 && ls.get("selectedSports") != SportsIDs.soccer) && ls.get("selectedSports") != SportsIDs.tennis &&
                                        ls.get("selectedSports") != SportsIDs.cricket && detail.is_predict_margin != "1" && detail.is_score_predict != "1") ? " draw-case-timer" : ''}`}>
                                        <Trans>Cancelled</Trans>
                                    </div>
                                    :
                                    <>
                                        {
                                            <div className=" comp-timer-section">
                                                <div className={`com-timer-view text-uppercase predict-timer-view  ${WSManager.loggedIn() && (detail.is_score_predict == 1 || detail.is_set_prediction == 1) ? " predict-timer-view-score-comp" : ""} ${(WSManager.loggedIn() && !(detail.data_type == 1 && ls.get("selectedSports") != SportsIDs.soccer) && ls.get("selectedSports") != SportsIDs.tennis &&
                                                    ls.get("selectedSports") != SportsIDs.cricket && detail.is_predict_margin != "1" && detail.is_score_predict != "1") ? " draw-case-timer" : ''}`}><MomentDateComponent data={{ date: item.scheduled_date, format: "MMM D - hh:mm A " }} /></div>
                                                {
                                                    detail.is_score_predict && detail.is_score_predict == 1 ?
                                                        <OverlayTrigger rootClose trigger={['click']} placement="left" overlay={
                                                            <Tooltip id="tooltip" className="tooltip-featured">
                                                                {detail.is_score_predict && detail.is_score_predict == 1 && parseInt(item.score) != 0 ? "+" : ""}
                                                                {
                                                                    (item.is_booster == 1 ? Number(item.score) / 2 : Number(item.score)) == parseInt(winGoal) ?
                                                                        (item.is_booster == 1 ? Number(item.score) / 2 : Number(item.score)) + ' ' + AL.COMPLTED_TOOLTIP_TEXT1 :
                                                                        (item.is_booster == 1 ? Number(item.score) / 2 : Number(item.score)) == parseInt(winGoalDiff) ?
                                                                            (item.is_booster == 1 ? Number(item.score) / 2 : Number(item.score)) + ' ' + AL.COMPLTED_TOOLTIP_TEXT2 :
                                                                            (item.is_booster == 1 ? Number(item.score) / 2 : Number(item.score)) == parseInt(winOnly) ?
                                                                                (item.is_booster == 1 ? Number(item.score) / 2 : Number(item.score)) + ' ' + AL.COMPLTED_TOOLTIP_TEXT3 :
                                                                                Number(item.score) == 0 ?
                                                                                    AL.COMPLTED_TOOLTIP_TEXT4 : ""
                                                                }
                                                            </Tooltip>
                                                        }>
                                                            <div className={`pts-score pts-score-view  ${(item.is_correct == 1 && item.score > 0) ? ' succ ' : (item.is_correct == 0 || item.score == 0) ? ' dan ' : ' dan '} ${!item.team_id ? 'zero-point' : ''}`}>
                                                                {
                                                                    (item.is_booster == 1 && item.is_correct == 1 && item.score > 0) ?
                                                                        <>
                                                                            <span className="pt-ori-score">{item.score > 0 && "+"}{Number(item.score) / 2}</span>{" "}
                                                                            {item.score > 0 && "+"}{Number(item.score) || 0}
                                                                        </>
                                                                        :
                                                                        <>{item.score > 0 && "+"}{Number(item.score) || 0}</>
                                                                }
                                                                {" "}
                                                            </div>
                                                        </OverlayTrigger>
                                                        :
                                                        <>
                                                            {
                                                                detail.is_predict_margin == '1' ?
                                                                    <div className={`pts-score pts-score-view ${item.score == 0 ? " loss" : ''} + ${this.isCorrectMargin(item, win_result, win_margin)}`}>
                                                                        <div className="icon-info pts-info-icn">
                                                                            <div className="pts-info-body">
                                                                            </div>
                                                                        </div>
                                                                        {
                                                                            (item.is_booster == 1 && item.is_correct == 1 && item.score > 0) ?
                                                                                <>
                                                                                    <span className="pt-ori-score">{item.score > 0 && "+"}{Number(item.score) / 2}</span>{" "}
                                                                                    {item.score > 0 && "+"}{Number(item.score) || 0}
                                                                                </>
                                                                                :
                                                                                <>{item.score > 0 && "+"}{Number(item.score) || 0}</>
                                                                        }
                                                                    </div>
                                                                    :
                                                                    <div className={`pts-score pts-score-view Anml ${(item.is_correct == 1 && item.score > 0) ? 'succ' : (item.score < 0) ? "dan" : (item.is_correct == 0 || item.score == 0) ? ' zero-color-change ' : 'dan'} ${!item.team_id ? 'zero-point' : ''}`}>
                                                                        {
                                                                            (item.is_booster == 1 && item.is_correct == 1 && item.score > 0) ?
                                                                                <>
                                                                                    <span className="pt-ori-score">{item.score > 0 && "+"}{Number(item.score) / 2}</span>{" "}
                                                                                    {item.score > 0 && "+"}{Number(item.score) || 0}
                                                                                </>
                                                                                :
                                                                                <>{item.score > 0 && "+"}{Number(item.score) || 0}</>
                                                                        }
                                                                    </div>
                                                            }
                                                        </>
                                                }
                                            </div>
                                        }
                                    </>
                            }
                        </>
                    }
                </div>
                <div className="pickem-prediction-outer-card"
                    onClick={(detail.is_score_predict == 0 || detail.is_set_prediction == 0) && item.status == 2 ? () => this.showParticipantsModal(item) : ''}>
                    {
                        detail.is_score_predict && detail.is_score_predict == 1 ?
                            <div {...{ className: `pickem-prediction-card predict-score-card predict-score-card-not ` }}>
                                <div className="option-section ScorePred-row">
                                    {
                                        (item.is_booster == 1 && isFor != 'upc') &&
                                        <div {...{
                                            className: `pt-booster-mark visible  ${item.is_booster == 1 ? `active ${isFor == "comp" ?
                                                (item.is_booster == 1 && item.is_correct == 1 && item.score > 0) ? " active-comp-booster" : " active-comp" : ""}` : ''}`
                                        }}>2X</div>
                                    }
                                    <div className={`option-info up-l ${(item.score > 0 && isFor == 'comp' && ((item.winning_team_id == item.home_id) && (detail.is_score_predict == "0" || (detail.is_score_predict == "1" && (item.home_predict > item.away_predict))))) ? 'correct-sel  ' : (item.score <= 0 && isFor == 'comp' && (item.winning_team_id != item.home_id) && (detail.is_score_predict == "0" || (detail.is_score_predict == "1" && (item.home_predict > item.away_predict)))) ? ' wrong-sel' : ''}`}>
                                        <div className='sel-sec' />
                                        <div className="team-flag-card oprcard" style={{ position: "relative" }}>
                                            <div className={`option-name ${(item.winning_team_id != item.home_id && isFor == 'comp') ? 'lossTeam' : ''}`}>{item.home_name}</div>
                                            <div className="option-img opr">
                                                <div className="option-img-wrap">
                                                    <LazyImage src={item.home_flag == "flag_default.jpg" ? Images.DEFAULT_FLAG_IMG : Utilities.teamFlagURL(item.home_flag)} alt="" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className={`option-info midcol-SRP`}>
                                        {
                                            ((isFor == 'comp' || isFor == 'live')
                                                &&
                                                (_isUndefined(item.away_predict) || item.away_predict == '')
                                            ) ?
                                                <div className='input-score-sec-score'>
                                                    <div className={`input-score-sec dna ${(isFor == 'comp' && !WSManager.loggedIn()) && "d-none"} ${isFor == 'comp' && " input-score-sec-comp"}`}>
                                                        <Trans>DNA</Trans>
                                                    </div>
                                                    {item.status != "4" && <div className={`vs-inp-sec ${!WSManager.loggedIn() ? "d-none" : ''} ${isFor == 'comp' && ' corr-scr'}`}>
                                                        {!_isNull(ScoreData) && <>
                                                            {isFor == 'comp' && AL.CORRECT_SCORE + ' ' + ScoreData.home_score + '-' + ScoreData.away_score}
                                                        </>}
                                                    </div>}
                                                </div>
                                                :
                                                <div className={`input-score-sec ${(isFor == "upc" && item.home_predict >= "0" && item.away_predict >= "0") ? "input-score-sec-selected" : ''}  ${isFor == 'comp' && " input-score-sec-comp"}`}>
                                                    <div {...{ className: `hm-score  ${scorePredictFor == 'home' ? 'ha-score-sel' : ''}` }}
                                                        onClick={scorePredictFor == 'home' ? () => ScoreModalProps.hideScoreMdl() : () =>
                                                            detail.user_tournament_id != 0 ?
                                                                (isFor == 'upc' ? this.props.selectScoreMdl('home', item) : (isFor == 'live' ? this.showLiveMsg() : ''))
                                                                :
                                                                this.props.joinTournament(detail)
                                                        }>
                                                        {
                                                            activeSeasonId == item.season_id && scorePredictFor == 'home' ?
                                                                <p className='blk-txt'>
                                                                    {selectedhomeScore}</p> :
                                                                <>{item.home_predict ?
                                                                    <p className='blk-txt'>{item.home_predict}</p>
                                                                    :
                                                                    (selectedhomeScore && activeSeasonId == item.season_id ?
                                                                        <p className={selectedhomeScore=="-"?'gray-txt':'blk-txt'}>
                                                                            {selectedhomeScore}
                                                                        </p> :
                                                                        <p className={selectedhomeScore == "0" && activeSeasonId == item.season_id ? "blk-txt" : item.editedHome ? "blk-txt" : ""}>
                                                                            {selectedhomeScore == "0" && activeSeasonId == item.season_id ? "0" : item.editedHome ? "0" : "-"}</p>
                                                                    )
                                                                }</>
                                                        }
                                                    </div>
                                                    <div
                                                        {...{ className: `ay-score ${scorePredictFor == 'away' ? 'ha-score-sel' : ''}` }}
                                                        onClick={scorePredictFor == 'away' ? () => ScoreModalProps.hideScoreMdl() : () =>
                                                            detail.user_tournament_id != 0 ?
                                                                (isFor == 'upc' ? this.props.selectScoreMdl('away', item) : (isFor == 'live' ? this.showLiveMsg() : ''))
                                                                :
                                                                this.props.joinTournament(detail)
                                                        }>
                                                        {
                                                            activeSeasonId == item.season_id && scorePredictFor == 'away' ?
                                                                <p className='blk-txt'>{selectedawayScore}</p> :
                                                                <> {item.away_predict ?
                                                                    <p className='blk-txt'>{item.away_predict}</p> :
                                                                    (selectedawayScore && activeSeasonId == item.season_id ?
                                                                        <p className={selectedawayScore=="-"?'gray-txt':'blk-txt'}>{selectedawayScore}</p>
                                                                        : <p className={selectedawayScore == "0" && activeSeasonId == item.season_id ? "blk-txt" : item.editedAway ? "blk-txt" : ""}>
                                                                            {selectedawayScore == "0" && activeSeasonId == item.season_id ? "0" : item.editedAway ? "0" : "-"}</p>
                                                                    )
                                                                }
                                                                </>
                                                        }
                                                    </div>
                                                    <PTScoreSelModalInside {...ScoreModalProps} />
                                                </div>
                                        }
                                    </div>
                                    {
                                        isFor == 'comp' &&
                                        <div className='score-icon-view'>
                                            {
                                                <>
                                                    {item.status != "4" ?
                                                        <>
                                                            {(item.score > 0
                                                            ) ?
                                                                <i className="icon-tick-zigzag"></i>
                                                                :
                                                                (_isUndefined(item.away_predict) || item.away_predict == '') ? "" :
                                                                    <i className="icon-cross-circular"></i>}
                                                        </>
                                                        : ""
                                                    }
                                                </>
                                            }
                                        </div>
                                    }
                                    <div className={`option-info up-r  ${(item.score > 0 && isFor == 'comp' && (item.winning_team_id == item.away_id) && (detail.is_score_predict == "0" || (detail.is_score_predict == "1" && (item.home_predict < item.away_predict)))) ? 'correct-sel  ' : (item.score <= 0 && isFor == 'comp' && (item.winning_team_id != item.away_id) && (detail.is_score_predict == "0" || (detail.is_score_predict == "1" && (item.home_predict < item.away_predict)))) ? ' wrong-sel' : ''}`}>
                                        <div className='sel-sec' />
                                        <div className="team-flag-card" style={{ position: "relative" }}>
                                            <div className="option-img">
                                                <div className={"option-img-wrap"}>
                                                    <LazyImage src={item.away_flag == "flag_default.jpg" ? Images.DEFAULT_FLAG_IMG : Utilities.teamFlagURL(item.away_flag)} alt="" />
                                                </div>
                                            </div>
                                            <div className={`option-name ${(item.winning_team_id != item.away_id && isFor == 'comp') ? 'lossTeam' : ''}`}>{item.away_name}</div>
                                        </div>
                                    </div>
                                    {
                                        (isFor == 'comp' &&
                                            ScoreData && !_isUndefined(item.team_id)
                                            &&
                                            item.team_id
                                            &&
                                            item.team_id != ''
                                        ) ?
                                            <div className="correct-score-sec">
                                                {AL.CORRECT_SCORE} {ScoreData.home_score || 0} - {ScoreData.away_score || 0}
                                            </div>
                                            : ''
                                    }
                                </div>
                            </div>
                            :
                            detail.is_set_prediction && detail.is_set_prediction == 1 ?
                                <div {...{ className: `pickem-prediction-card predict-score-card predict-score-card-not ` }}>
                                    <div className="option-section ScorePred-row">
                                        {
                                            (item.is_booster == 1 && isFor != 'upc') &&
                                            <div {...{
                                                className: `pt-booster-mark visible  ${item.is_booster == 1 ? `active ${isFor == "comp" ?
                                                    (item.is_booster == 1 && item.is_correct == 1 && item.score > 0) ? " active-comp-booster" : " active-comp" : ""}` : ''}`
                                            }}>2X</div>
                                        }
                                        <div className={`option-info up-l ${(item.score > 0 && isFor == 'comp' && ((item.winning_team_id == item.home_id) && (detail.is_score_predict == "0" || (detail.is_score_predict == "1" && (item.home_predict > item.away_predict))))) ? 'correct-sel  ' : (item.score <= 0 && isFor == 'comp' && (item.winning_team_id != item.home_id) && (detail.is_score_predict == "0" || (detail.is_score_predict == "1" && (item.home_predict > item.away_predict)))) ? ' wrong-sel' : ''}`}>
                                            <div className='sel-sec' />
                                            <div className="team-flag-card oprcard" style={{ position: "relative" }}>
                                                <div className={`option-name ${(item.winning_team_id != item.home_id && isFor == 'comp') ? 'lossTeam' : ''}`}>{item.home_name}</div>
                                                <div className="option-img opr">
                                                    <div className="option-img-wrap">
                                                        <LazyImage src={item.home_flag == "flag_default.jpg" ? Images.DEFAULT_FLAG_IMG : Utilities.teamFlagURL(item.home_flag)} alt="" />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className={`option-info midcol-SRP`}>
                                            {
                                                ((isFor == 'comp' || isFor == 'live')
                                                    &&
                                                    (_isUndefined(item.away_predict) || item.away_predict == '')
                                                ) ?
                                                    <div className='input-score-sec-score'>
                                                        <div className={`input-score-sec dna ${(isFor == 'comp' && !WSManager.loggedIn()) && "d-none"} ${isFor == 'comp' && " input-score-sec-comp"}`}>
                                                            <Trans>DNA</Trans>
                                                        </div>
                                                        {item.status != "4" && <div className={`vs-inp-sec ${!WSManager.loggedIn() ? "d-none" : ''} ${isFor == 'comp' && ' corr-scr'}`}>
                                                            {!_isNull(ScoreData) && <>
                                                                {isFor == 'comp' && AL.CORRECT_SCORE + ' ' + ScoreData.home_score + '-' + ScoreData.away_score}
                                                            </>}
                                                        </div>}
                                                    </div>
                                                    :
                                                    <div className={`input-score-sec ${(isFor == "upc" && item.home_predict >= "0" && item.away_predict >= "0") ? "input-score-sec-selected" : ''}  ${isFor == 'comp' && " input-score-sec-comp"}`}>
                                                        <div {...{ className: `hm-score  ${scorePredictFor == 'home' ? 'ha-score-sel' : ''}` }}
                                                            onClick={scorePredictFor == 'home' ? () => ScoreModalProps.hideScoreMdl() : () =>
                                                                detail.user_tournament_id != 0 ?
                                                                    (isFor == 'upc' ? this.props.selectScoreMdl('home', item) : (isFor == 'live' ? this.showLiveMsg() : ''))
                                                                    :
                                                                    this.props.joinTournament(detail)
                                                            }>
                                                            {
                                                                activeSeasonId == item.season_id && scorePredictFor == 'home' ?
                                                                    <p className='blk-txt'>
                                                                        {selectedhomeScore}</p> :
                                                                    <>{item.home_predict ?
                                                                        <p className='blk-txt'>{item.home_predict}</p>
                                                                        :
                                                                        (selectedhomeScore && activeSeasonId == item.season_id ?
                                                                            <p className={selectedhomeScore=="-"?'gray-txt':'blk-txt'}>
                                                                                {selectedhomeScore}
                                                                            </p> :
                                                                            <p className={selectedhomeScore == "0" && activeSeasonId == item.season_id ? "blk-txt" : item.editedHome ? "blk-txt" : ""}>
                                                                                {selectedhomeScore == "0" && activeSeasonId == item.season_id ? "0" : item.editedHome ? "0" : "-"}</p>
                                                                        )
                                                                    }</>
                                                            }
                                                        </div>
                                                        <div
                                                            {...{ className: `ay-score ${scorePredictFor == 'away' ? 'ha-score-sel' : ''}` }}
                                                            onClick={scorePredictFor == 'away' ? () => ScoreModalProps.hideScoreMdl() : () =>
                                                                detail.user_tournament_id != 0 ?
                                                                    (isFor == 'upc' ? this.props.selectScoreMdl('away', item) : (isFor == 'live' ? this.showLiveMsg() : ''))
                                                                    :
                                                                    this.props.joinTournament(detail)
                                                            }>
                                                            {
                                                                activeSeasonId == item.season_id && scorePredictFor == 'away' ?
                                                                    <p className='blk-txt'>{selectedawayScore}</p> :
                                                                    <> {item.away_predict ?
                                                                        <p className='blk-txt'>{item.away_predict}</p> :
                                                                        (selectedawayScore && activeSeasonId == item.season_id ?
                                                                            <p className={selectedawayScore=="-"?'gray-txt':'blk-txt'}>{selectedawayScore}</p>
                                                                            : <p className={selectedawayScore == "0" && activeSeasonId == item.season_id ? "blk-txt" : item.editedAway ? "blk-txt" : ""}>
                                                                                {selectedawayScore == "0" && activeSeasonId == item.season_id ? "0" : item.editedAway ? "0" : "-"}</p>
                                                                        )
                                                                    }
                                                                    </>
                                                            }
                                                        </div>
                                                        <PTScoreSelModalInside {...ScoreModalProps} />
                                                    </div>
                                            }
                                        </div>
                                        {
                                            isFor == 'comp' &&
                                            <div className='score-icon-view'>
                                                {
                                                    <>
                                                        {item.status != "4" ?
                                                            <>
                                                                {(item.score > 0
                                                                ) ?
                                                                    <i className="icon-tick-zigzag"></i>
                                                                    :
                                                                    (_isUndefined(item.away_predict) || item.away_predict == '') ? "" :
                                                                        <i className="icon-cross-circular"></i>}
                                                            </>
                                                            : ""
                                                        }
                                                    </>
                                                }
                                            </div>
                                        }
                                        <div className={`option-info up-r  ${(item.score > 0 && isFor == 'comp' && (item.winning_team_id == item.away_id) && (detail.is_score_predict == "0" || (detail.is_score_predict == "1" && (item.home_predict < item.away_predict)))) ? 'correct-sel  ' : (item.score <= 0 && isFor == 'comp' && (item.winning_team_id != item.away_id) && (detail.is_score_predict == "0" || (detail.is_score_predict == "1" && (item.home_predict < item.away_predict)))) ? ' wrong-sel' : ''}`}>
                                            <div className='sel-sec' />
                                            <div className="team-flag-card" style={{ position: "relative" }}>
                                                <div className="option-img">
                                                    <div className={"option-img-wrap"}>
                                                        <LazyImage src={item.away_flag == "flag_default.jpg" ? Images.DEFAULT_FLAG_IMG : Utilities.teamFlagURL(item.away_flag)} alt="" />
                                                    </div>
                                                </div>
                                                <div className={`option-name ${(item.winning_team_id != item.away_id && isFor == 'comp') ? 'lossTeam' : ''}`}>{item.away_name}</div>
                                            </div>
                                        </div>
                                        {
                                            (isFor == 'comp' && 
                                                ScoreData && !_isUndefined(item.team_id)
                                                &&
                                                item.team_id
                                                &&
                                                item.team_id != ''
                                            ) ?
                                                <div className="correct-score-sec">
                                                    {AL.CORRECT_SCORE} {ScoreData.home_score || 0} - {ScoreData.away_score || 0}
                                                </div>
                                                : ''
                                        }
                                    </div>
                                </div>
                                :
                                <div className={`pickem-prediction-card ${(!item.team_id) && Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') > Utilities.getFormatedDateTime(Utilities.getUtcToLocal(item.scheduled_date), 'YYYY-MM-DD HH:mm ') ? 'is-not-attend is-not-attend-predict' : ''}`}>
                                    {isFor == "comp" && <div className='icon-view-completed'> <i className={item.team_id ? item.score > 0 ? "icon-tick-zigzag" : "icon-cross-circular" : ''} /> </div>}
                                    {
                                        (item.is_booster == 1 && isFor != 'upc') &&
                                        <div {...{
                                            className: `pt-booster-mark visible  ${item.is_booster == 1 ? `active ${isFor == "comp" ?
                                                (item.is_booster == 1 && item.is_correct == 1 && item.score > 0) ? " active-comp-booster" : " active-comp" : ""}` : ''}`
                                        }}>2X</div>
                                    }
                                    <div className={`option-section new-fix-wdx ${SportsIDs.tennis == 11 ? 'tennis-section' : ''} ${isFor == 'comp' && (_isUndefined(item.team_id) || _isEmpty(item.team_id)) ? ' no-opt-sel' : ''}`}>
                                        <div className={`option-info up-l ${(isFor != 'live' && isFor != 'comp') ? 'upc' : ''} ${(
                                            isFor == 'comp' ?
                                                (
                                                    item.team_id && item.team_id != '' && item.team_id != '0' ?
                                                        (
                                                            item.winning_team_id && item.winning_team_id == item.home_id && (item.team_id == item.home_id) ? item.score == 0 ? " correct-sel-wrong" :
                                                                `correct-sel ${detail.is_predict_margin == '1' ? '' : ''}` : (item.team_id && item.team_id == item.home_id ? `wrong-sel ${detail.is_predict_margin == '1' ? '' : ''}` :
                                                                    (item.winning_team_id) && (item.winning_team_id == item.home_id) ? 'correct-sel no-bg' :
                                                                        (item.team_id) && (item.winning_team_id == item.home_id) ? 'wrong-sel no-bg' : ''
                                                            )
                                                        )
                                                        :
                                                        ((!item.team_id || item.team_id == '0') && ((item.winning_team_id == item.home_id)) ? "correct-sel no-bg" : '')
                                                )
                                                :
                                                (item.team_id && item.team_id == item.home_id ? 'sel-opt' : '')
                                        )
                                            } ${SelectedFixture.team_id == item.home_id && SelectedFixture.season_id == item.season_id ? 'sel-opt-selection' : ''} ${detail.is_predict_margin == "1" && _isEmpty(win_margin) ? " cursor-none-view" : ''}`}
                                            onClick={() => detail.user_tournament_id != 0 ? (isFor == 'upc' ? detail.is_predict_margin == '1' ? handlePredictFixture(item, item.home_id, item.season_id, 'home') : this.props.optionSelection(item, item.home_id, item.team_id && item.team_id == item.home_id ? true : false) : isFor == 'live' ? this.showLiveMsg() : '') : isFor != 'comp' ? this.props.joinTournament(detail) : ''}
                                        >
                                            <div className='sel-sec'></div>
                                            <div className="team-flag-card oprcard" style={{ position: "relative" }}>
                                                <div className="team-info-grp">
                                                    <div className={`option-name ${(item.winning_team_id != item.home_id && isFor == 'comp') ? 'lossTeam' : ''}`}>{item.home_name}</div>
                                                    {isFor != "comp" && <div className='picked-percentage-view'>
                                                        {this.PickedPercentage(
                                                            parseFloat(item.home_count || 0),
                                                            item.total_season_count ? item.total_season_count : 100
                                                        ) || 0}<span>%</span>
                                                    </div>}
                                                    {
                                                        isFor == "comp" && detail.is_predict_margin == "1" &&
                                                        <>
                                                            {
                                                                item.team_id == item.home_id &&
                                                                _Map(
                                                                    win_margin[item.team_id].filter(obj => obj.run == item.run && obj.wicket == item.wicket),
                                                                    (obj, k) => {
                                                                        return (
                                                                            <div key={k} className='text-view'>
                                                                                {
                                                                                    !_isNull(toss_data) ?
                                                                                        <>{(obj.type == "1" ? "> " : "< ")}
                                                                                            {this.wicketRunOptionComp(toss_data, obj, item)}
                                                                                        </>
                                                                                        :
                                                                                        <>{(obj.type == "1" ? "> " : "< ")}
                                                                                            <Trans i18nKey="winMarginItem"
                                                                                                values={{
                                                                                                    team_name: SelectedFixture.team,
                                                                                                    run: obj.run,
                                                                                                    wicket: obj.wicket,
                                                                                                }} />
                                                                                        </>
                                                                                }
                                                                            </div>
                                                                        )
                                                                    })
                                                            }
                                                        </>
                                                    }
                                                </div>
                                                <div className="option-img opr">
                                                    <div className="option-img-wrap">
                                                        <LazyImage src={item.home_flag == "flag_default.jpg" ? Images.DEFAULT_FLAG_IMG : Utilities.teamFlagURL(item.home_flag)} alt="" />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        {WSManager.loggedIn() && <div className='divider-picekm' />}
                                        {
                                            WSManager.loggedIn() && !(detail.data_type == 1 && ls.get("selectedSports") != SportsIDs.soccer) &&
                                            ls.get("selectedSports") != SportsIDs.tennis &&
                                            ls.get("selectedSports") != SportsIDs.cricket && detail.is_predict_margin != "1" &&
                                            <div className={`option-info draw-option ${(
                                                isFor == 'comp' ?
                                                    (
                                                        item.team_id && item.team_id != '' && item.team_id != '0' ?
                                                            (
                                                                item.winning_team_id && item.winning_team_id == 0 ?
                                                                    'correct-sel no-bg' : (item.team_id && item.team_id == 0 ? 'wrong-sel no-bg' : '')
                                                            )
                                                            :
                                                            ((item.team_id == '0' && item.winning_team_id == 0) ? "correct-sel" : 'wrong-sel')
                                                    )
                                                    :
                                                    (item.team_id && item.team_id == 0 ? 'sel-opt' : '')
                                            )
                                                }`}
                                                onClick={() => detail.user_tournament_id != 0 ? (isFor == 'upc' ? this.props.optionSelection(item, '0', item.team_id && item.team_id == 0 ? true : false) : isFor == 'live' ? this.showLiveMsg() : isFor == 'comp' ? '' : this.props.joinTournament(detail)) : (isFor != 'comp' ? this.props.joinTournament(detail) : '')}>
                                                <div className='sel-sec'></div>
                                                <div className="team-flag-card-" style={{ position: "relative" }}>
                                                    <div className="option-img">
                                                        <div className="option-img-wrap">
                                                            <LazyImage src={Images.DRSW_TXT_IMG} alt="" />
                                                        </div>
                                                    </div>
                                                    <div className='team-info-grp'>
                                                        <div className={`option-name ${isFor == 'comp' && (item.draw_count ? item.draw_count == '0' || item.team_id == '0' ? 'lossTeam' : '' : 'lossTeam')} ${ScoreData.home_score == ScoreData.away_score ? "match-draw" : ""}`}><Trans>Draw</Trans></div>
                                                        {isFor != "comp" && <div className='picked-percentage-view'>
                                                            {this.PickedPercentage(
                                                                parseFloat(item.draw_count || 0),
                                                                item.total_season_count ? item.total_season_count : 100
                                                            ) || 0}<span>%</span>
                                                        </div>}
                                                    </div>
                                                </div>
                                            </div>
                                        }
                                        {WSManager.loggedIn() && <div className='divider-picekm' />}
                                        <div className={`option-info up-r ${(isFor != 'live' && isFor != 'comp') ? 'upc' : ''} ${(
                                            isFor == 'comp' ?
                                                (
                                                    item.team_id && item.team_id != '' && item.team_id != '0' ?
                                                        (
                                                            (item.winning_team_id) && (item.winning_team_id == item.away_id) && (item.team_id == item.away_id) ?
                                                                `correct-sel ${detail.is_predict_margin == '1' ? ' ' : ''}` : (item.team_id && (item.team_id == item.away_id) ? `wrong-sel ${detail.is_predict_margin == '1' ? '' : ''}` :
                                                                    (item.winning_team_id) && (item.winning_team_id == item.away_id) ? 'correct-sel no-bg' :
                                                                        (item.team_id) && (item.winning_team_id == item.away_id) ? 'wrong-sel no-bg' : ''
                                                                )
                                                        )
                                                        :
                                                        ((!item.team_id || item.team_id == '0') && ((item.winning_team_id == item.away_id)) ? "correct-sel no-bg" : '')
                                                )
                                                :
                                                (item.team_id && item.team_id == item.away_id ? 'sel-opt' : '')
                                        )
                                            } ${SelectedFixture.team_id == item.away_id && SelectedFixture.season_id == item.season_id ? 'sel-opt-selection' : ''} ${detail.is_predict_margin == "1" && _isEmpty(win_margin) ? " cursor-none-view" : ''}`}
                                            onClick={() => detail.user_tournament_id != 0 ? (isFor == 'upc' ? detail.is_predict_margin == '1' ? handlePredictFixture(item, item.away_id, item.season_id, 'away') : this.props.optionSelection(item, item.away_id, item.team_id && item.team_id == item.away_id ? true : false) : isFor == 'live' ? this.showLiveMsg() : '') : isFor != 'comp' ? this.props.joinTournament(detail) : ''}>
                                            <div className='sel-sec'></div>
                                            <div className="team-flag-card" style={{ position: "relative" }}>
                                                <div className="option-img">
                                                    <div className="option-img-wrap">
                                                        <LazyImage src={item.away_flag == "flag_default.jpg" ? Images.DEFAULT_FLAG_IMG : Utilities.teamFlagURL(item.away_flag)} alt="" />
                                                    </div>
                                                </div>
                                                <div className='team-info-grp'>
                                                    <div className={`option-name ${(item.winning_team_id != item.away_id && isFor == 'comp') ? 'lossTeam' : ''}`}>{item.away_name}</div>
                                                    {isFor != "comp" && <div className='picked-percentage-view'>
                                                        {this.PickedPercentage(
                                                            parseFloat(item.away_count || 0),
                                                            item.total_season_count ? item.total_season_count : 100
                                                        ) || 0}<span>%</span>
                                                    </div>}
                                                    {isFor == "comp" && detail.is_predict_margin == "1" && <>
                                                        {
                                                            item.team_id == item.away_id &&
                                                            _Map(
                                                                win_margin[item.team_id].filter(obj => obj.run == item.run && obj.wicket == item.wicket),
                                                                (obj, k) => {
                                                                    return (
                                                                        <div className='text-view'>
                                                                            {
                                                                                !_isNull(toss_data) ?
                                                                                    <>{(obj.type == "1" ? "> " : "< ")}
                                                                                        {this.wicketRunOptionComp(toss_data, obj, item)}
                                                                                    </>
                                                                                    :
                                                                                    <>
                                                                                        {(obj.type == "1" ? "> " : "< ")}
                                                                                        <Trans i18nKey="winMarginItem"
                                                                                            values={{
                                                                                                team_name: SelectedFixture.team,
                                                                                                run: obj.run,
                                                                                                wicket: obj.wicket,
                                                                                            }} />
                                                                                    </>
                                                                            }
                                                                        </div>
                                                                    )
                                                                })
                                                        }
                                                    </>}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    {
                                        detail.is_predict_margin == '1' && _isEmpty(win_margin) && isFor == 'upc' && <span className='not-attend predict-dt-coming'>
                                            <Trans>Prediction details coming soon</Trans> </span>
                                    }
                                    {
                                        WSManager.loggedIn() && Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') > Utilities.getFormatedDateTime(Utilities.getUtcToLocal(item.scheduled_date), 'YYYY-MM-DD HH:mm ') && !item.team_id &&
                                        <span className='not-attend'>{AL.YOU_DID_NOT_ATTEMPT}</span>}
                                </div>
                    }
                    {
                        showParticipants &&
                        <ParticipantsModal
                            {...this.props}
                            mShow={showParticipants}
                            participantsData={participantsData}
                            mHide={() => this.setState({ showParticipants: false })}
                            item={item}
                            details={detail}
                            isResponsive={isResponsiveModule()}
                            isFor={isFor}
                        />
                    }
                    {statsModal &&
                        <PickemStats {...{
                            show: true,
                            onHide: this.statsClose,
                            isResponsive: isResponsiveModule(),
                            item: item,
                            details: detail
                        }} />
                    }
                </div>
                <div {...{ className: `predict-wrap ${isResponsiveModule(1)} ${!_isEmpty(SelectedFixture) && (SelectedFixture.season_id == item.season_id) ? 'float-div' : ''}` }}>
                    {
                        detail.is_predict_margin != '0' &&
                        <>
                            {
                                item.team_id && (_isEmpty(SelectedFixture) || (SelectedFixture.season_id != item.season_id)) ?
                                    <div {...{ className: `win-margin-list mb10` }}>
                                        {
                                            _Map(win_margin[item.team_id], (obj, k) => {
                                                return (
                                                    <div onClick={() => (isFor != 'upc') ? {} : handlePredictFixture(item, item.team_id, item.season_id, item.home_id == item.team_id ? 'home' : 'away')} {...{
                                                        className: `win-margin-item padding ${obj.wicket == item.wicket && obj.run == item.run ? 'selected' : ''} ${item.score == 0 ? " loss" : ''} ${(isFor != 'live' && isFor != 'comp') ? 'upc' : ''} 
                                                    ${this.isCorrectMargin(item, win_result, win_margin, k)}
                                                `}}>
                                                        {
                                                            (win_result && win_result.point && win_result.point.length > 0) ?
                                                                this.wicketRunOptionAns(item, win_result)
                                                                :
                                                                !_isNull(toss_data) ?
                                                                    <>{(obj.type == "1" ? "> " : "< ")} {this.wicketRunOption(toss_data, obj, SelectedFixture, "1")}</>
                                                                    :
                                                                    <>{(obj.type == "1" ? "> " : "< ")}
                                                                        <Trans i18nKey="winMarginItem"
                                                                            values={{
                                                                                team_name: SelectedFixture.team,
                                                                                run: obj.run,
                                                                                wicket: obj.wicket,
                                                                            }} />
                                                                    </>
                                                        }
                                                        {
                                                            isFor != 'comp' &&
                                                            <span>{Number(obj.point) > 0 ? '+' : ''}{obj.point}</span>
                                                        }
                                                        {
                                                            (isFor != 'live' && isFor != 'comp') &&
                                                            <i className="icon-edit-square" onClick={() => handlePredictFixture(item, item.team_id, item.season_id, item.home_id == item.team_id ? 'home' : 'away')} />
                                                        }
                                                    </div>
                                                )
                                            })
                                        }
                                    </div>
                                    :
                                    <>
                                        {
                                            isFor == 'upc' && !_isEmpty(SelectedFixture) && (SelectedFixture.season_id == item.season_id) &&
                                            <div {...{ className: `win-margin-head ${!_isEmpty(SelectedFixture) && (SelectedFixture.season_id == item.season_id) ? 'fill' : ''}` }}>
                                                {
                                                    !_isEmpty(SelectedFixture) && (SelectedFixture.season_id == item.season_id) ?
                                                        <>{SelectedFixture.team_name} <Trans>to Win by</Trans></>
                                                        :
                                                        <Trans>Predict and win prizes</Trans>
                                                }
                                            </div>
                                        }
                                        <div className="win-margin-list">
                                            {
                                                _Map(win_margin[SelectedFixture.team_id], (obj, k) => {
                                                    return (
                                                        <div {...{ className: `win-margin-item open-item ${obj.team_id == item.team_id && obj.wicket == item.wicket && obj.run == item.run ? 'selected' : ''}` }} onClick={() => handleSubmitMargin(obj, SelectedFixture, obj.wicket == item.wicket && obj.run == item.run, k, item)} key={k}>

                                                            {(obj.type == "1" ? "> " : "< ")}
                                                            {this.wicketRunOption(toss_data, obj, SelectedFixture, "2")}
                                                        </div>
                                                    )
                                                })
                                            }
                                        </div>
                                    </>
                            }
                        </>
                    }
                    {
                        (Number(detail.booster_limit) > 0 && (isFor != 'live' && isFor != 'comp')) &&
                        <div className="pt-booster-upr">
                            <div {...{ className: `pt-booster-mark ${item.is_booster == 1 ? 'active' : ''}` }} onClick={this.props.boosterPosting ? null : () => handleBooster(item)}>2X</div>
                        </div>
                    }
                </div>
                 {detail.data_type != "1" && isFor == "comp" && item.team_id && <div {...{ className: `predict-wrap ${isResponsiveModule(1)}` }}>
                    {
                        detail.is_predict_margin == '0' && detail.is_score_predict == '0' && detail.is_set_prediction == '0' &&
                        <>
                            <div {...{ className: `win-margin-list mb10` }}>
                                <div className="win-margin-item padding selected">
                                    {ls.get("selectedSports") == SportsIDs.cricket ? this.wicketRunOptionAns(item, win_result) :
                                        <>
                                            {AL.CORRECT_SCORE} {ScoreData.home_score || 0} - {ScoreData.away_score || 0}
                                        </>
                                    }
                                </div>
                            </div>
                        </>
                    }
                </div>} 
            </div>
        );
    }
}
export default PTTourQueList;
