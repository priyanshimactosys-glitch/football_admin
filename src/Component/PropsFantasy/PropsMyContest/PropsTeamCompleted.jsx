import React from 'react'
import { withRouter } from 'react-router-dom';
import Images from '../../../components/images';
import { CommonLabels } from "../../../helper/AppLabels";
import { AppLabels } from "../../../helper/AppLabels";
import { Utilities, _Map, _isEmpty } from '../../../Utilities/Utilities';
import LazyImage from 'LazyImage';

const PropsTeamCompleted = ({ isResponsive, expandedItem, item, onClickHandler = () => { }, ...props }) => {

    let currency_type =
        item.currency_type == '2' ?
            <LazyImage className="coin-img" src={Images.IC_COIN} alt="" />
            :
            " " + Utilities.getMasterData().currency_code
    const payoutPoints = (item) => {
        const tc = Number(item.total_pick);
        const payout_data = JSON.parse(item.payout_data) || [];
        let val = '';
        payout_data.map((it) => {
            if (tc == it.correct) {
                val = it.points;
            }
        })
        if(!val){
            if(payout_data.length>0){
            const newArray =payout_data.sort((a,b)=>Number(b.correct)-Number(a.correct))
             val= newArray[0].correct; 
            }else{
            val=1;
            }
        }
        let formattedNumber;
        if (Number(val) % 1 === 0) { // Checks if the number is an integer
            formattedNumber = parseInt(val); // Convert to integer
        } else {
            formattedNumber = parseFloat(val).toFixed(2); // Keep as float if it has decimal values
        }
        return formattedNumber;
    }
    return (
        <div {...{ className: `props-team-card ${(expandedItem == item.user_team_id) ? " border-chnage-porps " : ""}` }} onClick={() => onClickHandler(item)}>
            <div className="ptc-complete-top">
                <div className="ptc-left">
                    {item.payout_shift ? <div className='name'>
                        <span className='total-old-cross'>{item.payout_shift}</span>  <span className='total-new-pick'>
                            {item.total_pick} </span>{AppLabels.PICK_ENTRY}</div>
                        :
                        <div className='name'>{item.team_name}</div>
                    }
                    <span className='powerflex-play'>{Utilities.getFormatedDateTime(item.start_date, 'DD MMM')}  |  {currency_type}{item.entry_fee} </span>
                    <div className='flex-row'>
                        <span className='x-box'>{`${payoutPoints(item)}X`}</span>
                        <span className='pays'>{AppLabels.PAYS} {currency_type}{parseFloat(Number(item.entry_fee) * payoutPoints(item)).toFixed(2)}</span>
                    </div>
                </div>
                <div className="ptc-right">
                    <div className="schedule">{item.payout_type ? CommonLabels.FLEXPLAY : CommonLabels.POWER_PLAY}</div>
                    <div className={'win-container'}>

                        <div {...{ className: `winloss ${item.status == 3 ? (item.cancel_by == 1 ? "refund" : "refund") : Number(item.winning) > 0 ? 'win' : ''}` }} >
                            <span>{item.status == 3 ? (item.cancel_by == 1 ? AppLabels.CANCELED : AppLabels.REFUNDED) : Number(item.winning) > 0 ? AppLabels.WON : AppLabels.LOSS}</span>
                        </div>
                        <span className='winloss-text'>{Number(item.winning) > 0 ? "+" : (Number(item.winning) < 0 ? "-" : '')}{currency_type}{item.winning}</span>
                    </div>
                </div>
            </div>
            <div className="ptc-top ptc-bottom">
                <ul className="ptc-players">
                    <li className='ptcplayers without'>{`${item.total_correct || 0} ${CommonLabels.OUT_OF} ${item.total_pick}`} correct</li>
                </ul>
                <div className="ptc-tags">
                    <div className="ptctag"> {AppLabels.VIEW_PLAYERS_TXT}<i className='icon-nextArrow' /></div>
                </div>

            </div>
        </div>
    )
}
export default withRouter(PropsTeamCompleted);