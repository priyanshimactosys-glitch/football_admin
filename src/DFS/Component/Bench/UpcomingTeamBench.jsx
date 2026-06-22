import React from "react";
import { Modal, OverlayTrigger, Tooltip } from "react-bootstrap";
import _ from 'lodash';
import { useHistory } from 'react-router-dom';
import Images from "components/images";
import { formatEntryFee, isResponsiveModule, Utilities } from "Utilities/Utilities";
import { AL, AppLabels } from "helper/AppLabels";
import * as Constants from "helper/Constants";
import { SportsIDs } from "JsonFiles";
import LazyImage from "LazyImage";

const UpcomingTeamBench = (props) => {
    const { is_open, redirectListOrBackups, hideClearModal, benchPlayer, isFromBench, isEdit, isFromMyTeams } = props
    return (
        <div>
            <Modal
                show={is_open}
                className={`inactive-modal gps bench-backup-player-modal bench-backup-player-modal-responsive ${isResponsiveModule() ? "bench-backup-player-modal-filter-responsive" : ""} bench-up-player-modal `}
                style={{ zIndex: 2000, background: 'none' }}
                onHide={hideClearModal}
                bsClass={`${isResponsiveModule() ? 'responsive-modal' : ''} modal`}
            >
                <Modal.Header className="bench-header">

                    <OverlayTrigger trigger={['click']} placement="right" overlay={
                        <Tooltip id="tooltip" className="tooltip-featured">
                            <ul>
                                <li>{AL.BENCH_RULE1}</li>
                                <li>{AL.BENCH_RULE2}</li>
                                <li>{AL.BENCH_RULE3}</li>
                            </ul>
                        </Tooltip>
                    }>
                        <div className="bench bench-lft bench-inherit">
                            <i className="icon-info"></i>
                        </div>
                    </OverlayTrigger>
                    <Modal.Title>{AppLabels.BACKUPS}</Modal.Title>
                    <div className="modal-right">
                        {(isFromMyTeams || isEdit) && !isFromBench && <i className="icon-edit-line" onClick={() => {redirectListOrBackups(true)}} />}
                        <i onClick={() => { hideClearModal(); }} className={` ${isResponsiveModule() ? "icon-close" : "icon-arrow-down"}`} />
                    </div>
                </Modal.Header>
                <Modal.Body className={"pointer-events-auto"}>
                    <div className="bench">
                        <div className="shw-backup-container">
                            {
                                benchPlayer.map((itm, idx) => {
                                    let objPlayer = benchPlayer[idx]
                                    if (objPlayer.player_team_id) {
                                        return (
                                            <div className='backup-contains'>
                                                <div className="player-contains">
                                                    <span className="backup-vv">B{idx + 1}</span>
                                                    <div className="position-cnr">
                                                        {itm.position}
                                                    </div>
                                                    <LazyImage src={Utilities.playerJersyURL(objPlayer.jersey)} alt="" />
                                                    {(Constants.AppSelectedSport != SportsIDs.MOTORSPORTS && Constants.AppSelectedSport != SportsIDs.tennis) ?
                                                        <div className={`pos-view-item ${isResponsiveModule(1)}`}>
                                                            <div className={`player-name ${Constants.AppSelectedSport == SportsIDs.golf ? 'golf' : ''}`}><span className='player-name-mask'>{itm.full_name}</span></div>
                                                            <div className={`player-postion  ${Constants.AppSelectedSport == SportsIDs.golf ? 'golf' : 'not-motor-sport'} ${isResponsiveModule(3) ? 'not-desktop' : ''}`}>
                                                            {Utilities.getMasterData().currency_code + formatEntryFee(itm.salary)}
                                                            </div>
                                                        </div>
                                                        :
                                                        <>
                                                            <div className="player-name"><span className='player-name-mask'>{itm.full_name}</span></div>
                                                            <div className={`player-postion`}>
                                                                {Utilities.getMasterData().currency_code + formatEntryFee(itm.salary)}
                                                            </div>
                                                        </>
                                                    }
                                                </div>
                                            </div>
                                        )
                                    }

                                })
                            }
                        </div>
                    </div>
                </Modal.Body>

            </Modal>
        </div>
    );
};

export default UpcomingTeamBench;
