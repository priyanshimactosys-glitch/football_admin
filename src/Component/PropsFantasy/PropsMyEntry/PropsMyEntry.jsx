import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import CustomHeader from '../../../components/CustomHeader';
import PropsEntry from '../Common/PropsEntry/PropsEntry';
import { AppLabels } from "../../../helper/AppLabels";
import { CommonLabels } from "../../../helper/AppLabels";
import * as WSC from "../../../WSHelper/WSConstants";
import { useLocation, useParams } from 'react-router-dom';
import { Utilities, _Map, _filter, _isEmpty, getPropsName, isMultiSportProps, isResponsiveModule } from '../../../Utilities/Utilities';
import { AppSelectedSport } from '../../../helper/Constants';
import Images from '../../../components/images';
import { ConfirmationPopup, DownloadAppBuyCoinModal, Thankyou } from '../../../Modals';
import ls from 'local-storage';
import { ClearConfirmModal, RefundModal } from '../Common';
import { getUserBalance } from '../../../WSHelper/WSCallings';
import PropsPlayerCard from '../Common/PropsModal/PropsPlayerCard';
import AddPlayerProps from 'Modals/AddPlayerProps';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import LazyImage from 'LazyImage';
import WSManager from "WSHelper/WSManager";
import { Trans } from 'react-i18next';

