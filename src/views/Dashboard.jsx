import React, {lazy, Suspense} from 'react';
import { NewPickemLobby, NewPickemMyContest} from '../Component/Pickem';
import { Tabs, Tab, Nav, NavItem, Row, Col } from 'react-bootstrap';
import { MyContest } from '../Component/MyContest';
import { Utilities, _Map, _filter, _debounce } from '../Utilities/Utilities';
import { Helmet } from "react-helmet";
import queryString from 'query-string';
import ls from 'local-storage';
import Loadable from 'react-loadable';
import MetaData from "../helper/MetaData";
import WSManager from '../WSHelper/WSManager';
import Profile from '../Component/Profile/MyProfile';
import Lobby from './Lobby';
import CustomHeader from '../components/CustomHeader';
import More from './More';
import Notification from '../views/Notification';
import Wallet from '../Component/Finance/MyWallet';
import ReferFriend from './ReferFriend';
import ReferFriendStandard from '../views/ReferFriendStandard';
import Images from '../components/images';
import * as AppLabels from "../helper/AppLabels";
import * as Constants from "../helper/Constants";
import { Sports } from "../JsonFiles";
import { StockLobby, StockMyContest } from '../Component/StockFantasy';
import { StockLobbyEquity } from '../Component/StockFantasyEquity';
import {SPLobby,SPMyContest} from "../Component/StockPrediction";
import Feed from '../Component/Feed/Feed';
import { LiveFantasyLobby } from '../Component/LiveFantasy/LiveFantasyLobby';
import { LFMycontest } from '../Component/LiveFantasy';

const ReactSlickSlider = lazy(()=>import('../Component/CustomComponent/ReactSlickSlider'));


export const MyContext = React.createContext()
var mContext = null;
function LoadingComponent() {
    return <div className="web-container" />;
}
const PredictionLobby = Loadable({
    loader: () => {
        return import('../Component/PredictionModule/PredictionLobby')
    },
    delay: 0,
    loading: LoadingComponent
});
const MyPrediction = Loadable({
    loader: () => {
        return import('../Component/PredictionModule/MyPredictions')
    },
    delay: 0,
    loading: LoadingComponent
});
const OpenPredictorLobby = Loadable({
    loader: () => {
        return import('../Component/OpenPredictorModule/OpenPredictorLobby')
    },
    delay: 0,
    loading: LoadingComponent
});
const MyOpenPredictors = Loadable({
    loader: () => {
        return import('../Component/OpenPredictorModule/MyOpenPredictors')
    },
    delay: 0,
    loading: LoadingComponent
});
const LeagueLeaderBoard = Loadable({
    loader: () => {
        return import('../Component/FreeToPlayModule/LeaguaNavLeaderBoard')
    },
    delay: 0,
    loading: LoadingComponent
});
const OpenPredictorFPPLobby = Loadable({
    loader: () => {
        return import('../Component/OpenPredictorFPPModule/OpenPredictorFPPLobby')
    },
    delay: 0,
    loading: LoadingComponent
});
const MyFPPOpenPredictors = Loadable({
    loader: () => {
        return import('../Component/OpenPredictorFPPModule/MyFPPOpenPredictors')
    },
    delay: 0,
    loading: LoadingComponent
});
const FPPOpenPredictionLeaderboard = Loadable({
    loader: () => {
        return import('../Component/OpenPredictorFPPModule/OpenPredictionFPPLeaderboard')
    },
    delay: 0,
    loading: LoadingComponent
});
const PickemLeaderboard = Loadable({
    loader: () => {
        return import('../Component/Pickem/NewPickemLeaderboard')
    },
    delay: 0,
    loading: LoadingComponent
});
const FantasyRefLeaderboard = Loadable({
    loader: () => {
        return import('../Component/FantasyRefLeaderboard/FantasyRefLeaderboard')
    },
    delay: 0,
    loading: LoadingComponent
});
export default class Dashboard extends React.Component {

    constructor(props) {
        super(props);
        this.state = {
            activeSportsTab: 0,
            ShimmerList: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
            activeTab: 'lobby',
            urlParams: '',
            sportsList: [],
            showLobbyFitlers: false,
            EarnCoins: LoadingComponent,
            PredictionLobby: LoadingComponent,
            MyPrediction: LoadingComponent,
            selectedGameType: WSManager.getPickedGameType(),
            getGameTypeSport: Utilities.getGameTypeSports(),
            MultiGame: LoadingComponent,
            FreeToPlay: LoadingComponent,
            LiveFantasy:LoadingComponent,
            CurrentGameType: Constants.SELECTED_GAMET,
            headerReload: true,
            AvaSports: [],
            windowWidth: window.innerWidth,
            HeaderOption: {
                menu: true,
                title: "",
                notification: true,
                filter: true,
                edit: false,
                hideShadow: true,
                hideHeader: false,
                close: false
            },
            footerTabs: Constants.DASHBOARD_FOOTER.tabs,
            showNaviStrip: false,
            showNaviBtnSec: false
        }
        this.MenuRef = React.createRef();
    }
    componentDidMount() {
        window.addEventListener('resize', (event) => {
            this.setState({
                windowWidth: window.innerWidth
            })
        });
        document.addEventListener("mousedown", this.handleClickOutside);
    }

