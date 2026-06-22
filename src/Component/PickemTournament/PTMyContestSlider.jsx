import React, { Component, lazy, Suspense } from "react";
import  { AL } from "../../helper/AppLabels";
import { SessionStorage, Utilities, _Map, _filter, isDateTimePast, isResponsiveModule } from "../../Utilities/Utilities";
import CountdownTimer from '../../views/CountDownTimer';
import { MomentDateComponent } from "../../Component/CustomComponent";
import { AppSelectedSport } from "helper/Constants";
import Images from "components/images";
import LazyImage from "LazyImage";
const ReactSlickSlider = lazy(() => import('../CustomComponent/ReactSlickSlider'));
class PTMyContestSlider extends Component {
    constructor(props) {
        super(props);
        this.state = {
            checked: false,
            tooltipOpen: false,
            emailID: '',
            PTSports: SessionStorage.get('PTSportList'),
            isFeatured: AppSelectedSport == '0'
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
    showTourTimimg = (item) => {
        let sDate = new Date(Utilities.getUtcToLocal(item.start_date))
        let game_starts_in = Date.parse(sDate)
        item['game_starts_in'] = game_starts_in;
        return <>
            {
                item.status == 3 ?
                    <div className="tag comp">
                        {AL.COMPLETED}
                    </div>
                    :
                    <>
                        {
                            isDateTimePast(item.start_date)
                                ?
                                <div className="tag-live-view">
                                    {AL.LIVE}
                                    <div className={`arrow-container `}>
                                        <i className="icon-arrow-right iocn-first"></i>
                                        <i className="icon-arrow-right iocn-second"></i>
                                        <i className="icon-arrow-right iocn-third"></i>
                                    </div>
                                </div>
                                :
                                <span>
                                    {
                                        Utilities.showCountDown(item) ?
                                            <div className="countdown time-line">
                                                {item.game_starts_in &&
                                                    (Utilities.minuteDiffValue({ date: item.game_starts_in }) <= 0) &&
                                                    <CountdownTimer deadlineTimeStamp={item.game_starts_in} />
                                                }
                                            </div>
                                            :
                                            <MomentDateComponent data={{ date: item.start_date, format: "D MMM - hh:mm A " }} />
                                    }
                                </span>
                        }
                    </>
            }
        </>
    }
    renderPrefix = (i) => {
        var j = i % 10,
            k = i % 100;
        if (j == 1 && k != 11) {
            return i + "st";
        }
        if (j == 2 && k != 12) {
            return i + "nd";
        }
        if (j == 3 && k != 13) {
            return i + "rd";
        }
        return i + "th";
    }
    gotoDetails=(item)=>{
        this.props.gotoDetails(item)
    }
    getSportsName = (data) => {
        const { PTSports } = this.state
        const selSports = _filter(PTSports, obj => obj.sports_id == data.sports_id)[0] || {}
        return selSports.name
    }
    render() {
        const { FixtureData, goToMyContest } = this.props;
        const { isFeatured } = this.state;
        var settings = {
            touchThreshold: 10,
            infinite: false,
            slidesToScroll: 1,
            slidesToShow: 2.2,
            variableWidth: false,
            initialSlide: 0,
            dots: false,
            autoplay: false,
            autoplaySpeed: 5000,
            centerMode: false,
            centerPadding: "13px",
            responsive: [
                {
                    breakpoint: 5000,
                    settings: "unslick"
                },
                {
                    breakpoint: 550,
                    settings: {
                        slidesToShow: 1.6,
                        centerPadding: "0",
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
                    <div {...{className: `my-lobby-fixture mt-0 ${isResponsiveModule(1)}`}}>
                        <Suspense fallback={<div />} >
                            <ReactSlickSlider settings={settings}>
                                {
                                    FixtureData.map((item, idx) => {
                                        return (
                                            <ul key={item.collection_master_id + idx}>
                                                <li key={idx} style={{ position: 'relative', }}>
                                                    <div className={`new-dm-fixture-card new-pick with-tour ${item.is_winner && item.is_winner != '0' ? " joined-view-winner" : ""}`}
                                                        onClick={()=>this.gotoDetails(item)}>
                                                        <div className="time-sec">
                                                            {this.showTourTimimg(item)}
                                                            {
                                                                isFeatured &&
                                                                <div className="new-match-sports-tag">{this.getSportsName(item)}</div>
                                                            }
                                                        </div>
                                                        <div className="tour-title">{item.name}</div>
                                                        <div className="predict-rank-text">
                                                                <div>
                                                                    {
                                                                        (item.status == 3 || (Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') > Utilities.getFormatedDateTime(Utilities.getUtcToLocal(item.start_date), 'YYYY-MM-DD HH:mm ')))
                                                                            ?
                                                                            <span className={`rank-txt pickem-rank ${item.is_winner && item.is_winner != '0' ? ' succ' : ''}`}>
                                                                                {item.is_winner && item.is_winner != '0' &&
                                                                                    <div className='winner-view'>
                                                                                        <span>{AL.WON}
                                                                                            <span className='ml-1'>
                                                                                                {item.amount > 0 ? <>{Utilities.getMasterData().currency_code}  {item.amount}</> : item.bonus > 0 ? <><i style={{ display: 'inlineBlock' }} className="icon-bonus"></i>{item.bonus} </> : item.coin > 0 ? <> <LazyImage alt='' style={{ marginRight: '2px', marginBottom: '1px' }} src={Images.IC_COIN} width="14px" height="14px" />{item.coin} </> : item.merchandise ? item.merchandise : '--'}
                                                                                            </span>
                                                                                        </span>
                                                                                    </div>
                                                                                }
                                                                                {item.game_rank == '0' && <span>--</span>}
                                                                                {item.game_rank !== '0' && <span>{this.renderPrefix(item.game_rank)} {AL.RANK}</span>}
                                                                            </span>
                                                                            :
                                                                            <span className='rank-txt'>
                                                                                <span>{item.predict_count || 0} {AL.PREDICTED}</span>
                                                                            </span>
                                                                    }
                                                                </div>
                                                                {item.is_private == '1' && <div className="private-contest-p ">P</div>}
                                                            </div>
                                                    </div>
                                                </li>
                                            </ul>
                                        )
                                    })
                                }
                            </ReactSlickSlider></Suspense>
                            {
                               !isResponsiveModule(3) &&
                                <div className="pickem-joined-contest">
                                    <ul>
                                        {
                                            FixtureData.map((item, idx) => {
                                                return (
                                                    <li key={idx}>
                                                        <div className={`new-dm-fixture-card new-pick with-tour`}
                                                            onClick={() => this.gotoDetails(item)}>
                                                            <div className="time-sec">
                                                                {this.showTourTimimg(item)}
                                                                {
                                                                    isFeatured &&
                                                                    <div className="new-match-sports-tag">{this.getSportsName(item)}</div>
                                                                }
                                                            </div>
                                                            <div className="tour-title">{item.name}</div>
                                                            <div className="tag-sec">
                                                                <div className="tag"> {item.match_count || 0} {AL.FIXTURES}</div>
                                                            </div>
                                                            <div className="btm-sec btm-sec-private">
                                                               <div>
                                                               {
                                                                    (item.status == 3 || (Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') > Utilities.getFormatedDateTime(Utilities.getUtcToLocal(item.start_date), 'YYYY-MM-DD HH:mm ')))
                                                                        ?
                                                                        <span className={`rank-txt pickem-rank ${item.is_winner && item.is_winner != '0' ? ' succ' : ''}`}>
                                                                            {
                                                                                item.is_winner && item.is_winner != '0' && <i className="icon-trophy"></i>
                                                                            }
                                                                            {item.game_rank == '0' && <span>--</span>}
                                                                            {item.game_rank !== '0' && <span>{this.renderPrefix(item.game_rank)} {AL.RANK}</span>}
                                                                        </span>
                                                                        :
                                                                        <span className='rank-txt'>
                                                                            <span>{item.predict_count || 0} {AL.PREDICTED}</span>
                                                                        </span>
                                                                }
                                                               </div>
                                                               {item.is_private == '1' && <div className="private-contest-p private-contest-mycontest">P</div>}
                                                            </div>
                                                        </div>
                                                    </li>
                                                )
                                            })
                                        }
                                    </ul>
                                    <a className="btn btn-tr-custom" onClick={() => goToMyContest()}>{AL.VIEW} {AL.All}</a>
                                </div>
                            }
                    </div>
        );
    }
}
export default PTMyContestSlider;