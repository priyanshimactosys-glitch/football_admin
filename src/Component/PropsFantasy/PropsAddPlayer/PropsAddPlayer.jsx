import React, { useEffect, useState } from 'react';
import PropsLobby from '../PropsLobby';
import { useLocation, useParams } from 'react-router-dom';
import { AppLabels } from "../../../helper/AppLabels";
import ls from 'local-storage';
import { _isEmpty, _Map, Utilities, SessionStorage, isResponsiveModule, isMultiSportProps } from 'Utilities/Utilities';
import * as Constants from "helper/Constants";
import { SportsNavigation } from 'Component/CustomComponent/ReactSlickSlider';
import WSManager from "WSHelper/WSManager";
import { SetFantasyList } from 'JsonFiles/Sports';
import { storeFantasyList } from 'helper/FantasyListUtils';
import * as WSC from "WSHelper/WSConstants";
import * as NC from "WSHelper/WSConstants";

const PropsAddPlayer = (props) => {
  const [AvaSports, setAvaSports] = useState([])
  const [activeSportsTab, setActiveSportsTab] = useState(ls.get("selectedSports") || Constants.AppSelectedSport);
  const { root } = props
  const { user_team_id } = useParams()
  const { state = {} } = useLocation()
  const [teamDetails, setTeamDetail] = useState(state.team_details);
  const Sports = SetFantasyList.getFantasyList();
  const now = new Date().getTime();
  useEffect(() => {
    if (user_team_id && !state.team_details) {
      setTeamDetail(ls.get('propteamdetail'))
    } else {
      ls.set('propteamdetail', state.team_details)
    }
    const cachedSportsList = SessionStorage.get('PropsSportList');
    if (Sports.list && Sports.list.length > 0 && cachedSportsList && cachedSportsList.length>0) {
        setAvaSports(cachedSportsList);
    } else {
      WSManager.Rest(WSC.baseURL + WSC.PROPS_SPORTS_LIST).then((responseJson) => {
        if (responseJson && responseJson.response_code === NC.successCode) {
          const _list = _Map(responseJson.data, (obj) => {
            return { ...obj, name: obj.sports_name };
          });
          const data = _list;
          storeFantasyList(data)
          setAvaSports(data);
          SessionStorage.set('PropsSportList', data);
          SessionStorage.set('PropsSportListTimestamp', now);
          if (activeSportsTab && activeSportsTab !== '') {
            Constants.setValue.setAppSelectedSport(activeSportsTab);
            setActiveSportsTab(activeSportsTab);
          } else {
            Constants.setValue.setAppSelectedSport(data[0].sports_id);
            setActiveSportsTab(data[0].sports_id);
          }
        }
      });
    }
  }, []);

  const isPropsDark = Utilities.propsDarkThemeStatus();
  const SportView = () => {
    const onTabClick = (item) => {
      ls.set('selectedSports', Number(item.sports_id));
      Constants.setValue.setAppSelectedSport(item.sports_id);
      setActiveSportsTab(item.sports_id);
      let url = window.location.href;
      if (url.includes('#')) {
        url = url.split('#')[0];
      }
      window.history.replaceState("", "", url + "#" + (item.sports_name && item.sports_name.toLowerCase()));
    }
    return <>
      {!_isEmpty(AvaSports) && AvaSports.length > 1 &&
        <div {...{ className: `sports-tab-nav  ${(isResponsiveModule()) ? 'responsive-sports-tab' : ''} ${isPropsDark ?'props-dark':''} prop-pc-index` }}>
          <div className="container is-add-player">
            <SportsNavigation
              tabsContainerClassName="sports-tab-container"
              list={AvaSports}
              selected={0}
            >
              {({ Tab }) => {
                return (
                  _Map(AvaSports, (item, idx) => {
                    const isActive = item.sports_id == activeSportsTab;
                     const toCapitalCase = (str) => String(str).toLowerCase().split(" ").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
                     const displayText = toCapitalCase(item.name);
                    return (
                      <Tab {...{
                        className: `sports-tab-item `,
                        key: idx
                      }}>
                        <div
                          key={item.sports_id}
                          onClick={() => onTabClick(item, idx)}
                          {...{ className: `sports-tab-link ${item.sports_id == activeSportsTab ? ' active ' : ''}` }}
                        >
                          {
                            <>
                              <span className={`${item.sports_id == activeSportsTab ? " res-ico-span-active " : " res-ico-span"}`}> <i className={`res-ico ${`icon-sports-${item.sports_id ? item.sports_id.toLowerCase() : ''}`}`} /></span>
                             {displayText}                              
                            </>
                          }
                        </div>
                      </Tab>
                    )
                  })
                )
              }}
            </SportsNavigation>
          </div>

        </div>}
    </>
  }
  return (
    <div className={`web-container web-container-fixed add-player ${isPropsDark ? 'props-dark' : ''}`}>
      <div className='header-view'>
        <div onClick={() => { props.history.goBack() }}>
          <i className='icon-left-arrow' />
        </div>
        <span className='title'>{AppLabels.MANAGE_PLAYERS}</span>
      </div>
      <div className='lobby-on-add-player'>
       {isMultiSportProps() && <SportView />}
        <PropsLobby {...props} is_add_screen user_team_id={user_team_id}
          isFrom='add_player'
          team_details={teamDetails}
          isEditFlow={true} />
      </div>
    </div>
  );
};

export default PropsAddPlayer;