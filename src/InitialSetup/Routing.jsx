import React, { useEffect, lazy } from 'react';
import { BrowserRouter as Router, Route, Switch, Redirect, withRouter } from 'react-router-dom';
import { Utilities, _Map, _debounce, _filter, _isUndefined, getDashboardPath, gotoDetails, isResponsiveModule } from 'Utilities/Utilities';
import { LandingScreen, NewRulesScoring, RookieFeature, DownloadAppPage } from "Component/StaticPages";
import { PickUsername, ReferralCode, PickEmail } from "Component/OnBoarding/MobileFlow";
import { SELECTED_GAMET } from 'helper/Constants';
import ScrollMemory from 'react-router-scroll-memory';
import WSManager from "WSHelper/WSManager";
import RefferalSystem from "views/ReferralSystem";
import { FreeToPlayList, AllPrizes, UserLeaguePoints, FreeToPlayLobby, AllLeagueList, CompletedLeagueList, LeagueDetails, LeaderBoardFreeToPlay, LeagueSheduledFixture } from "Component/FreeToPlayModule";
import PageNotFound from 'views/PageNotFound/PageNoFound';
import Loadable from 'react-loadable';
import CustomLoader from 'helper/CustomLoader';
import {
    XPLevels,
    XPPointsHistory,
    UserPublicProfile
} from "Component/XPModule";
import LBLeaguePoints from "Component/FantasyRefLeaderboard/LBLeaguePoints";
import MatchScoreCardStats from "views/Leaderboard/MatchScoreCardStats";
import { StockContestListing, StockFStatistics, StockFMyWatchList, StockRoster, StockSelectCaptainList, StockShreContest, StockTeamComparison } from 'Component/StockFantasy';
import { StockContestListingEquity, StockRosterEquity, StockSelectCaptainListEquity, StockTeamCompEquity, StockShreContestEquity } from 'Component/StockFantasyEquity';
import CryptoVerifcation from 'Component/Profile/CryptoVerifcation';
import { LFLeaderBoard, LFPrivateContestParent, LivefantasyCenter, LiveFantasyContest, LiveFantasyContestListing, LivefantasyOverResult } from 'Component/LiveFantasy';
import { SPRoster, SPStockBid, SPTeamComp, SPScoreCalc } from 'Component/StockPrediction';
import Feed from 'Component/Feed/Feed';
import FantasyRefLeaderboard from 'Component/FantasyRefLeaderboard/FantasyRefLeaderboard';
import GameCenter from 'Component/GameCenterModule/GameCenter';
import LFSharePrivateContest from 'Component/LiveFantasy/LFSharePrivateContest';
import { LSFRoster, LSFRosterTransaction } from "Component/LiveStockFantasy";
import { PFContestListing, PFRoster, PFBooster } from 'Component/PickFantasy';
import PFLeaderBoard from 'Component/PickFantasy/PFLeaderboard';
import PFViewPick from 'Component/PickFantasy/PFViewPick';
import CashfreePG from 'Component/Finance/CashfreePG';
import StripePG from 'Component/Finance/StripePG';
import { PredictionContestList } from 'Component/PredictionModule';
import GeoLocationTagging from 'views/GeoLocationTagging/GeoLocationTagging';
import BannedState from 'Component/CustomComponent/BannedState';
import { TLeaderboard } from 'Component/TourLeaderboard';
import ls from 'local-storage';
import ResponsibleGaming from 'Component/StaticPages/ResponsibleGaming';
import DirectPayPG from 'Component/Finance/DirectPayPG';
import Settings from 'Component/StaticPages/Settings';
import FeaturedTournament from 'Component/FeaturedLeague/FeaturedTournament';
import { PropsMyEntry, PropsAddPlayer, PropsTeamDetails } from 'Component/PropsFantasy';
import { ViewCompletedEntries } from 'OpinionTrade/View';
import Routes from './Routes';
import { AppLabels } from "helper/AppLabels";
import * as WSC from "WSHelper/WSConstants";
import { createBrowserHistory } from 'history';
import { userLoginTP } from 'WSHelper/WSCallings';
import LazyImage from 'LazyImage';
import DFS from 'DFS/DFS';
import withSocket from 'helper/withSocket';
// import Onboarding from 'Onboarding';
const DashboardRenderRoute = lazy(() => import('./DashboardRenderRoute'));
function LoadingComponent(showHeader) {
    return <div className="web-container bg-white">{showHeader && <div className="app-header-style" />}<CustomLoader /></div>;
}
const AppInstallNotification = Loadable({
    loader: () => import('views/AppInstallNotification'),
    delay: 0,
    loading: () => <div />
});
const SidePage = Loadable({
    loader: () => import('views/SidePage'),
    delay: 0,
    loading: () => <div />
});
const YouRInQueue = Loadable({
    loader: () => import('Component/CustomComponent/YouRInQueue'),
    delay: 0,
    loading: () => <div />
});
const WhatIsNew = Loadable({
    loader: () => {
        if (Utilities.getMasterData().a_coin)
            return import('Component/CoinsModule/WhatIsNew')
        else
            return import('views/PageNotFound/PageNoFound')
    },
    delay: 0,
    loading: () => LoadingComponent(true)
});
const PredictionShare = Loadable({
    loader: () => {
        if (Utilities.getMasterData().a_coin)
            return import('Component/PredictionModule/SharePrediction')
        else
            return import('views/PageNotFound/PageNoFound')
    },
    delay: 0,
    loading: () => LoadingComponent(true)
});
const ShareOpenPredictor = Loadable({
    loader: () => {
        if (Utilities.getMasterData().a_coin)
            return import('Component/OpenPredictorModule/ShareOpenPredictor')
        else
            return import('views/PageNotFound/PageNoFound')
    },
    delay: 0,
    loading: () => LoadingComponent(true)
});
const OpenPredictorParticipants = Loadable({
    loader: () => {
        if (Utilities.getMasterData().a_coin)
            return import('Component/OpenPredictorModule/OpenPredictorParticipants')
        else
            return import('views/PageNotFound/PageNoFound')
    },
    delay: 0,
    loading: () => LoadingComponent(true)
});
const ShareFPPOpenPredictor = Loadable({
    loader: () => {
        if (Utilities.getMasterData().a_coin)
            return import('Component/OpenPredictorFPPModule/ShareFPPOpenPredictor')
        else
            return import('views/PageNotFound/PageNoFound')
    },
    delay: 0,
    loading: () => LoadingComponent(true)
});
const OpenPredictorFPPParticipants = Loadable({
    loader: () => {
        if (Utilities.getMasterData().a_coin)
            return import('Component/OpenPredictorFPPModule/OpenPredictorFPPParticipants')
        else
            return import('views/PageNotFound/PageNoFound')
    },
    delay: 0,
    loading: () => LoadingComponent(true)
});
const history = createBrowserHistory();
const location = history.location;
const queryString = require('query-string');
const parsed = queryString.parse(location.search, { decode: false });
var globalThis = null;
function checkUnity() {
    if (window.UnityInAppBrowser) {
        window.UnityInAppBrowser.sendMessageFromJS('checkUnity')
    }
}
class Routing extends React.Component {
    constructor(params) {
        super(params);
        this.state = {
            installNotificationShow: true,
            showLoader: false,
            isInvalidUser: parsed.token ? (parsed.token == WSManager.getToken() ? false : true) : WSManager.loggedIn() ? false : true,
            isPosting: false
        };
    }
    componentDidMount() {
        const splashScreenElement = document.getElementById('SplashScreenFE');
        if (splashScreenElement) { splashScreenElement.classList.add('hide-splash') }
        window.addEventListener('online', this.updateIndicator);
        window.addEventListener('offline', this.updateIndicator);
        if (Utilities.getMasterData().allow_tp == 1 && (parsed.token ? (parsed.token != WSManager.getToken()) : !WSManager.loggedIn())) {
            this.checkThirdPartyToken(false);
            window.setNewToken = this.setNewToken;
        }
        window.sendMSGTOWeb = this.sendMSGTOWeb;
        if (Utilities.getMasterData().allow_tp == 1) {
            window.addEventListener('message', (e) => {
                if (e.data.type == 'setNewToken') {
                    if (e.data.domian) {
                        window.TPDOMAIN = e.data.domian
                    }
                    this.setNewToken(e.data)
                }
                else if (e.data.type == 'onFantasyInit') {
                    if (e.data.domian) {
                        window.TPDOMAIN = e.data.domian
                    }
                }
                else if (e.data.type == 'testTP') {
                    if (e.data.domian) {
                        window.TPDOMAIN = e.data.domian
                    }
                    setTimeout(() => {
                        let sentObj = { "type": 'testTP', "token": "", "domain": WSC.baseURL }
                        window.opener.postMessage(JSON.stringify(sentObj), e.data.domian || '*')
                    }, 3000);
                }
            });
        }
    }
    sendMSGTOWeb = (msg) => {
        setTimeout(() => {
            checkUnity()
        }, 5000);
    }
    setNewToken = (values) => {
        if (values) {
            if (values.token) {
                globalThis.validateUserToken(values.token, true)
            } else {
                var jsonOBj = JSON.parse(values);
                globalThis.validateUserToken(jsonOBj.token, true)
            }
        } else {
        }
    }
    validateUserToken = (token, isSessionExp) => {
        if (!this.state.isPosting) {
            let device_type = window.ReactNativeWebView ? WSC.deviceTypeAndroid : WSC.deviceType
            let device_id = window.ReactNativeWebView ? WSC.DeviceToken.getDeviceId() : WSC.deviceID
            let param = {
                "token": token,
                "device_type": device_type,
                "device_id": device_id,
            }
            this.setState({ isPosting: true, showLoader: true })
            userLoginTP(param).then((responseJson) => {
                this.state.isPosting = false;
                if (responseJson.response_code == WSC.successCode) {
                    WSManager.setProfile(responseJson.data.user_profile);
                    WSManager.setToken(responseJson.data.Sessionkey);
                    if (parsed && parsed.token) {
                        let url = window.location.href;
                        if (!url.includes('#') && window.location.pathname === "/lobby") {
                            if (Utilities.getSelectedSportsForUrl())
                                window.history.replaceState("", "", window.location.pathname + "#" + Utilities.getSelectedSportsForUrl());
                        }
                    }
                    if (isSessionExp) {
                        setTimeout(() => {
                            globalThis.setState({
                                refreshOnExpire: false,
                            }, () => {
                                globalThis.setState({
                                    refreshOnExpire: true,
                                })
                            })
                        }, 300);
                    }
                    this.setState({
                        isInvalidUser: false,
                        showLoader: false
                    })
                } else {
                    setTimeout(() => {
                        this.setState({
                            isInvalidUser: true,
                            showLoader: false
                        })
                    }, 1500);
                }
            })
        }
    }
    checkThirdPartyToken = (isSessionExp) => {
        if (!this.state.showLoader && isSessionExp) {
            this.setState({
                showLoader: true
            })
        }
        var tokenAct = parsed ? parsed.token : '';
        if (tokenAct && !isSessionExp) {
            this.validateUserToken(tokenAct, isSessionExp);
        }
        if (window.AndroidInterface) {
            if (isSessionExp) {
                window.AndroidInterface.checkForNewToken();
            } else {
                let intialData = window.AndroidInterface.onFantasyInit();
                if (!tokenAct && intialData) {
                    if (intialData.token) {
                        tokenAct = intialData.token;
                    } else {
                        let jsonOBj = JSON.parse(intialData);
                        tokenAct = jsonOBj.token;
                    }
                }
            }
        } else if (window.UnityInAppBrowser) {
            if (isSessionExp) {
                window.UnityInAppBrowser.sendMessageFromJS('checkForNewToken')
            } else {
                let intialData = window.UnityInAppBrowser.sendMessageFromJS('onFantasyInit')
                if (!tokenAct && intialData) {
                    if (intialData.token) {
                        tokenAct = intialData.token;
                    } else {
                        let jsonOBj = JSON.parse(intialData);
                        tokenAct = jsonOBj.token;
                    }
                }
            }
        } else if (window.opener) {
            if (isSessionExp) {
                let sentObj = { "type": 'checkForNewToken', "token": "", "domain": WSC.baseURL }
                window.opener.postMessage(JSON.stringify(sentObj), window.TPDOMAIN || '*')
            } else {
            }
        }
    }
    updateIndicator = () => {
        let internetStatus = '';
        if (navigator.onLine) {
            internetStatus = true;
        }
        else {
            internetStatus = false;
        }
        if (!internetStatus) {
            Utilities.showToast("You're offline right now. Check your connection.", 4000)
        }
    }
    closeInstallNotification = () => {
        this.setState({ installNotificationShow: false })
    }
    componentWillUnmount() {
        window.removeEventListener('online', this.updateIndicator);
        window.removeEventListener('offline', this.updateIndicator);
    }
    render() {
        const PrivateRoute = ({ component: Component, ...rest }) => (
            <Route {...rest} render={(props) => (
                WSManager.loggedIn() === true
                    ? <Component {...props} />
                    : <Redirect to={{ pathname: '/signup', state: { from: props.location } }} />
            )} />
        )
        const SequenceRoute = ({ component: Component, ...rest }) => (
            <Route {...rest} render={(props) => (
                (WSManager.loggedIn() === true && !_isUndefined(props.location.state))
                    ? <Component {...props} />
                    : <Redirect to={{ pathname: "/lobby", state: { from: props.location } }} />
            )} />
        )
        const OnboardingRoute = ({ component: Component, ...rest }) => (
            <Route {...rest} render={(props) => (
                <React.Fragment>
                    {WSManager.loggedIn() === false ?
                        !_isUndefined(rest.location.state) || rest.path === '/signup'
                            ? <Component {...{ ...props, ...this.props }} />
                            : <Redirect to={{ pathname: '/signup' }} />
                        : <Redirect to={"/lobby#" + Utilities.getSelectedSportsForUrl()} />
                    }
                </React.Fragment>
            )} />
        )
        return (
            <React.Fragment>
                {this.state.showLoader && <CustomLoader />}
                {
                    (Utilities.getMasterData().allow_tp == 1 && this.state.isInvalidUser) ? <div className='no-network-container un-auth'>
                        <div className='child-item'>
                            {!this.state.showLoader && <LazyImage className="img-fluid" alt='' src={require('../assets/img/Unauthorised.webp')} />}
                        </div>
                    </div>
                        :
                        <React.Fragment>
                            <Router>
                                <main className='Site'>
                                    <DeepLinkHandler />
                                    {/* {
                                        !window.ReactNativeWebView && this.state.installNotificationShow && <>
                                            <AppInstallNotification closeInstallNotification={this.closeInstallNotification} />
                                        </>
                                    } */}
                                    <div
                                        style={{
                                            backgroundImage: window.ReactNativeWebView ? '' : `url(${Utilities.getUploadURL(Utilities.getMasterData().bg_image)})`,
                                            backgroundPosition: "center",
                                            backgroundSize: "cover",
                                            backgroundRepeat: "no-repeat"
                                        }}
                                        {...{ className: `Site-content ${isResponsiveModule(1)}` }}>
                                        <div {...{ className: `${isResponsiveModule() ? '' : 'routing-550'}` }}>
                                            <ScrollMemory />
                                            <Switch>
                                                <Route path="/you-are-in-queue" component={YouRInQueue} exact />
                                                <Route path="/banned-state" component={BannedState} exact />
                                                <Route path="/" component={LandingScreen} exact />
                                                {}
                                                {}
                                                <OnboardingRoute path="/referral" component={ReferralCode} exact />
                                                <OnboardingRoute path="/pick-username" component={PickUsername} exact />
                                                <OnboardingRoute path="/email" component={PickEmail} exact />
                                                <Route path="/geo_location" component={GeoLocationTagging} exact />
                                                {}
                                                {}
                                                <Route path="/new-rules-and-scoring" component={NewRulesScoring} exact />
                                                <Route path="/apk" component={DownloadAppPage} exact />
                                                {}
                                                <Route path="/responsible-gaming" component={ResponsibleGaming} exact />
                                                <Route path="/cashfree" component={CashfreePG} exact />
                                                <Route path="/stripe" component={StripePG} exact />
                                                <Route path="/directpay" component={DirectPayPG} exact />
                                                <Route path="/:sportsId/prediction/contest-listing/:collection_master_id/:myKey" component={PredictionContestList} exact />
                                                <Route path="/:sportsId/prediction-details/:season_id/:prediction_master_id" component={PredictionShare} exact />
                                                <Route path="/:sportsId/open-predictor-details/:category_id/:prediction_master_id" component={ShareOpenPredictor} exact />
                                                <Route path="/:sportsId/open-predictor/participants/:prediction_master_id" component={OpenPredictorParticipants} exact />
                                                <Route path="/:sportsId/open-predictor-leaderboard-details/:category_id/:prediction_master_id" component={ShareFPPOpenPredictor} exact />
                                                <Route path="/:sportsId/open-predictor-leaderboard/participants/:prediction_master_id" component={OpenPredictorFPPParticipants} exact />
                                                <Route path="/what-is-new" component={WhatIsNew} exact />
                                                {}
                                                <PrivateRoute path="/game-center/:collection_master_id" component={GameCenter} exact />
                                                <PrivateRoute path="/referral-system" component={RefferalSystem} exact />
                                                {}
                                                {}
                                                <PrivateRoute path="/crypto-verification" component={CryptoVerifcation} exact />
                                                {}
                                                <Route path="/:sportsId/free-to-play/:collection_master_id/:myKey/:game_type/:season_game_uid/:contest_id" component={FreeToPlayList} exact />
                                                <PrivateRoute path="/all-prizes/:mini_league_uid/:isMiniLeaguePrize" component={AllPrizes} exact />
                                                <PrivateRoute path="/mini-league-fixture/:mini_league_id/:league_name" component={FreeToPlayLobby} exact />
                                                <PrivateRoute path="/sheduled-fixture/:mini_league_uid/:mini_league_name" component={LeagueSheduledFixture} exact />
                                                <PrivateRoute path="/user-league-points" component={UserLeaguePoints} exact />
                                                <PrivateRoute path="/all-leagues" component={AllLeagueList} exact />
                                                <PrivateRoute path="/completed-leagues" component={CompletedLeagueList} exact />
                                                <PrivateRoute path="/league-details" component={LeagueDetails} exact />
                                                <PrivateRoute path="/mini-league-leader-board" component={LeaderBoardFreeToPlay} exact />
                                                {}
                                                <Route path="/:sportsId/:collection_master_id/:fixterDetail/lf-private-contest" component={LFPrivateContestParent} exact />
                                                <Route path="/lf-share-private-contest" component={LFSharePrivateContest} exact />
                                                {}
                                                <PrivateRoute path="/leaderboards" component={FantasyRefLeaderboard} exact />
                                                {}
                                                {}
                                                {}
                                                {}
                                                <Route path="/:sportsId/featured-tournament/:dfsid/:pid" component={FeaturedTournament} exact />
                                                {}
                                                <PrivateRoute path="/experience-points-levels" component={XPLevels} exact />
                                                <PrivateRoute path="/experience-points-history" component={XPPointsHistory} exact />
                                                <PrivateRoute path="/:sportsId/match-scorecard-stats/:league_id/:season_game_uid/:collection_master_id" component={MatchScoreCardStats} exact />
                                                <Route path="/my-profile/:user_id" component={UserPublicProfile} exact />
                                                {}
                                                {}
                                                {}
                                                <Route path="/stock-fantasy/contest/:collection_master_id/:myKey" component={StockContestListing} exact />
                                                <Route path="/stock-fantasy/statistics" component={StockFStatistics} exact />
                                                <Route path="/stock-fantasy/my-watchlist" component={StockFMyWatchList} exact />
                                                <SequenceRoute path="/stock-fantasy/lineup/:lineupKey" component={StockRoster} exact />
                                                <SequenceRoute path="/stock-fantasy/select-captain/:captainKey" component={StockSelectCaptainList} exact />
                                                <Route path="/stock-fantasy/share-contest/:contest_unique_id" component={StockShreContest} exact />
                                                <Route path="/stock-fantasy/team-comparison" component={StockTeamComparison} exact />
                                                {}
                                                <Route path="/stock-fantasy-equity/contest/:collection_master_id/:myKey" component={StockContestListingEquity} exact />
                                                <SequenceRoute path="/stock-fantasy-equity/lineup/:lineupKey" component={StockRosterEquity} exact />
                                                <SequenceRoute path="/stock-fantasy-equity/select-captain/:captainKey" component={StockSelectCaptainListEquity} exact />
                                                <SequenceRoute path="/stock-fantasy-equity/team-comparison" component={StockTeamCompEquity} exact />
                                                <Route path="/stock-fantasy-equity/share-contest/:contest_unique_id" component={StockShreContestEquity} exact />
                                                <Route path="/leaderboard-details-stock/:history_id/:type/:u_name" component={LBLeaguePoints} exact />
                                                <Route path="/feature/rookie" component={RookieFeature} exact />
                                                {}
                                                <Route path="/live-fantasy-center/:collection_id" component={LivefantasyCenter} exact />
                                                <Route path="/:sportsId/contest-listing-lf/:collection_master_id/:myKey" component={LiveFantasyContestListing} exact />
                                                <Route path="/live-fantasy/share-contest/:contest_unique_id" component={LiveFantasyContest} exact />
                                                <Route path="/live-fantasy/over-result/:collection_master_id/" component={LivefantasyOverResult} exact />
                                                <PrivateRoute path="/:sportsId/lf-leaderboard" component={LFLeaderBoard} exact />
                                                {}
                                                <Route path="/stock-prediction/lineup/:lineupKey" component={SPRoster} exact />
                                                <Route path="/stock-prediction/stock-bid/:CollID" component={SPStockBid} exact />
                                                <Route path="/stock-prediction/team-comparison" component={SPTeamComp} exact />
                                                <Route path="/stock-prediction/score-calculation" component={SPScoreCalc} exact />
                                                {}
                                                <Route path="/:sportsId/pick-fantasy/contest-listing/:season_id/:myKey" component={PFContestListing} exact />
                                                <SequenceRoute path="/pick-fantasy/lineup/:lineupKey" component={PFRoster} exact />
                                                <SequenceRoute path="/picks-fantasy/apply-booster/:lineupKey" component={PFBooster} exact />
                                                <Route path="/picks-fantasy/pick-leaderboard" component={PFLeaderBoard} exact />
                                                <Route path="/picks-fantasy/pick-view/:seasonID/:userTeamId" component={PFViewPick} exact />
                                                <Route path="/live-stock-fantasy/lineup/:lineupKey" component={LSFRoster} exact />
                                                <Route path="/live-stock-fantasy/:contestKey/:lineupKey/transaction" component={LSFRosterTransaction} exact />
                                                <Route path="/tour-leaderboard" component={TLeaderboard} exact />
                                                {}
                                                <Route path="/props-fantasy/my-entries" component={PropsMyEntry} exact />
                                                <Route path="/props-fantasy/add-player/:user_team_id" component={PropsAddPlayer} exact />
                                                <Route path="/props-fantasy/team/:user_team_id" component={PropsMyEntry} exact />
                                                <Route path="/props-fantasy/team-details/:props_status/:user_team_id" component={PropsTeamDetails} exact />
                                                {}
                                                <Route path="/completed-entries/:sports_id" component={ViewCompletedEntries} exact />
                                                <Route path="/settings/:settingId" component={Settings} exact />
                                                <Redirect from="/:ModuleName/lobby" to={{ pathname: '/lobby' }} />
                                                <Redirect from="/:ModuleName/my-contests" to={{ pathname: '/my-contests' }} />
                                                {
                                                    _Map([...Routes(AppLabels)], (item, i) => {
                                                        return (
                                                            <DashboardRenderRoute {...item} key={i} {...this.props} />
                                                        )
                                                    })
                                                }
                                                <Route path="/feeds/:post_id" component={Feed} exact />
                                                <Redirect from='/lobby' to={`${getDashboardPath('lobby', SELECTED_GAMET)}`} exact />
                                                <Redirect from='/my-contests' to={`${getDashboardPath('my-contests', SELECTED_GAMET)}`} exact />
                                                {/* <Route component={Onboarding} exact /> */}
                                                <Route component={DFS} exact />
                                                <Route component={PageNotFound} />
                                            </Switch>
                                        </div>
                                        {Utilities.getMasterData().allow_tp != 1 && !window.ReactNativeWebView && <SidePage />}
                                    </div>
                                </main>
                            </Router>
                        </React.Fragment>
                }
            </React.Fragment>
        )
    }
}
export default withSocket(Routing);

