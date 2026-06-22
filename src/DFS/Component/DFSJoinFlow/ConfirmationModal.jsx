import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Modal, Tooltip, OverlayTrigger, FormGroup } from 'react-bootstrap';
import WSManager from "WSHelper/WSManager";
import { AppLabels } from "helper/AppLabels";
import { _filter, _isEmpty, _isNull, formatEntryFee, Utilities } from 'Utilities/Utilities';
import { validateContestPromo } from 'WSHelper/WSCallings';
import Images from "components/images";
import { AppName, successCode } from 'WSHelper/WSConstants';
import * as WSC from "WSHelper/WSConstants";
import { AppSelectedSport, EnableBuyCoin, GameType, OnlyCoinsFlow, SELECTED_GAMET } from 'helper/Constants';
import LazyImage from 'LazyImage';
import { Trans } from 'react-i18next';
import { getUserLineUp } from 'DFS/Actions';
import { useHistory } from 'react-router-dom';
import DeadlinePassedModal from 'DFS/DMLobby/DeadlinePassedModal';
const ReactSelectDD = lazy(() => import('Component/CustomComponent/ReactSelectDD'));
const ConfirmationModal = ({
    show = false,
    isChildModal = false,
    isResponsive = false,
    onHide = () => { },
    fixture_data = {},
    contest_data = {},
    selectedLineUps = [],
    selectedLineUp = '',
    is_from = '',
    isSecIn,
    TeamListProps = [],
    ConfirmEvent = () => { },
    ...props }) => {
    const [modalPosting, setModalPosting] = useState(true)
    const [TeamList, setTeamList] = useState([])
    const [selectedTeam, setSelectedTeam] = useState(null)
    const [AmountToAdd, setAmountToAdd] = useState(contest_data.entry_fee)
    const [bsL, setBsL] = useState(0)
    const [banStates, setBanStates] = useState('')
    const [promoCodeErrorMsg, setPromoCodeErrorMsg] = useState('')
    const [mUserBalance, setUserBalance] = useState('')
    const [balanceAccToMaxPercent, setBalanceAccToMaxPercent] = useState('')
    const [entryFeeAfterPromoCode, setEntryFeeAfterPromoCode] = useState('')
    const [promoCode, setPromoCode] = useState('')
    const [showPromoCode, setShowPromoCode] = useState(false)
    const [clickOnce, setClickOnce] = useState(false)
    const [validAddAmount, setValidAddAmount] = useState(true)
    const [lineUpMasterIdArray, setLineUpMasterIdArray] = useState(selectedLineUps)
    const [isDisabled, setIsDisabled] = useState(false)
    const [showMatchPassedModal, setShowMatchPassedModal] = useState(false)
    const { currency_code, int_version, bs_a, allow_gst, allow_tp, a_aadhar, allow_buy_coin } = Utilities.getMasterData()
    const profileData = WSManager.getProfile()
    const bn_state = localStorage.getItem('banned_on')
    const history = useHistory();
    const handleTeamChange = (data) => {
        if (data.value == AppLabels.CREATE_NEW_TEAM) {
            WSManager.clearLineup();
            let mdata = fixture_data.match_list[0]
            delete mdata['is_tournament'];
            let urlData = { ...fixture_data, ...mdata };
            let dateformaturl = Utilities.getUtcToLocal(urlData.season_scheduled_date);
            dateformaturl = new Date(dateformaturl);
            dateformaturl = dateformaturl.getDate() + '-' + (dateformaturl.getMonth() + 1) + '-' + dateformaturl.getFullYear();
            if (urlData.home) {
                props.history.push({ pathname: '/lineup/' + urlData.home.toLowerCase() + "-vs-" + urlData.away.toLowerCase() + "-" + dateformaturl, state: { FixturedContest: contest_data, LobyyData: urlData, resetIndex: 1, current_sport: AppSelectedSport, isSecIn: isSecIn, aadharData: {} } })
            }
            else {
                let collectionName = Utilities.replaceAll(urlData.collection_name, ' ', '_');
                props.history.push({ pathname: '/lineup/' + collectionName.toLowerCase() + "-" + dateformaturl, state: { FixturedContest: contest_data, LobyyData: urlData, resetIndex: 1, current_sport: AppSelectedSport, isSecIn: isSecIn, aadharData: {} } })
            }
            onHide()
        } else {
            setSelectedTeam(data)
        }
    }
    const onChange = (e) => {
        const value = e.target.value;
        const entry_fee = contest_data.entry_fee
        setValidAddAmount(Number(value) >= Number(entry_fee))
        setAmountToAdd(value);
    }
    const addAmount = (amt) => {
        setAmountToAdd((prev) => {
            let totalAmt = prev || 0;
            const entry_fee = contest_data.entry_fee
            totalAmt = parseFloat(totalAmt) + parseFloat(amt);
            setValidAddAmount(Number(totalAmt) >= Number(entry_fee))
            return totalAmt;
        })
    }

    const userBalance = (EntryFee, maxBonusAllowed) => {
        let UserBalance = null;
        if (contest_data.currency_type != 2 && maxBonusAllowed != null && maxBonusAllowed != "") {
            UserBalance = Utilities.getMaxBonusAllowedOfEntryFeeContestWise(EntryFee, maxBonusAllowed);
        }
        else if (contest_data.currency_type == 2) {
            UserBalance = mUserBalance.point_amount
        }
        else {
            UserBalance = Utilities.getBalanceAccToMaxPercentOfEntryFee(EntryFee);
        }
        setTimeout(() => {
            setBalanceAccToMaxPercent(UserBalance)
        }, 100);
    }
    const callUserBalanceApi = () => {
        let API = Utilities.getMasterData().allow_tp == 0 ? WSC.GET_USER_BALANCE : WSC.GET_MY_TP_WALLET;
        WSManager.Rest(WSC.userURL + API, {}).then(({ response_code, data, ...responseJson }) => {
            if (response_code == successCode && Utilities.getMasterData().allow_tp == 0) {
                setUserBalance(data.user_balance)
                WSManager.setAllowedBonusPercantage(data.allowed_bonus_percantage)
                WSManager.setBalance(data.user_balance);
                setTimeout(() => {
                    setModalPosting(false)
                }, 100);
            } else if (response_code == successCode && Utilities.getMasterData().allow_tp == 1) {
                let newData = {};
                newData['point_amount'] = data.coins;
                newData['bonus_amount'] = data.bonus;
                newData['real_amount'] = data.amount;
                newData['cb_balance'] = 0;
                newData['winning_amount'] = 0;
                setUserBalance(newData)
                WSManager.setBalance(newData);
                setTimeout(() => {
                    setModalPosting(false)
                }, 100);
            } else {
                onHide()
            }
        })
    }
    const getUserLineUpListApi = ({ league_id, collection_master_id }) => {
        let param = {
            "sports_id": AppSelectedSport,
            "collection_master_id": collection_master_id,
            "league_id": league_id
        }
        const teamInit = (data) => {
            let tList = isSecIn ? _filter(data, (obj) => {
                return obj.is_2nd_inning == "1";
            }) : _filter(data, (obj) => {
                return (obj.is_2nd_inning != "1")
            })
            setTeamList(() => {
                const teams = tList.map(obj => {
                    return { value: obj, label: obj.team_name }
                })
                if (selectedLineUp) {
                    let selectedTeam = tList.find(obj => obj.value.lineup_master_id == selectedLineUp)
                    setSelectedTeam(selectedTeam)
                }
                if (is_from == 'SelectCaptainList') {
                    setSelectedTeam(teams[teams.length - 1] || null)
                }
                return [
                    ...(is_from != 'SelectCaptainList' ? [{ label: AppLabels.CREATE_NEW_TEAM, value: AppLabels.CREATE_NEW_TEAM }] : []),
                    ...teams
                ]
            })
        }
        if (!_isEmpty(TeamListProps)) {
            if (selectedLineUp) {
                let selectedTeam = TeamListProps.find(obj => obj.value.lineup_master_id == selectedLineUp)
                setSelectedTeam(selectedTeam)
            }
            setTeamList(() => {
                return [
                    ...(is_from != 'SelectCaptainList' ? [{ label: AppLabels.CREATE_NEW_TEAM, value: AppLabels.CREATE_NEW_TEAM }] : []),
                    ...TeamListProps
                ]
            })
        } else {
            getUserLineUp(param).then(({ response_code, data, message, ...responseJson }) => {
                if (response_code == successCode) {
                    teamInit(data)
                }
                else {
                    Utilities.showToast(message, 3000)
                }
            })
        }
    }
    const handleChange = (e) => {
        const value = e.target.value;
        setPromoCode(() => value || '')
        setPromoCodeErrorMsg('')
    }
    const entryFeeAccToBenefitCapOrDiscount = (mDiscountAmount) => {
        let entryFeeAfterDiscount = parseFloat(contest_data.entry_fee) - parseFloat(mDiscountAmount);
        if (entryFeeAfterDiscount < 0)
            entryFeeAfterDiscount = 0;
        setEntryFeeAfterPromoCode(entryFeeAfterDiscount == 0 ? "0" : entryFeeAfterDiscount)
        userBalance(entryFeeAfterDiscount, contest_data.max_bonus_allowed)
    }
    const callGetPromoCodeDetailApi = (promo_code) => {
        let param = {
            "promo_code": promo_code,
            "contest_id": contest_data.contest_id
        }
        validateContestPromo(param).then(({ response_code, message, data, ...responseJson }) => {
            if (response_code == successCode) {
                Utilities.showToast(AppLabels.Promocode_has_been_applied, 2500);
                setIsDisabled(true)
                entryFeeAccToBenefitCapOrDiscount(data.amount)
            } else {
                setPromoCodeErrorMsg(message)
            }
        })
    }
    const removePromoCode = () => {
        userBalance(contest_data.entry_fee, contest_data.max_bonus_allowed)
        setEntryFeeAfterPromoCode('')
        setPromoCode('')
        setPromoCodeErrorMsg('')
        setIsDisabled(false)
    }
    const goToBuyCoins = () => {
        props.history.push({ pathname: '/my-wallet' })
    }
    const aadharConfirmation = () => {
        if (profileData && profileData.aadhar_status == "0" && profileData.aadhar_detail.aadhar_id) {
            Utilities.showToast(AppLabels.VERIFICATION_PENDING_MSG, 3000);
            props.history.push({ pathname: '/aadhar-verification' })
        }
        else {
            Utilities.showToast(AppLabels.AADHAAR_NOT_UPDATED, 3000);
            props.history.push({ pathname: '/aadhar-verification' })
        }
    }
    const ConfirmationClickEvent = () => {
        const valuePromo = (Number(entryFeeAfterPromoCode) > 0 && (Number(balanceAccToMaxPercent) >= ((Number(contest_data.entry_fee)) - parseFloat(Number(contest_data.entry_fee) - Number(entryFeeAfterPromoCode)))) && ((Number(entryFeeAfterPromoCode)) >= (Number(contest_data.entry_fee) - (Number(entryFeeAfterPromoCode)))))
        const params = {
            selectedTeam,
            fixture_data,
            contest_data,
            balanceAccToMaxPercent,
            AmountToAdd,
            promoCode,
            lineUpMasterIdArray,
            valuePromo

        }
        ConfirmEvent(params)
    }
    const startMatchTimer = (item) => {
        const matchTime = new Date(Utilities.getUtcToLocal(item.season_scheduled_date)).getTime();
        const now = Date.now();
        const timeLeft = matchTime - now;
        if (timeLeft <= 0 && item.is_2nd_inning != '1') {
            setShowMatchPassedModal(true);
            return false;
        }
        return true;
    };

    const hideMatchPassedModal = () => {
        // setShowMatchPassedModal(false)
        history.push('/lobby');
    }
    const onConfirm = () => {
        setClickOnce(true)
        const isValidTime = startMatchTimer(contest_data);
        if (!isValidTime && contest_data.is_2nd_inning != '1') return;
        if ((Number(balanceAccToMaxPercent) < parseInt(contest_data.entry_fee)) && Utilities.getMasterData().allow_tp == 1) {
            Utilities.showToast(AppLabels.INSUFFICIENT_FUNDS, 3000);
            onHide()
        } else
            if ((bn_state == 1 || bn_state == 2) && contest_data.entry_fee > 0) {
                Utilities.bannedStateToast(bn_state)
            }
            else {
                if (OnlyCoinsFlow == 1 || OnlyCoinsFlow == 2) {
                    var currentEntryFee = 0;
                    currentEntryFee = contest_data.entry_fee;
                    if (
                        (contest_data.currency_type == 2 && (parseInt(currentEntryFee) <= parseInt(balanceAccToMaxPercent))) ||
                        (contest_data.currency_type != 2 && (parseFloat(currentEntryFee) <= parseFloat(balanceAccToMaxPercent)))
                    ) {
                        (a_aadhar == "1") ?
                            ((profileData && profileData.aadhar_status == "1") || contest_data.entry_fee > 0) ?
                                ConfirmationClickEvent()
                                :
                                aadharConfirmation()
                            :
                            ConfirmationClickEvent()
                    }
                    else {
                        if (contest_data.currency_type == 2 && allow_buy_coin == 1) {
                            goToBuyCoins()
                        }
                        else {
                            if (contest_data.currency_type == 2) {
                                if (EnableBuyCoin) {
                                    if (bn_state == 1 || bn_state == 2) {
                                        if (contest_data.entry_fee > 0) {
                                            Utilities.bannedStateToast()
                                        } else {
                                            goToBuyCoins()
                                        }
                                    }
                                    else if (bn_state == 0) {
                                        (Utilities.getMasterData().a_aadhar == "1") ?
                                            ((profileData && profileData.aadhar_status == "1") || contest_data.entry_fee > 0) ?
                                                goToBuyCoins()
                                                :
                                                aadharConfirmation()
                                            :
                                            goToBuyCoins()
                                    }
                                    else {
                                        goToBuyCoins()
                                    }
                                }
                            }
                            else {
                                (Utilities.getMasterData().a_aadhar == "1") ?
                                    ((profileData && profileData.aadhar_status == "1") || contest_data.entry_fee > 0)
                                        ?
                                        ConfirmationClickEvent()
                                        :
                                        aadharConfirmation()
                                    :
                                    ConfirmationClickEvent()
                            }
                        }
                    }
                }
                else {
                    if (Utilities.getMasterData().a_aadhar == "1" && contest_data.entry_fee > 0) {
                        if (WSManager.getProfile().aadhar_status == 1) {
                            ConfirmationClickEvent()
                        }
                        else {
                            aadharConfirmation()
                        }
                    }
                    else {
                        ConfirmationClickEvent()
                    }
                }
            }
    }
    const onMessageReceive = (event) => {
        if (event.data == null) { return }
        const message = event.data;
        if (message.action == 'backNative') {
            onHide();
        }
    }
    useEffect(() => {
        if (window.ReactNativeWebView) {
            window.addEventListener('message', onMessageReceive, false)
        }
        if (window.ReactNativeWebView) {
            let data = {
                action: 'native_back_disable',
                targetFunc: 'native_back_disable',
                is_history: true
            }
            window.ReactNativeWebView.postMessage(JSON.stringify(data));
        }
        return () => {
            if (window.ReactNativeWebView) {
                let data = {
                    action: 'native_back_enable',
                    targetFunc: 'native_back_enable',
                    is_history: true
                }
                window.ReactNativeWebView.postMessage(JSON.stringify(data));
            }
        };
    }, [])
    useEffect(() => {
        if (WSManager.loggedIn() && show) {
            callUserBalanceApi()
            getUserLineUpListApi(fixture_data, TeamListProps)
            if ((contest_data.currency_type != 2 && contest_data.entry_fee > 0 && !showPromoCode && selectedLineUps.length <= 1)) {
                setShowPromoCode(true)
            }
        }
        return () => { }
    }, [show])
    useEffect(() => {
        if (mUserBalance != '') {
            userBalance(contest_data.entry_fee, contest_data.max_bonus_allowed)
        }
        return () => { }
    }, [mUserBalance])

    const entryFee =  (entryFeeAfterPromoCode > 0 ? Number(entryFeeAfterPromoCode) : Number(contest_data.entry_fee));
    const maxBonusPercentage = parseFloat(contest_data.max_bonus_allowed);
    const maxBonusAllowedBalN = (entryFee * maxBonusPercentage) / 100;
    const maxBonusAllowedBal = mUserBalance.bonus_amount > 0
        ? Math.min(mUserBalance.bonus_amount, maxBonusAllowedBalN)
        : 0;
    // const maxBonusAllowedBal = mUserBalance.bonus_amount > 0 
    // ? Math.min(mUserBalance.bonus_amount, maxBonusPercentage)
    // : 0;
    const maxBonusAllowedAmount = parseFloat(maxBonusAllowedBal).toFixed(2);
    const totalEntryFee = (Number(entryFee) - Number(maxBonusAllowedAmount)) 
    const bonusDiscountGameType = SELECTED_GAMET == GameType.PickemTournament ? Utilities.getMasterData().pickem_cb_pr : SELECTED_GAMET == GameType.DFS ? Utilities.getMasterData().dfs_cb_pr : SELECTED_GAMET == GameType.PropsFantasy ? Utilities.getMasterData().allow_props.gst_cb_pr : SELECTED_GAMET == GameType.LiveFantasy ? Utilities.getMasterData().lf_cb_pr : SELECTED_GAMET == GameType.LiveQuiz ? Utilities.getMasterData().live_quiz_setting.gst_cb_pr : SELECTED_GAMET == GameType.LiveStockFantasy ? Utilities.getMasterData().alsf_setting.gst_cb_pr : ""
    const discountPointWorth = Math.min(mUserBalance.cb_balance, (totalEntryFee * bonusDiscountGameType) / 100);
    const discountPointWorthAmt = parseFloat(discountPointWorth).toFixed(2)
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
    const TotalAMT = Number(mUserBalance.real_amount) + Number(mUserBalance.cb_balance) + Number(mUserBalance.winning_amount)
    const TotalAmtValue = parseFloat(TotalAMT).toFixed(2)

    return (
        <Modal
            show={show}
            onHide={onHide}
            dialogClassName={`custom-modal thank-you-modal confirmation-modal confirmation-modal-contestlist confirmation-modal-contestlist-gst header-circular-modal joinedteam-modal ${Utilities.getMasterData().a_free_to_play == '1' ? " confirmation-modal-contestlist-new" : ""}`}
            className="center-modal confirm-new centermode-modal"
            bsClass={`${isChildModal ? 'is_child' : ''} ${isResponsive ? 'responsive-modal' : ''} modal`}
        >
            <Modal.Header closeButton onHide={onHide}>
                <div className="modal-img-wrap">
                    <div className="wrap"><i className="icon-card-ic"></i></div>
                </div>
                <div className='Confirm-header'>{AppLabels.CONFIRMATION}</div>
                {contest_data.currency_type != 2 ? <div className="amount-showing-text"><Trans>Amount Unutilised</Trans> +  {AppLabels.WINNINGS} = {currency_code}{TotalAmtValue}</div> :
                    <div className="amount-showing-text"><Trans>Amount Unutilised</Trans> = <LazyImage src={Images.IC_COIN} alt="" className="img-coin" />{formatEntryFee(Utilities.numberWithCommas(parseInt(balanceAccToMaxPercent).toFixed(2)))}</div>}
            </Modal.Header>
            {
                modalPosting ? <div className='confirmation-loading' />
                    :
                    <>
                        <Modal.Body>
                            <div className={`confirmation-balance-container ${contest_data.entry_fee == 0 ? " confirmation-balance-container-free" : ""}`}>
                                {contest_data.entry_fee > 0 && <div className="entry-container">
                                    <div className="entry-text">{AppLabels.ENTRY}</div>
                                    <div className="entry-text">{
                                        contest_data.currency_type == 2 ?
                                            <LazyImage src={Images.IC_COIN} alt="" className="img-coin" />
                                            :
                                            currency_code
                                    }
                                        {
                                            formatEntryFee(entryFeeAfterPromoCode == "" ?
                                                Utilities.numberWithCommas(contest_data.entry_fee || 0) : entryFeeAfterPromoCode)
                                        }</div>
                                </div>}
                                {(mUserBalance.bonus_amount > 0 && contest_data.max_bonus_allowed > 0 && contest_data.currency_type != 2) && <div className="discount-using-container">
                                    <div className="right-side-view">
                                        <div className="discount-using-text"><Trans>Discount using</Trans></div>
                                        <div className="discount-bonus-text"><span>%</span> <Trans>Discount Bonus</Trans> <OverlayTrigger trigger='click' rootClose placement="bottom" overlay={
                                            <Tooltip id="tooltip">
                                                <div className="wallet-information-view">
                                                    <Trans
                                                        i18nKey="Use up to <0>{{- key}}</0> of your entry fee from your discount bonus balance in this contest!"
                                                        defaults="Use up to <0>{{- key}}</0> of your entry fee from your discount bonus balance in this contest!"
                                                        values={{
                                                            key: contest_data.max_bonus_allowed + "%",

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
                                        contest_data.currency_type == 2 ?
                                            <LazyImage src={Images.IC_COIN} alt="" className="img-coin" />
                                            :
                                            currency_code
                                    }{formatEntryFee(maxBonusAllowedAmount)}</div>
                                </div>}
                                <div className={`entry-container ${(contest_data.currency_type == 2 || mUserBalance.bonus_amount == 0) ? " entry-container-top" : ""} ${contest_data.entry_fee == 0 ? " entry-container-free" : ""}`}>
                                    <div className="entry-text entry-text-bold">{contest_data.entry_fee > 0 ? AppLabels.TO_PAY : AppLabels.ENTRY} { contest_data.entry_fee > 0 && contest_data.currency_type != 2 && (mUserBalance.real_amount > 0 || mUserBalance.cb_balance > 0 || mUserBalance.winning_amount > 0) && <OverlayTrigger trigger='click' rootClose placement="bottom" overlay={
                                        <Tooltip id="tooltip">
                                            <div className="wallet-information-view">
                                                <div className="value-view">
                                                    {mUserBalance.real_amount > 0 && <div><Trans>Unused Deposits</Trans> :</div>}
                                                    {discountPointWorthAmt > 0 && <div><Trans>Discount Points Worth</Trans> :</div>}
                                                    {mUserBalance.winning_amount > 0 && <div>{AppLabels.WINNINGS} :</div>}
                                                </div>
                                                <div className="value-view">
                                                    {mUserBalance.real_amount > 0 && <div className='value-number'>{Utilities.getMasterData().currency_code}{formatEntryFee(realUsed)}</div>}
                                                    {discountPointWorthAmt > 0 && <div className='value-number'>{Utilities.getMasterData().currency_code}{formatEntryFee(parseFloat(discountPointWorthAmt).toFixed(2))}</div>}
                                                    {mUserBalance.winning_amount > 0 && <div className='value-number'>{Utilities.getMasterData().currency_code}{formatEntryFee(winningUsed)}</div>}
                                                </div>
                                            </div>
                                        </Tooltip>
                                    }>
                                        <i className="icon-info" onClick={(e) => e.stopPropagation()} />
                                    </OverlayTrigger>}</div>
                                    <div className="entry-text entry-text-bold entry-text-free">
                                    
                                        {contest_data.entry_fee > 0 ?
                                        <>
                                            {
                                            contest_data.currency_type == 2 ?
                                                <LazyImage src={Images.IC_COIN} alt="" className="img-coin" />
                                                :
                                                currency_code
                                        }
                                        {formatEntryFee(entryFeeAfterPromoCode > 0 ? (parseFloat((Number(contest_data.entry_fee) - Number(maxBonusAllowedAmount)) - parseFloat(Number(contest_data.entry_fee) - Number(entryFeeAfterPromoCode))).toFixed(2)) : parseFloat((Number(contest_data.entry_fee) - Number(maxBonusAllowedAmount))))}
                                        </>
                                        : AppLabels.FREE
                                        }
                                    
                                        
                                    </div>
                                </div>
                                <div className={`agree-text-view ${contest_data.entry_fee == 0 ? " agree-text-view-free" : "" }`}>
                                    <Trans>I agree with the standard</Trans>
                                    {
                                        int_version != 1 &&
                                        <a className='' target='_blank' href="/terms-condition"> <Trans>T&Cs</Trans> </a>
                                    }
                                </div>
                            </div>


                            {/* <div className={"fee-container fee-container-full mt20"}>
                            {
                                lineUpMasterIdArray.length <= 1 ?
                                <>
                                    <div className="lable-text small-div">{AppLabels.JOINING_TEAM_WITH}</div>
                                    <Suspense fallback={<div />}>
                                        <ReactSelectDD
                                            onChange={handleTeamChange}
                                            options={TeamList}
                                            className={`basic-select-field ${SELECTED_GAMET==GameType.DFS?'confirm-modal':''} ${TeamList.length > 0 && is_from != 'SelectCaptainList' ? 'add-create-team' : ''}`}
                                            classNamePrefix="select"
                                            value={selectedTeam}
                                            placeholder={AppLabels.SELECT_TEAM}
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
                                        />
                                    </Suspense>
                                </>
                                :
                                <>
                                    <div className="lable-text small-div multi-one">
                                        {AppLabels.JOINED_WITH1} {lineUpMasterIdArray.length} {AppLabels.JOINED_WITH2}
                                    </div>
                                </>
                            }
                        </div> */}
                            {Utilities.getMasterData().a_free_to_play != 1 && <>
                                {/* <div className="fee-container">
                                    <div className="lable-text">{AppLabels.CURRENT_BALANCE}</div>
                                    <div className="payable-amount-value">
                                        {
                                            contest_data.currency_type == 2 ?
                                                <LazyImage src={Images.IC_COIN} alt="" className="img-coin" />
                                                :
                                                currency_code
                                        }
                                        {formatEntryFee(Utilities.numberWithCommas(parseInt(balanceAccToMaxPercent).toFixed(2)))}
                                    </div>
                                </div>
                                <div className="amount-subtext">
                                    <Trans>This is the total playable balance available in you wallet.</Trans>
                                </div> */}
                                {/* <div className="fee-container">
                                    <div className='lable-text'>{AppLabels.JOINING_AMOUNT}</div>
                                    <div className="payable-amount-value">
                                        {
                                            contest_data.currency_type == 2 ?
                                                <LazyImage src={Images.IC_COIN} alt="" className="img-coin" />
                                                :
                                                currency_code
                                        }
                                        {
                                            formatEntryFee(entryFeeAfterPromoCode == "" ?
                                                Utilities.numberWithCommas(contest_data.entry_fee || 0) : entryFeeAfterPromoCode)
                                        }
                                    </div>
                                </div> */}
                                {/* {
                                    balanceAccToMaxPercent < contest_data.entry_fee && contest_data.currency_type != 2 &&
                                    <>
                                        <div className={"amount-subtext dfs amount-subtext-font10 input-label-spacing gst-amount-add" + (AmountToAdd != 0 ? ' field-fill' : ' disablelabel')}>
                                            <span className="amount-formlabel">{AppLabels.AMOUNT_TO_ADD}</span>
                                            <input disabled type="number" className={`form-control ${validAddAmount ? '' : 'has-error'}`} value={AmountToAdd} onChange={onChange} autoComplete='off' min={contest_data.entry_fee} />
                                            <span className="currency-symbol">{currency_code}</span>
                                        </div>
                                        <div className="add-amount-options">
                                            <a href className="amount-option" onClick={() => addAmount(100)}>
                                                <span>+</span> {currency_code} 100
                                            </a>
                                            <a href className="amount-option" onClick={() => addAmount(200)}>
                                                <span>+</span> {currency_code} 200
                                            </a>
                                            <a href className="amount-option" onClick={() => addAmount(500)}>
                                                <span>+</span> {currency_code} 500
                                            </a>
                                        </div>
                                    </>
                                } */}
                                {/* <div className="amount-subtext amount-subtext-font10">
                                    {
                                        int_version == 1 ? AppLabels.BY_JOINING_THIS_CONTEST_ACCEPTING + ' ' :
                                            AppLabels.BY_JOINING_THIS_CONTEST + AppName + ' ' + AppLabels.TC + ' '
                                    }
                                    {
                                        (bs_a == 1 && bsL > 0) && <>
                                            {AppLabels.and_I_am_not_a2}
                                            {banStates.slice(0, bsL > 5 ? 5 : bsL).join(', ')}
                                            {bsL > 5 && <OverlayTrigger rootClose trigger={['click']} placement="left" overlay={
                                                <Tooltip id="tooltip" className="tooltip-featured">
                                                    <strong>{banStates.join(', ')}</strong>
                                                </Tooltip>
                                            }><i style={{ padding: 3, fontSize: 12 }} className="icon-info" onClick={(event) => event.stopPropagation()} /></OverlayTrigger>}
                                            {AppLabels.and_I_am_not_txt}
                                        </>
                                    }
                                    {AppLabels.AGREE_TO_CONTACTED_BY + AppName + AppLabels.AND_THEIR_PARTNERS}
                                    {
                                        int_version != 1 &&
                                        <a className='primary' target='_blank' href="/terms-condition"> {AppLabels.GO_TO} {AppLabels.TC} </a>
                                    }
                                </div> */}
                                {
                                    allow_tp == 0 && (mUserBalance.cb_balance || 0) <= 0 && contest_data.currency_type != 2 && contest_data.entry_fee > 0 && showPromoCode && contest_data.is_network_contest != 1 &&
                                    <FormGroup
                                        className='input-label-center input-with-cancel input-with-cancel-gst'
                                        controlId="formBasicText"
                                    >
                                        <div className="promocode-input promocode-floating-label">
                                            <input
                                                className='form-control promocode-input-field'
                                                autoComplete='off'
                                                id='promoCode'
                                                name='promoCode'
                                                placeholder={AppLabels.ENTER_PROMO_CODE}
                                                type='text'
                                                onChange={handleChange}
                                                value={promoCode}
                                                maxLength={100}
                                                disabled={isDisabled} />
                                            {isDisabled &&
                                                <i onClick={() => removePromoCode()} className="icon-close"></i>
                                            }
                                        </div>
                                        {
                                            (contest_data.is_network_contest != 1 && !isDisabled) &&
                                            <a onClick={() => callGetPromoCodeDetailApi(promoCode)} className={"promo-btn" + (promoCode.length < 4 ? " disabled" : "")}>
                                                {AppLabels.APPLY}
                                            </a>
                                        }
                                    </FormGroup>
                                }
                                <div className="text-center promocode-congrats p-0">
                                    {isDisabled &&
                                        <>
                                            {AppLabels.PROMO_TEXT1}<span className="teal-color text-bold">{` ${currency_code}${(parseFloat(contest_data.entry_fee) - parseFloat(entryFeeAfterPromoCode)).toFixed(2)} `}</span>
                                            {AppLabels.PROMO_TEXT2}<span className="teal-color text-bold">{` ${currency_code}${entryFeeAfterPromoCode}`}</span>.
                                        </>
                                    }
                                    {!isDisabled &&
                                        <>
                                            <span className="text-danger">
                                                {promoCodeErrorMsg}
                                            </span>
                                        </>
                                    }
                                </div>
                            </>}
                        </Modal.Body>
                        <Modal.Footer className='custom-modal-footer dual-btn-footer'>
                            {
                                mUserBalance != '' &&
                                <a href className={`joinContestConfirm single-text${
                                    // Disable button if:
                                    // 1. Multiple lineups scenario - disable if already clicked
                                    (lineUpMasterIdArray.length > 1 && clickOnce) ||
                                    // 2. Single lineup scenario - disable if:
                                    //    - No team selected OR
                                    //    - Already clicked OR
                                    //    - Invalid amount OR
                                    //    - Second inning with selected team and clicked
                                    (lineUpMasterIdArray.length <= 1 && (_isNull(selectedTeam) || clickOnce || !validAddAmount || (isSecIn && selectedTeam && clickOnce)))
                                    ? ' click-disabled' 
                                    : ''
                                }`}
                                    onClick={() => onConfirm()}>
                                    {
                                        ((contest_data.currency_type != 2 && (Number(balanceAccToMaxPercent) >= parseInt(contest_data.entry_fee)) || (entryFeeAfterPromoCode) >= parseInt(contest_data.entry_fee))
                                            ||
                                            ((Number(balanceAccToMaxPercent) >= Number(contest_data.entry_fee)) || (Number(entryFeeAfterPromoCode) > 0 && (Number(balanceAccToMaxPercent) >= ((Number(contest_data.entry_fee)) - parseFloat(Number(contest_data.entry_fee) - Number(entryFeeAfterPromoCode)))) && ((Number(entryFeeAfterPromoCode)) >= (Number(contest_data.entry_fee) - (Number(entryFeeAfterPromoCode))))))) ?
                                            AppLabels.JOIN_CONTEST :
                                            SELECTED_GAMET != GameType.Free2Play ?
                                                (contest_data.currency_type == 2 ?
                                                    Utilities.getMasterData().allow_tp == 1 ?
                                                        (AppLabels.INSUFFICIENT_FUNDS)
                                                        :
                                                        (AppLabels.ADD_COIN_AND_JOIN_CONTEST)
                                                    :
                                                    (AppLabels.ADD_FUND_JOIN_CONTEST)
                                                )
                                                :
                                                (AppLabels.JOIN_CONTEST)
                                    }
                                </a>
                            }
                        </Modal.Footer>
                    </>
            }
            {showMatchPassedModal && WSManager.loggedIn() &&
                <DeadlinePassedModal
                    MShow={showMatchPassedModal}
                    MHide={hideMatchPassedModal}
                />
            }
        </Modal>
    );
}
export default ConfirmationModal;