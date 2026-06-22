import React, { useEffect, useState } from 'react';
import { AppLabels } from "helper/AppLabels"
import { Utilities, _filter, isResponsiveModule } from '../../../../Utilities/Utilities';
import WSManager from '../../../../WSHelper/WSManager';
import LazyImage from 'LazyImage';
import PropsImage from '../PropsImage';
import Images from 'components/images';

const PropsCard = (props) => {

  let { item, idx, openPlayerCard, seletcedProps = [], prop_name, pickRange } = props
  let team_name = item.team_id == item.away_id ? item.away : item.home
  let opp_name = item.team_id == item.away_id ? item.home : item.away
  let jersey = item.team_id == item.away_id ? item.away_jersey : item.home_jersey;
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  let resizeWindow = () => {
    setWindowWidth(window.innerWidth);
  };

  useEffect(() => {
    resizeWindow();
    window.addEventListener("resize", resizeWindow);
    return () => window.removeEventListener("resize", resizeWindow);
  }, []);

  const isActive = (item) => {
    return _filter(seletcedProps, obj => obj.season_prop_id == item.season_prop_id).length == 1 ? 'active' : ''
  }

  const isMore = (item) => {
    const seletcedItem = seletcedProps.find(obj => obj.season_prop_id == item.season_prop_id)
    if (seletcedItem && seletcedItem.type == 1) {
      return 'active'
    }
    return ""
  }

  const isLess = (item) => {
    const seletcedItem = seletcedProps.find(obj => obj.season_prop_id == item.season_prop_id)
    if (seletcedItem && seletcedItem.type == 2) {
      return 'active'
    }
    return ""
  }

  const validateChecked = (event, item, type) => {
    if (WSManager.loggedIn()) {
      props.handleChecked(item, type)
    }
    else {
      props.history.push({ pathname: '/signup' })
    }
  }
function truncate(str, maxLength) {
  return windowWidth>550?str:str.length > maxLength ? str.slice(0, maxLength) : str;
}
  return (
    <div
      className={`props-card ${isActive(item)} ${(!props.is_add_screen && isResponsiveModule() && props.windowWidth > 550) ? "responsive-props-card" : ""}`}
    >  
        <div className='props-card-wrapper'>
        <div className='flex-row' onClick={(e) => [e.stopPropagation(), openPlayerCard(item, idx)]}>
        <PropsImage onClick={(e) => [e.stopPropagation(), openPlayerCard(item, idx)]} isPlayerImage= {item.player_image != ""} src={Utilities.playerJersyURL(item.player_image != "" ? item.player_image : jersey)} className='jersey' />
        <div className='j-block'>
          <div onClick={(e) => [e.stopPropagation(), openPlayerCard(item, idx)]} className='name-row'><span className='name'>{item.display_name || item.full_name}</span>
          </div>
          <div className='match'><div className='team-name-home'>{team_name}</div> - {item.position}</div>
           <div className={'score' + (isActive(item) ? " active" : "")}>
          <div className='points'>{item.points}</div>
          <div className={'divide' + (isActive(item) ? " active" : "")}></div>
          <div className='runs'>{prop_name}</div>
        </div>  
        </div>
      </div>
       {windowWidth > 550 ? <span className='timing'>
          <i class="icon-time-lock"></i>
            {Utilities.getFormatedDateTime(item.scheduled_date, ' ddd, MMM DD | hh:mm A')} | <span className='hm-vs-aw'>{AppLabels.VS} {opp_name}</span>
          </span>
          :
          <span className='timing'>
          <i class="icon-time-lock" />
            {Utilities.getFormatedDateTime(item.scheduled_date, ' ddd, MMM DD | hh:mm A')} |
            <div className='txt-left hm-vs-aw'> {AppLabels.VS} {opp_name}</div>
          </span>}
        <div className='show'
              onClick={(e) => [e.stopPropagation(), openPlayerCard(item, idx)]}
            >
              <i class="icon-status-show"></i>
        </div>    
      </div>
      {isActive(item) && <div className='bottom-line' />}
      <div className='flex-row'>
        <div className='more-less-block'>
          <div {...{ className: `toggle-btn  ${isMore(item)}`, }} onClick={(e) => validateChecked(e, item, 1)}>
            {AppLabels.MORE}
          </div>
          <div {...{ className: `toggle-btn ${isLess(item) ? 'active' : ''}`, }} onClick={(e) => validateChecked(e, item, 2)}>
            {AppLabels.STCK_PS_29}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropsCard;