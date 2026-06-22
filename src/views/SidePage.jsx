import React, { lazy, Suspense } from 'react';
import Images from '../components/images';
import { APP_DOWNLOAD_LINK_ANDROID,GameType,SELECTED_GAMET } from '../helper/Constants';
import { AppLabels } from "../helper/AppLabels";
import { withRedux } from 'ReduxLib';
import { isResponsiveModule, Utilities } from '../Utilities/Utilities';
import LazyImage from 'LazyImage';
const DownloadAppModal = lazy(() => import('../Modals/DownloadAppModal'))

class ShowCase extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            show: false,
            smsChecked: false,
            isQRShow: true
        }
        this.handleShow = this.handleShow.bind(this);
        this.handleClose = this.handleClose.bind(this);

    }

    handleClose() {
        this.setState({ show: false });
    }

    handleShow() {
        this.setState({ show: true });
    }

    downloadIPhoneApp = () => {
        let iosAppDownload = Utilities.getMasterData().app_version ? Utilities.getMasterData().app_version.ios || {} : {};
        window.open(iosAppDownload.app_url, "_blank")
    }

    downloadAndroidApp = () => {
        let androidAppDownload = Utilities.getMasterData().app_version ? Utilities.getMasterData().app_version.android || {} : {};
        if (androidAppDownload && androidAppDownload.app_url && androidAppDownload.app_url.includes("s3")) {
            this.setState({ show: true });
        }
        else {
            window.open(androidAppDownload.app_url, "_blank")
        }
    }


    render() {
        const { root } = this.props;
        let iosAppDownload = Utilities.getMasterData().app_version ? Utilities.getMasterData().app_version.ios || {} : {};
        let appqr = Utilities.getMasterData().appqr;
        let isVisible = ((window.location.pathname !== '/download-app' && iosAppDownload.app_url) || (window.location.pathname !== '/download-app' && APP_DOWNLOAD_LINK_ANDROID) && SELECTED_GAMET !== GameType.SeasonLong)
        const {isQRShow} =this.state;
        if(appqr && appqr != '' && isVisible && !root.isSportsHub && isQRShow){
            return (
                <div className='qr-container'>
                    <div className='main-qr-container'>
                        <div>
                            <p className='text-download'>{AppLabels.DOWNLOAD_APP_QR.replace('##',process.env.REACT_APP_NAME)}</p>
                             {
                                AppLabels.DOWNLOAD_APP_QR_DESC.split('##').map((itm,idx)=>{
                                    return(
                                        <>
                                            <p className='text-desc'>{itm}</p>
                                        </>
                                    )
                                })
                             }
                        </div>
                        <div className='image-qr'>
                            <LazyImage alt='' src={Utilities.getUploadURL(appqr)}/>
                        </div>
                    </div>
                  <div className='close-button' onClick={()=>this.setState({isQRShow: false})}> 
                <i className='icon-close'/>
                </div>   
                </div>
            )
        }
        return !root.isSportsHub ? (
            <div {...{className: `web-container-right ${isResponsiveModule() ? 'is_responsive' : ''}`}}>
                {
                    window.location.pathname !== '/download-app' && iosAppDownload.app_url && 
                    <div className="text-container">
                        <div className='cursor-pointer'>
                            <LazyImage onClick={this.downloadIPhoneApp} src={Images.APPLE_APP_STORE} alt="" />
                        </div>
                    </div>
                }
                {
                    window.location.pathname !== '/download-app' && APP_DOWNLOAD_LINK_ANDROID && <div className="text-container">
                        <div className='cursor-pointer'>
                            <LazyImage onClick={this.downloadAndroidApp} src={Images.BTN_ANDROID_APP} alt="" />
                        </div>
                    </div>
                }

                {this.state.show && <Suspense fallback={<div />} ><DownloadAppModal show={this.state.show} handleClose={this.handleClose} onSubmit={this.onSubmit} /></Suspense>}
            </div>

        ) : ''
    }
}
export default withRedux(ShowCase);