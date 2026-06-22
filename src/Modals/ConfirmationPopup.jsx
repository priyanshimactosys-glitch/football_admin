import React, { Suspense, lazy } from 'react';
import { Modal, Tooltip, OverlayTrigger, FormGroup, Row, Col } from 'react-bootstrap';
import ls from 'local-storage';
import WSManager from "../WSHelper/WSManager";
import * as WSC from "../WSHelper/WSConstants";
import { AppLabels } from "../helper/AppLabels";
import { CommonLabels } from '../helper/AppLabels';
import { inputStyle } from '../helper/input-style';
import { formatEntryFee, Utilities, withRouter } from '../Utilities/Utilities';
import { getUserBalance, validateContestPromo, validateStockContestPromo, validateContestPromoLF, getTPUserWallet } from '../WSHelper/WSCallings';
import * as Constants from "../helper/Constants";
import { inputStyleLeft, darkInputStyleLeft } from '../helper/input-style';
import FloatingLabel from 'floating-label-react';
import Images from "../components/images";
import { GetPrizeAmount } from 'LiveQuiz';
import LazyImage from 'LazyImage';
import { Trans } from 'react-i18next';
const ReactSelectDD = lazy(() => import('../Component/CustomComponent/ReactSelectDD'));
var UserBalance = null;
var discountAmount = 0;
var entryFeeAfterDiscount = 0;
class ConfirmationPopup extends React.Component {
    constructor(props, context) {
        super(props, context);
        this.state = {
            selectedTeam: '',
            Teams: this.props.TeamListData,
            TotalTeam: this.props.TotalTeam,
            FixturedContestItem: this.props.FixturedContest,
            lobbyDataItem: this.props.lobbyDataToPopup,
            mUserBalance: '',
            balanceAccToMaxPercent: "",
            promoCode: '',
            benefitCap: '',
            entryFeeAfterPromoCode: "",
            isDisabled: false,
            lineUpMasterIdOfCreatedTeam: this.props.createdLineUp != "" ? this.props.createdLineUp : "",
            lineUpMasterIdArray: this.props.selectedLineUps ? this.props.selectedLineUps : [],
            TeamsSortedArray: [],
            isChanged: true,
            refreshAddFundsBtn: true,
            entryFeeOfContest: this.props.FixturedContest.entry_fee ? this.props.FixturedContest.entry_fee : '',
            showPromoCode: false,
            clickOnce: false,
            promoCodeErrorMsg: '',
            contestMaxBonusAllowed: '',
            useWinningAmt: false,
            AmountToAdd: parseFloat(this.props.FixturedContest.entry_fee),
            refreshField: true,
            isLoading: false,
            isCMounted: false,
            isDFSTour: this.props.isDFSTour || false,
            TourDetail: this.props && this.props.TourDetail ? this.props.TourDetail : '',
            isBenchEnable: this.props && this.props.isBenchEnable ? this.props.isBenchEnable : false,
            isStockF: this.props.isStockF || false,
            isStockPF: this.props.isStockPF || false,
            isStockLF: this.props.isStockLF || false,
            hideExtraSec: this.props.hideExtraSec || false,
            bn_state: localStorage.getItem('banned_on'),
            playFreeContest: localStorage.getItem('playFreeContest'),
            profileData: WSManager.getProfile(),
            isProps: this.props.isProps ? this.props.isProps : ls.get('isProps'),
            isQuiz: this.props.isQuiz ? this.props.isQuiz : false,
            isQuizData: this.props ? this.props.lobbyDataToPopup : [],
            isDFSTournament: this.props && this.props.isDFSTournament || false,
            isPropsFantasy: Utilities.propsDarkThemeStatus() ? true : false,
        };
    }
    fiterCreatedTeamFromAllTeams(TeamListData) {
        let DSBTeam = this.state.isBenchEnable && this.state.FixturedContestItem && this.state.FixturedContestItem.is_network_contest && this.state.FixturedContestItem.is_network_contest == 1 ? true : false;
        let isPickFantasy = Constants.SELECTED_GAMET == Constants.GameType.PickFantasy ? true : false
        if (this.state.lineUpMasterIdOfCreatedTeam != "") {
            let teamList1 = [];
            for (var obj of TeamListData) {
                let tempObj = {};
                tempObj['label'] = obj.label ? obj.label : obj.team_name;
                tempObj['value'] = obj.value ? obj.value : obj;
                if (this.state.isDFSTour && this.state.lineUpMasterIdOfCreatedTeam == tempObj.value.tournament_team_id) {
                    teamList1.push(tempObj)
                    this.setState({ selectedTeam: tempObj })
                }
                else if (isPickFantasy && this.state.lineUpMasterIdOfCreatedTeam == tempObj.value.user_team_id) {
                    teamList1.push(tempObj)
                    this.setState({ selectedTeam: tempObj })
                }
                else if (this.state.lineUpMasterIdOfCreatedTeam == tempObj.value.lineup_master_id) {
                    teamList1.push(tempObj)
                    this.setState({ selectedTeam: tempObj })
                }
                else {
                    teamList1.push(tempObj)
                }
            }
            if (DSBTeam) {
                let tmpArry = []
                for (var obj of teamList1) {
                    if (obj.bench_applied != 1) {
                        tmpArry.push(obj)
                    }
                }
                this.setState({
                    TeamsSortedArray: tmpArry.reverse(),
                    Teams: tmpArry
                })
            }
            else {
                this.setState({
                    TeamsSortedArray: teamList1,
                    Teams: teamList1
                })
            }
        } else {
            if (this.props.TeamListData.length > 1) {
                if (this.props.TeamListData[0].lineup_master_id > this.props.TeamListData[1].lineup_master_id) {
                    this.setState({ TeamsSortedArray: this.props.TeamListData.reverse() })
                } else {
                    this.setState({ TeamsSortedArray: this.props.TeamListData })
                }
            } else {
                this.setState({ TeamsSortedArray: this.props.TeamListData })
            }
        }
    }
    componentWillMount() {
        if (this.props && this.props.isDFSTour) {
            let team = this.props && this.props.TeamListData ? this.props.TeamListData[0] : ''
            this.setState({
                selectedTeam: team
            })
        }
    }
    handleTeamChange = (selectedOption) => {
        if (selectedOption.value == AppLabels.CREATE_NEW_TEAM) {
            this.props.CreateTeamClickEvent(this.props.FixturedContest, this.state.lobbyDataItem)
        }
        this.setState({ selectedTeam: selectedOption })
    }
    ShowPromoCode = () => {
        this.setState({
            showPromoCode: true
        })
    }
    userBalance(EntryFee, maxBonusAllowed) {
        if (this.state.FixturedContestItem.currency_type != 2 && maxBonusAllowed != null && maxBonusAllowed != "") {
            UserBalance = Utilities.getMaxBonusAllowedOfEntryFeeContestWise(EntryFee, maxBonusAllowed);
        }
        else if (this.state.FixturedContestItem.currency_type == 2) {
            UserBalance = this.state.mUserBalance.point_amount
        }
        else {
            UserBalance = Utilities.getBalanceAccToMaxPercentOfEntryFee(EntryFee);
        }
        this.setState({
            refreshAddFundsBtn: false,
            entryFeeOfContest: EntryFee
        })
        setTimeout(() => {
            this.setState({
                balanceAccToMaxPercent: UserBalance,
                refreshAddFundsBtn: true
            })
        }, 100);
    }
    componentDidMount() {
        this.handelBycoinAppEvent()
        var allowedBonusPercantage = WSManager.getAllowedBonusPercantage()
        var BonusAllowed = parseFloat(allowedBonusPercantage) * parseFloat(this.state.FixturedContestItem.entry_fee) / 100
        this.setState({
            contestMaxBonusAllowed: BonusAllowed
        })
        this.callUserBalanceApi();
        this.fiterCreatedTeamFromAllTeams(this.props.TeamListData);
        this.setState({
            isCMounted: true
        });
        if (this.props.FixturedContest && this.props.FixturedContest.is_scratchwin == 1 && Utilities.getMasterData().a_scratchwin == 1) {
            WSManager.setActiveScratch({
                contest_id: this.props.FixturedContest.contest_id,
                is_scratchwin: true
            })
        }
    }
    callUserBalanceApi() {
        let API = Utilities.getMasterData().allow_tp == 0 ? getUserBalance() : getTPUserWallet();
        API.then((responseJson) => {
            if (responseJson.response_code == WSC.successCode && Utilities.getMasterData().allow_tp == 0) {
                this.setState({
                    mUserBalance: responseJson.data.user_balance
                })
                WSManager.setAllowedBonusPercantage(responseJson.data.allowed_bonus_percantage)
                WSManager.setBalance(responseJson.data.user_balance);
                if (Constants.SELECTED_GAMET == Constants.GameType.PickemTournament) {
                    this.userBalance(this.state.FixturedContestItem.entry_fee, this.state.FixturedContestItem.max_bonus)
                }
                else {
                    this.userBalance(this.state.FixturedContestItem.entry_fee, this.state.FixturedContestItem.max_bonus_allowed)
                }
            } else if (responseJson.response_code == WSC.successCode && Utilities.getMasterData().allow_tp == 1) {
                let newData = {};
                newData['point_amount'] = responseJson.data.coins;
                newData['bonus_amount'] = responseJson.data.bonus;
                newData['real_amount'] = responseJson.data.amount;
                newData['cb_balance'] = 0;
                newData['winning_amount'] = 0;
                this.setState({
                    mUserBalance: newData
                })
                WSManager.setBalance(newData);
                if (Constants.SELECTED_GAMET == Constants.GameType.PickemTournament) {
                    this.userBalance(this.state.FixturedContestItem.entry_fee, this.state.FixturedContestItem.max_bonus)
                }
                else {
                    this.userBalance(this.state.FixturedContestItem.entry_fee, this.state.FixturedContestItem.max_bonus_allowed)
                }
            } else {
                this.props.IsConfirmationPopupHide()
            }
        })
    }
    callGetPromoCodeDetailApi(inputPromoCode) {
        if (!this.state.isLoading) {
            this.setState({
                isLoading: true
            })
            let param = {
                "promo_code": inputPromoCode,
                "contest_id": this.state.FixturedContestItem.contest_id
            }
            let apiUrl = this.props.isStockF ? validateStockContestPromo : Constants.SELECTED_GAMET == Constants.GameType.LiveFantasy ? validateContestPromoLF : validateContestPromo;
            apiUrl(param).then((responseJson) => {
                this.setState({
                    isLoading: false
                })
                if (responseJson.response_code == WSC.successCode) {
                    Utilities.showToast(AppLabels.Promocode_has_been_applied, 2500);
                    this.setState({
                        benefitCap: responseJson.data.benefit_cap,
                        isDisabled: true
                    }, () => {
                        this.hidePromoCode()
                    })
                    this.entryFeeAccToBenefitCapOrDiscount(responseJson.data.amount, this.state.benefitCap);
                }
                else {
                    this.setState({
                        promoCodeErrorMsg: responseJson.message
                    })
                }
            })
        }
    }
    removePromoCode() {
        if (Constants.SELECTED_GAMET == Constants.GameType.PickemTournament) {
            this.userBalance(this.state.FixturedContestItem.entry_fee, this.state.FixturedContestItem.max_bonus)
        }
        else {
            this.userBalance(this.state.FixturedContestItem.entry_fee, this.state.FixturedContestItem.max_bonus_allowed)
        }
        this.setState({
            entryFeeAfterPromoCode: "",
            promoCode: "",
            isChanged: false,
            isDisabled: false,
            showPromoCode: false,
        })
        setTimeout(() => {
            this.setState({
                isChanged: true
            })
        }, 100);
    }
    handleChange = (e) => {
        const name = e.target.name;
        const value = e.target.value;
        this.setState({ [name]: value });
    }
    entryFeeAccToBenefitCapOrDiscount(mDiscountAmount, mBenefitCap) {
        discountAmount = mDiscountAmount;
        entryFeeAfterDiscount = parseFloat(this.state.FixturedContestItem.entry_fee) - parseFloat(discountAmount);
        if (entryFeeAfterDiscount < 0)
            entryFeeAfterDiscount = 0;
        this.setState({
            entryFeeAfterPromoCode: entryFeeAfterDiscount == 0 ? "0" : entryFeeAfterDiscount
        })
        if (Constants.SELECTED_GAMET == Constants.GameType.PickemTournament) {
            this.userBalance(entryFeeAfterDiscount, this.state.FixturedContestItem.max_bonus)
        }
        else {
            this.userBalance(entryFeeAfterDiscount, this.state.FixturedContestItem.max_bonus_allowed)
        }
    }
    UseWinning = () => {
        this.setState({
            useWinningAmt: !this.state.useWinningAmt
        })
    }
    hidePromoCode = () => {
        this.setState({
            showPromoCode: false
        })
    }
    PromoCodeFn = (event) => {
        event.stopPropagation()
    }
    addAmount = (amt) => {
        let totalAmt = this.state.AmountToAdd || 0;
        totalAmt = parseFloat(totalAmt) + parseFloat(amt);
        this.setState({
            AmountToAdd: totalAmt,
            refreshField: false
        }, () => {
            this.setState({
                refreshField: true
            })
        })
    }
    onChange = (e) => {
        let amt = e.target.value;
        this.setState({
            AmountToAdd: amt
        })
    }
    goToBuyCoins = () => {
        if (window.ReactNativeWebView) {
            let data = {
                action: 'openBuyScreen',
                targetFunc: 'openBuyScreen',
            }
            window.ReactNativeWebView.postMessage(JSON.stringify(data));
        } else {
            this.props.showDownloadApp();
        }
    }
    handelBycoinAppEvent() {
        window.addEventListener('message', (e) => {
            if (e.data == null) { return }
            if (e.data.action == 'buyCoin' && e.data.type == 'succuss') {
                this.callUserBalanceApi();
            }
        });
    }
    aadharConfirmation = () => {
        const { profileData } = this.state;
        if (profileData && profileData.aadhar_status == "0" && profileData.aadhar_detail.aadhar_id) {
            Utilities.showToast(AppLabels.VERIFICATION_PENDING_MSG, 3000);
            this.props.history.push({ pathname: '/aadhar-verification' })
        }
        else {
            Utilities.showToast(AppLabels.AADHAAR_NOT_UPDATED, 3000);
            this.props.history.push({ pathname: '/aadhar-verification' })
        }
    }
    getBSlist = () => {
        let _obj = ls.get('bslist')
        if (_obj) {
            return Object.values(_obj)
        } else return []
    }