    handleClickOutside = e => {
        if (this.state.showNaviBtnSec && this.state.showNaviStrip && Utilities.getMasterData().a_coin == "1" && Constants.IS_SPORTS_HUB && WSManager.loggedIn() && !this.MenuRef.current.contains(e.target)) {
          this.setState({ showNaviStrip: false });
        }
    };
    

    componentWillUnmount() {
        window.removeEventListener('resize', () => { });
        document.removeEventListener("mousedown", this.handleClickOutside);
    }


    UNSAFE_componentWillMount() {
        console.log('first',Constants.SELECTED_GAMET)
        if (!this.checkPickedGame()) {
            let sports_id = Utilities.getUrlSports();
            this.setState({ sportsList: Utilities.getMasterData().fantasy_list ? Utilities.getMasterData().fantasy_list : []}, () => {
                Constants.setValue.setAppSelectedSport(sports_id);

                let url = this.props.location.search;
                let urlParams = queryString.parse(url);

                let pathData = Constants.DASHBOARD_FOOTER.config.tab_path;
                let event = pathData[window.location.pathname];

                this.onSelect(event, true);
                this.setState({ activeTab: event, urlParams, activeSportsTab: sports_id })
                if (Constants.AppSelectedSport == null) {
                    this.checkSportId();
                }
            })

            if (Utilities.getMasterData().a_coin == 0 || !WSManager.loggedIn()) {
                var filterArray = _filter(Constants.DASHBOARD_FOOTER.tabs, (item) => {
                    return item.tab_key !== 'earn-coins'
                })
                this.setState({ footerTabs: filterArray })
            }
            if (Utilities.getMasterData().a_coin == '1') {
                import('../Component/CoinsModule').then(CM => {
                    if (CM.EarnCoins) {
                        this.setState({
                            EarnCoins: CM.EarnCoins
                        });
                    }
                });
            }
            if (Constants.SELECTED_GAMET == Constants.GameType.MultiGame) {
                import('../Component/MultiGameModule').then(MM => {
                    if (MM.MultiGameLobby) {
                        this.setState({
                            MultiGame: MM.MultiGameLobby,
                        });
                    }
                });
            }
            if (Constants.SELECTED_GAMET == Constants.GameType.Free2Play) {
                import('../Component/FreeToPlayModule').then(FF => {
                    if (FF.LandingFreeToPlay) {
                        this.setState({
                            FreeToPlay: FF.LandingFreeToPlay,
                        });
                    }
                });
            }
            if (Constants.SELECTED_GAMET == Constants.GameType.LiveFantasy) {
                import('../Component/LiveFantasy').then(LF => {
                    if (LF.LiveFantasyLobby) {
                        this.setState({
                            LiveFantasy: LF.LiveFantasyLobby,
                        });
                    }
                });
            }
            WSManager.setShareContestJoin(false);
        }

        if (this.state.getGameTypeSport) {
            var gametypeArray = this.state.getGameTypeSport;
            let tempArray = [];
            let option = [];
            for (var item of gametypeArray) {
                if (item.game_key == this.state.selectedGameType) {
                    tempArray = item.allowed_sports || ''
                }
            }
            if (tempArray != '') {
                for (var obj of tempArray) {
                    var sportsId = '';
                    if (obj in Sports.url) {
                        sportsId = Sports.url[obj] + "";
                    }
                    option.push({
                        'label': sportsId,
                        'value': obj
                    })
                }
            }
            this.setState({
                AvaSports: option
            })
        }
    }

    checkSportId = () => {
        let interval = setInterval(() => {
            if (Constants.AppSelectedSport != null) {
                clearInterval(interval)
                this.setState({ activeSportsTab: Constants.AppSelectedSport })
            }
        }, 100)
    }

    /**
     * @description will be called when user tap on filter icon on header
     * @return UI components
    */
    showFilterData = () => {
        this.setState({ showLobbyFitlers: true });
    }
    /**
     * @description will be called when user tap on filter  done icon 
     * @return UI components
    */
    hideFilterData = () => {
        this.setState({
            showLobbyFitlers: false
        });
    }

    onSelect = (tab, fromMount) => {
        ls.set("isULF", false)
        if (!fromMount) {
            this.setState({ urlParams: ''})
            if (tab === "lobby"){
                let url = ls.get('SHActive')  ? this.props.history.push('/sports-hub') : (Constants.SELECTED_GAMET == Constants.GameType.StockFantasy || Constants.SELECTED_GAMET == Constants.GameType.StockFantasyEquity) ? ('/' + tab + Utilities.getGameTypeHash()) : ('/' + tab + "#" + Utilities.getSelectedSportsForUrl() + Utilities.getGameTypeHash())
                this.props.history.push(url)
            }
            else if (tab === "my-contests"){
                ls.remove('SHActive')
                this.props.history.push('/' + tab + "?contest=upcoming")
            }
            // else if (tab === "home")
            //     this.props.history.push('/sports-hub')
            else
                this.props.history.push('/' + tab)
        }

        this.setHeaderOptions(tab);
    }

