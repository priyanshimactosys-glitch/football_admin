import React, { Component } from 'react';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import NewConfirmPickem from './NewPickemConfirmModal';
import { CircularProgressBar, MomentDateComponent } from "../CustomComponent";
import CountdownTimer from '../../views/CountDownTimer';
import Skeleton from 'react-loading-skeleton';
import { Utilities, _Map } from '../../Utilities/Utilities';
import { MyContext } from '../../views/Dashboard';
import * as AL from "../../helper/AppLabels";
import Images from '../../components/images';
import WSManager from "../../WSHelper/WSManager";
import * as Constants from "../../helper/Constants";

class NewPickemTourCard extends Component {
    constructor(props) {
        super(props)
        this.state = {
        }
    }

    // showPrize=(item)=>{
    //     let merchandiseList = this.props.data.MerchandiseList;
    //     return (
    //         <>
    //         {
    //             item.prize_type == 0 ?
    //             <>
    //                 <i style={{ display: 'inlineBlock', position: 'relative',top: -1 }} className="icon-bonus"></i>
    //                 {item.amount}
    //             </>
    //             :
    //             item.prize_type == 1 ?
    //             <>
    //                 {Utilities.getMasterData().currency_code} {item.amount}
    //             </>
    //             :
    //             item.prize_type == 2 ?
    //             <>
    //                 <img style={{ marginBottom: '2px' }} src={Images.IC_COIN} width="12px" height="12px" /> {item.amount}
    //             </>
    //             :
    //             item.prize_type == 3 ?
    //                 merchandiseList && merchandiseList.map((merchandise, index) => {
    //                     return (
    //                         <React.Fragment key={index}>
    //                             {item.amount == merchandise.merchandise_id &&
    //                                 <>{merchandise.name}</>
    //                             }
    //                         </React.Fragment>
    //                     );
    //                 })
    //             :
    //             0
    //         }
    //         </>
    //     )
    // }

    getWinCalculation = (prize_data) => {
        let prizeAmount = { 'real': 0, 'bonus': 0, 'point': 0, 'merchandise': 0 };
        prize_data && prize_data.map(function (lObj, lKey) {
            var amount = 0;
            // if (lObj.max_value) {
            //     amount = parseFloat(lObj.max_value);
            // } else {
            //     amount = parseFloat(lObj.amount);
            // }
            if (lObj.prize_type == 3) {
                amount = lObj.amount;
                if(!prizeAmount.merchandise){
                    prizeAmount['merchandise'] = amount;
                }
            }
            else{
                amount += lObj.amount ? (parseInt(lObj.amount) * ((parseInt(lObj.max) - parseInt(lObj.min)) + 1)) : 0
                if (lObj.prize_type == 0) {
                    prizeAmount['bonus'] = parseFloat(prizeAmount['bonus']) + amount;
                } else if (lObj.prize_type == 2) {
                    prizeAmount['point'] = parseFloat(prizeAmount['point']) + amount;
                } else {
                    prizeAmount['real'] = parseFloat(prizeAmount['real']) + amount;
                }
            }
        })
        return prizeAmount;
    }

    showPrize = (prize_data) => {
        let prizeAmount = this.getWinCalculation(prize_data);
        let merchandiseList = this.props.data.MerchandiseList;
        return (
            <React.Fragment>
                {
                    prizeAmount.merchandise ?
                        merchandiseList && merchandiseList.map((merchandise, index) => {
                            return (
                                <React.Fragment key={index}>
                                    {prizeAmount.merchandise == merchandise.merchandise_id &&
                                        <>{merchandise.name}</>
                                    }
                                </React.Fragment>
                            );
                        })
                    :
                    prizeAmount.real > 0 ?
                    <>
                        {Utilities.getMasterData().currency_code} 
                        {Utilities.getPrizeInWordFormat(prizeAmount.real)}
                        {/* {parseFloat(prizeAmount.real).toFixed(0)} */}
                    </>
                    :
                    prizeAmount.bonus > 0 ? 
                    <><i className="icon-bonus" />{Utilities.numberWithCommas(parseFloat(prizeAmount.bonus).toFixed(0))}</>
                        : 
                        prizeAmount.point > 0 ? 
                            <> <img style={{ marginBottom: '2px' }} src={Images.IC_COIN} width="12px" height="12px" />{Utilities.numberWithCommas(parseFloat(prizeAmount.point).toFixed(0))}</>
                            : 
                            0
                }
            </React.Fragment>
        )


    }

    PickAction=(item,isFrom)=>{
        this.props.data.joinTournament(item,isFrom)
    }

