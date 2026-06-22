import React, { Component } from 'react';
import { AL } from "../../helper/AppLabels";
import { _Map, isResponsiveModule } from '../../Utilities/Utilities';

export default class PTScoreSelModalInside extends Component {

    constructor(props) {
        super(props);
        this.state = {
            isPaneOpen: false,
            isPaneOpenLeft: false,
            isPaneOpenBottom: true,
        }
    }

    render() {
        const { list, scorePredictFor, selectedawayScore, selectedhomeScore, scorePredictItem, detail} = this.props;
        return (
            <div {...{className: `filter-body score-predict-filter ${detail && detail.is_set_prediction == "1"  ? " score-predict-filter-height " : ""} ${isResponsiveModule(1)}`}}>
                <ul>
                    <li className="heading">{AL.PREDICT} {AL.SCORE}</li>
                    {((scorePredictItem.away_predict && scorePredictItem.home_predict)||(scorePredictItem.editedAway||scorePredictItem.editedHome)) && <li onClick={() => this.props.userScoreSelection('-')}>-</li>}
                    {
                        _Map(list, (item, idx) => {
                            return (
                                <li className={`${scorePredictFor == 'home' ? (((scorePredictItem.home_predict && scorePredictItem.home_predict == item) || (selectedhomeScore != '' && selectedhomeScore == item)) ? 'active' : '') : (((scorePredictItem.away_predict && scorePredictItem.away_predict == item) || (selectedawayScore != '' && selectedawayScore == item)) ? 'active' : '')}`}
                                    onClick={() => this.props.userScoreSelection(item)}>{item}</li>
                            )
                        })
                    }
                </ul>
            </div>
        )
    }
}
