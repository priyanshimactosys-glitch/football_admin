import React from 'react';
import { Modal } from 'react-bootstrap';
import { FacebookShareButton, WhatsappShareButton } from 'react-share';
import { CopyToClipboard } from 'react-copy-to-clipboard';
import { isResponsiveModule, Utilities } from '../Utilities/Utilities';
import WSManager from '../WSHelper/WSManager';
import { AL } from "../helper/AppLabels";
import * as WSC from "../WSHelper/WSConstants";
import * as Constants from "helper/Constants";


class OpinionShare extends React.Component {
    constructor(props, context) {
        super(props, context);
        this.state = {
            spData: this.props.preData.spData,
            shareURL: '',
            shareText: AL.Your_Friend + ' ' + WSManager.getProfile().user_name + ' ' + AL.has_referred_you_on + ' ' + WSC.AppName + ", " + AL.please_join_and_earn_prizes_text + " : \n\n"
        };
    }

    componentDidMount() {
        this.createAndSetUrls();
    }

    createAndSetUrls() {
        this.setState({ shareURL: WSC.baseURL + "signup?referral=" + WSManager.getUserReferralCode() });
    }

    onCopyLink = () => {
        this.showCopyToast(AL.Link_has_been_copied);
    }

    showCopyToast = (message) => {
        Utilities.showToast(message, 2000)
    }


    callNativeShare(type, url, detail) {
        let data = {
            action: 'social_sharing',
            targetFunc: 'social_sharing',
            type: type,
            url: url,
            detail: detail
        }
        window.ReactNativeWebView.postMessage(JSON.stringify(data));
    }

  

    render() {

        const { mShow, mHide ,itemQuestion, isResponsive} = this.props.preData;
        const {shareURL} = this.state
        return (
                    <Modal
                        show={mShow}
                        onHide={mHide}
                        dialogClassName="custom-modal thank-you-modal modal-opinion ot-share-modal"
                        className={`center-modal`}
                        bsClass={`${Constants.SELECTED_GAMET == Constants.GameType.OpinionTradeFantasy ? 'op_trade-backdrop' : ''} ${isResponsive ? 'responsive-modal' : ''} modal`}
                    >

                        <div className="social-linking">
                            <div className="link-heading">{AL.INVITE_YOUR_FRIENDS_VIA}</div>
                            <ul className="social-icons">
                                <li>
                                    <CopyToClipboard onCopy={this.onCopyLink} text={this.state.shareURL} className="social-circle icon-link">
                                        <i className="icon-link"></i>
                                    </CopyToClipboard>
                                    <label>{AL.INVITE_LINK}</label>
                                </li>
                                <li>
                                    {window.ReactNativeWebView ?
                                        <span className="social-circle icon-facebook" onClick={() => this.callNativeShare('facebook', this.state.shareURL, this.state.shareText + this.state.shareURL + + '\n\n' + AL.Cheers + ",\n" + AL.Team + " " + WSC.AppName)}>
                                            <label>{AL.INVITE_FB}</label>
                                        </span>
                                        :
                                        <React.Fragment>
                                            <FacebookShareButton className="social-circle icon-facebook" url={this.state.shareURL} quote={this.state.shareText + this.state.shareURL + '\n\n' + AL.Cheers + ",\n" + AL.Team + " " + WSC.AppName}
                                            />
                                            <label>{AL.INVITE_FB}</label>
                                        </React.Fragment>
                                    }
                                </li>
                                <li>
                                    {window.ReactNativeWebView ?
                                        <span className="social-circle icon-whatsapp" onClick={() => this.callNativeShare('whatsapp', this.state.shareURL, this.state.shareText + this.state.shareURL + '\n\n' + AL.Cheers + ",\n" + AL.Team + " " + WSC.AppName)}>
                                            <label>{AL.INVITE_WHATSAPP}</label>
                                        </span>
                                        :
                                        <React.Fragment>
                                            <WhatsappShareButton className="social-circle icon-whatsapp"
                                                url={
                                                    this.state.shareText + this.state.shareURL + '\n\n' + AL.Cheers + ",\n" + AL.Team + " " + WSC.AppName
                                                } />
                                            <label>{AL.INVITE_WHATSAPP}</label>
                                        </React.Fragment>
                                    }
                                </li>
                            </ul>
                            <div className='share-question-container'>
                                <div className='txt-question'>{'Hey, what is your opinion on this? '+itemQuestion.question}</div>
                                <div className='txt-link-question'>Answer on Opinio and win big!<br/><span>{shareURL}</span></div>

                            </div>
                        </div>

                    </Modal>
        );
    }
}

export default OpinionShare;