import React, { useEffect, useState, useRef } from 'react';
import { Modal } from 'react-bootstrap';
import { CopyToClipboard } from 'react-copy-to-clipboard';
import QRCode from 'qrcode'
import { formatEntryFee, isResponsiveModule, Utilities } from '../../Utilities/Utilities';
import { getTotalDeposit, nowPaymentsIntialStatus } from 'WSHelper/WSCallings';
import * as WSC from "../../WSHelper/WSConstants";
import { AppLabels } from 'helper/AppLabels';
import { Trans } from 'react-i18next';

const NowPaymentsPG = (props) => {
    const { isShow, onHide, nowPaymentsData } = props;
    const [QRImages, setQRImg] = useState('')
    const intervalRef = useRef(null);
    const generateQR = async text => {
        try {
            setQRImg(await QRCode.toDataURL(text, { width: 200 }))
        } catch (err) {
            console.error(err)
        }
    }
    const onCopy = () => {
        Utilities.showToast('Wallet address has been copied!', 2000)
    }
    useEffect(() => {
        intervalRef.current = setInterval(() => {
            initialStatus();
        }, 20000);

        generateQR(nowPaymentsData.pay_address);

        const timeout = setTimeout(() => {
            handleHide();
            props.history.push({ pathname: '/transactions', state: {} });
        }, 120000);

        return () => {
            clearInterval(intervalRef.current);
            clearTimeout(timeout);
        };
    }, []);

    const handleHide = () => {
        clearInterval(intervalRef.current);
        onHide();
    };

    const initialStatus = async () => {
        let param = {
            "payment_id": nowPaymentsData.payment_id
        }
        let apiResponse = await nowPaymentsIntialStatus(param)
        let data = apiResponse.data;
        if (data.status == "failed") {
            Utilities.gtmEventFire('Deposit_Failed_time', { deposit: nowPaymentsData.price_amount })
        }
        if (data.status != "waiting") {
            Utilities.showToast(apiResponse.message, 2000)
            setTimeout(() => {
                props.history.push({ pathname: '/transactions', state: {} })
            }, 500);
        }
        if (data.status == "success") {
            callTotalDepositApi();
        }
    }

    const callTotalDepositApi = () => {
        getTotalDeposit().then((responseJson) => {
            if (responseJson.response_code == WSC.successCode) {
                let result = responseJson.data;
                if (result.total_count == '1') {
                    Utilities.gtmEventFire('Deposit_Successful_First_time', { deposit: result.total_amount })
                }
                if (result.total_count !== '0' && result.total_count !== '1') {
                    Utilities.gtmEventFire('Total_Deposits', { deposit: result.total_amount })
                }
            }
        })
    }
    const goToTransList = () => {
        props.history.push({ pathname: '/transactions', state: {} })
    }
    return (
        <Modal show={isShow}
            dialogClassName={`stock-htp-modal howto-play-desktop deposite-instruction-modal ${isResponsiveModule(1)}`}
            className="stock-f"
            bsClass={`${isResponsiveModule() ? 'responsive-modal' : ''} modal`}
            onHide={handleHide} bsSize="large">
            <div className=" crypto-pg-container">
                <div className="crypto-pg-header">
                    <span className='action' />
                    <span>{AppLabels.DEPOSIT_INSTRUCTION}</span>
                    <span className='action icon-close' onClick={handleHide} />
                </div>
                <div className="crypto-wrap">
                    <div className="p">
                        <div className="crypto-pg-amount">
                            <div className="label">{AppLabels.YOU_NEED_TO_DEPOSIT}</div>
                            <div className="value">
                                {formatEntryFee(parseFloat(nowPaymentsData.pay_amount).toFixed(2))} {nowPaymentsData.pay_currency}
                            </div>
                        </div>
                        <div className="crypto-pg-box">
                            {nowPaymentsData.pay_address == '' && <div className="label">{AppLabels.DEPOSIT_WALLET_ADDRESS}</div>}
                            <div className="value ethereum-address">
                                <span>{nowPaymentsData.pay_address}</span>
                            </div>
                            <div>
                                <CopyToClipboard onCopy={onCopy} text={nowPaymentsData.pay_address} className="icon-copy-ic">
                                    <i className="icon-copy-ic" />
                                </CopyToClipboard>
                            </div>
                        </div>
                        <div className="qrcode-title">{AppLabels.SCAN_QR_CODE}</div>
                        <img src={QRImages} alt="" className='qrcode' />

                        <div className="footer-text-container">
                            <div className="note-text">{AppLabels.NOTE}</div>
                            <div className="Note-one-text">
                                <ul>
                                    <li><Trans>Deposit the full amount to ensure a successful transaction.</Trans></li>
                                    <li><Trans>Ensure the right network is selected to safeguard your funds</Trans></li>
                                    <li><Trans>Network fee will be include in final amount.</Trans></li>
                                </ul>
                            </div>
                        </div>

                    </div>
                    <div className="label-txt">{AppLabels.TO_CHECK_STATUS} : <a onClick={goToTransList} className='txt-link'>{AppLabels.TRANSACTION_HISTORY}</a>
                    </div>
                </div>
            </div>
        </Modal>
    )
}
export default NowPaymentsPG;


