
import React, { useEffect, useState } from 'react';
import FieldView from "DFS/FieldView/FieldView";
import { isResponsiveModule } from 'Utilities/Utilities';
  
const FieldViewRight = (props) =>{
    const { updateTeamDetails, gotoBackScreen, addPlayerToLineup, SelectedLineup } = props;
    const [reloadFieldView, setReloadFieldView] = useState();

    useEffect(()=>{
      setReloadFieldView(!reloadFieldView);
    },[SelectedLineup])
    return(
        <div className={`field-view-right hide-sm-below ${props.from == 'MyContest' ? 'field-view-modal' : ''} ${isResponsiveModule(1)} ${props.show ? 'show-modal-view' : ''}`}>
            {
                props.from == 'MyContest' &&
                <div className={`fieldview-backdrop ${isResponsiveModule(1)}`} onClick={props.sideViewHide} />
            }
            {reloadFieldView &&
                <FieldView 
                    SelectedLineup= {props.SelectedLineup}
                    MasterData= {props.MasterData}
                    LobyyData= {props.LobyyData}
                    FixturedContest= {props.FixturedContest}
                    isFrom={props.isFrom}
                    isFromUpcoming={props.isFromUpcoming}
                    rootDataItem={props.rootDataItem}
                    team={props.team}
                    team_name={props.team_name}
                    resetIndex={props.resetIndex} 
                    TeamMyContestData={props.TeamMyContestData}
                    isFromMyTeams={props.isFromMyTeams}
                    ifFromSwitchTeamModal={props.ifFromSwitchTeamModal}
                    rootitem={props.rootitem}
                    sideViewHide={props.sideViewHide}
                    isFromLeaderboard={props.isFromLeaderboard}
                    current_sport={props.current_sports_id}
                    isFromTeamComp={props.isFromTeamComp || false}
                    benchPlayer={props.benchPlayer || []}
                    isReverseF= {props.isReverseF}
                    isSecIn= {props.isSecIn}
                    isPlayingAnnounced= {props.isPlayingAnnounced || 0}
                    isBenchUC= {props.isBenchUC || false}
                    isBSOFV= {props.isBSOFV || false}
                    isNF= {props.isNF || false}
                    team_count={props.team_count ? props.team_count : props.team_count ? props.team_count :  false}
                    lData={props.rootitem}
                    fixtureData={props.fixtureData || []}
                    isFromtab={props.isFromtab || ''}
                    from={props.from}
                    updateTeamDetails={updateTeamDetails}
                    gotoBackScreen={gotoBackScreen}
                    showTeamCountData ={props.showTeamCountData}
                    switchTeamPreview={true}
                    addPlayerToLineup={addPlayerToLineup}
                    fromRt={true}
                />
            }
        </div>
    );
}
export default FieldViewRight;