import React, { Component, lazy, Suspense } from "react";
import MultiGameFixtureContest from '../MultiGameFixtureContest';
const ReactSlickSlider = lazy(()=>import('Component/CustomComponent/ReactSlickSlider'));

class MultigameMyContestSlider extends Component {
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
        const {FixtureData} = this.props;
        var settings = {
            touchThreshold: 10,
            infinite: false,
            slidesToScroll: 1,
            slidesToShow: 1,
            variableWidth: false,
            initialSlide: 0,
            dots: false,
            autoplay:false,
            autoplaySpeed:5000,
            centerMode: true,
            centerPadding: "13px",
            beforeChange: this.BeforeChange,
            responsive: [
                {
                    breakpoint: 500,
                    settings: {
                        className: "center",
                        centerPadding: "13px",
                    }
    
                },
                {
                    breakpoint: 360,
                    settings: {
                        className: "center",
                        centerPadding: "13px",
                    }
    
                }
            ]
        };
    
        return (
                   <div className="my-lobby-fixture">
                    <Suspense fallback={<div />} ><ReactSlickSlider settings = {settings}>
                        {
                            FixtureData.map((item,idx)=>{
                                return(
                                   <React.Fragment>
                                        <MultiGameFixtureContest
                                            {...this.props}
                                            key={item.collection_master_id}
                                            indexKey={item.collection_master_id}
                                            ContestListItem={item}
                                            gotoDetails={this.gotoDetails}
                                            CollectionInfoShow={this.CollectionInfoShow}
                                            IsCollectionInfoHide={this.CollectionInfoHide}
                                            timerCallback={() => this.timerCompletionCall(item)}
                                            isFrom={'lobby'}
                                        />
                                   </React.Fragment>

                                )
                            })
                        }
                    </ReactSlickSlider></Suspense>
                </div>
        );
    }
}

export default MultigameMyContestSlider ;