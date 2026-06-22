import React, { useEffect, useState, Fragment, lazy, Suspense } from 'react';
import { Link } from "react-router-dom";
import { Trans } from 'react-i18next';
import _ from 'lodash';
import * as WSC from "../../WSHelper/WSConstants";
import WSManager from 'WSHelper/WSManager';
import { NavLink, withRouter } from 'react-router-dom';
import Images from 'components/images';
import { withRedux } from 'ReduxLib';
import { getUserBalance, logoutUser } from '../../WSHelper/WSCallings'
import { Utilities, _Map, _includes, _isEmpty, _isNull } from 'Utilities/Utilities';
import Utils from 'Local/Helper/Utils';
import Auth from 'Local/Helper/Auth/Auth';
import ls from 'local-storage';
import { GameType, SELECTED_GAMET } from 'helper/Constants';
import * as Constants from "../../helper/Constants";
import SportsHub from 'Component/SportsHub/SportsHub';
import { AppLabels } from "helper/AppLabels";
import { SpotLightModal } from 'Modals';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import { isTablet } from 'react-device-detect';
import LazyImage from 'LazyImage';
const ReactSlickSlider = lazy(() => import('../../Component/CustomComponent/ReactSlickSlider'));
const DefaultHeader = (props) => {
  const { root, i18n, location, history, t, is_responsive, notificationData, hideSubheader = false, isSpotLight = false, ...rest } = props
  const { cms_page, currency_code, a_coin, coin_only, leaderboard, sports_hub = [], allow_tp } = Utilities.getMasterData();
  const MasterData = Utilities.getMasterData()
  const { nav, option } = root.headerProps;
  const { isShow, isSportsList, sport_prefix } = option
  const AvaSports = Utils.getSports()
  const [ntfCount, setNtfCount] = useState([])
  const [userBal, setUserBal] = useState([])
  const [profileDetail, setProfileDetail] = useState(ls.get('profile') || {})
  const [balTimestamp, setBalTimestamp] = useState(root.headerBalTimestamp)
  const [profileTimestamp, setProfileTimestamp] = useState(root.headerProfileTimestamp)
  const [notifTimestamp, setNotifTimestamp] = useState(root.headerNotifTimestamp)
  const [spotLightLeague, setSpotLightLeague] = useState(Utilities.getMasterData().spotlight || []);
  const [sLeagueSelected, setSLeagueSelected] = useState('');
  const [leagueSelectedShow, setLeagueSelectedShow] = useState(false);
  const [leaguePopup, setLeagueleaguePopup] = useState(false);
  const bal = WSManager.getBalance();
  const realAmount = WSManager.loggedIn() && parseFloat(bal.real_amount) || 0;
  const bonusAmount = WSManager.loggedIn() && parseFloat(bal.bonus_amount) || 0;
  const winningAmount = WSManager.loggedIn() && parseFloat(bal.winning_amount) || 0;
  const cashBackAmount = WSManager.loggedIn() && parseFloat(bal.cb_balance) || 0;
  const walletAmount = (realAmount  + winningAmount + cashBackAmount).toFixed(2)
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const [isMobileAbove550, setIsMobileAbove550] = useState(window.innerWidth > 550);
  let resizeWindow = () => {
    setWindowWidth(window.innerWidth);
    setIsMobileAbove550(window.innerWidth > 550);
  };
    useEffect(() => {
      resizeWindow();
      window.addEventListener("resize", resizeWindow);
      return () => window.removeEventListener("resize", resizeWindow);
    }, []);
  const getNotificationCount = async () => {
    return
  }
  const getUserBal = async () => {
    try {
      let response = await getUserBalance();
      let data = response.data.user_balance
      Utils.setBalance(response.data.user_balance);
      setUserBal(data);
    } catch (error) {
    }
  };
  useEffect(() => {
    if (balTimestamp != root.headerBalTimestamp) {
      setBalTimestamp(root.headerBalTimestamp)
      getNotificationCount();
      getUserBal()
    }
  }, [root.isAuth, root.headerBalTimestamp, spotLightLeague]);
  useEffect(() => {
    if (root.isAuth && profileTimestamp != root.headerProfileTimestamp) {
      setProfileTimestamp(root.headerProfileTimestamp);
      setProfileDetail(ls.get('profile') || {})
    }
  }, [root.isAuth, root.headerProfileTimestamp]);
  useEffect(() => {
    if (root.isAuth && notifTimestamp != root.headerNotifTimestamp) {
      setNotifTimestamp(root.headerNotifTimestamp);
      setNtfCount(0)
    }
    const selectedLeague = ls.get('selectedSpotlight') || ''
    if (selectedLeague) {
      setSLeagueSelected(selectedLeague)
      setLeagueSelectedShow(true)
    }
  }, [root.isAuth, root.headerNotifTimestamp]);
  useEffect(() => {
    ls.set('spotlight', Utilities.getMasterData().spotlight)
  }, [spotLightLeague]);
  const showNav = (item) => {
    return (item.pageType == '0' && !root.isAuth) || (item.pageType == '1') || (item.pageType == '2' && root.isAuth)
  }
  const handleLogout = () => {
    let param = {
      Sessionkey: WSManager.getToken() || ''
    }
    // WSManager.clearAuthSession()
    logoutUser(param).then((responseJson) => {
      if (responseJson.response_code == WSC.successCode) {
        WSManager.logout();
      }
    })
}
const GAMESHUB = {
  name: 'GAMESHUB',
  path: '/sports-hub',
  exact: true,
  key: 'sports-hub'
}

const masterData = Utilities.getMasterData();
const showHome = masterData.allow_tp == 1;
const showNews = MasterData.allow_news == '1';
const sportsHubCount = MasterData.sports_hub.length || 0;

const Navigation = sportsHubCount == 2 ? [
  { name: AppLabels.HOME, path: '/lobby', key: 'lobby', pageType: 1, exact: false },
  { name: AppLabels.LATEST_NEWS, path: '/latest-news', key: 'latest-news', exact: true, pageType: 1 },
  { name: 'More', path: '/more', key: 'more', exact: true, pageType: 1 }
] : [
  ...(showHome ? [{ name: AppLabels.HOME, path: '/lobby', key: 'lobby', pageType: 1, exact: false }] : []),
  ...(showNews ? [{ name: AppLabels.LATEST_NEWS, path: '/latest-news', key: 'latest-news', exact: true, pageType: 1 }] : []),
  { name: 'More', path: '/more', key: 'more', exact: true, pageType: 1 }
];

  const Sub_Navigation = [
    {
      name: 'Lobby',
      path: '/lobby',
      key: 'lobby',
      pageType: 1,
      exact: false
    },
    {
      name: SELECTED_GAMET==GameType.OpinionTradeFantasy? AppLabels.MY_PORTFOLIO: AppLabels.MY_MATCHES,
      path: '/my-contests',
      byPush: true,
      key: 'my-contests',
      pageType: 2,
      exact: true
    }
  ]
  const renderIconValue = (gk) => {
    let sb = sports_hub.filter((obj) => obj.game_key != gk)
    return sb[0]
  }
  const { selectGameType } = new SportsHub(props);
  const BeforeChange = (oldIndex, newIndex) => {
  }
  const settingsLeague = {
    touchThreshold: 10,
    infinite: false,
    initialSlide: 0,
    dots: false,
    autoplay: false,
    autoplaySpeed: 4500,
    beforeChange: BeforeChange,
    slidesToShow: 1,
    centerMode: false,
    variableWidth: true,
  };
  const url = window.location.href;
  const goToLeague = (item) => {
    setLeagueSelectedShow(true)
    setSLeagueSelected(item)
    const gamesArray = JSON.parse(item.games);
    ls.set("spotlightActive", gamesArray)
    ls.set("selectedSports", item.sp_id)
    ls.set("selectedLeagueId", item.id)
    ls.set("selectedSpotlight", item)
    const event = new Event('spotlightChange');
    window.dispatchEvent(event);
  }
  const resetButton = () => {
    setLeagueSelectedShow(false)
    setSLeagueSelected('')
    ls.remove("spotlightActive")
    ls.remove("selectedSpotlight")
    ls.remove("selectedLeagueId")
    if (_isNull(ls.get("spotlightActive"))) {
      const event = new Event('spotlightRemove');
      window.dispatchEvent(event);
    }
  }
  const resetButtonModal = () => {
    setLeagueleaguePopup(true)
  }
  const resetButtonHide = (remove) => {
    setLeagueleaguePopup(false)
    const selectedLeague = ls.get('selectedSpotlight') || ''
    if (selectedLeague) {
      setSLeagueSelected(selectedLeague)
      setLeagueSelectedShow(true)
    }
    if (remove == "remove") {
      setLeagueSelectedShow(false)
    }
  }
  const isTabletView = windowWidth >= 551 && windowWidth <= 1024;
  return (isShow || is_responsive) ? (
    <>
      <header {...{ className: `default-header ${is_responsive ? 'is_responsive' : ''}` }} id='HeaderContainer'>
        <div className="container">
          {
            allow_tp == 0 &&
            <div className="default-header-logo">
              <NavLink to={'/lobby'} className="logo-icon">
                <LazyImage 
                  src={Utilities.getbrandImg('white-brand-logo-header.webp?v=' + (Utilities.getMasterData().web_ver || '1'))}
                  fallbackSrc={Images.WHITE_BRAND_LOGO}
                  alt="" 
                />
              </NavLink>
            </div>
          }
          {
            is_responsive ?
              <ul className="header-navigation">                {
                  _Map((sports_hub.length > 2 ? [GAMESHUB, ...Navigation] : Navigation), (item, key) => {
                    if ((isTabletView) && item.key=='latest-news') {
                      return <>
                      </>
                    }                     
                      return (
                      <li key={key}>
                        <NavLink to={item.path} exact={item.exact}
                          isActive={(match, location) => {
                            if (_includes(location.pathname, item.key)) {
                              return true;
                            }
                            if (item.child) {
                              return location.pathname.startsWith(item.key);
                            }
                            return false;
                          }}
                        >
                          {item.key == 'game_hub_lobby' ? Utils.getGameTypeName() : t(item.name)} <i className={item.name == "More" ? 'icon-arrow-down' : ''}/>
                        </NavLink>
                      </li>
                    )
                  })
                }
              </ul>
              :
              <ul className="header-navigation">
                {
                  _.map(nav, (item, idx) => {
                    return item.child ?
                      (
                        <li className='submenu' key={idx}>
                          <a><Trans>{item.name}</Trans> <i className="icon-arrow-down" /></a>
                          <div className="submenu-dropdown more-dropdown">
                            {
                              _.map(item.child, (child, _i) => {
                                return showNav(child) && (
                                  <ul key={_i}>
                                    {
                                      child.name != '' &&
                                      <>
                                        <li>
                                          <Link to={child.path} exac={child.exact} className={child.className || item.className}>
                                            <Trans>{child.name}</Trans>
                                          </Link>
                                        </li></>
                                    }
                                    {
                                      _.map(child.menu, (nav, _j) => {
                                        return (
                                          (MasterData[nav.page_key] == '1' || (_includes(cms_page, nav.page_key) || nav.page_key == '_')) &&
                                          <Fragment key={idx}>
                                            <li> <Link to={nav.path} exac={nav.exact} className={nav.className}>
                                              <Trans>{nav.name}</Trans>
                                            </Link></li>
                                          </Fragment>
                                        )
                                      })
                                    }
                                  </ul>
                                )
                              })
                            }
                          </div>
                        </li>
                      )
                      :
                      (
                        showNav(item) &&
                        (item.key == 'global-leaderboard' ? !_isEmpty(leaderboard) : true)
                        &&
                        <li>
                          {
                            <NavLink to={item.path} exact={item.exact}
                              isActive={(match, location) => {
                                if (_includes(location.pathname, item.key)) {
                                  return true;
                                }
                                if (item.child) {
                                  return location.pathname.startsWith(item.key);
                                }
                                return false;
                              }}
                            >
                              {item.key == 'game_hub_lobby' ? Utils.getGameTypeName() : t(item.name)}
                            </NavLink>
                          }
                        </li>
                      )
                  })
                }
              </ul>
          }
          <div className="header-utility">
          </div>
          {
            sports_hub.length == 2 &&
            <div className="game-switch-handle" onClick={() => selectGameType(renderIconValue(SELECTED_GAMET))}>
              <LazyImage src={Images[renderIconValue(SELECTED_GAMET).game_key]} alt="" />
              <div className="lbl">{renderIconValue(SELECTED_GAMET).en_t}</div>
            </div>
          }
          <div className='nav-item-right'>
            {
              Auth.getAuth() ?
                <>
                  <div className='notification'>
                    <NavLink to="/notification" exact>
                      <i className='icon-alarm-new' />
                      {
                        is_responsive ?
                          <>
                            {notificationData.count != 0 && <><span className='ntf-dot'></span><span className='ntf-count'>{notificationData.count}</span></>}
                          </>
                          :
                          <>
                            {ntfCount != 0 && <><span className='ntf-dot'></span><span className='ntf-count'>{ntfCount}</span></>}
                          </>
                      }
                    </NavLink>
                  </div>
                  {
                    // Utilities.getMasterData().a_free_to_play == "0" &&
                    allow_tp == 0 &&
                    <div className='wallet'>
                      <span className='wallet-item'>
                        <NavLink to="/my-wallet" exact>
                          {
                             coin_only == "0" &&
                            <> 
                            <i className='icon-wallet-ic' />
                            <abbr>
                              {
                              Utilities.getMasterData().a_free_to_play == "0" && 
                              coin_only == "0" && <>{currency_code} {Utilities.kFormatter(parseInt(walletAmount)) || '0'}</>}
                            </abbr>
                            </>}
                          {
                            a_coin == '1' &&
                            <abbr>
                              {Utilities.getMasterData().a_free_to_play == "0" && coin_only == "0" && " / "}
                              <>
                                <LazyImage src={Images.IC_COIN} /> {Utilities.numberWithCommas(bal.point_balance) || '0'}
                              </>
                            </abbr>
                          }
                        </NavLink>
                      </span>
                    </div>}
                  {
                    allow_tp == 0 &&
                    <div className='profile-img' >
                      <LazyImage src={profileDetail.image !== '' ? Utilities.getThumbURL(profileDetail.image) : Images.DEFAULT_AVATAR} alt="" />
                      <div className='my-profile-logout'>
                        <ul>
                          <li><NavLink to="/my-profile" exact><Trans>MY PROFILE</Trans></NavLink></li>
                          <li><a onClick={handleLogout}><Trans>LOGOUT</Trans></a></li>
                        </ul>
                      </div>
                    </div>
                  }
                </>
                :
                (allow_tp == 0 ?
                <div>
                  <NavLink className='signuplogin-btn' to={`/signup`}><Trans>Sign Up</Trans>/<Trans>Login</Trans></NavLink>
                </div>
                : '')
            }
          </div>
        </div>
        {hideSubheader && !url.includes('sports-hub') && leagueSelectedShow && isSpotLight &&
          <div className='spotlight-section selected-spotlight-container-lobby selected-spotlight-container-lobby-tour'>
            <div className='container'>
              <div className="selected-spotlight-container ">
                <div className="selected-spotlight-view">
                  {sLeagueSelected.name}
                </div>
                <OverlayTrigger rootClose trigger={['hover']} placement="left" overlay={
                  <Tooltip id="tooltip" className="tooltip-featured">
                    <strong> {AppLabels.RESET} {AppLabels.LEAGUE} </strong>
                  </Tooltip>
                }>
                    <div className="rest-button-lobby" onClick={() => resetButtonModal()}>
                  <i className='icon-reload' />
                </div>
                </OverlayTrigger>
              </div>
            </div>
          </div>
        }
        {
          isSportsList &&
          <div className="sports-header">
            <div className="container">
              <div className="sports-tab-container">
                <ul>
                  {
                    _.map(AvaSports, (item, idx) => {
                      return (
                        <li key={idx} {...{
                          onClick: () => Utils.setSelectedSports(item.sports_id)
                        }}>
                          <NavLink to={`${sport_prefix}/${item.sports_id}`}>{item[i18n.language == 'en-US' ? 'en' : i18n.language]}</NavLink>
                        </li>
                      )
                    })
                  }
                </ul>
              </div>
            </div>
          </div>
        }
        {url.includes('sports-hub') && (Utilities.getMasterData().spotlight && Utilities.getMasterData().spotlight.length > 0) &&
          <div className='spotlight-section'>
            <div className='container'>
              {!leagueSelectedShow &&
                <>
                  <div className='spotlight-heading'><span><Trans>Spotlight Leagues</Trans> </span></div>
                  <div className={`gametp-banr-slider gametp-banr-slider-league spotlight-slider-league`}>
                    <Suspense fallback={<div />} ><ReactSlickSlider settings={settingsLeague}>
                      {
                        _Map(spotLightLeague, (item, idx) => {
                          return (
                            <div className='featured-new-league' key={idx}
                              onClick={() => goToLeague(item)}
                            >
                              <LazyImage src={item.sp_id == "1" ? Images.BASEBALL_1 : item.sp_id == "2" ? Images.NFL_1 : item.sp_id == "3" ? Images.RUGBY_1 : item.sp_id == "4" ? Images.BASKETBALL_1 : item.sp_id == "5" ? Images.SOCCER_1 : item.sp_id == "6" ? Images.HOCKEY_1 : item.sp_id == "7" ? Images.CRICKET_1 : item.sp_id == "8" ? Images.KABADDI_1 : item.sp_id == "9" ? Images.GOLF_1 : item.sp_id == "10" ? Images.BADMINTON_1 : item.sp_id == "11" ? Images.TENNIS_1 : item.sp_id == "13" ? Images.NCAA_1 : item.sp_id == "15" ? Images.FL1 : ''} />
                              <div className='f-league'>{item.name}</div>
                            </div>
                          )
                        })
                      }
                    </ReactSlickSlider></Suspense>
                  </div>
                </>
              }
              {
                leagueSelectedShow &&
                <div className="selected-spotlight-container">
                  <div className="selected-spotlight-view">
                    {sLeagueSelected.name}
                  </div>
                  <div className="rest-button" onClick={() => resetButton()}>
                    <i className='icon-reload' />
                  </div>
                </div>
              }
            </div>
          </div>
        }
      </header>
      {hideSubheader && !url.includes('sports-hub') && leagueSelectedShow && isSpotLight &&
          <div className='spotlight-section selected-spotlight-container-lobby selected-spotlight-container-lobby-tour selected-spotlight-container-lobby-tour-mobile'>
            <div className='container'>
              <div className="selected-spotlight-container ">
                <div className="selected-spotlight-view">
                  {sLeagueSelected.name}
                </div>
                <OverlayTrigger rootClose trigger={['hover']} placement="left" overlay={
                  <Tooltip id="tooltip" className="tooltip-featured">
                    <strong> {AppLabels.RESET} {AppLabels.LEAGUE} </strong>
                  </Tooltip>
                }>
                    <div className="rest-button-lobby" onClick={() => resetButtonModal()}>
                  <i className='icon-reload' />
                </div>
                </OverlayTrigger>
              </div>
            </div>
          </div>
        }
      {url.includes('sports-hub') && (Utilities.getMasterData().spotlight && Utilities.getMasterData().spotlight.length > 0) &&
        <div className={`spotlight-section ${is_responsive ? 'is_responsive' : ''}`}>
          <div className='container'>
            {!leagueSelectedShow &&
              <>
                <div className='spotlight-heading'><span><Trans>Spotlight Leagues</Trans> </span></div>
                <div className={`gametp-banr-slider gametp-banr-slider-league spotlight-slider-league`}>
                  <Suspense fallback={<div />} ><ReactSlickSlider settings={settingsLeague}>
                    {
                      _Map(spotLightLeague, (item, idx) => {
                        return (
                          <div className='featured-new-league' key={idx}
                            onClick={() => goToLeague(item)}
                          >
                            <LazyImage src={item.sp_id == "1" ? Images.BASEBALL_1 : item.sp_id == "2" ? Images.NFL_1 : item.sp_id == "3" ? Images.RUGBY_1 : item.sp_id == "4" ? Images.BASKETBALL_1 : item.sp_id == "5" ? Images.SOCCER_1 : item.sp_id == "6" ? Images.HOCKEY_1 : item.sp_id == "7" ? Images.CRICKET_1 : item.sp_id == "8" ? Images.KABADDI_1 : item.sp_id == "9" ? Images.GOLF_1 : item.sp_id == "10" ? Images.BADMINTON_1 : item.sp_id == "11" ? Images.TENNIS_1 : item.sp_id == "13" ? Images.NCAA_1 : item.sp_id == "15" ? Images.FL1 : ''} />
                            <div className='f-league'>{item.name}</div>
                          </div>
                        )
                      })
                    }
                  </ReactSlickSlider></Suspense>
                </div>
              </>
            }
            {
              leagueSelectedShow &&
              <div className="selected-spotlight-container">
                <div className="selected-spotlight-view">
                  {sLeagueSelected.name}
                </div>
                <div className="rest-button" onClick={() => resetButton()}>
                  <i className='icon-reload' />
                </div>
              </div>
            }
          </div>
        </div>
      }
      {!hideSubheader && <header {...{ className: `default-header level-2 ${is_responsive ? 'is_responsive' : ''}` }}>
        <div className="container">
          {
            is_responsive ?
              <ul className="header-navigation">
                {
                  _Map((Sub_Navigation), (item, key) => {
                    return (
                      <li key={key}>
                        <NavLink to={item.path} exact={item.exact}
                          isActive={(match, location) => {
                            if (_includes(location.pathname, item.key)) {
                              return true;
                            }
                            if (item.child) {
                              return location.pathname.startsWith(item.key);
                            }
                            return false;
                          }}
                        >
                          {item.key == 'game_hub_lobby' ? Utils.getGameTypeName() : t(item.name)}
                        </NavLink>
                      </li>
                    )
                  })
                }
              </ul>
              :
              <ul className="header-navigation">
                {
                  _.map(nav, (item, idx) => {
                    return item.child ?
                      (
                        <li className='submenu' key={idx}>
                          <a><Trans>{item.name}</Trans> <i className="icon-arrow-down" /></a>
                          <div className="submenu-dropdown more-dropdown">
                            {
                              _.map(item.child, (child, _i) => {
                                return showNav(child) && (
                                  <ul key={_i}>
                                    {
                                      child.name != '' &&
                                      <>
                                        <li>
                                          <Link to={child.path} exac={child.exact} className={child.className || item.className}>
                                            <Trans>{child.name}</Trans>
                                          </Link>
                                        </li></>
                                    }
                                    {
                                      _.map(child.menu, (nav, _j) => {
                                        return (
                                          (MasterData[nav.page_key] == '1' || (_includes(cms_page, nav.page_key) || nav.page_key == '_')) &&
                                          <Fragment key={idx}>
                                            <li> <Link to={nav.path} exac={nav.exact} className={nav.className}>
                                              <Trans>{nav.name}</Trans>
                                            </Link></li>
                                          </Fragment>
                                        )
                                      })
                                    }
                                  </ul>
                                )
                              })
                            }
                          </div>
                        </li>
                      )
                      :
                      (
                        showNav(item) &&
                        (item.key == 'global-leaderboard' ? !_isEmpty(leaderboard) : true)
                        &&
                        <li>
                          {
                            <NavLink to={item.path} exact={item.exact}
                              isActive={(match, location) => {
                                if (_includes(location.pathname, item.key)) {
                                  return true;
                                }
                                if (item.child) {
                                  return location.pathname.startsWith(item.key);
                                }
                                return false;
                              }}
                            >
                              {item.key == 'game_hub_lobby' ? Utils.getGameTypeName() : t(item.name)}
                            </NavLink>
                          }
                        </li>
                      )
                  })
                }
              </ul>
          }
          <div className="header-utility">
          </div>
          <div className='nav-item-right'>
          </div>
        </div>
        {
          isSportsList &&
          <div className="sports-header">
            <div className="container">
              <div className="sports-tab-container">
                <ul>
                  {
                    _.map(AvaSports, (item, idx) => {
                      return (
                        <li key={idx} {...{
                          onClick: () => Utils.setSelectedSports(item.sports_id)
                        }}>
                          <NavLink to={`${sport_prefix}/${item.sports_id}`}>{item[i18n.language == 'en-US' ? 'en' : i18n.language]}</NavLink>
                        </li>
                      )
                    })
                  }
                </ul>
              </div>
            </div>
          </div>
        }
      </header>}
      {!url.includes('sports-hub') && leagueSelectedShow && isSpotLight && !hideSubheader &&
        <div className='spotlight-section selected-spotlight-container-lobby 2'>
          <div className='container'>
            <div className="selected-spotlight-container ">
              <div className="selected-spotlight-view">
                {sLeagueSelected.name}
              </div>
              <OverlayTrigger rootClose trigger={['hover']} placement="left" overlay={
                  <Tooltip id="tooltip" className="tooltip-featured">
                    <strong> {AppLabels.RESET} {AppLabels.LEAGUE} </strong>
                  </Tooltip>
                }>
                    <div className="rest-button-lobby" onClick={() => resetButtonModal()}>
                  <i className='icon-reload' />
                </div>
                </OverlayTrigger>
            </div>
          </div>
        </div>
      }
      {leaguePopup &&
        <SpotLightModal {...props} show={leaguePopup} hide={resetButtonHide} />
      }
    </>
  ) : null;
};
const DefaultHeaderWrap = withRouter(DefaultHeader, { withRef: true })
export default withRedux(DefaultHeaderWrap);