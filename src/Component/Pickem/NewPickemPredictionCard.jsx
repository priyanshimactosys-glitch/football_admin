import React, { Component } from 'react';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import NewConfirmPickem from './NewPickemConfirmModal';
import { CircularProgressBar, MomentDateComponent } from "../CustomComponent";
import CountdownTimer from '../../views/CountDownTimer';
import { Utilities } from '../../Utilities/Utilities';
import { MyContext } from '../../views/Dashboard';
import * as AL from "../../helper/AppLabels";
import Images from '../../components/images';
import WSManager from "../../WSHelper/WSManager";
import * as Constants from "../../helper/Constants";

class NewPickemPredictionCard extends Component {
    constructor(props) {
        super(props)
        this.state = {
            showSelected: '',
            showCP: false,
            selectedData: '',
            sports_id: Constants.AppSelectedSport ? Constants.AppSelectedSport : '',
            isNotFirstPick: false
        }
    }

    onMakePrediction = (optName, optFlag, uid, schDate, startInTime) => {
        if (WSManager.loggedIn()) {
            this.setState({
                selectedData: {
                    'pickem_id': this.props.item.pickem_id,
                    'Name': optName,
                    'Flag': optFlag,
                    'TeamUID': uid,
                    'Date': schDate,
                    'startInTime': startInTime
                }
            })
            setTimeout(() => {
                this.setState({
                    showCP: true,
                })
            }, 200);   
        }
        else {
            this.goToSignup()
        }
    }

    hideCP = () => {
        this.setState({
            showCP: false
        })
    }

    PickedPercentage = (picked, total) => { 
        let pickedPer = picked == 0 ? 0 : ((picked / total) * 100).toFixed(2);
        let checkpickedPer = (pickedPer % 1) == 0 ? Math.floor(pickedPer) : pickedPer;
        pickedPer = Math.round(checkpickedPer);
        return pickedPer;
    }

    goToSignup = () => {
        this.props.history.push("/signup")
    }

    showParticipants = () => {
        const { item, isFrom ,TourDetail} = this.props;
        // let pickem_id = toString(item.pickem_id);
        let isTour = isFrom == 'LTLobby' ? true : false;
        let pickem_id = isTour ? toString(item.pickem_season_id) : item.pickem_id;
        let mURL = Utilities.getSelectedSportsForUrl().toLowerCase() + "/pickem/participants/" + btoa(pickem_id);
        let isLiveCom = (isFrom == 'Live' || isFrom == 'LTLobby') ? 1 : ((isFrom == 'Completed' || isFrom == 'CTLobby') ? 2 : '');
        this.props.history.push({ 
            pathname: '/' + mURL, 
            state: { item: item,status: isLiveCom,isTour: isTour || false, TourDetail: TourDetail || ''} 
        });
    }

    addClass=(ctID,item,isFrom)=>{
        let addClass = '';
        let stID = item.team_uid;
        let is_correct = item.is_correct;
        let result = item.result;
        if((isFrom != 'Lobby' && isFrom != 'UTLobby') && stID == ctID){
            if(isFrom != 'Completed' && isFrom != 'CTLobby'){
                addClass = 'selected-option';
            }
            else if(isFrom == 'Completed' || isFrom == 'CTLobby'){
                if(stID == ctID){
                    if(is_correct == 1){
                        addClass = 'correct-selected';
                    }
                    else{
                        addClass = 'wrong-selected';
                    }
                }
            }
        }
        else if((isFrom == 'Completed' || isFrom == 'CTLobby') && stID != ctID && result == ctID){
            addClass = 'correct-option';
        }
        else if(isFrom == 'UTLobby'){
            if(item.selectedOpt == ctID || (item.is_predict != 0 && item.team_uid == ctID)){
                addClass = 'selected-option'
            }
        }
        return addClass
    }

    JoinTour=(itemIndex,uid,item,isFrom)=>{
        this.props.callTourJoin(itemIndex,uid,item,isFrom)
    }

