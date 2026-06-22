
import React from 'react';
import FieldView from "DFS/FieldView/FieldView";
import { isResponsiveModule } from 'Utilities/Utilities';

class FieldViewRight extends React.Component {
    constructor(props) {
        super(props);

        this.state = {
            reloadFieldView: true,
            nextProps: '',
            updateTeamDetails: this.props.updateTeamDetails
        }
        if (window.performance) {
            if (performance.navigation.type == 1) {
                this.setState({reloadFieldView: false, updateTeamDetails: !this.state.updateTeamDetails});
                setTimeout(() => {
                    this.setState({reloadFieldView: true});
                }, 500);
            } 
          }
    }

    componentDidMount = () => {
        if(this.props.isFromUpcoming || this.props.isFromLeaderboard){
            this.setState({
                nextProps: this.props,
                reloadFieldView: false
            },()=>{
                this.setState({
                    reloadFieldView: true
                })
            })
        }
    }
 
      
    UNSAFE_componentWillReceiveProps(nextProps){
        if(nextProps.isFieldViewRight == undefined) return;
        if(nextProps.SelectedLineup != this.props.SelectedLineup || nextProps.updateTeamDetails != this.props.updateTeamDetails || this.props.MasterData!=nextProps.MasterData || this.props.benchPlayer!=nextProps.benchPlayer || this.props.showFieldviewModal!=nextProps.showFieldviewModal) {
            this.setState({
                nextProps: nextProps,
                reloadFieldView: false
            },()=>{
                this.setState({
                    reloadFieldView: true
                })
            })
        }else if(this.props.LobyyData!=nextProps.LobyyData){
            this.setState({
                nextProps: nextProps,
            })
        }
    }

    render(){
        const {gotoBackScreen, addPlayerToLineup, isFieldViewRight } = this.props
        return(
            <div className={`field-view-right hide-sm-below ${this.state.nextProps.from == 'MyContest' ? 'field-view-modal' : ''} ${isResponsiveModule(1)} ${this.state.nextProps.show ? 'show-modal-view' : ''}`}>
                {
                    this.state.nextProps.from == 'MyContest' &&
                    <div className={`fieldview-backdrop ${isResponsiveModule(1)}`} onClick={this.state.nextProps.sideViewHide} />
                }
                {this.state.reloadFieldView &&
                    <FieldView 
                        SelectedLineup= {this.state.nextProps.SelectedLineup}
                        MasterData= {this.state.nextProps.MasterData}
                        LobyyData= {this.state.nextProps.LobyyData}
                        FixturedContest= {this.state.nextProps.FixturedContest}
                        isFrom={this.state.nextProps.isFrom}
                        isFromUpcoming={this.state.nextProps.isFromUpcoming}
                        rootDataItem={this.state.nextProps.rootDataItem}
                        team={this.state.nextProps.team}
                        team_name={this.state.nextProps.team_name}
                        resetIndex={this.state.nextProps.resetIndex} 
                        TeamMyContestData={this.state.nextProps.TeamMyContestData}
                        isFromMyTeams={this.state.nextProps.isFromMyTeams}
                        ifFromSwitchTeamModal={this.state.nextProps.ifFromSwitchTeamModal}
                        rootitem={this.state.nextProps.rootitem}
                        sideViewHide={this.state.nextProps.sideViewHide}
                        isFromLeaderboard={this.state.nextProps.isFromLeaderboard}
                        current_sport={this.state.nextProps.current_sports_id}
                        isFromTeamComp={this.state.nextProps.isFromTeamComp || false}
                        benchPlayer={this.state.nextProps.benchPlayer || []}
                        isReverseF= {this.state.nextProps.isReverseF}
                        isSecIn= {this.state.nextProps.isSecIn}
                        isPlayingAnnounced= {this.state.nextProps.isPlayingAnnounced || 0}
                        isBenchUC= {this.state.nextProps.isBenchUC || false}
                        isBSOFV= {this.state.nextProps.isBSOFV || false}
                        isNF= {this.state.nextProps.isNF || false}
                        team_count={this.state.nextProps.team_count ? this.state.nextProps.team_count : this.props.team_count ? this.props.team_count :  false}
                        lData={this.state.nextProps.rootitem}
                        fixtureData={this.state.nextProps.fixtureData || []}
                        isFromtab={this.state.nextProps.isFromtab || ''}
                        from={this.state.nextProps.from}
                        updateTeamDetails={this.state.updateTeamDetails}
                        gotoBackScreen={gotoBackScreen}
                        showTeamCountData ={this.state.nextProps.showTeamCountData}
                        switchTeamPreview={true}
                        addPlayerToLineup={addPlayerToLineup}
                        isFieldViewRight={isFieldViewRight}
                        editTeam={this.state.nextProps.editTeam}
                        isFromRoster={this.state.nextProps.isFromRoster}
                        TotalSalary={this.state.nextProps.TotalSalary}
                        isFromBench={this.state.nextProps.isFromBench}
                        history={this.state.nextProps.history}
                        isDreamTeam={this.state.nextProps.isDreamTeam}
                        dt_score={this.state.nextProps.dt_score}
                        isCapV={this.state.nextProps.isCapV}
                        showFieldviewModal={this.state.nextProps.showFieldviewModal}
                        isClone={this.state.nextProps.isClone}
                        fromRt={true}
                        second_inning_enable={this.props.second_innings_enable}
                        contestItem={this.state.nextProps.contestItem}
                        CollectionData={this.state.nextProps.CollectionData}
                        showDFSMulti={this.state.nextProps.showDFSMulti}
                        rootItemStatus={this.state.nextProps.rootItemStatus}
                    />
                }
            </div>
        );
    }
}


FieldViewRight.defaultProps = {
    updateTeamDetails: new Date().valueOf()
}

export default FieldViewRight