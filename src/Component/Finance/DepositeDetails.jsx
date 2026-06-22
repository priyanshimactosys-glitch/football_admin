import React, { useState } from 'react';
import { Trans } from 'react-i18next';
import { Utilities, _Map, formatEntryFee, isResponsiveModule } from '../../Utilities/Utilities';
import { Modal } from 'react-bootstrap';
import { AppLabels } from 'helper/AppLabels';
import { withRouter } from 'react-router-dom';
import * as WSC from "WSHelper/WSConstants";

import { CopyToClipboard } from 'react-copy-to-clipboard';
import {  MomentDateComponent } from '../CustomComponent/CustomComponents';
import DiscountPointAwarded from '../CustomComponent/DiscountPointAwarded'
import { userInvoice } from 'WSHelper/WSCallings';
const DepositeDetails = ({ IsDiscountPointHide, IsDiscountPointShow, isResponsive, discountAwrValue, ...props }) => {
    const [discountPointShow, setDiscountPointShow] = useState(false)
    const onCopyCode = () => {
        showCopyToast(AppLabels.MSZ_COPY_CODE);
    }

    const showCopyToast = (message) => {
        Utilities.showToast(message, 2000)
    }

    const DiscountPointModal = () => {
        setDiscountPointShow(true)
    }
    const DiscountPointModalHide = () => {
        setDiscountPointShow(false)
        // IsDiscountPointHide()
    }

    const RedirectToNeedHelpInvoice = (value) => {
        if (value === 1) {
            callInvoice()
        } else {
            props.history.push("/contact-us");
        }
    };

     const callInvoice = async () => {
        const param = {
            "order_unique_id": discountAwrValue.order_unique_id
        }
        try {
            const responseJson = await userInvoice(param);
            if (responseJson && responseJson.response_code === WSC.successCode) {
                props.history.push({
                pathname: "/user-invoice",
                state: { item: discountAwrValue , data: responseJson.data}
            });
            } 
        } catch (error) {
            console.error('Error fetching merchandise data:', error);
        }
    };
    
    const ValueTotalAmt = parseFloat(Number(discountAwrValue.cb_amount) + Number(discountAwrValue.real_amount)).toFixed(2)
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
                        <div className="discount-point-text"><Trans>Deposit Details</Trans></div>
                    </div>
                </Modal.Header>
                <Modal.Body>
                    <div className={`discount-point-summary discount-point-summary-height`}>
                        <div className={`summary-amount-section ${discountAwrValue.status == "1" ? " summary-amount-section-success" : "" }`}>
                            <div className={`amount-value ${discountAwrValue.status == "2" ? " amount-value-faild" : '' }`}>{Utilities.getMasterData().currency_code}{formatEntryFee(ValueTotalAmt)}</div>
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
                                <i className="icon-add-cash" />
                            </div>
                        </div>

                        <div className="transaction-info-box">
                            <div className="info-row">
                                <div className="info-label">{AppLabels.FROM}</div>
                                <div className="info-value">{discountAwrValue.custom_data.pg_name || "--"}</div>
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
                        <>
                        <div className="heading-deposite-details"><Trans>Deposit details</Trans></div>
                        <div className={`deposit-details-box ${discountAwrValue.status == "2" ? " deposit-details-faild" : '' }`}>
                            <div className="deposite-row">
                                <div className="fisrt-text"><Trans>Deposit Amount (excl. Govt. Tax)</Trans></div>
                                <div className="fisrt-text">{Utilities.getMasterData().currency_code}{formatEntryFee(discountAwrValue.real_amount)}</div>
                            </div>
                            <div className="deposite-row">
                                <div className='fisrt-text'><Trans
                                    i18nKey="Govt Tax (<0>{{- key}}</0> GST)"
                                    defaults="Govt Tax (<0>{{- key}}</0> GST)"
                                    values={{
                                        key: Utilities.getMasterData().gst_rate + "%"
                                    }}
                                    components={[]}
                                /></div>
                                <div className='fisrt-text fisrt-text-bold'>{Utilities.getMasterData().currency_code}{formatEntryFee(discountAwrValue.tds)}</div>
                            </div>
                            <div className="deposite-row total">
                                <div className={`fisrt-text ${discountAwrValue.status == "2" ? " amount-value-faild" : '' }`}>{AppLabels.TOTAL}</div>
                                <div className={`fisrt-text ${discountAwrValue.status == "2" ? " amount-value-faild" : '' }`}>{Utilities.getMasterData().currency_code}{formatEntryFee(ValueTotalAmt)}</div>
                            </div>
                        </div>
                        </>
                        }
                        {Utilities.getMasterData().allow_gst == "1" && discountAwrValue.cb_amount > 0 && discountAwrValue.status == "1" && <div className="view-deposit-row" onClick={() => DiscountPointModal()}>
                            <span className="view-deposit-text"><span>%</span> <Trans>Discount Points Worth</Trans></span>
                            <div className='cb-value'>{Utilities.getMasterData().currency_code}{formatEntryFee(discountAwrValue.cb_amount)}
                                <i className="icon-arrow-right" /></div>
                        </div>}
                        <div className="status-timeline">
                            <div className="event">
                                <div className='status-text'><i className='icon-check' /><Trans>Request Raised</Trans></div>
                                <div className='status-text-time'><MomentDateComponent data={{ date: discountAwrValue.modified_date, format: 'DD MMM YYYY, hh:mm A' }} /></div>
                            </div>
                            <div className='line-height-view' />
                            <div className="event">
                                <div className='status-text'><i className='icon-check' />{AppLabels.DEPOSITE}{' '} {discountAwrValue.status == "0" ? AppLabels.TRANSACTION_STATUS_PENDING
                                    :
                                    discountAwrValue.source == "8" && discountAwrValue.status == "2" ? AppLabels.TRANSACTION_STATUS_REJECTED
                                        :
                                        discountAwrValue.status == "2" ? AppLabels.TRANSACTION_STATUS_FAILED :   <Trans>Successful</Trans>
                                }</div>
                                <div className='status-text-time'><MomentDateComponent data={{ date: discountAwrValue.date_added, format: 'DD MMM YYYY, hh:mm A' }} /></div>
                            </div>
                        </div>
                        <div className="footer-links-view">
                            {discountAwrValue.status == "1" && <div className="tax-invoice-need-help-con" onClick={() => RedirectToNeedHelpInvoice(1)}>
                                <div className="text-view"><i className='icon-file' /><Trans>Tax Invoice</Trans></div>
                                <i className='icon-arrow-right' />
                            </div>}
                            <div className="tax-invoice-need-help-con" onClick={() => RedirectToNeedHelpInvoice(2)}>
                                <div className="text-view"><i className='icon-question' />{AppLabels.NEED_HELP}</div>
                                <i className='icon-arrow-right' />
                            </div>
                        </div>

                    </div>
                </Modal.Body>
            </Modal>
            {
                discountPointShow && <DiscountPointAwarded IsDiscountPointShow={discountPointShow} IsDiscountPointHide={() => DiscountPointModalHide()} isResponsive={isResponsiveModule()} discountAwrValue={discountAwrValue} depositeDetailsTrue={true} />
            }

        </>
    );
};

export default withRouter(DepositeDetails);