    setHeaderOptions(tab) {

        let { HeaderOption, sportsList, selectedGameType } = mContext.state;
        HeaderOption.title = '';
        HeaderOption.edit = false;
        HeaderOption.filter = false;
        HeaderOption.notification = false;
        HeaderOption.hideHeader = false;
        HeaderOption.close = false;
        HeaderOption.showGTTitle = '';
        HeaderOption.loginOpt = '';
        if (tab === 'my-contests') {
            HeaderOption.title = Constants.SELECTED_GAMET == Constants.GameType.DFS || Constants.SELECTED_GAMET == Constants.GameType.OpenPred || Constants.SELECTED_GAMET == Constants.GameType.OpenPredLead || Constants.SELECTED_GAMET == Constants.GameType.Pickem || Constants.SELECTED_GAMET == Constants.GameType.MultiGame || Constants.SELECTED_GAMET == Constants.GameType.StockFantasy ? AppLabels.MY_CONTEST : '';
            HeaderOption.showGTTitle = Constants.SELECTED_GAMET == Constants.GameType.MultiGame ? AppLabels.MULTIGAME : Constants.SELECTED_GAMET == Constants.GameType.Pickem ? AppLabels.SPORTS_PICKEM : '';
            HeaderOption.notification = true;
            HeaderOption.hideShadow = true;
            HeaderOption.DFSPrimary = true;
            HeaderOption.filter = Constants.SELECTED_GAMET == Constants.GameType.OpenPred || Constants.SELECTED_GAMET == Constants.GameType.OpenPredLead ? true : false;
            HeaderOption.isPrimary = Constants.DARK_THEME_ENABLE ? false : true;
        }
        else if (tab === 'my-profile') {
            HeaderOption.edit = true;
            HeaderOption.hideShadow = true;
            HeaderOption.isPrimary = Constants.DARK_THEME_ENABLE ? false : true;
        }
        else if (tab === 'more') {
            HeaderOption.title = AppLabels.MORE;
            HeaderOption.hideShadow = true;
            HeaderOption.close = false;
            HeaderOption.isPrimary = Constants.DARK_THEME_ENABLE ? false : true;
        }
        else if (tab === 'lobby') {
            HeaderOption.filter = (Constants.SELECTED_GAMET == Constants.GameType.Pred || Constants.SELECTED_GAMET == Constants.GameType.OpenPred || Constants.SELECTED_GAMET == Constants.GameType.OpenPredLead || Constants.SELECTED_GAMET == Constants.GameType.StockFantasy || Constants.SELECTED_GAMET == Constants.GameType.StockFantasyEquity || Constants.SELECTED_GAMET == Constants.GameType.LiveFantasy) ? false : true;
            HeaderOption.isPrimary = Constants.DARK_THEME_ENABLE ? false : true;
            // HeaderOption.isPrimary = (Constants.SELECTED_GAMET == Constants.GameType.Pred || Constants.SELECTED_GAMET == '1' || Constants.SELECTED_GAMET == Constants.GameType.OpenPred || Constants.SELECTED_GAMET == Constants.GameType.OpenPredLead || selectedGameType == Constants.GameType.Pickem || Constants.SELECTED_GAMET == Constants.GameType.Free2Play) ? true : false;
            HeaderOption.notification = true;
            HeaderOption.DFSPrimary = true;
            HeaderOption.hideShadow = sportsList.length > 1 ? true : false;
            HeaderOption.loginOpt = WSManager.loggedIn() ? false : true;
            if(Constants.SELECTED_GAMET == Constants.GameType.Pred){
                HeaderOption.title = AppLabels.PREDICT_WIN_ONLY;
                HeaderOption.infoPredL = true;
            }
        }
        else if (tab === 'notification') {
            HeaderOption.title = AppLabels.NOTIFICATIONS;
            HeaderOption.filter = false;
            HeaderOption.notification = false;
            HeaderOption.hideShadow = false;
            HeaderOption.isPrimary = Constants.DARK_THEME_ENABLE ? false : true;
        }
        else if (tab === 'my-wallet') {
            HeaderOption.title = AppLabels.MY_WALLET;
            HeaderOption.filter = false;
            HeaderOption.notification = false;
            HeaderOption.hideShadow = false;
            HeaderOption.isPrimary = Constants.DARK_THEME_ENABLE ? false : true;
        }
        else if (tab === 'refer-friend') {
            HeaderOption.title = AppLabels.REFER_A_FRIEND;
            HeaderOption.filter = false;
            HeaderOption.notification = false;
            HeaderOption.hideShadow = false;
            HeaderOption.isPrimary = Constants.DARK_THEME_ENABLE ? false : true;
        }
        else if (tab === 'earn-coins') {
            HeaderOption.title = AppLabels.HOW_TO_EARN;
            HeaderOption.filter = false;
            HeaderOption.notification = true;
            HeaderOption.hideShadow = true;
            HeaderOption.isPrimary = Constants.DARK_THEME_ENABLE ? false : true;
        }
        else if (tab === 'leaderboard') {
            HeaderOption.title = Constants.SELECTED_GAMET == Constants.GameType.Free2Play ? AppLabels.F2P_LEAGUES : Constants.SELECTED_GAMET == Constants.GameType.Pickem ? AppLabels.PICKEM + ' ' + AppLabels.LEADERBOARD : AppLabels.LEADERBOARD;
            HeaderOption.filter = Constants.SELECTED_GAMET == Constants.GameType.Free2Play || Constants.SELECTED_GAMET == Constants.GameType.Pickem || Constants.SELECTED_GAMET == Constants.GameType.DFS ? false : true;
            HeaderOption.notification = false;
            HeaderOption.hideShadow = true;
            HeaderOption.isPrimary = Constants.DARK_THEME_ENABLE ? false : true;
            HeaderOption.FPPLeaderboard = Constants.SELECTED_GAMET == Constants.GameType.OpenPredLead || Constants.SELECTED_GAMET == Constants.GameType.Pickem ? true : false;
            HeaderOption.showLBal = Constants.SELECTED_GAMET == Constants.GameType.OpenPredLead ? true : Constants.SELECTED_GAMET == Constants.GameType.Pickem ? true : false;

        }
        this.checkPickedGame();
        mContext.setState({ HeaderOption, activeTab: tab })
    }

