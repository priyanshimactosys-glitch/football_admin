import React from "react";
import { Modal, OverlayTrigger, Tooltip } from "react-bootstrap";
import _ from 'lodash';
import Images from "components/images";
import { isResponsiveModule, Utilities } from "Utilities/Utilities";
import { AL, AppLabels } from "helper/AppLabels";
import { Trans } from "react-i18next";
import LazyImage from "LazyImage";
const LiveBenchModal = (props) => {
    const { is_open, arrOfPlayer, hideClearModal, benchPlayer, teamDetails } = props
    const returnArray = (benchArray) => {
        let mainArray = [];
        if (arrOfPlayer.length > 0) {
            benchArray.map((e) => {
                let findData = teamDetails.player_list.find((itm) => e.player_in_id == itm.player_team_id)
                if (findData) {
                    mainArray.push({ benchData: findData, pitchData: e })
                }
            })
        }
        return mainArray
    }
    return (
        <div>
            <Modal
                show={is_open}
                className={`inactive-modal gps bench-substitute-player-modal bench-substitute-player-modal-responsive ${isResponsiveModule() ? "bench-substitute-player-modal-filter-responsive" : ""} substitute-player-modal `}
                style={{ zIndex: 2000, background: 'none' }}
                bsClass={`${isResponsiveModule() ? 'responsive-modal' : ''} modal`}
                onHide={hideClearModal} 
            >
                <Modal.Header className="bench-header">
                    <OverlayTrigger trigger={['click']} placement="bottom" overlay={
                        <Tooltip  id="tooltip" className="tooltip-featured">
                            <ul>
                                <li>{AL.BENCH_RULE1}</li>
                                <li>{AL.BENCH_RULE2}</li>
                                <li>{AL.BENCH_RULE3}</li>
                            </ul>
                        </Tooltip>
                    }>
                        <div className="bench-lft">
                            <i className="icon-info"></i>
                        </div>
                    </OverlayTrigger>
                    <Modal.Title>{AL.BACKUPS}</Modal.Title>
                    <div className="modal-right" onClick={() => {hideClearModal(); }}>
                        <i  className={` ${isResponsiveModule() ? "icon-arrow-down" : "icon-arrow-down"}`} />
                    </div>
                </Modal.Header>
                <Modal.Body className={"pointer-events-auto"}>
                    <div className="live-bench">
                        <div className="header-bench">
                            <span><Trans>{AL.In}</Trans></span>
                            <span><Trans>{AL.Out}</Trans></span>
                        </div>
                        {
                            benchPlayer.filter((e) => e.player_in_id != 0).length > 0 ?
                                <div className="player-list">
                                    {
                                        returnArray(benchPlayer.filter((e) => e.player_in_id != 0)).map((objData, idx) => {
                                            let benchObj = objData.benchData;
                                            let pitchObj = objData.pitchData;
                                            return (
                                                <div className="half-container">
                                                    <div key={pitchObj.player_uid} className={"item-player-modal used"}>
                                                        <div className="player-name-view">
                                                            <div className="info-view">
                                                                <div className="order-pos-modal">{`B${idx + 1}`}</div>
                                                               
                                                            </div>
                                                            <div className="jersy-container">
                                                                <LazyImage className="jersy-view" src={Utilities.playerJersyURL(pitchObj.jersey)} alt="" />
                                                                <div className="player-name-view">
                                                                    <div className="name">{Utilities.formatPlayerName(pitchObj.full_name)}</div>
                                                                    <div className="d-flex-r">{ <span className="team-name-abr">{`${pitchObj.team_abbr} - ${pitchObj.position}`}</span>}</div>
                                                                 </div>
                                                            </div>
                                                        </div>
                                                        <div className="sub-in-ctr">
                                                        <LazyImage className="sub-in" alt="" src={Images.SUB_IN} />
                                                        {<div className="pts-view">{pitchObj.score?`${parseInt(pitchObj.score)} Pts`:''} </div>}
                                                        </div>
                                                    </div>
                                                    <div key={benchObj.player_uid} className={"item-player-modal right"}>
                                                        <div className="player-name-view right">
                                                            <div className="jersy-container right">
                                                                <LazyImage className="jersy-view right" src={Utilities.playerJersyURL(benchObj.jersey)} alt="" />
                                                                <div className="player-name-view right">
                                                                    <div className="name">{Utilities.formatPlayerName(benchObj.full_name)}</div>
                                                                    <div className="d-flex-r">{ <span className="team-name-abr">{`${benchObj.team_abbr} - ${benchObj.position}`}</span>}</div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div>
                                                        <LazyImage className="sub-in right" alt="" src={Images.SUB_OUT} />
                                                        {<div className="pts-view">{benchObj.score?`${parseInt(benchObj.score)} pts`:'0 pts'} </div>}
                                                        </div>
                                                    </div>
                                                </div>
                                            )
                                        })
                                    }
                                </div>
                                :
                                <div className="value-bench">
                                    <span>0 {AL.Players}</span>
                                    <span>0 {AL.Players}</span>
                                </div>
                        }
                        {
                            benchPlayer.filter((e) => e.player_in_id == 0).length > 0 &&
                            <>
                                <div className="txt-Unused-Backups">{AL.Unused_Backups}</div>
                                <div className="player-container-modal">
                                    {
                                        benchPlayer.filter((e) => e.player_in_id == 0).map((itmPlayer, idx) => {
                                            return (
                                                <div key={itmPlayer.player_uid} className={"item-player-modal"}>
                                                    <div className="player-name-view">
                                                        <div className="info-view">
                                                            <div className="order-pos-modal">{`B${benchPlayer.filter((e) => e.player_in_id != 0).length + idx + 1}`}</div>
                                                         </div>
                                                        <div className="jersy-container">
                                                            <LazyImage className="jersy-view" src={Utilities.playerJersyURL(itmPlayer.jersey)} alt="" />
                                                            <div className="player-name-view">
                                                                <div className="name">{Utilities.formatPlayerName(itmPlayer.full_name)}</div>
                                                                <div className="d-flex-r">{ <span className="team-name-abr">{`${itmPlayer.team_abbr} - ${itmPlayer.position}`}</span>}
                                                                
                                                                <div className="pts-view pd-l">{`${itmPlayer.score ?parseInt(itmPlayer.score):'0'} Pts`} </div>

                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )
                                        })
                                    }
                                </div>
                            </>
                        }
                    <div className="note-text pad-top">{AppLabels.SUBSTITUTE_NOTE}</div>    
                    <div className="note-text pad-bt">{AppLabels.SUBSTITUTE_NOTE_DESC}</div>    
                    </div>
                </Modal.Body>

            </Modal>
        </div>
    );
};
export default LiveBenchModal;
