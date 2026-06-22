import React, { useEffect, useRef, useState } from "react";
import 'react-tabs-scrollable/dist/rts.css'
import Slider from "react-slick";
import { Utilities, _Map, _chunk, _debounce, _filter, _isEmpty, getPropsName, _reduce } from "../../../../Utilities/Utilities";
import { CommonLabels } from "../../../../helper/AppLabels";
import { MomentDateComponent } from '../../../CustomComponent';
import { AppLabels } from "../../../../helper/AppLabels";
import WSManager from '../../../../WSHelper/WSManager';
import * as WSC from "../../../../WSHelper/WSConstants";
import { BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, ResponsiveContainer, ReferenceLine } from "recharts";
import LazyImage from 'LazyImage';
import PropsImage from "../PropsImage";
const API = {
    GET_PLAYER_CARD: WSC.propsURL + "props/lobby/get_player_card_stats"
}
const PropsPlayerCard = ({
    windowWidth,
    is_add_screen,
    isResponsive,
    seletcedProps = [],
    list = [],
    item = {},
    player_idx = 0,
    player_season_id = null,
    tournament_type = null,
    onHide = () => { },
    handleChecked = () => { },
    PropsEntryStripeData = {},
    hideStrip = false,
    user_team_id,
    isPropsDark,
    ...props }) => {
    const sliderRef = useRef();
    // const settings = {
    //     touchThreshold: 10,
    //     infinite: false,
    //     slidesToScroll: 1,
    //     slidesToShow: 1,
    //     initialSlide: 0,
    //     centerPadding: '15px',
    //     dots: false,
    //     autoplay: false,
    //     centerMode: true,
    //     variableWidth: true,
    //     responsive: [
    //         {
    //             breakpoint: 480,
    //             settings: {
    //                 variableWidth: false,
    //                 slidesToShow: 1.1,
    //             }
    //         },
    //     ]
    // };
    var settings = {
        touchThreshold: 10,
        infinite: false,
        slidesToScroll: 1,
        slidesToShow: 1,
        variableWidth: false,
        initialSlide: 0,
        dots: false,
        arrows: false,
        centerMode: true,
        responsive: [
            {
                breakpoint: 550,
                settings: {
                    slidesToShow: 1,
                    className: "center",
                    centerPadding: "20px",
                }

            },
        ]
    };
    const perChunk = 3;
    const [init, setInit] = useState(false);
    const [chunkArr, setChunkArr] = useState([]);
    const [currentChunkArr, setCurrentChunkArr] = useState([]);
    const [chunkIndex, setChunkIdx] = useState(0);
    const [playerIndex, setPlayerIndex] = useState(0);
    const [playerCard, setPlayerCard] = useState({
        [player_season_id]: item,
        [tournament_type]: item,
    })
    const [sliderSetting, setSliderSetting] = useState(settings)
    const [loading, setLoading] = useState(false);
    const getPlayerCard = (season_prop_id, tournament_value, bool = true) => {
        if (playerCard[season_prop_id] && bool) return;
        WSManager.Rest(API.GET_PLAYER_CARD, { 'season_prop_id': season_prop_id, "tournament_type": tournament_value }).then(({ response_code, data, ...res }) => {
            if (response_code == WSC.successCode) {
                setPlayerCard((prev) => ({
                    ...prev, [season_prop_id]: data
                }))
            }
        });
    }
    const isActive = (item) => {
        return _filter(seletcedProps, obj => obj.season_prop_id == item.season_prop_id).length == 1 ? 'active' : ''
    }
    const isMore = (item) => {
        const seletcedItem = seletcedProps.find(obj => obj.season_prop_id == item.season_prop_id)
        if (seletcedItem && seletcedItem.type == 1) {
            return 'active'
        }
        return ""
    }
    const isLess = (item) => {
        const seletcedItem = seletcedProps.find(obj => obj.season_prop_id == item.season_prop_id)
        if (seletcedItem && seletcedItem.type == 2) {
            return 'active'
        }
        return ""
    }
    const afterChange = (idx) => {
        onHandleChange(idx)
         let settings = {
                touchThreshold: 10,
                infinite: false,
                slidesToScroll: 1,
                slidesToShow: 1,
                variableWidth: false,
                initialSlide: 0,
                dots: false,
                arrows: false,
                centerMode: true,
                responsive: [
                    {
                        breakpoint: 550,
                        settings: {
                            slidesToShow: 1,
                            className: "center",
                            centerPadding: "20px",
                        }

                    },
                ]
            };
        if (idx == currentChunkArr.length) {
             settings = {
                touchThreshold: 10,
                infinite: false,
                slidesToScroll: 1,
                slidesToShow: 1,
                variableWidth: false,
                initialSlide: 0,
                dots: false,
                arrows: false,
                centerMode: true,
                responsive: [
                    {
                        breakpoint: 550,
                        settings: {
                            slidesToShow: 1,
                            className: "center",
                            centerPadding: "5px",
                        }

                    },
                ]
            };
            setSliderSetting(settings)
            setChunkIdx((prev => (prev + 1)))
            if (chunkArr[chunkIndex + 1]) {
                setCurrentChunkArr((prev) => ([...prev, ...chunkArr[chunkIndex + 1]]))
            }
        }else{
              settings = {
                touchThreshold: 10,
                infinite: false,
                slidesToScroll: 1,
                slidesToShow: 1,
                variableWidth: false,
                initialSlide: 0,
                dots: false,
                arrows: false,
                centerMode: true,
                responsive: [
                    {
                        breakpoint: 550,
                        settings: {
                            slidesToShow: 1,
                            className: "center",
                            centerPadding: "20px",
                        }

                    },
                ]
            };
            setSliderSetting(settings);
        }
    }
    const beforeChange = () => {
    }
    const onHandleChange = _debounce((idx) => {
        if (!idx) return;
        setPlayerIndex(idx);
        const _item = currentChunkArr[idx - 1];
        getPlayerCard(_item.season_prop_id, _item.tournament_type)
    }, 300)
    useEffect(() => {
        document.body.classList.add("hide-scroll");
        getPlayerCard(player_season_id, tournament_type, false)
        return () => { }
    }, [])
    useEffect(() => {
        setChunkArr(_chunk(list, perChunk))
        return () => {
            document.body.classList.remove("hide-scroll");
        }
    }, [list])
    useEffect(() => {
        setInit(true)
        let _idx = Math.floor(player_idx / perChunk)
        let _chunkArr = chunkArr[_idx]
        setChunkIdx(_idx)
        setCurrentChunkArr(_chunkArr)
        if (_chunkArr) {
            const slideIdx = _chunkArr.findIndex((obj) => obj.season_prop_id === player_season_id);
            if ((slideIdx + 1) % perChunk === 0) {
                if (chunkArr[_idx + 1]) {
                    setCurrentChunkArr((prev) => ([...prev, ...chunkArr[_idx + 1]]))
                }
                sliderRef.current.slickGoTo(slideIdx);
            }
            if ((slideIdx + 2) % perChunk === 0) {
                sliderRef.current.slickGoTo(slideIdx);
            }
            if (slideIdx % 4 === 0 && _idx != 0) {
                setCurrentChunkArr((prev) => ([
                    ...(chunkArr[_idx - 1] || [])
                    , ...prev]))
                sliderRef.current.slickGoTo(perChunk + slideIdx);
            }
        }
        return () => { }
    }, [chunkArr])
    return (
        <>
            <div className={`player-card-backdrop show ${isResponsive ? "responsive_modal" : ""} `} onClick={() => onHide()} />
            <div onClick={() => onHide()} className={`player-card-wrap  ${isResponsive ? `responsive_modal top15 ${currentChunkArr ? (currentChunkArr.length == 1 ? "left40" : currentChunkArr.length == 2 ? "" : "") : ""}` : ""} ${isPropsDark ? 'dark-modal' : ''}`}>
                <i className="icon-close" onClick={onHide} />
                <div onClick={(e) => e.stopPropagation()}>
                    {
                        init &&
                        <Slider
                            {...sliderSetting}
                            afterChange={(e) => afterChange(e + 1)}
                            beforeChange={(e) => beforeChange(e)}
                            ref={sliderRef}
                        >
                            {
                                _Map(currentChunkArr, (item, idx) => {
                                    return (
                                        <div className="player-card-modal" key={idx}>
                                            <PlayerCardSlide {...{
                                                item: { ...item, ...(!_isEmpty(playerCard) ? playerCard[item.season_prop_id] : {}) },
                                                handleChecked,
                                                isActive,
                                                isMore,
                                                isLess,
                                                posting: playerCard[item.season_prop_id],
                                                propsList: props.propsList,
                                                hideStrip,
                                                loading
                                            }} />
                                        </div>
                                    )
                                })
                            }
                        </Slider>
                    }
                </div>
                <i className="icon-close" onClick={onHide} />
            </div>
        </>
    )
}
export default PropsPlayerCard
const PlayerCardSlide = ({ item = {}, handleChecked, isActive, isMore, isLess, posting, propsList, hideStrip, loading }) => {
    const [chartData, setChartData] = useState([]);
    let team_name = item.team_id == item.away_id ? item.away : item.home
    let opp_name = item.team_id == item.away_id ? item.home : item.away
    let jersey = item.team_id == item.away_id ? item.away_jersey : item.home_jersey
    const getAverage = (data) => {
        const sumOfScores = data.reduce((sum, obj) => sum + parseInt(obj.score), 0);
        return (sumOfScores / data.length).toFixed(1);
    }
    useEffect(() => {
        const _chartData = _Map(item.stats, obj => {
            return {
                ...obj, score: Number(obj.score)
            }
        })
        setChartData(_chartData)
        return () => { }
    }, [item])
    return (
        <div className="props-player-web-container">
            <div
                className={`props-player-card`}
            >
                <div className="d-flex">
                    <PropsImage isPlayerImage= {item.player_image != ""} src={Utilities.playerJersyURL(item.player_image != "" ? item.player_image : jersey)} className='jersey' />
                    <div className='j-block'>
                        <h6 className='name'>{item.full_name}</h6>
                        <span className='match'>{team_name} - {item.position}</span>
                        <div className='score'>
                            <span className='points'>{item.points}</span>
                            <span className='runs'>
                                {item.props_name?item.props_name:getPropsName(propsList, item.prop_id)}
                            </span>
                        </div>
                    </div>
                </div>
                <span className='timing'> <i class="icon-time-lock" /> {Utilities.getFormatedDateTime(item.scheduled_date, 'ddd, MMM DD hh:mm A ')} |<span className="vs-td"> vs {opp_name}</span></span>
            </div>
            <div className="props-lower-card">
                {
                    posting && _isEmpty(item.stats) ?
                        <div className="no-data-container">
                            <h3>{AppLabels.NO_DATA_FOUND}</h3>
                        </div>
                        :
                        <>
                            {
                                posting ?
                                    <>
                                        {
                                            !_isEmpty(chartData) &&
                                            <div className="props-graph">
                                                <ResponsiveContainer width="100%" height={150}>
                                                    <BarChart data={chartData} margin={{
                                                        top: 20,
                                                        right: 80,
                                                        left: 20,
                                                        bottom: 0
                                                    }}>
                                                        <CartesianGrid />
                                                        <XAxis
                                                            tick={false}
                                                            dataKey="score"
                                                            axisLine={{ color: '#51505F' }}
                                                            tickSize={1}
                                                        />
                                                        <YAxis
                                                            axisLine={{ color: '#51505F' }}
                                                            tickSize={1}
                                                            width={20}
                                                            tick={{ fill: '#999999', fontSize: 14, fontWeight: 'bold' }} />
                                                        <ReferenceLine strokeDasharray="5 5" y={item.points} stroke={'#51505F'} label={<ReferenceLabel value={`${item.points}`} />} />
                                                        <Bar dataKey="score">
                                                            {chartData.map((entry, index) => (
                                                                <Cell
                                                                    radius={[100, 100, 0, 0]}
                                                                    width={17}
                                                                    cursor="pointer"
                                                                    fill={entry.score > item.points ? '#0DAE6F' : '#D84646'}
                                                                    key={`cell-${index}`}
                                                                />
                                                            ))}
                                                        </Bar>
                                                    </BarChart>
                                                </ResponsiveContainer>
                                            </div>
                                        }
                                        {
                                            item.stats &&
                                            <div className="props-avg">
                                                <div className="avg-text">
                                                    {CommonLabels.AVG_LAST} {item.stats.length}
                                                </div>
                                                <div className="avg-points">
                                                    {
                                                        getAverage(item.stats)
                                                    }
                                                </div>
                                            </div>
                                        }
                                        {item.stats && item.stats.length > 0 && <div className="props-table">
                                            <div className="heading d-flex">
                                                <span className="day">{AppLabels.DAY}</span>
                                                <span className="opp">{CommonLabels.OPP}</span>
                                                <span className="runs">{getPropsName(propsList, item.prop_id)}</span>
                                            </div>
                                            <div className="props-table-inner">
                                                {item.stats && item.stats.map((stats) => {
                                                    return (
                                                        <div className="body d-flex">
                                                            <span className="day value">
                                                                <MomentDateComponent data={{ date: stats.match_date, format: "MMM D" }} />
                                                            </span>
                                                            <span className="opp value">{stats.away}</span>
                                                            <span className="runs value">{stats.score}</span>
                                                        </div>
                                                    )
                                                })
                                                }
                                            </div>
                                            {
                                                _isEmpty(item.stats) &&
                                                <div className="no-data-playercard">
                                                    No data
                                                </div>
                                            }
                                        </div>}
                                    </>
                                    :
                                    <>
                                        <div className="plloader" />
                                    </>
                            }
                        </>
                }
            </div>
            <div className='more-less-player-block'>
                <div {...{ className: `toggle-btn  ${isMore(item)}`, }} onClick={() => handleChecked(item, 1)}>
                    {AppLabels.MORE}
                </div>
                <div {...{ className: `toggle-btn ${isLess(item)}`, }} onClick={() => handleChecked(item, 2)}>
                    {AppLabels.STCK_PS_29}
                </div>
            </div>
        </div>
    )
}
const CustomLabel = props => {
    return (
        <g>
            <rect
                x={props.viewBox.x}
                y={props.viewBox.y}
                width={30}
                height={35}
            />
            <text x={props.viewBox.x} y={props.viewBox.y} fill="#333" dy={20} dx={30}>
                {props.text}
            </text>
        </g>
    );
};
const ReferenceLabel = (props) => {
    const {
        fill, value, textAnchor,
        fontSize, viewBox, dy, dx,
    } = props;
    const x = viewBox.width + viewBox.x + 10;
    const y = viewBox.y - 17;
    return (
        <foreignObject width="30" height="35"
            x={x} y={y}
            dy={dy}
            dx={dx}
            fill={fill}
            fontSize={fontSize || 12}
            textAnchor={textAnchor}>
            <div className="project-referenceline">
                Proj. <br />{value}
            </div>
        </foreignObject>
    )
}