const ReactSelectDD = lazy(() => import('../../../Component/CustomComponent/ReactSelectDD'));
const API = {
  GET_PAYOUT_MASTER_DATA: WSC.propsURL + "props/lobby/get_payout_master_data",
  SAVE_TEAM: WSC.propsURL + "props/lobby/save_team",
  GET_USER_LINEUP: WSC.propsURL + "props/lobby/get_user_lineup",
  CANCEL_BET: WSC.propsURL + "props/lobby/cancel_bet",
}
const defaultPayout = '1'
const PropsMyEntry = (props) => {
  const { allow_props } = Utilities.getMasterData()
  const [user_team_id] = useState(props.user_team_id || useParams().user_team_id)
  const { state = {} } = useLocation()
  const HeaderOption = {
    back: true,
    notification: false,
    hideShadow: true,
    isPrimary: true,
    MLogo: true,
    user_team_id,
    isEditScreen: (state && state.isEditFlow)
  }
  const [is_contest_modal] = useState(props.is_contest_modal || (state && state.is_contest_modal))
  const [propsList, setPropsList] = useState(((is_contest_modal) || props.is_add_screen || state.isEditFlow) ? ls.get('picksListContest') || [] : ls.get('picksList') || props.seletcedProps || [])
  const [winings, setWinings] = useState(null)
  const [selectIdxPayout, setSelectIdxPayout] = useState(ls.get('payoutIdx') || defaultPayout)
  const [posting, setPosting] = useState(true)
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [showThankYouModal, setShowThankYouModal] = useState(false)
  const [addPlayerEnable, setAddPlayer] = useState(false)
  const [clearConfirmShow, setClearConfirm] = useState(false)
  const [refundModalShow, setRefundModal] = useState(false)
  const [showDAM, setShowDAM] = useState(false)
  const [is_move_lobby, setLobby] = useState(false)
  const [cancelBetConfirmShow, setCancelBetConfirm] = useState(false)
  const [pl, setPL] = useState([])
  const [propsIDs, setPropsIds] = props.is_modal ? useState(props.props_list || Utilities.getPropsIds(AppSelectedSport) || []) : useState(state ? state.props_list : Utilities.getPropsIds(AppSelectedSport) || [])
  const [userBal, setUserBal] = useState({});
  const [isEntryChanges, setEntryChanges] = useState(false);
  const [isEntryFeeChanges, setEntryFeeChanges] = useState(false);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const [winUpTo, setWinUpTo] = useState(null)
  const ref = useRef(null);
  const isPropsDark = Utilities.propsDarkThemeStatus();
  const [entryfeeType, selEntryFee] = useState((props.team_details) ? (props.team_details.currency_type == 1 ? {
    value: 1,
    label: Utilities.getMasterData().currency_code
  } : {
    value: 2,
    label: <LazyImage src={Images.IC_COIN} alt="" />
  }) : (allow_props.real_cash == 1 ? {
    value: 1,
    label: Utilities.getMasterData().currency_code
  } : {
    value: 2,
    label: <LazyImage src={Images.IC_COIN} alt="" />
  }));
  const entry_fee = Utilities.getMasterData().allow_props.min_bet || '10.00';
  const [form, setForm] = useState({
    ...(user_team_id ?
      {
        entry_fee: ((is_contest_modal && props.team_details) ? props.team_details.entry_fee : (state && state.team_details) ? state.team_details.entry_fee : entry_fee),
        isInvalid: false
      }
      :
      {
        entry_fee: entry_fee,
        isInvalid: false
      }
    )
  })
  const [master, setMaster] = useState({
    payout: [],
    user_setting: {},
    selectedPayout: {},
    selectedFlexPayout: [],
    picksRange: ''
  })
  const [showPlayerCard, setShowPlayerCard] = useState(false);
  const [player_idx, setPlayerIdx] = useState(null);
  const [playerItem, setPlayerItem] = useState({
    player_season_id: null,
    tournament_type: null,
    item: {}
  });
  const [IsFrom, setFromDta] = useState()
  const [zindex, setZindex] = useState(false);
  const resetEntryType = () => {
    selEntryFee(allow_props.real_cash == 1 ? {
      value: 1,
      label: Utilities.getMasterData().currency_code
    } : {
      value: 2,
      label: <LazyImage src={Images.IC_COIN} alt="" />
    });
  }
  let resizeWindow = () => {
    setWindowWidth(window.innerWidth);
  };
  useEffect(() => {
    if (props && props.isFrom) {
      setFromDta(props.isFrom)
    } else if (state && state.isFrom) {
      setFromDta(state.isFrom)
    }
  }, [props, state]);
  useEffect(() => {
    resizeWindow();
    setSelectIdxPayout(...[ls.get('payoutIdx') || defaultPayout])
    if (ls.get('payoutIdx')) {
      setTimeout(() => {
        setSelectIdxPayout(ls.get('payoutIdx'))
        ls.remove('payoutIdx')
      }, 100);
    }
    window.addEventListener("resize", resizeWindow);
    return () => { window.removeEventListener("resize", resizeWindow); }
  }, []);
  useEffect(() => {
    if (props.team_details) {
      setTimeout(() => {
        setForm({
          entry_fee: ((props.team_details) ? props.team_details.entry_fee : (state && state.team_details) ? state.team_details.entry_fee : ''),
          isInvalid: false
        })
      }, 500);
    }
    if (user_team_id && state && state.team_details && isResponsiveModule() && windowWidth <= 550) {
      setUpdatedData();
    } else {
      if (!(user_team_id && state && !state.apicall)) {
        if (!is_contest_modal && !props.is_modal && !is_move_lobby && isResponsiveModule() && windowWidth > 550) {
          setLobby(true)
          ls.set('is_my_entry', true)
          props.history.push('/lobby')
        }
      }
      if (props.is_modal) {
        setShowPlayerCard(false);
        setPlayerIdx(null)
      }
    }
    setAddPlayer(false)
  }, [windowWidth, is_move_lobby, user_team_id, state ? state.apicall : false]);
  useEffect(() => {
    if (props.is_modal) {
      setPropsIds(props.propsList)
      setPropsList(props.seletcedProps)
    }
  }, [props.is_modal, props.props_list, props.seletcedProps]);
  const openPlayerCard = (item, idx) => {
    setZindex(true)
    setShowPlayerCard(true)
    setPlayerIdx(idx)
    setPlayerItem((prev => ({
      player_season_id: item.season_prop_id,
      tournament_type: item.tournament_type || '',
      item
    })))
  }
  useEffect(()=>{
   if(!showPlayerCard){
      setZindex(false);
   }
  },[showPlayerCard])
  const { selectedPayout, selectedFlexPayout, payout } = master;
  const getPayout = (data) => {
    return _filter(data, obj => obj.payout_type != 1 && Number(obj.picks) == propsList.length)[0] || {}
  }
  const getPayoutFlex = (data) => {
    if (data && data.length > 0) {
      let unique_values = data.filter((value, index, self) =>
        index === self.findIndex((t) => (
          t.picks === value.picks && t.payout_type === value.payout_type
        )))
      return _filter(unique_values.sort(), obj => obj.payout_type == 1 && Number(obj.picks) >= propsList.length - 2 && Number(obj.picks) <= propsList.length) || []
    }
    return []
  }
  const getPayoutFlexRender = (data) => {
    if (data && data.length > 0) {
      let unique_values = data.filter((value, index) => value.picks == propsList.length && value.payout_type == 1)
      if (unique_values && unique_values.length > 0) {
        return _filter(unique_values.sort(), obj => obj.payout_type == 1 && Number(obj.picks) >= propsList.length - 2) || []
      }
    }
    return []
  }
  const isValidate = () => {
    return (getPayoutFlexRender(selectedFlexPayout).length > 0 && isPlLength() == getPayoutFlexRender(selectedFlexPayout)[getPayoutFlexRender(selectedFlexPayout).length - 1].picks)
  }
  const getUserLineup = () => {
    if (ls.get('isBackFromEdit') && windowWidth <= 550) {
      return;
    }
    WSManager.Rest(API.GET_USER_LINEUP, {
      "user_team_id": user_team_id,
      ...(_isEmpty(Utilities.getPropsIds(AppSelectedSport)) ? { is_props: 1 } : {})
    }).then(({ response_code, data, ...res }) => {
      if (response_code == WSC.successCode) {
        let _pl = _Map(data.lineup, obj => {
          return { pid: obj.season_prop_id, type: obj.type }
        })
        ls.set('payoutIdx', data.payout_type == 1 ? 0 : 1)
        setSelectIdxPayout(data.payout_type == 1 ? 0 : 1)
        setPropsList(data.lineup)
        if (is_contest_modal || props.is_add_screen) {
          ls.set('picksListContest', data.lineup)
          if (props.setSeletcedProps)
            props.setSeletcedProps(data.lineup);
        } else {
          ls.set('picksList', data.lineup)
        }
        if (_isEmpty(Utilities.getPropsIds(AppSelectedSport))) {
          setPropsIds(data.props)
          Utilities.setPropsIds(data.props, AppSelectedSport)
        }
      }
    });
  }
  const getPayoutMaster = () => {
    if (_isEmpty(Utilities.getPayoutMdta())) {
      WSManager.Rest(API.GET_PAYOUT_MASTER_DATA, {
        ...(_isEmpty(Utilities.getPropsIds(AppSelectedSport)) ? { sports_id: AppSelectedSport } : {})
      }).then(({ response_code, data, ...res }) => {
        if (response_code == WSC.successCode) {
          setMaster((prev) => ({
            ...prev,
            payout: data.payout,
            user_setting: data.user_setting,
            selectedPayout: getPayout(data.payout),
            selectedFlexPayout: data.payout.filter((e) => e.payout_type == 1),
            picksRange: data.picks_range
          }))
          if ((user_team_id && is_contest_modal) || (user_team_id && !state.apicall)) {
            getUserLineup()
          }
        }
        setPosting(false)
      });
    }
    else {
      setMaster((prev) => ({
        ...prev,
        payout: Utilities.getPayoutMdta().payout,
        user_setting: Utilities.getPayoutMdta().user_setting,
        selectedPayout: getPayout(Utilities.getPayoutMdta().payout),
        selectedFlexPayout: Utilities.getPayoutMdta().payout.filter((e) => e.payout_type == 1),
        picksRange: Utilities.getPayoutMdta().picks_range
      }))
      if (user_team_id && state && !state.apicall) {
        getUserLineup()
      }
      setPosting(false)
    }
  }
  const JoinGameApiCall = (dataFromConfirmPopUp, totalValuForJoin) => {
    var currentEntryFee = 0;
    currentEntryFee = dataFromConfirmPopUp.entryFeeOfContest;
    if (
      (dataFromConfirmPopUp.FixturedContestItem.currency_type == 2 && (parseInt(currentEntryFee) <= parseInt(dataFromConfirmPopUp.balanceAccToMaxPercent))) ||
      (dataFromConfirmPopUp.FixturedContestItem.currency_type != 2 && ((parseFloat(currentEntryFee) <= parseFloat(dataFromConfirmPopUp.balanceAccToMaxPercent)) || totalValuForJoin))
    ) {
      saveTeamDetailing()
    }
    else {
      if (dataFromConfirmPopUp.FixturedContestItem.currency_type == 2) {
        if (Utilities.getMasterData().allow_buy_coin == 1) {
          WSManager.setFromConfirmPopupAddFunds(true);
          WSManager.setContestFromAddFundsAndJoin(dataFromConfirmPopUp)
          WSManager.setPaymentCalledFrom("ContestListing")
          if (Utilities.getMasterData().allow_tp == 1) {
            Utilities.showToast(AppLabels.INSUFFICIENT_BALANCE, 2000, Images.TOAST_ERROR, 'error');
            props.history.push({ pathname: '/my-wallet' });
          } else {
            props.history.push({
              pathname: '/buy-coins', params: {
                "payout_type": selectIdxPayout == 0 ? "1" : '2',
                "currency_type": entryfeeType.value,
                "entry_fee": form.entry_fee,
                "pl": pl,
                "team_name": `${propsList.length} pick entry`,
                "sports_id": AppSelectedSport,
                ...(user_team_id ? { "user_team_id": user_team_id } : {})
              }, contestDataForFunds: dataFromConfirmPopUp, fromConfirmPopupAddFunds: true, state: { isFrom: 'contestList', isProps: 'isProps' }
            });
          }
        }
        else {
          props.history.push({ pathname: '/earn-coins', state: { isFrom: 'lineup-flow', isProps: 'isProps' } })
        }
      }
      else {
        WSManager.setFromConfirmPopupAddFunds(true);
        WSManager.setContestFromAddFundsAndJoin(dataFromConfirmPopUp)
        WSManager.setPaymentCalledFrom("ContestListing")
        if (Utilities.getMasterData().allow_tp == 1) {
          Utilities.showToast(AppLabels.INSUFFICIENT_BALANCE, 2000, Images.TOAST_ERROR, 'error');
        } else {
          props.history.push({
            pathname: '/add-funds',
            params: {
              "payout_type": selectIdxPayout == 0 ? "1" : '2',
              "currency_type": entryfeeType.value,
              "entry_fee": form.entry_fee,
              "pl": pl,
              "team_name": `${propsList.length} pick entry`,
              "sports_id": AppSelectedSport,
              ...(user_team_id ? { "user_team_id": user_team_id } : {})
            },
            contestDataForFunds: dataFromConfirmPopUp, fromConfirmPopupAddFunds: true, state: { amountToAdd: dataFromConfirmPopUp.AmountToAdd, isProps: 'isProps' }
          });
        }
      }
    }
  }
  const SaveTeam = (dataFromConfirmPopUp, context, totalValuForJoin) => {
    if (dataFromConfirmPopUp.lineUpMasterIdArray && dataFromConfirmPopUp.lineUpMasterIdArray.length > 1) {
      JoinGameApiCall(dataFromConfirmPopUp, totalValuForJoin)
    } else {
      JoinGameApiCall(dataFromConfirmPopUp, totalValuForJoin)
    }
    ls.set('picksListContest', [])
    ls.set('picksList', [])
  }
  const saveTeamDetailing = (val) => {
    const params = {
      "payout_type": selectIdxPayout == 0 ? "1" : '2',
      "currency_type": entryfeeType.value,
      "entry_fee": form.entry_fee,
      "pl": pl,
      "team_name": `${propsList.length} pick entry`,
      "sports_id": isMultiSportProps() ? '' : AppSelectedSport,
      ...(user_team_id ? { "user_team_id": user_team_id } : {})
    }
    WSManager.Rest(API.SAVE_TEAM, params).then(({ response_code, message, ...res }) => {
      if (response_code == WSC.successCode) {
        Utilities.showToast(message, 2000, Images.TOAST_SUCCESS, 'success');
        Utilities.gtmEventFire("Bet place - Props", params)
        if (val == 0) {
          props.history.push('/my-contests')
        }
        else {
          setShowConfirmation(false)
          setShowThankYouModal(true)
        }
        ls.set('picksList', [])
        ls.set('picksListContest', [])
      } else {
        Utilities.showToast(message, 2000, Images.TOAST_ERROR, 'error');
      }
    });
  }
  const toggleHandle = (item, type) => {
    // if (user_team_id) {
    //   return;
    // }
    const _idx = pl.findIndex((obj) => obj.pid === item.season_prop_id);
    if (_idx === -1) {
      setPL((prevData) => [...prevData, { pid: item.season_prop_id, type }]);
    } else {
      setPL((prevData) => prevData.filter((obj, index) => index !== _idx));
      setPL((prevData) => [...prevData, { pid: item.season_prop_id, type }]);
    }
    const _propsList = _Map(propsList, obj => {
      if (obj.season_prop_id === item.season_prop_id) {
        obj.type = type
      }
      return obj
    })
    setPropsList(_propsList)
    if (!is_contest_modal && props.setSeletcedProps)
      props.setSeletcedProps(_propsList)
  }
  const removePicks = (item) => {
    if (!is_contest_modal && !props.is_modal && propsList.length == 1 && !user_team_id) {
      props.history.push('/')
      ls.set('picksList', [])
      ls.set('picksListContest', [])
    }
    else {
      setPropsList((prevData) => prevData.filter((obj) => obj.season_prop_id != item.season_prop_id));
      setPL((prevData) => prevData.filter((obj) => obj.pid != item.season_prop_id));
      if (props.is_modal) {
        props.updateSelectedProps(propsList, item)
        props.setSeletcedProps((prevData) => prevData.filter((obj) => obj.season_prop_id != item.season_prop_id))
      }
    }
  }
  const formHandler = (e) => {
    const { max_bet, min_bet } = allow_props
    let value = e.target.value
    const validEntry = /^\d{0,5}(\.\d{0,2})?$/; 
    if (value === '' || validEntry.test(value)) {
    setEntryFeeChanges(user_team_id && Number(!(state && state.team_details) ? props.team_details.entry_fee : state.team_details.entry_fee) != value)
    setForm((prev) => ({
      ...prev,
      entry_fee: value,
      isInvalid: Number(value) > max_bet || Number(value) < min_bet
    }))
   }
  }
  const clearAll = () => {
    if (user_team_id) {
      setPropsList([]);
      ls.set('picksListContest', [])
      ls.set('picksList', [])
      if (props.updateSelectedProps) {
        // props.updateSelectedProps([]);
        props.setSeletcedProps([])
      }
    } else {
      ls.set('picksList', [])
      ls.set('picksListContest', [])
      if (!props.is_modal) {
        props.history.push('/lobby')
      } else {
        setClearConfirm(false)
        setPL([])
        setPropsList([])
        // props.updateSelectedProps([]);
        props.setSeletcedProps([])
      }
    }
  }
  const showDownloadApp = () => {
    setShowConfirmation(false)
    setShowDAM(true)
  }
  const hideDownloadApp = () => {
    setShowDAM(false)
  }
  useEffect(() => {
    if (props.is_modal && props.payMasterData) {
      setMaster((prev) => ({
        ...prev,
        payout: props.payMasterData.payout,
        user_setting: props.payMasterData.user_setting,
        selectedPayout: getPayout(props.payMasterData.payout),
        selectedFlexPayout: props.payMasterData.payout.filter((e) => e.payout_type == 1),
        picksRange: props.payMasterData.picks_range
      }))
      if ((user_team_id && is_contest_modal) || (user_team_id && !state.apicall)) {
        getUserLineup()
      }
      setPosting(false)
    } else {
      getPayoutMaster()
    }
    return () => { }
  }, [props.is_modal]);
  useEffect(() => {
    const { selectedPayout } = master
    if (selectIdxPayout == 0) {
      if (isValidate()) {
        setWinings(Number(parseFloat(getPayoutFlex(selectedFlexPayout)[getPayoutFlex(selectedFlexPayout).length - 1].points * form.entry_fee || 0).toFixed(2)))
        setWinUpTo(Number(parseFloat(getPayoutFlex(selectedFlexPayout)[getPayoutFlex(selectedFlexPayout).length - 1].points).toFixed(2)))
      } else {
        setWinings(null)
        setWinUpTo(0)
      }
    } else {
      setWinings(Number(parseFloat(selectedPayout.points * form.entry_fee || 0).toFixed(2)))
      setWinUpTo(Number(parseFloat(selectedPayout.points).toFixed(2)))
    }
    return () => { }
  }, [form, master, selectIdxPayout])
  useEffect(() => {
    if ((selectIdxPayout == 1 && isPlLength() != selectedPayout.picks) && (selectIdxPayout == 0 && getPayoutFlex(selectedFlexPayout).length == 0)) {
      setSelectIdxPayout(defaultPayout)
    }
  }, [selectedPayout, selectIdxPayout]);
  useEffect(() => {
    setMaster((prev) => ({
      ...prev,
      selectedPayout: getPayout(payout),
      selectedFlexPayout: payout.filter((e) => e.payout_type == 1)
    }))
    if (is_contest_modal || props.is_add_screen) {
      ls.set('picksListContest', propsList)
    } else {
      ls.set('picksList', propsList)
    }
    setClearConfirm(false)
    return () => { }
  }, [propsList, pl])
  useEffect(() => {
    let _pl = _Map(propsList, obj => {
      return { pid: obj.season_prop_id, type: obj.type }
    })
    setPL(_pl)
    return () => { }
  }, [propsList]);
  const ConfirmPropsObj = {
    ...allow_props,
    team_name: `${propsList.length} pick entry`,
  }
  const isPlLength = () => {
    const _pl = _filter(pl, o => o.type)
    return _pl.length
  }
  const remainingAmountCal = (val) => {
    setRefundModal(false)
    getUserBalance().then((responseJson) => {
      if (responseJson.response_code == WSC.successCode) {
        setUserBal(responseJson.data.user_balance)
        saveTeamDetailing(val)
      }
    })
  }
  const cancelBet = () => {
    setCancelBetConfirm(false)
    if (user_team_id) {
      const params = {
        ...(user_team_id ? { "user_team_id": user_team_id } : {})
      }
      WSManager.Rest(API.CANCEL_BET, params).then(({ response_code, message, ...res }) => {
        if (response_code == WSC.successCode) {
          Utilities.showToast(message, 2000, Images.TOAST_SUCCESS, 'success');
          props.history.push('/my-contests')
          ls.set('picksList', [])
          ls.set('picksListContest', [])
        } else {
          Utilities.showToast(message, 2000, Images.TOAST_ERROR, 'error');
        }
      });
    }
  }
  const submitUpdate = () => {
    if (master.user_setting.status == "0") {
      saveTeamDetailing()
    } else {
      if (user_team_id) {
        switch (true) {
          case (isEntryChanges && !isEntryFeeChanges) || (!isEntryChanges && !isEntryFeeChanges):
            saveTeamDetailing(0)
            break;
          case (isEntryChanges && isEntryFeeChanges && Number((is_contest_modal && !(user_team_id && state && state.team_details)) ? props.team_details.entry_fee : state.team_details.entry_fee) < form.entry_fee)
            || (!isEntryChanges && isEntryFeeChanges && Number((is_contest_modal && !(user_team_id && state && state.team_details)) ? props.team_details.entry_fee : state.team_details.entry_fee) < form.entry_fee):
            setShowConfirmation(true)
            break;
          case (isEntryChanges && isEntryFeeChanges && Number((is_contest_modal && !(user_team_id && state && state.team_details)) ? props.team_details.entry_fee : state.team_details.entry_fee) > form.entry_fee) || (!isEntryChanges && isEntryFeeChanges && Number(is_contest_modal ? props.team_details.entry_fee : state.team_details.entry_fee) > form.entry_fee):
            setRefundModal(true)
            break;
        }
      } else {
        setShowConfirmation(true)
      }
    }
  }
  const setUpdatedData = (data) => {
    setPropsList(...[ls.get('picksListContest')])
    setAddPlayer(false)
  }
  const moveToLobby = () => {
    if (props.is_modal && isResponsiveModule()) {
      setShowThankYouModal(false);
      setPropsIds([]);
      props.setSeletcedProps([])
      props.setActiveTab(...[props.props_list[0].prop_id])
      resetEntryType()
      setForm({
        ...(user_team_id ?
          {
            entry_fee: (is_contest_modal ? props.team_details.entry_fee : state.team_details.entry_fee),
            isInvalid: false
          }
          :
          {
            entry_fee: '',
            isInvalid: null
          }
        )
      })
    } else {
      props.history.push('/lobby')
    }
  }
  const handleEntryFeeType = (selType) => {
    selEntryFee(selType)
  }
  let isDisabled = () => { return (posting || (selectIdxPayout == 0 && !isValidate()) || (pl.length != selectedPayout.picks && selectIdxPayout == 1) || form.isInvalid || !form.entry_fee || propsList.filter((obj) => !obj.type).length != 0) }
  const renderBtn = () => {
    if (!user_team_id || props.is_add_screen) {
      return (
        <button className={'propsentry-footer ' + (isPropsDark ? 'prps-dark' : '') + (isDisabled() ? ' disabled' : '') + ((props.is_modal || is_contest_modal) ? " none_position_stick" : "")}
          onClick={() => {
            if (isDisabled()) {
              if (form.isInvalid)
                Utilities.showToast(AppLabels.INSUFFICIENT_FEE, 2000, Images.TOAST_ERROR, 'error');
            } else {
              submitUpdate()
            }
          }
          }>
          {user_team_id ? AppLabels.UPDATE : AppLabels.PLACE_ENTRY}
        </button>
      )
    } else if (user_team_id && state && state.isEditFlow) {
      return (
        <button className={'propsentry-footer ' + (isDisabled() ? 'disabled' : '') + ((props.is_modal || is_contest_modal) ? " none_position_stick" : "")}
          onClick={() => {
            if (isDisabled()) {
              window.scrollTo(0, document.body.scrollHeight);
            } else {
              submitUpdate()
            }
          }
          }>
          {user_team_id ? AppLabels.UPDATE : AppLabels.PLACE_ENTRY}
        </button>
      )
    }
    return (
      <div>
        {!user_team_id ? <button className={'propsentry-footer ' + ((props.is_modal || is_contest_modal) ? " none_position_stick" : "")}
          onClick={() => submitUpdate()
          } disabled={posting || (selectIdxPayout == 0 && !isValidate()) || (pl.length != selectedPayout.picks && selectIdxPayout == 1) || form.isInvalid || !form.entry_fee || propsList.filter((obj) => !obj.type).length != 0}>
          {user_team_id ? AppLabels.UPDATE : AppLabels.PLACE_ENTRY}
        </button>
          :
          <div className='btn-row'>
            <button className={'propsentry-footer-edit'}
              onClick={() => {
                props.history.push({ pathname: `/props-fantasy/add-player/${user_team_id}`, state: { team_details: props.team_details || state.team_details } })
              }}
              disabled={posting || (selectIdxPayout == 0 && !isValidate()) || (pl.length != selectedPayout.picks && selectIdxPayout == 1) || form.isInvalid || !form.entry_fee || propsList.filter((obj) => !obj.type).length != 0}>
              {AppLabels.EDIT}
            </button>
            <button className={'propsentry-footer-edit cancel'}
              onClick={() => setCancelBetConfirm(true)}>
              {AppLabels.CANCEL_ENTRY}
            </button>
          </div>}
      </div>
    )
  }
  const isUpdateFlow = () => {
    return (user_team_id && user_team_id != '' && user_team_id != null);
  }
  const getMultiPlex = () => {
    let val = parseFloat(winings) / parseFloat(form.entry_fee);
    return val ? parseFloat(val).toFixed(1) : 0.00;
  }
  function formatNumber(num) {
    if (num >= 1000000000000) { // Trillion
      return (num / 1000000000000).toFixed(1).replace(/\.0$/, "") + "T";
    } else if (num >= 1000000000) { // Billion
      return (num / 1000000000).toFixed(1).replace(/\.0$/, "") + "B";
    } else if (num >= 1000000) { // Million
      return (num / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
    } else if (num >= 1000) { // Thousand
      return (num / 1000).toFixed(1).replace(/\.0$/, "") + "K";
    }
    return parseFloat(num).toFixed(2);
  }
  const renderEntry = () => {
    return (
      <div className='entry-to-win'>
        <div {...{ className: `input-block` }}>
          <h6 className='entry'>
            {AppLabels.ENTRY}
          </h6>
          <div className={`entry-form-input ${(isUpdateFlow()) ? 'edit-entry' : !(allow_props.real_cash == 1 && allow_props.coins == 1) ? "edit-entry-single" : ''}`}>
            <div className={`curreny-type ${(isUpdateFlow() || !(allow_props.real_cash == 1 && allow_props.coins == 1)) ? " edit-entry " : ""}`}>
              <>
                {(isUpdateFlow() || !(allow_props.real_cash == 1 && allow_props.coins == 1)) ?

                  <>{entryfeeType.value == 2 ? <LazyImage className="currency-tag-img" src={Images.IC_COIN} alt="" /> :
                    <span className={`curreny-edit-text ${!(allow_props.real_cash == 1 && allow_props.coins == 1) ? "single-currency" : ""}`}>{Utilities.getMasterData().currency_code}</span>}</> :
                  // (allow_props.real_cash == 1 && allow_props.coins == 1)?
                  // <Suspense fallback={<div />} >
                  // <ReactSelectDD
                  //   onChange={handleEntryFeeType}
                  //   disabled={!isEditScreen()}
                  //   options={[
                  //     allow_props.real_cash == 1 && {
                  //       value: 1,
                  //       label: Utilities.getMasterData().currency_code
                  //     },
                  //     allow_props.coins == 1 && {
                  //       value: 2,
                  //       label: <LazyImage src={Images.IC_COIN} alt="" />
                  //     }
                  //   ]}
                  //   classNamePrefix="secondary"
                  //   className={`select-secondary minusML10 sel-props-entry-type ${Utilities.getMasterData().currency_code.length>2?"big-crc":''}`}
                  //   value={entryfeeType}
                  //   menuPlacement={'top'}
                  //   placeholder="--"
                  //   isSearchable={false}
                  //   isClearable={false}
                  //   theme={(theme) => ({
                  //     ...theme,
                  //     borderRadius: 0,
                  //     colors: {
                  //       ...theme.colors,
                  //       primary: process.env.REACT_APP_PRIMARY_COLOR,
                  //     },
                  //   })}
                  // />
                  // </Suspense>
                  // :
                  <>{entryfeeType.value == 2 ? <LazyImage className="currency-tag-img" src={Images.IC_COIN} alt="" /> : <span className='curreny-edit-text'>{Utilities.getMasterData().currency_code}</span>}</>
                }
              </>
            </div>
            <input
              type='number'
              disabled={isUpdateFlow()}
              className='input-num'
              value={parseInt(form.entry_fee)}
              onChange={formHandler}
              maxLength={6}
            />
          </div>
        </div>
        <div className='to-win'>
          <h6 className='to-win'>{CommonLabels.TO_WIN}</h6>
          {
            entryfeeType.value == 2 ?
              <h6>
                <LazyImage className="coin-img" src={Images.IC_COIN} alt="" />
                <span className='val'>{winings ? formatNumber(winings) : '--'}</span>
              </h6>
              :
              <h6>
                <span className='val'>{Utilities.getMasterData().currency_code + " " + (winings ? formatNumber(winings) : '--')}</span>
              </h6>
          }
        </div>
      </div>
    )
  }
  const isFlexPlay = () => {
    return selectIdxPayout == 0 && isValidate();
  }
  const isPowerPlay = () => {
    return (selectIdxPayout == 1 && (isPlLength() == selectedPayout.picks));
  }
  const isEditScreen = () => {
    if (!user_team_id) {
      return true;
    }
    else if (windowWidth > 550 && (props.is_add_screen)) {
      return true;
    } else if (windowWidth <= 550 && state && state.isEditFlow) {
      return true;
    } else {
      return false;
    }
  }
  const renderAreaView = () => {
    return (
      <>
        {((!props.is_modal && !is_contest_modal) || (state && (state.is_contest_modal || state.team_details))) && windowWidth <= 550 && !props.is_add_screen &&
          <CustomHeader
            propsEntryBackAction={() => {
              if (user_team_id && isEditScreen()) {
                ls.set('isBackFromEdit', true);
                props.history.goBack();
              } else {
                ls.set('isBackFromEdit', false);
                props.history.goBack();
              }
            }}
            HeaderOption={HeaderOption} {...props} />}
        <div id="scrollId" ref={ref} className={'props-my-entry custom-scroll' + ((props.is_modal || is_contest_modal) ? ` inner-scroll ${is_contest_modal} ${propsList.length == 0 ? " empty-view" : ""}` : "props-my-entry-gap")}>
          <div className='payouts'>
            <div className='curr-entry payout'>{CommonLabels.PAYOUTS}</div>
            <div className='payout-contains'>
              {
                allow_props.powerplay == "1" &&
                <div style={{ marginRight: allow_props.powerplay == "1" ? '10px' : '0' }} onClick={() => isEditScreen() ? (allow_props.flexplay == "1" && isPlLength() == selectedPayout.picks) && setSelectIdxPayout(1) : {}} className={'payout-block power-play ' + ((selectIdxPayout == 1 && (isPlLength() == selectedPayout.picks)) ? "active-payout" : "") + ((isPlLength() != selectedPayout.picks) ? ' not-allowed' : '')}>
                  <h6 className={'heading ' + (isPowerPlay() ? 'active' : '')}>{CommonLabels.POWER_PLAY}</h6>
                  {/* <div className={'divider '+(isPowerPlay() ? 'active': '')}/> */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }} className='h-fix-flex'>
                    <span className={'correct ' + (isPowerPlay() ? 'active' : '')} >{selectedPayout.correct || '--'} {CommonLabels.CORRECT_PAYS}</span>
                    <span className={'points ' + (isPowerPlay() ? 'active' : '')} >{Number(parseFloat(selectedPayout.points || 0).toFixed(2)) || '--'}X</span>
                  </div>
                  <div className='curr-entry-info'>
                    <OverlayTrigger trigger={['hover']} placement="bottom" overlay={
                      <Tooltip id="tooltip" className='tax-net-info'>
                        {CommonLabels.POWER_PLAY_PAYOUTS_ARE}{" "}
                        {(master.payout.filter((e) => ((e.payout_type == 2)))).map((obj, idx) => {
                          return <span>{obj.picks}{(master.payout.filter((e) => ((e.payout_type == 2) || (e.payout_type == 1)))).length != idx + 1 && ','}</span>
                        })}
                      </Tooltip>
                    }>
                      <span className={"icon-ic-info" + (selectIdxPayout == 1 && isPlLength() == selectedPayout.picks ? ' active' : '')} onClick={(e) => e.stopPropagation()} />
                    </OverlayTrigger>
                  </div>
                </div>
              }
              {
                allow_props.flexplay == "1" &&
                <div onClick={() => isEditScreen() ? (allow_props.flexplay == "1" && isValidate()) && setSelectIdxPayout(0) : {}} className={'payout-block flex-play ' + ((selectIdxPayout == 0 && isValidate()) ? "active-payout" : "") + (getPayoutFlex(selectedFlexPayout).length == 0 || (isValidate() && isPlLength() != getPayoutFlex(selectedFlexPayout)[getPayoutFlex(selectedFlexPayout).length - 1].correct) ? ' not-allowed' : '')}>
                  <h6 className={'heading ' + (isFlexPlay() ? 'active' : '')}>{CommonLabels.FLEXPLAY}</h6>
                  {/* <div className={'divider flex-dvdr '+(isFlexPlay() ? 'active': '')}/> */}
                  {
                    (isValidate()) ?
                      <>
                        {
                          getPayoutFlexRender(selectedFlexPayout).map(e => {
                            return (
                              <div style={{ marginBottom: '5px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }} className='h-fix-flex'>
                                <span className={'correct ' + (isFlexPlay() ? 'active' : '')}>{e.correct || '--'} {CommonLabels.CORRECT_PAYS}</span>
                                <span className={'points ' + (isFlexPlay() ? 'active' : '')}>{Number(parseFloat(e.points || 0).toFixed(2)) || '--'}X</span>
                              </div>
                            )
                          })
                        }
                      </>
                      :
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }} className='h-fix-flex'>
                        <span className='correct'>{'--'} {CommonLabels.CORRECT_PAYS}</span>
                        <span className='points'>{'--'}X</span>
                      </div>
                  }
                  <div className='curr-entry-info'>
                    <OverlayTrigger trigger={['hover']} placement="bottom" overlay={
                      <Tooltip id="tooltip" className='tax-net-info'>
                        {CommonLabels.FLEX_PLAY_PAYOUTS_ARE}{" "}
                        {(master.payout.filter((e) => ((e.payout_type == 1)))).map((obj, idx) => {
                          return <span>{`${obj.picks}:${obj.correct}`}{(master.payout.filter((e) => ((e.payout_type == 1)))).length != idx + 1 && ','}</span>
                        })}
                      </Tooltip>
                    }>
                      <span className={"icon-ic-info" + (isFlexPlay() ? ' active' : '')} onClick={(e) => e.stopPropagation()} />
                    </OverlayTrigger>
                  </div>
                </div>
              }
            </div>
          </div>
          {propsList.length != 0 &&
            <div className='entry-heading'>
              <div>
                <span className='curr-entry'>{CommonLabels.CURRENT_SELECTION}</span>
                {
                  !_isEmpty(propsList) &&
                  <span className='players'> : {propsList.length}</span>
                }
              </div>
              {isEditScreen() && <div className={`${!_isEmpty(propsList) ? 'clear' : 'blur-clear'}`} onClick={() => !_isEmpty(propsList) ? setClearConfirm(true) : ''}>
                {AppLabels.CLEAR_ALL}
              </div>}
            </div>}
          {propsList.length == 0 && <div className='empty-container-props' />}
          <div style={props.is_modal ? { marginTop: '20px' } : null} className="entry-list">
            {
              _Map(propsList, (item, idx) => {
                return (
                  <PropsEntry isEditScreen={isEditScreen()} {...{ is_responsive: (props.is_modal || is_contest_modal), key: idx, idx, item, toggleHandle, removePicks, prop_name: item.props_name ? item.props_name : getPropsName(props.is_modal ? (props.props_list || Utilities.getPropsIds(AppSelectedSport)) : (propsIDs || Utilities.getPropsIds(AppSelectedSport)), item.prop_id), openPlayerCard }} />
                )
              })
            }
          </div>
          <div {...{ className: `props-myentry-bottom ${props.is_modal || is_contest_modal ? "none-bottom" : ""} ${posting || (allow_props.flexplay != "1" && isPlLength() != selectedPayout.picks) ? 'not-allowed' : ''}` }}>
          </div>
        </div>
        {(!props.is_add_screen || windowWidth > 550) &&
          <div className={`pos-sticky-modal ${!isEditScreen() && 'edit-btn'}`}>
            <div className='win-upto-curr'>
              {selectedPayout.points > 0 ? <span className='win-upto'><span className='win-upto-title'>{AppLabels.WINUPTO} :</span> {winUpTo}X</span> : <span></span>}
              {!isUpdateFlow() && (allow_props.real_cash == 1 && allow_props.coins == 1) &&
                <div className='currency-drdn'>
                  <span className='curr-text-with-drd'><Trans>Currency</Trans> :</span>
                  <Suspense fallback={<div />} >
                    <ReactSelectDD
                      onChange={handleEntryFeeType}
                      disabled={!isEditScreen()}
                      options={[
                        allow_props.real_cash == 1 && {
                          value: 1,
                          label: Utilities.getMasterData().currency_code
                        },
                        allow_props.coins == 1 && {
                          value: 2,
                          label: <LazyImage src={Images.IC_COIN} alt="" />
                        }
                      ]}
                      classNamePrefix="secondary"
                      className={`select-secondary minusML10 sel-props-entry-type ${isPropsDark ? "dark-props" : ""} ${"curr_type" + entryfeeType.value} ${Utilities.getMasterData().currency_code.length > 2 ? "big-crc" : ''}`}
                      value={entryfeeType}
                      menuPlacement={'top'}
                      placeholder="--"
                      isSearchable={false}
                      isClearable={false}
                      theme={(theme) => ({
                        ...theme,
                        borderRadius: 0,
                        colors: {
                          ...theme.colors,
                          primary: process.env.REACT_APP_PRIMARY_COLOR,
                        },
                      })}
                    />
                  </Suspense>
                  <i className="icon-arrow-down-fill"></i>
                </div>}
            </div>
            {renderEntry()}
            {renderBtn()}
          </div>
        }
        {showConfirmation && (
          <ConfirmationPopup
            IsConfirmationPopupShow={showConfirmation}
            IsConfirmationPopupHide={() => setShowConfirmation(false)}
            isResponsive={isResponsiveModule()}
            ConfirmationClickEvent={SaveTeam}
            fromContestListingScreen={false}
            TeamListData={{}}
            TotalTeam={{}}
            FixturedContest={{
              currency_type: entryfeeType.value,
              entry_fee: form.entry_fee
            }}
            CreateTeamClickEvent={() => { }}
            lobbyDataToPopup={{}}
            createdLineUp={""}
            selectedLineUps={""}
            propsData={ConfirmPropsObj}
            showDownloadApp={showDownloadApp}
            remaining_coin={(is_contest_modal && !(user_team_id && state && state.team_details)) ? form.entry_fee - props.team_details.entry_fee : (state && state.team_details && state.team_details.entry_fee ? form.entry_fee - state.team_details.entry_fee : form.entry_fee)}
            isProps
            isPropsDark={isPropsDark}
          />
        )}
        {
          showThankYouModal &&
          <Thankyou
            ThankyouModalShow={() => setShowThankYouModal(true)}
            ThankYouModalHide={() => setShowThankYouModal(false)}
            isResponsive={isResponsiveModule()}
            goToLobbyClickEvent={() => moveToLobby()}
            seeMyContestEvent={() => props.history.push('/my-contests')}
            isProps
            user_team_id={user_team_id}
            isPropsDark={isPropsDark}
          />
        }
        {
          addPlayerEnable &&
          <AddPlayerProps
            is_contest_modal={is_contest_modal}
            selectIdxPayout={selectIdxPayout}
            setUpdatedData={(data) => setUpdatedData(data)}
            PlayerModalShow={() => setAddPlayer(true)}
            PlayerModalHide={() => setAddPlayer(false)}
            isResponsive={isResponsiveModule()}
            user_team_id={user_team_id}
            team_details={props.team_details || state.team_details}
          />
        }
        {
          showDAM &&
          <DownloadAppBuyCoinModal
            hideM={hideDownloadApp}
          />
        }
        <ClearConfirmModal isResponsive={isResponsiveModule()}
          {...{
            isShow: clearConfirmShow,
            confirm: clearAll,
            defined: () => setClearConfirm(false),
            isPropsDark
          }} />
        {cancelBetConfirmShow && <ClearConfirmModal isResponsive={isResponsiveModule()}
          {...{
            isShow: cancelBetConfirmShow,
            confirm: clearAll,
            defined: () => setCancelBetConfirm(false),
            confirm: () => { cancelBet() },
            confirmText: AppLabels.ARE_YOU_SURE_YOU_WANT_TO_CANCEL,
            isPropsDark
          }} />}
        {
          user_team_id && refundModalShow &&
          <RefundModal isResponsive={isResponsiveModule()}
            {...{
              isShow: refundModalShow,
              confirm: () => ((is_contest_modal && props.team_details) ? props.team_details.entry_fee - form.entry_fee >= 0 : (state && state.team_details) ? state.team_details.entry_fee - form.entry_fee >= 0 : false) ? remainingAmountCal(0) : [setRefundModal({ status: false }),
              setShowConfirmation(true)],
              defined: () => setRefundModal(false),
              remaining_coin: (is_contest_modal && props.team_details) ? props.team_details.entry_fee - form.entry_fee : (state && state.team_details) ? state.team_details.entry_fee - form.entry_fee : "",
              allow_props,
              entryfeeType,
            }} />
        }
        {
          showPlayerCard &&
          <PropsPlayerCard
            seletcedProps={propsList}
            isResponsive={isResponsiveModule() && (props.is_modal || is_contest_modal)}
            windowWidth={windowWidth}
            is_add_screen={props.is_add_screen}
            handleChecked={toggleHandle}
            list={propsList}
            player_idx={player_idx}
            player_season_id={playerItem.player_season_id}
            tournament_type={playerItem.tournament_type}
            item={playerItem.item}
            onHide={() => [setShowPlayerCard(false), setPlayerIdx(null)]}
            propsList={propsIDs}
            hideStrip={true}
            isPropsDark={isPropsDark}
          />
        }
      </>
    )
  }
  // ${zindex && 'sticky-hide'}
  if (props.is_modal || is_contest_modal) {
    return (
      <div className={`sticky-container ${is_contest_modal} ${zindex && 'sticky-hide'} ${isPropsDark && 'props-web-container props-dark'}`}>
        {renderAreaView()}
      </div>
    )
  }
  return (
    <div className={`web-container web-container-fixed props-web-container my-entries ${(props.is_modal || is_contest_modal) ? "web_top0" : ""} ${isPropsDark && 'props-dark'}`}>
      {renderAreaView()}
    </div>
  );
};
export default PropsMyEntry;