    componentDidUpdate() {
        let tempTab = Constants.DASHBOARD_FOOTER.config.tab_path[window.location.pathname];
        if (this.state.activeTab !== tempTab || this.state.CurrentGameType != Constants.SELECTED_GAMET)
            this.setState({ activeTab: tempTab, CurrentGameType: Constants.SELECTED_GAMET }, () => {
                this.setHeaderOptions(tempTab)
            })
    }
    onTabClick = _debounce((item, index) => {
        ls.set('selectedSports', item.value);
                CustomHeader.changeFilter(false,'')
        Constants.setValue.setAppSelectedSport(item.value);
        this.setState({ activeSportsTab: item.value }, () => {
            if (window.location.pathname === "/lobby") {
                this.props.history.replace(window.location.pathname + "#" + Utilities.getSelectedSportsForUrl() + Utilities.getGameTypeHash())
            }
        });
    }, 200)

    returnLobbyType = () => {
        var LobbyType = Lobby;

        if (Constants.SELECTED_GAMET == Constants.GameType.DFS) {
            LobbyType = Lobby;
        }
        if (Constants.SELECTED_GAMET == Constants.GameType.Pred) {
            LobbyType = PredictionLobby;
        }
        if (Constants.SELECTED_GAMET == Constants.GameType.MultiGame) {
            LobbyType = this.state.MultiGame;
        }
        if (Constants.SELECTED_GAMET == Constants.GameType.OpenPred) {
            LobbyType = OpenPredictorLobby;
        }
        if (Constants.SELECTED_GAMET == Constants.GameType.Free2Play) {
            LobbyType = this.state.FreeToPlay;
        }
        if (Constants.SELECTED_GAMET == Constants.GameType.OpenPredLead) {
            LobbyType = OpenPredictorFPPLobby;
        }
        if (Constants.SELECTED_GAMET == Constants.GameType.Pickem) {
            LobbyType = NewPickemLobby;
        }
        if (Constants.SELECTED_GAMET == Constants.GameType.StockFantasy) {
            LobbyType = StockLobby;
        }
        if (Constants.SELECTED_GAMET == Constants.GameType.StockFantasyEquity) {
            LobbyType = StockLobbyEquity;
        }
        if (Constants.SELECTED_GAMET == Constants.GameType.StockPredict) {
            LobbyType = SPLobby;
        }
        if (Constants.SELECTED_GAMET == Constants.GameType.LiveFantasy) {
            LobbyType = LiveFantasyLobby;
        }
        
        return LobbyType;
    }
    returnMyContestType = () => {
        var MyContestType = MyContest;

        if (Constants.SELECTED_GAMET == Constants.GameType.Pred) {
            MyContestType = MyPrediction;
        }
        if (Constants.SELECTED_GAMET == Constants.GameType.OpenPred) {
            MyContestType = MyOpenPredictors;
        }
        if (Constants.SELECTED_GAMET == Constants.GameType.OpenPredLead) {
            MyContestType = MyFPPOpenPredictors;
        }
        if (Constants.SELECTED_GAMET == Constants.GameType.Pickem) {
            MyContestType = NewPickemMyContest;
        }
        if (Constants.SELECTED_GAMET == Constants.GameType.StockFantasy) {
            MyContestType = StockMyContest;
        }
        if (Constants.SELECTED_GAMET == Constants.GameType.StockFantasyEquity) {
            MyContestType = StockMyContest;
        }
        if (Constants.SELECTED_GAMET == Constants.GameType.StockPredict) {
            MyContestType = SPMyContest;
        }
        if (Constants.SELECTED_GAMET == Constants.GameType.LiveFantasy) {
            MyContestType = LFMycontest;
        }

        return MyContestType;
    }
    returnLeaderBoardType = () => {
        var LeaderBoardType = FantasyRefLeaderboard;
        // if (Constants.SELECTED_GAMET == Constants.GameType.DFS) {
        //     LeaderBoardType = FantasyRefLeaderboard;
        // }
        if (Constants.SELECTED_GAMET == Constants.GameType.Free2Play) {
            LeaderBoardType = LeagueLeaderBoard;
        }
        if (Constants.SELECTED_GAMET == Constants.GameType.Pickem) {
            LeaderBoardType = PickemLeaderboard;
        }
        if (Constants.SELECTED_GAMET == Constants.GameType.OpenPredLead) {
            LeaderBoardType = FPPOpenPredictionLeaderboard;
        }
        if (Constants.SELECTED_GAMET == Constants.GameType.StockFantasy || Constants.GameType.StockFantasyEquity) {
            LeaderBoardType = FantasyRefLeaderboard;
        }

        return LeaderBoardType;
    }

