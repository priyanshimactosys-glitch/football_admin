import React from 'react';
import { TLeaderboard } from "Component/TourLeaderboard";
import { Utilities } from 'Utilities/Utilities';
import * as Constants from "helper/Constants";
import FantasyRefLeaderboard from 'Component/FantasyRefLeaderboard/FantasyRefLeaderboard';
import OpenPredictionFPPLeaderboard from 'Component/OpenPredictorFPPModule/OpenPredictionFPPLeaderboard';
import LeaguaNavLeaderBoard from 'Component/FreeToPlayModule/LeaguaNavLeaderBoard';

const LeaderboardWrap = (props) => {
    const AppSelectedSport = Constants.AppSelectedSport
    const { a_dfst } = Utilities.getMasterData()

    const LeaderBoardProps = {
        ...props,
        selectedSport: AppSelectedSport
    }

    switch (true) {
        case ((Constants.SELECTED_GAMET == Constants.GameType.DFS && a_dfst == 1) || Constants.SELECTED_GAMET == Constants.GameType.PickemTournament):
            return <TLeaderboard {...LeaderBoardProps} />

        case (Constants.SELECTED_GAMET == Constants.GameType.Free2Play):
            return <LeaguaNavLeaderBoard {...LeaderBoardProps} />

        case (Constants.SELECTED_GAMET == Constants.GameType.OpenPredLead):
            return <OpenPredictionFPPLeaderboard {...LeaderBoardProps} />

        default:
            return <FantasyRefLeaderboard {...LeaderBoardProps} />
    }
    
}
export default LeaderboardWrap;