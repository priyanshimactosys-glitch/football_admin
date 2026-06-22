import React, { useEffect } from 'react';
import { CommonLabels } from "../../../../helper/AppLabels";
import { Utilities, withRouter } from '../../../../Utilities/Utilities';
import { useParams } from 'react-router-dom';

const PropsEntryStripe = ({ selectIdxPayout,windowWidth,setMyEntry,count, list, is_add_screen,pickRange, payoutData, className, team_details = {}, ...props }) => {
    
  const { user_team_id } = useParams();
    const { allow_props } = Utilities.getMasterData()
    let min_picks = parseInt(allow_props.min_picks)
    let max_picks = parseInt(allow_props.max_picks)
  
    useEffect(() => {
        if (localStorage.getItem('removeCont')) {
          localStorage.removeItem('removeCont')
        }
      }, []);
      
    const goToPropsMyEntry = () => {
        let fil = payoutData.some((obj) => parseInt(obj.picks) == count)
        if (setMyEntry) {
          setMyEntry(true)
        }
        if (!fil) {
          if (selectIdxPayout == 0) {
            Utilities.showToast(count + ' ' + CommonLabels.PICK_POWER_PLAY_ERROR.replace('power play', 'flex play') + " " + payoutData.filter((e) => e.payout_type == 1).map((item) => {
              return (
                item.picks + ":" + item.correct
              )
            }) + ' ' + CommonLabels.PICKS_TEXT)
          } else {
            Utilities.showToast(count + ' ' + CommonLabels.PICK_POWER_PLAY_ERROR + " " + payoutData.filter((e) => e.payout_type == 2).map((item) => {
              return (
                item.picks
              )
            }) + ' ' + CommonLabels.PICKS_TEXT)
          }
    
        }
        else {
          if (user_team_id) {
            if (props.setUpdatedData) {
              props.setUpdatedData({ propsList: list, pickRange: pickRange, team_details: team_details })
            } else {
              props.history.push({ pathname: `/props-fantasy/team/${user_team_id}`, state: { props_list: list, team_details: team_details, apicall: true, pickRange: pickRange, user_team_id, isFrom: "lobby",isEditFlow: true } })
            }
          } else {
            if (props.setUpdatedData) {
              props.setUpdatedData({ propsList: list, pickRange: pickRange, team_details: team_details })
            } else {
              props.history.push({ pathname: '/props-fantasy/my-entries', state: { props_list: list, pickRange: pickRange, isFrom: "lobby" } })
            }
          }
        }
      }
    
    if(windowWidth > 550){return null}
    
    const isPropsDark = Utilities.propsDarkThemeStatus();

    return (
        <div className={`props-entry-footer ${className} ${is_add_screen ? 'is_add_screen' : ''} ${(count < min_picks || count > max_picks) ? 'grey-out' : ''} ${isPropsDark && 'props-dark'}`} onClick={() => (count >= min_picks && count <= max_picks) && goToPropsMyEntry()}>
            <div className='finalize'>
                {CommonLabels.FINALIZE_ENTRY}
            </div>
            <div className='selected'>
                <span className='v-selected'>{count} {CommonLabels.PLAYERS_SELECTED}</span>  <span class="icon-move-arrow"></span>
            </div>
        </div>
    );
};

export default withRouter(PropsEntryStripe);
