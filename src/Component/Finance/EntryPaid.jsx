import React, { useState } from 'react';
import { Trans } from 'react-i18next';
import { Utilities, _Map, formatEntryFee, isResponsiveModule } from '../../Utilities/Utilities';
import { Modal, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { AppLabels } from 'helper/AppLabels';
import { withRouter } from 'react-router-dom';

import { CopyToClipboard } from 'react-copy-to-clipboard';
import  {MomentDateComponent}  from '../CustomComponent/CustomComponents';
const EntryPaid = ({ IsDiscountPointHide, IsDiscountPointShow, isResponsive, discountAwrValue, ...props }) => {
    const onCopyCode = () => {
        showCopyToast(AppLabels.MSZ_COPY_CODE);
    }

    const showCopyToast = (message) => {
        Utilities.showToast(message, 2000)
    }
    const ValueTotalAmt = parseFloat(Number(discountAwrValue.cb_amount) + Number(discountAwrValue.real_amount) + Number(discountAwrValue.bonus_amount)).toFixed(2)
    return (
        <>
            <Modal show={IsDiscountPointShow}
                bsClass={`${isResponsive ? 'responsive-modal' : ''} modal`}
                className={`contest-detail-dialog discount-point-awarded-modal ${isResponsiveModule(1)}`}
                onHide={IsDiscountPointHide} bsSize="large"
                dialogClassName={"contest-detail-modal contest-detail-modal-deposite"}>
                <Modal.Header>
                    <i onClick={IsDiscountPointHide} className='icon-close close-mdl-desk' />
                    <div className="header-discount-awarded">
                        <div className="back-btn" onClick={IsDiscountPointHide}><i className='icon-left-arrow' /></div>
                        <div className="discount-point-text"><Trans>Entry Paid</Trans></div>
                    </div>
                </Modal.Header>
                <Modal.Body>
                    <div className="discount-point-summary">
                        <div className={`summary-amount-section ${discountAwrValue.status == "1" ? " summary-amount-section-success" : "" }`}>
                            <div className="amount-value">{Utilities.getMasterData().currency_code}{formatEntryFee(ValueTotalAmt)}</div>
                            <div className="success-status">
                                <span className="success-text"> {discountAwrValue.status == "0" ? AppLabels.TRANSACTION_STATUS_PENDING
                                    :
                                    discountAwrValue.source == "8" && discountAwrValue.status == "2" ? AppLabels.TRANSACTION_STATUS_REJECTED
                                        :
                                        discountAwrValue.status == "1" ? AppLabels.TRANSACTION_STATUS_SUCCESS : AppLabels.TRANSACTION_STATUS_FAILED
                                }</span>
                                <span className="dot-separator" />
                                <span className="datetime-text"><MomentDateComponent data={{ date: discountAwrValue.date_added, format: 'DD MMM YYYY, hh:mm A' }} /></span>
                            </div>
                            <div className="discount-icon">
                                <i className="icon-badge-svgrepo" />
                            </div>
                        </div>

                        <div className="transaction-info-box">
                            <div className="info-row">
                                <div className="info-label"><Trans>Transaction ID</Trans></div>
                                <div className="info-value">{discountAwrValue.order_unique_id}</div>
                            </div>
                            <CopyToClipboard onCopy={onCopyCode} text={discountAwrValue.order_unique_id}>
                                <button className="copy-btn"><i className="icon-copy-ic" />
                                    {AppLabels.COPY}</button>
                            </CopyToClipboard>
                        </div>
                        {Utilities.getMasterData().allow_gst == "1" &&
                            <div className="entry-amount-box">
                                <div className="entry-amount-text"><Trans>Entry Amount</Trans></div>
                                <div className="total-entry-amt-view">
                                    <div className="total-entry-amt-text"><i className='icon-code-ic' /><Trans>Total Entry Amount</Trans></div>
                                    <div className="total-entry-amt-text">{Utilities.getMasterData().currency_code}{formatEntryFee(ValueTotalAmt)}</div>
                                </div>
                                <div className="total-entry-amt-view total-entry-amt-top">
                                    <div className="total-entry-amt-text"><Trans>Deducted from A/C</Trans></div>
                                    <div className="total-entry-amt-text">{Utilities.getMasterData().currency_code}{formatEntryFee(ValueTotalAmt)}</div>
                                </div>
                                <div className="amount-uti-winning-box">
                                    <div className="section-view">
                                        <div className="text-view"><i className='icon-withdraw' /><Trans>Amount Unutilised</Trans> <OverlayTrigger trigger='click' rootClose placement="bottom" overlay={
                                            <Tooltip id="tooltip">
                                                <div className="wallet-information-view">
                                                    <div className="value-view">
                                                        <div><Trans>Unused Deposits</Trans> :</div>
                                                        <div><Trans>Discount Points Worth</Trans> :</div>
                                                    </div>
                                                    <div className="value-view">
                                                        <div className='value-number'>{Utilities.getMasterData().currency_code}{" "}{formatEntryFee(discountAwrValue.real_amount)}</div>
                                                        <div className='value-number'>{Utilities.getMasterData().currency_code}{" "}{formatEntryFee(discountAwrValue.cb_amount)}</div>
                                                    </div>
                                                </div>
                                            </Tooltip>
                                        }>
                                            <span className="icon-info" onClick={(e) => e.stopPropagation()} />
                                        </OverlayTrigger></div>
                                        <div className="value-view">{Utilities.getMasterData().currency_code}{formatEntryFee(Number(ValueTotalAmt) - (Number(discountAwrValue.winning_amount) + Number(discountAwrValue.bonus_amount)))}</div>
                                    </div>
                                    <div className="section-view mt-2">
                                        <div className="text-view"><i className='icon-ic-trophy' /><Trans>Winnings</Trans></div>
                                        <div className="value-view">{Utilities.getMasterData().currency_code}{formatEntryFee(discountAwrValue.winning_amount)}</div>
                                    </div>
                                   {discountAwrValue.bonus_amount > 0 && <div className="section-view mt-2">
                                        <div className="text-view"><i className='icon-currency-inner' /><span className='icon-currency'>{Utilities.getMasterData().currency_code}</span> <Trans>Discount Bonus</Trans></div>
                                        <div className="value-view">B{formatEntryFee(discountAwrValue.bonus_amount)}</div>
                                    </div>}
                                </div>
                            </div>}


                    </div>
                </Modal.Body>
            </Modal>
        </>
    );
};

export default withRouter(EntryPaid);


