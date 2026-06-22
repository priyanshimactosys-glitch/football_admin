import React, { Component, lazy, Suspense } from "react";
import { Utilities } from "Utilities/Utilities";
import LazyImage from "LazyImage";
const ReactSlickSlider = lazy(()=>import('Component/CustomComponent/ReactSlickSlider'));

class H2HBannerSlider extends Component {
    constructor(props) {
        super(props);
        this.state = {
        };
        this.next = this.next.bind(this);
        this.previous = this.previous.bind(this);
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
        const {BannerData} = this.props;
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
                   <div className={"banner-data" }>
                    <Suspense fallback={<div />} ><ReactSlickSlider settings = {settings}>
                        {
                            BannerData.map((item,idx)=>{
                                return(
                                    <div className='b-container'>
                                      <div style={{backgroundImage:`url(${Utilities.getH2HLogo(item.bg_image)})` }} className='image' >
                                      <div className='banner-inner-bg'>
                                            <div className='data-c'>
                                                <LazyImage alt='' src={Utilities.getH2HLogo(item.image_name)} className="image"/>

                                                <div className="label-name">{item.name}</div>

                                            </div>
                                        </div>
                                      </div>
                                    </div>
                                )
                            })
                        }
                    </ReactSlickSlider></Suspense>
                </div>
        );
    }
}

export default H2HBannerSlider ;