import React from 'react';
import { _Map } from '../../Utilities/Utilities';
import * as Constants from "../../helper/Constants";
import Images from '../../components/images';
import { Row } from 'react-bootstrap';
import  { AL } from "../../helper/AppLabels";
import ls from 'local-storage';
import LazyImage from 'LazyImage';
export default class PTCompletedContest extends React.Component {
    constructor(props) {
        super(props)
        this.state = {
            sports_id:  ls.get("selectedSports") || Constants.AppSelectedSport ? Constants.AppSelectedSport : '',
        };
    }
    render() {
        let { completedContestList } = this.props
        return (
            <React.Fragment>
                {completedContestList.length > 0 && completedContestList.map((item) => {
                    return (
                        <div className="pickem-card-set cursor-pointer">
                            <Row className='logo-details'>
                                <div className='image-block'>
                                    {item.image != '' ?
                                        <LazyImage src={item.image} alt="" />
                                        :
                                        <LazyImage src={Images.TROPHY} alt="" />}
                                </div>
                                <div className='image-detailing'>
                                    <div href className='tour-name'>{item.name} </div>
                                    <div className='pickem-tour'>{AL.PICKEM_TOURNAMENT}</div> 
                                    <div className='tour-date'>
                                        <div>
                                            <div className="comp-tag">{AL.COMPLETED}</div>
                                        </div>
                                        <button className='entry-btn' onClick={()=>this.props.gotoDetails(item)}>{AL.RESULT}</button>
                                    </div>
                                </div>
                            </Row>
                            <div className='league-name-block'>
                                <div>
                                    {item.league_name}
                                </div>
                                <div>
                                    {AL.YOUR_RANK} <span className='game-rank'>{item.game_rank}</span>
                                </div>
                            </div>
                        </div>
                    )
                })}
            </React.Fragment>
        )
    }
}
