import React, { useState } from 'react';
import { isResponsiveModule, Utilities } from '../Utilities/Utilities';
import { AppLabels, CommonLabels } from "helper/AppLabels";
import * as Constants from "helper/Constants";
import LazyImage from 'LazyImage';

const QrBox = () => {
    let iosAppDownload = Utilities.getMasterData().app_version ? Utilities.getMasterData().app_version.ios || {} : {};
    let appqr = Utilities.getMasterData().appqr;
    let isVisible = ((window.location.pathname !== '/download-app' && iosAppDownload.app_url) || (window.location.pathname !== '/download-app' && Constants.APP_DOWNLOAD_LINK_ANDROID))
    const whref = window.location.href;
    const texts=AppLabels.DOWNLOAD_APP_QR_DESC.split('##')
    const infoText=texts && texts[1];
    const [isShow, setShow] =useState(true);
    
    return (
        <>
            {
                ((appqr && appqr != '' && isVisible) && (isResponsiveModule()) && !whref.includes("sports-hub")) && isShow &&
                
                <div {...{ className: `Qr-container ${isResponsiveModule(1)}` }}>
                    <div className='upper-txts'>
                    <p className='text-scan '>{CommonLabels.SCAN_NEW_TEXT}</p>
                    <p className='text-downld '>{CommonLabels.DOWNLOAD_NEW_TEXT.replace('##', process.env.REACT_APP_NAME)}</p>
                    </div>
                    <div className='main-qr-container'>
                        <div className='image-qr'>
                            <LazyImage alt='' src={Utilities.getUploadURL(appqr)} />
                        </div>
                        <p className='txt-inf'>{infoText}</p>

                    </div>
                <div className='close-button' onClick={()=>setShow(false)}> 
                <i className='icon-close'/>
                </div>
                </div>

            }
        </>
    )
}

export default QrBox
