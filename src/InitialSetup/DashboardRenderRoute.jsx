import WSManager from 'WSHelper/WSManager';
import CustomHeader from 'components/CustomHeader';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { withRouter, NavLink, Redirect } from 'react-router-dom';
import * as Constants from "helper/Constants";
import { _cloneDeep, _debounce, _filter, _includes, _isEmpty, _Map, isMultiSportProps, isResponsiveModule, SessionStorage, Utilities } from 'Utilities/Utilities';
import Images from 'components/images';
import { SportsNavigation } from 'Component/CustomComponent/ReactSlickSlider';
import { SportsIDs } from "../JsonFiles";
import ls from 'local-storage';
import SportsHub from 'Component/SportsHub/SportsHub';
import { AppLabels } from "helper/AppLabels";
import { GetPickEmFantasySports, GetPickFantasySports, otGetSportsList } from 'WSHelper/WSCallings';
import * as NC from "WSHelper/WSConstants";
import { withRedux } from 'ReduxLib';
import { DefaultFooter } from 'Local';
import MyAlert from 'Modals/MyAlert';
import { Row } from 'react-bootstrap';
import LazyImage from 'LazyImage';
import * as WSC from "../WSHelper/WSConstants";
import { storeFantasyList } from 'helper/FantasyListUtils';
import { t } from 'i18next';
const DashboardRenderRoute = (props) => {
    const { Component, HeaderOption = {}, HideCustomHeader = false, hideSports = false, is_public = true, iswhite, className = '', isResponsive, IsthirdParty = false, actions = {}, isOnboarding = false, IsthirdPartyFull = false, paddingHandle = false, contestPopup = false, sportsTabColor = false, ...rest } = props
    const [footerTabs, setFooterTabs] = useState(Constants.DASHBOARD_FOOTER.tabs);
    let _tabs = []
    const { sports_hub = [], fantasy_list = [], allow_social = 0, a_coin = 0 } = Utilities.getMasterData();
    const [isSportIdListener, setSportIdListener] = useState(null);
    const [selectedSpotlight, setSelectedSpotlight] = useState('');
    const [activeContestTab, setActiveContestTab] = useState(false);
    const whref = window.location.href;

    const isHideSportsTab = () => {
        if (whref.includes('my-contests') && isMultiSportProps()) {
            return true;
        }
        return false;
    }
    useEffect(() => {
        if (Utilities.getMasterData().a_coin == 0 || !WSManager.loggedIn()) {
            _tabs = _filter(Constants.DASHBOARD_FOOTER.tabs, (item) => {
                return item.tab_key !== 'earn-coins'
            })
            setFooterTabs(_tabs)
        }
        if ((Constants.SELECTED_GAMET == Constants.GameType.CasualGames)) {
            _tabs = _Map(_cloneDeep(Constants.DASHBOARD_FOOTER.tabs), (item) => {
                if (item.tab_key == "my-contests") {
                    item.tab_key = 'my-wallet'
                }
                if (item.tab_key == "leaderboard") {
                    item.tab_key = 'my-profile'
                }
                return item
            })
            setFooterTabs(_tabs)
        }
        if ((Constants.SELECTED_GAMET == Constants.GameType.LiveQuiz)) {
            _tabs = _Map(_cloneDeep(Constants.DASHBOARD_FOOTER.tabs), (item) => {
                if (item.tab_key == "leaderboard") {
                    item.tab_key = 'my-profile'
                }
                return item
            })
            setFooterTabs(_tabs)
        }
        if ((Constants.SELECTED_GAMET == Constants.GameType.OpinionTradeFantasy)) {
            _tabs = _Map(_cloneDeep(Constants.DASHBOARD_FOOTER.tabs), (item) => {
                if (item.tab_key == "leaderboard") {
                    item.tab_key = 'my-profile'
                }
                return item
            })
            setFooterTabs(_tabs)
        }
        if ((window.location.href.includes(`${Utilities.getSelectedSportsForUrl()}/leaderboard`))) {
            setFooterTabs([])
        }
        if (whref.includes("sports-hub") || whref.includes("feed")) {
            _tabs = _Map(_cloneDeep(Constants.DASHBOARD_FOOTER.tabs), (item) => {
                if (item.tab_key == "my-contests" && a_coin == 1) {
                    item.tab_key = 'redeem'
                }
                if (item.tab_key == "lobby" && allow_social == '1') {
                    item.tab_key = 'feed'
                }
                if (item.tab_key == "sports-hub" && a_coin == 1) {
                    item.tab_key = 'earn-coins'
                }
                if (whref.includes("feed") && (item.tab_key == "earn-coins")) {
                    item.tab_key = 'sports-hub'
                }
                return item
            })
            setFooterTabs(_tabs)
        }
        if (whref.includes("pickem/detail")) {
            const parsedUrl = new URL(whref);
            const pathName = parsedUrl.pathname;
            localStorage.setItem('renderUrl', pathName)
        }

        if (sports_hub.length == 1 && a_coin == 0) {
            _tabs = _filter(Constants.DASHBOARD_FOOTER.tabs, x => x.tab_key != "earn-coins")
            setFooterTabs(_tabs)
        }
        actions.setSportsHub(isResponsiveModule())
        const handleStorage = () => {
            setActiveContestTab(ls.get('activeContestTab') || 0);
        }
        window.addEventListener('storage', handleStorage)
        return () => window.removeEventListener('storage', handleStorage)
    }, [])
    useEffect(() => {
        window.addEventListener('spotlightChangNew', handleStorageChange);
        setSelectedSpotlight(localStorage.getItem("selectedSpotlight") || '')
    }, [selectedSpotlight]);
    const handleStorageChange = (event) => {
        if (event.type == 'spotlightChangNew') {
            setSelectedSpotlight('')
        }
    };
    const isKeyAvailable = (tab_key) => {
        return footerTabs.some(tab => (typeof tab_key == 'string' ? tab.tab_key === tab_key : tab_key && tab_key.includes(tab.tab_key)));
    }
    const isPropsDark = Utilities.propsDarkThemeStatus();
    let singleSport = fantasy_list.length == '1' && (Constants.SELECTED_GAMET != Constants.GameType.Pickem && Constants.SELECTED_GAMET != Constants.GameType.PickemTournament && Constants.SELECTED_GAMET != Constants.GameType.PickFantasy);

    const [isWebResponsive, setIsWebResponsive] = useState(() => window.innerWidth > 550);
    useEffect(() => {
        let ticking = false;

        const updateResponsive = () => {
            const shouldBeResponsive = window.innerWidth > 550;
            if (shouldBeResponsive !== isWebResponsive) {
                setIsWebResponsive(shouldBeResponsive);
            }
            ticking = false;
        };

        const handleResize = () => {
            if (!ticking) {
                window.requestAnimationFrame(updateResponsive);
                ticking = true;
            }
        };

        window.addEventListener('resize', handleResize);
        handleResize();

        return () => {
            window.removeEventListener('resize', handleResize);
        };
    }, [isWebResponsive]);

    const containerClass = `web-body-container    
         ${isOnboarding ? 'onboarding-container' : ''} ${paddingHandle ? " padding-handling" : ""} ${(selectedSpotlight && whref.includes("sports-hub")) ? " with-spotlight-tab-sportshub " : ''} ${(selectedSpotlight && whref.includes("/lobby/dfs") && window.innerWidth > 550) ? 'with-sport-tab' : ''} ${(selectedSpotlight && whref.includes("dfs-tournament-list")) ? " with-spotlight-tab-tournament " : ''} ${(selectedSpotlight && (whref.includes("/dfs#") || whref.includes("/pickem-tournament#"))) ? " with-spotlight-tab " : ''} ${!hideSports && fantasy_list.length == "1" ? "with-sport-tab-single" : (!isHideSportsTab() && !hideSports) ? !singleSport ? 'with-sport-tab' : 'single-sport-tb with-sport-tab' : ''} ${(isKeyAvailable(rest.name)) ? '' : 'pb0'} ${(iswhite) ? 'white-bg' : ''} ${className} ${(isResponsiveModule() && isResponsive && isWebResponsive) ? 'container is_responsive' : ''} ${IsthirdParty ? 'is-third-party' : ''} ${Constants.SELECTED_GAMET == Constants.GameType.OpinionTradeFantasy ? 'with-op-trade' : ''} ${isPropsDark ? 'props-dark-bg' : ''} ${(whref.includes("dfs-tournament-list" && !selectedSpotlight) || (ls.get("PTCSportsshow") == "0" && whref.includes("/fantasy-rules"))) ? " with-sport-tab-dfs-tour" : ""} ${!hideSports ? fantasy_list.length > 1 && Constants.SELECTED_GAMET == Constants.GameType.DFS ? 'with-sport-tab-dfs-deleven-six==' : '' : ''} ${sportsTabColor ? " fantasy-sports-tab" : ""} ${Constants.SELECTED_GAMET == Constants.GameType.SeasonLong ? 'sl-game' : ''} ${ls.get("PTCSportsshow") == "1" ? " ptc-sports-show " : ''}`

    return (
        <div className={containerClass}>
            {
                !HideCustomHeader &&
                <CustomHeader HeaderOption={HeaderOption} {...props} isWebResponsive={isWebResponsive} />
            }
            {
                (!isHideSportsTab() && !hideSports && selectedSpotlight == '') &&
                <SportsNav {...props} setSportIdListener={setSportIdListener} isPropsDark />
            }
            <div {...{ className: `${(isResponsiveModule() && isResponsive) ? `default-container ${isOnboarding ? 'onboarding-container' : ''}` : 'mobile-wrap'} ${isHideSportsTab() ? ' hide-sport' : ''}` }}>
                {
                    ((rest.name == 'SportsHub' && sports_hub.length <= 2) || (isOnboarding && WSManager.loggedIn() && rest.name != 'change-password')) &&
                    <Redirect to={`/`} exact />
                }
                {
                    (is_public || (is_public == false && WSManager.loggedIn())) ?
                        <Component {...rest} isResponsive={isResponsive} match={rest.computedMatch ? rest.computedMatch : rest.match} selectedSport={(Constants.SELECTED_GAMET == Constants.GameType.PickFantasy ? (Constants.PFSelectedSport != null ? Constants.PFSelectedSport.sports_id : '0') : Constants.AppSelectedSport)} isSportIdListener={isSportIdListener} />
                        :
                        (Utilities.getMasterData().allow_tp == 1 && process.env.REACT_APP_MENTION_SPORTS_URL != '') ?
                            window.location.href = process.env.REACT_APP_MENTION_SPORTS_URL
                            :
                            <Redirect to={`/signup`} exact />
                }
            </div>
            {
                isKeyAvailable(rest.name) &&
                <div {...{
                    className: `default-sm-footer ${isResponsive ? isResponsiveModule(1) : ''} ${whref.includes("props-fantasy") && 'hide-shadow'}`
                }}>
                    {
                        _Map(footerTabs, (item, key) => (
                            <BottomNav {...item} SELECTED_GAMET={Constants.SELECTED_GAMET} key={key} {...props} />
                        ))
                    }
                    <PrimaryNav {...props} isSportsHub={whref.includes("sports-hub")} />
                </div>
            }
            {
                (Utilities.getMasterData().allow_tp == 0 && isResponsiveModule() && isResponsive) &&
                <DefaultFooter {...{
                    ...props,
                    is_responsive: isResponsive ? isResponsiveModule() : false
                }} />
            }
        </div>
    );
};
export default withRedux(withRouter(DashboardRenderRoute));
const BottomNav = ({ tab_key, SELECTED_GAMET, t }) => useMemo(() => {
    const postfix = Constants.GAME_ROUTE[SELECTED_GAMET]
    const Nav = {
        "lobby": {
            name: AppLabels.HOME,
            icon: "icon-home",
            to: "/lobby/" + postfix
        },
        "my-contests": {
            name: `${Constants.SELECTED_GAMET == Constants.GameType.OpinionTradeFantasy ? AppLabels.MY_PORTFOLIO : Constants.SELECTED_GAMET == Constants.GameType.LiveQuiz ? t('My Quizzes') : AppLabels.MY_MATCHES}`,
            icon: "icon-stadium-ic",
            to: "/my-contests/" + postfix
        },
        "sports-hub": {
            name: "",
            icon: "",
            to: ""
        },
        "leaderboard": {
            name: AppLabels.LEADERBOARD,
            icon: "icon-leaderboard",
            to: "/leaderboard"
        },
        "more": {
            name: AppLabels.MORE,
            icon: "icon-more-large",
            to: "/more"
        },
        "my-profile": {
            name: AppLabels.PROFILE,
            icon: "icon-profile",
            to: "/my-profile"
        },
        "tour-leaderboard": {
            name: AppLabels.LEADERBOARD,
            icon: "icon-leaderboard",
            to: "/leaderboard"
        },
        "my-wallet": {
            name: AppLabels.MY_WALLET,
            icon: "icon-wallet-ic",
            to: "/my-wallet"
        },
        "feed": {
            name: "Feeds",
            icon: "icon-feed",
            to: "/feed"
        },
        "notification": {
            name: AppLabels.NOTIFICATIONS,
            icon: "icon-alarm-new",
            to: "/notification"
        },
        "refer-friend": {
            name: AppLabels.REFER_A_FRIEND,
            icon: "icon-add-user",
            to: "/refer-friend"
        },
        "redeem": {
            name: AppLabels.REDEEM,
            icon: "icon-redeem",
            to: "/rewards"
        },
        "earn-coins": {
            name: "",
            icon: "",
            to: ""
        }
    }
    return (
        tab_key == 'sports-hub' ?
            <div {...{ className: `footer-link sports-hub` }} />
            :
            <NavLink to={Nav[tab_key].to} {...{ className: `footer-link ${(Constants.SELECTED_GAMET == '' && !(tab_key == 'more' || tab_key == 'feed')) ? 'disabled-navlink' : ''}` }}>
                <i className="icon-home link-icon" {...{ className: `link-icon ${Nav[tab_key].icon}` }} />
                <span className={`link-title ${Constants.SELECTED_GAMET}`}>{Nav[tab_key].name}</span>
            </NavLink>
    )
}, [tab_key])
const PrimaryNav = (props) => useMemo(() => {
    const { sports_hub = [], hub_icon, a_coin = 0 } = Utilities.getMasterData();
    let spImg = hub_icon;
    const renderIconValue = (gk) => {
        let sb = sports_hub.filter((obj) => obj.game_key != gk)
        return sb[0]
    }
    const { selectGameType } = new SportsHub(props);
    return sports_hub.length > 2 && !(props.isSportsHub && a_coin == 1) ? (
        <NavLink to="/sports-hub" className='footer-primary-nav sports-hub'>
            <div className="animated-hub-icon">
                <LazyImage src={spImg ? Utilities.getSettingURL(spImg) : Images.DT_SPORTS_HUB} alt="" />
                <div className="spark1">✦</div>
                <div className="spark2">✦</div>
                <div className="spark3">✦</div>
            </div>
        </NavLink>
    ) : sports_hub.length == 2 ? (
        <a className='footer-primary-nav' onClick={() => selectGameType(renderIconValue(Constants.SELECTED_GAMET))}>
            <div className="animated-hub-icon">
                <LazyImage src={Images[renderIconValue(Constants.SELECTED_GAMET).game_key]} alt=""
                    className='single-sport-icon ani' />
            </div>
        </a>
    ) : ((sports_hub.length == 1 && a_coin == 1 && WSManager.loggedIn()) || (props.isSportsHub && a_coin == 1)) ? (
        <NavLink to="/earn-coins" className='footer-primary-nav sports-hub'>
            <div className="animated-hub-icon">
                <LazyImage src={Images.EARN_COINS} alt="" />
                <div className="spark1">✦</div>
                <div className="spark2">✦</div>
                <div className="spark3">✦</div>
                <span className="coins-tab-label">{AppLabels.EARN_COINS}</span>
            </div>
        </NavLink>
    ) : ''
}, [])
const SportsNav = (props) => {
    const whref = window.location.href;
    const { root } = props
    const { sports_hub = [] } = Utilities.getMasterData();
    const _sports = sports_hub.find(obj => obj.game_key == Constants.SELECTED_GAMET) || {}
    const [AvaSports, setAvaSports] = useState([])
    const sports_id = Constants.SELECTED_GAMET == Constants.GameType.OpinionTradeFantasy ? (ls.get("OTSportID") || "0") : (Constants.SELECTED_GAMET == Constants.GameType.PickFantasy ? (Constants.PFSelectedSport != null ? ls.get("PFSSport").sports_id : '0') : (ls.get("selectedSports") || '0'))
    const [activeSportsTab, setActiveSportsTab] = useState(sports_id)
    const [isCustomNav, setCustomNav] = useState(false)
    const [showResetAlert, setShowResetAlert] = useState(false)
    const [itemSports, setSportsSelection] = useState(undefined)
    const [showAll, setShowAll] = useState(false);
    const oneHour = 60 * 60 * 1000;
    const now = new Date().getTime();
    const activeTabRef = useRef(null);
    useEffect(() => {
        if (AvaSports.length > 0) {
            const findSports = AvaSports.find((e) => e.sports_id == activeSportsTab);
            if (!findSports) {
                ls.set("OTSportID", "0")
                setActiveSportsTab("0")
            }
        }
    }, [AvaSports, activeSportsTab])
    const onTabClick = _debounce((item, idx, is_force_full = false) => {
        if (props.path.includes("/dfs-tournament-list")) {
            props.history.replace(`/${item.en.toLocaleLowerCase()}/dfs-tournament-list`)
        }
        if (Constants.SELECTED_GAMET == Constants.GameType.PropsFantasy && !is_force_full && ls.get('picksList') && ls.get('picksList').length > 0 && !isMultiSportProps()) {
            setShowResetAlert(true)
            setSportsSelection(item)
        } else {
            setShowResetAlert(false)
            setSportsSelection(undefined)
            props.setSportIdListener(new Date().valueOf())

            if (Constants.SELECTED_GAMET == Constants.GameType.OpinionTradeFantasy) {
                ls.set('OTSportID', Number(item.sports_id));
                CustomHeader.changeFilter(false, '')
                Constants.setValue.setAppSelectedSport(item.sports_id);
                setActiveSportsTab(item.sports_id)
            } else if (Constants.SELECTED_GAMET == Constants.GameType.PickFantasy) {
                ls.set('PFSSport', item);
                CustomHeader.changeFilter(false, '')
                Constants.setValue.setPFSelectedSport(item);
                setActiveSportsTab(item.sports_id)
            } else {
                ls.set('selectedSports', Number(item.sports_id));
                CustomHeader.changeFilter(false, '')
                Constants.setValue.setAppSelectedSport(item.sports_id);
                setActiveSportsTab(item.sports_id)
            }
        }
    }, 100)
    const checkSportId = () => {
        let interval = setInterval(() => {
            if (Constants.SELECTED_GAMET == Constants.GameType.PickFantasy && Constants.PFSelectedSport != null) {
                clearInterval(interval)
                setActiveSportsTab(Constants.PFSelectedSport.sports_id)
            }
            if (Constants.SELECTED_GAMET != Constants.GameType.PickFantasy && Constants.AppSelectedSport != null) {
                clearInterval(interval)
                setActiveSportsTab(Constants.AppSelectedSport)
            }
        }, 100)
    }
    const isPropsDark = Utilities.propsDarkThemeStatus();
    useEffect(() => {
        if (activeTabRef.current) {
            activeTabRef.current.scrollIntoView({
                behavior: 'smooth',
                inline: 'center',
                block: 'nearest'
            });
        }
    }, [activeSportsTab]);
    useEffect(() => {
        if (activeSportsTab != null) {
            let whref = window.location.href;
            if (whref.includes('lobby')) {
                if (Constants.SELECTED_GAMET == Constants.GameType.OpinionTradeFantasy) {
                    const sprotsKey = "#" + Utilities.getOTSelectedSportsForUrl(activeSportsTab);
                    props.history.replace(window.location.pathname + sprotsKey + Utilities.getGameTypeHash())
                } else {
                    const sprotsKey = "#" + (Constants.SELECTED_GAMET == Constants.GameType.PickemTournament ? Utilities.getPTSelectedSportsForUrl(activeSportsTab) : (Constants.SELECTED_GAMET == Constants.GameType.PickFantasy ? Utilities.getPFSelectedSportsForUrl() : Utilities.getSelectedSportsForUrl()))
                    props.history.replace(window.location.pathname + sprotsKey + Utilities.getGameTypeHash())
                }
            }
        }
    }, [activeSportsTab])
    const toCapitalCase = (str) => String(str).toLowerCase().split(" ").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
    function removeAfterFirstHash(hash) {
        const index = hash.indexOf('#');
        if (index !== -1) {
            return hash.substring(0, index);
        } else {
            return hash;
        }
    }
        
    const iSMyContest = () =>{
        if(whref.includes('my-contests')){
            return true;
        }
       return false;
    }
    useEffect(() => {
        if (Constants.SELECTED_GAMET == Constants.GameType.PickFantasy) {
            if (ls.get('PFSportList')) {
                let tempArray = ls.get('PFSportList');
                if (!Constants.PFSelectedSport) {
                    Constants.setValue.setPFSelectedSport(tempArray[0]);
                }
                setAvaSports(tempArray)
                setCustomNav(true)
                if (Constants.PFSelectedSport == null) {
                    checkSportId();
                }
            } else {
                GetPickFantasySports().then((responseJson) => {
                    if (responseJson && responseJson.response_code == NC.successCode) {
                        let data = [{
                            sports_id: "0",
                            name: "featured",
                            is_default: "0"
                        }, ...responseJson.data]
                        ls.set('PFSportList', data)
                        ls.set('PFSSport', data[0]);
                        setAvaSports(data)
                        setCustomNav(true)
                        setActiveSportsTab(data[0].sports_id)
                        if (!Constants.PFSelectedSport) {
                            Constants.setValue.setPFSelectedSport(data[0]);
                        }
                        let pathurl = window.location.href;
                        if (window.location.pathname === "/lobby/picks-fantasy" && Constants.SELECTED_GAMET == Constants.GameType.PickFantasy && Constants.PFSelectedSport && !pathurl.includes(Constants.PFSelectedSport.name)) {
                            props.history.replace(window.location.pathname + "#" + Utilities.getPFSelectedSportsForUrl() + Utilities.getGameTypeHash())
                        }
                        if (Constants.PFSelectedSport == null) {
                            checkSportId();
                        }
                    }
                })
            }
        }
        if (Constants.SELECTED_GAMET == Constants.GameType.PickemTournament) {
            setCustomNav(true)
            const cachedSportsList = SessionStorage.get('PTSportList');
            const lastFetchedTime = SessionStorage.get('PTSportListTimestamp');
            if (cachedSportsList && lastFetchedTime && (now - lastFetchedTime < oneHour)) {
                storeFantasyList(cachedSportsList)
                const data = cachedSportsList;
                setAvaSports(data);
                if (activeSportsTab && activeSportsTab !== '') {
                    Constants.setValue.setAppSelectedSport(activeSportsTab);
                    setActiveSportsTab(activeSportsTab);
                } else {
                    Constants.setValue.setAppSelectedSport(data[0].sports_id);
                    setActiveSportsTab(data[0].sports_id);
                }
            } else {
                GetPickEmFantasySports().then((responseJson) => {
                    if (responseJson && responseJson.response_code == NC.successCode) {
                        const _list = _Map(responseJson.data, (obj) => {
                            return { ...obj, name: obj.sports_name }
                        })
                        if (_list.some(item => item.pinned_tournament_count > 0) && window.location.href.includes("/lobby")) {
                            var data = [
                                // {
                                //     sports_id: "0",
                                //     name: "featured",
                                //     is_default: "0"
                                // },
                                ..._list]
                        } else {
                            var data = [..._list]
                        }
                        setAvaSports(data)
                        setCustomNav(true)
                        SessionStorage.set('PTSportList', data)
                        SessionStorage.set('PTSportListTimestamp', now);
                        const hashSport = props.location.hash.slice(1);
                        const cleanHash1 = removeAfterFirstHash(hashSport);
                        const matchingSport = data.find(sport => sport.sports_name == cleanHash1.toUpperCase());
                        if (!ls.get("selectedSpotlight")) {
                            if (matchingSport) {
                                Constants.setValue.setAppSelectedSport(matchingSport.sports_id);
                                setActiveSportsTab(matchingSport.sports_id)
                            } else {
                                if (ls.get("selectedSports") == "0" && window.location.href.includes("/my-contests")) {
                                    ls.set("selectedSports", data[0].sports_id)
                                    Constants.setValue.setAppSelectedSport(data[0].sports_id);
                                    setActiveSportsTab(data[0].sports_id)
                                } else if (!window.location.href.includes("/my-contests")) {
                                    ls.set("selectedSports", data[0].sports_id)
                                    Constants.setValue.setAppSelectedSport(data[0].sports_id);
                                    setActiveSportsTab(data[0].sports_id)
                                }
                            }
                        }
                    }
                })
            }
        }
        if (Constants.SELECTED_GAMET == Constants.GameType.OpinionTradeFantasy) {
            setCustomNav(true)
            otGetSportsList().then((responseJson) => {
                if (responseJson && responseJson.response_code == NC.successCode) {
                    const _list = _Map(responseJson.data, (obj) => {
                        return { ...obj, name: obj.name, sports_id: obj.market_id, image: obj.image_name }
                    })
                    let data = _list
                    setAvaSports(data)
                    setCustomNav(true)
                    SessionStorage.set('OTSportList', data)
                    const hashSport = props.location.hash.slice(1);
                    const cleanHash1 = removeAfterFirstHash(hashSport);
                    const matchingSport = data.find(sport => sport.sports_name == cleanHash1.toUpperCase());
                    if (activeSportsTab && activeSportsTab != '') {
                        Constants.setValue.setAppSelectedSport(activeSportsTab);
                        setActiveSportsTab(activeSportsTab)
                    } else {
                        Constants.setValue.setAppSelectedSport(data[0].sports_id);
                        setActiveSportsTab(data[0].sports_id)
                    }
                }
            })
        }
        if (Constants.SELECTED_GAMET == Constants.GameType.PropsFantasy) {
            setCustomNav(true)
            const cachedSportsList = SessionStorage.get('PropsSportList');
            const lastFetchedTime = SessionStorage.get('PropsSportListTimestamp');
            if (cachedSportsList && lastFetchedTime && (now - lastFetchedTime < oneHour)) {
                storeFantasyList(cachedSportsList)
                const data = cachedSportsList;
                setAvaSports(data);
                if (activeSportsTab && activeSportsTab !== '') {
                    Constants.setValue.setAppSelectedSport(activeSportsTab);
                    setActiveSportsTab(activeSportsTab);
                } else {
                    Constants.setValue.setAppSelectedSport(data[0].sports_id);
                    setActiveSportsTab(data[0].sports_id);
                }
            } 
            // else {
                WSManager.Rest(WSC.baseURL + WSC.PROPS_SPORTS_LIST, {type: iSMyContest()?0: 1}).then((responseJson) => {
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
        // }
        }
        if (Constants.SELECTED_GAMET == Constants.GameType.OpenPredLead || Constants.SELECTED_GAMET == Constants.GameType.OpenPred || Constants.SELECTED_GAMET == Constants.GameType.Pred) {
            setCustomNav(true)
            const cachedSportsList = SessionStorage.get('PredSportList');
            const lastFetchedTime = SessionStorage.get('PredSportListTimestamp');
            if (cachedSportsList && lastFetchedTime && (now - lastFetchedTime < oneHour)) {
                const data = cachedSportsList;
                setAvaSports(data);
                if (activeSportsTab && activeSportsTab !== '') {
                    Constants.setValue.setAppSelectedSport(activeSportsTab);
                    setActiveSportsTab(activeSportsTab);
                } else {
                    Constants.setValue.setAppSelectedSport(data[0].sports_id);
                    setActiveSportsTab(data[0].sports_id);
                }
            } else {
                WSManager.Rest(WSC.baseURL + WSC.PRED_SPORTS_LIST).then((responseJson) => {
                    if (responseJson && responseJson.response_code === NC.successCode) {
                        const _list = _Map(responseJson.data, (obj) => {
                            return { ...obj, name: obj.sports_name };
                        });
                        const data = _list;
                        setAvaSports(data);
                        SessionStorage.set('PredSportList', data);
                        SessionStorage.set('PredSportListTimestamp', now);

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
        }

        if (Constants.SELECTED_GAMET == Constants.GameType.DFS) {
            const cachedSportsList = SessionStorage.get('DFSSportList');
            const lastFetchedTime = SessionStorage.get('DFSSportListTimestamp');
            if (cachedSportsList && lastFetchedTime && (now - lastFetchedTime < oneHour)) {
                storeFantasyList(cachedSportsList)
                const data = cachedSportsList;
                setAvaSports(data);
                if (activeSportsTab && activeSportsTab !== '') {
                    Constants.setValue.setAppSelectedSport(activeSportsTab);
                    setActiveSportsTab(activeSportsTab);
                } else {
                    Constants.setValue.setAppSelectedSport(data[0].sports_id);
                    setActiveSportsTab(data[0].sports_id);
                }
            } else {
                WSManager.Rest(WSC.fantasyURL + WSC.DFS_SPORTS_LIST).then((responseJson) => {
                    if (responseJson && responseJson.response_code === NC.successCode) {
                        const _list = _Map(responseJson.data, (obj) => {
                            return { ...obj, name: obj.sports_name };
                        });
                        const data = _list;
                        storeFantasyList(data)
                        setAvaSports(data);
                        SessionStorage.set('DFSSportList', data);
                        SessionStorage.set('DFSSportListTimestamp', now);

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
        }
        if (props.path.includes("/dfs-tournament-list")) {
            const sportsId = (props.computedMatch.params && props.computedMatch.params.sportsId)
            for (let sport in SportsIDs) {
                if (sport.toLocaleLowerCase().includes(sportsId)) {
                    const sId = SportsIDs[sport]
                    ls.set('selectedSports', sId);
                    Constants.setValue.setAppSelectedSport(sId);
                    setActiveSportsTab(sId);
                }
            }
        }
    }, [Constants.SELECTED_GAMET, props.path])

    const Sports = root.sports_list[Constants.SELECTED_GAMET]
    // useEffect(() => {
    //     if(Constants.SELECTED_GAMET == Constants.GameType.DFS || Constants.SELECTED_GAMET == Constants.GameType.PropsFantasy) {
    //         if(!_isEmpty(root.sports_list[Constants.SELECTED_GAMET])) {
    //             const _list = _filter(root.sports_list[Constants.SELECTED_GAMET].list || [], (obj) => _includes(_sports.allowed_sports, obj.sports_id))
    //             setAvaSports(() => _list)
    //         }
    //     }
    // }, [root.sports_list])

    if (Constants.SELECTED_GAMET == Constants.GameType.OpinionTradeFantasy && window.innerWidth <= 550) {
        const SPORTSIMAGE_URL = process.env.REACT_APP_S3_URL + 'upload/trade/market/'
        const handleShowMore = () => {
            setShowAll(!showAll);
        };
        const initialSports = AvaSports.slice(0, 3);
        const additionalSports = AvaSports.slice(3);
        return (
            <div className={`sports-tab-nav-op-trade ${(isResponsiveModule() && props.isResponsive) ? 'responsive-sports-tab' : ''}`}>
                <div className="container op-trade-sports-cont">
                    <Row className='sports-nav-op-row'>
                        {initialSports.map((item, idx) => {
                            const displayText = toCapitalCase(item.name);
                            return (
                                <div className='col-3 op-sport-card' key={item.sports_id}>
                                    <div
                                        onClick={() => onTabClick(item, idx)}
                                        className={`sports-img-box ${item.sports_id == activeSportsTab ? 'active' : ''}`}>
                                        {
                                            isCustomNav ?
                                                <>
                                                    {item.name == 'All events' ?
                                                        <LazyImage src={Images.ALL_EVENTS_IMG} />
                                                        :
                                                        <LazyImage src={`${SPORTSIMAGE_URL}${item.image}`} />
                                                    }
                                                    <span className='sport-name'>{displayText}</span>
                                                </>
                                                :
                                                <>
                                                    <span>{Sports.url[item.sports_id + (WSManager.getAppLang() || '')]}</span>
                                                </>
                                        }
                                    </div>
                                </div>

                            )
                        })}
                        {AvaSports.length > 3 && (
                            <div className='col-3 op-sport-card'>
                                <div className={`sports-img-box  ${showAll ? 'mr-ls' : ''}`} onClick={handleShowMore}>
                                    {showAll ? <LazyImage src={Images.show_less_img} /> : <LazyImage src={Images.show_menu_img} />}
                                    <span className='sport-name' >
                                        {toCapitalCase(showAll ? 'Show Less' : 'Show More')}
                                    </span>
                                </div>
                            </div>
                        )}
                    </Row>
                    {showAll && (
                        <Row className='sports-nav-op-row'>
                            {additionalSports.map((item, idx) => {
                                return (
                                    <div key={item.sports_id} className='col-3 op-sport-card'>
                                        <div
                                            key={item.sports_id}
                                            ref={item.sports_id == activeSportsTab ? activeTabRef : null}
                                            onClick={() => {setShowAll(false);onTabClick(item, idx)}}
                                            {...{ className: `sports-img-box ${Constants.SELECTED_GAMET == Constants.GameType.OpinionTradeFantasy?"opinion-trade":""} ${item.sports_id == activeSportsTab ? ' active ' : ''}` }}
                                        >
                                            {
                                                isCustomNav ?
                                                    <>
                                                        <LazyImage src={item.image ? `${SPORTSIMAGE_URL}${item.image}` : Images.default_opinion} />
                                                        <span className='sport-name'>{toCapitalCase(item.name)}</span>
                                                    </>
                                                    :
                                                    <>
                                                        <span>{Sports.url[item.sports_id + (WSManager.getAppLang() || '')]}</span>
                                                    </>
                                            }
                                        </div>
                                    </div>
                                )
                            })}
                        </Row>
                    )}
                </div>
                {showResetAlert && (
                    <MyAlert
                        isResponsive={isResponsiveModule()}
                        isMyAlertShow={showResetAlert}
                        onMyAlertHide={() => onTabClick(itemSports, 0, true)}
                        hidemodal={() => { setShowResetAlert(false); setSportsSelection(undefined); }}
                        message={AppLabels.Your_lineup_will_be_reset}
                    />
                )}
            </div>
        );
    } else {
        return (
            <>
                {AvaSports.length > 1 &&
                    <div {...{ className: `sports-tab-nav sports-tab-container-p ${Constants.SELECTED_GAMET == Constants.GameType.PickFantasy ? 'bgc-clr sports-tab-nav sports-tab-slider' : ''} ${(isResponsiveModule() && props.isResponsive) ? 'responsive-sports-tab' : ''} ${isPropsDark && Constants.SELECTED_GAMET == Constants.GameType.PropsFantasy ? 'props-dark' : ''} ${Constants.SELECTED_GAMET == Constants.GameType.PropsFantasy ? 'prop-pc-index' : ''} ${Constants.SELECTED_GAMET == Constants.GameType.DFS ? " sports-tab-nav responsive-sports-tab sports-tbdfs-only " : ""} ${ls.get("PTCSportsshow") == "1" ? " d-none " : ""}` }}>
                        <div className="container">
                            <SportsNavigation
                                tabsContainerClassName="sports-tab-container"
                                list={AvaSports}
                                selected={0}
                                activeIDX={AvaSports.findIndex(s => s.sports_id == activeSportsTab) }
                            >
                                {({ Tab }) => {
                                    return (
                                        _Map(AvaSports, (item, idx) => {
                                            const displayText = toCapitalCase(item.name);
                                            return (
                                                <Tab {...{
                                                    className: `sports-tab-item `,
                                                    key: idx
                                                }}>
                                                    <div
                                                        key={item.sports_id}
                                                        ref={item.sports_id == activeSportsTab ? activeTabRef : null}
                                                        onClick={() => onTabClick(item, idx)}
                                                        {...{ className: `sports-tab-link ${item.sports_id == activeSportsTab ? ' active ' : ''}` }}
                                                    >
                                                        {
                                                            isCustomNav ?
                                                                <>
                                                                    {Constants.SELECTED_GAMET != Constants.GameType.OpinionTradeFantasy && <i className={`res-ico ${`icon-sports-${item.sports_id.toLowerCase()}`}`}></i>}
                                                                    <span>{displayText}</span>
                                                                </>
                                                                :
                                                                <>
                                                                    <span className={`${item.sports_id == activeSportsTab ? " res-ico-span-active " : " res-ico-span"}`}> <i className={`res-ico ${`icon-sports-${item.sports_id.toLowerCase()}`}`} /></span>
                                                                    {Constants.SELECTED_GAMET == Constants.GameType.DFS ? Sports.url[item.sports_id + (WSManager.getAppLang() || '')] ? Sports.url[item.sports_id + (WSManager.getAppLang() || '')].toLowerCase() : Sports.url[item.sports_id + (WSManager.getAppLang() || '')].toLowerCase() : Sports.url[item.sports_id + (WSManager.getAppLang() || '')]}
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
                        {
                            showResetAlert &&
                            <MyAlert isResponsive={isResponsiveModule()} isMyAlertShow={showResetAlert} onMyAlertHide={() => onTabClick(itemSports, 0, true)} hidemodal={() => { setShowResetAlert(false); setSportsSelection(undefined) }} message={AppLabels.Your_lineup_will_be_reset}
                                isPropsDark={isPropsDark} />
                        }
                    </div>}
            </>
        )
    }
}
