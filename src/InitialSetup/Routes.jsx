import React from 'react';
import CustomLoader from 'helper/CustomLoader';
import Loadable from "react-loadable";
import WSManager from 'WSHelper/WSManager';
import { Utilities, _Map, isResponsiveModule } from 'Utilities/Utilities';
import * as Constants from "helper/Constants";
import { AL, CommonLabels } from 'helper/AppLabels';
import OnboardRoutes from 'Onboarding/OnboardRoutes';
import { Trans } from 'react-i18next';
function LoadingComponent(showHeader) {
    return <div className="web-container bg-white">{showHeader && <div className="app-header-style" />}<CustomLoader isResponsive={isResponsiveModule(1)}/></div>;
}
const LeaderBoard = Loadable({
    loader: () => import('views/Leaderboard'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const TeamComparison = Loadable({
    loader: () => import('views/Leaderboard/TeamComparison'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const LeaderboardWrap = Loadable({
    loader: () => import('views/LeaderboardWrap'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const More = Loadable({
    loader: () => import('views/More'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const PropsLobby = Loadable({
    loader: () => import('Component/PropsFantasy/PropsLobby'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const PropsMyContest = Loadable({
    loader: () => import('Component/PropsFantasy/PropsMyContest'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const Profile = Loadable({
    loader: () => import('Component/Profile/MyProfile'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const VerifyAccount = Loadable({
    loader: () => import('Component/Profile/VerifyAccount'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const PanVerification = Loadable({
    loader: () => import('Component/Profile/PanCardVerification'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const BankVerification = Loadable({
    loader: () => import('Component/Profile/BankVerification'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const AadharVerification = Loadable({
    loader: () => import('Component/Profile/AadharVerification'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const ProfileEdit = Loadable({
    loader: () => import('Component/Profile/ProfileEdit'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const MyWallet = Loadable({
    loader: () => import('Component/Finance/MyWallet'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const AddFunds = Loadable({
    loader: () => import('Component/Finance/AddFunds'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const PaymentMethod = Loadable({
    loader: () => import('Component/Finance/PaymentMethod'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const Transaction = Loadable({
    loader: () => import('Component/Finance/Transaction'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const Reward = Loadable({
    loader: () => import('Component/CoinsModule/RedeemCoins'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const Withdraw = Loadable({
    loader: () => import('Component/Finance/Withdraw'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const TDSDashboard = Loadable({
    loader: () => import('Component/TDS/TDSDashboard'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const XPPoints = Loadable({
    loader: () => import('Component/XPModule/XPPoints'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const EditReferralCode = Loadable({
    loader: () => import('../views/EditReferralCode'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const AffiliateRequest = Loadable({
    loader: () => import('../Component/BecomeAffiliate/AffiliateRequest'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const AffiliateProgram = Loadable({
    loader: () => import('../Component/BecomeAffiliate/AffiliateProgram'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const FantasyRefLeaderboard = Loadable({
    loader: () => import('../Component/FantasyRefLeaderboard/FantasyRefLeaderboard'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const FantasyLeagueLeaderboard = Loadable({
    loader: () => import('../Component/FantasyRefLeaderboard/FantasyLeagueLeaderboard'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const LBLeaguePoints = Loadable({
    loader: () => import('../Component/FantasyRefLeaderboard/LBLeaguePoints'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const LBAllPrizes = Loadable({
    loader: () => import('../Component/FantasyRefLeaderboard/LBAllPrizes'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const FeedbackQA = Loadable({
    loader: () => {
        if (Utilities.getMasterData().a_coin)
            return import('../Component/CoinsModule/FeedbackQA')
        else
            return import('../views/PageNotFound/PageNoFound')
    },
    delay: 0,
    loading: () => LoadingComponent(true)
});
const AboutUs = Loadable({
    loader: () => import('Component/StaticPages/AboutUs'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const TermsCondition = Loadable({
    loader: () => import('Component/StaticPages/TermsCondition'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const FAQ = Loadable({
    loader: () => import('Component/StaticPages/FAQ'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const PrivacyPolicy = Loadable({
    loader: () => import('Component/StaticPages/PrivacyPolicy'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const Legality = Loadable({
    loader: () => import('Component/StaticPages/Legality'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const RulesScoring = Loadable({
    loader: () => import('Component/StaticPages/RulesScoring'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const RefundPolicy = Loadable({
    loader: () => import('Component/StaticPages/RefundPolicy'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const HowToPlay = Loadable({
    loader: () => import('Component/StaticPages/HowToPlay'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const HowItWorks = Loadable({
    loader: () => import('Component/StaticPages/HowItWorks'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const Offers = Loadable({
    loader: () => import('Component/StaticPages/Offers'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const ContactUs = Loadable({
    loader: () => import('Component/StaticPages/ContactUs'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const DeleteAccount = Loadable({
    loader: () => import('Component/StaticPages/DeleteAccount'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const Feed = Loadable({
    loader: () => import('Component/Feed/Feed'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const EarnCoins = Loadable({
    loader: () => {
        if (Utilities.getMasterData().a_coin)
            return import('Component/CoinsModule/EarnCoins')
        else
            return import('views/PageNotFound/PageNoFound')
    },
    delay: 0,
    loading: () => LoadingComponent(true)
});

const SportsHub = Loadable({
    loader: () => {
        if (Utilities.getMasterData().sports_hub && Utilities.getMasterData().sports_hub.length > 2)
            return import('Component/SportsHub/SportsHub')
        else
            return import('views/PageNotFound/PageNoFound')
    },
    delay: 0,
    loading: ()=> LoadingComponent(true)
});
const Notification = Loadable({
    loader: () => {
            return import('views/Notification')
    },
    delay: 0,
    loading: ()=> LoadingComponent(true)
});
const ReferFriendStandard = Loadable({
    loader: () => {
            return import('views/ReferFriendStandard')
    },
    delay: 0,
    loading: ()=> LoadingComponent(true)
});
const ReferalLeaderBoard = Loadable({
    loader: () => {
            return import('views/ReferalLeaderBoard')
    },
    delay: 0,
    loading: ()=> LoadingComponent(true)
});
const BuyCoins = Loadable({
    loader: () => {
            return import('Component/Finance/BuyCoins')
    },
    delay: 0,
    loading: ()=> LoadingComponent(true)
});
const MobileLogin = Loadable({
    loader: () => {
        return import('Component/OnBoarding/MobileFlow/MobileLogin')
    },
    delay: 0,
    loading: LoadingComponent
});
const VerifyMobile = Loadable({
    loader: () => {
        return import('Component/OnBoarding/MobileFlow/VerifyMobile')
    },
    delay: 0,
    loading: LoadingComponent
});
const EmailLogin = Loadable({
    loader: () => {
        return import('Component/OnBoarding/EmailFlow/EmailLogin')
    },
    delay: 0,
    loading: LoadingComponent
});
const VerifyEmail = Loadable({
    loader: () => {
        return import('Component/OnBoarding/EmailFlow/VerifyEmail')
    },
    delay: 0,
    loading: LoadingComponent
});
const CreateNewAccount = Loadable({
    loader: () => {
        return import('Component/OnBoarding/EmailFlow/CreateNewAccount')
    },
    delay: 0,
    loading: LoadingComponent
});
const CreateAccount = Loadable({
    loader: () => {
        return import('Component/OnBoarding/EmailFlow/CreateAccount')
    },
    delay: 0,
    loading: LoadingComponent
});
const EnterPassword = Loadable({
    loader: () => {
        return import('Component/OnBoarding/EmailFlow/EnterPassword')
    },
    delay: 0,
    loading: LoadingComponent
});
const ChangePassword = Loadable({
    loader: () => {
        return import('Component/OnBoarding/EmailFlow/ChangePassword')
    },
    delay: 0,
    loading: LoadingComponent
});
const ForgotEmailPassword = Loadable({
    loader: () => {
        return import('Component/OnBoarding/EmailFlow/ForgotEmailPassword')
    },
    delay: 0,
    loading: LoadingComponent
});
const ResetPassword = Loadable({
    loader: () => {
        return import('Component/OnBoarding/EmailFlow/ResetPassword')
    },
    delay: 0,
    loading: LoadingComponent
});
const PickMobileNo = Loadable({
    loader: () => {
        return import('Component/OnBoarding/MobileFlow/PickMobileNo')
    },
    delay: 0,
    loading: LoadingComponent
});
const UpdateMobileNo = Loadable({
    loader: () => {
        return import('Component/OnBoarding/EmailFlow/UpdateMobileNo')
    },
    delay: 0,
    loading: LoadingComponent
});
 
const SelfExclusion = Loadable({
    loader: () => {
            return import('views/SelfExclusion')
    },
    delay: 0,
    loading: ()=> LoadingComponent(true)
});
const PredictionLobby = Loadable({
    loader: () => {
        return import('Component/PredictionModule/PredictionLobby')
    },
    delay: 0,
    loading: LoadingComponent
});
const MyPrediction = Loadable({
    loader: () => {
        return import('Component/PredictionModule/MyPredictions')
    },
    delay: 0,
    loading: LoadingComponent
});

const PredictionParticipants = Loadable({
    loader: () => {
        if (Utilities.getMasterData().a_coin)
            return import('../Component/PredictionModule/PredictionParticipants')
        else
            return import('../views/PageNotFound/PageNoFound')
    },
    delay: 0,
    loading: () => LoadingComponent(true)
});

const OpenPredictorFPPLobby = Loadable({
    loader: () => {
        return import('Component/OpenPredictorFPPModule/OpenPredictorFPPLobby')
    },
    delay: 0,
    loading: LoadingComponent
});

const MyFPPOpenPredictors = Loadable({
    loader: () => {
        return import('Component/OpenPredictorFPPModule/MyFPPOpenPredictors')
    },
    delay: 0,
    loading: LoadingComponent
});

const OpenPredictionFPPLeaderboard = Loadable({
    loader: () => {
        return import('Component/OpenPredictorFPPModule/OpenPredictionFPPLeaderboard')
    },
    delay: 0,
    loading: LoadingComponent
});
const OpenPredictorLobby = Loadable({
    loader: () => {
        return import('Component/OpenPredictorModule/OpenPredictorLobby')
    },
    delay: 0,
    loading: LoadingComponent
});

const MyOpenPredictors = Loadable({
    loader: () => {
        return import('Component/OpenPredictorModule/MyOpenPredictors')
    },
    delay: 0,
    loading: LoadingComponent
});
const LiveFantasyLobby = Loadable({
    loader: () => {
        return import('Component/LiveFantasy/LiveFantasyLobby')
    },
    delay: 0,
    loading: LoadingComponent
});
const LFMycontest = Loadable({
    loader: () => {
        return import('Component/LiveFantasy/LFMycontest')
    },
    delay: 0,
    loading: LoadingComponent
});
const StockLobby = Loadable({
    loader: () => {
        return import('Component/StockFantasy/StockLobby')
    },
    delay: 0,
    loading: LoadingComponent
});
const StockMyContest = Loadable({
    loader: () => {
        return import('Component/StockFantasy/StockMyContest')
    },
    delay: 0,
    loading: LoadingComponent
});
const LSFLobby = Loadable({
    loader: () => {
        return import('Component/LiveStockFantasy/LSFLobby')
    },
    delay: 0,
    loading: LoadingComponent
});
const LSFMyContest = Loadable({
    loader: () => {
        return import('Component/LiveStockFantasy/LSFMyContest')
    },
    delay: 0,
    loading: LoadingComponent
});
const StockLobbyEquity = Loadable({
    loader: () => {
        return import('Component/StockFantasyEquity/StockLobbyEquity')
    },
    delay: 0,
    loading: LoadingComponent
});
const PTLobby = Loadable({
    loader: () => {
        return import('Component/PickemTournament/PTLobby')
    },
    delay: 0,
    loading: LoadingComponent
});
const PTMyContest = Loadable({
    loader: () => {
        return import('Component/PickemTournament/PTMyContest')
    },
    delay: 0,
    loading: LoadingComponent
});
const OpinionLobby = Loadable({
    loader: () => {
        return import('OpinionTrade/View/Lobby')
    },
    delay: 0,
    loading: LoadingComponent
});
const OpinionMyContest = Loadable({
    loader: () => {
        return import('OpinionTrade/View/ViewCompletedEntries/ViewCompletedEntries')
    },
    delay: 0,
    loading: LoadingComponent
});
const FixtureDetails = Loadable({
    loader: () => {
        return import('OpinionTrade/View/FixtureDetails/FixtureDetails')
    },
    delay: 0,
    loading: LoadingComponent
});
const QuestionDetails = Loadable({
    loader: () => {
        return import('OpinionTrade/View/QuestionDetails/QuestionDetails')
    },
    delay: 0,
    loading: LoadingComponent
});
const Event = Loadable({
    loader: () => {
        return import('OpinionTrade/View/Event')
    },
    delay: 0,
    loading: LoadingComponent
});
const PFLobby = Loadable({
    loader: () => {
        return import('Component/PickFantasy/PFLobby')
    },
    delay: 0,
    loading: LoadingComponent
});
const PFMyContest = Loadable({
    loader: () => {
        return import('Component/PickFantasy/PFMyContest')
    },
    delay: 0,
    loading: LoadingComponent
});
const LQLobby = Loadable({
    loader: () => {
        return import('LiveQuiz/LQLobby')
    },
    delay: 0,
    loading: LoadingComponent
});
const SPLobby = Loadable({
    loader: () => {
        return import('Component/StockPrediction/SPLobby')
    },
    delay: 0,
    loading: LoadingComponent
});
const SPMyContest = Loadable({
    loader: () => {
        return import('Component/StockPrediction/SPMyContest')
    },
    delay: 0,
    loading: LoadingComponent
});
const PTCompletedList = Loadable({
    loader: () => {
        return import('Component/PickemTournament/PTCompletedList')
    },
    delay: 0,
    loading: LoadingComponent
});
const LQMyContest = Loadable({
    loader: () => {
        return import('LiveQuiz/LQMyContest')
    },
    delay: 0,
    loading: LoadingComponent
});
const PTTourDetail = Loadable({
    loader: () => {
        return import('Component/PickemTournament/PTTourDetail')
    },
    delay: 0,
    loading: LoadingComponent
});
const LQContestList = Loadable({
    loader: () => {
        return import('LiveQuiz/LQContestList')
    },
    delay: 0,
    loading: LoadingComponent
});
const PTCreateTournaments = Loadable({
    loader: () => {
        return import('Component/PickemTournament/PTCreateTournaments')
    },
    delay: 0,
    loading: LoadingComponent
});
const LiveQuizScreen = Loadable({
    loader: () => {
        return import('LiveQuiz/LiveQuizScreen')
    },
    delay: 0,
    loading: LoadingComponent
});
const LiveQuizResult = Loadable({
    loader: () => {
        return import('LiveQuiz/LiveQuizResult')
    },
    delay: 0,
    loading: LoadingComponent
});
const LQLeaderboard = Loadable({
    loader: () => {
        return import('LiveQuiz/LQLeaderboard')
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
const SLLobby = Loadable({
    loader: () => {
        return import('SeasonLong/SLLobby')
    },
    delay: 0,
    loading: LoadingComponent
});
const CasualGamesLobby = Loadable({
    loader: () => {
        return import('Component/CasualGames/CasualGamesLobby')
    },
    delay: 0,
    loading: LoadingComponent
});
const CSGameFrame = Loadable({
    loader: () => {
        return import('Component/CasualGames/CSGameFrame/CSGameFrame')
    },
    delay: 0,
    loading: LoadingComponent
});

const WhyPrivateContest = Loadable({
    loader: () => {
        return import('views/PrivateContest/WhyPrivateContest')
    },
    delay: 0,
    loading: LoadingComponent
});
const PrivateContestParent = Loadable({
    loader: () => {
        return import('views/PrivateContest/PrivateContestParent')
    },
    delay: 0,
    loading: LoadingComponent
});
const SharePrivateContest = Loadable({
    loader: () => {
        return import('views/PrivateContest/SharePrivateContest')
    },
    delay: 0,
    loading: LoadingComponent
});

const HaveALeagueCodeClass = Loadable({
    loader: () => {
        return import('../views/HaveALeagueCodeClass')
    },
    delay: 0,
    loading: LoadingComponent
});
const GroupChat = Loadable({
    loader: () => {
        return import('../views/PrivateContest/GroupChat')
    },
    delay: 0,
    loading: LoadingComponent
});


const LatestNews = Loadable({
    loader: () => import('views/NewsManagement/LatestNews'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const LatestDetail = Loadable({
    loader: () => import('views/NewsManagement/NewsDetails'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const HowToPlayNew = Loadable({
    loader: () => import('views/HowToPlayNew/DFSHowToPlay'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const HowToPlayNewDFSTour = Loadable({
    loader: () => import('views/HowToPlayNew/DFSTourHTP'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const HowToPlayNewPickemTour = Loadable({
    loader: () => import('views/HowToPlayNew/PickemTourHTP'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const Merchandise = Loadable({
    loader: () => import('views/Merchandise/Merchandise'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const DownloadAppPage = Loadable({
    loader: () => import('Component/StaticPages/DownloadAppPage'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const FantasyRules = Loadable({
    loader: () => import('Component/StaticPages/FantasyRules'),
    delay: 0,
    loading: () => LoadingComponent(true)
});

const PolyMarketLobby = Loadable({
    loader: () => {
        return import('PolyMarket/PolyMarketLobby')
    },
    delay: 0,
    loading: LoadingComponent
});

const StaggeredDiscountBonus = Loadable({
    loader: () => import('Component/Finance/StaggeredDiscountBonus'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const Invoice = Loadable({
    loader: () => import('Component/Finance/Invoice'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const DepositeDetails = Loadable({
    loader: () => import('Component/Finance/DepositeDetails'),
    delay: 0,
    loading: () => LoadingComponent(true)
});
const DiscountPointAwarded = Loadable({
    loader: () => import('Component/CustomComponent/DiscountPointAwarded'),
    delay: 0,
    loading: () => LoadingComponent(true)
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
            path: "/leaderboard",
            name: "leaderboard",
            Component: LeaderboardWrap,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: Constants.SELECTED_GAMET == Constants.GameType.OpenPredLead ? false : true,
            is_public: false,
            HeaderOption: {
                ...HeaderOption,
                title: AppLabels.LEADERBOARD,
            }
        },
        {
            path: "/earn-coins",
            name: "earn-coins",
            Component: EarnCoins,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            is_public: false,
            className: 'pt0',
            HideCustomHeader: true,
            isResponsive:true,
            className:'bg-texture',
            paddingHandle : true,
            HeaderOption: {
                ...HeaderOption,
                title: AppLabels.HOW_TO_EARN,
                notification: true,
                back: true
            }
        },
        {
            path: "/my-profile",
            name: "my-profile",
            Component: Profile,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            is_public: false,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption,
            }
        },
        {
            path: "/verify-account",
            name: "verify-account",
            Component: VerifyAccount,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            is_public: false,
            isResponsive: true,
            className:'bg-texture',
            HeaderOption: {
                ...HeaderOption,
            }
        },
        {
            path: "/pan-verification",
            name: "pan-verification",
            Component: PanVerification,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            is_public: false,
            isResponsive: true,
            className:'bg-texture',
            HeaderOption: {
                ...HeaderOption,
            }
        },
        {
            path: "/bank-verification",
            name: "bank-verification",
            Component: BankVerification,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            is_public: false,
            isResponsive: true,
            className:'bg-texture',
            HeaderOption: {
                ...HeaderOption,
            }
        },
        {
            path: "/aadhar-verification",
            name: "aadhar-verification",
            Component: AadharVerification,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            is_public: false,
            isResponsive: true,
            className:'bg-texture',
            HeaderOption: {
                ...HeaderOption,
            }
        },
        {
            path: "/edit-profile",
            name: "edit-profile",
            Component: ProfileEdit,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            is_public: false,
            isResponsive: true,
            className:'bg-texture',
            HeaderOption: {
                ...HeaderOption,
            }
        },
        {
            path: "/my-wallet",
            name: "my-wallet",
            Component: MyWallet,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            is_public: false,
            isResponsive: true,
            className:'bg-texture',
            HeaderOption: {
                ...HeaderOption,
            }
        },
        {
            path: "/add-funds",
            name: "add-funds",
            Component: AddFunds,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            is_public: false,
            isResponsive: true,
            className:'bg-texture bg-white',
            HeaderOption: {
                ...HeaderOption,
                back: true,
               title: AppLabels.ADD_CASH,
               showBal: Constants.OnlyCoinsFlow == 0,
               notification: false,
            }
        },
        {
            path: "/payment-method",
            name: "payment-method",
            Component: PaymentMethod,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            is_public: false,
            isResponsive: true,
            className:'bg-texture',
            HeaderOption: {
                ...HeaderOption,
            }
        },
        {
            path: "/transactions",
            name: "transactions",
            Component: Transaction,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            is_public: false,
            isResponsive: true,
            className:'bg-texture',
            HeaderOption: {
                ...HeaderOption,
            }
        },
        {
            path: "/rewards",
            name: "rewards",
            Component: Reward,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            is_public: false,
            isResponsive: true,
            className:'bg-texture',
            paddingHandle : true,
            HeaderOption: {
                ...HeaderOption,
            }
        },
        {
            path: "/withdraw",
            name: "withdraw",
            Component: Withdraw,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            is_public: false,
            isResponsive: true,
            className:'bg-texture',
            HeaderOption: {
                ...HeaderOption,
            }
        },
        {
            path: "/tds-dashboard",
            name: "tds-dashboard",
            Component: TDSDashboard,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            is_public: false,
            isResponsive: true,
            className:'bg-texture',
            HeaderOption: {
                ...HeaderOption,
            }
        },
        {
            path: "/edit-referral-code",
            name: "edit-referral-code",
            Component: EditReferralCode,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            is_public: false,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption,
            }
        },
        {
            path: "/experience-points",
            name: "experience-points",
            Component: XPPoints,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            is_public: false,
            isResponsive: true,
            className:'bg-texture',
            HeaderOption: {
                ...HeaderOption,
            }
        },
        {
            path: "/feedback",
            name: "feedback",
            Component: FeedbackQA,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            is_public: false,
            isResponsive: true,
            className:'bg-texture',
            HeaderOption: {
                ...HeaderOption,
            }
        },
        {
            path: "/affiliate-request",
            name: "affiliate-request",
            Component: AffiliateRequest,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            is_public: false,
            isResponsive: true,
            className:'bg-texture',
            HeaderOption: {
                ...HeaderOption,
                back:true
            }
        },
        {
            path: "/affiliate-program",
            name: "affiliate-program",
            Component: AffiliateProgram,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            is_public: false,
            isResponsive: true,
            className:'bg-texture',
            HeaderOption: {
                ...HeaderOption,
                back:true
            }
        },
        {
            path: "/global-leaderboard",
            name: "global-leaderboard",
            Component: FantasyRefLeaderboard,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            isResponsive: true,
            is_public: false,
            className:'bg-texture',
            HeaderOption: {
                ...HeaderOption,
            }
        },
        {
            path: "/league-leaderboard/:lbid/:status/:lname",
            name: "league-leaderboard",
            Component: FantasyLeagueLeaderboard,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            isResponsive: true,
            is_public: false,
            className:'bg-texture',
            HeaderOption: {
                ...HeaderOption,
            }
        },
        {
            path: "/leaderboard-details/:history_id/:u_name",
            name: "leaderboard-details",
            Component: LBLeaguePoints,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            isResponsive: true,
            is_public: false,
            className:'bg-texture',
            HeaderOption: {
                ...HeaderOption,
            }
        },
        {
            path: "/all-prizes",
            name: "all-prizes",
            Component: LBAllPrizes,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            isResponsive: true,
            className:'bg-texture',
            HeaderOption: {
                ...HeaderOption,
            }
        },
        {
            path: "/about-us",
            name: "about-us",
            Component: AboutUs,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption,
            }
        },
        {
            path: "/terms-condition",
            name: "terms-condition",
            Component: TermsCondition,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption,
            }
        },
        {
            path: "/faq",
            name: "faq",
            Component: FAQ,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption,
            }
        },
        {
            path: "/privacy-policy",
            name: "privacy-policy",
            Component: PrivacyPolicy,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption,
            }
        },
        {
            path: "/legality",
            name: "legality",
            Component: Legality,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption,
            }
        },
        {
            path: "/rules-and-scoring",
            name: "/ules-and-scoring",
            Component: RulesScoring,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption,
            }
        },
        {
            path: "/refund-policy",
            name: "refund-policy",
            Component: RefundPolicy,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption,
            }
        },
        {
            path: "/how-to-play",
            name: "how-to-play",
            Component: HowToPlay,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption,
            }
        },
        {
            path: "/how-it-works",
            name: "how-it-works",
            Component: HowItWorks,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption,
            }
        },
        {
            path: "/offers",
            name: "offers",
            Component: Offers,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption,
            }
        },
        {
            path: "/contact-us",
            name: "contact-us",
            Component: ContactUs,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption,
            }
        },
        {
            path: "/delete-account",
            name: "delete-account",
            Component: DeleteAccount,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            is_public: false,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption,
            }
        },
        {
            path: "/feed",
            name: ['sports-hub', 'earn-coins'],
            Component: Feed,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            isResponsive: true,
            is_public: false,
        },
        {
            path: "/notification",
            name: "notification",
            Component: Notification,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            is_public: false,
            className:'bg-texture',
            isResponsive:true
        },
        {
            path: "/refer-friend",
            name: "refer-friend",
            Component: ReferFriendStandard,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            isResponsive: true,
            is_public: false,
        },
        {
            path: "/refer-friend-leaderboard",
            name: "ReferalLeaderBoard",
            Component: ReferalLeaderBoard,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            is_public: false
        },
        {
            path: "/buy-coins",
            name: "BuyCoins",
            Component: BuyCoins,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            is_public: false,
            isResponsive: true,
            className:'bg-texture',
            paddingHandle : true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/self-exclusion",
            name: "SelfExclusion",
            Component: SelfExclusion,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            is_public: false,
            isResponsive: true,
            className:'bg-texture',
            HeaderOption: {
                ...HeaderOption,
            }
        },
        {
            path: "/sports-hub",
            name: ['sports-hub', 'earn-coins'],
            Component: SportsHub,
            isResponsive: true,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            iswhite: true,
             HeaderOption: {
                ...HeaderOption,
                isProfile : true,
                isWallet : true,
                notification : true
            }
        },
        {
            path: "/more",
            name: "more",
            Component: More,
            exact: true,
            hideHeader: false, 
            HideCustomHeader: false,
            hideSports: true,
            hideSubheader:true,
            is_public: true,
            isResponsive: true,
            className:'bg-texture',
            HeaderOption: {
                ...HeaderOption,
                title: AppLabels.MORE,
                close: false,
                notification: false,
            }
        },
        {
            path: "/UNSAFE_signup",
            name: "signup",
            Component: (Utilities.getMasterData().login_flow == '1' || Utilities.getMasterData().login_flow == '2') ? EmailLogin : MobileLogin,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            IsthirdParty: true,
            isResponsive: true,
            isOnboarding: true,
            iswhite: true
        },
        {
            path: "/UNSAFE_verify",
            name: "verify",
            Component: (Utilities.getMasterData().login_flow == '1' || Utilities.getMasterData().login_flow == '2') ? VerifyEmail : VerifyMobile,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            IsthirdParty: true,
            isResponsive: true,
            isOnboarding: true,
            iswhite: true
        },
        {
            path: "/UNSAFE_create-account",
            name: "create-account",
            Component: (Utilities.getMasterData().login_flow == '1'?CreateAccount:CreateNewAccount),
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            IsthirdParty: true,
            isResponsive: true,
            isOnboarding: true,
            iswhite: true
        },
        {
            path: "/UNSAFE_password",
            name: "password",
            Component: EnterPassword,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            IsthirdParty: true,
            isResponsive: true,
            isOnboarding: true,
            iswhite: true
        },
        {
            path: "/change-password",
            name: "change-password",
            Component: ChangePassword,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            IsthirdParty: true,
            isResponsive: true,
            isOnboarding: true,
            iswhite: true
        },
        {
            path: "/UNSAFE_enter-email",
            name: "enter-email",
            Component: ForgotEmailPassword,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            IsthirdParty: true,
            isResponsive: true,
            isOnboarding: true,
            iswhite: true
        },
        {
            path: "/UNSAFE_forgot-password",
            name: "forgot-password",
            Component: ResetPassword,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            IsthirdParty: true,
            isResponsive: true,
            isOnboarding: true,
            iswhite: true
        },
        {
            path: "/UNSAFE_pick-mobile",
            name: "pick-mobile",
            Component: (Utilities.getMasterData().login_flow == '1' || Utilities.getMasterData().login_flow == '2') ? UpdateMobileNo : PickMobileNo,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            IsthirdParty: true,
            isResponsive: true,
            isOnboarding: true,
            iswhite: true
        },
        {
            path:"/:sportsId/leaderboard",
            name: "leaderboard",
            Component: LeaderBoard,
            exact: true,
            className:'web-container bg-texture',
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: false,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path:"/team-comparison",
            name: "teamComparison",
            Component: TeamComparison,
            exact: true,
            className:'bg-texture Compare-Team-container',
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: false,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/lobby/props-fantasy",
            name: "lobby",
            Component: PropsLobby,
            exact: true,
            isResponsive: true,
            isSpotLight: true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/my-contests/props-fantasy",
            name: "my-contests",
            Component: PropsMyContest,
            exact: true,
            isResponsive: true,
            is_public: false,
            HeaderOption: {
                ...HeaderOption
            }
        },

        {
            path: "/lobby/prediction",
            name: "lobby",
            Component: PredictionLobby,
            exact: true,
            className: 'sport-pred-lobby bg-texture',
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption,
                title: AppLabels.PREDICT_WIN_ONLY,
                infoPredL: true
            }
        },
        {
            path: "/my-contests/prediction",
            name: "my-contests",
            Component: MyPrediction,
            exact: true,
            hideHeader: true,
            is_public: false,
            isResponsive: true,
            className:'bg-texture',
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/:sportsId/prediction/participants/:prediction_master_id",
            name: "my-participants",
            Component: PredictionParticipants,
            exact: true,
            hideSports:true,
            is_public: false,
            isResponsive: true,
            hideSubheader:true,
            className:'bg-texture',
            HeaderOption: {
                ...HeaderOption
            }
        },

        {
            path: "/lobby/open-predictor-prize",
            name: "lobby",
            Component: OpenPredictorFPPLobby,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/my-contests/open-predictor-prize",
            name: "my-contests",
            Component: MyFPPOpenPredictors,
            exact: true,
            hideHeader: true,
            hideSports: true,
            is_public: false,
            HeaderOption: {
                ...HeaderOption,
                title: AppLabels.MY_CONTEST,
                filter: true
            }
        },
        {
            path: "/lobby/open-predictor-pool",
            name: "lobby",
            Component: OpenPredictorLobby,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            className: 'sport-pred-lobby',
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/my-contests/open-predictor-pool",
            name: "my-contests",
            Component: MyOpenPredictors,
            exact: true,
            hideHeader: true,
            hideSports: true,
            hideSubheader:true,
            is_public: false,
            HeaderOption: {
                ...HeaderOption,
                title: AppLabels.MY_CONTEST,
                filter: true
            }
        },
        {
            path: "/lobby/live-fantasy",
            name: "lobby",
            Component: LiveFantasyLobby,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/my-contests/live-fantasy",
            name: "my-contests",
            Component: LFMycontest,
            exact: true,
            hideHeader: true, 
            hideSports: true,
            hideSubheader:true,
            is_public: false,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/lobby/stock-fantasy",
            name: "lobby",
            Component: StockLobby,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/my-contests/stock-fantasy",
            name: "my-contests",
            Component: StockMyContest,
            exact: true,
            hideHeader: true, 
            hideSports: true,
            hideSubheader:true,
            is_public: false,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/lobby/live-stock-fantasy",
            name: "lobby",
            Component: LSFLobby,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HeaderOption: {
                ...HeaderOption,
                filter: true
            }
        },
        {
            path: "/my-contests/live-stock-fantasy",
            name: "my-contests",
            Component: LSFMyContest,
            exact: true,
            hideHeader: true, 
            hideSports: true,
            hideSubheader:true,
            is_public: false,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/lobby/stock-equity-fantasy",
            name: "lobby",
            Component: StockLobbyEquity,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/my-contests/stock-equity-fantasy",
            name: "my-contests",
            Component: StockMyContest,
            exact: true,
            hideHeader: true,
            hideSports: true,
            hideSubheader:true,
            is_public: false,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/lobby/pickem-tournament",
            name: "lobby",
            Component: PTLobby,
            exact: true,
            isResponsive: true,
            isSpotLight: true,
            HeaderOption: {
                ...HeaderOption,
                filter: true
            }
        },
        {
            path: "/my-contests/pickem-tournament",
            name: "my-contests",
            Component: PTMyContest,
            exact: true,
            hideHeader: true, 
            is_public: false,
            isResponsive: true,
            className:'bg-texture',
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/lobby/opinion-trade",
            name: "lobby",
            Component: OpinionLobby,
            exact: true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/my-contests/opinion-trade",
            name: "my-contests",
            Component: OpinionMyContest,
            exact: true,
            hideHeader: true, 
            is_public: false,
            hideSports: true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption
                
            }
        },
        {
            path: "/question-details/:fixture_name/:question_id",
            name: "question-details",
            Component: QuestionDetails,
            exact: true,
            hideHeader: true, 
            is_public: false,
            hideSports: true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption
                
            }
        },
        {
            path: "/question-details/:fixture_name/:question_id",
            name: "fixture-details",
            Component: QuestionDetails,
            exact: true,
            is_public: false,
            hideSports: true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption
                
            }
        },
        {
            path: "/fixture-details/:fixture_name/:fixture_id",
            name: "fixture-details",
            Component: FixtureDetails,
            exact: true,
            is_public: false,
            hideSports: true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption
                
            }
        },
        {
            path: "/event/:fixture_name/:question_id",
            name: "fixture-details",
            Component: Event,
            exact: true,
            is_public: false,
            hideSports: true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption
                
            }
        },
        {
            path: "/lobby/picks-fantasy",
            name: "lobby",
            Component: PFLobby,
            exact: true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/my-contests/picks-fantasy",
            name: "my-contests",
            Component: PFMyContest,
            exact: true,
            hideHeader: true,
            is_public: false,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/lobby/stock-prediction",
            name: "lobby",
            Component: SPLobby,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/my-contests/stock-prediction",
            name: "my-contests",
            Component: SPMyContest,
            exact: true,
            hideHeader: true,
            hideSports: true,
            hideSubheader:true,
            is_public: false,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/my-contests/live-quiz",
            name: "lobby",
            Component: LQMyContest,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            is_public: false,
            HeaderOption: {
                ...HeaderOption,
                title: 'My Quiz Contests',
                MLogo: false,
            }
        },
        {
            path: "/live-quiz-contests",
            Component: LQContestList,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            is_public: true,
            iswhite: true,
            HeaderOption: {
                ...HeaderOption,
                back: true,
                notification: false
            }
        },
        {
            path: "/live-quiz-leaderboard/:contest_id",
            Component: LQLeaderboard,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            is_public: false,
            HideCustomHeader: true,
            HeaderOption: {
                ...HeaderOption,
                title: 'Leaderboard',
                MLogo: false,
                back: true,
                notification: false
            }
        },
        {
            path: "/live-quiz/:quiz_id/:user_team_id",
            Component: LiveQuizScreen,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            is_public: false,
            HideCustomHeader: true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/live-quiz-result/:result_type/:user_team_id", 
            Component: LiveQuizResult,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            is_public: false,
            HideCustomHeader: true,
            className: 'live-quiz-result',
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/live-quiz-contest/:contest_unique_id",
            Component: Contest,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            is_public: true,
            HideCustomHeader: true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/:sportsId/pickem/detail/:tourId",
            name: "PTTourDetail",
            Component: PTTourDetail,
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
            path: "/lobby/live-quiz",
            name: "lobby",
            Component: LQLobby,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            iswhite: true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/:sportsId/pickem-tournament-completed-list",
            name: "PTCompletedList",
            Component: PTCompletedList,
            exact: true,
            hideHeader: true,
            hideSports: true,
            hideSubheader:true,
            is_public: false,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption,
                title: AppLabels.COMPLETED_PT_TOUR,
                notification: false,
                back: true
            }
        },
        {
            path: "/pickem-tournament-create",
            name: "PTCreateTournaments",
            Component: PTCreateTournaments,
            exact: true,
            hideHeader: true, 
            hideSports: true,
            hideSubheader:true,
            is_public: false,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption,
                title: 'Private Tournament',
                notification: false,
                back: true
            }
        },
        {
            path: "/lobby/season-long",
            name: "sllobby",
            Component: SLLobby,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            hideHeader: true,
            iswhite: true,
            is_public: true,
            IsthirdParty:true,
            IsthirdPartyFull:true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/lobby/casual",
            name: "lobby",
            Component: CasualGamesLobby,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/casual-game",
            name: "casual-game",
            Component: CSGameFrame,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            IsthirdParty:true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/:sportsId/:collection_master_id/:fixterDetail/private-contest-banner",
            name: "WhyPrivateContest",
            Component: WhyPrivateContest,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            isResponsive: true,
            className: 'pt0-r',
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/:sportsId/:collection_master_id/:fixterDetail/private-contest",
            name: "PrivateContestParent",
            Component: PrivateContestParent,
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
            path: "/share-private-contest",
            name: "SharePrivateContest",
            Component: SharePrivateContest,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            isResponsive: true,
            className: 'pt0-r',
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/:sportsId/pickem/detail/:tourId/league",
            name: "PTTourDetail",
            Component: PTTourDetail,
            exact: true,
            hideHeader: true,
            HideCustomHeader: true,
            hideSports: true,
            hideSubheader:true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption,
                back : true
            }
        },
        {
            path: "/private-contest",
            name: "HaveALeagueCodeClass",
            Component: HaveALeagueCodeClass,
            exact: true,
            hideHeader: true,
            HideCustomHeader: true,
            hideSports: true,
            hideSubheader:true,
            is_public: false,
            isResponsive: true,
            className: 'bg-texture ',
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/group-chat/:groupId",
            name: "GroupChat",
            Component: GroupChat,
            exact: true,
            hideHeader: true,
            HideCustomHeader: true,
            hideSports: true,
            hideSubheader:true,
            is_public: true,
            isResponsive: true,
            className: 'bg-texture chat-container',
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: "/latest-news/news-detail/:newsId",
            name: "LatestDetail",
            Component: LatestDetail,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            isResponsive: true,
            HeaderOption: {
                        ...HeaderOption,
                        title: CommonLabels.LATEST_NEWS,
                        close: false,
                        notification: false,
                        back: true,
                    }
        },
        {
            path: "/latest-news",
            name: "LatestNews",
            Component: LatestNews,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            isResponsive: true,
            HeaderOption: {
                        ...HeaderOption,
                        title: CommonLabels.LATEST_NEWS,
                        close: false,
                        notification: false,
                        back: true
                    }
        },        
        {
            path: "/htp-dfs",
            name: "HowToPlayNew",
            Component: HowToPlayNew,
            exact: true,
            hideHeader: true,
            HideCustomHeader: true,
            hideSports: true,
            hideSubheader:true,
            is_public: true,
            isResponsive: true,
            className: 'bg-texture',
            HeaderOption: {
                        ...HeaderOption,
                        title: AppLabels.HOW_TO_PLAY_FREE,
                        close: false,
                        notification: false,
                        back: true
                    }
        },        
        {
            path: "/htp-dfs-tournament",
            name: "HowToPlayNewDFSTour",
            Component: HowToPlayNewDFSTour,
            exact: true,
            hideHeader: true,
            HideCustomHeader: true,
            hideSports: true,
            hideSubheader:true,
            is_public: true,
            isResponsive: true,
            className: 'bg-texture',
            HeaderOption: {
                        ...HeaderOption,
                        title: AppLabels.HOW_TO_PLAY_FREE,
                        close: false,
                        notification: false,
                        back: true
                    }
        },        
        {
            path: "/htp-pickem-tournament",
            name: "HowToPlayNewPickemTour",
            Component: HowToPlayNewPickemTour,
            exact: true,
            hideHeader: true,
            HideCustomHeader: true,
            hideSports: true,
            hideSubheader:true,
            is_public: true,
            isResponsive: true,
            className: 'bg-texture',
            HeaderOption: {
                        ...HeaderOption,
                        title: AppLabels.HOW_TO_PLAY_FREE,
                        close: false,
                        notification: false,
                        back: true
                    }
        },        
        {
            path: "/merchandise",
            name: "Merchandise",
            Component: Merchandise,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            is_public: true,
            isResponsive: true,
            className: 'bg-texture',
            HeaderOption: {
                        ...HeaderOption,
                        title: "Merchandise Winnings",
                        close: false,
                        notification: true,
                        back: true
                    }
        },        
        {
            path: "/app",
            name: "DownloadAppPage",
            Component: DownloadAppPage,
            exact: true,
            hideHeader: false, 
            HideCustomHeader: false,
            hideSports: true,
            hideSubheader:true,
            is_public: true,
            isResponsive: true,
            className: 'bg-texture',
            HeaderOption: {
                title: AL.DOWNLOAD_APP,
                back: true
            }
        },        
        {
            path: "/fantasy-rules",
            name: "FantasyRules",
            Component: FantasyRules,
            exact: true,
            hideHeader: false, 
            HideCustomHeader: false,
            hideSubheader:true,
            is_public: true,
            isResponsive: true,
            sportsTabColor : true,
            className: 'bg-texture',
            HeaderOption: {
                back: true,
                PTCIcon : true
            }
        },        
        {
            path: `/lobby/${Constants.POLYMARKET_PATHNAME}`,
            name: "PolyMarketLobby",
            Component: PolyMarketLobby,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            hideHeader: true,
            iswhite: true,
            is_public: true,
            IsthirdParty:true,
            IsthirdPartyFull:true,
            isResponsive: true,
            HeaderOption: {
                ...HeaderOption
            }
        },
        {
            path: '/staggered-discount-bonus',
            name: "StaggeredDiscountBonus",
            Component: StaggeredDiscountBonus,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            is_public: false,
            isResponsive: true,
            HeaderOption: {
                back: true,
                title: <Trans>Staggered Discount Bonus</Trans>
            }
        },
        {
            path: '/deposite-details',
            name: "DepositeDetails",
            Component: DepositeDetails,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            is_public: false,
            isResponsive: true,
            HeaderOption: {
                back: true,
                title: <Trans>Deposite Details</Trans>
            }
        },
        {
            path: "/user-invoice",
            name: "Invoice",
            Component: Invoice,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            HideCustomHeader: true,
            is_public: false,
            isResponsive: true,
            className:'bg-texture',
            HeaderOption: {
                ...HeaderOption,
                backDep : true
            }
        },
        {
            path: '/discount-point-awarded',
            name: "DiscountPointAwarded",
            Component: DiscountPointAwarded,
            exact: true,
            hideSports: true,
            hideSubheader:true,
            is_public: false,
            isResponsive: true,
            HeaderOption: {
                back: true,
                title: <Trans>Discount Points Awarded</Trans>
            }
        },
        ...OnboardRoutes()

    ])
}



export default Routes;