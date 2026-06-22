import React from 'react';
import Images from '../../components/images';
import WSManager from "../../WSHelper/WSManager";
import * as WSC from "../../WSHelper/WSConstants";
import { AppLabels } from "../../helper/AppLabels";
import { getUserBalance, getCoinPackageList, callBuyCoins, joinContest, joinContestWithMultiTeam, joinDFSTour, joinStockContestWithMultiTeam, stockJoinContest, joinContestLF, LSFJoinContest, GetPFJoinGame, getPTJoinTour, joinContestH2H, propsSaveTeam, joinQuizLive, commonPaymentDeposite, validateReceiptIAP, getDFSJoinTour } from '../../WSHelper/WSCallings';
import { Utilities, _Map, isResponsiveModule } from '../../Utilities/Utilities';
import CustomHeader from '../../components/CustomHeader';
import BuyConfirmModal from "./BuyConfirmModal";
import Thankyou from '../../Modals/Thankyou';
import { DARK_THEME_ENABLE, SELECTED_GAMET, OnlyCoinsFlow, GameType } from "../../helper/Constants";
import InfiniteScroll from 'react-infinite-scroll-component';
import { lstat } from 'fs';
import ls from 'local-storage'
import { Trans } from 'react-i18next';
import Skeleton, { SkeletonTheme } from 'react-loading-skeleton';
import * as Constants from "../../helper/Constants";
import LazyImage from 'LazyImage';

const getcp = window.ReactNativeWebView ? '' : ((Utilities.getCpSessionPath() != 'null') ? Utilities.getCpSessionPath().replace('?', '&') : '');

var hostName = window.location.host;
var fUrl = window.location.protocol + '//' + hostName + "/payment-method?status=failure" + getcp
var sUrl = window.location.protocol + '//' + hostName + "/payment-method?status=success" + getcp
var pUrl = window.location.protocol + '//' + hostName + "/payment-method?status=pending" + getcp
var globalThis = null;
const Shimmer = ({ index }) => {
    return (
        <SkeletonTheme color={Constants.DARK_THEME_ENABLE ? "#161920" : null} highlightColor={Constants.DARK_THEME_ENABLE ? "#0E2739" : null}>
            <div key={index} className="pickem-card-shimmer m">
                <div className="shimmer-container">
                    <div className="shimmer-top-view text-center">
                        <div className="shimmer-line">
                            <Skeleton height={15} width={100} />
                        </div>
                    </div>
                    <div className="shimmer-bottom-view">
                        <div className="display-table">
                            <div className="display-table-cell v-mid">
                                <Skeleton circle={true} height={46} width={46} />
                            </div>
                            <div className="display-table-cell v-mid">
                                <Skeleton circle={true} height={46} width={46} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </SkeletonTheme>
    )
}
export default class BuyCoins extends React.Component {
    constructor(props, context) {
        super(props, context);
        this.handelRNToWebMessage = this.handelRNToWebMessage.bind(this);

        this.state = {
            showCheckbox: false,
            masterData: '',
            profileDetail: WSManager.getProfile(),
            userBalance: this.props.location.state && this.props.location.state.userBalance ? (parseFloat(this.props.location.state.userBalance.winning_amount) + parseFloat(this.props.location.state.userBalance.real_amount)) : '0',
            showConfirmM: false,
            amt: 0,
            packageId: '',
            packageList: [],
            ShimmerList: [1, 2, 3, 4, 5],
            pageNo: 1,
            page_size: 20,
            isLoaderShow: false,
            hasMore: true,
            isDFSTour: this.props && this.props.location && this.props.location.state && this.props.location.state.isDFSTour ? this.props.location.state.isDFSTour : false,
            isStockPF: this.props && this.props.location && this.props.location.state && this.props.location.state.isStockPF ? this.props.location.state.isStockPF : false,
            callcoinPkgList: false,
            showThankYouModal: false,
        };
    }

    handelRNToWebMessage(event) {
        const message = event.data;
        if (message.action === 'inapppurchase_response' && message.code == 'E_INVALID_PRODUCTID') {
            Utilities.showToast(AppLabels.INVALID_PRODUCTID, 3000);
        } else if (message.action === 'inapppurchase_response') {
            this.ValidateApiCall(message)
        }
    }

