import React, { useState } from 'react';
import { Modal } from 'react-bootstrap';
import { Utilities, isResponsiveModule } from 'Utilities/Utilities';
import { AppLabels } from "../../helper/AppLabels";
import { Trans } from 'react-i18next';
import LazyImage from 'LazyImage';
import Images from 'components/images';
import CheckWinningsBreakup from './CheckWinningsBreakup';


const GuaranteedPlusModal = ({ MShow, MHide, isResponsive, GPlusData }) => {
    const [showCheckWBModal, setShowCheckWBModal] = useState(false);

    const getWinGPlusCalculation = (prize_data) => {
        let prizeAmount = {
            real: 0,
            bonus: 0,
            point: 0,
            is_tie_breaker: 0,
            merchandise: ''
        };

        prize_data && prize_data.forEach((lObj) => {
            let amount = 0;
            const baseAmount = parseFloat(lObj.amount) || 0;
            const min = parseInt(lObj.min, 10);
            const max = parseInt(lObj.max, 10);

            if (!isNaN(min) && !isNaN(max) && min != max) {
                const count = max - min + 1;
                amount = baseAmount * count;
            } else {
                amount = baseAmount;
            }

            if (lObj.prize_type == 0) {
                prizeAmount.bonus += amount;
            } else if (lObj.prize_type == 2) {
                prizeAmount.point += amount;
            } else if (lObj.prize_type == 3) {
                prizeAmount.merchandise = lObj.max_value || lObj.amount;
            } else {
                prizeAmount.real += amount;
            }
        });

        return prizeAmount;
    };

    const getPrizeAmountGPLus = (prize_data) => {
        const prizeAmount = getWinGPlusCalculation(prize_data);

        return (
            <>
                {(prizeAmount.is_tie_breaker == 0 || prizeAmount.is_tie_breaker == 1) && prizeAmount.real > 0 ? (
                    <span>
                        {Utilities.getMasterData().currency_code}
                        {Utilities.getPrizeInWordFormat(prizeAmount.real)}
                    </span>
                ) : (prizeAmount.is_tie_breaker == 0 || prizeAmount.is_tie_breaker == 1) && prizeAmount.bonus > 0 ? (
                    <span>
                        <span className='bonus-txt'>B</span>
                        {Utilities.numberWithCommas(parseFloat(prizeAmount.bonus).toFixed(0))}
                    </span>
                ) : (prizeAmount.is_tie_breaker == 0 || prizeAmount.is_tie_breaker == 1) && prizeAmount.point > 0 ? (
                    <span>
                        <LazyImage className="img-coin" alt='' src={Images.IC_COIN} width="10px" />
                        {Utilities.numberWithCommas(parseFloat(prizeAmount.point).toFixed(0))}
                    </span>
                ) : prizeAmount.merchandise !== '' ? (
                    <span>{prizeAmount.merchandise}</span>
                ) : (
                    <Trans>Practice Contest</Trans>
                )}
            </>
        );
    };

    const hideCheckWBModalFn = () => {
        setShowCheckWBModal(false)
    }
    const knowMore = () => {
        setShowCheckWBModal(true)
    }

    const plusConfig = JSON.parse(GPlusData.plus_config)

    return (
        <Modal
            show={MShow}
            onHide={(e) => MHide("", GPlusData, e)}
            dialogClassName={`custom-modal bench-intro-modal ad-backup-modal guaranteed-plus-modal ${showCheckWBModal ? " guaranteed-plus-modal-check" : ''}`}
            className="center-modal"
            bsClass={`${isResponsive ? 'responsive-modal' : ''} modal`}
            backdropClassName={'inc-zindex'}
        >
           {!showCheckWBModal && <div className={`close-container ${isResponsiveModule(1)}`} onClick={(e) => MHide("", GPlusData, e)}>
                <i className="icon-close" />
            </div>}
            <Modal.Body>
                <div className="guaranteed-plus-header">
                    <i className="icon-guranteed-ic" />
                    {AppLabels.GUARANTEED} <span className="plus-icon"><Trans>plus⁺</Trans></span>
                </div>
                <div className="guaranteed-sub"><Trans>Bigger prize pool and more winners</Trans></div>

                <div className="comparison-section">
                    <div className="box current">
                        <div className="title"><i className="icon-guranteed-ic" /><Trans>Current Prize Pool</Trans></div>
                        <div className="amount">{GPlusData && getPrizeAmountGPLus(GPlusData.guaranteed_plus_prize)}</div>
                        <div className="stat"><i className="icon-first_pos" />{GPlusData.guaranteed_plus_prize[0].prize_type == "1" ? Utilities.getMasterData().currency_code : GPlusData.guaranteed_plus_prize[0].prize_type == "0" ? "B" : GPlusData.guaranteed_plus_prize[0].prize_type == "2" ? "C" : ''}
                            {Utilities.getPrizeInWordFormat(GPlusData.guaranteed_plus_prize[0].amount)}</div>
                        <div className="stat stat-regular"><i className="icon-ic-trophy" /> {Utilities.numberWithCommas(GPlusData.guaranteed_plus_prize[GPlusData.guaranteed_plus_prize.length - 1].max)} {AppLabels.WINNERS}</div>
                        <div className="stat stat-regular"><i className="icon-parti-ic" /> {Utilities.numberWithCommas(GPlusData.size)} {AppLabels.SPOTS}</div>
                    </div>

                    <div className="middle-arrow">
                        <span className="circle">
                            <i className="icon-left-arrow" />
                        </span>
                    </div>

                    <div className="box max">
                        <div className="title"><Trans>Max Prize Pool</Trans></div>
                        <div className="amount">{GPlusData && getPrizeAmountGPLus(GPlusData.maximum_plus_prize)}
                        </div>
                        <div className="stat"><i className="icon-first_pos" /> {GPlusData.maximum_plus_prize && GPlusData.maximum_plus_prize.length > 0 &&
                            <>
                                {GPlusData.maximum_plus_prize[0].prize_type == "1" ? Utilities.getMasterData().currency_code : GPlusData.maximum_plus_prize[0].prize_type == "0" ? "B" : GPlusData.maximum_plus_prize[0].prize_type == "2" ? "C" : ''}
                                {Utilities.getPrizeInWordFormat(GPlusData.maximum_plus_prize[0].amount)}
                            </>
                        }</div>
                        <div className="stat stat-regular"><i className="icon-ic-trophy" /> {Utilities.numberWithCommas(GPlusData.maximum_plus_prize[GPlusData.maximum_plus_prize.length - 1].max)} {AppLabels.WINNERS}</div>
                        <div className="stat stat-regular"><i className="icon-parti-ic" /> {Utilities.numberWithCommas(plusConfig.max_size)} {AppLabels.SPOTS}</div>
                    </div>
                </div>

                <div className="info-text">
                    <Trans>Spots can increase step-by-step up to a max limit as more teams join, leading to a bigger prize pool and more winners.</Trans>
                </div>

                <div className="btn-check-breakup" onClick={(e) => MHide("check", GPlusData, e)}><Trans>Check winnings breakup</Trans></div>
                <div className='know-more-block'>
                    <div className="know-more" onClick={() => knowMore()}><Trans>Know More</Trans></div>
                </div>
                {
                    showCheckWBModal &&
                    <CheckWinningsBreakup
                        MShow={showCheckWBModal}
                        MHide={hideCheckWBModalFn}
                        isResponsive={isResponsiveModule()}
                        GPlusData={GPlusData}
                    />
                }
            </Modal.Body>

        </Modal>
    );
};

export default GuaranteedPlusModal;

