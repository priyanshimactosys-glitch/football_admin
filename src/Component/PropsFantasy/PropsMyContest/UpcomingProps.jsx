import React, { useEffect, useRef, useState } from 'react'
import { withRouter } from 'react-router-dom';
import * as WSC from "../../../WSHelper/WSConstants";
import WSManager from '../../../WSHelper/WSManager';
import PropsTeamCard from './PropsTeamCard';
import { AppSelectedSport } from '../../../helper/Constants';
import { NoDataView } from '../../CustomComponent';
import Images from '../../../components/images';
import * as Constants from "../../../helper/Constants";
import  { AppLabels } from "../../../helper/AppLabels";
import { _Map, _isEmpty, getPropsName, isMultiSportProps } from '../../../Utilities/Utilities';

const API = {
    GET_MY_JOINED_TEAM: WSC.propsURL + "props/lobby/get_my_joined_team",
}

const UpcomingProps = ({ setTeamDetails,isResponsive,selectedTab, goLobby, MESSAGE_1, MESSAGE_2, ...props }) => {
    const [posting, setPosting] = useState(true)
    const [team_list, setTeamList] = useState([])
    const [team_player, setTeamPlayer] = useState([])
    const [expandedItem,setExpandedItem] = useState('')
    const [openExpand, setOpenExpand] = useState(true)
     const [showTooltip, setShowTooltip] = useState(true);

  // Function to hide tooltip on scroll
  const handleScroll = () => {
    if (showTooltip) {
      setShowTooltip(false);
        setTimeout(() => {
        setShowTooltip(true);
        }, 500);
    }
  };

  useEffect(() => {
    const scrollContainer = window; // Use window if no specific container

    scrollContainer.addEventListener('scroll', handleScroll);

    // Cleanup the event listener on component unmount
    return () => {
      scrollContainer.removeEventListener('scroll', handleScroll);
    };
  }, []); // Re-run effect if showTooltip changes to re-add listener if needed, but not strictly necessary here

    const getMyJoinedTeam = (status) => {
        const params = {
            "sports_id": isMultiSportProps()?'':AppSelectedSport,
            "status": status
        }
        WSManager.Rest(API.GET_MY_JOINED_TEAM, params).then(({ response_code, data, ...res }) => {
            if (response_code == WSC.successCode) {
                setTeamList(data.team_list)
                setTeamPlayer(data.team_player)
                if(data.team_list && data.team_list[0] ) {
                    setExpandedItem(data.team_list[0].user_team_id)
                    if(setTeamDetails){
                        setTeamDetails(data.team_list[0])
                    }
                }
            }
            setPosting(false)
        });
    }

    useEffect(() => {
        if (selectedTab == 0) {
            getMyJoinedTeam(selectedTab)
            setTeamDetails(null)
        }
        return () => { }
    }, [selectedTab, AppSelectedSport])

    const gotoTeamDetails = (item) => {
        if((!isResponsive && item.user_team_id == expandedItem && !item.isFromProps)){
            setExpandedItem('')
            setTeamDetails(null)
            setOpenExpand(false)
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

    return (
        <div className='props-contest-list'>
            {
                _isEmpty(team_list) && !posting && selectedTab == 0 &&
                <NoDataView
                    BG_IMAGE={Images.no_data_bg_image}
                    CENTER_IMAGE={props.isPropsDark ? Images.NO_DATA_VIEW_DARK : Images.NO_DATA_VIEW}
                    MESSAGE_1={MESSAGE_1}
                    BUTTON_TEXT={AppLabels.GO_TO_LOBBY}
                    onClick={goLobby}
                />
            }
            {
                _Map(team_list, (item, idx) => {
                    return (
                        <PropsTeamCard isResponsive={isResponsive} showTooltipProp={showTooltip} isUpcoming {...{
                            item,
                            team_player,
                            key: idx,
                            expandedItem : expandedItem,
                            onClickHandler: gotoTeamDetails,
                            index: idx
                        }} />
                    )
                })
            }
        </div>
    )
}
export default withRouter(UpcomingProps);