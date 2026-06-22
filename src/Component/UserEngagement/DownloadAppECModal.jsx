import React from 'react';
import { Modal } from 'react-bootstrap';
import Images from '../../components/images';
import  { AL } from "../../helper/AppLabels";
import { getAppStoreLink } from '../../WSHelper/WSCallings';
import * as WSC from "../../WSHelper/WSConstants";
import { Utilities, isResponsiveModule } from '../../Utilities/Utilities';
import WSManager from "../../WSHelper/WSManager";
import DOMPurify from 'dompurify';
import LazyImage from 'LazyImage';

export default class DownloadAppECModal extends React.Component {
    constructor(props, context) {
        super(props, context);
        this.state = {
            profileDetail: WSManager.getProfile()
        };

    }

    sendAndroidLink=()=>{
        let fileUrl = Utilities.getMasterData().app_version ? Utilities.getMasterData().app_version.android.app_url || {} : {};
        let filename = fileUrl.substring(fileUrl.lastIndexOf('/') + 1);

        const sanitizedFileURL = DOMPurify.sanitize(fileUrl, { ALLOWED_URI_REGEXP: /^https?:/ });
        var save = document.createElement('a');
        save.href = sanitizedFileURL;
        save.target = '_blank';
        save.download = filename;
        document.location = save.href;
        var evt = new MouseEvent('click', {
            'view': window,
            'bubbles': true,
            'cancelable': false
        });
        save.dispatchEvent(evt);
        (window.URL || window.webkitURL).revokeObjectURL(save.href);
    }

    sendIOSLink=()=>{
        let iosAppDownload = Utilities.getMasterData().app_version ? Utilities.getMasterData().app_version.ios || {} : {};
        window.open(iosAppDownload.app_url, "_blank")
        this.props.isHide()
    }

    render() {

        const { isShow, isHide } = this.props;

        return (
                    <Modal
                        show={isShow}
                        onHide={isHide}
                        dialogClassName="custom-bg-modal custom-modal header-circular-modal overflow-hidden dwnApp-modal nw-hcmodal"
                        className="center-modal custom-bg-modal-dialog"
                        bsClass={`${isResponsiveModule() ? 'responsive-modal' : ''} modal`}
                    >
                        <a href className="close-header" onClick={isHide}><i className="icon-close"></i></a>
                        <Modal.Header >
                            <div className="modal-img-wrap">
                                <div className="wrap with-img">
                                    <LazyImage src={Images.DOWNLOAD_IMG} alt="" /> 
                                </div>
                            </div>
                            {AL.DOWNLOAD_APP}!
                        </Modal.Header>

                        <Modal.Body>
                            <div className="downld-btn-sec">
                                {Utilities.getMasterData().app_version && Utilities.getMasterData().app_version.android && <a href onClick={()=>this.sendAndroidLink()}>
                                    <LazyImage src={Images.ANDROID_BTN_IMG} alt="" />
                                </a>}
                                {
                                    Utilities.getMasterData().app_version && Utilities.getMasterData().app_version.ios &&
                                    <a href onClick={()=>this.sendIOSLink()}>
                                        <LazyImage src={Images.PLAY_StE_BTN_IMG} alt="" />
                                    </a>
                                }
                            </div>
                            <div className="MBtmImgSec">
                                <LazyImage src={Images.DOWNLOAD_MDL_IMG} alt="" />
                            </div>
                        </Modal.Body>

                    </Modal>
        );
    }
}