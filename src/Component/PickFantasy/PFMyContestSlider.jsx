import React, { Component, lazy, Suspense } from "react";
import PFNewMatchCard from "./PFNewMatchCard";
const ReactSlickSlider = lazy(()=>import('../CustomComponent/ReactSlickSlider'));

class PFMyContestSlider extends Component {
    constructor(props) {
        super(props);
        this.state = {
            checked: false,
            tooltipOpen: false,
            emailID: ''
        };
        this.next = this.next.bind(this);
        this.previous = this.previous.bind(this);
    }

    gotoDetails = (ContestListItem, event) => {
        this.props.gotoDetails(ContestListItem, event);
    }
    next() {
        this.slider.slickNext();
    }
    previous() {
        this.slider.slickPrev();
    }
    BeforeChange=(oldIndex, newIndex)=>{
    }

    render() {
        const {FixtureData,timerCallback, isSecondInning} = this.props;
        var settings = {
            touchThreshold: 10,
            infinite: false,
            slidesToScroll: 1,
            slidesToShow: 2.2,
            variableWidth: false,
            initialSlide: 0,
            dots: false,
            autoplay:false,
            autoplaySpeed:5000,
            centerMode: false,
            centerPadding: "13px",
            beforeChange: this.BeforeChange,
            responsive: [
                {
                    breakpoint: 500,
                    settings: {
                        slidesToShow: 1.6,
                    }
    
                },
                {
                    breakpoint: 360,
                    settings: {
                        slidesToShow: 1.6,
                    }
    
                }
            ]
        };
    
        return (
                   <div className={"my-lobby-fixture" + (FixtureData && FixtureData.length == 0 ? ' m-t-10' : '')}>
                    <Suspense fallback={<div />} ><ReactSlickSlider settings = {settings}>
                        {
                            FixtureData.map((item,idx)=>{
                                item['game_starts_in'] = parseInt(item.game_starts_in)
                                return(
                                    <ul key={item.collection_master_id + idx}>
                                        <li key={idx} style={{position: 'relative',padding: '0 3px'}}>
                                            <PFNewMatchCard item={item} gotoDetails={this.gotoDetails} fixtureCardLg={true} isSecondInning={isSecondInning} timerCallback={isSecondInning ? () => timerCallback(item) : timerCallback} isFrom='MyContestSlider' />
                                        </li>
                                    </ul>

                                )
                            })
                        }
                    </ReactSlickSlider></Suspense>
                </div>
        );
    }
}

export default PFMyContestSlider ;