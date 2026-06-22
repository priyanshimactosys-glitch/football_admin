import React, { PureComponent, lazy, Suspense } from 'react';
import { Utilities, _Map, _times, _filter, _isEmpty, IsGameTypeEnabled, getSelectedSports, setPickedGameType, isResponsiveModule, SessionStorage } from '../../Utilities/Utilities';
import { setValue, AppSelectedSport, SELECTED_GAMET, GameType, DARK_THEME_ENABLE } from '../../helper/Constants';
import Helmet from 'react-helmet';
import MetaData from '../../helper/MetaData';
import CustomHeader from '../../components/CustomHeader';
import WSManager from '../../WSHelper/WSManager';
import ls from 'local-storage';
import { AL } from "../../helper/AppLabels";
import { CommonLabels } from "../../helper/AppLabels";
import Images from '../../components/images';
import { updateDeviceToken, getUserXPCard } from '../../WSHelper/WSCallings';
import * as WSC from "../../WSHelper/WSConstants";
import * as Constants from "../../helper/Constants";
import { Modal } from 'react-bootstrap';
import { Trans } from 'react-i18next';
import LazyImage from 'LazyImage';
import { polymarketHandling } from 'PolyMarket/PolyUtils';
import { SetFantasyList } from 'JsonFiles/Sports';
const ReactSlickSlider = lazy(() => import('../CustomComponent/ReactSlickSlider'));
const Filter = lazy(() => import('../../components/filter'));
const appLang = WSManager.getAppLang();
class SportsHub extends PureComponent {
    constructor(props) {
        super(props)
        this.state = {
            SLIST: [],
            GLIST: [],
            HGLIST: [],
            FilterGLIST: [],
            FilterHGLIST: [],
            ACSPORTTAB: 0,
            filterArray: [],
            SelectedSport: '',
            showHubFitlers: false,
            referalData: '',
            canRedirect: true,
            HOS: {
                title: '',
                hideShadow: true,
                isPrimary: true,
                filter: true,
                loginOpt: true,
                isProfile : true,
                isWallet : true,
                notification: true
            },
            REALGAMELIST: [],
            COINGAMELIST: [],
            FSPBanner: [],
            AdvSPBanner: [],
            sh_list: Utilities.getMasterData().sports_hub,
            featuredLeague: Utilities.getMasterData().featured_l_list,
            infoSportsDetail: false,
            nameConfirmation: '',
            dataForInfoDetail: '',
            userXPDetail: '',
            footerTabs: [
                { tab_key: Utilities.getMasterData().allow_social == 1 ? 'feed' : 'lobby' },
                { tab_key: Utilities.getMasterData().a_coin == 1 ? 'redeem' : 'my-contests' },
                { tab_key: "earn-coins" },
                { tab_key: ((IsGameTypeEnabled(GameType.DFS) && Utilities.getMasterData().a_dfst == 1) || Utilities.getMasterData().a_pickem_tournament == 1) ? "leaderboard" : (Utilities.getMasterData().leaderboard && Utilities.getMasterData().leaderboard.length > 0 ? "leaderboard" : "my-profile") },
                { tab_key: "more" }
            ],
            sliderData: [
                {
                    status: 1
                },
                {
                    status: 2
                },
                {
                    status: 3
                },
                {
                    status: 4
                }
            ],
            activeSpotlight: localStorage.getItem('spotlightActive') || []
        }
        this.next = this.next.bind(this);
        this.previous = this.previous.bind(this);
    }
    next() {
        this.slider.slickNext();
    }
    previous() {
        this.slider.slickPrev();
    }
    BeforeChange = (oldIndex, newIndex) => {
    }
    componentWillUnmount() {
        this.enableDisableBack(false);
    }
    enableDisableBack(flag) {
        let data = {
            action: 'back',
            type: flag,
            targetFunc: 'back'
        }
        this.sendMessageToApp(data);
        setTimeout(() => {
            let push_data = {
                action: 'push',
                targetFunc: 'push',
                type: 'receive',
            }
            this.sendMessageToApp(push_data)
        }, 300);
    }
    sendMessageToApp(action) {
        if (window.ReactNativeWebView) {
            window.ReactNativeWebView.postMessage(JSON.stringify(action));
        }
    }
    handleStorageChange = (event) => {
        const {sh_list} = this.state;
        if (event.type == 'spotlightChange') {
            this.setState({ activeSpotlight: event.newValue });
        }
        const data = Utilities.getMasterData().sports_hub
        if (event.type == 'spotlightRemove' && sh_list.length != data.length) {
            this.setState({sh_list : data, activeSpotlight : []});
        }
    };
    filterListData =(data, key)=>{
       const list = this.state.sh_list.filter((item) =>
        data.includes(item.game_key)
        );
        if(key == undefined){
            this.setState({ 
              sh_list : list
            })
        }
        return list
    }
    componentDidUpdate(prevProps, prevState) {
        let spotlightActive = localStorage.getItem('spotlightActive');
        if (spotlightActive && (prevState.activeSpotlight != spotlightActive)) {
            this.setState({ activeSpotlight: spotlightActive }, () => {
                const matchedItems = this.filterListData(this.state.activeSpotlight, 'k')
                this.setState({
                    sh_list : matchedItems
                })
            });
        }
    }
    componentDidMount() {
        const { sports_hub } = Utilities.getMasterData()
        // if(sports_hub && sports_hub.length > 0) {
        //     setValue.setSelectedGameType(sports_hub[0].game_key);
        // }
         if(this.state.activeSpotlight.length > 0){
             this.filterListData(this.state.activeSpotlight)
         } 
        window.addEventListener('spotlightChange', this.handleStorageChange);
        window.addEventListener('spotlightRemove', this.handleStorageChange);
        Utilities.setScreenName('SHS');
        Utilities.handleAppBackManage('sports-hub')
        Utilities.handelNativeGoogleLogin(this)
        if (Utilities.getMasterData().allow_tp == 0 && Utilities.getMasterData().a_xp_point == 1 && WSManager.loggedIn()) {
            this.callUserXPDetail();
        }
        this.setData()
    }
    callUserXPDetail() {
        if (ls.get('uxc')) {
            this.setState({
                userXPDetail: ls.get('uxc')
            })
        } else {
            getUserXPCard().then((responseJson) => {
                if (responseJson && responseJson.response_code == WSC.successCode) {
                    ls.set('uxc', responseJson.data.user_xp_card)
                    this.setState({
                        userXPDetail: responseJson.data.user_xp_card
                    })
                }
            })
        }
    }
    blockMultiRedirection() {
        ls.set('canRedirect', false)
        setTimeout(() => {
            ls.set('canRedirect', true)
        }, 1000 * 5);
    }
    updateDeviceToken = () => {
        let param = {
            "device_type": WSC.deviceTypeAndroid,
            "device_id": WSC.DeviceToken.getDeviceId(),
        }
        if (WSManager.loggedIn()) {
            updateDeviceToken(param).then((responseJson) => {
            })
        }
    }
    canRedirect() {
        setTimeout(() => {
            this.setState({ canRedirect: true })
        }, 3000);
    }
    componentWillUnmount() {
        this.enableDisableBack(false);
        window.removeEventListener('spotlightChange', this.handleStorageChange);
        window.removeEventListener('spotlightRemove', this.handleStorageChange);
    }
    enableDisableBack(flag) {
        let data = {
            action: 'back',
            type: flag,
            targetFunc: 'back'
        }
        this.sendMessageToApp(data);
        setTimeout(() => {
            let push_data = {
                action: 'push',
                targetFunc: 'push',
                type: 'receive',
            }
            this.sendMessageToApp(push_data)
        }, 300);
    }
    sendMessageToApp(action) {
        if (window.ReactNativeWebView) {
            window.ReactNativeWebView.postMessage(JSON.stringify(action));
        }
    }
    blockMultiRedirection() {
        ls.set('canRedirect', false)
        setTimeout(() => {
            ls.set('canRedirect', true)
        }, 1000 * 5);
    }
    updateDeviceToken = () => {
        let param = {
            "device_type": Utilities.getDeviceType(),
            "device_id": WSC.DeviceToken.getDeviceId(),
        }
        if (WSManager.loggedIn()) {
            updateDeviceToken(param).then((responseJson) => {
            })
        }
    }
    setData = () => {
        const sports_id =ls.get("selectedSports")
        const fantasy_list = Utilities.getMasterData().fantasy_list;
        const sh_list = Utilities.getMasterData().sports_hub;
        const sp_HubBanner = Utilities.getMasterData().sp_hub_banner;
        const Featured_bnr = _filter(sp_HubBanner, (obj) => {
            return obj.banner_type_id == 7;
        })
        const Adv_bnr = _filter(sp_HubBanner, (obj) => {
            return obj.banner_type_id == 8;
        })
        this.setState({
            SLIST: fantasy_list || [],
            GLIST: sh_list || [],
            filterArray: fantasy_list || [],
            FSPBanner: Featured_bnr || [],
            AdvSPBanner: Adv_bnr || []
        }, () => {
            const FHGLIST = _filter(sh_list, (obj) => {
                return obj.is_featured == 1;
            })
            const FGLIST = _filter(sh_list, (obj) => {
                return obj.is_featured == 0;
            })
            const RGLIST = _filter(sh_list, (obj) => {
                return obj.game_type == 1;
            })
            const CGLIST = _filter(sh_list, (obj) => {
                return obj.game_type == 2;
            })
            this.setState({
                HGLIST: FHGLIST,
                GLIST: FGLIST,
                FilterHGLIST: FHGLIST,
                FilterGLIST: FGLIST,
                REALGAMELIST: RGLIST,
                COINGAMELIST: CGLIST
            })
            setValue.setAppSelectedSport(sports_id);
            this.setState({ ACSPORTTAB: sports_id })
            if (AppSelectedSport == null) {
                this.checkSportID();
            }
        })
    }
    checkSportID = () => {
        let interval = setInterval(() => {
            if (AppSelectedSport != null) {
                clearInterval(interval)
                this.setState({ ACSPORTTAB: ls.get("selectedSports") || AppSelectedSport })
            }
        }, 100)
    }
    onTabClick = (item) => {
        ls.set('selectedSports', item.sports_id);
        setValue.setAppSelectedSport(item.sports_id);
        this.setState({ ACSPORTTAB: item.sports_id });
        this.props.history.replace(window.location.pathname + "#" + Utilities.getSelectedSportsForUrl())
    }
    selectGameType = async (item) => {
        Utilities.gtmEventFire('button_click', {
            button_name: item.en_t
        })
        const click_count = await ls.get('gamehub_module_click') || 0;
        Utilities.gtmEventFire('gamehub_module_click ', {
            module_name: item.en_t,
            click_count: click_count + 1
        })
        ls.set('gamehub_module_click', click_count + 1)
        ls.set('SHActive', false)
        Utilities.handleAppBackManage('game-type')
        let sport = ls.get('selectedSports');
        let allowedSport = item.allowed_sports || '';
        setValue.setSelectedGameType(item.game_key);
        const postfix = Constants.GAME_ROUTE[item.game_key]

        Utilities.scrollToTop()
        WSManager.setPickedGameType(item.game_key);
        WSManager.setPickedGameTypeID(item.sports_hub_id);

        let allowedSportJ = allowedSport != '' ? ((typeof allowedSport == 'string' && JSON.parse(allowedSport)) || []) : [];
        if ( item.game_data && JSON.parse(item.game_data).is_public_access == '0' && !WSManager.loggedIn() ) {
                this.props.history.push("/signup")
        }

        if (item.game_key == GameType.PolyMarket) {
                polymarketHandling('login', '', item);
        } else if (item.game_key == GameType.OpinionTradeFantasy) {
            setValue.setOTSportList({
                "sports_id": "0",
                "sports_name": "All events",
                "is_default": "1"
            });
            ls.set("selectedSports", 0);
            setValue.setAppSelectedSport(0);
        } else if (allowedSport !== '' && allowedSportJ.length > 0) {
            // Check if current sport is not in allowed sports list
            if (!allowedSportJ.includes(Number(sport))) {
                // Only set default sport if spotlight is not selected
                if (!ls.get("selectedSpotlight")) {
                    
                    const defaultSport = allowedSportJ[0];
                    ls.set('selectedSports', defaultSport);
                    setValue.setAppSelectedSport(defaultSport);
                    this.setState({ ACSPORTTAB: defaultSport });
                }
            }
        }
        if (item.game_key !== GameType.SeasonLong) {
            this.props.history.push("/lobby/" + postfix)
        } else {
            this.props.history.push("/signup")
        }
    }
    showFilter = () => {
        this.setState({ showHubFitlers: true })
    }
    hideFilter = () => {
        this.setState({ showHubFitlers: false })
    }
    filterBySport = (filterBy) => {
        this.setState({
            showHubFitlers: false,
            SelectedSport: filterBy,
            refreshList: false
        }, () => {
            this.setState({
                refreshList: true
            })
            if (filterBy != '') {
                let spID = filterBy.sports_id
                let HGLIST = _filter(this.state.HGLIST, (obj) => {
                    return obj.allowed_sports && obj.allowed_sports.includes(spID);
                })
                let GLIST = _filter(this.state.GLIST, (itm) => {
                    return itm.allowed_sports && itm.allowed_sports.includes(spID);
                })
                let RGLIST = _filter(this.state.REALGAMELIST, (obj) => {
                    return obj.allowed_sports && obj.allowed_sports.includes(spID);
                })
                let CGLIST = _filter(this.state.COINGAMELIST, (obj) => {
                    return obj.allowed_sports && obj.allowed_sports.includes(spID);
                })
                this.setState({
                    FilterHGLIST: HGLIST,
                    FilterGLIST: GLIST,
                    REALGAMELIST: RGLIST,
                    COINGAMELIST: CGLIST
                })
                ls.set('selectedSports', spID);
                setValue.setAppSelectedSport(spID);
                this.setState({ ACSPORTTAB: spID });
                this.props.history.replace(window.location.pathname + "#" + Utilities.getSelectedSportsForUrl())
            }
            else {
                this.setData()
            }
        })
    }
    renderBigcard = (item, idx) => {
        const Sports = SetFantasyList.getFantasyList()
        let renderImg = item.image ? Utilities.getSettingURL(item.image) : Images.DFS_BIG;
        let avaSports = this.state.SelectedSport == '' ? item.allowed_sports : '';
        return (
            <li className={"card-v big-card" + (this.state.HGLIST && this.state.HGLIST.length == 1 ? ' big-card-single' : '')} key={idx + item.game_key} onClick={() => this.selectGameType(item)} >
                <LazyImage src={renderImg} alt="" />
                <div className="game-v">
                    <p className="game-v-title">{item[appLang + '_t']}</p>
                    <p className="game-v-detail">{item[appLang + '_d']}</p>
                    <span className="p-now">{AL.PLAY}</span>
                    <div className="ava-sport-sec">
                        {
                            avaSports && avaSports.length > 0 &&
                            <>
                                {
                                    _Map(avaSports, (obj, idx) => {
                                        var sportsId = '';
                                        if (obj in Sports.url) {
                                            sportsId = Sports.url[obj + (appLang || '')];
                                        }
                                        if (idx < 3) {
                                            return (
                                                sportsId != '' &&
                                                <span className="sport-text" onClick={(e) => this.selectModuleSport(e, item, obj)} key={idx + sportsId}>{sportsId}</span>
                                            )
                                        } else {
                                            return (
                                                <>
                                                    {
                                                        idx == 3 &&
                                                        <span key={idx + sportsId} className="sport-text">+{avaSports.length - 3}</span>
                                                    }
                                                </>
                                            )
                                        }
                                    })
                                }
                            </>
                        }
                    </div>
                </div>
            </li>
        )
    }
    selectModuleSport = (e, mode, sport) => {
        e.stopPropagation()
        if (sport != '') {
            ls.set('selectedSports', sport);
            setValue.setAppSelectedSport(sport);
            this.setState({ ACSPORTTAB: sport });
            this.props.history.replace(window.location.pathname + "#" + Utilities.getSelectedSportsForUrl())
            Utilities.scrollToTop()
            if (!SELECTED_GAMET) {
                setTimeout(() => {
                    CustomHeader.showSHSCM();
                }, 100);
            }
            WSManager.setPickedGameType(mode.game_key);
            this.props.history.push("/lobby#" + Utilities.getSelectedSportsForUrl())
        }
    }
    goToScreen = (pathname, mainurl, isInAppLink, name = null) => {
        if (name) {
            Utilities.gtmEventFire('button_click', {
                button_name: name
            })
        }
        if (WSManager.loggedIn()) {
            if (isInAppLink) {
                if (mainurl.includes('http')) {
                    if (window.ReactNativeWebView) {
                        setTimeout(() => {
                            let data = {
                                action: "external_link",
                                type: 'external_link',
                                targetFunc: "external_link",
                                url: mainurl,
                            };
                            this.sendMessageToApp(data)
                        }, 100);
                    } else {
                        window.open(mainurl, "_blank")
                    }
                }
            }
            else {
                if (mainurl.includes('#prediction')) {
                    WSManager.setPickedGameType(Constants.GameType.Pred)
                }
                else if (mainurl.includes('#stock-fantasy')) {
                    WSManager.setPickedGameType(Constants.GameType.StockFantasy)
                }
                else if (mainurl.includes('#stock-fantasy-equity')) {
                    WSManager.setPickedGameType(Constants.GameType.StockFantasyEquity)
                }
                else if (mainurl.includes('#stock-prediction')) {
                    WSManager.setPickedGameType(Constants.GameType.StockPredict)
                }
                else if (mainurl.includes('#open-predictor')) {
                    WSManager.setPickedGameType(Constants.GameType.OpenPred)
                }
                else if (mainurl.includes('#freeToPlay')) {
                    WSManager.setPickedGameType(Constants.GameType.Free2Play)
                }
                else if (mainurl.includes('#open-predictor-leaderboard')) {
                    WSManager.setPickedGameType(Constants.GameType.OpenPredLead)
                }
                else if (mainurl.includes('#multigame')) {
                    WSManager.setPickedGameType(Constants.GameType.MultiGame)
                }
                else if (mainurl.includes('#pickem')) {
                    WSManager.setPickedGameType(Constants.GameType.Pickem)
                }
                else if (mainurl.includes('#tournament')) {
                    WSManager.setPickedGameType(Constants.GameType.Tournament)
                }
                else if (mainurl.includes('#pick-fantasy')) {
                    WSManager.setPickedGameType(Constants.GameType.PickFantasy)
                }
                else if (mainurl.includes('#pickem-tournamet')) {
                    WSManager.setPickedGameType(Constants.GameType.PickemTournament)
                }
                else if (mainurl.includes('#props')) {
                    WSManager.setPickedGameType(Constants.GameType.PropsFantasy)
                }
                else if (mainurl.includes('#casual')) {
                    WSManager.setPickedGameType(Constants.GameType.CasualGames)
                }
                else if (mainurl.includes('/dfs')) {
                    WSManager.setPickedGameType(Constants.GameType.DFS)
                }
                else if (mainurl.includes('#opinion-trade')) {
                    WSManager.setPickedGameType(Constants.GameType.OpinionTradeFantasy)
                }
                else if (mainurl.includes('#live-quiz')) {
                    WSManager.setPickedGameType(Constants.GameType.LiveQuiz)
                }
                else {
                    WSManager.setPickedGameType(Constants.GameType.DFS)
                }
                this.props.history.push(pathname);
            }
        }
        else {
            this.props.history.push("/signup")
        }
    }
    renderCard = (item, idx) => {
        const Sports = SetFantasyList.getFantasyList()
        var sportImg = '';
        if (DARK_THEME_ENABLE) {
            sportImg = item.game_key === GameType.MultiGame ? Images.DT_MULTI_GAME_IMG : item.game_key === GameType.Free2Play ? Images.DT_FTP_IMG : item.game_key === GameType.Pred ? Images.DT_PRED_IMG : item.game_key === GameType.Pickem ? Images.DT_PICKEM_TOUR_IMG : item.game_key === GameType.OpenPred ? Images.DT_OPEN_PRED_PP : item.game_key === GameType.OpenPredLead ? Images.DT_OPEN_PRED_LEAD : Images.DT_DFS_SIDE_IMG;
        }
        else {
            sportImg = item.game_key === GameType.MultiGame ? Images.MULTI_GAME_IMG : item.game_key === GameType.Free2Play ? Images.FTP_IMG : item.game_key === GameType.Pred ? Images.PRED_IMG : item.game_key === GameType.Pickem ? Images.PICKEM_TOUR_IMG : item.game_key === GameType.OpenPred ? Images.OPEN_PRED_PP : item.game_key === GameType.OpenPredLead ? Images.OPEN_PRED_LEAD : Images.DFS_SIDE_IMG;
        }
        sportImg = (item.game_key === GameType.StockFantasy || item.game_key === GameType.StockPredict) ? Images.stock_hub : sportImg
        let avaSports = this.state.SelectedSport == '' ? item.allowed_sports : '';
        sportImg = item.image ? Utilities.getSettingURL(item.image) : sportImg;
        return (
            <li className="card-v" key={item.game_key} onClick={() => this.selectGameType(item)} >
                <div className="game-v">
                    <LazyImage src={sportImg} alt="" className={"sport-img" + (item.game_key === GameType.StockFantasy ? ' bg-transparent' : '')} />
                    <p className="game-v-title">{item[appLang + '_t']}</p>
                    <p className="game-v-detail">{item[appLang + '_d']}</p>
                    <span className="p-now">{(item.game_key === GameType.Pred || item.game_key === GameType.OpenPred || item.game_key === GameType.OpenPredLead) ? AL.PREDICT : item.game_key === GameType.Pickem ? AL.PICK : (AL.PLAY + '!')}</span>
                </div>
                {
                    avaSports && avaSports.length > 0 &&
                    <div className="ava-sport">
                        {
                            _Map(avaSports, (obj, idx) => {
                                var sportsId = '';
                                if (obj in Sports.url) {
                                    sportsId = Sports.url[obj + (appLang || '')];
                                }
                                if (idx < 3) {
                                    return (
                                        sportsId != '' &&
                                        <span className="sport-text" onClick={(e) => this.selectModuleSport(e, item, obj)} key={idx + sportsId}>{sportsId}</span>
                                    )
                                } else {
                                    return (
                                        <>
                                            {
                                                idx == 3 &&
                                                <span key={idx + sportsId} className="sport-text">+{avaSports.length - 3}</span>
                                            }
                                        </>
                                    )
                                }
                            })
                        }
                    </div>
                }
            </li>
        )
    }
    updateDeviceToken = () => {
        let param = {
            "device_type": Utilities.getDeviceType(),
            "device_id": WSC.DeviceToken.getDeviceId(),
        }
        if (WSManager.loggedIn()) {
            updateDeviceToken(param).then((responseJson) => {
            })
        }
    }
    renderGameTypeSlider = (item) => {
        let spBGImg = '';
        if (item.image && item.image != '') {
            spBGImg = item.image
        }
        else {
            spBGImg = item.game_key === GameType.MultiGame ? 'MGBG.webp' :
                item.game_key === GameType.Free2Play ? 'F2PBG.webp' :
                    item.game_key === GameType.Pred ? 'PrdWinBG.webp' :
                        item.game_key === GameType.Pickem ? 'PicmBG.webp' :
                            item.game_key === GameType.OpenPred ? 'OpenPreBG.webp' :
                                item.game_key === GameType.OpenPredLead ? 'OpenPreLdBG.webp' :
                                    item.game_key === GameType.StockFantasy ? 'StBG.webp' :
                                        item.game_key === GameType.StockFantasyEquity ? 'StEqBG.webp' :
                                            item.game_key === GameType.StockPredict ? 'StPrdBG.webp' :
                                                item.game_key === GameType.LiveFantasy ? 'LiveFanBG.webp' :
                                                    'DFSBG.webp';
        }
        return <div className="new-game-card" key={item.game_key} onClick={() => this.selectGameType(item)} >
            <div className="ngame-card-inn"
                style={{ backgroundImage: item.image && item.image != '' ? `url(${Utilities.getSettingURL(spBGImg)})` : `url(${Utilities.getS3URL(spBGImg)})`, backgroundSize: 'cover', backgroundRepeat: 'no-repeat', backgroundPosition: 'center' }}>
                <div className="card-inn">
                    <div className="gt-img">
                    </div>
                </div>
            </div>
        </div>
    }
    renderFeaturedBanner = (item) => {
        let url = item.target_url;
        let isInAppLink = false;
        if (url.includes(process.env.REACT_APP_BASE_URL)) {
            url = url.split(process.env.REACT_APP_BASE_URL)[1];
        }
        else {
            isInAppLink = true;
        }
        return <div className="gametp-banr-itm" onClick={() => this.goToScreen(url, item.target_url, isInAppLink, item.name)}>
            <LazyImage src={item.image} alt="" />
        </div>
    }
    goTo = (page) => {
        ls.set('SHActive', true)
        this.props.history.push(page)
    }
    renderTabById = (tabItem) => {
        if (tabItem.tab_key === 'lobby') {
            return <li className="active">
                <a href>
                    <div className="animated-tab-div">
                        <div><i className="icon-home" /></div>
                        <div className="tab-label">{AL.HOME}</div>
                    </div>
                </a>
            </li>
        }
        else if (tabItem.tab_key === 'feed') {
            return <li>
                <a href onClick={() => WSManager.loggedIn() ? this.goTo('/feed') : this.props.history.push("/signup")}>
                    <div className="animated-tab-div">
                        <div><i className="icon-feed" /></div>
                        <div className="tab-label">{AL.FEED}</div>
                    </div>
                </a>
            </li>
        }
        else if (tabItem.tab_key === 'redeem') {
            return <li>
                {
                    (Utilities.getMasterData().a_free_to_play == 1)
                        ?
                        <a href className="disabled">
                            <div className="animated-tab-div">
                                <div><i className="icon-my-contests" /></div>
                                <div className="tab-label"> {AL.MY_CONTEST}</div>
                            </div>
                        </a>
                        :
                        <a href onClick={() => WSManager.loggedIn() ? this.goTo('/rewards') : this.props.history.push("/signup")} >
                            <div className="animated-tab-div">
                                <div><i className="icon-redeem" /></div>
                                <div className="tab-label">{AL.REDEEM}</div>
                            </div>
                        </a>
                }
            </li>
        }
        else if (tabItem.tab_key === 'my-contests') {
            return <li>
                <a href className="disabled">
                    <div className="animated-tab-div">
                        <div><i className="icon-my-contests" /></div>
                        <div className="tab-label"> {AL.MY_CONTEST}</div>
                    </div>
                </a>
            </li>
        }
        else if (tabItem.tab_key === 'my-profile') {
            return <li>
                <a href onClick={() => this.goTo('/my-profile')}>
                    <div className="animated-tab-div">
                        <div><i className="icon-profile" /></div>
                        <div className="tab-label">{AL.PROFILE}</div>
                    </div>
                </a>
            </li>
        }
        else if (tabItem.tab_key === 'leaderboard') {
            if ((IsGameTypeEnabled(GameType.DFS) && Utilities.getMasterData().a_dfst == 1) || Utilities.getMasterData().a_pickem_tournament == 1) {
                return <li>
                    <a href onClick={() => WSManager.loggedIn() ? this.goTo('/tour-leaderboard') : this.props.history.push("/signup")} className={`${!WSManager.loggedIn() && 'disabled'}`}>
                        <div className="animated-tab-div">
                            <div><i className="icon-leaderboard" /></div>
                            <div className="tab-label">{AL.LEADERBOARD}</div>
                        </div>
                    </a>
                </li>
            }
            else {
                return <li>
                    <a href onClick={() => this.goTo('/leaderboard')}>
                        <div className="animated-tab-div">
                            <div><i className="icon-leaderboard" /></div>
                            <div className="tab-label">{AL.LEADERBOARD}</div>
                        </div>
                    </a>
                </li>
            }
        }
        else if (tabItem.tab_key === 'more') {
            return <li>
                <a href onClick={() => this.goTo('/more')}>
                    <div className="animated-tab-div">
                        <div><i className="icon-more-large" /></div>
                        <div className="tab-label">{AL.MORE}</div>
                    </div>
                </a>
            </li>
        }
        else if ((tabItem.tab_key === 'earn-coins' || tabItem.tab_key === 'sports-hub') && (Utilities.getMasterData().a_coin == "1")) {
            return <li>
                <a href onClick={() => WSManager.loggedIn() ? this.props.history.push('/earn-coins') : this.props.history.push("/signup")}>
                    <div className="isCoin coin-shine">
                        <div className="shadow-v" />
                        <span className="coins-tab-label">{AL.EARN_COINS}</span>
                        <span className='fcoin'>
                            <LazyImage src={Images.EARN_COINS} alt="" />
                            <React.Fragment>
                                <div className="spark1">✦</div>
                                <div className="spark2">✦</div>
                                <div className="spark3">✦</div>
                            </React.Fragment>
                        </span>
                    </div>
                </a>
            </li>
        }
    }
    infoSportsDetailShow = (e, item, name) => {
        e.stopPropagation();
        this.setState({
            infoSportsDetail: true,
            nameConfirmation: name,
            dataForInfoDetail: item
        })
    }
    infoSportsDetailsHide = () => {
        this.setState({ infoSportsDetail: false })
    }
    calcPer = (point, total) => {
        point = parseInt(point);
        total = parseInt(total);
        let per = ((point / total) * 100).toFixed(2) + '%';
        return per;
    }
    goToPage = (pathname) => {
        this.props.history.push({ pathname: pathname, state: { goBackProfile: true, userXPDetail: this.state.userXPDetail } });
    }
    goToLeague = (item) => {
        if (WSManager.loggedIn()) {
            this.props.history.push({
                pathname: '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/featured-tournament/' + item.dfs_id + '/' + item.pickem_id, state: {
                    data: item,
                }
            })
        } else {
            setTimeout(() => {
                this.props.history.push({ pathname: '/signup' })
                Utilities.showToast(AL.Please_Login_Signup_First, 3000);
            }, 10);
        }
    }
    render() {
        const { userXPDetail, dataForInfoDetail, nameConfirmation, infoSportsDetail, SLIST, HOS, showHubFitlers, filterArray, SelectedSport, FSPBanner, AdvSPBanner, footerTabs, featuredLeague } = this.state;
        let isMaxPt = userXPDetail.max_level == userXPDetail.level_number;
        let total = isMaxPt ? parseInt(userXPDetail.max_end_point) - parseInt(userXPDetail.start_point) : parseInt(userXPDetail.next_level_start_point) - parseInt(userXPDetail.start_point);
        let point = parseInt(userXPDetail.point) - parseInt(userXPDetail.start_point);
        let maxExc = (userXPDetail.max_end_point && parseInt(userXPDetail.point) > parseInt(userXPDetail.max_end_point)) ? true : false;
        var settingsBnr = {
            touchThreshold: 10,
            variableWidth: false,
            initialSlide: 0,
            dots: false,
            autoplay: true,
            autoplaySpeed: 4500,
            ...(isResponsiveModule() ? {
                slidesToShow: 3,
                slidesToScroll: 1,
                infinite: FSPBanner.length > 2 ? true : false,
                responsive: [
                    {
                        breakpoint: 1024, 
                        settings: {
                            slidesToShow: 2,
                            slidesToScroll: 1,
                        },
                    },
                    {
                        breakpoint: 768, 
                        settings: {
                            slidesToShow: FSPBanner.length == "1" ? 1 : 1.8,
                            slidesToScroll: 1,
                            infinite: true,
                        },
                    },
                ]
            } : {
                slidesToShow: FSPBanner.length == "1" ? 1 : 1.8,
                slidesToScroll: 1
            }),
            responsive: [
                {
                    breakpoint: 767,
                    settings: {
                        slidesToShow: FSPBanner.length == "1" ? 1 : 1.2,
                    }
                },
            ]
        };
        let FitlerOptions = {
            showHubFitlers: showHubFitlers,
            filtered_league_id: SelectedSport
        }
        var settingsLeague = {
            touchThreshold: 10,
            infinite: false,
            initialSlide: 0,
            dots: false,
            autoplay: false,
            autoplaySpeed: 4500,
            beforeChange: this.BeforeChange,
            slidesToShow: 1,
            centerMode: false,
            variableWidth: true,
            responsive: [
                {
                    breakpoint: 767,
                    settings: {
                        prevArrow: false,
                        nextArrow: false
                    }
                },
            ]
        };
        return (
                <div className={"web-container sports-hub-c new-sport-hub " + (Utilities.getMasterData().spotlight && Utilities.getMasterData().spotlight.length > 0 ? " new-sport-hub-spotlight " : "" ) + (Utilities.getMasterData().a_coin == 1 ? ' sports-hub-coins ' : '') + (SLIST.length > 1 ? 'web-container-fixed' : 'web-container-no-fixed') + ' sport-hub-scroll'}>
                    <Helmet titleTemplate={`${MetaData.template} | %s`}>
                        <title>{MetaData.SHS.title}</title>
                        <meta name="description" content={MetaData.SHS.description} />
                        <meta name="keywords" content={MetaData.SHS.keywords}></meta>
                    </Helmet>
                    <CustomHeader {...this.props} HeaderOption={HOS} showLobbyFitlers={this.showFilter} />
                    {showHubFitlers && <Suspense fallback={<div />} ><Filter
                        {...this.props}
                        selectedFSport={SelectedSport}
                        sportsList={filterArray}
                        FitlerOptions={FitlerOptions}
                        hideFilter={this.hideFilter}
                        filterBySport={this.filterBySport}
                    /></Suspense>}
                    <div className='hub-ad-left'>
                        <LazyImage src={Images.AD_BANNER} alt='' className='img-fluid' />
                    </div>
                    <div className="dashboard-container">
                        <ul className="card-container">
                            <div className={`new-game-wrap ${FSPBanner && FSPBanner.length == "1" ? " new-game-wrap-one" : ""}`}> 
                                {
                                    FSPBanner && FSPBanner.length > 0 &&
                                    <div className="gametp-banr-slider gametp-banr-slider-sports">
                                        <Suspense fallback={<div />} ><ReactSlickSlider settings={settingsBnr}>
                                            {
                                                _Map(FSPBanner, (item, idx) => {
                                                    return this.renderFeaturedBanner(item)
                                                })
                                            }
                                        </ReactSlickSlider></Suspense>
                                    </div>
                                }
                                {featuredLeague.length > 0 &&
                                    <div className='spotlight-section'>
                                        <div className='spotlight-heading'><span><Trans>Spotlight Leagues</Trans> </span></div>
                                        <div className={`gametp-banr-slider gametp-banr-slider-league ${featuredLeague.length == 1 ? "gametp-banr-slider-new" : ''}`}>
                                            <Suspense fallback={<div />} ><ReactSlickSlider settings={settingsLeague}>
                                                {
                                                    _Map(featuredLeague, (item, idx) => {
                                                        return (
                                                            <div className='featured-new-league' onClick={() => this.goToLeague(item)}>
                                                                <div className='f-league'>
                                                                    <div className='league'>{item.name}</div>
                                                                </div>
                                                                <LazyImage src={item.sports_id == "1" ? Images.BASEBALL_1 : item.sports_id == "2" ? Images.NFL_1 : item.sports_id == "3" ? Images.RUGBY_1 : item.sports_id == "4" ? Images.BASKETBALL_1 : item.sports_id == "5" ? Images.SOCCER_1 : item.sports_id == "6" ? Images.HOCKEY_1 : item.sports_id == "7" ? Images.CRICKET_1 : item.sports_id == "8" ? Images.KABADDI_1 : item.sports_id == "9" ? Images.GOLF_1 : item.sports_id == "10" ? Images.BADMINTON_1 : item.sports_id == "11" ? Images.TENNIS_1 : item.sports_id == "13" ? Images.NCAA_1 : item.sports_id == "15" ? Images.FL1 : ''} />
                                                            </div>
                                                        )
                                                    })
                                                }
                                            </ReactSlickSlider></Suspense>
                                        </div>
                                    </div>
                                }
                                <div className="new-sports-hub-changes">
                                    {
                                        this.state.sh_list.sort((a, b) => a.display_order - b.display_order).map((item, idx) => {
                                            return (
                                                <>
                                                    {(idx == 2 || (ls.get("selectedSpotlight") && ((this.state.sh_list.length == 1 && idx == 0) || (this.state.sh_list.length == 2 && idx == 1)))) &&
                                                        <>
                                                            <div className="second-ing-quiz-refer-container">
                                                                {Utilities.getMasterData().a_quiz == 1 && <div className="quiz-view sports-quiz-view" onClick={() => this.props.history.push("/earn-coins")} >
                                                                    <LazyImage src={Images.Sports_Hub_Quiz_Img} alt="" className='images-xp-quiz' />
                                                                    <div className="quix-text-view">
                                                                        {AL.PLAY_QUIZ_AND_WIN_TEXT}
                                                                    </div>
                                                                </div>
                                                                }
                                                                {Utilities.getMasterData().allow_tp == 0 && Utilities.getMasterData().a_xp_point == 1 &&
                                                                    <div className="xp-changes-view"
                                                                        onClick={() => this.goToPage('/experience-points')}
                                                                    >
                                                                        <div className="text-for-current-level">{AL.YOUR_CURRENT_XP_LEVEL_TEXT1}</div>
                                                                        <div className="sports-card-slider">
                                                                            <div className="progress-bar progress-bar-new" style={{ width: (maxExc ? '100%' : this.calcPer(point, total)) }}></div>
                                                                            {!maxExc && <span>{userXPDetail.level_number}</span>}
                                                                            {
                                                                                maxExc ?
                                                                                    <span className="next-lvl">{userXPDetail.level_number}{maxExc && <>+</>}</span>
                                                                                    :
                                                                                    <span className="next-lvl">{userXPDetail.next_level}</span>
                                                                            }
                                                                        </div>
                                                                        <div className='earn-button'>
                                                                            <div className="button-view" onClick={() => this.goToPage('/experience-points')}><LazyImage src={Images.EARN_XPPOINTS} alt="" /> {AL.EARN_XP}</div>
                                                                        </div>
                                                                    </div>}
                                                                {
                                                                    Utilities.getMasterData().allow_referral == 1 && ((Utilities.getMasterData().allow_tp == 0 && Utilities.getMasterData().a_xp_point == 0) || (Utilities.getMasterData().a_quiz == 0)) &&
                                                                    <div className="quiz-view referal-view" onClick={() => this.props.history.push("/refer-friend")}
                                                                    >
                                                                        <div className="quix-text-view">
                                                                            <Trans>REFER A FRIEND</Trans>
                                                                        </div>
                                                                        <p><Trans>And get cash referrals</Trans></p>
                                                                        <LazyImage src={Images.Sport_Redeem_Img} alt="" className='images-xp-quiz' />
                                                                    </div>
                                                                }
                                                                {
                                                                    Utilities.getMasterData().allow_tp == 0 && Utilities.getMasterData().a_coin == "1" &&
                                                                    <div className="Redeem-view"
                                                                    onClick={() => this.props.history.push("/rewards")}
                                                                    >
                                                                        <LazyImage alt="" src={Images.REDEEM_IMG_HUB} />
                                                                    </div>
                                                                }
                                                            </div>
                                                        </>
                                                    }
                                                    <div className="sports-hub-img-view" key={idx}
                                                        onClick={() => this.selectGameType(item)}
                                                        style={{ backgroundImage: `url(${Utilities.getSettingURL(item.image)})` }}
                                                    >
                                                        <i className='icon-info' onClick={(e) => this.infoSportsDetailShow(e, item, item.game_key)} />
                                                    </div>
                                                </>
                                            )
                                        })
                                    }
                                </div>
                            </div>
                        </ul>
                    </div>
                    {false && <div className="sports-hub-footer-tab">
                        <ul>
                            {footerTabs !== undefined &&
                                _Map(footerTabs, (item, idx) => {
                                    return this.renderTabById(item)
                                })
                            }
                        </ul>
                    </div>}
                    {false &&
                        Utilities.getMasterData().a_coin == "1" && WSManager.loggedIn() && <div className="sports-hub-footer-tabs">
                            <div className="dot-list left">{
                                _times(6, (itm) => {
                                    return (
                                        <span key={itm} />
                                    )
                                })
                            }
                            </div>
                            <div onClick={() => this.props.history.push('/earn-coins')} className="isCoin coin-shine cursor-pointer">
                                <div className="shadow-v" />
                                <span className={"coins-tab-label" + (AL.EARN_COINS.length > 12 ? ' marque' : '')}>{AL.EARN_COINS}</span>
                                <span className="fcoin">
                                    <LazyImage src={Images.DT_EARN_COINS} alt="" />
                                    <>
                                        <div className="spark1">✦</div>
                                        <div className="spark2">✦</div>
                                        <div className="spark3">✦</div>
                                    </>
                                </span>
                            </div>
                            <div className="dot-list right">{
                                _times(6, (itm) => {
                                    return (
                                        <span key={itm} />
                                    )
                                })
                            }
                            </div>
                        </div>
                    }
                    {
                        infoSportsDetail &&
                        <Modal
                            show={infoSportsDetail}
                            onHide={() => this.infoSportsDetailsHide()}
                            dialogClassName="custom-bg-modal custom-modal header-circular-modal info-details-modal-view"
                            className="center-modal custom-bg-modal-dialog"
                            bsClass={`${true ? 'responsive-modal' : ''} modal`}
                        >
                            <a href className="close-header"
                                onClick={() => this.infoSportsDetailsHide()}
                            ><i className="icon-close"></i></a>
                            <Modal.Header className="">
                                <div className="modal-img-wrap">
                                    <div className="wrap ">
                                        <i className='icon-sports-info' />
                                    </div>
                                </div>
                                {/* {nameConfirmation == 'allow_dfs' ? AL.DAILY_FANTASY : nameConfirmation == 'allow_stock_fantasy' ? AL.STOCK_FANTASY : nameConfirmation == 'allow_equity' ? AL.STOCK_EQUITY : nameConfirmation == 'allow_prediction' ?
                                    AL.SPORTS_PREDICTOR : nameConfirmation == 'allow_live_stock_fantasy' ? AL.LIVE_STOCK_FANTASY : nameConfirmation == "pickem_tournament" ? AL.PICKEM + ' ' + AL.TOURNAMENT : nameConfirmation == 'picks_fantasy' 
                                    ? AL.PICKS_FANTASY : nameConfirmation == 'allow_stock_predict' ? AL.STOCK_PREDICT : nameConfirmation == 'live_fantasy' ? AL.LIVE_FANTASY : nameConfirmation == 'allow_fixed_open_predictor' 
                                    ? AL.PREDICTOR_LEADERBOARD : nameConfirmation == 'allow_open_predictor' ? AL.OPEN_PREDICTOR : nameConfirmation == 'props_fantasy' ? AL.OPEN_PROPS : nameConfirmation == 'opinion_trade_fantasy' 
                                    ? CommonLabels.OPINION_TRADING : nameConfirmation == "cs_games" ? CommonLabels.CASUAL_GAMES_TEXT : nameConfirmation == 'live_quiz' ? CommonLabels.LIVE_QUIZ_TEXT :
                                        nameConfirmation == 'allow_sl' ? <Trans>SeasonLong Fantasy</Trans> : ""
                                } */}
                                  {nameConfirmation == 'allow_dfs' ? <Trans>Daily Fantasy</Trans> : nameConfirmation == 'allow_stock_fantasy' ? <Trans>STOCK FANTASY</Trans> : nameConfirmation == 'allow_equity' ?  <Trans>STOCK FANTASY</Trans>  : nameConfirmation == 'allow_prediction' ?
                                    AL.SPORTS_PREDICTOR : nameConfirmation == 'allow_live_stock_fantasy' ? "Live Stock" : nameConfirmation == "pickem_tournament" ? <Trans>Pickem Tournaments</Trans> : nameConfirmation == 'picks_fantasy' ? <Trans>Picks Fantasy</Trans>
                                     : nameConfirmation == 'allow_stock_predict' ? AL.STOCK_PREDICT : nameConfirmation == 'live_fantasy' ? <Trans>Live Fantasy</Trans> : nameConfirmation == 'allow_fixed_open_predictor' ? AL.PREDICTOR_LEADERBOARD : nameConfirmation == 'allow_open_predictor' 
                                     ? AL.OPEN_PREDICTOR : nameConfirmation == 'props_fantasy' ? <Trans>Props</Trans> : nameConfirmation == 'opinion_trade_fantasy' ? CommonLabels.OPINION_TRADING : nameConfirmation == "cs_games" ? CommonLabels.CASUAL_GAMES_TEXT : nameConfirmation == 'live_quiz' ? <Trans>Live Quiz</Trans> :
                                        nameConfirmation == 'allow_sl' ? <Trans>SeasonLong Fantasy</Trans> : ""
                                }
                            </Modal.Header>
                            <Modal.Body className='innner-text-info'>
                                <div className="inner-text-info-one">
                                    {nameConfirmation == 'allow_dfs' ? AL.DFS_TEXT_1 : nameConfirmation == 'allow_stock_fantasy' ? AL.STOCK_FANTASY_TEXT_1 : nameConfirmation == 'allow_equity' ? AL.STOCK_EQUITY_TEXT_1 : nameConfirmation == 'allow_prediction' ?
                                        AL.SPORTS_PREDICTOR_TEXT_1 : nameConfirmation == 'allow_live_stock_fantasy' ? AL.LIVE_STOCK_FANTASY_TEXT_1 : nameConfirmation == "pickem_tournament" ? AL.PICKEM_TEXT_1 : nameConfirmation == 'picks_fantasy' ? AL.PICKS_FANTASY_TEXT_1 : nameConfirmation == 'allow_stock_predict' ? AL.STOCK_PREDICT_TEXT_1 : nameConfirmation == 'live_fantasy' ? AL.LIVE_FANTASY_TEXT_1 : nameConfirmation == 'allow_fixed_open_predictor' ? AL.PREDICTOR_LEADERBOARD_TEXT_1 : nameConfirmation == 'allow_open_predictor' ? AL.OPEN_PREDICTOR_TEXT_1 : nameConfirmation == 'props_fantasy' ? CommonLabels.WELCOME_TEXT_PROPS : nameConfirmation == 'opinion_trade_fantasy' ? CommonLabels.OPINION_TRADING_DETAILS : nameConfirmation == "cs_games" ? CommonLabels.CASUAL_GAMES_INFORMATION : nameConfirmation == 'live_quiz' ? CommonLabels.INFO_QUIZ_TEXT1 :
                                            nameConfirmation == 'allow_sl' ? <Trans>SEASONLONG_FANTASY_INFO</Trans> : ""
                                    }
                                </div>
                                <div className="inner-text-info-two">
                                    {nameConfirmation == 'allow_dfs' ? AL.DFS_TEXT_2 : nameConfirmation == 'allow_stock_fantasy' ? AL.STOCK_FANTASY_TEXT_2 : nameConfirmation == 'allow_equity' ? AL.STOCK_EQUITY_TEXT_2 : nameConfirmation == 'allow_prediction' ?
                                        AL.SPORTS_PREDICTOR_TEXT_2 : nameConfirmation == 'allow_live_stock_fantasy' ? AL.LIVE_STOCK_FANTASY_TEXT_2 : nameConfirmation == "pickem_tournament" ? AL.PICKEM_TEXT_2 : nameConfirmation == 'picks_fantasy' ? AL.PICKS_FANTASY_TEXT_2 : nameConfirmation == 'allow_stock_predict' ? AL.STOCK_PREDICT_TEXT_2 : nameConfirmation == 'live_fantasy' ? AL.LIVE_FANTASY_TEXT_2 : nameConfirmation == 'allow_fixed_open_predictor' ? AL.PREDICTOR_LEADERBOARD_TEXT_2 : nameConfirmation == 'allow_open_predictor' ? AL.OPEN_PREDICTOR_TEXT_2 : nameConfirmation == 'live_quiz' ? CommonLabels.INFO_QUIZ_TEXT2 :
                                            ""
                                    }
                                </div>
                                <div className='start-playing-button-view'>
                                    <div className='start-playing-button' onClick={() => this.selectGameType(dataForInfoDetail)}> {AL.START_PLAYING}! </div></div>
                            </Modal.Body>
                        </Modal>
                    }
                </div>
        )
    }
}
export default SportsHub;