    renderTabById(tabItem, activeTab) {
        let LobbyType = this.returnLobbyType();
        let MyContestType = this.returnMyContestType();
        let LeaderBoardType = this.returnLeaderBoardType();
        if (tabItem.tab_key === 'lobby') {
            return <Tab key={tabItem.tab_key} eventKey={tabItem.tab_key} title={<div className="animated-tab-div"> <div><i className="icon-home" /></div>
                <div className="tab-label">{AppLabels.HOME}</div>
            </div>}>
                {activeTab === tabItem.tab_key && 
                    <LobbyType showLobbyFitlers={this.state.showLobbyFitlers} hideFilterData={this.hideFilterData} {...this.props} selectedSport={this.state.activeSportsTab} />
                }
            </Tab>
        }
        else if (tabItem.tab_key === 'feed') {
            return <Tab key={tabItem.tab_key} eventKey={tabItem.tab_key} title={<div className="animated-tab-div"><div><i className="icon-fs-social" /></div><div className="tab-label">{"Feeds"}</div> </div>}>
                {activeTab === tabItem.tab_key && <Feed {...this.props} showLobbyFitlers={this.state.showLobbyFitlers} hideFilter={this.hideFilterData} selectedSport={this.state.activeSportsTab} />}
            </Tab>
        }
        else if (tabItem.tab_key === 'my-contests') {
            return <Tab key={tabItem.tab_key} eventKey={tabItem.tab_key} disabled={ls.get('SHActive') ? true : false} title={<div className="animated-tab-div"><div><i className="icon-my-contests" /></div><div className="tab-label">{AppLabels.MY_CONTEST}</div> </div>}>
                {activeTab === tabItem.tab_key && <MyContestType {...this.props} hideHeader={true} urlParams={this.state.urlParams} selectedSport={this.state.activeSportsTab} showLobbyFitlers={this.state.showLobbyFitlers} hideFilter={this.hideFilterData} />}
            </Tab>
        }
        else if (tabItem.tab_key === 'my-profile') {
            return <Tab key={tabItem.tab_key} eventKey={tabItem.tab_key} title={<div className="animated-tab-div"><div><i className="icon-profile" /></div><div className="tab-label">{AppLabels.PROFILE}</div> </div>}>
                {activeTab === tabItem.tab_key && <Profile hideHeader={true} urlParams={this.state.urlParams} {...this.props} selectedSport={this.state.activeSportsTab} />}
            </Tab>
        }
        else if (tabItem.tab_key === 'leaderboard') {
            return <Tab key={tabItem.tab_key} eventKey={tabItem.tab_key} title={<div className="animated-tab-div"><div><i className="icon-leaderboard" /></div><div className="tab-label">{AppLabels.LEADERBOARD}</div> </div>}>
                {activeTab === tabItem.tab_key && <LeaderBoardType {...this.props} showLobbyFitlers={this.state.showLobbyFitlers} hideFilter={this.hideFilterData} selectedSport={this.state.activeSportsTab} />}
            </Tab>
        }
        else if (tabItem.tab_key === 'more') {
            return <Tab key={tabItem.tab_key} eventKey={tabItem.tab_key} title={<div className="animated-tab-div"><div><i className="icon-more-large" /></div><div className="tab-label">{AppLabels.MORE} </div></div>}>
                {activeTab === tabItem.tab_key && <More {...this.props} onLanguageChange={this.setHeaderOptions} />}
            </Tab>
        }
        else if (tabItem.tab_key === 'notification') {
            return <Tab key={tabItem.tab_key} eventKey={tabItem.tab_key} title={<div className="animated-tab-div"><div><i className="icon-alarm-new" /></div><div className="tab-label">{AppLabels.NOTIFICATIONS} </div></div>}>
                {activeTab === tabItem.tab_key && <Notification {...this.props} hideHeader={true} />}
            </Tab>
        }
        else if (tabItem.tab_key === 'my-wallet') {
            return <Tab key={tabItem.tab_key} eventKey={tabItem.tab_key} title={<div className="animated-tab-div"><div><i className="ic icon-wallet-ic" /></div><div className="tab-label">{AppLabels.MY_WALLET}</div> </div>}>
                {activeTab === tabItem.tab_key && <Wallet {...this.props} hideHeader={true} />}
            </Tab>
        }
        // else if (tabItem.tab_key === 'refer-friend') {
        //     return <Tab key={tabItem.tab_key} eventKey={tabItem.tab_key} title={<div className="animated-tab-div"><div><i className="ic icon-add-user" /></div><div className="tab-label">{AppLabels.REFER_A_FRIEND}</div> </div>}>
        //         {activeTab === tabItem.tab_key && <ReferFriend {...this.props} hideHeader={true} />}
        //     </Tab>
        // }
        else if (tabItem.tab_key === 'refer-friend') {
            return <Tab key={tabItem.tab_key} eventKey={tabItem.tab_key} title={<div className="animated-tab-div"><div><i className="ic icon-add-user" /></div><div className="tab-label">{AppLabels.REFER_A_FRIEND}</div> </div>}>
                {activeTab === tabItem.tab_key && <ReferFriendStandard {...this.props} hideHeader={true} />}
            </Tab>
        }
        else if (tabItem.tab_key === 'earn-coins') {
            return <Tab key={tabItem.tab_key} eventKey={tabItem.tab_key} title={
                <div className="isCoin coin-shine">
                    <div className="shadow-v" />
                    <span className="coins-tab-label">{AppLabels.EARN_COINS}</span>
                    <span className={activeTab === tabItem.tab_key ? "fcoin" : 'position-relative'}>
                        <img src={Images.EARN_COINS} alt="" />
                        {/* <img src={activeTab === tabItem.tab_key ? Images.EARN_COINS : Images.SILVR_EARN_COINS} alt="" /> */}
                        {
                            activeTab === tabItem.tab_key && <React.Fragment>
                                <div className="spark1">✦</div>
                                <div className="spark2">✦</div>
                                <div className="spark3">✦</div>
                            </React.Fragment>
                        }
                    </span>
                </div>
            } >
                {activeTab === tabItem.tab_key && <this.state.EarnCoins {...this.props} hideHeader={true} showDailyStreak={CustomHeader.showDailyStreak} />}
            </Tab>
        }
        else if (tabItem.tab_key === 'sports-hub') {
            if(!this.state.showNaviBtnSec){
                this.setState({
                    showNaviBtnSec:  true 
                })
            }
            let spImg = Utilities.getMasterData().hub_icon;
            return <Tab key={tabItem.tab_key} eventKey={tabItem.tab_key}  title={
                    <><div className="isCoin coin-shine">
                        <div className="shadow-v logo-hub" />
                        {/* {!spImg && <span className="coins-tab-label">{AppLabels.SPORTS_HUB}</span>} */}
                        {
                             (Utilities.getMasterData().a_coin != "1" || Constants.IS_SPORTS_HUB && !WSManager.loggedIn()) &&
                            <span className={"position-relative" + (spImg ? " upload-img" : "")}>
                                <img src={spImg ? Utilities.getSettingURL(spImg) : Images.DT_SPORTS_HUB} alt="" />
                            </span>
                        }
                    </div>
                    </>
                } />
        }
    }

