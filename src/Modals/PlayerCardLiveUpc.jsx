import React, { useState, useEffect } from 'react';
import { Modal } from 'react-bootstrap';
import { _isUndefined, _Map, formatEntryFee, isResponsiveModule, Utilities } from "../Utilities/Utilities";
import { AL, AppLabels } from "../helper/AppLabels";
import Images from '../components/images';
import LazyImage from 'LazyImage';
import Slider from 'react-slick';
import { getPlayerBreakdown, getPlayerBreakdownNF } from '../WSHelper/WSCallings';

const PlayerCardLiveUpc = (props) => {
    const {
        IsPlayerCardShow,
        IsPlayerCardHide,
        playerDetails = {},
        lineupArr = [],
        selectedPlayerIndex = 0,
        IsGameTypeEnabled
    } = props;

    const [playerCard, setPlayerCard] = useState(playerDetails || {});
    const [slideOn, setSlideOn] = useState(false);
    const [currentSlide, setCurrentSlide] = useState(selectedPlayerIndex || 0);
    const [isDFSEnable] = useState(IsGameTypeEnabled && IsGameTypeEnabled("allow_dfs"));
    const [playerDataCache, setPlayerDataCache] = useState({});

    const getPlayerDetails = async (player_team_id) => {
    // Check if the player data is already cached
    if (playerDataCache[player_team_id]) {
        setPlayerCard(playerDataCache[player_team_id]);
        setSlideOn(false);
        return;
    }
    let param = {
        ...(isDFSEnable ? {} : { "league_id": playerDetails.league_id }),
        "player_team_id": player_team_id,
    };
    const api_response_data = props.IsNetworkGameContest
        ? await getPlayerBreakdownNF(param)
        : await getPlayerBreakdown(param);

    if (api_response_data) {
        // Update cache
        setPlayerDataCache(prev => ({
            ...prev,
            [player_team_id]: api_response_data
        }));
        setPlayerCard(api_response_data);
    }

    setSlideOn(false);
};

    useEffect(() => {
        if (lineupArr.length > 0) {
            const selectedPlayer = lineupArr[selectedPlayerIndex];
            if (selectedPlayer && selectedPlayer.player_team_id) {
                getPlayerDetails(selectedPlayer.player_team_id);
            }
        }
    }, [lineupArr, selectedPlayerIndex]);

    const NextArrow = ({ onClick, currentSlide, totalSlides }) => (
        <div
            className={`custom-arrow next-arrow ${currentSlide === totalSlides - 1 ? 'disabled' : ''}`}
            onClick={currentSlide === totalSlides - 1 ? null : onClick}
        >
            <span className='nxt'><i className='icon-light-arrow' /></span>
        </div>
    );

    const PrevArrow = ({ onClick, currentSlide }) => (
        <div
            className={`custom-arrow prev-arrow ${currentSlide === 0 ? 'disabled' : ''}`}
            onClick={currentSlide === 0 ? null : onClick}
        >
            <span className='prev'><i className='icon-light-arrow' /></span>
        </div>
    );

    return (
        <Modal
            onHide={IsPlayerCardHide}
            show={IsPlayerCardShow}
            bsSize="large"
            dialogClassName={isResponsiveModule() && window.innerWidth > 550 ? 'custom-modal new-player-card-modal overflow-hidden ' + isResponsiveModule(1) : "modal-full-screen"}
            className="center-modal new-player-card player-card-phase5 playercard-live"
            bsClass={(isResponsiveModule() ? 'responsive-modal' : '') + ' modal'}
            backdropClassName='zIndx1050 playercrd-backdrop'
        >
            <Slider
                dots={false}
                infinite={false}
                speed={500}
                slidesToShow={1}
                slidesToScroll={1}
                centerPadding={window.innerWidth <= 768 ? '15px' : '0px'}
                centerMode={lineupArr.length > 1}
                arrows={lineupArr.length > 0 && playerCard && playerCard.break_down ? true : false}
                nextArrow={
                    lineupArr.length > 0 && playerCard && playerCard.break_down ?
                        <NextArrow currentSlide={currentSlide} totalSlides={lineupArr.length} /> : null
                }
                prevArrow={
                    lineupArr.length > 0 && playerCard && playerCard.break_down ?
                        <PrevArrow currentSlide={currentSlide} /> : null
                }
                initialSlide={selectedPlayerIndex}
                afterChange={function (index) {
                    setCurrentSlide(index);
                    const selectedPlayer = lineupArr[index];
                    if (selectedPlayer && selectedPlayer.player_team_id) {
                        getPlayerDetails(selectedPlayer.player_team_id);
                    }
                }}
                beforeChange={() => setSlideOn(true)}
            >
                {_Map(lineupArr, function (player, index) {
                    return (
                        <div key={player.player_id}>
                            {lineupArr && playerCard.break_down && <div className='sld-div'>
                                <div className={'player-card-headeer ' + isResponsiveModule(1)}>
                                    <div className='head-back-name'>
                                        <span className='icon-for-back' onClick={IsPlayerCardHide}>
                                            <i className='icon-close' />
                                        </span>
                                        <span className={'player-info ' + isResponsiveModule(1)}>
                                        <div className='image-player-jersey'>
                                        <div className="jersey-thumb">
                                            <LazyImage src={player.jersey ? Utilities.playerJersyURL(player.jersey) : Images.DEFAULT_USER} alt="" />
                                        </div>
                                        <div className='player-point-rt'>
                                        <div className='plyr-card'>
                                            <span className='pt-lbl'>{AL.SELECTED_BY}</span>
                                            <span className='pt-val'>{slideOn ? <span className="plyr-card-shimmer" /> : (playerCard.sel_percentage || '--')}</span>
                                        </div>
                                        <div className='plyr-card'>
                                            <span className='pt-lbl'>{AL.CREDITS}</span>
                                            <span className='pt-val'>{slideOn ? <span className="plyr-card-shimmer" /> : (formatEntryFee(playerCard.salary) || "--")}</span>
                                        </div>
                                        <div className='plyr-card'>
                                            <span className='pt-lbl'>{AL.POINTS}</span>
                                            <span className='pt-val'>{slideOn ? <span className="plyr-card-shimmer" /> : (playerCard.score || '--')}</span>
                                        </div>
                                    </div>
                                    </div>
                                        </span>
                                    </div>
                                </div>
                                <div className='content-wrap-pbox'>
                                    <div className='data-blocks'>
                                        <div className='disc-full-name'>
                                            {player.full_name}
                                            {player.is_dt == '1' && <LazyImage src={Images.DREAM_TEAM_IC} />}
                                        </div>
                                    </div>
                                </div>
                                <div className='player-body-liveupc'>
                                <div className="break-down-h item-title">
                                    <div className="item-n max">{AppLabels.EVENT}</div>
                                    <div className="item-n">{AppLabels.POINTS}</div>
                                    <div className="item-n">{AppLabels.ACTUAL}</div>
                                </div>
                                {_Map(Object.keys(playerCard.break_down || {}), (key) => {
                                    return (
                                        <>
                                            {
                                                _Map(playerCard.break_down[key], (item) => {
                                                    return (<>
                                                        <div key={item.name} className="break-down-h sub">
                                                            <div className="item-n max">{item.name}</div>
                                                            <div className="item-n">{slideOn ? '--' : (item.points || '--')}</div>
                                                            <div className="item-n">{slideOn ? '--' : (formatEntryFee(item.score) || '--')}</div>
                                                        </div>
                                                        </>
                                                        )
                                                    })
                                                }
                                            </>
                                        )
                                    })}
                                    <div className="break-down-h total-ptss">
                                        <div className="item-n max">{AppLabels.TOTAL}</div>
                                        <div className="item-n"></div>
                                        <div className="item-n">{playerCard.score}</div>
                                    </div>
                                </div>
                                <div className='blank-space-view' style={{ height: "10px" }} />
                            </div>}
                        </div>
                    );
                })}
            </Slider>
        </Modal>
    );
};

export default PlayerCardLiveUpc;
