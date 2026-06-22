import React from 'react';
import CustomLoader from 'helper/CustomLoader';
import Loadable from "react-loadable";
import WSManager from 'WSHelper/WSManager';
import { isResponsiveModule } from 'Utilities/Utilities';

function LoadingComponent(showHeader) {
    return <div className="web-container bg-white">{showHeader && <div className="app-header-style" />}<CustomLoader isResponsive={isResponsiveModule(1)} /></div>;
}
const DMLobby = Loadable({
    loader: () => import('DFS/DMLobby'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const DMMyContest = Loadable({
    loader: () => import('DFS/Component/DFSWithMultigame/DMMyContest'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const DFSTourFixtures = Loadable({
    loader: () => import('DFS/Component/DFSTournament/DFSTourFixtures'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const DFSTourLeaderboard = Loadable({
    loader: () => import('DFS/Component/DFSTournament/DFSTourLeaderboard'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const DFSTourLiveFixtureList = Loadable({
    loader: () => import('DFS/Component/DFSTournament/DFSTourLiveFixtureList'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const DFSTourShare = Loadable({
    loader: () => import('DFS/Component/DFSTournament/DFSTourShare'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const DFSTourRoster = Loadable({
    loader: () => import('DFS/Component/DFSTournament/DFSTournRoster'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const DFSTourSelectCaptainList = Loadable({
    loader: () => import('DFS/Component/DFSTournament/DFSTourSelectCaptainList'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const DFSTourFixtureLeaderboard = Loadable({
    loader: () => import('DFS/Component/DFSTournament/DFSTourFixtureLeaderboard'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const DFSTourFieldView = Loadable({
    loader: () => import('DFS/Component/DFSTournament/DFSTourFieldview'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const DFSTourUserHistory = Loadable({
    loader: () => import('DFS/Component/DFSTournament/DFSTourUserHistory'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const DMContest = Loadable({
    loader: () => import('DFS/Component/DFSWithMultigame/DMContest'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const MultiGameContest = Loadable({
    loader: () => import('DFS/Component/MultiGameModule/MultiGameContest'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const FixtureDetail = Loadable({
    loader: () => import('DFS/Component/DFSWithMultigame/FixtureDetail'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const NDFSTourList = Loadable({
    loader: () => import('DFS/Component/NewDFSTournament/NDFSTourList'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const NDFSCompletedList = Loadable({
    loader: () => import('DFS/Component/NewDFSTournament/NDFSCompletedList'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const NDFSTourDetail = Loadable({
    loader: () => import('DFS/Component/NewDFSTournament/NDFSTourDetail'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const DFSTourLeaderboardNew = Loadable({
    loader: () => import('DFS/Component/NewDFSTournament/DFSTourLeaderboard'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const ContestListing = Loadable({
    loader: () => {
        return import('DFS/ContestListing')
    },
    delay: 0,
    loading: LoadingComponent
});
const H2hDetail = Loadable({
    loader: () => {
        return import('DFS/Component/H2H/H2hDetail')
    },
    delay: 0,
    loading: LoadingComponent
});
const MyTeams = Loadable({
    loader: () => {
        return import('DFS/MyTeams')
    },
    delay: 0,
    loading: LoadingComponent
});


const Roster = Loadable({
    loader: () => {
        return import('DFS/Roster')
    },
    delay: 0,
    loading: LoadingComponent
});
const SelectCaptainList = Loadable({
    loader: () => {
        return import('DFS/SelectCaptainList')
    },
    delay: 0,
    loading: LoadingComponent
});
const BenchSelection = Loadable({
    loader: () => {
        return import('DFS/Component/Bench/BenchSelection')
    },
    delay: 0,
    loading: LoadingComponent
});
const ApplyBooster = Loadable({
    loader: () => {
        return import('DFS/Component/Booster/ApplyBooster')
    },
    delay: 0,
    loading: LoadingComponent
});

const Contest = Loadable({
    loader: () => {
        return import('views/Contest')
    },
    delay: 0,
    loading: LoadingComponent
});
const GuruRoster = Loadable({
    loader: () => {
        return import('DFS/Component/Guru/GuruRoster')
    },
    delay: 0,
    loading: LoadingComponent
});
const GuruFiledView = Loadable({
    loader: () => {
        return import('DFS/Component/Guru/GuruFiledView')
    },
    delay: 0,
    loading: LoadingComponent
});
const FieldView = Loadable({
    loader: () => {
        return import('DFS/FieldView')
    },
    delay: 0,
    loading: LoadingComponent
});
const SwitchTeam = Loadable({
    loader: () => {
        return import('DFS/SwitchTeam')
    },
    delay: 0,
    loading: LoadingComponent
});
const LobbyMatches = Loadable({
    loader: () => import('DFS/Component/LobbyMatches'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const PreviousTeams = Loadable({
    loader: () => import('DFS/PreviousTeams/PreviousTeams'),
    delay: 0,
    loading: LoadingComponent
});

const HeaderOption = {
    filter: false,
    isPrimary: false,
    notification: true,
    DFSPrimary: true,
    loginOpt: WSManager.loggedIn() ? false : true,
    hideShadow: true,
    back: false
}
const Routes = (AppLabels = {}) => {
    return ([
        {
            path: "/lobby/dfs",
            name: "lobby",
            Component: DMLobby,
            exact: true,
            isResponsive: true,
            isSpotLight: true,
            hideSports: true,
            HeaderOption: {
                ...HeaderOption,
                isProfile : true,
                isWallet : true
            }
        },
        {
            path: "/my-contests/dfs",
            name: "my-contests",
            Component: DMMyContest,
            exact: true,
            is_public: false,
            isResponsive: true,
            className: 'bg-texture',
            HeaderOption: {
                ...HeaderOption,
                title: AppLabels.MY_MATCHES,
                DFSPrimary: true,
                isProfile : true,
                notification: false
            }
        },
        {
            path: "/:sportsId/tournament/:tournamentId/:leagueId/:leaguename/:date",
            name: "DFSTourFixtures",
            Component: DFSTourFixtures,
            exact: true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/:sportsId/tournament-leaderboard/:league_name",
            name: "DFSTourLeaderboard",
            Component: DFSTourLeaderboard,
            exact: true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/:sportsId/tournament-fixture-leaderboard/:league_name/:tournament_season_id",
            name: "DFSTourFixtureLeaderboard",
            Component: DFSTourFixtureLeaderboard,
            exact: true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/:sportsId/tournament/live-fixture-list/:tournament_id/:leaguename/:date",
            name: "DFSTourLiveFixtureList",
            Component: DFSTourLiveFixtureList,
            exact: true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/:sportsId/tournament/:tournament_unique_id",
            name: "DFSTourShare",
            Component: DFSTourShare,
            exact: true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/:sportsId/tournament/:tournament_unique_id",
            name: "DFSTourShare",
            Component: DFSTourShare,
            exact: true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/:sportsId/tournament/:tournament_unique_id",
            name: "DFSTourUserHistory",
            Component: DFSTourUserHistory,
            exact: true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/tournament/lineup/:lineupKey",
            name: "DFSTourRoster",
            Component: DFSTourRoster,
            exact: true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/tournament/select-captain/:captainKey",
            name: "DFSTourSelectCaptainList",
            Component: DFSTourSelectCaptainList,
            exact: true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/tournament/field-view/:fieldKey",
            name: "DFSTourFieldView",
            Component: DFSTourFieldView,
            exact: true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/:sportsId/multi-with-dfs/:contest_unique_id",
            name: "DMContest",
            Component: DMContest,
            exact: true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/:sportsId/multigame-contest/:contest_unique_id",
            name: "MultiGameContest",
            Component: MultiGameContest,
            exact: true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path:"/:sportsId/fixture-detail/:collection_master_id",
            name: "fixture-detail",
            Component: FixtureDetail,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: false,
            isResponsive: true,
            className: 'web-container web-container-fixed scorecard-stats-wrap fix-dtl-wrap',
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/:sportsId/dfs-tournament-list",
            name: "NDFSTourList",
            Component: NDFSTourList,
            exact: true,
            hideSubheader:true,
            HideCustomHeader: true,
            isResponsive: true,
            isSpotLight: true,
            className: 'p-56',
            HeaderOption: {
                ...HeaderOption
            }
        },

        {
            path: "/:sportsId/dfs-completed-list",
            name: "NDFSCompletedList",
            Component: NDFSCompletedList,
            exact: true,
            hideHeader: true, 
            hideSports: true,
            hideSubheader:true,
            is_public: false,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption,
                title: AppLabels.COMPLETED_DFS_TOUR,
                notification: false,
                back: true
            }
        },
        {
            path: "/:sportsId/dfs-tournament-detail/:tid",
            name: "NDFSTourDetail",
            Component: NDFSTourDetail,
            exact: true,
            hideHeader: true, 
            HideCustomHeader: true,
            hideSports: true,
            hideSubheader:true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/:sportsId/dfs-Leaderboard/:tid",
            name: "DFSTourLeaderboardNew",
            Component: DFSTourLeaderboardNew,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            isResponsive: true,
            className: 'bg-texture',
            HeaderOption: {
                ...HeaderOption,
                back : true
            }
        },
        {
            path: "/:sportsId/contest-listing/:collection_master_id/:myKey",
            name: "contest-listing",
            Component: ContestListing,
            exact: true,
            HideCustomHeader: true,
            hideSports: true,
            hideSubheader:true,
            isResponsive: true,
            contestPopup : true,
            HeaderOption: {
                ...HeaderOption,
                contestWallet : true,
                notification: true,
                isShowWallet : true
            }
        },
        {
            path: "/:sportsId/h2h-detail/:collection_master_id",
            name: "H2hDetail",
            Component: H2hDetail,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption
            }
        },

        {
            path: "/:sportsId/my-teams/:collection_master_id/:myKey",
            name: "MyTeams",
            Component: MyTeams,
            exact: true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/field-view/:fieldKey",
            name: "FieldView",
            Component: FieldView,
            exact: true,
            isResponsive: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            HeaderOption: {
                ...HeaderOption,
                back: true
            }
        },
        {
            path: "/pl/lineup",
            name: "GuruRoster",
            Component: GuruRoster,
            exact: true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/field-view-guru/:fieldKey",
            name: "GuruFiledView",
            Component: GuruFiledView,
            exact: true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/lineup/:lineupKey",
            name: "lineup",
            Component: Roster,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/select-captain/:captainKey",
            name: "SelectCaptain",
            Component: SelectCaptainList,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/bench-selection/:lineupId/:collection_master_id/:teamKey",
            name: "BenchSelection",
            Component: BenchSelection,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/booster-collection/:c_id/:sportsId/:lineupId",
            name: "ApplyBooster",
            Component: ApplyBooster,
            exact: true,
            hideHeader: true,
            HideCustomHeader: true,
            hideSports: true,
            hideSubheader:true,
            is_public: false,
            isResponsive: true,
            className:'bg-texture',
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/:sportsId/contest/:contest_unique_id",
            Component: Contest,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            is_public: true,
            HideCustomHeader: true,
            isResponsive: true,
            className:'bg-texture',
            hideHeader: true,
            HeaderOption: {
                ...HeaderOption
            }
        }
        ,
        {
            path: "/:sportsId/switch-team/:collection_master_id",
            name: "SwitchTeam",
            Component: SwitchTeam,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path:"/lobby-matches/dfs",
            name: "lobby-matches",
            Component: LobbyMatches,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: false,
            isResponsive: true,
            className: 'web-container web-container-fixed web-container-fixed-lb-mtchs',
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/:sportsId/previous-teams/:collection_master_id",
            name: "previous-teams",
            Component: PreviousTeams,
            exact: true,
            is_public: false,
            isResponsive: true,
            className: 'bg-texture',
            hideHeader: false, 
            HideCustomHeader: false,
            hideSports: true,
            hideSubheader:true,
            HeaderOption: {
                ...HeaderOption,
                notification: false,
                back: true
            }
        },
    ])
}
export default Routes;