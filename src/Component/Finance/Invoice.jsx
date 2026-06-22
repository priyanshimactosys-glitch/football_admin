import React, { useEffect, useState } from 'react';
import { Trans } from 'react-i18next';
import { Utilities, _Map, isResponsiveModule } from '../../Utilities/Utilities';
import CustomHeader from '../../components/CustomHeader';
import * as WSC from "WSHelper/WSConstants";
import { AL, AppLabels } from 'helper/AppLabels';
import { MomentDateComponent } from '../CustomComponent/CustomComponents';
import WSManager from 'WSHelper/WSManager';

const Invoice = (props) => {
    const item = props.location.state && props.location.state.item
    const invoiceData = props.location.state && props.location.state.data
    const HeaderOption = {
        back: true,
        notification: false,
        title: <Trans>Invoice</Trans>,
        backDep: true
    };

    const goBackPrevious = () => {
        if (props.history) {
            props.history.replace({ pathname: '/transactions', state: { tab: AL.DEPOSIT } })
        }
    };

   const convertNumberToWords = (amount) => {
    const units = [
        "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
    ];
    const tens = [
        "", "Ten", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety",
    ];
    const teens = [
        "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen",
        "Sixteen", "Seventeen", "Eighteen", "Nineteen",
    ];
    const crore = "Crore";
    const lakh = "Lakh";
    const arab = "Arab";
    const currency = "Rupees";
    const paisa = "Paisa";

    if (amount === 0) return "Zero " + currency;

    const number = Math.floor(amount);
    const decimalPart = Math.round((amount - number) * 100);

    let words = "";

    const convert = (num) => {
        let str = "";

        if (num >= 1000000000) {
            str += convert(Math.floor(num / 1000000000)) + " " + arab + " ";
            num %= 1000000000;
        }
        if (num >= 10000000) {
            str += convert(Math.floor(num / 10000000)) + " " + crore + " ";
            num %= 10000000;
        }
        if (num >= 100000) {
            str += convert(Math.floor(num / 100000)) + " " + lakh + " ";
            num %= 100000;
        }
        if (num >= 1000) {
            str += convert(Math.floor(num / 1000)) + " Thousand ";
            num %= 1000;
        }
        if (num >= 100) {
            str += convert(Math.floor(num / 100)) + " Hundred ";
            num %= 100;
        }
        if (num >= 20) {
            str += tens[Math.floor(num / 10)] + " ";
            num %= 10;
        } else if (num >= 10) {
            str += teens[num - 10] + " ";
            num = 0;
        }
        if (num > 0) {
            str += units[num] + " ";
        }

        return str;
    };

    words += convert(number) + currency;
    if (decimalPart > 0) {
        words += " and " + convert(decimalPart) + paisa + " only";
    } else {
        words += " only";
    }

    return words.trim();
};

    const newGSTDwld = () => {
        let sessionKey = WSManager.getToken() ? WSManager.getToken() : WSManager.getTempToken() ? WSManager.getTempToken() : '';
        window.open(WSC.baseURL + 'user/finance/get_invoice_download?' + 'order_unique_id=' + item.order_unique_id + '&Sessionkey=' + sessionKey, '_blank');
    }


    return (
        <>
            <div className={`web-container two-column-row bg-white ${isResponsiveModule(1)}`}>
                {isResponsiveModule(1) && (
                    <div className={`desk-page-heading ${isResponsiveModule(1)} `}>
                        <h1>
                            <span className="btnback-pre" onClick={goBackPrevious}>
                                <Trans>Back</Trans>
                            </span>
                            <Trans>Invoice</Trans>
                        </h1>
                    </div>
                )}
                <div className="web-column-md">
                    <div className="content-dtmain invoice-container-body">
                        {/* {isLoading && <CustomLoader />} */}
                        <CustomHeader {...props} HeaderOption={HeaderOption} /> <div className="invoice-container">
                            <div className="invoice-header">
                                <div className='text-header'><Trans>Tax Invoice</Trans></div>
                                <p className="text-userName">{invoiceData.user_name}</p>
                            </div>

                            <div className="company-info">
                                <div className='company-name'>{invoiceData.company_name}</div>
                                <div className='company-address'>{invoiceData.company_address}</div>
                                <div className='company-data'><span>{AppLabels.DATE}:</span> <MomentDateComponent data={{ date: invoiceData.date, format: 'DD MMM YYYY, hh:mm A' }} /></div>
                                <div className='company-data'><span><Trans>Invoice No</Trans>:</span> {invoiceData.invoice_no}</div>
                                <div className='company-data'><span><Trans>GSTIN</Trans>:</span> {invoiceData.gst_number || "--"}</div>
                                <div className='company-data'><span><Trans>Place of Supply</Trans>:</span> {invoiceData.state}</div>
                                <div className='company-data'><span><Trans>HSN Code</Trans>:</span>{invoiceData.hsn_code}</div>
                            </div>

                            <div className="invoice-table-view">
                                <div className="decription-amount-con">
                                    <div className="text-view">{AppLabels.DESCRIOTION}</div>
                                    <div className="text-view"><Trans>Amount</Trans> ({Utilities.getMasterData().currency_code})</div>
                                </div>
                                <div className="desposite-text">
                                    <div className="text-view">
                                        <Trans>Deposit for online gaming (incl. actionable claims involved in online money gaming)</Trans>
                                        <Trans>Transaction ID</Trans>: {item.order_unique_id}
                                    </div>
                                </div>
                                <div className="amount-table-view">
                                    <div className="value-text-view">
                                        <div className="text-view"><Trans>Amount paid / deposited</Trans></div>
                                        <div className="text-view">{Utilities.getMasterData().currency_code}{invoiceData.taxable_value}</div>
                                    </div>
                                    <div className="value-text-view">
                                        <div className="text-view"><Trans>SGST</Trans> @{invoiceData.sgst > 0 ? invoiceData.gst_rate / 2 : "0"}%:</div>
                                        <div className="text-view">{Utilities.getMasterData().currency_code}{invoiceData.sgst}</div>
                                    </div>
                                    <div className="value-text-view">
                                        <div className="text-view"><Trans>CGST</Trans> @{invoiceData.cgst > 0 ? invoiceData.gst_rate / 2 : "0"}%:</div>
                                        <div className="text-view">{Utilities.getMasterData().currency_code}{invoiceData.cgst}</div>
                                    </div>
                                    <div className="value-text-view">
                                        <div className="text-view"><Trans>IGST</Trans> @{invoiceData.igst > 0 ? parseFloat(invoiceData.gst_rate).toFixed(0) : "0"}%:</div>
                                        <div className="text-view">{Utilities.getMasterData().currency_code}{invoiceData.igst}</div>
                                    </div>
                                    <div className="value-text-view value-text-view-total">
                                        <div className="text-view">{AppLabels.TOTAL}:</div>
                                        <div className="text-view">{Utilities.getMasterData().currency_code}{invoiceData.txn_amount}</div>
                                    </div>
                                </div>
                            </div>

                            <div className="amount-in-words">
                                Amount In Words: {Utilities.getMasterData().currency_code}<p>
                                    {convertNumberToWords(parseFloat(invoiceData.txn_amount).toFixed(2))}
                                </p>

                            </div>

                            <div className="terms-note">
                                <p className="terms">
                                    Terms & Conditions: <br />
                                    Refer to <a href={process.env.REACT_APP_BASE_URL + '/terms-condition'} target="_blank" rel="noreferrer">{process.env.REACT_APP_BASE_URL + '/terms-condition'}</a>
                                </p>
                                <p className="note">
                                    <Trans>Tax payable under Reverse Charge: No</Trans><br />
                                    <Trans>*In case of inter-state supply IGST will be applicable. Within State supplies are liable for CGST & SGST.</Trans><br />
                                    <Trans>*This is an electronically generated invoice and does not require a digital signature.</Trans>
                                </p>
                                <div className='icon-download-view' onClick={() => newGSTDwld()}>
                                    <i className='icon-download-circle'/>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </>
    );
};

export default Invoice;