    render() {
        const {
            showCP,
            selectedData
        } = this.state;
        const {
            item,
            itemIndex,
            isFrom,
            PickemConfigData,
            removePrecitedQue,
            shareContest,
            showShareM,
            timerCallback,
            TourDetail
        } = this.props;
        let score_length = (isFrom == 'Live' && item.score_data) ? item.score_data.length : 0;
        let scoreData = (isFrom == 'Live' && item.score_data) ? (Constants.AppSelectedSport == 7 ? item.score_data[score_length - 1] : item.score_data) : '';
        let scheduledDate = item.season_scheduled_date || item.start_date
        item.total_pool = (isFrom == 'Lobby' || isFrom == 'Live' || isFrom == 'Completed' || isFrom == 'Upcoming') ? item.total_pool : (parseFloat(item.home_predict || 0) + parseFloat(item.away_predict || 0) + parseFloat(item.draw_predict || 0));
        item.total_user_joined = (parseFloat(item.home_predict || 0) + parseFloat(item.away_predict || 0) + parseFloat(item.draw_predict || 0))
        let dateObj = Utilities.getUtcToLocal(item.pick_enable_time)
        let isPickEnable = (item.pick_enable_time && Utilities.minuteDiffValue({ date: dateObj }) < 0) ? false : true
        return (
            <MyContext.Consumer>
                {(context) => (
                    <React.Fragment>
                        <div className={"pickem-prediction-outer-card" + ( (isFrom == 'Lobby' || isFrom == 'UTLobby' || isFrom == 'LTLobby') ? '' : ' my-contest-pre-card') + (isFrom == 'Live' && !item.score_data ? ' pt-0' : '') + (isPickEnable ? '' : ' disabled')}>
                            {
                                isFrom == 'Live' &&
                                <div className={"timer-section" + ( Constants.AppSelectedSport == 7 ? " xcric-score" :'')}>
                                    {
                                        scoreData && 
                                        <>
                                        {isFrom == 'Live' && <span class="live-indicator"></span>}
                                        {
                                            Constants.AppSelectedSport == 7 ?
                                            <React.Fragment>
                                                <span>
                                                    {item.home} - {scoreData.home_team_score}-{scoreData.home_wickets} <span className="over-txt">{scoreData.home_overs}</span>
                                                </span> 
                                                / 
                                                <span>  
                                                    {item.away} - {scoreData.away_team_score}-{scoreData.away_wickets} <span className="over-txt">{scoreData.away_overs}</span>
                                                </span>
                                            </React.Fragment>
                                            :
                                            <React.Fragment>
                                                <span>
                                                    {item.home} - {scoreData.home_score}
                                                </span>
                                                / 
                                                <span>  
                                                    {item.away} - {scoreData.away_score}
                                                </span>
                                            </React.Fragment>
                                        }
                                        </>
                                    }
                                    <a 
                                        href
                                        onClick={()=>this.showParticipants()}
                                        >
                                        {item.total_user_joined} {AL.PARTICIPANTS}
                                    </a>
                                </div>
                            }
                            {
                                isFrom == 'LTLobby' &&
                                <div className="timer-section text-center">
                                    <a 
                                        href
                                        onClick={()=>this.showParticipants()}
                                        >
                                        {item.total_user_joined} {AL.PARTICIPANTS}
                                    </a>
                                </div>  
                            }
                            {/* {
                                isFrom == 'Completed' &&
                                    <div className="timer-section">
                                        <MomentDateComponent data={{ date: item.season_scheduled_date, format: "D MMM " }} />
                                        <a 
                                            href
                                            onClick={()=>this.showParticipants()}
                                            >
                                            {item.total_user_joined} {AL.PARTICIPANTS}
                                        </a>
                                    </div>
                            } */}
                            {
                                isFrom == 'CTLobby' &&
                                <div className="timer-section comp-timer-section">
                                    <MomentDateComponent data={{ date: scheduledDate, format: "D MMM - hh:mm A " }} />
                                    <span className="pts-score float-right">{item.is_correct == 1 && '+'}{item.score} {AL.PTS}</span>
                                </div>
                            }
                            {
                                isFrom != 'Completed' && isFrom != 'Live' && isFrom != 'LTLobby' && isFrom != 'CTLobby' &&
                                <React.Fragment>
                                    {
                                        Utilities.showCountDown({ game_starts_in: item.game_starts_in })
                                        ?
                                        <div className={"countdown-timer-section" + (isFrom == 'UTLobby' ? ' text-center' : '')}>
                                            {
                                                item.game_starts_in && <CountdownTimer
                                                    timerCallback={timerCallback}
                                                    deadlineTimeStamp={item.game_starts_in} />
                                            }
                                        </div>
                                        :
                                        <div className={"timer-section" + (isFrom == 'UTLobby' ? ' text-center' : '')}>
                                            <MomentDateComponent data={{ date: scheduledDate, format: "D MMM - hh:mm A " }} />
                                        </div>
                                    }
                                </React.Fragment>
                            }
                            {
                                isFrom != 'Live' && isFrom != 'Completed' && isFrom != 'UTLobby' && isFrom != 'LTLobby' && isFrom != 'CTLobby' &&
                                <i
                                    onClick={(e) =>this.props.shareContest(e, item)}
                                    className="icon-share pickem-share"
                                />
                            }
                            {/* {
                                isFrom != 'Lobby' && 
                                <div className={"pickem-pred-footer" + (isFrom != 'Upcoming' ? '' : ' center')}>
                                    <div style={{position: 'relative',top: '2px'}}>
                                        <span class="live-indicator"></span>
                                        {item.league_name}
                                    </div>
                                    {
                                        isFrom != 'Upcoming' &&
                                            <a 
                                                href
                                                onClick={()=>this.showParticipants()}
                                                >
                                                {item.total_user_joined} {AL.PARTICIPANTS}
                                            </a>
                                    }
                                </div>
                            } */}
                            <div className={"pickem-prediction-card" + (item.allow_draw == 0 ? ' pick-pred-two' : '')}>
                                <div className="option-section">
                                    <div 
                                        className={"option-info " + (this.addClass(item.home_uid,item,isFrom))}
                                        onClick={() => ((isFrom == 'UTLobby' || isFrom == 'Lobby') && (isFrom == 'Lobby' ? this.onMakePrediction(
                                            item.home,
                                            item.home_flag,
                                            item.home_uid,
                                            scheduledDate, item.game_starts_in) : this.JoinTour(itemIndex,item.home_uid,item,isFrom)))
                                        }
                                    >

                                        {/* {
                                            isFrom != 'Lobby' &&
                                            <div className="shimmer-v"><Skeleton duration={2} width={'100%'} height={'100%'} /></div>
                                        } */}
                                        {
                                            // isFrom != 'CTLobby' &&
                                            <span className="correct-text">{AL.CORRECT_ANS}</span>
                                        }
                                        <i className="icon-tick-circular"></i>
                                        <i className="icon-cross-circular"></i>
                                        <div className={(isFrom == 'Lobby' || isFrom == 'UTLobby') ? '' : 'option-info-inner'}>
                                            <div className="option-img">
                                                {
                                                    isFrom != 'Completed' && isFrom != 'CTLobby' && 
                                                    // this.PickedPercentage(parseFloat(item.home_predict),item.total_user_joined) > 0 &&
                                                        <CircularProgressBar
                                                            data={item}
                                                            progressPer={this.PickedPercentage(
                                                                parseFloat(item.home_predict),
                                                                item.total_user_joined
                                                            )
                                                            }
                                                        />
                                                }
                                                <div className="option-img-wrap">
                                                    <img src={Utilities.getPickemTeamFlag(item.home_flag)} alt="" />
                                                </div>
                                            </div>
                                            <div className="option-name">{item.home}</div>
                                        </div>
                                    </div>
                                    {
                                        item.allow_draw == 1 &&
                                        <div 
                                            className={"option-info " + (this.addClass(0,item,isFrom))}
                                            onClick={() => ((isFrom == 'UTLobby' || isFrom == 'Lobby') && (isFrom == 'Lobby' ? this.onMakePrediction(
                                                'DRAW',
                                                Images.DRAW_ICON,
                                                0,
                                                scheduledDate,
                                                item.game_starts_in
                                            ): this.JoinTour(itemIndex,0,item,isFrom)))
                                            }
                                        >   
                                            {/* {
                                                isFrom != 'Lobby' &&
                                                <div className="shimmer-v"><Skeleton duration={2} width={'100%'} height={'100%'} /></div>
                                            } */}
                                            <i className="icon-tick-circular"></i>
                                            <i className="icon-cross-circular"></i>
                                            {/* {
                                                isFrom != 'Lobby' &&
                                                    <div className="shimmer-v"><Skeleton duration={2} width={'100%'} height={'100%'} /></div>
                                            } */}
                                            {
                                                // isFrom != 'CTLobby' &&
                                                <span className="correct-text">{AL.CORRECT_ANS}</span>
                                            }
                                            <div className={(isFrom == 'Lobby' || isFrom == 'UTLobby') ? '' : 'option-info-inner'}>
                                                <div className="option-img">
                                                    {
                                                        isFrom != 'Completed' && isFrom != 'CTLobby' && 
                                                        // this.PickedPercentage(parseFloat(item.draw_predict),item.total_user_joined) > 0 &&
                                                        <CircularProgressBar
                                                            data={item}
                                                            progressPer={this.PickedPercentage(
                                                                parseFloat(item.draw_predict),
                                                                item.total_user_joined
                                                            )
                                                            }
                                                        />
                                                    }
                                                    <div className="option-img-wrap"><img src={Images.DRAW_ICON} alt="" /></div>
                                                </div>
                                                <div className="option-name">DRAW</div>
                                            </div>
                                        </div>
                                    }
                                    <div 
                                        className={"option-info " + (this.addClass(item.away_uid,item,isFrom))}
                                        onClick={() => ((isFrom == 'Lobby' || isFrom == 'UTLobby') && (isFrom == 'Lobby' ? this.onMakePrediction(
                                            item.away,
                                            item.away_flag,
                                            item.away_uid,
                                            scheduledDate,
                                            item.game_starts_in
                                        ): this.JoinTour(itemIndex,item.away_uid,item,isFrom)))
                                        }
                                    >
                                        {/* {
                                            isFrom != 'Lobby' &&
                                                <div className="shimmer-v"><Skeleton duration={2} width={'100%'} height={'100%'} /></div>
                                        } */}
                                        {
                                            // isFrom != 'CTLobby' &&
                                            <span className="correct-text">{AL.CORRECT_ANS}</span>
                                        }
                                        <i className="icon-tick-circular"></i>
                                        <i className="icon-cross-circular"></i>
                                        <div className={(isFrom == 'Lobby' || isFrom == 'UTLobby') ? '' : 'option-info-inner'}>
                                            <div className="option-img">
                                                {
                                                    isFrom != 'Completed' && isFrom != 'CTLobby' && 
                                                    // this.PickedPercentage(parseFloat(item.away_predict),item.total_user_joined) > 0 &&
                                                    <CircularProgressBar
                                                        data={item}
                                                        progressPer={this.PickedPercentage(
                                                            parseFloat(item.away_predict),
                                                            item.total_user_joined
                                                        )
                                                        }
                                                    />
                                                }
                                                <div className="option-img-wrap">
                                                    <img src={Utilities.getPickemTeamFlag(item.away_flag)} alt="" />
                                                </div>
                                            </div>
                                            <div className="option-name">{item.away}</div>
                                        </div>
                                    </div>
                                </div>
                                {
                                    isFrom == 'Lobby' ?
                                    <div className="pickem-pred-info">
                                        <div className="league-name">{item.league_name}</div>
                                        {
                                            item.total_user_joined == 0 ?
                                                <div className="first-to-predict">
                                                    {AL.BE_FIRST}
                                                </div>
                                                :
                                                <div className="first-to-predict">
                                                    {AL.PRIZE_POOL} <img src={Images.IC_COIN} alt="" className="coin-img" /> 
                                                    <span>{item.total_pool}</span>
                                                </div>
                                        }
                                    </div>
                                    :
                                    <React.Fragment>
                                        {
                                            isFrom != 'Completed' && isFrom != 'CTLobby' && isFrom != 'UTLobby' && isFrom != 'LTLobby' &&
                                            <div className={"pickem-pred-coin-info " + (isFrom == 'Completed' ? 'pickem-pred-completed-info' : '')}>
                                                    <div className="display-table-cell">
                                                        <div className=".jsx ">
                                                            <p>{item.league_name}</p>
                                                        </div>
                                                    {/* {
                                                            isFrom == 'Completed' ?
                                                            <div className={"sec-wrap" + (parseInt(item.won_amount) > 0 ? ' success-text' : '')}>
                                                                <p>{AL.YOU_WON}</p>
                                                                <div className="amt">
                                                                    <img src={Images.IC_COIN} alt=""/> {Utilities.kFormatter(item.won_amount)} 
                                                                    <OverlayTrigger rootClose trigger={['hover', 'focus']} placement={'bottom'} overlay={
                                                                        <Tooltip id="tooltip">
                                                                            <strong>{AL.EST_WIN_FORMULA}</strong>
                                                                        </Tooltip>
                                                                    }>
                                                                        <i className="icon-info" />
                                                                    </OverlayTrigger>
                                                                </div>
                                                            </div>
                                                            : */}
                                                            <div className="sec-wrap">
                                                                <p>{AL.EST_WIN}</p>
                                                                <div className="amt">
                                                                    <img src={Images.IC_COIN} alt=""/> {Utilities.numberWithCommas(Utilities.kFormatter(item.estimated_winning))} 
                                                                    <OverlayTrigger rootClose trigger={['click']} placement={'bottom'} overlay={
                                                                        <Tooltip id="tooltip">
                                                                            <strong>{AL.EST_WIN_FORMULA}</strong>
                                                                        </Tooltip>
                                                                    }>
                                                                        <i className="icon-info" />
                                                                    </OverlayTrigger>
                                                                </div>
                                                            </div>
                                                        {/* } */}
                                                    </div>
                                                    <div className="display-table-cell">
                                                        <div className="sec-wrap">
                                                            <p>{AL.YOUR_BET}</p>
                                                            <div className="amt">
                                                                <img src={Images.IC_COIN} alt=""/> {Utilities.numberWithCommas(item.bet_coins)}
                                                            </div>
                                                        </div>
                                                        <div className="sec-wrap">
                                                            <p>{AL.PRIZE_POOL}</p>
                                                            <div className="amt">
                                                                <img src={Images.IC_COIN} alt=""/> {Utilities.numberWithCommas(item.total_pool)}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                        }
                                    </React.Fragment>
                                }
                            </div>
                          
                        </div>
                        {
                            showCP && <NewConfirmPickem {...this.props} preData={{
                                mShow: showCP,
                                mHide: this.hideCP,
                                selectedData: selectedData,
                                successAction: removePrecitedQue,
                                PickemConfigData: PickemConfigData,
                                showShareM: showShareM,
                                shareContest: this.props.shareContest,
                                item: item,
                                isFrom : isFrom 
                            }} />
                        }
                    </React.Fragment>
                )
                }
            </MyContext.Consumer>
        )
    }
}

export default NewPickemPredictionCard;