    render() {
        const {
            item, isFrom, showHTPModal, joinTournament
        } = this.props.data;

        return (
            <MyContext.Consumer>
                {(context) => (
                    <div className="pick-tour-card">
                        <div className="tour-body">
                            {
                                isFrom == 'Lobby' && item.is_live == 1 &&
                                <div className="showstatus"><span></span> {AL.LIVE}</div>
                            }
                            {/* {item.game_starts_in && (Utilities.minuteDiffValue({ date: item.game_starts_in }) <= 0) && <CountdownTimer timerCallback={this.timerCallback} deadlineTimeStamp={item.game_starts_in} />} */}
                            <div className="spon-img-sec">
                                <img src={Utilities.getPickemTourLogo(item.image)} alt=""/>
                            </div>
                            <div className="tour-info-text">
                                {
                                    isFrom == 'Lobby' && 
                                    <div>
                                        <a href className="pick-tour-rules" onClick={showHTPModal}>
                                            {AL.PICKEM_TOURNAMENT}
                                        </a>
                                    </div>
                                }
                                {
                                    isFrom == 'Lobby' ?
                                    <div className="tour-nm">{item.name}</div>
                                    :
                                    <>
                                        <div className="tour-nm show-ellip">{item.name}</div>
                                        <div className="pick-tour-text">{AL.PICKEM_TOURNAMENT}</div>
                                    </>
                                }
                                {
                                    (isFrom == 'Lobby' || (isFrom != 'Lobby' && item.status != 2 && item.status != 3 && item.is_live != 1 && isFrom != 1 && isFrom != 2)) ?
                                    <div className="fixture-info">
                                        {
                                            // Utilities.showCountDown({ game_starts_in: item.game_starts_in })
                                            // ?
                                            // <div className={"countdown-timer-section" + (isFrom == 'UTLobby' ? ' text-center' : '')}>
                                            //     {
                                            //         item.game_starts_in && <CountdownTimer
                                            //             timerCallback={timerCallback}
                                            //             deadlineTimeStamp={item.game_starts_in} />
                                            //     }
                                            // </div>
                                            // :
                                            <div className="tour-status">
                                                <MomentDateComponent data={{ date: item.start_date, format: "D MMM " }} /> - 
                                                <MomentDateComponent data={{ date: item.end_date, format: "D MMM " }} />
                                            </div>
                                        }
                                        {
                                            isFrom == 'Lobby' ?
                                            <>
                                            <span className="slash">|</span>
                                            {item.match_count && <span className="no-of-fix">{item.match_count} {AL.FIXTURES}</span>}
                                            </>
                                            :
                                            <>
                                            <span className="slash">|</span>
                                            {item.new_fixture_count && <span className="no-of-fix">{item.new_fixture_count} {AL.FIXTURES}</span>}
                                            </>
                                        }
                                        {/* <span className="slash">|</span>
                                        <span className="no-of-fix">{isFrom == 'Lobby' ? item.match_count : item.new_fixture_count} {AL.FIXTURES}</span> */}
                                        {
                                            isFrom != 'Lobby' && 
                                            // isFrom == 0 &&
                                            <a href className="tour-btn" onClick={()=>this.PickAction(item,isFrom)}>
                                                {
                                                    item.new_fixture_count > 0 ?
                                                    AL.PICK_TEAM
                                                    :
                                                    AL.VIEW_PICK
                                                }
                                            </a>
                                        }
                                    </div>
                                    :
                                    <>
                                        <div className={"fixture-info " + ((item.status == 2 || item.status == 3 || isFrom == 2) ? "comp-status" : (item.is_live == 1 || isFrom == 1) ? "live-status" : "")}>
                                            <div className="tour-status"> 
                                                {
                                                    (item.status == 2 || item.status == 3 || isFrom == 2) ?
                                                    <>
                                                        <span></span>{AL.COMPLETED}
                                                    </>
                                                    :
                                                    (item.is_live == 1 || isFrom == 1) && 
                                                    <>
                                                        <span></span>  {AL.LIVE}
                                                    </>
                                                }
                                            </div>
                                            {
                                                (item.status != 2 && item.status != 3 && isFrom != 2) &&
                                                <>
                                                {
                                                    item.new_fixture_count &&
                                                    <>
                                                    <span className="slash">|</span>
                                                    <span className="no-of-fix">{item.new_fixture_count} {AL.NEW_FIXTURES}</span>
                                                    </>
                                                }
                                                </>
                                            }
                                        </div>
                                        {/* <div className="fixture-info comp-status">
                                            <div className="tour-status"> <span></span>{AL.COMPLETED}</div>
                                        </div> */}
                                        {/* <a href className="tour-btn">
                                            {AL.PICK_TEAM} 
                                            {AL.VIEW_PICK}
                                        </a> */}
                                        {
                                            (item.status == 2 || item.status == 3 || isFrom == 2) ?
                                                <a href className="tour-btn tour-btn-result" onClick={()=>this.PickAction(item,isFrom)}>
                                                    {AL.VIEW_RESULT} 
                                                </a>
                                                :
                                                <a href className="tour-btn" onClick={()=>this.PickAction(item,isFrom)}>
                                                    {
                                                        item.new_fixture_count > 0 ?
                                                        AL.PICK_TEAM
                                                        :
                                                        AL.VIEW_PICK
                                                    }
                                                </a>
                                        }
                                    </>
                                }
                            </div>
                        </div>
                        {
                            isFrom == 'Lobby' &&
                            <div className="entry-btn" onClick={joinTournament}>
                                <a href className="btn btn-rounded">{AL.JOIN_FOR_FREE}</a>
                            </div>
                        }
                        {
                            <div className={"tour-footer" + ((item.status == 2 || item.status == 3 || (item.is_live == 1 && item.status != 0) || isFrom == 1 || isFrom == 2) ? '' : ' tour-footer-winning-sec')}>
                                <div className="league-name">{item.league_name}</div>
                                <div className={"rank-sec" + ((item.status == 2 || item.status == 3 || (item.is_live == 1 && item.status != 0) || isFrom == 2) ? '' : ' winning-sec')}>                                    
                                    {
                                        (item.status == 2 || item.status == 3 || (item.is_live == 1 && item.status != 0) || isFrom == 1 || isFrom == 2) ?
                                        <>
                                            {AL.YOUR_RANK} <span>{item.game_rank || 0}</span>
                                        </>
                                        :
                                        <>
                                            {
                                                item.is_prize == 1 && item.prize_detail && item.prize_detail.length > 0 &&
                                                <>
                                                    {AL.WINNINGS} 
                                                    <span>
                                                        {this.showPrize(item.prize_detail)}
                                                    </span>
                                                </>
                                            }
                                        </>
                                    }
                                </div>
                            </div>
                        }
                    </div>
                )
                }
            </MyContext.Consumer>
        )
    }
}

export default NewPickemTourCard;