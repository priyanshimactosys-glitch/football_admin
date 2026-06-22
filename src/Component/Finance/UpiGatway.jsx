import React, { useEffect, useState } from 'react';
import { Modal } from 'react-bootstrap';
import QRCode from 'qrcode'
import { isResponsiveModule, Utilities } from '../../Utilities/Utilities';
import { AppLabels } from 'helper/AppLabels';
import Images from '../../components/images';
import ls from 'local-storage';
import LazyImage from 'LazyImage';
import { acosCallback } from 'WSHelper/WSCallings';
import * as WSC from "WSHelper/WSConstants";

const UpiGatway = (props) => {
   const { isShow, amount, UPIGatwayData ,pgName } = props;
   const [QRImages, setQRImg] = useState('')
   const [timeLeft, setTimeLeft] = useState(pgName == 'acos' ? 300 : 60);
   const [ upiApps, setUpiApps] = useState([]);
   const upiAppsData = ls.get('UPIAPPS');

   const generateQR = async text => {
      try {
         setQRImg(await QRCode.toDataURL(text, { width: 200 }))
      } catch (err) {
      }
   }

   useEffect(() => {
      generateQR(UPIGatwayData.qr_code);
      if(UPIGatwayData && upiAppsData && upiAppsData.length > 0) {
         setTimeout(()=>{
            filterUpiData()
         }, 200)
      }
   }, [])
   useEffect(() => {
      let intervalId;
    
      if (pgName == 'acos') {
        const timeoutId = setTimeout(() => {
          callBackAPIStatus();
          intervalId = setInterval(() => {
            callBackAPIStatus();
          }, 10000);
        }, 10000);
        return () => {
          clearTimeout(timeoutId);
          clearInterval(intervalId);
        };
      }
    }, []);

   const callBackAPIStatus = async () => {
      const param = {
         "orderid" : UPIGatwayData.txn_id,
         "gateway": pgName
      }
      try {
        const responseJson = await acosCallback(param);
        if (responseJson && responseJson.response_code === WSC.successCode) {
         if(responseJson.data.status == 1){
            Utilities.showToast(AppLabels.Your_payment_successful, 1500);
            setTimeout(() => {
               onHide();
             }, 1500);
         }else if(responseJson.data.status == 2){
            Utilities.showToast(AppLabels.Your_payment_failed, 1500);
            setTimeout(() => {
               onHide();
             }, 1500);
         }
        }else{
         Utilities.showToast(responseJson.message, 1500);
         setTimeout(() => {
            onHide();
          }, 1500);
        }
      } catch (error) {
        console.error('Error fetching merchandise data:', error);
      }
    };

   const filterUpiData = () => {
      let tempArr = []
      Object.keys(UPIGatwayData.upi_intent).map((key)=> {
         let value = UPIGatwayData.upi_intent[key]
         upiAppsData.map((o)=>  {
             if(value.includes(o.scheme)) {
               tempArr.push({ [key]: value })
            }
         })
      })
      setUpiApps(tempArr)
   }
   useEffect(() => {
      if (timeLeft === 0) {
          onHide();
      }
      const timer = setInterval(() => {
          setTimeLeft(prevTime => prevTime - 1);
      }, 1000);

      return () => clearInterval(timer);
  }, [timeLeft, onHide]);



  const formatTime = (seconds) => {
   const hrs = Math.floor(seconds / 3600);
   const mins = Math.floor((seconds % 3600) / 60);
   const secs = seconds % 60;
   return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
 };
 
   const onHide = () => {
      props.history.push({ pathname: '/my-wallet', state: {} })
   }
   const sendWebToApp = (mainurl) => {
      if (window.ReactNativeWebView) {
         setTimeout(() => {
             let data = {
                 action: "external_link",
                 type: 'external_link',
                 targetFunc: "external_link",
                 url: mainurl,
             };
             window.ReactNativeWebView.postMessage(JSON.stringify(data));
         }, 100);
     }
   }
   return (
      <Modal show={isShow}
         dialogClassName={`stock-htp-modal howto-play-desktop deposite-instruction-modal ${isResponsiveModule(1)}`}
         className="stock-f"
         bsClass={`${isResponsiveModule() ? 'responsive-modal' : ''} modal`}
         onHide={onHide} bsSize="large">

         <div className="crypto-pg-container">
            <div className="crypto-pg-header">
               <span className='action' />
               <span>{AppLabels.DEPOSIT_INSTRUCTION}</span>
               <span className='action icon-close' onClick={onHide} />
            </div>
            <div className="crypto-wrap">
               <div className="p">
                  <div className="crypto-pg-amount">
                     <div className="label">{AppLabels.YOU_NEED_TO_DEPOSIT}</div>
                     <div className="value">
                        {Utilities.getMasterData().currency_code}{amount}
                     </div>
                  </div>
                  <div className="qrcode-title">{AppLabels.SCAN_QR_CODE}</div>
                  <LazyImage src={QRImages} alt="" className='qrcode' />

               </div>
               {window.ReactNativeWebView && upiApps.length > 0 && <>
               <div className='or-text'>{AppLabels.OR}</div>
               <div className='center-box'>
               {upiApps.map((item) => {
                  const key=Object.keys(item)[0]
                  const value=Object.values(item)[0]
                  return <div onClick={() => sendWebToApp(value)}>
                  <LazyImage src={key == 'bhim_link' ? Images.BHIM_UPI : key == 'gpay_link' ? Images.GOOGLE_PAY_UPI : key == 'paytm_link' ? Images.PAYTM_UPI : key == 'phonepe_link' ? Images.PHONEPE_UPI : ''} />
               </div> })}
               </div>
               </>}
               <div className="timer-view">
                  {AppLabels.TIME_LEFT} :<a> {formatTime(timeLeft)}</a>
               </div>
            </div>
         </div>
      </Modal>
   )
}
export default UpiGatway;
