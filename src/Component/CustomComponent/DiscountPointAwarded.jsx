import React, { useState } from 'react';
import { Trans } from 'react-i18next';
import { Utilities, _Map, isResponsiveModule } from '../../Utilities/Utilities';
import { Modal } from 'react-bootstrap';
import { AppLabels } from 'helper/AppLabels';
import { MomentDateComponent } from '.';
import { CopyToClipboard } from 'react-copy-to-clipboard';
const DiscountPointAwarded = ({ IsDiscountPointHide, IsDiscountPointShow, isResponsive, discountAwrValue,depositeDetailsTrue, ...props   }) => {
    const onCopyCode = () => {
        showCopyToast(AppLabels.MSZ_COPY_CODE);
    }

    const showCopyToast = (message) => {
        Utilities.showToast(message, 2000)
    }
    return (
        <>
            <Modal show={IsDiscountPointShow}
                bsClass={`${isResponsive ? 'responsive-modal' : ''} modal`}
                className={`contest-detail-dialog discount-point-awarded-modal ${isResponsiveModule(1)}`}
                onHide={IsDiscountPointHide} bsSize="large"
                dialogClassName={"contest-detail-modal"}>
                <Modal.Header>
                    <i onClick={IsDiscountPointHide} className='icon-close close-mdl-desk' />
                    <div className="header-discount-awarded">
                        <div className="back-btn" onClick={IsDiscountPointHide}><i className='icon-left-arrow' /></div>
                        <div className="discount-point-text"><Trans>Discount Points Awarded</Trans></div>
                        
                    </div>
                </Modal.Header>
                <Modal.Body>
                    <div className={`discount-point-summary ${depositeDetailsTrue ? " discount-point-summary-height" : ""}`}>
                        <div className={`summary-amount-section ${discountAwrValue.status == "1" ? " summary-amount-section-success" : "" }`}>
                            <div className={`amount-value ${discountAwrValue.status == "2" ? " amount-value-faild" : '' }`}>{Utilities.getMasterData().currency_code}{discountAwrValue.cb_amount}</div>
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
                                <i className="icon-percantage-ic" />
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

                        <div className="expiry-note-box">
                            <span className="note-text">
                                <Trans
                                    i18nKey="Expires in <0>{{- key}}</0> days from the awarded date!"
                                    defaults="Expires in <0>{{- key}}</0> days from the awarded date!"
                                    values={{
                                        key: Utilities.getMasterData().gst_cb_expire
                                    }}
                                    components={[]}
                                />
                            </span>
                        </div>

                        <div className="view-deposit-row" onClick={IsDiscountPointHide}>
                            <span className="view-deposit-text"><Trans>View Deposit Details</Trans></span>
                            <i className="icon-arrow-right" />
                        </div>
                    </div>
                </Modal.Body>
            </Modal>

        </>
    );
};

export default DiscountPointAwarded;