    componentDidMount() {
        globalThis = this;
        this.callUserBalanceApi()
        if (!this.state.callcoinPkgList) {
            this.setState({
                callcoinPkgList: true
            })
            this.callCoinPckgLis()
        }
        if (window.ReactNativeWebView) {
            window.addEventListener('message', this.handelRNToWebMessage);
        }
    }

    componentWillUnmount() {
        if (window.ReactNativeWebView) {
            window.removeEventListener('message', this.handelRNToWebMessage);
        }
    }

    goBack = (e) => {
        this.props.history.goBack();
    }

    goToAddFunds(amt) {
        if (this.props.location.state.isFrom && this.props.location.state.isFrom == 'contestList') {
            let ID = this.state.packageId;
            WSManager.setContestFromAddCoinAndJoin(ID)
            WSManager.setPaymentCalledFrom("ContestJoinBuyCoins")
            this.props.history.push({ pathname: '/add-funds', fromConfirmPopupAddFunds: false, inclusive: SELECTED_GAMET == GameType.DFS ? true : false, state: { amountToAdd: amt, fromBuyCoin: true, isDFSTour: this.state.isDFSTour, isStockPF: this.state.isStockPF } })
        }
        else {
            let ID = this.state.packageId;
            WSManager.setContestFromAddCoinAndJoin(ID)
            WSManager.setPaymentCalledFrom("BuyCoins")
            if (this.state.isDFSTour) {
                WSManager.setDFSTourEnabel(true)
            }
            this.props.history.push({ pathname: '/add-funds', fromConfirmPopupAddFunds: false, inclusive: SELECTED_GAMET == GameType.DFS ? true : false, state: { amountToAdd: amt, fromBuyCoin: true, isDFSTour: this.state.isDFSTour, isStockPF: this.state.isStockPF } })
        }

    }

    submitAction = (amt) => {
        let Bal = parseFloat(this.state.amt);
        let TBal = parseFloat(this.state.userBalance);
        let Id = this.state.packageId;
        let proId = this.state.productId;
        if (window.ReactNativeWebView) {
            this.depositHandler(proId);
        } else if (TBal >= Bal) {
            this.callBuyCoinsApi(Id);
        }
        else {
            this.goToAddFunds(Bal);
        }
    }

    depositHandler = (proId) => {
        WSManager.setFromFundsOnly(true);
        localStorage.setItem('singular_dep_amt', this.state.amt);
        WSManager.setIsFromPayment(true);
        ls.set('back_history', this.props.history.length)
        const param = {
            "amount": this.state.amt,
            "gateway": 'inapp_purchase',
            "coin_pricing_id": proId,
            "promo_code": '',
            "deal_id": "",
            "is_mobile": 1,
            "device_type": WSManager.getIsIOSApp() ? "ios" : "android",
            "gst": '',
            "furl": fUrl + `&amount=${this.state.amt}`,
            "surl": sUrl + `&amount=${this.state.amt}`,
            "purl": pUrl + `&amount=${this.state.amt}`,
        }
        commonPaymentDeposite({ ...param }).then((responseJson) => {
            let api_responseData = responseJson.data;
            if (responseJson.response_code == WSC.successCode) {
                this.setState({ depositdata: api_responseData })
                if (window.ReactNativeWebView) {
                    let data = {
                        action: "inapppurchase_request",
                        type: '',
                        item: { ...responseJson.data, coin_store_id: proId },
                        targetFunc: "inapppurchase_request",
                    };
                    window.ReactNativeWebView.postMessage(JSON.stringify(data));
                }
                else if (api_responseData.res_type == 2) {
                    window.location.href = api_responseData.payload;
                } else {
                    var errorMsg = responseJson.message != '' ? responseJson.message : responseJson.global_error;
                    Utilities.showToast(errorMsg, 3000);
                }
            }
            if (responseJson.response_code == WSC.BannedStateCode) {
                Utilities.bannedStateToast(this.state.bn_state)
            } else {
                var errorMsg = responseJson.message != '' ? responseJson.message : responseJson.global_error;
                Utilities.showToast(errorMsg, 3000);
            }
            setTimeout(() => {
                this.setState({ isLoading: false, showConfirmM: false })
            }, 500);
        })
    }

