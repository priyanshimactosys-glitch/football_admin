import React, { useState } from 'react';
import { DiscountPointAwarded, MomentDateComponent } from '.';
import { isResponsiveModule, Utilities } from 'Utilities/Utilities';
import { AppLabels } from 'helper/AppLabels';
import { Trans } from 'react-i18next';
const DiscountPointTransaction = ({ transactionHistoryList }) => {
    const [discountModal, setDiscountModal] = useState(false);
    const [discountAwrValue, setDiscountAwrValue] = useState('');
    const groupByDate = (transactions) => {
        const grouped = {};
        transactions.forEach((tx) => {
            const date = new Date(tx.date_added).toLocaleDateString('en-GB', {
                day: '2-digit',
                month: 'long',
                year: 'numeric',
            });
            if (!grouped[date]) {
                grouped[date] = [];
            }
            grouped[date].push(tx);
        });
        return grouped;
    };
    const sortedTransactions = [...transactionHistoryList].sort(
        (a, b) => new Date(b.date_added) - new Date(a.date_added)
    );

    const groupedData = groupByDate(sortedTransactions);
    const sortedDateKeys = Object.keys(groupedData).sort((a, b) => {
        return new Date(b) - new Date(a);
    });

    const discountPointAwr = (item) => {
        setDiscountAwrValue(item);
        setDiscountModal(true);
    }
    const discountPointHide = () => {
        setDiscountModal(false);
        setDiscountAwrValue('');
    }

    return (
        <div className="transaction-list-discount">
            {sortedDateKeys.map((date) => (
                <div key={date}>
                    <div className="date-header">
                        <MomentDateComponent data={{ date: date, format: 'DD MMMM YYYY', forceExactFormat: true }} />
                    </div>
                    {groupedData[date].map((item, idx) => (
                        <div className="transaction-item" key={idx} onClick={(e) => discountPointAwr(item)}>
                            <div className="left">
                                <div className="currency-div">
                                     <i className={` ${item.status == "2" ? "icon-circle-minus faild" : " icon-currency-inner"} `}/>
                                    <div className={`currency-tag ${item.status == "2" ? " faild" : ""} `}>{Utilities.getMasterData().currency_code}</div>
                                </div>
                               <div className='description-text-view'>
                                 <div className="desc">{item.trans_desc}</div>
                                <div className="time">
                                    <MomentDateComponent data={{ date: item.date_added, format: 'hh:mm A' }} />
                                </div>
                                
                               </div>
                            </div>
                            <div className="right">
                                {item.status == "2" ? "-" : "+"} {parseFloat(item.cb_amount).toFixed(2)}
                            </div>
                        </div>
                    ))}
                </div>
            ))}
            {/* <div className="note-transcation-text">
                <span>{AppLabels.NOTE}</span> <Trans>For transactions older than last 6 months, tap on the download icon to review your yearly summary.</Trans>
            </div> */}
           {discountModal && <DiscountPointAwarded IsDiscountPointShow ={discountModal} IsDiscountPointHide={() => discountPointHide()} isResponsive={isResponsiveModule()} discountAwrValue={discountAwrValue} depositeDetailsTrue={true}/>}
        </div>
    );
};

export default DiscountPointTransaction;