let currentLink = "";

const DeepLinkHandler = withRouter((props) => {
    useEffect(() => {
        if (ls.get('canRedirect') === null) {
            ls.set('canRedirect', true);
        }

        const blockMultiRedirection = () => {
            ls.set('canRedirect', false);
            setTimeout(() => {
                ls.set('canRedirect', true);
            }, 7000);
        };

        const handlePathNavigation = (pathName) => {
            if (!pathName || pathName === currentLink) return;
            currentLink = pathName;
            if (pathName.includes("https") || pathName.includes("http")) {
                const domainRemoved = pathName.replace(/^https?:\/\/[^/]+/, "");
                props.history.push(domainRemoved);
            } else {
                props.history.push(pathName);
            }
        };

        const deeplinkListener = (e) => {
            const data = e.data;
            if (!data) return;

            if (data.action === 'app_dep_linking') {
                if (data.type === 'android') {
                    if(data.pathName==currentLink){
                        currentLink=""
                        return
                    }else{
                        const canRedirect = ls.get('canRedirect');
                        if (canRedirect !== false) {
                            blockMultiRedirection();
                            handlePathNavigation(data.pathName);
                        }
                    }
                } else if (data.type === 'reset') {
                    ls.set('canRedirect', true);
                }
            } else if (data.action === 'push' && data.type === 'receive' && data.notif) {
                gotoDetails(data.notif, data.notif, props);
            }
        };

        window.addEventListener('message', deeplinkListener);

        return () => {
            window.removeEventListener('message', deeplinkListener);
        };
    }, []);

    return null;
});