    ValidateApiCall = (in_app_data) => {
        this.setState({ isLoaderShow: true })
        const { depositdata, coins, packageId } = this.state;
        let data;
        if (in_app_data["0"]) {
            data = {
                ...in_app_data["0"],
                ...in_app_data
            }
        } else {
            data = {
                ...in_app_data
            }
        }
        const param = depositdata ? {
            "order_id": depositdata.order_id,
            "device_type": data.device_type,
            "productId": data.productId,
            "transactionId": data.transactionId,
            "packageName": data.packageName,
            "transactionReceipt": data.transactionReceipt,
            "purchaseToken": data.transactionReceipt,
            "action": "inapppurchase_response",
            "transactionDate": data.transactionDate,
            "coin_store_id": data.productId,
            "coin_package_id": packageId,
            "user_id": depositdata.user_id,
            "amount": depositdata.amount,
            "email": depositdata.email,
            "mobile": depositdata.phone,
            "coins": coins
        } : {}
        validateReceiptIAP({ ...param }).then((responseJson) => {
            let api_responseData = responseJson.data;
            if (window.ReactNativeWebView) {
                let data = {
                    action: "inapppurchase_complete",
                    type: '',
                    item: api_responseData,
                    targetFunc: "inapppurchase_complete",
                    purchase: JSON.stringify(param)
                };
                window.ReactNativeWebView.postMessage(JSON.stringify(data));
            }
            if (responseJson.response_code == WSC.successCode) {
                this.setState({ showConfirmM: false })
                this.callUserBalanceApi(true)
                Utilities.showToast(responseJson.message, 3000);
            } else {
                var errorMsg = responseJson.message != '' ? responseJson.message : responseJson.global_error;
                Utilities.showToast(errorMsg, 3000);
            }
            this.setState({ isLoaderShow: false })
        })
    }
    callUserBalanceApi(is_back = false) {
        getUserBalance().then((responseJson) => {
            if (responseJson.response_code == WSC.successCode) {
                this.setState({
                    userBalance: (parseFloat(responseJson.data.user_balance.real_amount) + parseFloat(responseJson.data.user_balance.winning_amount)),
                })
                WSManager.setBalance(responseJson.data.user_balance);
                if (is_back) {
                    this.goBack()
                }
            }
        })
    }

    callCoinPckgLis() {
        this.setState({ isLoaderShow: true })
        let param = {
            "page_no": this.state.pageNo,
            "page_size": this.state.page_size
        }
        getCoinPackageList(param).then((responseJson) => {
            if (responseJson.response_code == WSC.successCode) {
                let data = responseJson.data;
                let iosData = data.filter(item => item.ios_product_key !== '');
                let androidData = data.filter(item => item.android_product_key !== '');
                if (window.ReactNativeWebView) {
                    if (WSManager.getIsIOSApp()) {
                        this.setState({
                            packageList: this.state.pageNo == 1 ? iosData : [...this.state.packageList, ...iosData],
                            hasMore: iosData.length === this.state.page_size,
                            pageNo: this.state.pageNo + 1,
                            callcoinPkgList: false
                        })
                    } else {
                        this.setState({
                            packageList: this.state.pageNo == 1 ? androidData : [...this.state.packageList, ...androidData],
                            hasMore: androidData.length === this.state.page_size,
                            pageNo: this.state.pageNo + 1,
                            callcoinPkgList: false
                        })
                    }
                } else {
                    this.setState({
                        packageList: this.state.pageNo == 1 ? data : [...this.state.packageList, ...data],
                        hasMore: responseJson.data.length === this.state.page_size,
                        pageNo: this.state.pageNo + 1,
                        callcoinPkgList: false
                    })
                }
            }
            this.setState({ isLoaderShow: false })
        })
    }

    callBuyCoinsApi(id) {
        let param = {
            "package_id": id
        }
        callBuyCoins(param).then((responseJson) => {
            if (responseJson.response_code == WSC.successCode) {
                this.hideConfirmBuyCoin()
                if (this.props.location.state.isFrom && (this.props.location.state.isFrom == 'contestList' || this.props.location.state.isFrom == 'SelectCaptainList' || this.props.location.state.isFrom == 'mycontest')) {
                    this.CallJoinGameApi(this.props.location.contestDataForFunds)
                }
                else {
                    this.goBack()
                }

            }
            else {
                Utilities.showToast(responseJson.global_error != "" ? responseJson.global_error : responseJson.message, 2000);
            }
        })
    }


