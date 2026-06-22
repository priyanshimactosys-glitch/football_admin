import React from 'react';
import { _Map, Utilities, _isEmpty, _isUndefined, isResponsiveModule } from '../../Utilities/Utilities';
import CustomHeader from '../../components/CustomHeader';
import { DARK_THEME_ENABLE } from "../../helper/Constants";
import Images from '../../components/images';
import WSManager from '../../WSHelper/WSManager';
import { DownloadAppECModal } from '../UserEngagement';
import Utils from 'Local/Helper/Utils';

import * as Constants from "../../helper/Constants";
import { Trans } from 'react-i18next';
import LazyImage from 'LazyImage';

export default class Feed extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            DAECModal: false,
            aadharData: ''

        }
    }

    componentDidMount() {
        let post_id = this.props.match.params.post_id
        if (!_isEmpty(post_id)) {

            var deeplinking_url = process.env.REACT_APP_DEEPLINK_SCHEMA + '://' + window.location
            const iOS = !!navigator.platform && /iPad|iPhone|iPod/.test(navigator.platform);
            if (iOS) {
                window.location = deeplinking_url;
                setTimeout(function () {
                    window.location = Utils.getMasterData().app_version.ios.app_url;
                }, 500);
            }
        }
        else if (_isEmpty(post_id) || _isUndefined(post_id)) {
            this.props.history.push('/feed')
        }
        this.handelNativeEvent()

        if (window.ReactNativeWebView) {
            let profileDta = WSManager.getProfile();
            profileDta.is_bottom_footer = 0
            Utilities.sendProfileDataToApp(profileDta, 'profileData')
        }

    }

    gotoPTDetails = (item, aadharData) => {
        if (item != '' && item != undefined) {
            this.props.history.push({
                pathname: '/' + Utilities.getSelectedSportsForUrl(item.sports_id).toLowerCase() + '/pickem/detail/' + item.tournament_id,
                state: {
                    itemContest: item,
                    tourId: item.tournament_id,
                    aadharData: aadharData
                }
            })
        } else {
            this.props.history.push("/lobby#" + Utilities.getSelectedSportsForUrl())
        }

    }

    handelNativeEvent() {
        window.addEventListener('message', (e) => {
            if (e.data == null) { return }
            if (e.data.action == 'backfs') {
                this.props.history.push("/lobby#" + Utilities.getSelectedSportsForUrl())
            }
            if (e.data.action == 'pickem_redirect') {
                const data = e.data.res;
                WSManager.setPickedGameType(Constants.GameType.PickemTournament)
                Constants.setValue.setAppSelectedSport(data.sports_id);
                if (WSManager.loggedIn() && Utilities.getMasterData().a_aadhar == "1") {
                    if (WSManager.getProfile().aadhar_status == 1) {
                        let aadarData = {
                            'aadhar_status': WSManager.getProfile().aadhar_status,
                            "aadhar_id": WSManager.getProfile().aadhar_detail.aadhar_id
                        }
                        this.setState({ aadharData: aadarData }, this.gotoPTDetails(data, aadarData));
                    }
                    else if(WSManager.getProfile().aadhar_status != 1){
                        this.props.history.push({ pathname: '/aadhar-verification' })
                    }
                } else if (WSManager.loggedIn() && Utilities.getMasterData().a_aadhar == "0") {
                    this.gotoPTDetails(data)
                }
            }
        });
    }

    showDAECSModal = () => {
        if (!WSManager.loggedIn()) {
            this.props.history.push("/signup")
        }
        else {
            this.setState({
                DAECModal: true
            })
        }
    }

    hideDAECModal = () => {
        this.setState({
            DAECModal: false
        })
    }

    render() {
        const {
            DAECModal
        } = this.state;
        return (
                    <div className={`web-container feed-section feed-view-section two-column-row ${isResponsiveModule(1)}`}>
                        { isResponsiveModule(1) && <div className={`desk-page-heading ${isResponsiveModule(1)} `}>
                            <h1>
                                <Trans>FEEDS</Trans>
                            </h1>
                        </div>}

                        {
                            <CustomHeader {...this.props} HeaderOption={{
                                back: true,
                                goBackMore: false,
                                isPrimary: DARK_THEME_ENABLE ? false : true,
                                notification: true,
                                title: "FEEDS",

                            }} />
                        }
                        <div className="content-dtmain">
                            {
                                !window.ReactNativeWebView &&
                                <div className='feed-view-center'>
                                    <div className='youll-find-this-sec'>{"You’ll find this section in our app."}</div>
                                    <div className='youll-find-this-sec-d'>{"Download our app for added fun"}</div>

                                    <div className='smily-container'>
                                        <LazyImage src={Images.SMILY_SOCIAL} className='smiley'/>

                                    </div>
                                    <div onClick={() => this.showDAECSModal()} className='let-go-container'>
                                        <div className='let-go-text'>Let's go!</div>

                                    </div>

                                </div>
                            }
                        </div>


                        {
                            DAECModal &&
                            <DownloadAppECModal
                                isShow={DAECModal}
                                isHide={this.hideDAECModal}
                            />
                        }
                    </div>
        )
    }
}