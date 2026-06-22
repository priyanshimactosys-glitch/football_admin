import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as WSC from "../../../WSHelper/WSConstants";
import { AppLabels } from "../../../helper/AppLabels";
import { BannerRedirectLink, Utilities, _Map, _filter, _isEmpty, _isUndefined, getPropsName, isMultiSportProps, isResponsiveModule, isSinglePlayerProps } from '../../../Utilities/Utilities';
import { CommonLabels } from "../../../helper/AppLabels";
import { FormGroup, Tab } from 'react-bootstrap';
import ScrollSportstab from '../../TourLeaderboard/ScrollSportstab';
import PropsCard from '../Common/PropsCard/PropsCard';
import PropsEntryStripe from '../Common/PropsEntryStripe/PropsEntryStripe';
import WSManager from '../../../WSHelper/WSManager';
import PropsPlayerCard from '../Common/PropsModal/PropsPlayerCard';
import { AppSelectedSport } from '../../../helper/Constants';
import PropsRulesScoring from '../Common/PropsModal/PropsRulesScoring';
import PropsHTPModal from '../Common/PropsModal/PropsHTPModal';
import * as Constants from "../../../helper/Constants";
import { getLobbyBanner } from '../../../WSHelper/WSCallings';
import CustomHeader from '../../../components/CustomHeader';
import PQueue from "p-queue/dist";
import { LobbyBannerSlider } from '../../CustomComponent';
import ls from 'local-storage';
import { useLocation, useParams } from 'react-router-dom';
import PropsLobbyFilter from '../Common/PropsModal/PropsLobbyFilter';
import FloatingButton from 'components/FloatingButton';
import PropsMyEntry from '../PropsMyEntry';
import Images from 'components/images';
import LazyImage from 'LazyImage';
import PullToRefresh from 'react-simple-pull-to-refresh';
import { Trans } from 'react-i18next';
const API = {
  GET_USER_CONTEST: WSC.propsURL + "props/lobby/get_lobby_player_list",
  GET_PLAYER_CARD: WSC.propsURL + "props/lobby/get_player_card_stats",
  GET_PAYOUT_MASTER_DATA: WSC.propsURL + "props/lobby/get_payout_master_data",
}
var bannerData = {}
const PropsLobby = ({ selectIdxPayout, is_contest_modal, is_add_screen = false, isSportIdListener, ...props }) => {
  const [user_team_id] = useState(props.user_team_id || useParams().user_team_id);
  const { state } = useLocation()
  const [seletcedProps, setSeletcedProps] = useState((is_contest_modal || is_add_screen) ? ls.get('picksListContest') || [] : ls.get('picksList') || []);
  const [playerList, setPlayerList] = useState(0);
  const [propsList, setPropsList] = useState(Utilities.getPropsIds(ls.get("selectedSports")));
  const [activeTab, setActiveTab] = useState(null);
  const [searchVal, setSearchVal] = useState('');
  const [restricted, setRestricted] = useState(false);
  const [showRulesModal, setShowRulesModal] = useState(false);
  const [showHtp, setHtp] = useState(false);
  const [bannerList, setBannerList] = useState([])
  const [showRFHTPModal, setShowRFHTPModal] = useState(false)
  const [filteredData, setFilteredData] = useState(false)
  const [filteredList, setFilteredList] = useState([])
  const [selectedFilteredArray, setSelectedFilteredArray] = useState([])
  const [playerListAll, setPlayerListAll] = useState([])
  const [payoutData, setPayoutData] = useState([])
  const [payMasterData, setPayoutMasterData] = useState(undefined)
  const [pickRange, setPickRange] = useState('')
  const [player_idx, setPlayerIdx] = useState(null);
  const [playerItem, setPlayerItem] = useState({
    player_season_id: null,
    item: {}
  });
  const [showPlayerCard, setShowPlayerCard] = useState(false);
  const [is_my_entry, setMyEntry] = useState(ls.get("is_my_entry") || false);
  const [filteredLeague, setFilteredLeague] = useState([])
  const [filterbyLeague, setFilterbyLeague] = useState([])
  const [applyFilter, setApplyFilter] = useState(0)
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const [headvis, setheadvis] = useState(false);
  let resizeWindow = () => {
    setWindowWidth(window.innerWidth);
    setShowPlayerCard(false);
  };
  useEffect(() => {
    resizeWindow();
    window.addEventListener("resize", resizeWindow);
    return () => window.removeEventListener("resize", resizeWindow);
  }, []);
  useEffect(() => {
    if (!user_team_id && !props.setUpdatedData && is_my_entry && windowWidth <= 550) {
      ls.remove("is_my_entry")
      setMyEntry(false)
      props.history.push({ pathname: '/props-fantasy/my-entries', state: { props_list: propsList, pickRange: pickRange } })
    }
  }, [windowWidth, is_my_entry]);
  const sequentiallyCalling = () => {
    const queue = new PQueue({ concurrency: 1 });
    const myPromises = [
      () => new Promise(resolve => {
        if (is_add_screen) {
          resolve()
        } else {
          getBannerList(resolve);
        }
      })
    ];
    queue.addAll(myPromises);
  }
  const checkOldUrl = () => {
    let url = window.location.href;
    let sports = '#' + Utilities.getSelectedSportsForUrl();
    if (!url.includes(sports)) {
      url = url + sports
    }
    if (!url.includes('#props')) {
      url = url + "#props";
    }
    window.history.replaceState("", "", url);
  }
  const handleRules = () => {
    setShowRulesModal(true)
  }
  const closeRules = () => {
    setShowRulesModal(false)
  }
  const handleHTP = () => {
    setHtp(true)
  }
  const closeHTP = () => {
    setHtp(false)
  }
  const openPlayerCard = (item, idx,) => {
    console.log('item', item);
    setShowPlayerCard(true)
    setPlayerIdx(idx)
    setPlayerItem((prev => ({
      player_season_id: item.season_prop_id,
      tournament_type: item.tournament_type || '',
      item
    })))
  }
  useEffect(() => {
    const toggleVis = () => {
      if (window.pageYOffset > 40) {
        setheadvis(true);
      } else {
        setheadvis(false);
      }
    };
    window.addEventListener("scroll", toggleVis);
    return () => window.removeEventListener("scroll", toggleVis);
  }, []);

   const isAllowToAdd = (_item) =>{
    if(isSinglePlayerProps()){
      const samePlayerAndSameMatch = seletcedProps.findIndex((obj) => obj.player_id == _item.player_id && obj.season_id==_item.season_id); 
      if(samePlayerAndSameMatch!=-1){
       Utilities.showToast(AppLabels.CANNOT_PICK_THE_SAME_PLAYER_MORE_THAN_ONCE, 5000, Images.TOAST_ERROR, 'error');
      }     
    return samePlayerAndSameMatch==-1; 
    }else{    
      return true;
    } 
  }


  const handleChecked = (_item, type) => {
    const _idx = seletcedProps.findIndex((obj) => obj.season_prop_id === _item.season_prop_id);
    if (_idx === -1) {
      if (restricted) {
        Utilities.showToast(CommonLabels.EXCEED_PICKS, 2000, Images.TOAST_ERROR, 'error');
      } else {
        if(isAllowToAdd(_item)){
        _item['is_selected'] = 1
        _item['type'] = type
        _item['props_name'] = getPropsName(Utilities.getPropsIds(AppSelectedSport), _item.prop_id);
        setSeletcedProps((prevData) => [...prevData, _item]);
        }
      }
    } else {
      if (_item.type == type) {
        const updatedProps = seletcedProps.filter((item) => item.season_prop_id != _item.season_prop_id)
        setSeletcedProps(updatedProps);
      } else {
        _item['is_selected'] = 1;
        _item['type'] = type;
        _item['props_name'] = getPropsName(Utilities.getPropsIds(AppSelectedSport), _item.prop_id);
        const updatedProps = seletcedProps.map((item) => {
          if (item.season_prop_id === _item.season_prop_id)
            return { ...item, type: type }
          return item;
        })
        setSeletcedProps(updatedProps);
      }
    }
  }
  const updateSelectedProps = (list, _item) => {
    if (list.length == 0) {
      setSeletcedProps([]);
      const updatedProps = playerList && playerList.map((item) => {
        return { ...item, type: 0 }
      })
      setPlayerList(updatedProps);
    } else {
      _item['is_selected'] = 0
      _item['type'] = 0
      const updatedProps = list.map((item) => {
        if (item.season_prop_id === _item.season_prop_id)
          return { ...item, type: 0 }
        return item;
      })
      setSeletcedProps(updatedProps);
    }
  }
  const onTabClick = (e, index) => {
    setActiveTab(e.prop_id);
  };
  const getUserFixtureTeams = () => {
    WSManager.Rest(API.GET_USER_CONTEST, { 'sports_id': ls.get("selectedSports") }).then((responseJson) => {
      if (responseJson.response_code == WSC.successCode) {
        let props = responseJson && responseJson.data && responseJson.data.picks.filter((obj) => obj.prop_id == prop_id)
        const usedPropIds = responseJson.data.picks.map(pick => pick.prop_id);
        const updateProps = responseJson.data.props.filter(prop => usedPropIds.includes(prop.prop_id));
        let prop_id = updateProps.length > 0 && updateProps[0].prop_id;
        setPropsList(updateProps)
        setPlayerListAll(responseJson.data.picks)
        Utilities.setPropsIds(updateProps, ls.get("selectedSports"))
        setActiveTab(prop_id)
        let temp = []
        responseJson.data.picks.length > 0 && responseJson.data.picks.map((item) => {
          if (!temp.some(obj => obj.season_id == item.season_id)) {
            temp.push({
              match: item.home + ' vs ' + item.away,
              season_id: item.season_id,
              date: item.scheduled_date
            })
          }
        })
        const uniqueArray = responseJson.data.picks.filter((value, index, self) =>
          index === self.findIndex((t) => (
            t.league_id === value.league_id && t.league_name === value.league_name
          ))
        )
        setFilteredList(temp)
        setFilteredLeague(uniqueArray)
      }
    });
  }
  const payoutMasterData = () => {
    if (_isEmpty(Utilities.getPayoutMdta())) {
      let data = { sport_id: Utilities.getPropsIds(ls.get("selectedSports")) }
      WSManager.Rest(API.GET_PAYOUT_MASTER_DATA).then((responseJson) => {

        if (responseJson.response_code == WSC.successCode) {
          setPayoutData(responseJson.data.payout)
          setPickRange(responseJson.data.picks_range)
          setPayoutMasterData(responseJson.data)
          Utilities.setPayoutMdta(responseJson.data)
        }
      });
    }
    else {
      setPayoutData(Utilities.getPayoutMdta().payout)
      setPickRange(Utilities.getPayoutMdta().picks_range)
    }
  }
  const parseBannerData = (bdata) => {
    let refData = '';
    let temp = [];
    _Map(bdata, (item, idx) => {
      if ((item.game_type_id == 0 || WSManager.getPickedGameTypeID() == item.game_type_id) && item.banner_type_id != 9 && item.banner_type_id != 11) {
        if (item.banner_type_id == 2) {
          refData = item;
        }
        if (item.banner_type_id == 1) {
          let dateObj = Utilities.getUtcToLocal(item.schedule_date)
          if (Utilities.minuteDiffValue({ date: dateObj }) < 0) {
            temp.push(item);
          }
        }
        else {
          temp.push(item);
        }
      }
    })
    if (refData) {
      setTimeout(() => {
        CustomHeader.showRCM(refData);
      }, 200);
    }
    setBannerList(temp)
  }
  const getBannerList = (resolve = () => { }) => {
    let sports_id = ls.get("selectedSports");
    if (sports_id == null)
      return;
    if (bannerData[sports_id]) {
      parseBannerData(bannerData[sports_id])
    } else {
      setTimeout(async () => {
        let param = {
          "sports_id": sports_id
        }
        var api_response_data = await getLobbyBanner(param);
        if (api_response_data && param.sports_id == ls.get("selectedSports")) {
          resolve()
          bannerData[sports_id] = api_response_data;
          parseBannerData(api_response_data)
        }
      }, 1500);
    }
  }
  const handleSearch = (e, val) => {
    setSearchVal(e.target.value)
  }
  const redirectLink = (result, isRFBanner) => {
    if (isRFBanner) {
      showRFHTPModalFn()
    }
    else {
      if (WSManager.loggedIn()) {
        BannerRedirectLink(result, props)
      }
      else {
        props.history.push({ pathname: '/signup' })
      }
    }
  }
  const showRFHTPModalFn = () => {
    setShowRFHTPModal(true)
  }
  const getFilteredData = () => {
    setFilteredData(true)
  }
  const hideFilteredData = () => {
    setFilteredData(false)
  }
  const filterDatabyMatch = (data) => {
    setFilteredData(false)
    if (data.length == 0) return;
    setSelectedFilteredArray(data)
    setFilterbyLeague([])
    setApplyFilter(num => num + 1)
  }
  const filterDatabyLeague = (data) => {
    setFilteredData(false)
    if (data.length == 0) return;
    setSelectedFilteredArray([])
    setFilterbyLeague(data)
    setApplyFilter(num => num + 1)
  }
  const submitFilter = () => {
    setSelectedFilteredArray([])
    setFilterbyLeague([])
    setApplyFilter(num => num + 1)
    setFilteredData(false)
  }
  useEffect(() => {
    let list = (is_add_screen || is_contest_modal) ? ls.get('picksListContest') || [] : ls.get('picksList') || []
    if (list.length == 0) {
      setSeletcedProps([])
    }
    setSelectedFilteredArray([])
    setFilterbyLeague([])
    setSearchVal('')
    if (is_add_screen || !window.location.href.includes('my-contests')) {
      getUserFixtureTeams();
    }
    sequentiallyCalling()
  }, [AppSelectedSport])
  useEffect(() => {
    if (isSportIdListener != null && !isMultiSportProps()) {
      ls.set('picksList', [])
      ls.set('picksListContest', [])
      setSeletcedProps([])
    }
  }, [isSportIdListener])
  useEffect(() => {
    if (applyFilter != 0 || activeTab || searchVal != '') {
      const filterddata = _filter(playerListAll, obj => {
        return (activeTab == '0' || obj.prop_id == activeTab) &&
          (searchVal != '' ? obj.full_name.toLowerCase().includes(searchVal.toLowerCase()) || obj.display_name.toLowerCase().includes(searchVal.toLowerCase()) : true) &&
          (!_isEmpty(selectedFilteredArray) ? selectedFilteredArray.includes(obj.season_id) : true) &&
          (!_isEmpty(filterbyLeague) ? filterbyLeague.includes(obj.league_id) : true)
      })
      setPlayerList(filterddata)
    }
  }, [applyFilter, activeTab, searchVal, playerListAll]);
  useEffect(() => {
    let range = pickRange.split("-")
    setRestricted(seletcedProps.length == range[1])
    if (is_contest_modal || is_add_screen) {
      ls.set('picksListContest', seletcedProps)
    } else {
      ls.set('picksList', seletcedProps)
    }
  }, [seletcedProps, pickRange])
  useEffect(() => {
    checkOldUrl();
    setPayoutMasterData(undefined)
    payoutMasterData()
    ls.remove('in_params')
    ls.remove('isProps')
    let list = (is_add_screen || is_contest_modal) ? ls.get('picksListContest') || [] : ls.get('picksList') || []
    if (!user_team_id && list.length == 0) {
      ls.set('picksList', [])
      ls.set('picksListContest', [])
    }
  }, []);
  useEffect(() => {
    if (!payMasterData && Utilities.getPayoutMdta() && Utilities.getPayoutMdta().payout) {
      setPayoutMasterData(Utilities.getPayoutMdta())
    }
  }, [payMasterData]);
  let bannerLength = bannerList && bannerList.length;
  const PropsEntryStripeData = {
    count: seletcedProps.length,
    list: propsList,
    playerList: playerList,
    is_add_screen,
    ...(user_team_id ? { team_details: props.team_details || (state ? state.team_details : "") } : {}),
    payoutData: payoutData,
    pickRange: pickRange
  }
  const PropsMyEntryView = useMemo(() => {
    return (
      <PropsMyEntry payMasterData={payMasterData} history={props.history} is_contest_modal={is_contest_modal} is_add_screen={is_add_screen} setActiveTab={setActiveTab} setSeletcedProps={(array) => setSeletcedProps(array)} seletcedProps={seletcedProps} is_modal={true} props_list={propsList} pickRange={pickRange} updateSelectedProps={(item, type) => { updateSelectedProps(item, type) }} isPropsDark={isPropsDark} />
    )
  }, [propsList, seletcedProps, payMasterData]);
  const isPropsDark = Utilities.propsDarkThemeStatus();

  const handleRefresh = () => {
    return new Promise((res) => {
      Promise.all([
        getUserFixtureTeams(),
        payoutMasterData(),
        getBannerList()
      ])
        .then(() => res())
        .catch(error => console.error("Error in Pull:", error));
    });
  };
  const lobbyContainer = () =>{
    return <>
            <div className={`props-web-container ${isPropsDark ? 'props-dark' : ''} `}>
          {
            (!is_add_screen && isResponsiveModule() && windowWidth <= 550) &&
            <i className={`icon-filter ${props.isFrom == "add_player" ? "add-filter" : "props-filter"} `} onClick={() => getFilteredData()}></i>
          }
          {(selectedFilteredArray.length > 0 && isResponsiveModule() && windowWidth <= 550) ? <span className={`filteractive ${props.isFrom == "add_player" ? "add-filter-player" : ""} `}></span> : ''}
          {(filterbyLeague.length > 0 && isResponsiveModule() && windowWidth <= 550) ? <span className={`filteractive ${props.isFrom == "add_player" ? "add-filter-player" : ""} `}></span> : ''}
          {
            !is_add_screen &&
            <div className='props-header'>
              <div className='props-head-bg'>
                <Trans>Props</Trans>
                <i className='icon-question'
                 onClick={(e) => { handleHTP()}}>
              </i>
              </div>
              <div className='props-head-rules'>
                {/* <span className='props-htp' onClick={() => handleHTP()}>{AppLabels.HOW_TO_PLAY}? </span> | */}
                <span style={{ marginRight: windowWidth <= 550 ? '15px' : "auto" }} className='props-rules' onClick={() => handleRules()}>{AppLabels.RULES}</span>
              </div>
            </div>
          }
          {
            !is_add_screen && bannerLength > 0 &&
            <div className={`${isResponsiveModule(1)} ${bannerLength > 0 ? 'banner-v animation mb-2' : 'banner-v mb-2'}`}>
              {
                bannerLength > 0 && <LobbyBannerSlider BannerList={bannerList} redirectLink={redirectLink.bind(this)} headvis={''} />
              }
            </div>
          }
          <div className={'sp-tab-container ' + (is_add_screen ? "transparent-bg" : "")}>
           {propsList.length > 0 && <div className={'tabs-view ' + ((isResponsiveModule() && windowWidth > 550 && !is_add_screen) ? "flex-display" : "")}>
              <ScrollSportstab
                tabsContainerClassName="sp-tb-scroll-container"
                activeTab={activeTab}
                {...props}
              >
                {({ Tab }) => {
                  return (
                    _Map(propsList, (item, idx) => {
                      return (
                        <Tab className="props-tab-view"
                          onClick={() => onTabClick(item, idx)}
                        >
                          <span {...{ className: `props-name ${activeTab == item.prop_id ? 'active' : ''}` }}>
                            {item.name}
                          </span>
                        </Tab>
                      );
                    })
                  );
                }}
              </ScrollSportstab>
            </div>}
            <div className={`display-lg ${propsList.length == 0 ? 'mt-20' : ''}`}>
              {
                (isResponsiveModule()) && propsList.length>0 &&
                <div className='search-view'>
                  <label className={`search-box  responsive-search`}>
                    <i className="icon-search-bg"></i>
                    <FormGroup
                      className={`input-label-center input-transparent`}
                      controlId="formBasicText">
                      <input
                        placeholder={CommonLabels.SEARCH}
                        type="text"
                        autoComplete='off'
                        id='SearchVal'
                        name='SearchVal'
                        className='search-input'
                        value={searchVal}
                        onChange={(e) => handleSearch(e)}
                      />
                    </FormGroup>
                  </label>
                </div>
              }
            </div>
          </div>
          <div className={`${is_add_screen ? 'add-p' : ''} pick-player-responsive ` + ((!is_add_screen && isResponsiveModule() && windowWidth > 550) ? "responsive-pick-container" : "")}>
            <div style={{ marginLeft: windowWidth <= 550 ? '15px' : is_add_screen ? '5px' : '0px', marginRight: windowWidth <= 550 ? '15px' : is_add_screen ? '5px' : '0px' }} className={'pick-player ' + (is_add_screen ? "add-pick-player" : "")}>
              <i className="icon-star-rounded" />
              <div className='pick-sts'>
                {CommonLabels.PICK_TEXT} {' '} {pickRange} {' '} {CommonLabels.PICK_TWO_TO_TEN}
              </div>
            </div>
            {
              (isResponsiveModule() && windowWidth > 550) &&
              <div className='filter-pick-container'>
                {
                  windowWidth > 700 &&
                  <div className='txt-filterby'>{CommonLabels.FILTER_BY_MATCH}</div>
                }
                <i className={`icon-filter  ic-filter-pick`} onClick={() => getFilteredData()}></i>
                {/* {(selectedFilteredArray.length > 0) ? <span className={`filteractive_responsive ${props.isFrom == "add_player" ? "add-filter-player" : ""} `}></span> : ''} */}
                {/* {(filterbyLeague.length > 0) ? <span className={`filteractive_responsive ${props.isFrom == "add_player" ? "add-filter-player" : ""} `}></span> : ''} */}
              </div>
            }
          </div>
          {windowWidth < 550 && <label className={`search-box search-box-view ${!is_add_screen && isResponsiveModule() ? "is_responsive " : ""} ${is_add_screen ? "border-show" : ""}`}>
            <i className="icon-search-bg"></i>
            <FormGroup
              className={`input-label-center input-transparent`}
              controlId="formBasicText">
              <input
                placeholder={CommonLabels.SEARCH}
                type="text"
                autoComplete='off'
                id='SearchVal'
                name='SearchVal'
                className='search-input'
                value={searchVal}
                onChange={(e) => handleSearch(e)}
              />
            </FormGroup>
          </label>}
          <div className='props-jersy-container'>
            <div style={{ paddingLeft: (windowWidth <= 550 || is_add_screen) ? '15px' : 'auto', paddingRight: (windowWidth <= 550 || is_add_screen) ? '15px' : 'auto' }} className={'jersy-view '+(is_add_screen?'is_add':'')}>
              <div className={`props-jersey ${seletcedProps.length > 0 ? 'active' : ''}`}>
                {!_isEmpty(playerList) && playerList.map((item, idx) => {
                  return (
                    <PropsCard {...{
                      ...props,
                      idx,
                      windowWidth,
                      is_add_screen,
                      handleChecked,
                      openPlayerCard,
                      item,
                      seletcedProps,
                      pickRange,
                      prop_name: getPropsName(propsList, item.prop_id)
                    }}
                    />
                  )
                })
                }
                {
                  searchVal != "" && _isEmpty(playerList) && <div className='props-no-data'>{CommonLabels.PROPS_NO_SEARCH1}<br />{CommonLabels.PROPS_NO_SEARCH2}</div>
                }
                {
                  searchVal == "" && _isEmpty(playerList) && <div className='props-no-data'>
                    <LazyImage src={Images.emptyIC} alt='' /><span>{AppLabels.NO_TRANSACTION_DATA}</span></div>
                }
              </div>
            </div>
            {
              (payMasterData) &&
              <div className={(headvis && !is_add_screen) ? 'mt-fx ' + 'widget-view' : 'widget-view'}>
                {PropsMyEntryView}
              </div>
            }
          </div>
        </div>
        {
          <div className='frag-class'>
            {
              is_add_screen ?
                <PropsEntryStripe className="slide-effect" selectIdxPayout={selectIdxPayout} setUpdatedData={props.setUpdatedData} is_add_screen={is_add_screen} setMyEntry={setMyEntry} {...PropsEntryStripeData} isPropsDark />
                :
                <>
                  {
                    (!_isEmpty(seletcedProps) && (!isResponsiveModule() || (isResponsiveModule() && windowWidth <= 550))) &&
                    <FloatingButton>
                      <PropsEntryStripe className="slide-effect" selectIdxPayout={selectIdxPayout} setUpdatedData={props.setUpdatedData} is_add_screen={is_add_screen} setMyEntry={setMyEntry} {...PropsEntryStripeData} isPropsDark />
                    </FloatingButton>
                  }
                </>
            }
          </div>
        }
        </>
  }
  return (
    <React.Fragment>
      
      {window.ReactNativeWebView?
      <PullToRefresh isPullable={!!window.ReactNativeWebView} onRefresh={handleRefresh} pullingContent="" refreshingContent={<div className='pull-loader-cont'><div className="pull-loader"></div></div>}>
       {lobbyContainer()}
      </PullToRefresh>
      :
      <div>
       {lobbyContainer()}
      </div>
      }
      {
        showRulesModal &&
        <PropsRulesScoring
          isResponsive={isResponsiveModule() && windowWidth > 550}
          showRulesModal={showRulesModal}
          closeRules={closeRules}
          isPropsDark={isPropsDark}
        />
      }
      {
        showHtp &&
        <PropsHTPModal
          isResponsive={isResponsiveModule() && windowWidth > 550}
          showHtp={showHtp}
          closeHTP={closeHTP}
          isPropsDark={isPropsDark}
        />
      }
      {
        <PropsLobbyFilter isResponsive={isResponsiveModule() && windowWidth > 550}
          {...{
            filteredData,
            hideFilteredData,
            filteredList,
            filteredLeague,
            filterDatabyMatch,
            submitFilter,
            selectedFilteredArray,
            filterDatabyLeague,
            filterbyLeague,
            isPropsDark
          }}
        />
      }
      {
        showPlayerCard &&
        <PropsPlayerCard
          seletcedProps={seletcedProps}
          is_add_screen={is_add_screen}
          isResponsive={isResponsiveModule() && windowWidth > 550}
          handleChecked={handleChecked}
          list={playerList}
          player_idx={player_idx}
          player_season_id={playerItem.player_season_id}
          tournament_type={playerItem.tournament_type}
          item={playerItem.item}
          onHide={() => [setShowPlayerCard(false), setPlayerIdx(null)]}
          PropsEntryStripeData={PropsEntryStripeData}
          propsList={propsList}
          isPropsDark={isPropsDark}
        />
      }
    </React.Fragment >
  )
};
export default PropsLobby;