    renderHelmetData = (ATab) => {
        let isLobby = ATab === 'lobby';
        let isMyContast = ATab === 'my-contests';
        let isCoins = ATab === 'earn-coins';
        let isProfile = ATab === 'my-profile';
        let isLeaderboard = ATab === 'leaderboard';
        let isMore = ATab === 'more';
        var data = '';

        if (isLobby) {
            data = MetaData.lobby;
        } else if (isMyContast) {
            data = MetaData.contests;
        } else if (isCoins) {
            data = MetaData.ERNC;
        } else if (isProfile) {
            data = MetaData.myprofile;
        } else if (isMore) {
            data = MetaData.more;
        } else if (isLeaderboard) {
            data = MetaData.leaderboard;
        }


        return (
            <Helmet titleTemplate={`${MetaData.template} | %s`}>
                <title>{data.title}</title>
                <meta name="description" content={data.description} />
                <meta name="keywords" content={data.keywords}></meta>
            </Helmet>
        )
    }

    renderTopSportsTab = () => {
        let { sportsList, AvaSports, activeSportsTab, activeTab } = this.state;
        let isSPrediction = Constants.SELECTED_GAMET == Constants.GameType.Pred;
        let isLobby = activeTab === 'lobby';
        var activeSTIDx = 0;
        var settings = {
            touchThreshold: 10,
            infinite: false,
            slidesToScroll: 1,
            slidesToShow: AvaSports.length > 2 ? 3 : 2,
            variableWidth: false,
            initialSlide: 0,
            dots: false,
            autoplay: false,
            centerMode: false,
            responsive: [
                {
                    breakpoint: 767,
                    settings: {
                        slidesToShow: AvaSports.length > 2 ? 3 : 2,
                        // className: "center",
                        // centerMode: AvaSports.length > 2 ? true : false,
                        // centerPadding: AvaSports.length == 3 ? '0' : '30px 0 10px',
                        // initialSlide: AvaSports.length > 2 ? 1 : 0,
                        // infinite: true,
                        initialSlide: 0
                    }
                },
                {
                    breakpoint: 360,
                    settings: {
                        slidesToShow: AvaSports.length == 3 ? 3 : 2 ,
                        className: "center",
                        centerMode: AvaSports.length > 2 ? true : false,
                        centerPadding: AvaSports.length == 3 ? '0' : '30px 0 10px',
                        infinite: true,
                        initialSlide: AvaSports.length > 2 ? 1 : 0,
                    }

                }
            ]
        };

        return (
            <Tab.Container id='top-sports-slider' onSelect={() => console.log('onSelect')} activeKey={activeSportsTab.toString()} defaultActiveKey={activeSportsTab.toString()} className={Constants.SELECTED_GAMET == Constants.GameType.OpenPred ? 'hide' : ''}>
                <Row className="clearfix">
                    <Col className="sports-tab-nav sports-tab-slider " xs={12}>
                        <Nav>
                        <Suspense fallback={<div />} ><ReactSlickSlider settings = {settings}>
                                {
                                    _Map(AvaSports, (item, idx) => {
                                        if (item.value == activeSportsTab) {
                                            activeSTIDx = idx;
                                        }
                                        return (
                                            <NavItem key={item.value} style={{ width: 'calc(100% / ' + AvaSports.length + ')' }} onClick={() => this.onTabClick(item, idx)} eventKey={item.value.toString()} className={(item.value == activeSportsTab ? ' active ' : '') + (idx === 0 && isSPrediction && isLobby ? ' first-sport' : '') + ((idx === AvaSports.length - 1) && isSPrediction && isLobby ? ' last-sport' : '')}>
                                                <span>
                                                    {/* {isSPrediction && isLobby && <i className={"icon-" + item.value + "-ic"} />}  */}
                                                    {
                                                        Sports.url[item.value + (WSManager.getAppLang() || '')]
                                                    }
                                                </span>
                                            </NavItem>

                                        )
                                    })
                                }
                                {/* <span style={{ width: 'calc(100% / ' + AvaSports.length + ')', minWidth: 110, left: (this.state.windowWidth / AvaSports.length) < 110 ? (110 * activeSTIDx) : (100 / AvaSports.length * activeSTIDx) + '%' }} className="active-nav-indicator"></span> */}
                                </ReactSlickSlider></Suspense>
                        </Nav>
                    </Col>
                </Row>
            </Tab.Container>
        )
    }

