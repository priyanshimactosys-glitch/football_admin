import React from 'react';
import { FormGroup, FormControl, ControlLabel, OverlayTrigger, Tooltip } from 'react-bootstrap';
import Images from '../../components/images';
import * as WSC from "../../WSHelper/WSConstants";
import { AppLabels } from "../../helper/AppLabels";
import { CommonLabels } from '../../helper/AppLabels';
import { Helmet } from "react-helmet";
import MetaData from "../../helper/MetaData";
import { ApplyPromoCode } from "../../Modals";
import { Utilities, _Map, formatEntryFee, isResponsiveModule } from '../../Utilities/Utilities';
import CustomHeader from '../../components/CustomHeader';
import { getDealsAPI, getPromoCodes, validateFundPromo, btcPay, getUserAadharDetail, getUserProfile, getTPUserProfile, getMechandiseData } from '../../WSHelper/WSCallings';
import { BanStateEnabled, DARK_THEME_ENABLE } from '../../helper/Constants';
import WSManager from '../../WSHelper/WSManager';
import Validation from "../../helper/Validation";
import * as Constants from "../../helper/Constants";
import ls from 'local-storage';
import { Trans } from 'react-i18next';
import CustomLoader from '../../helper/CustomLoader';
import ManualPG from './ManualPG';
import LazyImage from 'LazyImage';
import GovtTaxModal from './GovtTaxModal';
import { motion, AnimatePresence } from 'framer-motion';
var hostName = window.location.host;
var fUrl = window.location.protocol + '//' + hostName + "/my-wallet?status=failure"
var sUrl = window.location.protocol + '//' + hostName + "/my-wallet?status=success"
var pUrl = window.location.protocol + '//' + hostName + "/my-wallet?status=pending"
export default class AddFunds extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            otherDeals: [],
            allDeals: [],
            promoCodes: [],
            bestDeal: '',
            selectedDeal: '',
            amount: this.props.location.state ? this.props.location.state.amountToAdd : '150',
            isBeastDealSelected: false,
            showPromoCode: false,
            mPromoCodeObj: '',
            fromConfimPopUpFunds: this.props.location && this.props.location.fromConfirmPopupAddFunds || this.props.location.state && this.props.location.state.fromConfirmPopupAddFunds,
            contestDataForFunds: ((this.props.location && this.props.location.contestDataForFunds) || (this.props.location.state && this.props.location.state.contestDataForFunds)),
            isStockF: this.props.location && this.props.location.isStockF,
            fromBuyCoin: this.props.location.state && this.props.location.state.fromBuyCoin ? this.props.location.state.fromBuyCoin : '',
            AddAmt: this.props.location.state && this.props.location.state.amountToAdd ? this.props.location.state.amountToAdd : this.props.location.contestDataForFunds ? this.props.location.contestDataForFunds.AmountToAdd : '',
            RFContestId: '',
            isDFSTour: this.props && this.props.location && this.props.location.state && this.props.location.state.isDFSTour ? this.props.location.state.isDFSTour : false,
            isDFSTournamentJoin: this.props && this.props.location && this.props.location.state && this.props.location.state.isDFSTournamentJoin ? this.props.location.state.isDFSTournamentJoin : false,
            isAmountEnter: 0,
            filedPromoCode: '',
            seeMorePromoCode: false,
            PromoCodeListLength: 0,
            isStockPF: this.props.location.isStockPF,
            isLoading: false,
            minDepositAmt: Utilities.getMasterData().min_deposit || 0,
            maxDepositAmt: Utilities.getMasterData().max_deposit || 0,
            aadharData: '',
            profileData: '',
            actualAmountPayable: '',
            actualAmountShow: false,
            haveGSTNumber: false,
            GSTNumber: '',
            editGSTNumber: false,
            GSTValidation: false,
            cashBack: "",
            hasError: false,
            GSTModal: false,
            isExpanded: false,
            userBalance: "",
            coin_balance: "",
            merchandiseData: {
                dfs: [],
                dfsTournament: [],
                pickem: []
            },
            showTooltip: true,
            cashbackAmt: '',
            winningAmt: "",
            depositAmt: '',
            currentBalanceView: false,
            currentBalanceAll: true,
            selectValueAmt: false
        }
    }
    componentDidMount() {
        const userBalanceGet = ls.get('userBalance');
        let mAllDeals = this.state.allDeals;
        let isExist = mAllDeals.filter(item => item.amount == this.state.amount)
        this.setState({
            userBalance: Utilities.getTotalBalance(userBalanceGet),
            coin_balance: userBalanceGet.point_balance,
            cashbackAmt: userBalanceGet.cb_balance,
            winningAmt: userBalanceGet.winning_amount,
            depositAmt: userBalanceGet.real_amount,
            currentBalanceAll: this.state.amount == 0 ? false : true,
            selectedDeal: (isExist.length > 0 ? isExist[0] : ''),
            isBeastDealSelected: (isExist.length > 0),
        })
        window.addEventListener('scroll', this.handleDivScroll, { passive: true })
        if (Utilities.getMasterData().a_free_to_play == 1) {
            this.getMerchandiseData();
        }


        if (this.props && this.props.location && this.props.location.contestDataForFunds) {
            sessionStorage.setItem('lobbyDataItem', JSON.stringify(this.props.location.contestDataForFunds.lobbyDataItem, null, 2))
        }
        Utilities.gtmEventFire('deposit_add_fund');
        const GSTAmt = this.props && this.props.location && this.props.location.state && this.props.location.state.amountToAdd
        const GST = (GSTAmt * Utilities.getMasterData().gst_rate / 100);
        const bothValueAdd = parseFloat(GSTAmt) + parseFloat(GST)
        const valueAdd = Math.ceil(bothValueAdd)
        if ((Utilities.getMasterData().gst_mode == "inclusive") && this.props.location.inclusive) {
            this.setState({
                amount: valueAdd, AddAmt: valueAdd, selectedDeal: (isExist.length > 0 ? isExist[0] : ''),
                isBeastDealSelected: (isExist.length > 0)
            }, () => this.GSTIncludeActual())
        } else {
            this.setState({
                amount: this.props && this.props.location && this.props.location.state && this.props.location.state.amountToAdd ? this.props.location.state.amountToAdd : "150",
                AddAmt: this.props && this.props.location && this.props.location.state && this.props.location.state && this.props.location.state.amountToAdd ? this.props.location.state.amountToAdd : this.props && this.props.location && this.props.location.contestDataForFunds ? this.props && this.props.location && this.props.location.contestDataForFunds.AmountToAdd : '',
                selectedDeal: (isExist.length > 0 ? isExist[0] : ''),
                isBeastDealSelected: (isExist.length > 0),
            }, () => this.GSTIncludeActual())
        }
        if (this.state.fromConfimPopUpFunds) {
            this.setState({ actualAmountShow: true }, () => this.GSTIncludeActual())
        }
        if (Constants.SELECTED_GAMET == Constants.GameType.DFS && Constants.RFContestId != '') {
            this.setState({
                RFContestId: Constants.RFContestId
            })
        }
        this.getPromoCodesApiCall()

        if (Utilities.getMasterData().a_deal == 1) {
            this.getDeals()
        }
        else {
            this.setState({
                amount: this.state.AddAmt || '150',
                selectedDeal: (isExist.length > 0 ? isExist[0] : ''),
                isBeastDealSelected: (isExist.length > 0),
            })
        }
        let bslist = ls.get('bslist')
        let banStates = Object.keys(bslist || {});
        if (BanStateEnabled && !WSManager.getProfile().master_state_id && Utilities.getMasterData().a_aadhar != "1") {
            CustomHeader.showBanStateModal({ isFrom: 'addFunds' });
        } else if (BanStateEnabled && banStates.includes(WSManager.getProfile().master_state_id)) {
            CustomHeader.showBanStateMSGModal({ isFrom: 'addFunds', title: 'You are unable to Deposit Funds', Msg1: 'Sorry, but players from ', Msg2: ' are not able to deposit funds at this time' });
        }
        Utilities.setScreenName('addfunds')
        if (WSManager.loggedIn() && Utilities.getMasterData().a_aadhar == "1") {
            if (WSManager.getProfile().aadhar_status != 1) {
                getUserAadharDetail().then((responseJson) => {
                    if (responseJson && responseJson.response_code == WSC.successCode) {
                        this.setState({ aadharData: responseJson.data }, () => {
                            WSManager.updateProfile(this.state.aadharData)
                        });
                    }
                })
            }
            else {
                let aadarData = {
                    'aadhar_status': WSManager.getProfile().aadhar_status,
                    "aadhar_id": WSManager.getProfile().aadhar_detail.aadhar_id
                }
                this.setState({ aadharData: aadarData });
            }
        }
        if (WSManager.loggedIn()) {
            const API = Utilities.getMasterData().allow_tp == 0 ? getUserProfile() : getTPUserProfile();
            API.then((responseJson) => {
                if (responseJson && responseJson.response_code == WSC.successCode) {
                    this.setState({ profileData: responseJson.data, GSTNumber: responseJson.data.gst_number ? responseJson.data.gst_number : "", GSTValidation: responseJson.data.gst_number ? true : false });
                }
            })
        }
    }
    componentWillUnmount() {
        window.removeEventListener('scroll', this.handleDivScroll)
    }
    getDeals() {
        let param = {}
        this.setState({ isLoaderShow: true })
        getDealsAPI(param).then((responseJson) => {
            if (responseJson.response_code == WSC.successCode) {
                this.setState({ allDeals: responseJson.data })
                this.getBestDeal(responseJson.data)
            }
        })
    }
    getPromoCodesApiCall() {
        let param = {}
        this.setState({ isLoaderShow: true })
        getPromoCodes(param).then((responseJson) => {
            if (responseJson.response_code == WSC.successCode) {
                this.setState({ promoCodes: responseJson.data })
                if (responseJson.data && responseJson.data.length > 0 && responseJson.data.length > 2) {
                    this.setState({ PromoCodeListLength: 2, seeMorePromoCode: true })
                }
                else if (responseJson.data && responseJson.data.length > 0 && responseJson.data.length <= 2) {
                    this.setState({ PromoCodeListLength: responseJson.data.length, seeMorePromoCode: false })
                }
            }
            this.setState({ isLoaderShow: false })

        })
    }
    getBestDeal(deals) {
        let bestDealIndex = 0;
        let bestDeal = deals[bestDealIndex];
        let mAllDeals = this.state.allDeals;
        let isExist = mAllDeals.filter(item => item.amount == this.state.amount)
        if (bestDeal) {
            let bestDealAdditionalAmt = (parseFloat(bestDeal.bonus) + parseFloat(bestDeal.cash)) / parseFloat(bestDeal.amount);
            for (let i = 0; i < deals.length; i++) {
                let tempAdditionalAmt = (parseFloat(deals[i].bonus) + parseFloat(deals[i].cash)) / parseFloat(deals[i].amount);
                if (tempAdditionalAmt >= bestDealAdditionalAmt) {
                    bestDealAdditionalAmt = tempAdditionalAmt;
                    bestDealIndex = i;
                    bestDeal = deals[bestDealIndex];
                }
            }
            let otherDeals = deals.filter(item => item != bestDeal);
            this.setState({
                bestDeal: bestDeal,
                otherDeals: otherDeals,
                selectedDeal: '',
                amount: this.state.fromConfimPopUpFunds ? this.state.AddAmt : (this.state.fromBuyCoin ? this.state.AddAmt : '150'),
                selectedDeal: (isExist.length > 0 ? isExist[0] : ''),
                isBeastDealSelected: (isExist.length > 0),
                // isBeastDealSelected: false
            })
        }
        else {
            this.setState({
                amount: this.state.AddAmt,
            }, () => {
                this.handleChange(null, this.state.amount)
            })
        }
        setTimeout(() => {
            const dictOpinion = ls.get('fromOpinion')
            if (dictOpinion && dictOpinion.params && dictOpinion.params.amount) {
                this.setState({ amount: parseFloat(dictOpinion.params.amount).toFixed(2) })
            }
        }, 100);
    }
    handleChange = (e, amount) => {
        let amt = e ? e.target.value : amount;
        let mAllDeals = this.state.allDeals;
        let isExist = mAllDeals.filter(item => item.amount == amt)
        const { state = {} } = this.props.location
        this.setState({ hasError: Number(amt) < Number(state.entry_fee) });
        this.setState({ isAmountEnter: 0 })
        this.setState({
            amount: amt,
            selectedDeal: (isExist.length > 0 ? isExist[0] : ''),
            isBeastDealSelected: (isExist.length > 0),
            mPromoCodeObj: '',
            actualAmountShow: true,
            fromConfimPopUpFunds: false,
            currentBalanceAll: amt == 0 ? false : true
        },
            () => this.GSTIncludeActual()
        )
        if (amt == '') {
            this.setState({
                amount: '',
                selectedDeal: '',
                actualAmountShow: false
            })
        }
    }
    handleChangePromoCode = (e) => {
        let promoCode = e.target.value;
        if (promoCode != '') {
            this.setState({ filedPromoCode: promoCode })
        }
        else {
            this.setState({ filedPromoCode: '' })
        }
    }

    goToPaymentOptions() {
        localStorage.removeItem('isAddFundsClicked')
        const { GSTValidation, haveGSTNumber, editGSTNumber } = this.state;
        if ((haveGSTNumber && !GSTValidation) || (haveGSTNumber && !editGSTNumber && !GSTValidation)) {
            Utilities.showToast(CommonLabels.PLEASE_ENTER_VALID_GST_NUMBER, 2500)
        } else {
            let inputAmt = this.state.amount != '' ? this.state.amount : this.state.selectedDeal.amount;
            let isBtc = Utilities.getMasterData().a_btcpay == 1
            if (parseFloat(inputAmt || 0) >= this.state.minDepositAmt && parseFloat(inputAmt || 0) <= this.state.maxDepositAmt && !isBtc) {
                this.props.history.push({
                    pathname: '/payment-method', state: {
                        amount: this.state.amount != '' ? this.state.amount : this.state.selectedDeal.amount,
                        selectedDeal: this.state.selectedDeal,
                        fromConfimPopUpFunds: this.state.fromConfimPopUpFunds,
                        promoCode: this.state.mPromoCodeObj ? this.state.mPromoCodeObj.promo_code : '',
                        isReverseF: this.props && this.props.location.isReverseF || false,
                        isDFSTour: this.state.isDFSTour || false,
                        isDFSTournamentJoin: this.state.isDFSTournamentJoin || false,
                        isStockF: this.state.isStockF || false,
                        isStockPF: this.state.isStockPF || false,
                        amountActual: this.state.actualAmountPayable != '' ? this.state.actualAmountPayable : this.state.selectedDeal.amount,
                        GSTNumber: this.state.GSTNumber,
                        LQLobyyData: this.props.location.state && this.props.location.state.LQLobyyData,
                        profileData:this.state.profileData
                    }
                })
                Utilities.gtmEventFire('funds_initiated');
            }
            else if (parseFloat(inputAmt || 0) >= this.state.minDepositAmt && parseFloat(inputAmt || 0) <= this.state.maxDepositAmt && isBtc) {
                this.DepositBtcPay()
            }
            else {
                let TextMSG = AppLabels.ENTERED_AMOUNT_MUST_BE_BTWN.replace('#MIN', this.state.minDepositAmt)
                TextMSG = TextMSG.replace('#MAX', this.state.maxDepositAmt)
                Utilities.showToast(TextMSG, 2500)
            }
        }

    }
    PromoCodeShow = () => {
        let inputAmt = this.state.amount != '' ? this.state.amount : this.state.selectedDeal.amount;
        if ((inputAmt != undefined && inputAmt && inputAmt.toString() || '').trim() != '' && parseFloat(inputAmt) >= this.state.minDepositAmt && parseFloat(inputAmt) <= this.state.maxDepositAmt) {
            this.setState({
                showPromoCode: true,
            });
        }
        else {
            let TextMSG = AppLabels.ENTERED_AMOUNT_MUST_BE_BTWN.replace('#MIN', this.state.minDepositAmt)
            TextMSG = TextMSG.replace('#MAX', this.state.maxDepositAmt)
            Utilities.showToast(TextMSG, 2500);
        }
    }
    PromoCodeHide = () => {
        this.setState({
            showPromoCode: false,
        });
    }
    onApplyPromoCode = (obj) => {
        this.validatePromoCode(obj.promo_code)
    }
    onApplyPromoCodeField = (filedPromoCode) => {
        if (filedPromoCode == '') {
            Utilities.showToast(AppLabels.PLEASE_ENTER_PROMO_CODE)
            return
        }
        this.validatePromoCode(filedPromoCode)
    }
    validatePromoCode = (filedPromoCode) => {
        if (this.state.amount) {
            let param = {
                "amount": this.state.amount,
                "promo_code": filedPromoCode
            }
            validateFundPromo(param).then((responseJson) => {
                if (responseJson.response_code == WSC.successCode) {
                    this.setState({ mPromoCodeObj: responseJson.data, isAmountEnter: 0 })
                } else {
                    Utilities.showToast(responseJson.message)
                    this.setState({ isAmountEnter: 0 })
                }
            })
        }
        else {
            this.setState({ isAmountEnter: 1 });

        }
    }
    addDescriptionMessage = (msg, data) => {
        let msgDescription = msg
        msgDescription = msgDescription.replace("{promo_code}", data.promo_code);
        msgDescription = msgDescription.replace("{discount}", data.discount);
        msgDescription = msgDescription.replace("{cash_type}", data.cash_type == 0 ? AppLabels.BONUS_CASH_CONTEST_LISTING : data.cash_type == 1 ? AppLabels.REAL_CASH : '');
        msgDescription = msgDescription.replace("{benefit_cap}", data.benefit_cap);
        msgDescription = msgDescription.replace("{cash_type}", data.cash_type == 0 ? AppLabels.BONUS_CASH_CONTEST_LISTING : data.cash_type == 1 ? AppLabels.REAL_CASH : '');
        msgDescription = msgDescription.replace("{desposit_range}", Utilities.getMasterData().currency_code + data.min_amount + "-" + Utilities.getMasterData().currency_code + data.max_amount);
        return msgDescription
    }
    showPromoCodeList = (promoCodes, slice) => {
        return (
            promoCodes.slice(0, slice).map((item, index) => {
                return (
                    <div className='promo-code-conatiner' key={index}>
                        <div className='promo-code-layout'>
                            <div className='promo-inner'>
                                <div className='description-promo-code'>
                                    {
                                        this.addDescriptionMessage(item.description, item)
                                    }
                                </div>
                                <div className='code-text'>{item.promo_code}</div>
                            </div>
                            <div onClick={() => this.onApplyPromoCode(item)} className='apply-list-btn'>{AppLabels.APPLY}</div>
                        </div>
                    </div>
                )
            })
        )
    }
    onSeeMore = () => {
        if (this.state.seeMorePromoCode) {
            this.setState({ seeMorePromoCode: false, PromoCodeListLength: this.state.promoCodes.length })
        }
        else {
            this.setState({ seeMorePromoCode: true, PromoCodeListLength: 2 })
        }
    }
    DepositBtcPay = () => {
        let param = {
            "amount": this.state.amount,
            "furl": fUrl + `&amount=${this.state.amount}`,
            "surl": sUrl + `&amount=${this.state.amount}`,
            "purl": pUrl + `&amount=${this.state.amount}`,
            "promo_code": this.state.mPromoCodeObj ? this.state.mPromoCodeObj.promo_code : '',
            "deal_id": this.state.selectedDeal ? this.state.selectedDeal.deal_id : "",
            "currency_type": 'BTC'
        }
        this.setState({ isLoading: true })
        btcPay(param).then((responseJson) => {
            if (responseJson.response_code == WSC.successCode) {
                window.location.href = responseJson.data.qr_code;
            }
            setTimeout(() => {
                this.setState({ isLoading: false })
            }, 500);
        })
    }
    // GSTIncludeActual = () => {
    //     const { AddAmt, amount, fromConfimPopUpFunds = false } = this.state;
    //     const GSTAmt = fromConfimPopUpFunds ? AddAmt : amount
    //     if (Utilities.getMasterData().gst_mode == "inclusive") {
    //         const totalGST = parseInt(Utilities.getMasterData().gst_rate) + 100;
    //         const GSTWallet = (GSTAmt * Utilities.getMasterData().gst_rate / totalGST);
    //         const WalletAmt = GSTAmt - GSTWallet
    //         const valueWallet = parseFloat(WalletAmt.toFixed(2))
    //         this.setState({ actualAmountPayable: valueWallet }, this.cashbackFunction(valueWallet))
    //     } else {
    //         const GST = (GSTAmt * Utilities.getMasterData().gst_rate / 100);
    //         const bothValueAdd = parseFloat(GSTAmt) + parseFloat(GST)
    //         const valueAdd = parseFloat(bothValueAdd).toFixed(2)
    //         this.setState({ actualAmountPayable: valueAdd }, this.cashbackFunction(valueAdd))
    //     }
    // }

    GSTIncludeActual = () => {
        const { AddAmt, amount, fromConfimPopUpFunds = false } = this.state;
        const GSTAmt = fromConfimPopUpFunds ? AddAmt : amount;
        if (Utilities.getMasterData().gst_mode == "inclusive") {
            const totalGST = parseInt(Utilities.getMasterData().gst_rate) + 100;
            const GSTWallet = (GSTAmt * Utilities.getMasterData().gst_rate / totalGST);
            const WalletAmt = GSTAmt - GSTWallet;
            const valueWallet = WalletAmt * 100 / 100;
            this.setState({ actualAmountPayable: valueWallet }, () => this.cashbackFunction(valueWallet));
        } else {
            const GST = (GSTAmt * Utilities.getMasterData().gst_rate / 100);
            const bothValueAdd = parseFloat(GSTAmt) + parseFloat(GST);
            const valueAdd = parseFloat(bothValueAdd.toFixed(2));

            this.setState({ actualAmountPayable: valueAdd }, () => this.cashbackFunction(valueAdd));
        }
    }



    GSTNumberShow = () => {
        this.setState({ haveGSTNumber: !this.state.haveGSTNumber, editGSTNumber: false })
    }
    handleChangeGSTNumber = (e) => {
        let amt = e.target.value;
        this.setState({ GSTNumber: amt, GSTValidation: false })
        this.validateField(e.target.name, e.target.value);
    }
    validateField(fieldName, value) {
        switch (fieldName) {
            case 'gstNumber':
                const GSTNoValid = (Validation.validate(fieldName, value) == 'success');
                this.setState({ GSTValidation: GSTNoValid })
                break;
        }
    }
    editGstNumber = () => {
        this.setState({ editGSTNumber: true, GSTValidation: true })
    }
    dealPicks = (bestDeal) => {
        this.setState({
            selectedDeal: bestDeal,
            amount: bestDeal.amount,
            isBeastDealSelected: true,
            actualAmountShow: true,
            fromConfimPopUpFunds: false,
            currentBalanceAll: bestDeal.amount == 0 ? false : true
        }, () => this.GSTIncludeActual())
    }
    cashbackFunction = (value) => {
        const { AddAmt, amount, fromConfimPopUpFunds } = this.state;
        const CaseBackAmt = fromConfimPopUpFunds ? AddAmt : amount
        if (Utilities.getMasterData().gst_mode == "inclusive") {
            const GSTWallet = ((value * Utilities.getMasterData().gst_bonus) / 100);
            const WalletAmt = Math.floor(GSTWallet * 100) / 100
            this.setState({ cashBack: WalletAmt })
        } else {
            const CaseBack = (CaseBackAmt * Utilities.getMasterData().gst_bonus / 100);
            const bothValueAdd = parseFloat(CaseBack).toFixed(2)
            this.setState({ cashBack: bothValueAdd })
        }
    }
    goBackPrevious = () => {
        this.props.history.goBack();
    }

    govtTaxModalShow = () => {
        this.setState({
            GSTModal: true
        })
    }
    govtTaxModalHide = () => {
        this.setState({
            GSTModal: false
        })
    }

    toggleDetails = () => {
        this.setState({
            isExpanded: !this.state.isExpanded,
        }, () => this.handleDivScroll())
    }

    getMerchandiseData = async () => {
        const param = {
            page_no: 1,
            page_size: 100,
            source: ""
        };
        try {
            const responseJson = await getMechandiseData(param);
            if (responseJson && responseJson.response_code == WSC.successCode) {
                this.setState({
                    merchandiseData: responseJson.data
                });
            }
        } catch (error) {
            console.error('Error fetching merchandise data:', error);
        }
    };

    handleDivScroll = () => {
        this.setState({ showTooltip: false });
        setTimeout(() => {
            this.setState({ showTooltip: true });
        }, 500);
    }

    balaceView = () => {
        this.setState({
            currentBalanceView: !this.state.currentBalanceView
        })
    }
    valueBlankAmt = () => {
        this.setState({ amount: "0", currentBalanceAll: false, selectedDeal: "", isBeastDealSelected: false, actualAmountShow: false }, () => this.GSTIncludeActual())
    }

    roundTo2Decimals = (num) => {
        return Number((num + 0.005).toFixed(2));
    };

    fixedValueAmt = (value) => {
        this.setState({
            amount: value,
            selectValueAmt: value,
            currentBalanceAll: true
        }, () => {
            let mAllDeals = this.state.allDeals;
            let isExist = mAllDeals.filter(item => item.amount == value)
            this.setState({
                selectedDeal: (isExist.length > 0 ? isExist[0] : ''),
                isBeastDealSelected: (isExist.length > 0),
            }, () => this.GSTIncludeActual())
        })
        setTimeout(() => {
            this.setState({ selectValueAmt: '' });
        }, 500);
    }

    render() {
        const HeaderOption = {
            back: true,
            notification: false,
            title: AppLabels.ADD_CASH,
            fromAddFund: false,
            hideShadow: true,
            isPrimary: DARK_THEME_ENABLE ? false : true,
            showBal: false //Constants.OnlyCoinsFlow == 0
        }
        const { AddAmt, fromConfimPopUpFunds, selectedDeal, bestDeal, isBeastDealSelected, amount, showPromoCode, mPromoCodeObj, promoCodes, seeMorePromoCode, isLoading, actualAmountPayable, actualAmountShow, haveGSTNumber, GSTNumber, editGSTNumber, GSTValidation, profileData, cashBack, GSTModal, isExpanded, currentBalanceView, currentBalanceAll, selectValueAmt } = this.state;
        let textBonus = CommonLabels.GET_BONUS_CASHBACK_TEXT.replace('₹', Utilities.getMasterData().currency_code).replace('30', cashBack)
        const GSTAmt = fromConfimPopUpFunds ? AddAmt : amount;
        const gstRate = parseInt(Utilities.getMasterData().gst_rate);
        const isInclusive = Utilities.getMasterData().gst_mode == "inclusive";

        const GSTVal = isInclusive
            ? ((GSTAmt * gstRate) / (100 + gstRate))
            : (GSTAmt * gstRate / 100);
        const GST = GSTVal;
        // BONUS

        const gstBonus = parseInt(Utilities.getMasterData().gst_bonus);

        const GSTValBonus = isInclusive
            ? ((GSTAmt * gstBonus) / (100 + gstBonus))
            : (GSTAmt * gstBonus / 100);
        const GSTBonusValue = gstBonus > 0 ? GSTValBonus : "0.00";
        let is_props = this.props.location.state && this.props.location.state.isProps ? true : false
        if (this.props.location.params) {
            ls.set('in_params', this.props.location.params)
            ls.set('isProps', is_props)
        }

        let depositeValue = Number(this.state.depositAmt) + Number(this.state.cashbackAmt)
        let finaldepositValue = Utilities.getMasterData().currency_code + parseFloat(depositeValue).toFixed(2) 

        let current_balance = Utilities.getMasterData().gst_mode == "inclusive" ? parseFloat(Number(actualAmountPayable) + Number(GST)).toFixed(2) : parseFloat(Number(actualAmountPayable)).toFixed(2);

        return (
            <>
                <div className={`web-container two-column-row pb-0 ${isResponsiveModule(1)}`} onScroll={this.handleDivScroll} style={{ height: "auto", minHeight : "auto" }}>
                    {isResponsiveModule(1) && <div className={`desk-page-heading ${isResponsiveModule(1)} `}>
                        <h1><span className="btnback-pre" onClick={this.goBackPrevious}>
                            <Trans>Back</Trans>
                        </span>
                            {AppLabels.ADD_CASH}
                        </h1>
                    </div>}
                    <div className="web-column-md">
                        {Utilities.getMasterData().a_offpg == '0' ?
                            <>
                                <div className="content-dtmain add-funds-wrapper">
                                    {isLoading && <CustomLoader />}
                                    <Helmet titleTemplate={`${MetaData.template} | %s`}>
                                        <title>{MetaData.addfunds.title}</title>
                                        <meta name="description" content={MetaData.addfunds.description} />
                                        <meta name="keywords" content={MetaData.addfunds.keywords}></meta>
                                    </Helmet>
                                    <CustomHeader {...this.props} HeaderOption={HeaderOption} />
                                    <div className='current-balance-container'>
                                        <div className="current-balance-view">
                                            <div className="current-blance-show">
                                                <i className='icon-wallet-ic' />
                                                <span>{AppLabels.CURRENT_BALANCE}</span>
                                                <i className={`icon-down-ar ${isExpanded ? 'rotate' : ''}`} onClick={() => this.toggleDetails()} />
                                            </div>
                                            <div className="balance-value">{
                                                Utilities.getMasterData().a_free_to_play == 1 ?
                                                    <div className="acc-bal">
                                                        # {AppLabels.MERCHANDISE_TXT} {this.state.merchandiseData && this.state.merchandiseData.length}
                                                    </div>
                                                    :
                                                    <div className="acc-bal">
                                                        {Constants.OnlyCoinsFlow == 1 ? <LazyImage className="coin-img" src={Images.IC_COIN} alt="" /> : Utilities.getMasterData().currency_code}{(Constants.OnlyCoinsFlow == 1 ? Math.ceil(this.state.coin_balance) : Utilities.numberWithCommas(this.state.userBalance)) || '--'}
                                                    </div>
                                            }</div>
                                        </div>
                                        <AnimatePresence>
                                            {isExpanded &&
                                                <motion.div
                                                    key="content"
                                                    initial={{ opacity: 0, height: 0 }}
                                                    animate={{ opacity: 1, height: "auto" }}
                                                    exit={{ opacity: 0, height: 0 }}
                                                    transition={{ duration: 0.4, ease: "easeInOut" }}
                                                    className="balance-total-view-wrapper"
                                                >
                                                    <div className="balance-total-view">
                                                        <div className="amount-section">
                                                            <div className="text-view-con">
                                                                <Trans>Amount Unutilised</Trans> {this.state.showTooltip ? <OverlayTrigger trigger='click' rootClose placement="bottom" overlay={
                                                                    <Tooltip id="tooltip">
                                                                        <div className="wallet-information-view">
                                                                            <div className="value-view">
                                                                                <div><Trans>Unused Deposits</Trans> :</div>
                                                                               {(Utilities.getMasterData().allow_gst == "1" || this.state.cashbackAmt > 0) && <div><Trans>Discount Points Worth</Trans> :</div>}
                                                                            </div>
                                                                            <div className="value-view">
                                                                                <div className='value-number'>{Utilities.getMasterData().currency_code}{" "}{formatEntryFee(this.state.depositAmt)}</div>
                                                                                {(Utilities.getMasterData().allow_gst == "1" || this.state.cashbackAmt > 0) && <div className='value-number'>{Utilities.getMasterData().currency_code}{" "}{formatEntryFee(this.state.cashbackAmt || 0)}</div>}
                                                                            </div>
                                                                        </div>
                                                                    </Tooltip>
                                                                }>
                                                                    <span className="icon-info" onClick={(e) => e.stopPropagation()} />
                                                                </OverlayTrigger>
                                                                    : <span className="icon-info" onClick={(e) => e.stopPropagation()} />}
                                                            </div>
                                                            <div className="amount-view">{finaldepositValue}</div>
                                                        </div>
                                                        <div className="amount-section">
                                                            <div className="text-view-con">
                                                                {AppLabels.WINNINGS}  {this.state.showTooltip ? <OverlayTrigger trigger='click' rootClose placement="bottom" overlay={
                                                                    <Tooltip id="tooltip">
                                                                        <div className="wallet-information-view">
                                                                            <div className="value-view">
                                                                                <div><Trans>Withdrawable Winnings</Trans> :</div>
                                                                            </div>
                                                                            <div className="value-view">
                                                                                <div className='value-number'>{Utilities.getMasterData().currency_code}{formatEntryFee(this.state.winningAmt)}</div>
                                                                            </div>
                                                                        </div>
                                                                    </Tooltip>
                                                                }>
                                                                    <span className="icon-info" onClick={(e) => e.stopPropagation()} />
                                                                </OverlayTrigger> : <span className="icon-info" onClick={(e) => e.stopPropagation()} />}
                                                            </div>
                                                            <div className="amount-view">{Utilities.getMasterData().currency_code}{Utilities.numberWithCommas(this.state.winningAmt)}</div>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            }
                                        </AnimatePresence>
                                    </div>
                                    <div className="add-fund-body-container">

                                        <div className='background-color-change'>
                                            <div className="amount-section-deals-view">
                                                <div className="input-section-view">
                                                    <div className='amount-add-text'>{AppLabels.AMOUNT_TO_ADD}</div>
                                                    <FormGroup className='manage-currency'>
                                                         <span className="forminput-currency">
                                                            {Utilities.getMasterData().currency_code}
                                                        </span>
                                                        <FormControl
                                                            autoComplete='off'
                                                            value={this.state.amount}
                                                            type={'number'}
                                                            placeholder={this.state.amount}
                                                            onChange={this.handleChange}
                                                            disabled={this.state.fromBuyCoin}
                                                            readOnly={this.state.fromBuyCoin}
                                                            className={`add-fund-form-control ${this.state.hasError ? 'has-error' : ''}`}
                                                        />
                                                    </FormGroup>
                                                     {this.state.amount > 0 && <span className="forminput-close" onClick={() => this.valueBlankAmt()}>
                                                            <i className='icon-ot-cancel' />
                                                        </span>}
                                                </div>
                                                <div className="amount-new-section">
                                                    <div className={`value-contianer ${selectValueAmt == "500" ? " value-contianer-select" : ""}`} onClick={() => this.fixedValueAmt(500)}>
                                                        {Utilities.getMasterData().currency_code}500
                                                    </div>
                                                    <div className={`value-contianer ml-2 ${selectValueAmt == "1000" ? " value-contianer-select" : ""}`} onClick={() => this.fixedValueAmt(1000)}>
                                                        {Utilities.getMasterData().currency_code}1,000
                                                    </div>
                                                </div>
                                            </div>

                                            {Utilities.getMasterData().allow_gst == 1 && currentBalanceAll && <div className={`GST-container ${currentBalanceView ? " GST-container-padding" : ''}`}>
                                                <div className="add-current-balance-view">
                                                    <div className="add-current-balance-text"><Trans>Add to Current Balance</Trans></div>
                                                    <div className="current-balance-value">{Utilities.getMasterData().currency_code}{formatEntryFee(current_balance)} <div className={`box-primary-view toggle-icon ${currentBalanceView ? 'rotate' : ''}`} onClick={() => this.balaceView()}>
                                                        <i className='icon-arrow-down-fill' /></div></div>
                                                </div>
                                                <AnimatePresence>
                                                    {currentBalanceView && (
                                                        <motion.div
                                                            key="content"
                                                            initial={{ opacity: 0, height: 0 }}
                                                            animate={{ opacity: 1, height: "auto" }}
                                                            exit={{ opacity: 0, height: 0 }}
                                                            transition={{ duration: 0.4, ease: "easeInOut" }}
                                                            className="collapsible-box"
                                                        >
                                                            <div className="deposite-amt-con">
                                                                <div className="deposite-amt-view">
                                                                    <div className="amt-text"><Trans>Deposit Amount (excl. Govt. Tax)</Trans> <div className='box-primary-view'>A</div> </div>
                                                                    <div className="amt-value">{Utilities.getMasterData().currency_code} {formatEntryFee(Utilities.getMasterData().gst_mode === "inclusive" ?  parseFloat(Number(actualAmountPayable)).toFixed(2) : amount)}</div>
                                                                </div>
                                                                <div className="deposite-amt-view">
                                                                    <div className="amt-text amt-text-gst" onClick={(e) => this.govtTaxModalShow(e)}> <Trans
                                                                        i18nKey="Govt Tax (<0>{{- key}}</0> GST)"
                                                                        defaults="Govt Tax (<0>{{- key}}</0> GST)"
                                                                        values={{
                                                                            key: Utilities.getMasterData().gst_rate + "%"
                                                                        }}
                                                                        components={[]}
                                                                    /></div>
                                                                    <div className="amt-value amt-value-regular">{Utilities.getMasterData().currency_code}{formatEntryFee(parseFloat(GST).toFixed(2))}</div>
                                                                </div>
                                                            </div>

                                                            <div className="deposite-amt-con">
                                                                <div className="deposite-amt-view">
                                                                    <div className="amt-text">{AppLabels.TOTAL}</div>
                                                                    <div className="amt-value amt-value-regular">{Utilities.getMasterData().currency_code}{Utilities.getMasterData().gst_mode === "inclusive" ? parseFloat(Number(actualAmountPayable) + Number(GST)).toFixed(2) : parseFloat(Number(amount) + Number(GST)).toFixed(2)}</div>
                                                                </div>
                                                                <div className="deposite-amt-view">
                                                                    <div className="amt-text"><span>%</span> <Trans>Discount Points Worth</Trans> <div className='box-primary-view'>B</div></div>
                                                                    <div className="amt-value">{Utilities.getMasterData().currency_code}{parseFloat(Number(GSTBonusValue)).toFixed(2)}</div>
                                                                </div>
                                                            </div>

                                                            <div className="deposite-amt-con">
                                                                <div className="deposite-amt-view deposite-amt-view-total">
                                                                    <div className="amt-text amt-text-bold"><Trans>Add to Current Balance</Trans> <div className='box-primary-view'>A</div>{" "}+{" "}<div className='box-primary-view'>B</div></div>
                                                                    <div className="amt-value">{Utilities.getMasterData().currency_code}{formatEntryFee(Utilities.getMasterData().gst_mode === "inclusive" ?parseFloat(Number(actualAmountPayable) + Number(GSTBonusValue)).toFixed(2) : parseFloat(Number(amount) + Number(GSTBonusValue)).toFixed(2))}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </motion.div>
                                                    )}
                                                </AnimatePresence>
                                            </div>}


                                            {/* <div>
                                            <FormGroup
                                                className={"position-relative show-currency-icn overlay-fixed-view " + (this.state.amount == '' ? ' chnage-icon-color' : '')}
                                                controlId="formBasicText"
                                            >
                                                <ControlLabel>{AppLabels.AMOUNT_TO_ADD}</ControlLabel>
                                                <FormControl
                                                    autoComplete='off'
                                                    value={this.state.amount}
                                                    type={'number'}
                                                    placeholder={'0'}
                                                    onChange={this.handleChange}
                                                    disabled={this.state.fromBuyCoin}
                                                    readOnly={this.state.fromBuyCoin}
                                                    className={`add-fund-form-control ${this.state.hasError ? 'has-error' : ''}`}
                                                />deals-text
                                                <span className="forminput-currency">
                                                    {Utilities.getMasterData().currency_code}
                                                </span>
                                            </FormGroup>
                                        </div> */}

                                            <div className="add-funds-body">
                                                {Utilities.getMasterData().a_deal == 1 &&
                                                    <React.Fragment>
                                                        {
                                                             <div className="amount-section">
                                                                            {
                                                                                this.state.otherDeals && this.state.otherDeals.map((item, idx) => {
                                                                                    return (<a key={idx}
                                                                                        onClick={() => this.dealPicks(item)}
                                                                                        className={(item.deal_id == selectedDeal.deal_id ? ' selected' : '')} href id="amt-2">{Utilities.getMasterData().currency_code} {item.amount} {item.deal_id == selectedDeal.deal_id && <i className="icon-tick-ic"></i>}</a>)
                                                                                })
                                                                            }
                                                                        </div>
                                                            // <div>
                                                            //     {
                                                            //         this.state.otherDeals && this.state.otherDeals.length <= 3 &&
                                                            //         <div className="amount-section">
                                                            //             {_Map(this.state.otherDeals, (item, idx) => {
                                                            //                 return (<a key={idx}
                                                            //                     onClick={() => this.dealPicks(item)}
                                                            //                     className={(item.deal_id == selectedDeal.deal_id ? ' selected' : '')} href id="amt-2">{Utilities.getMasterData().currency_code} {item.amount} {item.deal_id == selectedDeal.deal_id && <i className="icon-tick-ic"></i>}</a>)
                                                            //             })}
                                                            //         </div>
                                                            //     }
                                                            //     {
                                                            //         this.state.otherDeals && this.state.otherDeals.length > 3 &&
                                                            //         <div>
                                                            //             <div className="amount-section">
                                                            //                 {
                                                            //                     this.state.otherDeals && this.state.otherDeals.slice(0, 3).map((item, idx) => {
                                                            //                         return (<a key={idx}
                                                            //                             onClick={() => this.dealPicks(item)}
                                                            //                             className={(item.deal_id == selectedDeal.deal_id ? ' selected' : '')} href id="amt-2">{Utilities.getMasterData().currency_code} {item.amount} {item.deal_id == selectedDeal.deal_id && <i className="icon-tick-ic"></i>}</a>)

                                                            //                     })
                                                            //                 }
                                                            //             </div>
                                                            //             <div style={{ marginTop: 15 }} className="amount-section">
                                                            //                 {
                                                            //                     this.state.otherDeals && this.state.otherDeals.slice(3, this.state.otherDeals.length).map((item, idx) => {
                                                            //                         return (<a key={idx}
                                                            //                             onClick={() => this.dealPicks(item)}
                                                            //                             className={(item.deal_id == selectedDeal.deal_id ? ' selected' : '')} href id="amt-2">{Utilities.getMasterData().currency_code} {item.amount} {item.deal_id == selectedDeal.deal_id && <i className="icon-tick-ic"></i>}</a>)
                                                            //                     })
                                                            //                 }
                                                            //             </div>
                                                            //         </div>
                                                            //     }
                                                            // </div>
                                                        }
                                                        {bestDeal &&
                                                            <div
                                                                onClick={() => this.dealPicks(bestDeal)}
                                                                className={"best-deal " + (bestDeal.deal_id == selectedDeal.deal_id ? ' selected' : '')}>
                                                                {AppLabels.PICK_BEST_DEAL}
                                                                <span>{Utilities.getMasterData().currency_code} {bestDeal.amount}</span>
                                                                <i className="icon-scissor-ic" />
                                                            </div>
                                                        }
                                                        {
                                                            isBeastDealSelected && <div className="selected-deal-offer">
                                                                {/* <div className="deposite-heading">{AppLabels.DEPOSIT} <span>{Utilities.getMasterData().currency_code} {this.state.amount != '' ? this.state.amount : this.state.selectedDeal.amount}</span></div> */}
                                                                <div className="additional-benifit-section">
                                                                    <div className="heading">{CommonLabels.YOU_WILL_ADDITIONALLY_GET_TEXT}</div>
                                                                    <div className="bonus-offer">
                                                                        {selectedDeal.bonus > 0 && <>
                                                                            <div>
                                                                                <div className="bonus-amt"><i className="icon-bonus"></i>{selectedDeal.bonus ? selectedDeal.bonus : 0}</div>
                                                                                <div className="bonus-label">{AppLabels.BONUS_CASH}</div>
                                                                            </div>
                                                                        </>}
                                                                        <div>
                                                                            <div className="bonus-amt">{Utilities.getMasterData().currency_code}{selectedDeal.cash ? selectedDeal.cash : 0}</div>
                                                                            <div className="bonus-label">{AppLabels.REAL_CASH}</div>
                                                                        </div>
                                                                        {Utilities.getMasterData().a_coin == 1 && selectedDeal.coin > 0 && <>
                                                                            <div>
                                                                                <div className="bonus-amt"><LazyImage className="coin-img" src={Images.IC_COIN} alt="" />{selectedDeal.coin ? selectedDeal.coin : 0}</div>
                                                                                <div className="bonus-label">{AppLabels.COINS}</div>
                                                                            </div>
                                                                        </>}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        }
                                                        {/* {actualAmountShow && Utilities.getMasterData().allow_gst == 1 &&
                                                    <div className='dpst-summary'>
                                                        <div className='dpst-heading'>{CommonLabels.DEPOSITE_SUMMARY_TEXT}</div>
                                                        <div className='dpst-inner'>
                                                            <div className='dpst-amt d-flex'>
                                                                <span className='amt-txt'>{CommonLabels.DEPOSIT_AMOUNT_TEXT}</span>
                                                                <span className='amt-val'>{Utilities.getMasterData().currency_code} {parseFloat(this.state.amount).toFixed(2)}</span>
                                                            </div>
                                                            <div className='dpst-gst d-flex'>
                                                                <span className='amt-txt'>GST({Utilities.getMasterData().gst_rate}%)</span>
                                                                <span className='amt-val'>{Utilities.getMasterData().currency_code} {GST}</span>
                                                            </div>
                                                        </div>
                                                        <div className='dpst-total d-flex'><span className='inclusive-label'>{Utilities.getMasterData().gst_mode == "inclusive" ? CommonLabels.PAYTM_WALLET + ' ' + CommonLabels.AFF_AMOUNT : CommonLabels.TOTAL_PAYABLE_TEXT}</span><span className='tot-val'>{Utilities.getMasterData().currency_code} {actualAmountPayable}</span></div>
                                                    </div>
                                                } */}
                                                        {/* {Utilities.getMasterData().allow_gst == 1 && Utilities.getMasterData().gst_bonus > 0 && actualAmountShow && <div className="cashback-view">
                                                    <div className="cashback-container">
                                                        <LazyImage src={Images.CASHBACK_IMG} alt="" />
                                                        <div className="cashback-text">
                                                            {textBonus}
                                                        </div>
                                                    </div>
                                                </div>} */}
                                                    </React.Fragment>
                                                }
                                                {Utilities.getMasterData().allow_gst == 1 &&
                                                    <>
                                                        <div className="gst-number-view">
                                                            <div className='gst-checkbox-view'>
                                                                <div className="checkbox-view" onClick={() => this.GSTNumberShow()}><i className={haveGSTNumber ? 'icon-tick-ic' : ""} /></div> <span>{CommonLabels.I_HAVE_GST_NUMBER}</span>
                                                            </div>
                                                            {haveGSTNumber &&
                                                                <div className='gst-input-view'>
                                                                    {profileData && profileData.gst_number && !editGSTNumber && <div className='gst-number-text-view'>
                                                                        {profileData.gst_number} <i className='icon-edit-line' onClick={() => this.editGstNumber()} />
                                                                    </div>}
                                                                    {(profileData && profileData.gst_number == '' || editGSTNumber) &&
                                                                        <FormGroup
                                                                            className='position-relative'
                                                                            controlId="formBasicText"
                                                                        >
                                                                            <FormControl
                                                                                autoComplete='off'
                                                                                value={GSTNumber}
                                                                                type='text'
                                                                                maxLength='15'
                                                                                placeholder={CommonLabels.ENTER_15_DIGIT_GST_NUMBER}
                                                                                onChange={this.handleChangeGSTNumber}
                                                                                id='gstNumber'
                                                                                name='gstNumber'
                                                                            />
                                                                            {GSTNumber != '' && !GSTValidation && <div className='error-gst-msg'>{CommonLabels.PLEASE_ENTER_VALID_GST_NUMBER}</div>}
                                                                            {editGSTNumber && <div className='icon-view-gst-close'><i className='icon-close' onClick={() => this.setState({ editGSTNumber: false, GSTValidation: true })} /></div>}
                                                                        </FormGroup>
                                                                    }
                                                                </div>}
                                                        </div>
                                                    </>}
                                                {(!isBeastDealSelected || Utilities.getMasterData().a_deal == 0) &&
                                                    <div className='bottom-padding-add-fund'>
                                                        {mPromoCodeObj == '' ?
                                                            <div className="promo-code-section">
                                                                <div className="apply-promocode">{AppLabels.APPLY_PROMOCODE}</div>
                                                                <div className="promocode">
                                                                    <FormGroup
                                                                        controlId="formBasicText">
                                                                        <FormControl
                                                                            autoComplete='off'
                                                                            value={this.state.filedPromoCode}
                                                                            type={'text'}
                                                                            placeholder={'Type promocode here'}
                                                                            onChange={this.handleChangePromoCode} />
                                                                    </FormGroup>
                                                                    <div onClick={() => this.onApplyPromoCodeField(this.state.filedPromoCode)} className='btn-apply'>{AppLabels.APPLY}</div>
                                                                </div>
                                                                {this.state.isAmountEnter == 1 &&
                                                                    <div className='no-amount-warning'>
                                                                        <i className="icon-warning alert-icon"></i>
                                                                        <div className="please-enter-deposit"> {AppLabels.ENTER_DEPOSIT_AMOUNT_WARNING}</div>
                                                                    </div>
                                                                }
                                                                {promoCodes && promoCodes.length > 0 &&
                                                                    this.showPromoCodeList(promoCodes, this.state.PromoCodeListLength)
                                                                }
                                                                {
                                                                    promoCodes && promoCodes.length > 0 && promoCodes.length > 2 &&
                                                                    <div onClick={() => this.onSeeMore()} className='see-more-text'>{seeMorePromoCode ? AppLabels.SEE_MORE : AppLabels.SEE_LESS}</div>
                                                                }
                                                            </div>
                                                            :
                                                            <div>
                                                                <div className="promo-code-section">
                                                                    <div className="promocode-selected-container">
                                                                        <div className="selected-promo-code-layout">
                                                                            <div className="inner-layout">
                                                                                <div className="promo-code-text">{mPromoCodeObj.promo_code}</div>
                                                                                <div className="promo-code-apply-text">{AppLabels.PROMO_CODE_APPLIED_TEXT}</div>
                                                                            </div>
                                                                            <i onClick={() => this.setState({ mPromoCodeObj: "" })} className='icon-close iconc' />
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                                {
                                                                    mPromoCodeObj && <div className="selected-deal-offer">
                                                                        <div className="deposite-heading">{AppLabels.AFF_AMOUNT} <span>{Utilities.getMasterData().currency_code} {this.state.amount != '' ? this.state.amount : this.state.selectedDeal.amount}</span></div>
                                                                        <div className="additional-benifit-section">
                                                                            <div className="heading">{CommonLabels.YOU_WILL_ADDITIONALLY_GET_TEXT}</div>
                                                                            <div className="bonus-offer">
                                                                                {mPromoCodeObj.cash_type == 0 &&
                                                                                    <div>
                                                                                        <div className="bonus-amt"><i className="icon-bonus"></i>{mPromoCodeObj.discount ? mPromoCodeObj.discount : 0}</div>
                                                                                        <div className="bonus-label">{AppLabels.BONUS_CASH}</div>
                                                                                    </div>
                                                                                }
                                                                                {mPromoCodeObj.cash_type == 1 &&
                                                                                    <div>
                                                                                        <div className="bonus-amt">{Utilities.getMasterData().currency_code}{mPromoCodeObj.discount ? mPromoCodeObj.discount : 0}</div>
                                                                                        <div className="bonus-label">{AppLabels.REAL_CASH}</div>
                                                                                    </div>
                                                                                }
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                }
                                                            </div>
                                                        }
                                                    </div>
                                                }
                                                <div className={"add-fund-cash"}>
                                                    <a href
                                                        onClick={() =>
                                                            this.goToPaymentOptions()}
                                                        className={`text-center button button-primary-rounded button-primary-rounded-cash button-block ${this.state.hasError ? ' disable-gst-view' : ''}`}
                                                    ><Trans>Add</Trans> {Utilities.getMasterData().allow_gst == "0" && Utilities.getMasterData().currency_code + this.state.amount } {
                                                        Utilities.getMasterData().allow_gst == "1" &&
                                                        <>
                                                        {this.state.amount > 0 && Utilities.getMasterData().currency_code}{this.state.amount > 0 && <>{Utilities.getMasterData().gst_mode === "inclusive" ? this.state.amount : current_balance}
                                                        </>
                                                         }</>
                                                         }</a>
                                                    {/* {Constants.OnlyCoinsFlow == 0 && <div className="card-img-section">
                                                {
                                                    Utilities.getMasterData().a_btcpay != 1 &&
                                                    <LazyImage src={Utilities.getMasterData().a_crypto == 1 ? Images.C_ACCOUNT : Images.CARD_IMG} alt="" />
                                                }
                                            </div>} */}
                                                </div>
                                                {
                                                    showPromoCode &&
                                                    <ApplyPromoCode
                                                        IsPromoCodeShow={showPromoCode}
                                                        IsPromoCodeHide={this.PromoCodeHide}
                                                        onApplyPromoCode={this.onApplyPromoCode}
                                                        mAmount={amount}
                                                    />
                                                }
                                                {
                                                    GSTModal &&
                                                    <GovtTaxModal
                                                        MShow={GSTModal}
                                                        MHide={() => this.govtTaxModalHide()}
                                                    />
                                                }
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </>
                            :
                            <ManualPG />}
                    </div>
                </div>
            </>
        )
    }
}