import { SportsIDs } from "JsonFiles";
import LazyImage from "LazyImage";
import { _isEmpty, _Map, isResponsiveModule, nameValue, Utilities } from "Utilities/Utilities";
import { AppLabels } from "helper/AppLabels";
import { AppSelectedSport } from "helper/Constants";
import React, { useEffect, useState } from "react";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import _ from 'lodash';

const PreviousTeamItem = ({ item, index, onSelectTeam, LobbyData, selectedTeams, activeTab, isAlreadyAdded, FinalEntryCount, showDfsMulti }) => {
    const [isExpanded, setIsExpanded] = useState(isExpanded);
    let isTourGame = LobbyData.is_tour_game == '1';
    useEffect(() => {
        setIsExpanded(false)
    }, [activeTab])
    const isMLineUp = () =>{
        return (Utilities.getMasterData().a_mt == 1 &&FinalEntryCount > 1)
    }
    const isInSelectedTeam=(itemS)=>{
        const findItem = selectedTeams.find(item=>item.lineup_master_id==itemS.lineup_master_id) 
        return findItem && findItem.lineup_master_id?true : false;
       }
    const isAllowToJoin=()=>{
        return FinalEntryCount>selectedTeams.length;
    }
    return (
        <div className={`my-team-view-main-item ${isResponsiveModule(1)}`}>
            <div className={`my-team-new-team-view-wrapper ${isResponsiveModule(1)} ${(!isTourGame) || (isTourGame && AppSelectedSport == SportsIDs.MOTORSPORTS) && (item.c_data.name || item.vc_data.name)?' other-sport ':''}`}>
                <div className={`my-team-new-team-view swtm ${AppSelectedSport == SportsIDs.MOTORSPORTS?' motor-sport-bg ':AppSelectedSport == SportsIDs.tennis?' tennis-bg ':""}`} onClick={() => { }}>
                    <div className={`top-hdr swtm`}>
                        <div className='fr-div'>
                            <span className={`team-name-st`}>{item.team_name}</span>
                        </div>
                        <div className='d-flex'>
                            {item.tag_name && item.tag_name != '' &&
                                <div className='ftrd-wrp'>
                                    <div className='txt-fetrd'>{nameValue(item.tag_name, LobbyData)}</div>
                                </div>}
                        </div>
                    </div>
                    <div className={`blk-tg-my-team-middle ${(!isTourGame) && (item.c_data.name || item.vc_data.name) ? "is_tour_game" : ""}`}>
                        {(!isTourGame) || (isTourGame && AppSelectedSport == SportsIDs.MOTORSPORTS) && (item.c_data.name || item.vc_data.name) ?
                            <>
                                <div className="left-swtm-item">
                                    { (!showDfsMulti && !isTourGame) && (AppSelectedSport == SportsIDs.MOTORSPORTS?item.position:item.team) && Object.keys(AppSelectedSport == SportsIDs.MOTORSPORTS?item.position:item.team).map(key => {
                                        return <div className="swtm-colum">
                                            <span className="team-name">{key}</span>
                                            <span className="team-point">{AppSelectedSport == SportsIDs.MOTORSPORTS?item.position[key]:item.team[key]}</span>
                                        </div>
                                    })}
                                </div>
                                <div className="right-swtm-item">
                                    {item.c_data.name && <div className="cvc-block switch-team">
                                        <div className="image-container">
                                            <LazyImage className="player-image" alt="" src={Utilities.playerJersyURL(item.c_data.jersey)} />
                                            <span className="player-post captain">{isTourGame ? 'T' : AppLabels.C.toLowerCase()}</span>
                                        </div>
                                        <div className="player-name-container-swtm">
                                            <div className="player-name-swtm">{item.c_data.name}</div>
                                        </div>
                                    </div>}
                                    {item.vc_data.name && !isTourGame && AppSelectedSport != SportsIDs.MOTORSPORTS &&
                                        <div className="cvc-block switch-team">
                                            <div className="image-container">
                                                <LazyImage className="player-image" alt="" src={Utilities.playerJersyURL(item.vc_data.jersey)} />
                                                {
                                                    !isTourGame &&
                                                    <span className="player-post vice-captain">{AppLabels.VC.toLowerCase()}</span>
                                                }
                                            </div>
                                            <div className="player-name-container-swtm vc">
                                                <div className="player-name-swtm vc">{item.vc_data.name}</div>
                                            </div>
                                        </div>}
                                </div>
                            </> :
                            <div className="my-team-tennis-player-bottom">
                                <div className="tennis-player-list">
                                    {
                                        (item.c_data.name) &&
                                        <div className='pl-name cap'> <span className="captain-icon">{AppSelectedSport == SportsIDs.MOTORSPORTS?"T":AppLabels.C}</span> {item.c_data.name}</div>
                                    }
                                    {
                                        (AppSelectedSport != SportsIDs.tennis && item.vc_data.name) &&
                                        <div className='pl-name cap'> <span className="captain-icon">{AppLabels.VC}</span> {item.vc_data.name}</div>
                                    }
                                    {
                                        _Map(item.other_pl.slice(0,
                                            ((item.c_data && !_isEmpty(item.c_data) && item.c_data.name) ?
                                                ((item.vc_data && !_isEmpty(item.vc_data) && item.vc_data.name) ? 0 : 1)
                                                : 2)

                                        ), (obj, i) => {
                                            const isLastIndex = i === (item.other_pl.slice(0,
                                                ((item.c_data && !_isEmpty(item.c_data) && item.c_data.name) ?
                                                    ((item.vc_data && !_isEmpty(item.vc_data) && item.vc_data.name) ? 0 : 1)
                                                    : 2)

                                            )).length - 1;
                                            return (
                                                <div key={i} {...{ className: `pl-name ${isLastIndex ? 'last' : ''}` }}>{obj}</div>
                                            )
                                        })
                                    }
                                    {
                                        item.other_pl.length > (
                                            (item.c_data && !_isEmpty(item.c_data) && item.c_data.name) ?
                                                ((item.vc_data && !_isEmpty(item.vc_data) && item.vc_data.name) ? 0 : 1)
                                                :
                                                2
                                        )
                                        &&
                                        <OverlayTrigger rootClose trigger={['hover']} placement="bottom" overlay={
                                            <Tooltip id={`tooltip_${index}`}
                                                className="pl-remains">
                                                {
                                                    _Map(item.other_pl.slice((item.c_data && !_isEmpty(item.c_data) && item.c_data.name) ?
                                                        ((item.vc_data && !_isEmpty(item.vc_data) && item.vc_data.name) ? 0 : 1)
                                                        : 2), (_obj, j) => {
                                                            return (
                                                                <div>{_obj}</div>
                                                            )
                                                        })
                                                }
                                            </Tooltip>
                                        }>
                                            <div className='pl-name last'>
                                                & {item.other_pl.slice((item.c_data && !_isEmpty(item.c_data) && item.c_data.name) ?
                                                    ((item.vc_data && !_isEmpty(item.vc_data) && item.vc_data.name) ? 0 : 1)
                                                    : 2).length} {AppLabels.MORE}
                                            </div>
                                       </OverlayTrigger>
                                    }
                                </div>   
                            </div>}
                    </div>
                    {(!isTourGame) && (item.c_data.name || item.vc_data.name) &&
                    <div className={`position-view ${AppSelectedSport==SportsIDs.rugby ? 'positionrugby' : ''}`}>
                        {Object.keys(item.position).map(key => (
                            <div key={key}>
                                <span className={`count-txt ${isTourGame ? "is_tour" : ""}`}>{key} <span className={`val  ${isTourGame ? "is_tour" : ""}`}> {item.position[key] > 0 ? item.position[key] : 0}</span></span>
                            </div>
                        ))}
                    </div>}
                </div>
            </div>
            {isMLineUp()?
            <div onClick={(e) => !isAlreadyAdded ?onSelectTeam(e, item):null} className={`new-select-team-checkbox ${isAllowToJoin()?'': isInSelectedTeam(item)?'':' dissabled '}` + (isAlreadyAdded ? ' already-added ' : '')+ (isInSelectedTeam(item) ? ' selected' : '')}>
           {isInSelectedTeam(item) && !isAlreadyAdded && <i className="icon-tick-ic" />     }                           
            </div>:
            <div onClick={(e) => !isAlreadyAdded ? onSelectTeam(e, item) : null} className={"check-team-radio swtm "+(isResponsiveModule(1)) + (isAlreadyAdded ? ' already-added ' : '') + (isInSelectedTeam(item) ? ' selected' : '')}>
                {isInSelectedTeam(item) && !isAlreadyAdded && <div className="smal-cir swtm" />}
            </div>}
        </div>)
}
export default PreviousTeamItem;