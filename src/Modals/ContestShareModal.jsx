import Images from 'components/images';
import { AppLabels } from 'helper/AppLabels';
import { ShareContestModal } from 'Modals';
import React, { useEffect, useState } from 'react';
import { Modal } from 'react-bootstrap'
import CopyToClipboard from 'react-copy-to-clipboard';
import { Trans } from 'react-i18next';
import { formatEntryFee, isResponsiveModule, Utilities } from 'Utilities/Utilities';
import * as WSC from "../WSHelper/WSConstants";
import { MatchInfo } from 'Component/CustomComponent';
import { getContestShareCode, getContestShareCodeNF } from 'WSHelper/WSCallings';
import LazyImage from 'LazyImage';
const ContestShareModal = ({ IsShow, IsHide, isResponsive, contestShareData, timerCallback, merchandiseData, ...props }) => {
    const [showSharContestModal, setShowSharContestModal] = useState(false);
    const [copied, setCopied] = useState(false);
    const [shareURL, setShareURL] = useState('');
    const [lobyyData, setLobyyData] = useState('');
    useEffect(() => {
        setLobyyData(props.LobyyData);
        GetInviteCodeApi();
    }, [props.LobyyData]);
    const GetInviteCodeApi = () => {
        const param = {
            "contest_id": contestShareData.contest_id
        }
        if (contestShareData && contestShareData.is_network_contest == 1) {
            getContestShareCodeNF(param).then((responseJson) => {
                if (responseJson.response_code === WSC.successCode) {
                    setShareURL(responseJson.data);
                }
            });
        } else {
            getContestShareCode(param).then((responseJson) => {
                if (responseJson.response_code === WSC.successCode) {
                    setShareURL(responseJson.data);
                }
            });
        }
    }
    const handleShareClick = () => {
        setShowSharContestModal(true);
    };
    const handleShareClickHide = () => {
        setShowSharContestModal(false);
    };
    const onCopyLink = () => {
        showCopyToast(AppLabels.MSZ_COPY_CODE);
        setCopied(true);
    }
    const showCopyToast = (message) => {
        Utilities.showToast(message, 2000);
    }
    const handleJson = (data) => {
        try {
            return JSON.parse(data)
        } catch {
            return data
        }
    }
    const getPrizeAmount = (pdata, isPin) => {
        let prize_data = handleJson(pdata)
        let is_tie_breaker = 0;
        let prizeAmount = { 'real': 0, 'bonus': 0, 'point': 0 };
        return (
            <React.Fragment>
                {
                    prize_data && prize_data.map(function (lObj, lKey) {
                        var amount = 0;
                        if (lObj.max_value) {
                            amount = parseFloat(lObj.max_value);
                        } else {
                            amount = parseFloat(lObj.amount);
                        }
                        if (lObj.prize_type == 3) {
                            is_tie_breaker = 1;
                        }
                        if (lObj.prize_type == 0) {
                            prizeAmount['bonus'] = parseFloat(prizeAmount['bonus']) + amount;
                        } else if (lObj.prize_type == 2) {
                            prizeAmount['point'] = parseFloat(prizeAmount['point']) + amount;
                        } else {
                            prizeAmount['real'] = parseFloat(prizeAmount['real']) + amount;
                        }
                    })
                }
                {
                    is_tie_breaker == 0 && prizeAmount.real > 0 ?
                        <>
                            {Utilities.getMasterData().currency_code}{Utilities.numberWithCommas(parseFloat(prizeAmount.real).toFixed(0))}
                            </>
                        : is_tie_breaker == 0 && prizeAmount.bonus > 0 ? <div className="contest-listing-prizes" ><i className="icon-bonus" />{Utilities.numberWithCommas(parseFloat(prizeAmount.bonus).toFixed(0))}</div>
                            : is_tie_breaker == 0 && prizeAmount.point > 0 ? <div style={isPin ? { display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'center' } : { display: 'inlineBlock' }}> <LazyImage className="img-coin" alt='' src={Images.IC_COIN} />{Utilities.numberWithCommas(parseFloat(prizeAmount.point).toFixed(0))}</div>
                                : AppLabels.PRIZES
                }
            </React.Fragment>
        )
    }
    const prizeData = JSON.parse(contestShareData.prize_distibution_detail)
    const isPrize = prizeData.some((item) => item.prize_type == 3)
    let merChandise = merchandiseData && merchandiseData[0]
    const prData = prizeData.filter((item) => item.prize_type == 3)
    if (prData.length > 0 && merchandiseData) {
        const orgPrData = prData[0]
        merChandise = merchandiseData[orgPrData.amount];
    }
    const plusConfig = contestShareData.guaranteed_prize == "4" ? JSON.parse(contestShareData.plus_config) : ''
    return (
        <Modal show={IsShow}
            bsClass={`${isResponsive ? 'responsive-modal' : ''} modal`}
            className={`contest-detail-dialog contest-share-modal ${isResponsiveModule(1)}`}
            onHide={IsHide} bsSize="large"
            dialogClassName={"contest-detail-modal contest-detail-modal-new primary-h contest-details-modal-white-lebel "}>
            <Modal.Header className={'header-with-collection header-with-collection'}>
                <Modal.Title >
                    <a href onClick={IsHide} className={`modal-close`}>
                        <i className="icon-close"></i>
                    </a>
                    <div className={`match-heading header-content cnt-heading-share`}>
                        Contest Share
                    </div>
                </Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <div className="share-contest-container">
                    <div className="team-container-contest">
                        <MatchInfo isHeader={false} item={lobyyData} lobby={true} teamNameText={true} ContestShareNew={lobyyData.is_tour_game == "1" ? true : false} />
                        <div className="contest-wrapper-view">
                            <div className="contest-title">{contestShareData.group_name}</div>
                            <div className="prize-spot-entry-view">
                                <div className="pool-view">
                                    <div className="text">{AppLabels.PRIZE_POOL}</div>
                                    <div className="prize-pool-value">
                                            {
                                                contestShareData.contest_title ?
                                                            <>
                                                        {contestShareData.contest_title} {merChandise && isPrize &&
                                                            merChandise.name
                                                        }
                                                        </>
                                                    :
                                                       <>
                                                        {AppLabels.WIN} {' '}
                                                            {getPrizeAmount(contestShareData.prize_distibution_detail)} {merChandise && isPrize &&
                                                            merChandise.name
                                                        }
                                                        </>
                                            }
                                    </div>
                                </div>
                                <div className="pool-view">
                                    <div className="text">{AppLabels.SPOTS}</div>
                                    <div className="value">{contestShareData.guaranteed_prize == "4" &&
                                        (Number(contestShareData.size) <= Number(contestShareData.total_user_joined)) ? plusConfig.max_size : contestShareData.size}</div>
                                </div>
                                <div className="pool-view">
                                    <div className="text">{AppLabels.ENTRY}</div>
                                    <div className="value">
                                        {
                                            contestShareData.entry_fee > 0 ? ((contestShareData.prize_type == 1 || contestShareData.prize_type == 0 || contestShareData.prize_type == 2) ?
                                                <React.Fragment>
                                                    {
                                                        contestShareData.currency_type == 2 ?
                                                            <LazyImage className="img-coin" alt='' src={Images.IC_COIN} width="14px" height="14px" />
                                                            :
                                                            <span>
                                                                {Utilities.getMasterData().currency_code}
                                                            </span>
                                                    }
                                                    {formatEntryFee(contestShareData.entry_fee)}
                                                </React.Fragment>
                                                :
                                                <React.Fragment>
                                                    <span >
                                                        <i className="icon-bean"></i>
                                                    </span>
                                                    {Utilities.numberWithCommas(contestShareData.entry_fee)}
                                                </React.Fragment>
                                            ) : AppLabels.FREE
                                        }
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className={`copy-code-view ${copied ? 'copied-view' : ''}`}>
                        {shareURL && (
                            <CopyToClipboard onCopy={onCopyLink} text={shareURL}>
                                <div className="copy-code-text">
                                    <div className='copy-text-view'><Trans>copy invite code</Trans></div>
                                    {copied ?  <div className='copied-text'><Trans>Copied</Trans></div> : <i className='icon-copy-ic' />}                                 
                                </div>
                            </CopyToClipboard>
                        )}
                    </div>
                    <div className="more-option-view" onClick={handleShareClick}>
                        <i className='icon-share' /> <Trans>more option</Trans>
                    </div>
                </div>
            </Modal.Body>
            {
                showSharContestModal &&
                <ShareContestModal
                    IsShareContestModalShow={showSharContestModal}
                    IsShareContestModalHide={handleShareClickHide}
                    FixturedContestItem={contestShareData}
                    lobyyData={props.lobyyData}
                    isResponsive={isResponsiveModule()} />
            }
        </Modal>
    )
}
export default ContestShareModal



