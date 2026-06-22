import React, { useState } from 'react'
import { Modal } from 'react-bootstrap';
import { Utilities, _isEmpty } from 'Utilities/Utilities';
import { Trans } from 'react-i18next';
import { CopyToClipboard } from 'react-copy-to-clipboard';
import { WhatsappShareButton } from 'react-share';
import { useEffect } from 'react';
import { AppName, deviceType, deviceTypeAndroid, successCode } from "WSHelper/WSConstants";
import WSManager from 'WSHelper/WSManager';
import SkipConfirmationModal from 'views/PrivateContest/SkipConfirmationModal';
import { ConfirmationPopup, Thankyou } from 'Modals';
import  { AL } from "helper/AppLabels";
import { getPTJoinTour, getUserAadharDetail } from 'WSHelper/WSCallings';
const PTShareTournament = (props) => {
    const { show, isResponsive = false, ContestData = {} } = props
    const { user_name, referral_code, aadhar_status, aadhar_detail} = WSManager.getProfile()
    const { a_aadhar, allow_self_exclusion, allow_buy_coin } = Utilities.getMasterData()
    const [aadharData, setAadharData] = useState({})
    const [ShareContent, setShareContent] = useState('')
    const [ShareURL, setShareURL] = useState('')
    const [showSkipConfirmModal, setSkipConfirmModal] = useState(false)
    const [showConfirmationPopUp, setConfirmationPopUp] = useState(false)
    const [showThankYouModal, setThankYouModal] = useState(false)
    const onCopyCode = (e) => {
        if(e==2){
            Utilities.showToast(<Trans>Link has been copied!</Trans>, 2000)
        }
        else{
            Utilities.showToast(<Trans>Code has been copied!</Trans>, 2000)
        }
    }
    const callNativeShare = (type, url, detail) => {
        let data = {
          action: 'social_sharing',
          targetFunc: 'social_sharing',
          type: type,
          url: url,
          detail: detail
        }
        window.ReactNativeWebView.postMessage(JSON.stringify(data));
    }
    const aadharConfirmation = () => {
        if (aadharData.aadhar_status == "0" && aadharData.aadhar_id) {
            Utilities.showToast(AL.VERIFICATION_PENDING_MSG, 3000);
            props.history.push({ pathname: '/aadhar-verification' })
        }
        else {
            Utilities.showToast(AL.AADHAAR_NOT_UPDATED, 3000);
            props.history.push({ pathname: '/aadhar-verification' })
        }
    }
    const joinTournament = (item) => {
        if (WSManager.loggedIn()) {
            if (a_aadhar == "1" && item.entry_fee > 0) {
                if (aadharData && aadharData.aadhar_status == "1") {
                    setConfirmationPopUp(true)
                }
                else {
                    aadharConfirmation()
                }
            }
            else {
                setConfirmationPopUp(true)
            }
        }
        else {
            setTimeout(() => {
                this.props.history.push({ pathname: '/signup' })
                Utilities.showToast(AL.Please_Login_Signup_First, 3000);
            }, 10);
        }
    }
    const  JoinGameApiCall = (dataFromConfirmPopUp,context,totalValuForJoin) => {
        var currentEntryFee = 0;
        currentEntryFee = dataFromConfirmPopUp.entryFeeOfContest;
        if (
            (dataFromConfirmPopUp.FixturedContestItem.currency_type == 2 && (parseInt(currentEntryFee) <= parseInt(dataFromConfirmPopUp.balanceAccToMaxPercent))) ||
            (dataFromConfirmPopUp.FixturedContestItem.currency_type != 2 && ((parseFloat(currentEntryFee) <= parseFloat(dataFromConfirmPopUp.balanceAccToMaxPercent)) || totalValuForJoin))
        ) {
            CallJoinGameApi(dataFromConfirmPopUp);
        }
        else {
            if (dataFromConfirmPopUp.FixturedContestItem.currency_type == 2) {
                if (allow_buy_coin == 1) {
                    WSManager.setFromConfirmPopupAddFunds(true);
                    WSManager.setContestFromAddFundsAndJoin(dataFromConfirmPopUp)
                    WSManager.setPaymentCalledFrom("ContestListing")
                    if(Utilities.getMasterData().allow_tp == 1){
                        props.history.push({ pathname: '/my-wallet'});
                    }else{
                    props.history.push({ pathname: '/buy-coins', contestDataForFunds: dataFromConfirmPopUp, fromConfirmPopupAddFunds: true, state: { isFrom: 'contestList' } });
                    }
                }
                else {
                    props.history.push({ pathname: '/earn-coins', state: { isFrom: 'lineup-flow' } })
                }
            }
            else {
                WSManager.setFromConfirmPopupAddFunds(true);
                WSManager.setContestFromAddFundsAndJoin(dataFromConfirmPopUp)
                WSManager.setPaymentCalledFrom("ContestListing")
                if(Utilities.getMasterData().allow_tp == 1){
                    props.history.push({ pathname: '/my-wallet'});
                }else{
                props.history.push({ pathname: '/add-funds', contestDataForFunds: dataFromConfirmPopUp, fromConfirmPopupAddFunds: true, state: { amountToAdd: dataFromConfirmPopUp.AmountToAdd } });
                }
            }
        }
    }
    const CallJoinGameApi = (dataFromConfirmPopUp) => {
        let ApiAction = getPTJoinTour;
        let param = {
            "tournament_id": dataFromConfirmPopUp.FixturedContestItem.tournament_id,
            "device_type": window.ReactNativeWebView ? deviceTypeAndroid : deviceType,
        }
        ApiAction(param).then((responseJson) => {
            if (responseJson.response_code == successCode) {
                setConfirmationPopUp(false)
                setTimeout(() => {
                    setThankYouModal(true)
                }, 300);
                WSManager.clearLineup();
            } else {
                if (allow_self_exclusion == 1 && responseJson.data && responseJson.data.self_exclusion_limit == 1) {
                    setConfirmationPopUp(false)
                }
                else {
                    Utilities.showToast(responseJson.global_error != "" ? responseJson.global_error : responseJson.message, 2000);
                }
            }
        })
    }
    const joinMore = () => {
        props.history.push({ pathname: '/lobby/pickem-tournament', state: { from: 'Lobby' } });
    }
    const seeMyContest = () => {
        props.history.push({ pathname: '/my-contests/pickem-tournament', state: { from: 'Lobby' } });
    }

    useEffect(() => {
        if(!_isEmpty(ContestData)) {
            const { tournament_invite_code } = ContestData;
            const _text = `Your friend ${user_name} has challenged you for the tournament. Join and win big by beating your friend, \nJoin through the referral code ${referral_code} and tournament code ${tournament_invite_code} \n\nCheers,\nTeam ${AppName}`;
            setShareContent(_text)
        }
        if (WSManager.loggedIn() && a_aadhar == "1") {
            if (aadhar_status != 1) {
                getUserAadharDetail().then(({response_code, data, ...res}) => {
                    if (response_code == successCode) {
                        setAadharData(data)
                    }
                })
            }
            else {
                let aadarData = {
                    'aadhar_status': aadhar_status,
                    "aadhar_id": aadhar_detail.aadhar_id
                }
                setAadharData(aadarData)
            }
        }
    }, [ContestData])
    return (
        <>
            <Modal
                show={show}
                dialogClassName="pt-share-modal"
                className="center-modal"
                bsClass={`${isResponsive ? 'responsive-modal' : ''} modal`}
            >
                <Modal.Body>
                    <div className="pts-wrap">
                        <a className="pts-skip" onClick={() => setSkipConfirmModal(true)}><Trans>Skip</Trans></a>
                        <div className="pts-top-line"><Trans>Wow, a new shiny private tournament</Trans></div>
                        <div className="pts-tourname">{ContestData.name}</div>
                        <div className="pts-mid-line">
                            <Trans>Invite your friends and play along for fun</Trans>
                        </div>
                        <div className="pts-bottom">
                            <div className="pts-invite-via">
                                <div className="cell">
                                    <div className="lbl"><Trans>Invite Via</Trans></div>
                                    {
                                        window.ReactNativeWebView ? 
                                        <i className="app-icn icon-whatsapp" onClick={() => callNativeShare('whatsapp', ShareURL, ShareContent)} />
                                        :
                                        <WhatsappShareButton url={ShareContent}>
                                            <i className="app-icn icon-whatsapp" />
                                        </WhatsappShareButton>
                                    }
                                    <div className="app-lbl"><Trans>Whatsapp</Trans></div>
                                </div>
                            </div>
                            <div className="cell">
                                or
                            </div>
                            <div className="pts-share-code">
                                <div className="pts-share-title"><Trans>Share Code</Trans></div>
                                <CopyToClipboard onCopy={(e) => onCopyCode(e)} text={ContestData.tournament_invite_code}>
                                    <div className="pts-code-box">
                                        <span>{ContestData.tournament_invite_code}</span>
                                        <i className="icon-copy-ic" />
                                    </div>
                                </CopyToClipboard>
                            </div>
                            <button className="btn btn-primary pts-join-btn" onClick={() => joinTournament(ContestData)}><Trans>Join This Tournament</Trans></button>
                        </div>
                    </div>
                </Modal.Body>
            </Modal>
            {
              showSkipConfirmModal &&
              <SkipConfirmationModal
                isShow={showSkipConfirmModal}
                isHide={() => setSkipConfirmModal(false)}
                onJoinClick={() => [setSkipConfirmModal(false), joinTournament(ContestData)]}
                onJoinLaterClick={() => [setSkipConfirmModal(false), props.history.push('/lobby')]}
                isResponsive={isResponsive}
                isChildModal={true}
              />
            }
            {
                showConfirmationPopUp &&
                <ConfirmationPopup
                    IsConfirmationPopupShow={showConfirmationPopUp}
                    IsConfirmationPopupHide={() => setConfirmationPopUp(false)}
                    TeamListData={''}
                    TotalTeam={0}
                    FixturedContest={ContestData}
                    ConfirmationClickEvent={JoinGameApiCall}
                    lobbyDataToPopup={ContestData}
                    fromContestListingScreen={true}
                    createdLineUp={''}
                    selectedLineUps={[]}
                    hideExtraSec={true}
                    isPickemTournament={true}
                    isResponsive={isResponsive}
                    isChildModal={true}
                />
            }
            {
                showThankYouModal &&
                <Thankyou ThankyouModalShow={() => setThankYouModal(true)}
                    ThankYouModalHide={() => setThankYouModal(false)}
                    goToLobbyClickEvent={joinMore}
                    seeMyContestEvent={seeMyContest}
                    isPickemTournament={true}
                    isResponsive={isResponsive}
                    isChildModal={true}
                    FixturedContest={ContestData}
                    isFrom={'private'}
                />
            }
        </>
    );
};
export default PTShareTournament;