    CallJoinGameApi(dataFromConfirmPopUp) {
        let isLF = SELECTED_GAMET == GameType.LiveFantasy ? true : false
        let isH2h = dataFromConfirmPopUp.FixturedContestItem.contest_template_id ? true : false;
        let param = {}
        if (isLF) {
            param = {
                "contest_id": dataFromConfirmPopUp.FixturedContestItem.contest_id,
                "promo_code": dataFromConfirmPopUp.promoCode,
                "device_type": window.ReactNativeWebView ? WSC.deviceTypeAndroid : WSC.deviceType
            }
        }
        else if (SELECTED_GAMET == GameType.PickFantasy) {
            param = {
                "contest_id": dataFromConfirmPopUp.FixturedContestItem.contest_id,
                'user_team_id': dataFromConfirmPopUp.selectedTeam.value.user_team_id
            }
        }
        else if (SELECTED_GAMET == GameType.PickemTournament) {
            param = {
                "tournament_id": dataFromConfirmPopUp.FixturedContestItem.tournament_id,
            }
        }
        else if (dataFromConfirmPopUp && dataFromConfirmPopUp.isDFSTour) {
            param = {
                "tournament_season_id": dataFromConfirmPopUp.lobbyDataItem.tournament_season_id,
                "tournament_id": dataFromConfirmPopUp.FixturedContestItem.tournament_id,
                "tournament_team_id": dataFromConfirmPopUp.selectedTeam.tournament_team_id ? dataFromConfirmPopUp.selectedTeam.tournament_team_id : dataFromConfirmPopUp.selectedTeam.value.tournament_team_id,
                "device_type": window.ReactNativeWebView ? WSC.deviceTypeAndroid : WSC.deviceType
            }
            contestUid = dataFromConfirmPopUp.FixturedContestItem.tournament_id
            contestAccessType = dataFromConfirmPopUp.FixturedContestItem.contest_access_type;
            isPrivate = dataFromConfirmPopUp.FixturedContestItem.is_private;
        }
        else {
            param = {
                "contest_id": isH2h ? dataFromConfirmPopUp.FixturedContestItem.contest_template_id : dataFromConfirmPopUp.FixturedContestItem.contest_id,
                "promo_code": dataFromConfirmPopUp.promoCode,
                "device_type": window.ReactNativeWebView ? WSC.deviceTypeAndroid : WSC.deviceType
            }
        }

        let contestUid = dataFromConfirmPopUp.FixturedContestItem.contest_unique_id
        let contestAccessType = dataFromConfirmPopUp.FixturedContestItem.contest_access_type;
        let isPrivate = dataFromConfirmPopUp.FixturedContestItem.is_private;

        let apiCall = isH2h ? joinContestH2H : joinContest;
        if (isLF) {
            apiCall = joinContestLF;
        }
        else if (dataFromConfirmPopUp.isStockLF) {
            apiCall = LSFJoinContest
        }
        else if (dataFromConfirmPopUp.isDFSTournament) {
            apiCall = getDFSJoinTour
            param['tournament_id'] = dataFromConfirmPopUp.FixturedContestItem.tournament_id

        }
        else if (SELECTED_GAMET == GameType.StockFantasy || SELECTED_GAMET == GameType.StockFantasyEquity) {
            apiCall = stockJoinContest
            param['lineup_master_id'] = dataFromConfirmPopUp.selectedTeam.lineup_master_id ? dataFromConfirmPopUp.selectedTeam.lineup_master_id : dataFromConfirmPopUp.selectedTeam.value.lineup_master_id
        }
        else if (dataFromConfirmPopUp.isStockPF) {
            apiCall = dataFromConfirmPopUp.lineUpMasterIdArray && dataFromConfirmPopUp.lineUpMasterIdArray.length > 1 ? joinStockContestWithMultiTeam : stockJoinContest;
            if (dataFromConfirmPopUp.lineUpMasterIdArray && dataFromConfirmPopUp.lineUpMasterIdArray.length > 1) {
                let resultLineup = dataFromConfirmPopUp.lineUpMasterIdArray.map(a => a.lineup_master_id);
                param['lineup_master_id'] = resultLineup
            }
            else {
                let lineupMID = dataFromConfirmPopUp.selectedTeam.lineup_master_id ? dataFromConfirmPopUp.selectedTeam.lineup_master_id : dataFromConfirmPopUp.selectedTeam.value.lineup_master_id
                param['lineup_master_id'] = lineupMID
            }
        }
        else if (dataFromConfirmPopUp.lineUpMasterIdArray && dataFromConfirmPopUp.lineUpMasterIdArray.length > 1) {
            apiCall = joinContestWithMultiTeam;
            let resultLineup = dataFromConfirmPopUp.lineUpMasterIdArray.map(a => a.lineup_master_id);
            param['lineup_master_id'] = resultLineup
        }
        else if (dataFromConfirmPopUp.isDFSTour) {
            apiCall = joinDFSTour;
        }
        else if (SELECTED_GAMET == GameType.PickFantasy) {
            apiCall = GetPFJoinGame
        }
        else if (SELECTED_GAMET == GameType.PickemTournament) {
            apiCall = getPTJoinTour;
        }
        else if (SELECTED_GAMET == GameType.PropsFantasy) {
            apiCall = propsSaveTeam;
            param = ls.get('in_params') ? ls.get('in_params') : this.props.location.params
        }
        else if (SELECTED_GAMET == GameType.LiveQuiz) {
            apiCall = joinQuizLive;
            let resultLineup = dataFromConfirmPopUp.FixturedContestItem.contest_id;
            param['contest_id'] = resultLineup
        } 
        // if (dataFromConfirmPopUp.isDFSTournament) {
        //     this.props.history.push({
        //         pathname: '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/dfs-tournament-list'
        //     })
        // }
        else {
            let lineupMID = dataFromConfirmPopUp.selectedTeam.lineup_master_id ? dataFromConfirmPopUp.selectedTeam.lineup_master_id : dataFromConfirmPopUp.selectedTeam.value.lineup_master_id
            param['lineup_master_id'] = lineupMID
        }
        this.setState({ isLoaderShow: true })
        apiCall(param).then((responseJson) => {
            if (responseJson.response_code == WSC.successCode) {
                setTimeout(() => {
                    WSManager.googleTrack(WSC.GA_PROFILE_ID, dataFromConfirmPopUp.isDFSTour ? 'tournamentcontestjoined' : 'contestjoin');
                    WSManager.googleTrackDaily(WSC.GA_PROFILE_ID, 'contestjoindaily');
                    this.ThankYouModalShow()
                }, 300);
                if (contestAccessType == '1' || isPrivate == '1') {
                    let deviceIds = [];
                    deviceIds = responseJson.data.user_device_ids;
                    WSManager.updateFirebaseUsers(contestUid, deviceIds);
                }
                WSManager.setFromConfirmPopupAddFunds(false);
            } else {
                var errorMsg = responseJson.message != '' ? responseJson.message : responseJson.global_error

                if (errorMsg == '') {
                    for (var key in responseJson.error) {
                        errorMsg = responseJson.error[key];
                    }
                }
                if (responseJson.response_code == WSC.sessionExpireCode) {
                    this.logout();
                }
                Utilities.showToast(errorMsg, 3000);
                if(dataFromConfirmPopUp.isDFSTournament){
                    this.props.history.push({
                        pathname: '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/dfs-tournament-list'
                    })
                }else{
                    this.props.history.push({ pathname: '/lobby' })
                }     
            }
        })
    }


