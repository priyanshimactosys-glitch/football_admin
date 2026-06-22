import React from 'react';
import { Modal } from 'react-bootstrap';
import { CopyToClipboard } from 'react-copy-to-clipboard';
import { FacebookShareButton, WhatsappShareButton } from 'react-share';
import { MyContext } from '../../InitialSetup/MyProvider';
import WSManager from "../../WSHelper/WSManager";
import * as WSC from "../../WSHelper/WSConstants";
import { AppLabels, CommonLabels } from "../../helper/AppLabels";
import { Utilities, _isUndefined, isResponsiveModule } from '../../Utilities/Utilities';
import * as Constants from "../../helper/Constants";
import _ from 'Local/Helper/_';


var userProfileDataFromLS = null;
var referalCode = "";
var base_url = "";
export default class ShareContestModal extends React.Component {
    constructor(props, context) {
        super(props, context);
        this.state = {
            shortUrls: [],
            FixturedContest: this.props.FixturedContestItem,
            contestCode: "",
            copied: false,
            shareURL: '',
            showNotification: false,
            notification_message: ''
        };
        userProfileDataFromLS = WSManager.getProfile();
    }


    componentDidMount() {
        base_url = WSC.baseURL;
        setTimeout(() => {
            this.createAndSetUrls();
        }, 500);

    }

    formatedText() {
        let text = '';
        text = AppLabels.Hi + ', \n ' + AppLabels.JOIN + '  ' + this.state.FixturedContest.contest_name + ' ' + AppLabels.contest_and_win_real_cash + ' ' + WSC.AppName + "\n " + AppLabels.League_Url + " : \n "
            + this.state.shareURL + " \n  \n  " + AppLabels.Cheers + "," + '\n' + AppLabels.Team + " " + WSC.AppName
        return text;
    }
    createAndSetUrls() {
        const { FixturedContestItem } = this.props
        let id = FixturedContestItem.news_id
        let mURL = ''
        mURL = base_url + "latest-news/news-detail/" + id;

        this.setState({ shareURL: mURL });
    }

    onCopyLink = () => {
        this.showCopyToast(AppLabels.Link_has_been_copied);
        this.setState({ copied: true })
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

    detailsFuncOthers() {
        const frinedsLabel = CommonLabels.SHARE_MSG_NEWS
            .replace('{username}', userProfileDataFromLS.user_name)
            .replace('{news_link}', this.state.shareURL);
        return (
            frinedsLabel
        )
    }
    render() {
        const { IsShareContestModalShow } = this.props;
        const {
            contestCode
        } = this.state;
        const frinedsLabel = CommonLabels.SHARE_MSG_NEWS
            .replace('{username}', userProfileDataFromLS.user_name)
            .replace('{news_link}', encodeURIComponent(this.state.shareURL)) + '\n\n' + AppLabels.Cheers + ",\n" + AppLabels.Team + " " + WSC.AppName;
        return (
            <MyContext.Consumer>
                {(context) => (
                    <div onClick={e => e.stopPropagation()}>
                        <Modal
                            show={IsShareContestModalShow}
                            onHide={this.props.IsShareContestModalHide}
                            bsClass={`${isResponsiveModule() ? 'responsive-modal' : ''} modal`}
                            dialogClassName="custom-modal thank-you-modal"
                            className="center-modal responsive-modal"
                        >
                            <div className="social-linking">
                                {
                                    this.state.showNotification &&
                                    <div className='copy-notification'>
                                        <span>{this.state.notification_message}</span>
                                    </div>
                                }
                                <div className="link-heading">{CommonLabels.SHARE_NEWS_WITH_YOU_FRIENDS_VIA}</div>
                                {Utilities.getMasterData().allow_tp == 0 && <ul className="social-icons">
                                    <li>
                                        <CopyToClipboard onCopy={this.onCopyLink} text={this.state.shareURL} className="social-circle icon-link">
                                            <i className="icon-link"></i>
                                        </CopyToClipboard>
                                        <label>{AppLabels.INVITE_LINK}</label>
                                    </li>
                                    <li>
                                        {window.ReactNativeWebView ?
                                            <>
                                                <span className="social-circle icon-facebook" onClick={() => this.callNativeShare('facebook', this.state.shareURL,
                                                    this.detailsFuncOthers() + '\n\n' + AppLabels.Cheers + ",\n" + AppLabels.Team + " " + WSC.AppName

                                                )}>
                                                    <label>{AppLabels.INVITE_FB}</label>
                                                </span>
                                            </>
                                            :
                                            <>
                                                <React.Fragment>
                                                    <FacebookShareButton className="social-circle icon-facebook" url={this.state.shareURL} quote={
                                                        this.detailsFuncOthers() + '\n\n' + AppLabels.Cheers + ",\n" + AppLabels.Team + " " + WSC.AppName
                                                    }
                                                    />
                                                    <label>{AppLabels.INVITE_FB}</label>
                                                </React.Fragment>
                                            </>
                                        }

                                    </li>
                                    <li>
                                        {window.ReactNativeWebView ?
                                            <>
                                                <span className="social-circle icon-whatsapp" onClick={() => this.callNativeShare('whatsapp', this.state.shareURL,
                                                    this.detailsFuncOthers() + '\n\n' + AppLabels.Cheers + ",\n" + AppLabels.Team + " " + WSC.AppName)}>
                                                    <label>{AppLabels.INVITE_WHATSAPP}</label>
                                                </span>
                                            </>
                                            :
                                            <React.Fragment>
                                                <WhatsappShareButton className="social-circle icon-whatsapp"
                                                    url={
                                                        this.detailsFuncOthers() + '\n\n' + AppLabels.Cheers + ",\n" + AppLabels.Team + " " + WSC.AppName
                                                    } />
                                                <label>{AppLabels.INVITE_WHATSAPP}</label>
                                            </React.Fragment>
                                        }
                                    </li>

                                </ul>}
                            </div>

                        </Modal>
                    </div>

                )}
            </MyContext.Consumer>
        );
    }
}