    checkPickedGame = () => {
        let returnValue = false;
        if (!Constants.SELECTED_GAMET && Constants.IS_SPORTS_HUB) {
            returnValue = true;
            this.props.history.push("/sports-hub#" + Utilities.getSelectedSportsForUrl())
        }
        return returnValue;
    }

    render() {
        let { sportsList, activeTab, getGameTypeSport, AvaSports, showNaviBtnSec, showNaviStrip } = this.state;
        mContext = this;

        let isLobby = activeTab === 'lobby';
        let isMyContast = activeTab === 'my-contests';
        let isCoins = activeTab === 'earn-coins';
        let isProfile = activeTab === 'my-profile';
        let isMore = activeTab === 'more';
        let isLeaderboard = activeTab === 'leaderboard';

        var showLobbySportsTab = process.env.REACT_APP_LOBBY_SPORTS_ENABLE == 1 ? true : (Constants.IS_SPORTS_HUB ? false : true)
        let spImg = Utilities.getMasterData().hub_icon;
        return (

            <MyContext.Provider value={this}>
                <div className={"web-container transparent-header lobby-web-container web-container-fixed " + ((Constants.SELECTED_GAMET == Constants.GameType.Pred && isLobby) ? " sport-pred-lobby " : '') + (sportsList.length > 1 ? ' ' : 'web-container-no-fixed') + (isProfile ? 'white-bg profile-web-container ' : '') + (isMore ? ' more-web-container' : '') + (isLeaderboard && (Constants.SELECTED_GAMET == Constants.GameType.OpenPredLead || Constants.SELECTED_GAMET == Constants.GameType.Free2Play ? ' header-with-img' : ' new-leaderboard') + (Constants.SELECTED_GAMET == Constants.GameType.Pickem ? ' pickem-leaderboard-wrap' : ''))}>

                    {this.renderHelmetData(activeTab)}

                    {!isProfile &&
                        <CustomHeader {...this.props} HeaderOption={this.state.HeaderOption} showLobbyFitlers={this.showFilterData} getGameTypeSport={getGameTypeSport} />
                    }
                    {showNaviBtnSec && Utilities.getMasterData().a_coin == "1" && Constants.IS_SPORTS_HUB && WSManager.loggedIn() &&
                        <ul ref={this.MenuRef} className="nav-btn-sec">
                            <a className={`menu-button ${showNaviStrip ? ' menu-btn-open' : ''}`} href title="Show navigation"  onClick={()=>this.setState({showNaviStrip: !showNaviStrip})}>
                                {
                                    !showNaviStrip ?
                                    <>
                                        <span className="front">  <img src={spImg ? Utilities.getSettingURL(spImg) : Images.DT_SPORTS_HUB} alt="" /></span>
                                        <span className="back"> 
                                            <img src={Images.EARN_COINS} alt="" />
                                            <span className="position-relative">
                                                <span className="coins-tab-label">{AppLabels.EARN_COINS}</span>
                                            </span>
                                        </span>
                                    </>
                                    :
                                    <i className="icon-cross-circular"></i>
                                }
                            </a>
                            <li className={`menu-item ${showNaviStrip ? ' shw-ani1' : ''}`} >
                                <a href onClick={()=>this.props.history.replace('/sports-hub')}>
                                {/* <a href onClick={()=>this.onSelect("lobby",false,true)}> */}
                                    <img src={spImg ? Utilities.getSettingURL(spImg) : Images.DT_SPORTS_HUB} alt="" />
                                </a>
                            </li>
                            <li className={`menu-item ${showNaviStrip ? ' shw-ani2' : ''}`} >
                                <a href onClick={()=>this.props.history.replace('/earn-coins')}>
                                    <img src={Images.EARN_COINS} alt="" />
                                    <span className="position-relative">
                                        <span className="coins-tab-label">{AppLabels.EARN_COINS}</span>
                                    </span>
                                </a>
                            </li>
                        </ul>
                    }
    
                    <div className={
                        "dashboard-container" + (isProfile ? ' without-header ' : (
                            isMore || isCoins || sportsList.length < 2 ||
                            (!showLobbySportsTab || AvaSports.length == 0 || AvaSports.length <= 1) || (Constants.SELECTED_GAMET == Constants.GameType.OpenPred) || (Constants.SELECTED_GAMET == Constants.GameType.LiveFantasy)
                            // (!showLobbySportsTab || Constants.SELECTED_GAMET != Constants.GameType.DFS)
                        ) ? (Constants.SELECTED_GAMET != Constants.GameType.DFS && this.state.activeTab=='leaderboard' && Utilities.getMasterData().allow_social != 1) ? '' :  ' without-sports-tab' : '') 
                        // + 
                        // ((Constants.SELECTED_GAMET == Constants.GameType.Pickem && isLeaderboard) ? ' without-sports-tab' : '') 
                        + (isMyContast ? ' dashboard-my-contest' : '') + (showLobbySportsTab && this.state.HeaderOption.isPrimary ? ' sports-tab-primary' : '') + ((Constants.SELECTED_GAMET == Constants.GameType.DFS || Constants.SELECTED_GAMET == Constants.GameType.MultiGame || Constants.SELECTED_GAMET == Constants.GameType.Pred || Constants.SELECTED_GAMET == Constants.GameType.Pickem) ? ' dashboard-new' : '')}>
                        {
                            (
                                // (sportsList.length > 1 && 
                                (AvaSports.length > 1 &&
                                    (isLobby || isMyContast || (Constants.SELECTED_GAMET == Constants.GameType.Pickem && isLeaderboard))) &&
                                (showLobbySportsTab)
                                // (showLobbySportsTab && Constants.SELECTED_GAMET == Constants.GameType.DFS)
                            ) ?
                            this.renderTopSportsTab()
                            :
                            ''
                        }
                        {/* {console.log('dashboard')} */}
                        <Tabs id='bottom-tabs' animation={false} onSelect={(tab) => this.onSelect(tab, false)} activeKey={this.state.activeTab} defaultActiveKey={'lobby'} className="dasboard-footer-tabs">
                            {this.state.footerTabs !== undefined &&
                                _Map(this.state.footerTabs, (item, idx) => {
                                    
                                    return this.renderTabById(item, activeTab)
                                })
                            }
                        </Tabs>
                    </div>
                </div>
            </MyContext.Provider>
        )
    }
}