    showConfirmBuyCoin = (amt, pckgId, product_id, coins) => {
        this.setState({
            showConfirmM: true,
            coins: coins,
            amt: amt,
            packageId: pckgId,
            productId: product_id
        })
    }

    hideConfirmBuyCoin = () => {
        this.setState({
            showConfirmM: false
        })
    }

    ThankYouModalShow = () => {
        this.setState({
            showThankYouModal: true,
        });
    }

    ThankYouModalHide = () => {
        this.setState({
            showThankYouModal: false,
        });
    }

    goToLobby = () => {
        let contestData = WSManager.getContestFromAddFundsAndJoin()
        if (SELECTED_GAMET == GameType.LiveFantasy || SELECTED_GAMET == GameType.PickFantasy || SELECTED_GAMET == GameType.PickemTournament || SELECTED_GAMET == GameType.PropsFantasy) {
            this.props.history.push({ pathname: '/lobby' })
            return;
        } else if (contestData.isDFSTournament) {
                    this.props.history.push({
                        pathname: '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/dfs-tournament-list'
                    })
                }
        

        if(!contestData.isDFSTournament){
            setTimeout(() => {
                this.gotoContestListingClass(contestData.FixturedContestItem, contestData.lobbyDataItem)
            }, 500);
        }
    }