    render() {
        const { ConfirmationClickEvent, FixturedContest, propsData, isPickemTournament, isResponsive, isChildModal } = this.props;
        const { isProps } = this.state
        const { selectedTeam, FixturedContestItem, mUserBalance, balanceAccToMaxPercent, promoCode, entryFeeAfterPromoCode, isDisabled, lineUpMasterIdArray, lineUpMasterIdOfCreatedTeam, TeamsSortedArray, isChanged, refreshAddFundsBtn, entryFeeOfContest, clickOnce, isCMounted, isDFSTour, TourDetail, isStockLF, hideExtraSec, bn_state, isQuizData, isQuiz, isPropsFantasy, isDFSTournament } = this.state;
        let EntryFee = FixturedContestItem.entry_fee || 0
        let CurrencyType = FixturedContestItem.currency_type
        let isNetworkFantasyContest = FixturedContestItem && FixturedContestItem.is_network_contest && FixturedContestItem.is_network_contest == 1 ? true : false
        const { profileData } = this.state;
        let maxCBCapAmount = Utilities.getMasterData().max_contest_bonus;
        let PickFantasy = Constants.SELECTED_GAMET == Constants.GameType.PickFantasy ? true : false
        let banStates = this.getBSlist()
        let bsL = banStates.length;
        const context = ''
        let props_amount = ls.get('userBalance');
        let winning_amount = parseFloat(props_amount.winning_amount);
        let real_amount = parseFloat(props_amount.real_amount);
        let props_amount_add = parseInt(winning_amount + real_amount).toFixed(2);
        const TotalAMT = Number(mUserBalance.real_amount) + Number(mUserBalance.cb_balance) + Number(mUserBalance.winning_amount)
        const TotalAmtValue = parseFloat(TotalAMT).toFixed(2)
        const { currency_code, int_version } = Utilities.getMasterData()

        const entryFee =  (entryFeeAfterPromoCode > 0 ? Number(entryFeeAfterPromoCode) : Number(this.state.FixturedContestItem.entry_fee));
        const maxBonusPercentage = Constants.SELECTED_GAMET == Constants.GameType.PickemTournament ? (parseFloat(this.state.FixturedContestItem.max_bonus) || 0) : (parseFloat(this.state.FixturedContestItem.max_bonus_allowed || 0));
        const maxBonusAllowedBalN = (entryFee * maxBonusPercentage) / 100;
        const maxBonusAllowedBal = mUserBalance.bonus_amount > 0
            ? Math.min(mUserBalance.bonus_amount, maxBonusAllowedBalN)
            : 0;
        const maxBonusAllowedAmount = parseFloat(maxBonusAllowedBal).toFixed(2);
        // const maxBonusAllowedAmount = (entryFee * maxBonusPercentage) / 100;
        const totalEntryFee = Number(entryFee) - Number(maxBonusAllowedAmount)
        const bonusDiscountGameType = Constants.SELECTED_GAMET == Constants.GameType.PickemTournament ? Utilities.getMasterData().pickem_cb_pr : Constants.SELECTED_GAMET == Constants.GameType.DFS ? Utilities.getMasterData().dfs_cb_pr : Constants.SELECTED_GAMET == Constants.GameType.PropsFantasy ? Utilities.getMasterData().allow_props.gst_cb_pr : Constants.SELECTED_GAMET == Constants.GameType.LiveFantasy ? Utilities.getMasterData().lf_cb_pr : Constants.SELECTED_GAMET == Constants.GameType.LiveQuiz ? Utilities.getMasterData().live_quiz_setting.gst_cb_pr : Constants.SELECTED_GAMET == Constants.GameType.PickFantasy ? Utilities.getMasterData().picks_cb_pr : Constants.SELECTED_GAMET == Constants.GameType.LiveStockFantasy ? Utilities.getMasterData().alsf_setting.gst_cb_pr : ""
        const discountPointWorth = Math.min(mUserBalance.cb_balance, (totalEntryFee * bonusDiscountGameType) / 100);
        const afterDiscount = entryFee - maxBonusAllowedAmount - discountPointWorth;
        const realAmount = Number(mUserBalance.real_amount) || 0;
        const winningAmount = Number(mUserBalance.winning_amount) || 0;
        let realUsed = 0;
        let winningUsed = 0;

        if (realAmount >= afterDiscount) {
            realUsed = parseFloat(afterDiscount);
            winningUsed = 0;
        } else {
            realUsed = parseFloat(realAmount);
            winningUsed = afterDiscount - realUsed;
            winningUsed = Math.min(Number(winningUsed.toFixed(2)), parseFloat(winningAmount));
        }
        realUsed = realUsed.toFixed(2);
        winningUsed = winningUsed.toFixed(2);

        const totalValuForJoin = ((FixturedContestItem.entry_fee > 0) || (Number(realUsed) + Number(discountPointWorth) + Number(winningUsed) >= (Number(this.state.FixturedContestItem.entry_fee) - Number(maxBonusAllowedAmount))))
         const isPropsDark =Utilities.propsDarkThemeStatus();
        
        return (
            <Modal
                show={this.props.IsConfirmationPopupShow}
                onHide={this.props.IsConfirmationPopupHide}
                dialogClassName={`custom-modal thank-you-modal confirmation-modal confirmation-modal-gst  confirmation-modal-contestlist-gst confirmation-modal-contestlist header-circular-modal joinedteam-modal ${Utilities.getMasterData().a_free_to_play == '1' ? " confirmation-modal-contestlist-new" : ""} ${(Utilities.getMasterData().a_free_to_play == '1' && Constants.SELECTED_GAMET == Constants.GameType.PickemTournament) ? " confirmation-modal-contestlist-pickem" : ""}`}
                className={`center-modal confirm-new centermode-modal ${Constants.SELECTED_GAMET == Constants.GameType.LiveQuiz ? 'LQ-modal-align' : ''} ${this.props.isPropsDark ? 'dark-modal' : ''}`}
                bsClass={`${isChildModal ? 'is_child' : ''} ${isResponsive ? 'responsive-modal' : ''} modal`}>
                <Modal.Header closeButton onHide={this.props.IsConfirmationPopupHide}>
                    <div className="modal-img-wrap">
                        <div className="wrap">
                            <i className="icon-card-ic"></i>
                        </div>
                    </div>
                    <div className='Confirm-header '>
                        {balanceAccToMaxPercent < EntryFee ?
                            <React.Fragment>
                                {
                                    isDFSTour && TourDetail.user_info.is_joined != '1' ?
                                        AppLabels.LOW_BALANCE : AppLabels.CONFIRMATION
                                }
                            </React.Fragment>
                            :
                            <React.Fragment>
                                {AppLabels.CONFIRMATION}
                            </React.Fragment>
                        }
                        {this.state.FixturedContestItem.currency_type != 2 ? <div className={`amount-showing-text ${isPropsDark ? "text-white" : ""}`}><Trans>Amount Unutilised</Trans> +  {AppLabels.WINNINGS} = {currency_code}{TotalAmtValue}</div> :
                            <div className={`amount-showing-text ${isPropsDark ? "text-white" : ""}`}><Trans>Amount Unutilised</Trans> = <LazyImage src={Images.IC_COIN} alt="" className="img-coin" />{formatEntryFee(Utilities.numberWithCommas(parseInt(balanceAccToMaxPercent).toFixed(2)))}</div>}
                    </div>
                </Modal.Header>
                <Modal.Body>
                    <div className={`confirmation-balance-container ${this.state.FixturedContestItem.entry_fee == 0 ? " confirmation-balance-container-free" : ""}`}>
                       {this.state.FixturedContestItem.entry_fee > 0 && <div className="entry-container">
                            <div className={`entry-text ${isPropsDark ? "text-white" : ""}`}>{AppLabels.ENTRY}</div>
                            <div className={`entry-text ${isPropsDark ? "text-white" : ""}`}>{
                                this.state.FixturedContestItem.currency_type == 2 ?
                                    <LazyImage src={Images.IC_COIN} alt="" className="img-coin" />
                                    :
                                    currency_code
                            }
                                {
                                    formatEntryFee(entryFeeAfterPromoCode == "" ?
                                        Utilities.numberWithCommas(this.state.FixturedContestItem.entry_fee || 0) : entryFeeAfterPromoCode)
                                }</div>
                        </div>}
                        {(mUserBalance.bonus_amount > 0 && (this.state.FixturedContestItem.max_bonus_allowed > 0 || this.state.FixturedContestItem.max_bonus > 0) && this.state.FixturedContestItem.currency_type != 2) && <div className="discount-using-container">
                            <div className="right-side-view">
                                <div className="discount-using-text"><Trans>Discount using</Trans></div>
                                <div className="discount-bonus-text"><span>%</span> <Trans>Discount Bonus</Trans> <OverlayTrigger trigger='click' rootClose placement="bottom" overlay={
                                    <Tooltip id="tooltip">
                                        <div className="wallet-information-view">
                                            <Trans
                                                i18nKey="Usable Discount Bonus: <0>{{- key}}</0><1>{{- key1}}</1> or <2>{{- key2}}</2> of total Entry fee* per match (whichever is higher) *Not valid for private contests"
                                                defaults="Usable Discount Bonus: <0>{{- key}}</0><1>{{- key1}}</1> or <2>{{- key2}}</2> of total Entry fee* per match (whichever is higher) *Not valid for private contests"
                                                values={{
                                                    key: Utilities.getMasterData().currency_code,
                                                    key1: formatEntryFee(this.state.FixturedContestItem.entry_fee),
                                                    key2: (Constants.SELECTED_GAMET == Constants.GameType.PickemTournament ? this.state.FixturedContestItem.max_bonus : this.state.FixturedContestItem.max_bonus_allowed) + "%",

                                                }}
                                                components={[]}
                                            />
                                        </div>
                                    </Tooltip>
                                }>
                                    <i className="icon-info" onClick={(e) => e.stopPropagation()} />
                                </OverlayTrigger></div>
                            </div>
                            <div className="entry-text">- {
                                this.state.FixturedContestItem.currency_type == 2 ?
                                    <LazyImage src={Images.IC_COIN} alt="" className="img-coin" />
                                    :
                                    currency_code
                            }{formatEntryFee(maxBonusAllowedAmount)}</div>
                        </div>}
                        <div className={`entry-container ${(FixturedContestItem.entry_fee > 0 && this.state.FixturedContestItem.currency_type == 2 || mUserBalance.bonus_amount == 0 || (this.state.FixturedContestItem.max_bonus_allowed == 0 || this.state.FixturedContestItem.max_bonus == 0)) ? " entry-container-top" : ""} ${this.state.FixturedContestItem.entry_fee == 0 ? " entry-container-free" : ""}`}>
                            <div className={`entry-text entry-text-bold ${isPropsDark ? "text-white" : ""}`}>{AppLabels.TO_PAY} {FixturedContestItem.entry_fee > 0 && this.state.FixturedContestItem.currency_type != 2 && (mUserBalance.real_amount > 0 || mUserBalance.cb_balance > 0 || mUserBalance.winning_amount > 0) && <OverlayTrigger trigger='click' rootClose placement="bottom" overlay={
                                <Tooltip id="tooltip">
                                    <div className="wallet-information-view">
                                        <div className="value-view">
                                            {mUserBalance.real_amount > 0 && <div><Trans>Unused Deposits</Trans> :</div>}
                                            {discountPointWorth > 0 && <div><Trans>Discount Points Worth</Trans> :</div>}
                                            {mUserBalance.winning_amount > 0 && <div>{AppLabels.WINNINGS} :</div>}
                                        </div>
                                        <div className="value-view">
                                            {mUserBalance.real_amount > 0 && <div className='value-number'>{Utilities.getMasterData().currency_code}{formatEntryFee(realUsed)}</div>}
                                            {discountPointWorth > 0 && <div className='value-number'>{Utilities.getMasterData().currency_code}{formatEntryFee(discountPointWorth)}</div>}
                                            {mUserBalance.winning_amount > 0 && <div className='value-number'>{Utilities.getMasterData().currency_code}{formatEntryFee(winningUsed)}</div>}
                                        </div>
                                    </div>
                                </Tooltip>
                            }>
                                <i className={`icon-info ${isPropsDark ? "text-white" : ""}`} onClick={(e) => e.stopPropagation()} />
                            </OverlayTrigger>}</div>
                            <div className={`entry-text entry-text-bold entry-text-free ${isPropsDark ? "text-white" : ""}`}>
                              {this.state.FixturedContestItem.entry_fee > 0 &&  <>
                                 {
                                    this.state.FixturedContestItem.currency_type == 2 ?
                                        <LazyImage src={Images.IC_COIN} alt="" className="img-coin" />
                                        :
                                        currency_code
                                }
                               </>}
                                {this.state.FixturedContestItem.entry_fee > 0 ? formatEntryFee(parseFloat(this.state.FixturedContestItem.entry_fee - maxBonusAllowedAmount).toFixed(2)) : AppLabels.FREE}
                            </div>
                        </div>
                        <div className={`agree-text-view ${this.state.FixturedContestItem.entry_fee == 0 ? " agree-text-view-free" : "" } ${isPropsDark ? "text-white" : ""}`}>
                            <Trans>I agree with the standard</Trans>
                            {
                                int_version != 1 &&
                                <a className='' target='_blank' href="/terms-condition"> <Trans>T&Cs</Trans> </a>
                            }
                        </div>
                    </div>
                    {
                        mUserBalance &&
                        <React.Fragment>
                            {isQuiz && isQuizData &&
                                <Row className='mt20' style={{ padding: 0 }}>
                                    <Col xs={12} style={{ padding: 0 }}>
                                        <div className="confirm-quiz-heading">
                                            <div className='quiz-name'>{isQuizData.name}</div>
                                            <div className="winning-amt">
                                                <GetPrizeAmount contest={FixturedContestItem} />
                                            </div>
                                        </div>
                                    </Col>
                                </Row>
                            }
                            {
                                !isStockLF && !hideExtraSec && !isProps && !isQuiz &&
                                <Row className='mt20' style={{ padding: 0 }}>
                                    <Col xs={12} style={{ padding: 0 }}>
                                        <div className={"fee-container 1 fee-container-full fee-container-full-gst" + (isDFSTour ? ' disabled-select-event' : '') + (isDFSTour && TourDetail.user_info.is_joined != '1' ? ' mb-1' : '')}>
                                            {(lineUpMasterIdArray && lineUpMasterIdArray.length > 1 && Constants.SELECTED_GAMET != Constants.GameType.LiveFantasy && !PickFantasy) &&
                                                <div className="lable-text small-div multi-one">
                                                    {AppLabels.JOINED_WITH1} {lineUpMasterIdArray.length} {AppLabels.JOINED_WITH2}
                                                </div>}
                                            {(!lineUpMasterIdArray || lineUpMasterIdArray.length <= 1 && Constants.SELECTED_GAMET != Constants.GameType.LiveFantasy) &&
                                                <div className="lable-text small-div">{this.props.isStockF ? AppLabels.JOINING_CONTEST_WITH : PickFantasy ? AppLabels.JOINING_PICK_WITH_TEXT : AppLabels.JOINING_TEAM_WITH}
                                                </div>}
                                            {(!lineUpMasterIdArray || lineUpMasterIdArray.length <= 1 && Constants.SELECTED_GAMET != Constants.GameType.LiveFantasy) &&
                                                Constants.SELECTED_GAMET != Constants.GameType.LiveFantasy &&
                                                <div className="joining-team">
                                                    {
                                                        this.state.TotalTeam && this.state.TotalTeam.length < parseInt(Utilities.getMasterData().a_teams) ?
                                                            isCMounted && <Suspense fallback={<div />} ><ReactSelectDD
                                                                onChange={isDFSTour ? '' : this.handleTeamChange}
                                                                options={isDFSTour ? '' : lineUpMasterIdOfCreatedTeam != "" ? TeamsSortedArray : [...[{ label: this.props.isStockF ? AppLabels.CREATE_NEW_PORTFOLIO : PickFantasy ? AppLabels.CREATE_NEW_PICK : AppLabels.CREATE_NEW_TEAM, value: AppLabels.CREATE_NEW_TEAM }], ...TeamsSortedArray]}
                                                                className={`basic-select-field ${Constants.SELECTED_GAMET == Constants.GameType.DFS ? 'confirm-modal' : ''} ` + (lineUpMasterIdOfCreatedTeam != "" ? '' : ' add-create-team')}
                                                                classNamePrefix="select"
                                                                value={selectedTeam}
                                                                placeholder={this.props.isStockF ? AppLabels.SELECT_PORTFOLIO : PickFantasy ? AppLabels.SELECT_PICK_TEXT : AppLabels.SELECT_TEAM}
                                                                isSearchable={false}
                                                                isClearable={false}
                                                                theme={(theme) => ({
                                                                    ...theme,
                                                                    borderRadius: 0,
                                                                    colors: {
                                                                        ...theme.colors,
                                                                        primary25: '#fff',
                                                                        primary: '#555555',
                                                                    },
                                                                })}
                                                            /></Suspense>
                                                            :
                                                            isCMounted && <Suspense fallback={<div />} ><ReactSelectDD
                                                                onChange={isDFSTour ? '' : this.handleTeamChange}
                                                                options={isDFSTour ? '' : TeamsSortedArray}
                                                                className={"basic-select-field"}
                                                                classNamePrefix="select"
                                                                value={selectedTeam}
                                                                placeholder={this.props.isStockF ? AppLabels.SELECT_PORTFOLIO : PickFantasy ? AppLabels.SELECT_TEAM : AppLabels.SELECT_TEAM}
                                                                isSearchable={false} isClearable={false}
                                                                theme={(theme) => ({
                                                                    ...theme,
                                                                    borderRadius: 0,
                                                                    colors: {
                                                                        ...theme.colors,
                                                                        primary25: '#fff',
                                                                        primary: '#555555',
                                                                    },
                                                                })}
                                                            /></Suspense>
                                                    }
                                                </div>}
                                        </div>
                                    </Col>
                                </Row>
                            }
                            {
                                isProps &&
                                <Row className="p-0">
                                    <Col xs={12} className="props-team-label-container">
                                        <div className="props-team-label">Joining Team(s) With</div>
                                        <div className="props-team-name">{propsData.team_name}</div>
                                    </Col>
                                </Row>
                            }
                            {/* {
                                Utilities.getMasterData().a_free_to_play == '0' && (!isDFSTour || (isDFSTour && TourDetail.user_info.is_joined != '1')) &&
                                <>
                                    <Row style={{ padding: 0 }} className={(isStockLF || hideExtraSec) ? 'mt20' : ''}>
                                        <Col xs={12} style={{ padding: 0, marginBottom: CurrencyType == 2 ? 10 : 0 }}>
                                            <div className={"fee-container " + (balanceAccToMaxPercent < EntryFee ? ' fee-container-danger' : '')}>
                                                <div className="lable-text">{AppLabels.CURRENT_BALANCE}
                                                </div>
                                                <div className="payable-amount-value">
                                                    <span style={{ fontSize: ((JSON.stringify(balanceAccToMaxPercent).length) > 5 ? 14 : 14) }} className={balanceAccToMaxPercent < EntryFee ? ' ' : ''}>
                                                        {
                                                            CurrencyType == 2 ?
                                                                <LazyImage src={Images.IC_COIN} alt="" className="img-coin" />
                                                                :
                                                                Utilities.getMasterData().currency_code
                                                        }
                                                        {Utilities.getMasterData().allow_props != '0' && Constants.SELECTED_GAMET == Constants.GameType.PropsFantasy ? props_amount_add :
                                                            Utilities.numberWithCommas(parseInt(balanceAccToMaxPercent).toFixed(2))}</span>
                                                </div>
                                            </div>
                                        </Col>
                                    </Row>
                                    {
                                        CurrencyType != 2 &&
                                        <Row className="p-0">
                                            <Col xs={12} className="p-0">
                                                <div className="amount-subtext">
                                                    <Trans>This is the total playable balance available in you wallet.</Trans>  
                                                </div>
                                            </Col>
                                        </Row>
                                    }
                                    <Row className="p-0">
                                        <Col xs={12} style={{ padding: 0 }}>
                                            <div className="fee-container">
                                                <div className='lable-text'>{AppLabels.JOINING_AMOUNT}</div>
                                                <div className="payable-amount-value">
                                                    <span className='confirmation'>
                                                        {
                                                            CurrencyType == 2 ?
                                                                <LazyImage src={Images.IC_COIN} alt="" className="img-coin" />
                                                                :
                                                                Utilities.getMasterData().currency_code
                                                        }
                                                        <>
                                                            {this.props.remaining_coin ? Utilities.numberWithCommas(this.props.remaining_coin) : entryFeeAfterPromoCode == "" ?
                                                                Utilities.numberWithCommas(EntryFee) :
                                                                entryFeeAfterPromoCode
                                                            }
                                                        </>
                                                    </span>
                                                </div>
                                            </div>
                                        </Col>
                                    </Row>
                                </>
                            } */}
                            {/* {((isDFSTour && TourDetail.user_info.is_joined != '1') || !isDFSTour) && balanceAccToMaxPercent < EntryFee && CurrencyType != 2 &&
                                <Row className="p-0">
                                    <Col xs={12} className="p-0">
                                        {
                                            this.state.refreshField &&
                                            <div className={"amount-subtext amount-subtext-font10 input-label-spacing" +  (Constants.SELECTED_GAMET == Constants.GameType.PropsFantasy ? " input-label-spacing-gst " : "" )+ (this.state.AmountToAdd != 0 ? ' field-fill' : ' disablelabel')}>
                                                <span className="amount-formlabel">{AppLabels.AMOUNT_TO_ADD}</span>
                                                <FormGroup
                                                    className='input-label-center input-transparent '
                                                    controlId="formBasicText">
                                                    <FloatingLabel
                                                        autoComplete='off'
                                                        styles={Constants.DARK_THEME_ENABLE ? darkInputStyleLeft : inputStyleLeft}
                                                        id='addAmt'
                                                        name='addAmt'
                                                        value={this.state.AmountToAdd}
                                                        placeholder={''}
                                                        type='text'
                                                        disabled
                                                        onChange={this.onChange}
                                                    />
                                                </FormGroup>
                                                <span className="currency-symbol">
                                                    {Utilities.getMasterData().currency_code}
                                                    {
                                                        this.state.AmountToAdd == 0 &&
                                                        <span className="text-0">0</span>
                                                    }
                                                </span>
                                            </div>
                                        }
                                        <div className="add-amount-options">
                                            <a href className="amount-option" onClick={() => this.addAmount(100)}>
                                                <span>+</span> {Utilities.getMasterData().currency_code} 100
                                            </a>
                                            <a href className="amount-option" onClick={() => this.addAmount(200)}>
                                                <span>+</span> {Utilities.getMasterData().currency_code} 200
                                            </a>
                                            <a href className="amount-option" onClick={() => this.addAmount(500)}>
                                                <span>+</span> {Utilities.getMasterData().currency_code} 500
                                            </a>
                                        </div>
                                    </Col>
                                </Row>
                            } */}
                            {
                                Utilities.getMasterData().a_free_to_play == '1' && Constants.SELECTED_GAMET == Constants.GameType.PickemTournament && this.state.lobbyDataItem &&
                                <div className="tournament-name-f2f">
                                    {this.state.lobbyDataItem.name}
                                </div>
                            }
                            {/* {Utilities.getMasterData().a_free_to_play == '0' && <Row className="p-0">
                                <Col xs={12} className="p-0">
                                    <div className="amount-subtext amount-subtext-font10">
                                        {
                                            Utilities.getMasterData().int_version == 1 ? AppLabels.BY_JOINING_THIS_CONTEST_ACCEPTING + ' ' :
                                                AppLabels.BY_JOINING_THIS_CONTEST + WSC.AppName + ' ' + AppLabels.TC + ' '
                                        }
                                        {
                                            (Utilities.getMasterData().bs_a == 1 && bsL > 0) && <>
                                                {
                                                    AppLabels.and_I_am_not_a2
                                                }
                                                {banStates.slice(0, bsL > 5 ? 5 : bsL).join(', ')}
                                                {bsL > 5 && <OverlayTrigger rootClose trigger={['click']} placement="left" overlay={
                                                    <Tooltip id="tooltip" className="tooltip-featured">
                                                        <strong>{banStates.join(', ')}</strong>
                                                    </Tooltip>
                                                }><i style={{ padding: 3, fontSize: 12 }} className="icon-info" onClick={(event) => event.stopPropagation()} /></OverlayTrigger>}
                                                {
                                                    AppLabels.and_I_am_not_txt
                                                }
                                            </>
                                        }
                                        {
                                            AppLabels.AGREE_TO_CONTACTED_BY + WSC.AppName + AppLabels.AND_THEIR_PARTNERS
                                        }
                                        {
                                            Utilities.getMasterData().int_version != 1 &&
                                            <a className='primary' target='_blank' href="/terms-condition"> {AppLabels.GO_TO} {AppLabels.TC} </a>
                                        }
                                    </div>
                                </Col>
                            </Row>} */}
                            {((isDFSTour && TourDetail.user_info.is_joined != '1') || !isDFSTour) && (CurrencyType != 2 && EntryFee > 0 && !this.state.showPromoCode && lineUpMasterIdArray.length <= 1) &&
                                this.ShowPromoCode()
                            }
                        </React.Fragment>
                    }
                    {Utilities.getMasterData().allow_tp == 0 &&  (this.state.mUserBalance.cb_balance || 0) <= 0 && CurrencyType != 2 && EntryFee > 0 && this.state.showPromoCode && !isNetworkFantasyContest && !isDFSTour && !PickFantasy && !hideExtraSec && !isPropsFantasy &&
                        <div>
                            <FormGroup
                                className='input-label-center input-with-cancel input-with-promo-gst'
                                controlId="formBasicText">
                                <div className="promocode-input promocode-floating-label">
                                    {
                                        isChanged ?
                                            <FloatingLabel
                                                autoComplete='off'
                                                styles={Constants.DARK_THEME_ENABLE ? darkInputStyleLeft : { ...inputStyleLeft, label: { ...inputStyleLeft.label, fontSize: "14px !important" } }}
                                                id='promoCode'
                                                name='promoCode'
                                                placeholder={AppLabels.ENTER_PROMO_CODE}
                                                type='text'
                                                onChange={this.handleChange}
                                                value={promoCode}
                                                maxLength={100}
                                                disabled={isDisabled} />
                                            : <div className='input-label-center input-with-cancel'
                                                styles={inputStyle} />
                                    }
                                    {isDisabled &&
                                        <i onClick={() => this.removePromoCode()} className="icon-close"></i>
                                    }
                                </div>
                                {
                                    !isNetworkFantasyContest && !isDisabled &&
                                    <a onClick={() => this.callGetPromoCodeDetailApi(promoCode)} className={"promo-btn" + (promoCode.length < 4 ? " disabled" : "")}>
                                        {AppLabels.APPLY}
                                    </a>
                                }
                            </FormGroup>
                        </div>}
                    {
                        !isDFSTour && !hideExtraSec && !isProps && !isPropsFantasy &&
                        <div className="text-center promocode-congrats">
                            {isDisabled &&
                                <React.Fragment>
                                    {AppLabels.PROMO_TEXT1}
                                    <span className="teal-color text-bold">
                                        {Utilities.getMasterData().currency_code}
                                        {(parseFloat(EntryFee) - parseFloat(entryFeeAfterPromoCode)).toFixed(2)}
                                    </span>
                                    {AppLabels.PROMO_TEXT2}
                                    <span className="teal-color text-bold">
                                        {Utilities.getMasterData().currency_code}{entryFeeAfterPromoCode}
                                    </span>.
                                </React.Fragment>
                            }
                            {!isDisabled &&
                                <React.Fragment>
                                    <span className="text-danger">
                                        {this.state.promoCodeErrorMsg}
                                    </span>
                                </React.Fragment>
                            }
                        </div>
                    }
                </Modal.Body>
                <Modal.Footer className='custom-modal-footer dual-btn-footer'>
                    {refreshAddFundsBtn &&
                        <a href className={"joinContestConfirm single-text" + (clickOnce && selectedTeam != '' ? ' click-disabled' : '')}
                            onClick={() => {
                                this.setState({ clickOnce: selectedTeam != '' },
                                    () => {
                                        if ((bn_state == 1 || bn_state == 2) && FixturedContestItem.entry_fee > 0) {
                                            Utilities.bannedStateToast(bn_state)
                                        }
                                        else {
                                            if (isDFSTour && TourDetail.user_info.is_joined == '1') {
                                                ConfirmationClickEvent(this.state, context, totalValuForJoin);
                                            }
                                            else if (Constants.OnlyCoinsFlow == 1 || Constants.OnlyCoinsFlow == 2) {
                                                var currentEntryFee = 0;
                                                currentEntryFee = this.state.entryFeeOfContest;
                                                if (
                                                    (FixturedContestItem.currency_type == 2 && (parseInt(currentEntryFee) <= parseInt(balanceAccToMaxPercent))) ||
                                                    ((FixturedContestItem.currency_type != 2 && (parseFloat(currentEntryFee) <= parseFloat(balanceAccToMaxPercent)))  || (Number(realUsed) + Number(discountPointWorth) + Number(winningUsed) >= (Number(this.state.FixturedContestItem.entry_fee) - Number(maxBonusAllowedAmount))))
                                                ) {
                                                    (Utilities.getMasterData().a_aadhar == "1") ?
                                                        ((profileData && profileData.aadhar_status == "1") || ((FixturedContestItem.entry_fee > 0) || (Number(realUsed) + Number(discountPointWorth) + Number(winningUsed) >= (Number(this.state.FixturedContestItem.entry_fee) - Number(maxBonusAllowedAmount))))) ?
                                                            ConfirmationClickEvent(this.state, context, FixturedContestItem, totalValuForJoin,totalValuForJoin)
                                                            :
                                                            this.aadharConfirmation()
                                                        :
                                                        ConfirmationClickEvent(this.state, context,totalValuForJoin, totalValuForJoin)
                                                }
                                                else {
                                                    if (FixturedContestItem.currency_type == 2 && Utilities.getMasterData().allow_buy_coin == 1) {
                                                        this.goToBuyCoins()
                                                    }
                                                    else {
                                                        if (FixturedContestItem.currency_type == 2) {
                                                            if (Constants.EnableBuyCoin) {
                                                                if (bn_state == 1 || bn_state == 2) {
                                                                    if (FixturedContestItem.entry_fee > 0) {
                                                                        Utilities.bannedStateToast()
                                                                    }
                                                                    else {
                                                                        this.goToBuyCoins()
                                                                    }
                                                                }
                                                                else if (bn_state == 0) {
                                                                    (Utilities.getMasterData().a_aadhar == "1") ?
                                                                        ((profileData && profileData.aadhar_status == "1") || FixturedContestItem.entry_fee > 0) ?
                                                                            this.goToBuyCoins()
                                                                            :
                                                                            this.aadharConfirmation()
                                                                        :
                                                                        this.goToBuyCoins()
                                                                }
                                                                else {
                                                                    this.goToBuyCoins()
                                                                }
                                                            }
                                                        }
                                                        else {
                                                            (Utilities.getMasterData().a_aadhar == "1") ?
                                                                ((profileData && profileData.aadhar_status == "1") || FixturedContestItem.entry_fee > 0)
                                                                    ?
                                                                    ConfirmationClickEvent(this.state, context, FixturedContestItem, totalValuForJoin)
                                                                    :
                                                                    this.aadharConfirmation()
                                                                :
                                                                ConfirmationClickEvent(this.state, context, totalValuForJoin)
                                                        }
                                                    }
                                                }
                                            }
                                            else {
                                                if (Utilities.getMasterData().a_aadhar == "1" && FixturedContestItem.entry_fee > 0) {
                                                    if (WSManager.getProfile().aadhar_status == 1) {
                                                        ConfirmationClickEvent(this.state, context, totalValuForJoin);
                                                    }
                                                    else {
                                                        this.aadharConfirmation()
                                                    }
                                                }
                                                else {
                                                    ConfirmationClickEvent(this.state, context, totalValuForJoin);
                                                }
                                            }
                                            setTimeout(() => {
                                                this.setState({ clickOnce: false })
                                            }, 3000);
                                        }
                                    });
                            }}>
                            {
                                isDFSTour && TourDetail.user_info.is_joined == '1' ?
                                    AppLabels.JOIN_FIXTURE
                                    :
                                    ((CurrencyType != 2 && (parseFloat(balanceAccToMaxPercent) >= parseFloat(entryFeeOfContest)) || (Number(realUsed) + Number(discountPointWorth) + Number(winningUsed) >= (Number(this.state.FixturedContestItem.entry_fee) - Number(maxBonusAllowedAmount))))
                                        ||
                                        (CurrencyType == 2 && (parseInt(balanceAccToMaxPercent) >= parseInt(entryFeeOfContest)))) ?
                                        ((isDFSTour || isPickemTournament || isDFSTournament) ? AppLabels.JOIN_TOURNAMENT_TEXT : (isProps || isQuiz) ? AppLabels.CONFIRM : AppLabels.JOIN_CONTEST) :
                                        Constants.SELECTED_GAMET != Constants.GameType.Free2Play ?
                                            (CurrencyType == 2
                                                ?
                                                Utilities.getMasterData().allow_tp == 1 ?
                                                    (AppLabels.INSUFFICIENT_FUNDS) :
                                                    ((isDFSTour || isDFSTournament) ? AppLabels.ADD_COIN_AND_JOIN_TOURNAMENT : AppLabels.ADD_COIN_AND_JOIN_CONTEST)
                                                :
                                                ((isDFSTour || isDFSTournament) ? AppLabels.ADD_FUND_JOIN_TOURNAMENT : AppLabels.ADD_FUND_JOIN_CONTEST)
                                            )
                                            :
                                            (isDFSTour ? AppLabels.JOIN_TOURNAMENT_TEXT : isProps ? AppLabels.CONFIRM : AppLabels.JOIN_CONTEST)
                            }
                        </a>
                    }
                </Modal.Footer>
            </Modal>
        );
    }
}
ConfirmationPopup.defaultProps = {
    isProps: false,
    isQuiz: false,
    isStockF: false,
    isStockPF: false,
    isResponsive: false,
    propsData: {}
}
export default withRouter(ConfirmationPopup)