import React from 'react';
import { AppLabels } from "../../../../helper/AppLabels";
import { CommonLabels } from "../../../../helper/AppLabels";
import { Utilities } from '../../../../Utilities/Utilities';
import LazyImage from 'LazyImage';
import PropsImage from '../PropsImage';

const PropsEntry = ({ is_responsive, item, toggleHandle, removePicks, prop_name, openPlayerCard, idx, isEditScreen }) => {

    const is_not_played = item.playing_announce == 1 && item.is_playing == 0
    let jersey = item.team_id == item.away_id ? item.away_jersey : item.home_jersey;

    return (
        <>
            <div className={'props-entry-card ' + (is_responsive ? "responsive-my-entry" : "")} onClick={(e) => [openPlayerCard(item, idx)]}>
                <div className="pec-top">
                    <div>
                        <div className='jersey-details'>
                            <div>
                                <PropsImage isPlayerImage= {item.player_image != ""} src={Utilities.playerJersyURL(item.player_image != "" ? item.player_image : jersey)} className='jersey' />
                            </div>
                            <div className='detailing'>
                                <div className='name-wrap'>
                                    <div className="name">{item.display_name || item.full_name}
                                    </div>
                                </div>
                                <div className='match'><span className='team-name-home'>{item.team_id == item.away_id ? item.away : item.home}</span> - {item.position}</div>
                                <div className='score-left'>
                                    <div className='points'>{item.points || item.projection_points}</div>
                                    <div className='divide' />
                                    <div className='runs'>{prop_name}</div>
                                </div>
                            </div>
                        </div>
                        <span className='timing'>
                            <i className="icon-time-lock mr-2"></i>
                            {Utilities.getFormatedDateTime(item.scheduled_date, 'ddd, MMM DD | hh:mm A')} {' | '}
                            <span className='hm-vs-aw'>vs {item.away}</span> </span>
                    </div>
                    <i class="icon-status-show"></i>
                    <div className='more-less-block'>
                        <div {...{ className: `toggle-btn ${item.type == 1 ? 'active' : ''}`, onClick: (e) => [e.stopPropagation(), toggleHandle(item, 1)] }}>
                            {AppLabels.MORE}
                        </div>
                        <div {...{ className: `toggle-btn ${item.type == 2 ? 'active' : ''}`, onClick: (e) => [e.stopPropagation(), toggleHandle(item, 2)] }}>
                            {AppLabels.STCK_PS_29}
                        </div>
                    </div>
                </div>
                {/* <div className='score'>
                    <div className='score-left'>
                        <div className='points'>{item.points || item.projection_points}</div>
                        <div className='divide' />
                        <div className='runs'>{prop_name}</div>
                    </div>
                    {isEditScreen && <span className='props-icon-close' onClick={(e) => [e.stopPropagation(), removePicks(item)]}>{AppLabels.REMOVET}</span>}
                </div> */}
               {/* {isEditScreen && */}
               <div className="remove-pick-view" onClick={(e) => [e.stopPropagation(), removePicks(item)]}>
                <i className='icon-close'/>
               </div> 
               {/* } */}
                {
                    is_not_played &&
                    <div className="pec-bottom-warning">
                        <i className="icon-warning" /> {CommonLabels.NOT_IN_TEAM}
                    </div>
                }
            </div>
        </>
    );
};

export default PropsEntry;
