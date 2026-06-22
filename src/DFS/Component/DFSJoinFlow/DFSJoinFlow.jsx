import React, { useEffect, useMemo, useRef, useState } from 'react';
import ConfirmationModal from './ConfirmationModal';
import { _isEmpty, getPrizeAmountLabel, isResponsiveModule, SessionStorage, Utilities } from 'Utilities/Utilities';
import eventEmitter from 'helper/eventEmitter';
import { withRouter } from 'react-router-dom';
import { AppLabels } from "helper/AppLabels";
import { GameType, SELECTED_GAMET } from 'helper/Constants';
import WSManager from 'WSHelper/WSManager';
import { deviceType, deviceTypeAndroid, successCode } from 'WSHelper/WSConstants';
import { joinContest, joinContestH2H, joinContestNetworkfantasy, joinContestWithMultiTeam, joinContestWithMultiTeamNF } from 'WSHelper/WSCallings';
import ActionSheet from "./ActionSheet";
import ThankYouModal from './ThankYouModal';
import ls from 'local-storage';
import * as Constants from "helper/Constants";
var join_dfs = null
const DFSJoinFlow = ({ ...props }) => {
  const [confirmationModalData, setConfirmationModalData] = useState({})
  const [showConfirmModal, setConfirmModal] = useState(false)
  const [showThankYouModal, setShowThankYouModal] = useState(false)
  const [contestData, setContestData] = useState({})
  const [showSuccess, setShowSuccess] = useState(false)
  const { allow_buy_coin, allow_tp, allow_self_exclusion } = Utilities.getMasterData()
  const initConfirmationModal = (data) => {
    setConfirmationModalData(data)
    setConfirmModal(true)
  }
  const initPGAction = (data) => {
  }
  const joinDFS = useMemo(() => {
    return contestData.fixture_data || {}
  }, [])
const CallJoinGameApi = (data, isGameon = true) => {
    const { selectedTeam, contest_data, fixture_data, promoCode, lineUpMasterIdArray } = data;
    const contestId = (SELECTED_GAMET == GameType.Free2Play) ? fixture_data.contest_id : contest_data.contest_id
    const isH2h = contest_data.contest_template_id ? true : false;
    let param = {
      "contest_id": isH2h ? contest_data.contest_template_id : contestId,
      ...(lineUpMasterIdArray.length > 1 ? {lineup_master_id: lineUpMasterIdArray.map(a => a.lineup_master_id)} : {"lineup_master_id": selectedTeam.lineup_master_id ? selectedTeam.lineup_master_id : selectedTeam.value.lineup_master_id}),
      "promo_code": promoCode,
      "device_type": window.ReactNativeWebView ? deviceTypeAndroid : deviceType,
      ...(true ? { is_2nd_inning: 1 } : {})
    }
    let contestUid = contest_data.contest_unique_id
    let contestAccessType = contest_data.contest_access_type;
    let isPrivate = contest_data.is_private;
    let IsNetworkContest = fixture_data.is_network_contest == 1 ? true : fixture_data.is_network_contest != undefined && fixture_data.is_network_contest == 1 ? true : false;
    let apiCall = IsNetworkContest ? joinContestNetworkfantasy : isH2h ? joinContestH2H : joinContest;
    if(lineUpMasterIdArray.length > 1) {
      apiCall = IsNetworkContest ? joinContestWithMultiTeamNF : joinContestWithMultiTeam;
    }
    apiCall(param).then(({ response_code, data, message, global_error, ...responseJson }) => {
      Constants.setValue.setSelectedGameType(Constants.GameType.DFS);
      ls.set('joinContestData', '');
      if (response_code == successCode) {
        if (isH2h) {
          Utilities.setH2hData(data, data.contest_id)
        }
        if (process.env.REACT_APP_SINGULAR_ENABLE > 0) {
          let singular_data = {};
          singular_data.user_unique_id = WSManager.getProfile().user_unique_id;
          singular_data.contest_id = contest_data.contest_id;
          singular_data.contest_date = fixture_data.season_scheduled_date;
          singular_data.fixture_name = fixture_data.collection_name;
          singular_data.entry_fee = contest_data.entry_fee;
          if (window.ReactNativeWebView) {
            let event_data = {
              action: 'singular_event',
              targetFunc: 'onSingularEventTrack',
              type: 'Contest_joined',
              args: singular_data,
            }
            window.ReactNativeWebView.postMessage(JSON.stringify(event_data));
          } else {
            window.SingularEvent("Contest_joined", singular_data);
          }
        }
        Utilities.gtmEventFire('join_contest', {
          fixture_name: fixture_data.collection_name,
          contest_name: contest_data.contest_title != '' ? contest_data.contest_title : getPrizeAmountLabel(contest_data),
          league_name: fixture_data.league_name,
          entry_fee: contest_data.entry_fee,
          fixture_scheduled_date: Utilities.getFormatedDateTime(fixture_data.season_scheduled_date, 'YYYY-MM-DD HH:mm:ss'),
          contest_joining_date: Utilities.getFormatedDateTime(new Date(), 'YYYY-MM-DD HH:mm:ss'),
        })
        if (contestAccessType == '1' || isPrivate == '1') {
          let deviceIds = [];
          deviceIds = data.user_device_ids;
          WSManager.updateFirebaseUsers(contestUid, deviceIds);
        }
        setConfirmModal(false);
        setTimeout(() => {
          if (isGameon) {
            setShowThankYouModal(true)
          } else {
            setShowSuccess(true)
          }
        }, 300);
      } else if(data) {
        const {callback} =confirmationModalData;
        if(callback) {
          eventEmitter.emit(callback, true);
        }
        if (allow_self_exclusion == 1 && data.self_exclusion_limit == 1) {
          setConfirmModal(false);
        } else if (response_code == 403) {
          Utilities.showToast(AppLabels.USER_FROM_BANNED_STATE_ARE_NOT_ALLOWED, 1000);
        } else {
          Utilities.showToast(global_error != "" ? global_error : message, 2000);
        }
        join_dfs = null
        setConfirmModal(false);
      } else {
        setConfirmModal(false);
        join_dfs = null
      }
    })
  }
  const ConfirmEvent = (data) => {
    const { selectedTeam, contest_data, fixture_data, balanceAccToMaxPercent, AmountToAdd, lineUpMasterIdArray } = data
    const { is_from, isSecIn } = confirmationModalData;
    ls.set("BackConfirm",false)
    const dataFromConfirmPopUp = {
      ...data,
      AmountToAdd,
      lobbyDataItem: fixture_data,
      FixturedContestItem: contest_data,
    }
    if (lineUpMasterIdArray.length <= 1 && (selectedTeam.value.lineup_master_id && selectedTeam.value.lineup_master_id != null && selectedTeam.lineup_master_id == "" || selectedTeam == "")) {
      Utilities.showToast(AppLabels.SELECT_NAME_FIRST, 1000);
    } else {
      let currentEntryFee = contest_data.entry_fee;
      if (
       data.valuePromo > 0 || 
        (SELECTED_GAMET == GameType.Free2Play) ||
        (contest_data.currency_type == 2 && (parseInt(currentEntryFee) <= parseInt(balanceAccToMaxPercent))) ||
        (contest_data.currency_type != 2 && (parseInt(currentEntryFee) <= parseInt(balanceAccToMaxPercent)))
      ) {
        CallJoinGameApi(data);
      } else {
        if (contest_data.currency_type == 2) {
          if (allow_buy_coin == 1) {
            WSManager.setFromConfirmPopupAddFunds(true);
            WSManager.setContestFromAddFundsAndJoin(dataFromConfirmPopUp)
            WSManager.setPaymentCalledFrom(is_from)
            if (allow_tp == 1) {
              props.history.push({ pathname: '/my-wallet' });
            } else {
              props.history.push({ pathname: '/buy-coins', contestDataForFunds: dataFromConfirmPopUp, fromConfirmPopupAddFunds: true, state: { isFrom: is_from} });
            }
          } else {
            props.history.push({ pathname: '/earn-coins', state: { isFrom: is_from } })
          }
        } else {
          WSManager.setFromConfirmPopupAddFunds(true);
          WSManager.setContestFromAddFundsAndJoin(dataFromConfirmPopUp)          
          WSManager.setPaymentCalledFrom(is_from)
          if (allow_tp == 1) {
            props.history.push({ pathname: '/my-wallet', contestDataForFunds: dataFromConfirmPopUp, fromConfirmPopupAddFunds: true, isSecIn: isSecIn });
          } else {
            props.history.push({ 
              pathname: '/add-funds',
              state: {
                amountToAdd: AmountToAdd,
                entry_fee: contest_data.entry_fee
              },
              contestDataForFunds: dataFromConfirmPopUp,
              fromConfirmPopupAddFunds: true,
              isSecIn: isSecIn || false
            });
          }
        }
      }
    }
  }
  const gotoEvent = (type) => {
    const { is_from, contest_data, fixture_data, isSecIn, callback } = confirmationModalData;
    setConfirmationModalData({})
    setShowThankYouModal(false)
    ls.set('joinContestData', '');
    switch (type) {
      case '1':
        ls.remove('bench_data')
        let dateformaturl = Utilities.getUtcToLocal(fixture_data.season_scheduled_date);
        dateformaturl = new Date(dateformaturl);
        let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
        let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
        let home = contest_data.home || fixture_data.home;
        let away = contest_data.away || fixture_data.away;
        if(fixture_data.is_h2h_join == 1) {
          if(window.location.pathname.includes('/h2h-detail')) {
            props.history.replace({
              pathname: `/${Utilities.getSelectedSportsForUrl().toLowerCase()}/h2h-detail/${fixture_data.collection_master_id}`,
              state: {
                FixturedContest: fixture_data,
                LobyyData: fixture_data,
                reload: new Date().getTime()
              }
            })
          } else {

            props.history.push({
              pathname: `/${Utilities.getSelectedSportsForUrl().toLowerCase()}/h2h-detail/${fixture_data.collection_master_id}`,
              state: {
                  FixturedContest: fixture_data,
                  LobyyData: fixture_data,
              }
            })
          }
          return;
        }

        if(callback) {
          eventEmitter.emit(callback, true);
        }

        dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();
        let contestListingPath = isSecIn ?
          '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/contest-listing/' + contest_data.collection_master_id + '/' + home + "-vs-" + away + "-" + dateformaturl
          : '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/contest-listing/' + contest_data.collection_master_id + '/' + home + "-vs-" + away + "-" + dateformaturl     
      let CLPath = isSecIn ?contestListingPath.toLowerCase() + "?sgmty=" + btoa(Constants.SELECTED_GAMET)+ '&sit=' + btoa(true):
                            contestListingPath.toLowerCase() + "?sgmty=" + btoa(Constants.SELECTED_GAMET)
        props.history.replace({ pathname: CLPath, state: { FixturedContest: contest_data, LobyyData: fixture_data, isFromPM: true, isJoinContestFlow: true } })
        break;
      case '2':
        props.history.push({ pathname: '/my-contests', state: { from: is_from } });
        break;
      default:
        break;
    }
  }
  useEventEmitter('initConfirmationModal', initConfirmationModal);
  useEventEmitter('initPGAction', initPGAction);
  useEffect(() => {
    let data = WSManager.getContestFromAddFundsAndJoin()
    if(!join_dfs && !_isEmpty(data) && data.is_dfs) {
      join_dfs = data;      
    }
    return () => { }
  }, [contestData])
  const hideModalConfirm = () =>{
    setConfirmModal(false)
    ls.set("BackConfirm",true)
    eventEmitter.emit('backFromJoinEvent', true);
  }
  return (
    <>
      {
        (join_dfs && !_isEmpty(join_dfs)) &&
        <ActionSheet contestData={join_dfs} CallJoinGameApi={CallJoinGameApi} showSuccess={showSuccess} />
      }
      {
        showConfirmModal &&
        <ConfirmationModal {...{
          show: showConfirmModal,
          onHide: () => hideModalConfirm(),
          isResponsive: isResponsiveModule(),
          ConfirmEvent: ConfirmEvent,
          ...confirmationModalData,
          ...props
        }} />
      }
      {
        showThankYouModal &&
        <ThankYouModal {...{
          show: showThankYouModal,
          onHide: () => setShowThankYouModal(false),
          gotoEvent: gotoEvent,
          isResponsive: isResponsiveModule(),
          ...confirmationModalData,
          ...props
        }} />
      }
    </>
  );
};
export default withRouter(DFSJoinFlow, { withRef: true });
const useEventEmitter = (eventName, handler) => {
  const ConfirmationModal = useRef();
  useEffect(() => {
    ConfirmationModal.current = handler;
  }, [handler]);
  useEffect(() => {
    const eventListener = (event) => ConfirmationModal.current(event);
    eventEmitter.on(eventName, eventListener);
    return () => {
      eventEmitter.off(eventName, eventListener);
    };
  }, [eventName]);
};