    gotoContestListingClass(data, lobbyItem) {
        let contestData = WSManager.getContestFromAddFundsAndJoin()
        if ((SELECTED_GAMET == GameType.DFS && this.state.isDFSTour) || (SELECTED_GAMET == GameType.StockPredict && this.state.isStockPF) || (SELECTED_GAMET == GameType.LiveStockFantasy)) {
            this.props.history.push({ pathname: '/' });
        }
        else {
            if (SELECTED_GAMET == GameType.StockFantasy || SELECTED_GAMET == GameType.StockFantasyEquity) {
                data['collection_master_id'] = data.collection_id;
                let name = data.category_id.toString() === "1" ? 'Daily' : data.category_id.toString() === "2" ? 'Weekly' : 'Monthly';

                let mpath = SELECTED_GAMET == GameType.StockFantasy ? "/stock-fantasy/contest/" : '/stock-fantasy-equity/contest/';
                let contestListingPath = mpath + data.collection_id + "/" + name;
                let CLPath = contestListingPath.toLowerCase() + "?sgmty=" + btoa(SELECTED_GAMET)

                this.props.history.push({
                    pathname: CLPath,
                    state: { LobyyData: data, lineupPath: CLPath },
                });

            }
            if (SELECTED_GAMET == GameType.LiveQuiz) {
                this.props.history.push({
                    pathname: "/live-quiz-contests",
                    state: lobbyItem,
                });
            }
            if (contestData.isDFSTournament) {
                this.props.history.push({
                    pathname: '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/dfs-tournament-list'
                })
            }
            if (contestData.isDFSTournament) {
                this.props.history.push({
                    pathname: '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/dfs-tournament-list'
                })
            }
            else {
                let dateformaturl = Utilities.getUtcToLocal(data.season_scheduled_date);
                dateformaturl = new Date(dateformaturl);

                let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
                let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)

                let home = data.home || lobbyItem.home;
                let away = data.away || lobbyItem.away;

                dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();
                let contestListingPath = Utilities.getSelectedSportsForUrl().toLowerCase() + '/contest-listing/' + data.collection_master_id + '/' + home + "-vs-" + away + "-" + dateformaturl + "?sgmty=" + btoa(SELECTED_GAMET)
                this.setState({ LobyyData: data });
                this.props.history.push({ pathname: contestListingPath.toLowerCase(), state: { FixturedContest: this.state.FixtureData, LobyyData: lobbyItem, isFromPM: true } })
            }
        }
    }

    seeMyContest = () => {
         let contestData = WSManager.getContestFromAddFundsAndJoin()
         if (contestData.isDFSTournament) {
                     this.props.history.push({
                         pathname: '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/dfs-tournament-detail/' + contestData.FixturedContestItem.tournament_id,
                         state: {
                             tourId: contestData.FixturedContestItem.tournament_id,
                             completedItem: contestData.FixturedContestItem.status == 3 ? true : false,
                             isFrom: 'ndfs-tour'
                         }
                     })
                 } else {
                     this.props.history.push({ pathname: '/my-contests', state: { from: 'SelectCaptain' } });
                 }
        // this.props.history.push({ pathname: '/my-contests', state: { from: 'SelectCaptain' } });
    }
    onLoadMore() {
        if (!this.state.isLoaderShow && this.state.hasMore) {
            this.setState({ hasMore: false })
            if (!this.state.callcoinPkgList) {
                this.setState({
                    callcoinPkgList: true
                })
                this.callCoinPckgLis()
            }
        }
    }

    goBackPrevious = () => {
        this.props.history.goBack();
    }


    render() {
        const HeaderOption = {
            back: true,
            isPrimary: DARK_THEME_ENABLE ? false : true,
            title: OnlyCoinsFlow == 0 ? '' : AppLabels.BUY_COINS
        }

        const { userBalance, showConfirmM, amt, packageList, showThankYouModal, ShimmerList } = this.state;
        let is_props = this.props.location.state.isProps ? true : false
        ls.set('in_params', this.props.location.params)
        ls.set('isProps', is_props)

        const DFSTournamentData = WSManager.getContestFromAddFundsAndJoin()


        return (
            <>
                <div className={`web-container buy-coins-wrap two-column-row ${isResponsiveModule(1)}`}>
                    {isResponsiveModule(1) && <div className={`desk-page-heading ${isResponsiveModule(1)} `}>
                        <h1><span className="btnback-pre" onClick={this.goBackPrevious}>
                            <Trans>Back</Trans>
                        </span>
                            {AppLabels.BUY_COINS}
                        </h1>
                    </div>}
                    <div className="web-column-md">
                        <CustomHeader {...this.props} HeaderOption={HeaderOption} />
                        <div className='content-dtmain'>
                            <div className='buycoins-dtmain'>
                                {OnlyCoinsFlow == 0 && <div className="buy-coin-header">
                                    <div className="buy-sec">
                                        {AppLabels.BUY_COINS}
                                        <span className="userbal">{Utilities.getMasterData().currency_code} {parseFloat(userBalance).toFixed(2)}</span>
                                    </div>
                                    <div className="ava-sec">
                                        {AppLabels.AVAIL_BAL}
                                    </div>
                                    <div className="ava-sec">
                                        ({AppLabels.DEPOSIT} + {AppLabels.WINNINGS})
                                    </div>
                                </div>}
                                {
                                    this.state.isLoaderShow ?

                                        ShimmerList.map((item, index) => {
                                            return (
                                                <Shimmer key={index} index={index} />
                                            )
                                        })
                                        :
                                        <InfiniteScroll
                                            dataLength={this.state.packageList.length}
                                            next={() => this.onLoadMore()}
                                            hasMore={!this.state.isLoaderShow && this.state.hasMore}
                                            scrollableTarget={'scrollableTarget'}
                                            loader={
                                                this.state.isLoadMoreLoaderShow &&
                                                <h4 className='table-loader'>{AppLabels.LOADING_MSG}</h4>
                                            }>
                                            <div className="coins-opt-sec">
                                                {
                                                    packageList && packageList.length > 0 && _Map(packageList, (item, idx) => {
                                                        return (
                                                            <div className="coins-card" key={idx}>
                                                                <LazyImage src={Images.COINIMG} alt="" />
                                                                <div className="coin-cnt">{item.coins}</div>
                                                                <div className="text-center">
                                                                    <a href className="btn btn-rounded" onClick={() => this.showConfirmBuyCoin(item.amount, item.coin_package_id, WSManager.getIsIOSApp() ? item.ios_product_key : item.android_product_key, item.coins)}>{Utilities.getMasterData().currency_code} {Utilities.kLowerFormatter(item.amount)}</a>
                                                                </div>
                                                            </div>
                                                        )
                                                    })
                                                }
                                            </div>

                                        </InfiniteScroll>}

                                {OnlyCoinsFlow == 0 && <div className="btm-bxt">
                                    {AppLabels.AMOUNT_DEDUCTION_MSG}
                                </div>}
                            </div>
                        </div>
                    </div>
                    {
                        showConfirmM &&
                        <BuyConfirmModal hide={this.hideConfirmBuyCoin} show={showConfirmM} submitAction={this.submitAction} amt={amt} userBalance={userBalance} />
                    }
                    {showThankYouModal &&
                        <Thankyou 
                        isDFSTournament={DFSTournamentData.isDFSTournament}
                        ThankyouModalShow={this.ThankYouModalShow} ThankYouModalHide={this.ThankYouModalHide} goToLobbyClickEvent={this.goToLobby} seeMyContestEvent={this.seeMyContest} isProps={this.props.location.state.isProps} isFrom={'paymentMethod'} />
                    }

                </div>
            </>
        );
    }
}
