import { AppLabels } from "helper/AppLabels";
import React from "react";

const FilterEnhancedWrapper = (WrapperCompponent) =>{
  
    return function WithinComponent(props){
        const { masterData } = props;
        const filterOptions = 
                [{title: AppLabels.IN_THIS_MATCH,isShow: (masterData && (parseFloat(masterData.c_point)>0 || parseFloat(masterData.vc_point)>0)),list:[
                { name: AppLabels.CAPTAIN_BY, id: 1, short:AppLabels.C_P, keyValue: "c_total", keyTitle: 'C %', symbol: '%', isShow: masterData && parseFloat(masterData.c_point)>0 },
                { name: AppLabels.VICE_CAPTAIN_BY, short:AppLabels.VC_P, id: 2, keyValue: "vc_total", keyTitle: 'VC %', symbol: '%', isShow: masterData && parseFloat(masterData.vc_point)>0 }]},

                {title: AppLabels.IN_THIS_TOUR, isShow: true,list:[
                    { name: AppLabels.TOTAL_POINTS, id: 3, short: AppLabels.POINTS, 
                    keyValue: 'fantasy_score', keyTitle: 'Points', symbol: '', isShow: true },

                    { name: AppLabels.AVERAGE_POINTS, id: 4, short: AppLabels.AVERAGE_POINTS_SH, 
                        keyValue: 'avg_point', keyTitle: 'AvgPoints', symbol: '', isShow: true },
                    { name: AppLabels.RUNS, id: 5, 
                            keyValue: 'batting_total_runs', keyTitle: 'runs', symbol: '', isShow: true },
                    { name: AppLabels.WICKETS, id: 6, 
                            keyValue: 'total_wickets', keyTitle: 'wickets', symbol: '', isShow: true },
                
                    { name: AppLabels.DREAM_TEAM_PER, id: 7, short: AppLabels.DT_PER, 
                                    keyValue: 'dt_percent', keyTitle: 'dreamteam', symbol: '%', isShow: true },                    
                    { name: AppLabels.NUMBER_OF_MATCHES_PLAYED, id: 8, short: AppLabels.MATCHES, 
                                        keyValue: 'total_match', keyTitle: 'total_match', symbol: '', isShow: true },                   
                     ]}]
                   
    return <WrapperCompponent {...props} filterOptions={filterOptions}/>
    }
}
export default FilterEnhancedWrapper;