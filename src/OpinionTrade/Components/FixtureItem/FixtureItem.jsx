import React from "react";
import { Images } from "OpinionTrade/Lib";
import moment from "moment";
import { ScrollSync, ScrollSyncPane } from 'react-scroll-sync';
import Slider from "react-slick";
import LazyImage from "LazyImage";
import { isResponsiveModule } from "Utilities/Utilities";
import { AppLabels } from "helper/AppLabels";
const FLAG_URL = process.env.REACT_APP_S3_URL + 'upload/trade/topic/';
const FixtureItem = ({ sports_name, timerCallback, fixtureList, selectedSeasonID, actionSelectSeasonID }) => {
    var settings = {
        infinite: false,
        touchThreshold: 10,
        slidesToScroll: 2,
        slidesToShow: 6.2,
        variableWidth: true,
        initialSlide: 0,
        dots: false,
        responsive: [
            {
                breakpoint: 1024,
                settings: {
                    slidesToShow: 3.2,
                    slidesToScroll: 1,
                }
            },
            {
                breakpoint: 600,
                settings: {
                    slidesToShow: 2.1,
                    slidesToScroll: 1,
                    initialSlide: 2
                }
            },
            {
                breakpoint: 480,
                settings: {
                    slidesToShow: 1.6,
                    slidesToScroll: 1
                }
            }
        ]
    };
    return (
        <>
            {!isResponsiveModule(1) && <div className="ot-match-list-container">
                {
                    fixtureList.length > 0 &&
                    <>
                                <ScrollSync enabled={true} proportional={false}>
                                    <div style={{ display: 'flex', flexDirection: 'column', position: 'relative' }}>
                                        <ScrollSyncPane>
                                            <div className='ot-match-list contains-scroll-disable'>
                                                {
                                                    fixtureList.map((item, idx) => {
                                                        if (fixtureList.length > 5 && idx % 2 != 0) { return null }
                                                        return (
                                                            <div key={idx} onClick={() => actionSelectSeasonID(item.topic_id)} className={"ot-fixture-team " + (selectedSeasonID == item.topic_id ? "active-view" : "")}>
                                                                <div className="title-subCategories">
                                                                    <div className="title">{sports_name}</div>
                                                                    <div className="desc">{item.name}</div>
                                                                </div>
                                                                {
                                                                    <div className="team-flag-view">
                                                                        <div>
                                                                            <LazyImage alt="" src={item.image_name?(FLAG_URL + item.image_name):Images.default_opinion} fallbackSrc={Images.default_opinion} />
                                                                        </div>
                                                                        {
                                                                            is_exist_live_tag(item.deadline) ?
                                                                                <div className="live-tag-container">
                                                                                    <span className="view-tag">{AppLabels.LIVE}</span>
                                                                                </div>
                                                                                :
                                                                                <></>
                                                                        }
                                                                    </div>
                                                                }
                                                            </div>
                                                        )
                                                    })
                                                }
                                            </div>
                                        </ScrollSyncPane>
                                        {
                                            fixtureList.length > 5 &&
                                                <ScrollSyncPane>
                                                    <div style={{ marginTop: '-15px' }} className='ot-match-list contains-scroll-disable'>
                                                        {
                                                            fixtureList.map((item, idx) => {
                                                                if (idx % 2 == 0) { return null }
                                                                return (
                                                                    <div key={idx} onClick={() => actionSelectSeasonID(item.topic_id)} className={"ot-fixture-team " + (selectedSeasonID == item.topic_id ? "active-view" : "")}>
                                                                        <div className="title-subCategories">
                                                                            <div className="title">{sports_name}</div>
                                                                            <div className="desc">{`${item.name}`}</div>
                                                                        </div>
                                                                            <div className="team-flag-view">
                                                                                <div className='rt-img'>
                                                                                    <LazyImage alt="" src={item.image_name?(FLAG_URL + item.image_name):Images.default_opinion} fallbackSrc={Images.default_opinion} />
                                                                                </div>
                                                                                {
                                                                                    is_exist_live_tag(item.deadline) ?
                                                                                        <div className="live-tag-container">
                                                                                            <span className="view-tag">{AppLabels.LIVE}</span>
                                                                                        </div>
                                                                                        :
                                                                                        <></>
                                                                                }
                                                                            </div>
                                                                    </div>
                                                                )
                                                            })
                                                        }
                                                    </div>
                                                </ScrollSyncPane>
                                        }
                                    </div>
                                </ScrollSync>
                    </>
                }
            </div>}
            {isResponsiveModule(1) && <div className="ot-match-slider">
                <Slider {...settings}>
                    {
                        fixtureList.map((item, idx) => {
                            return (
                                <div key={idx} onClick={() => actionSelectSeasonID(item.topic_id)} className={"ot-fixture-team " + (selectedSeasonID == item.topic_id ? "active-view" : "")}>
                                    {
                                        <div className="team-flag-view ot-flag-l">
                                            <div>
                                                <LazyImage alt="" src={item.image_name?(FLAG_URL + item.image_name):Images.default_opinion} fallbackSrc={Images.default_opinion}/>
                                            </div>
                                        </div>
                                    }
                                    <div className="title-match-vs">
                                   <div className="txt-title">{`${item.name}`}</div>
                                        <div className="text-schedule-date">
                                            {
                                                is_exist_live_tag(item.deadline) ?
                                                    <span className="view-tag">{AppLabels["LIVE"]}</span>
                                                    :
                                                    <></>
                                            }
                                        </div>
                                    </div>
                                </div>
                            )
                        })
                    }
                </Slider>
            </div>}
        </>
    )
};
const is_exist_live_tag = (scheduled_date) => {
    var start_time = new Date(moment.utc(scheduled_date).local()).getTime();
    var end_time = new Date().getTime();
    return end_time >= start_time
}

export default FixtureItem;
