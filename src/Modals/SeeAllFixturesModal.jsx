import LazyImage from 'LazyImage';
import React, { useEffect, useState } from 'react'
import { Modal } from "react-bootstrap";
import CustomHeader from 'components/CustomHeader';
import moment from "moment";
import * as Constants from "helper/Constants";
import Images from 'components/images';
import { AppLabels } from 'helper/AppLabels';
const FLAG_URL = process.env.REACT_APP_S3_URL + 'upload/trade/topic/';

function SeeAllFixturesModal({ sports_name, mShow, mHide, isResponsive, fixtureData, liveFilter, setLiveFilter, sportsList, setSelectedSportName, timerCallback, setSelectedSportID, selectedSeasonID,
    actionSelectSeasonID }) {
    const [fixtureDataFiltered, setFixtureData] = useState(fixtureData)
    const selSport = localStorage.getItem('selectedSports')
    useEffect(() => {
        if (mShow) {
            document.body.classList.add('no-scroll');
        } else {
            document.body.classList.remove('no-scroll');
        }
        return () => document.body.classList.remove('no-scroll');
    }, [mShow]);
    useEffect(() => {
        if (liveFilter) {
            const foo = fixtureData.filter((item) => {
                return is_exist_live_tag(item.deadline)
            })
            setFixtureData(foo)
        }
        else setFixtureData(fixtureData)
    }, [liveFilter, fixtureData])
    const setLocalSports = (item) => {
        // return
        setSelectedSportName(item.name)
        setSelectedSportID(item.sports_id)
        CustomHeader.changeFilter(false, '')
        localStorage.setItem('selectedSports', item.sports_id)
        Constants.setValue.setAppSelectedSport(item.sports_id);
    }
    
    const is_exist_live_tag = (deadline) => {
        var start_time = new Date(moment.utc(deadline).local()).getTime();
        var end_time = new Date().getTime();
        return end_time >= start_time
    }
    const ItemFixture = ({ fixtureList, selectedSeasonID, actionSelectSeasonID }) => {
        return (
            <div className='ot-match-list contains-scroll-disable'>
                {
                    fixtureList.map((item, idx) => {
                        return (
                            <div key={idx} onClick={() => actionSelectSeasonID(item.topic_id)} className={"ot-fixture-team " + (selectedSeasonID == item.topic_id ? "active-view " : "")+(idx%2 != 0?'mr-0':'')}>
                                <div className="title-subCategories">
                                    <div className="title">{sports_name}</div>
                                    <div className="desc">{item.name}</div>
                                </div>
                                {
                                    item.season_type != 1 &&
                                    <div className="team-flag-view">
                                        <div>
                                            <LazyImage alt="" src={item.image_name?(FLAG_URL + item.image_name):Images.default_opinion} fallbackSrc={Images.default_opinion}/>
                                        </div>
                                        {/* <div className='rt-img'>
                                            <LazyImage alt="" src={FLAG_URL + item.away_flag} />
                                        </div> */}
                                        {
                                            item.deadline && is_exist_live_tag(item.deadline) ?
                                                <div className="live-tag-container">
                                                    <span className="view-tag">{AppLabels["LIVE"]}</span>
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
        )
    }
    return (
        <Modal
            show={mShow}
            bsSize="large"
            dialogClassName={`ui-htwop-modal modal-see-all ${liveFilter ? 'live-filter' : ''}`}
            className="stock-f"
            bsClass={`${isResponsive ? 'responsive-modal' : 'moduleft-modal '} modal`}
        >
            <Modal.Body >
                <div className="ot-match-list-container">
                         <div className='header-for-popup'>
                            <div className='left-close-modal'>
                                <a href className="" onClick={mHide}>
                                    <i className="icon-close" style={{ color: "#212121" }}></i>
                                </a>
                                <div>{AppLabels["TOPICS"]}</div>
                            </div>
                            <div className="live-txt">
                                <span>{AppLabels["LIVE"]}</span>
                                <div className={`live-circle ${liveFilter ? 'active' : ''}`} onClick={() => {
                                    setLiveFilter(!liveFilter)
                                }}>
                                    <div className="live-dot"></div>
                                </div>
                            </div>
                        </div>
                        <div className='sports-slider-top'>
                            {sportsList.map((item, index) => {
                                return (
                                    <div className={`sport-item ${Constants.AppSelectedSport == item.sports_id ? 'active' : ''}`} onClick={() => setLocalSports(item)}>{item.name}</div>
                                )
                            })}
                        </div>
                    {fixtureDataFiltered.length > 0 ?
                        <ItemFixture
                            timerCallback={timerCallback}
                            fixtureList={fixtureDataFiltered}
                            selectedSeasonID={selectedSeasonID}
                            actionSelectSeasonID={actionSelectSeasonID}
                        />
                        :
                        <div className='no-data-popup'>No Data Found</div>
                    }
                </div>
            </Modal.Body>
        </Modal>
    )
}

export default SeeAllFixturesModal