import React, {lazy} from "react";
import { Utilities, _Map } from "../../Utilities/Utilities";
import  { AppLabels } from "../../helper/AppLabels";
import * as Constants from "../../helper/Constants";
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import PFNewMatchInfo from "./PFNewMatchInfo";
const ReactSlickSlider = lazy(()=>import('../CustomComponent/ReactSlickSlider'));


export default class PFNewMatchCard extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            sports_id: Constants.AppSelectedSport,
            timerCallback : this.props.timerCallback,
            featureStrip: [{name:AppLabels.LEADERBOARD + ' ' + AppLabels.AVAILABLE, icon: 'icon-leaderboard'}, {name:AppLabels.LB_PRIZE_AVA,icon: 'icon-trophy'}],
            currentFIDX: 0
        }
    }

    UNSAFE_componentWillReceiveProps(nextProps) {
        if(nextProps != this.props){
            this.setState({
                timerCallback : nextProps.timerCallback
            })
        }

    }
    fixtureCardClick = (event) => {
        const { item, gotoDetails } = this.props;
        gotoDetails(item, event)
        if(item.status == 0) {
            Utilities.gtmEventFire('upcoming_matches_screen', {"match_name": item.collection_name})
        }
    }
    gameCenter = (event) => {
        const { item, gotoGameCenter } = this.props;
        gotoGameCenter(item, event)
    }

    

    renderFeatureStrip = (onLBClick) => {
        let fList = this.state.featureStrip
        var settings = {
            touchThreshold: 10,
            infinite: true,
            slidesToScroll: 1,
            slidesToShow: 1,
            variableWidth: false,
            initialSlide: this.state.currentFIDX,
            dots: false,
            autoplay: fList.length > 1,
            autoplaySpeed: 6000,
            centerMode: fList.length > 1,
            centerPadding: "25px",
            draggable: false,
            beforeChange:(cidx,nextIDX)=> this.setState({ currentFIDX : nextIDX, preFIDX: nextIDX - 1, nextINDX: nextIDX + 1}),
            speed: 600,
            className:'ldb-strip-slider',
            swipe: false,
            arrows: false
        };
        return (
            <ReactSlickSlider settings={settings}>
                {
                    _Map(fList, (item,indx) => {
                        return (
                            <div key={indx} onClick={onLBClick} className={"ldb-strip d-flex " + (fList.length > 1 ? 'justify-content-start' : '')}>
                                <div className={'anim-v' + (this.state.currentFIDX === indx ? ' slide-in-v' : ' next-s' )}><i className={item.icon} /><span>{item.name}</span></div>
                            </div>
                        )
                    })
                }
            </ReactSlickSlider>
        )
    }
  
    render() {
        const { item,isFrom, isSecondInning} = this.props;
        return (
                    <div className={"new-pf-card fixture-card-wrapper cursor-pointer xhighlighted-card " + (this.props.fixtureCardLg ? ' fixture-card-wrapper-lg' : '')} onClick={(event) => this.fixtureCardClick(event)}>
                        <div className={"fixture-card-body display-table p0" + (isSecondInning ? ' sec-innig' : '')}>
                            {
                                item.custom_message != '' && item.custom_message != null &&
                                <div className="announcement-custom-msg-wrapper">
                                    <OverlayTrigger rootClose trigger={['click']} placement="left" overlay={
                                        <Tooltip id="tooltip" className="tooltip-featured">
                                            <strong>{item.custom_message} </strong>
                                        </Tooltip>
                                    }>
                                        <i className="icon-megaphone" onClick={(e) => e.stopPropagation()}></i>
                                    </OverlayTrigger>
                                </div>

                            }
                            <PFNewMatchInfo isSecondInning={isSecondInning} item={item} timerCallback={this.state.timerCallback} isFrom={isFrom} />
                        </div>
                    </div>
        )
    }
}