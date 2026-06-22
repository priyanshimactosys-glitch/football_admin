import React, { useEffect, useState } from 'react'
import { withRouter } from 'react-router-dom';
import * as WSC from "../../../WSHelper/WSConstants";
import WSManager from '../../../WSHelper/WSManager';
import { AppSelectedSport } from '../../../helper/Constants';
import { NoDataView } from '../../CustomComponent';
import Images from '../../../components/images';
import * as Constants from "../../../helper/Constants";
import  { AppLabels } from "../../../helper/AppLabels";
import { _Map, _isEmpty, isMultiSportProps } from '../../../Utilities/Utilities';
import PropsTeamCompleted from './PropsTeamCompleted';
const API = {
    GET_MY_JOINED_TEAM: WSC.propsURL + "props/lobby/get_my_joined_team"
};

const CompletedProps = ({ isResponsive,windowWidth,setTeamDetails,selectedTab, goLobby, MESSAGE_1, MESSAGE_2, ...props }) => {

    const [posting, setPosting] = useState(true)
    const [team_list, setTeamList] = useState([])
    const [expandedItem,setExpandedItem] = useState('')

    const getMyJoinedTeam = (status) => {
        const params = {
            "sports_id": isMultiSportProps()?'':AppSelectedSport,
            "status": status
        }
        WSManager.Rest(API.GET_MY_JOINED_TEAM, params).then(({ response_code, data, ...res }) => {
            if (response_code == WSC.successCode) {
                setTeamList(data.team_list)
                if(data.team_list && data.team_list[0] ) {
                    setExpandedItem(data.team_list[0].user_team_id)
                    setTeamDetails(data.team_list[0])
                }
            }
            setPosting(false)
        });
    }
    
    const gotoTeamDetails = (item) => {
        if(!isResponsive){
            setExpandedItem('')
            props.history.push({ pathname: `/props-fantasy/team-details/${selectedTab}/${item.user_team_id}` })
        }else{
            setExpandedItem(item.user_team_id)
            if(props.team_details && props.team_details.user_team_id != item.user_team_id){
                setTeamDetails(null)
                setTimeout(() => {
                    setTeamDetails(item)
                }, 100);
            }
        }
    }

    useEffect(() => {
        if (selectedTab == 2) {
            getMyJoinedTeam(selectedTab)
        }
        return () => { }
    }, [selectedTab])

    return (
        <div className='props-contest-list'>

            {
                _isEmpty(team_list) && !posting && selectedTab == 2 &&
                <NoDataView
                    BG_IMAGE={Images.no_data_bg_image}
                    CENTER_IMAGE={props.isPropsDark ? Images.NO_DATA_VIEW_DARK : Images.NO_DATA_VIEW}
                    MESSAGE_1={MESSAGE_1 + ' ' + MESSAGE_2}
                    MESSAGE_2={''}
                    BUTTON_TEXT={AppLabels.GO_TO_LOBBY}
                    onClick={goLobby}
                />
            }

            {
                _Map(team_list, (item, idx) => {
                    return (
                        <PropsTeamCompleted {...{
                            item,
                            expandedItem : windowWidth> 550?expandedItem:'',
                            key: idx,
                            onClickHandler: gotoTeamDetails
                        }} />
                    )
                })
            }
        </div>
    )
}
export default withRouter(CompletedProps);