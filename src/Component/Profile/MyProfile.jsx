import React from 'react';
import { Row, Col } from "react-bootstrap";
import { getUserProfile, playingExperience, getUserXPCard, getStockPlayingExperience, getTPUserProfile,getOperatorCodeList} from '../../WSHelper/WSCallings';
import { _Map, Utilities, isFooterTab, isResponsiveModule } from '../../Utilities/Utilities';
import { UserProfileHeader, MomentDateComponent, DataCountBlock } from '../CustomComponent';
import { XPProfileCard } from '../CustomComponent/../XPModule';
import { EditUserNameModal, EditMobileModal, EditEmailModal } from "../../Modals";
import WSManager from "../../WSHelper/WSManager";
import Images from '../../components/images';
import CustomHeader from '../../components/CustomHeader';
import { DARK_THEME_ENABLE } from "../../helper/Constants";
import ls from 'local-storage';
import * as WSC from "../../WSHelper/WSConstants";
import * as Constants from "../../helper/Constants";
import { AppLabels } from "../../helper/AppLabels";
import { CommonLabels } from '../../helper/AppLabels';
import ShareProfileModal from "../XPModule/ShareProfileModal";
var expData = null;
export default class Profile extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            showEditUserNameModal: false,
            showEditMobileModal: false,
            showEditEmailModal: false,
            code: Constants.DEFAULT_COUNTRY_CODE,
            profileDetail: ls.get('profile') || '',
            verificationSteps: '',
            playingExpdata: '',
            accVerified: this.isAccountVerified(WSManager.getProfile()),
            isXPEnable: Utilities.getMasterData().allow_tp == 0 && Utilities.getMasterData().a_xp_point == 1 ? true : false,
            userXPDetail: '',
            profileUrl: '',
            showShareProfileModal: false,
            sportsList: Utilities.getMasterData().sports_hub,
            isFromMobileEdit: false,
            operatorCodeList: []
        }
    }
    isAccountVerified = (data) => {
        var isVerified = data.email_verified == "1" && data.phone_verfied == "1" ? true : false
        if (Utilities.getMasterData().a_bank_flow == 1) {
            isVerified = isVerified && data.is_bank_verified == "1"
        }
        if (Utilities.getMasterData().a_pan_flow == 1) {
            isVerified = isVerified && data.pan_verified == "1"
        }
        if (Utilities.getMasterData().a_aadhar == "1" && WSManager.loggedIn()) {
            isVerified = isVerified && data.aadhar_status == "1"
        }
        return isVerified;
    }
    gtmEventFire = (data) => {
        Utilities.gtmEventFire('account_verified', {
            pan_verified: data.pan_verified == "1" ? 'Yes' : 'No',
            bank_verified: data.is_bank_verified == "1" ? 'Yes' : 'No',
            email_verified: data.email_verified == "1" ? 'Yes' : 'No',
            phone_verified: data.phone_verfied == "1" ? 'Yes' : 'No',
        })
    }
    componentDidMount() {
        Utilities.setScreenName('myprofile')
        Utilities.handleAppBackManage('my-profile')
        const masterPGList = Utilities.getMasterData().pg_list;
        const beWalletPG = masterPGList.find(item => item.pg_key === "allow_bewallet");
        if (beWalletPG) {
            this.getOperatorCodeList();
        }
        if (expData && Utilities.minuteDiffValue(expData) < 1) {
            this.parseExpData(expData.data)
        }
        if (this.state.profileDetail) {
            this.initVerificationSteps()
        }
        this.callProfileDetail();
        if (this.state.isXPEnable) {
            this.callUserXPDetail();
        }

    }
    callProfileDetail() {
        const API = Utilities.getMasterData().allow_tp == 0 ? getUserProfile() : getTPUserProfile();
        API.then((responseJson) => {
            if (responseJson && responseJson.response_code == WSC.successCode) {
                this.parseProfileData(responseJson.data);
            }
        })
    }
    parseProfileData(data) {
        ls.set('profile', data)
        this.gtmEventFire(data)
        this.setState({
            profileDetail: data,
            accVerified: this.isAccountVerified(data),
            profileUrl: WSC.baseURL + 'my-profile/' + data.user_id
        }, () => {
            this.initVerificationSteps();
            this.showPlayingExperience();
        })
    }
    showPlayingExperience() {
        if (expData && Utilities.minuteDiffValue(expData) < 1) {
            this.parseExpData(expData.data)
        } else {
            let tmpAry = []
            for (var item of this.state.sportsList) {
                tmpAry.push(item.game_key)
            }
            let StockPE = tmpAry && (
                (tmpAry.length == 1 && tmpAry.includes(Constants.GameType.StockFantasyEquity)) ||
                (tmpAry.length == 1 && tmpAry.includes(Constants.GameType.StockFantasy)) ||
                (tmpAry.length == 1 && tmpAry.includes('allow_stock_predict')) ||
                (tmpAry.length == 2 && tmpAry.includes(Constants.GameType.StockFantasy && Constants.GameType.StockFantasyEquity))
                || (tmpAry.length == 2 && tmpAry.includes(Constants.GameType.StockFantasy && 'allow_stock_predict')) ||
                (tmpAry.length == 2 && tmpAry.includes('allow_stock_predict' && Constants.GameType.StockFantasyEquity)) ||
                (tmpAry.length == 3 && tmpAry.includes(Constants.GameType.StockFantasy && Constants.GameType.StockFantasyEquity && 'allow_stock_predict'))
            ) ? true : false;
            let apiCall = StockPE ? getStockPlayingExperience : playingExperience
            apiCall().then((responseJson) => {
                if (responseJson && responseJson.response_code == WSC.successCode) {
                    expData = { data: responseJson.data, date: Date.now() };
                    this.parseExpData(responseJson.data, StockPE)
                }
            })
        }
    }
    parseExpData(playingExpdata, StockPE) {
        let { int_version } = Utilities.getMasterData()
        if (StockPE) {
            this.setState({
                playingExpdata: [
                    {
                        'icon': 'icon-badge',
                        'count': playingExpdata.won_contest,
                        'count_for': AppLabels.CONTEST_WON
                    },
                    {
                        'icon': 'icon-tickets',
                        'count': playingExpdata.total_contest,
                        'count_for': AppLabels.TOTAL_CONTESTS
                    },
                    {
                        'icon': 'icon-trophy2-ic',
                        'count': playingExpdata.winning_amount,
                        'count_for': AppLabels.TOTAL_EARNING
                    },
                    {
                        'icon': 'icon-vs-ic',
                        'count': playingExpdata.total_referral,
                        'count_for': AppLabels.TOTAL_REFERAL
                    }
                ],
            })
        }
        else {
            this.setState({
                playingExpdata: [
                    {
                        'icon': 'icon-badge',
                        'count': playingExpdata.won_contest,
                        'count_for': AppLabels.CONTEST_WON
                    },
                    {
                        'icon': 'icon-tickets',
                        'count': playingExpdata.total_contest,
                        'count_for': AppLabels.TOTAL_CONTESTS
                    },
                    {
                        'icon': 'icon-vs-ic',
                        'count': playingExpdata.match_counts,
                        'count_for': int_version == "1" ? AppLabels.GAMES : AppLabels.MATCHES
                    },
                    {
                        'icon': 'icon-trophy2-ic',
                        'count': playingExpdata.league_counts,
                        'count_for': AppLabels.SERIES
                    }
                ],
            })
        }
    }
    initVerificationSteps() {
        let mVerificationSteps = [];
        let AadharStatus = this.state.profileDetail ? this.state.profileDetail : '';
        let AadharNo = (this.state.profileDetail && this.state.profileDetail.aadhar_detail) ? this.state.profileDetail.aadhar_detail : '';
        if (Utilities.getMasterData().login_flow == 0) {
            mVerificationSteps.push(
                {
                    'name': AppLabels.MOBILE,
                    'status': 1,
                    'icon': DARK_THEME_ENABLE ? Images.DT_MOBILE_ICON : Images.MOBILE_ICON,
                    'image': '',
                })
            mVerificationSteps.push(
                {
                    'name': AppLabels.EMAIL,
                    'status': this.state.profileDetail.email_verified,
                    'icon': DARK_THEME_ENABLE ? Images.DT_EMAIL_ICON : Images.EMAIL_ICON,
                    'image': '',
                })
        }
        else {
            mVerificationSteps.push(
                {
                    'name': AppLabels.EMAIL,
                    'status': 1,
                    'icon': DARK_THEME_ENABLE ? Images.DT_EMAIL_ICON : Images.EMAIL_ICON,
                    'image': '',
                })
            if (Utilities.getMasterData().a_mbl != 0) {
                mVerificationSteps.push(
                    {
                        'name': AppLabels.MOBILE,
                        'status': this.state.profileDetail.phone_verfied,
                        'icon': Images.MOBILE_ICON,
                        'image': '',
                    })
            }
        }
        if (Utilities.getMasterData().a_pan_flow == 1) {
            mVerificationSteps.push(
                {
                    'name': AppLabels.replace_PANTOID(Utilities.getMasterData().a_free_to_play == 1 ? CommonLabels.ID_CARD : AppLabels.PAN),
                    'status': this.state.profileDetail.pan_verified,
                    'icon': DARK_THEME_ENABLE ? Images.DT_PAN_ICON : Images.PAN_ICON,
                    'image': this.state.profileDetail.pan_image,
                })
        }
        if (Utilities.getMasterData() && WSManager.loggedIn() && Utilities.getMasterData().a_aadhar == "1") {
            mVerificationSteps.push(
                {
                    'name': AppLabels.AADHAR,
                    'icon': Images.PAN_ICON,
                    'image': this.state.profileDetail.pan_image,
                    'status': ((AadharNo.length == 0 && AadharStatus.aadhar_status == "0") ? 8 : (AadharStatus.aadhar_status == "0" && AadharNo.aadhar_number) ? 0 : (AadharNo.aadhar_number && AadharStatus.aadhar_status == "2") ? 8 : 1)
                })
        }
        if (Utilities.getMasterData().a_crypto == 1) {
            mVerificationSteps.push(
                {
                    'name': AppLabels.BANK,
                    'crypto': '1',
                    'status': this.state.profileDetail.is_bank_verified,
                    'icon': Images.BANK_ICON,
                    'c_status': this.state.profileDetail.user_bank_detail.upi_id ? 'verified' : 'no',
                })
        }
        else {
            if (Utilities.getMasterData().a_bank_flow == 1) {
                mVerificationSteps.push(
                    {
                        'name': AppLabels.BANK,
                        'status': this.state.profileDetail.is_bank_verified,
                        'icon': Images.BANK_ICON,
                        'image': this.state.profileDetail.user_bank_detail ? this.state.profileDetail.user_bank_detail.bank_document : '',
                    })
            }
        }
        this.setState({ verificationSteps: mVerificationSteps }, () => {
        })
    }
    EditUserNameModalShow = () => {
        this.setState({
            showEditUserNameModal: true,
        });
    }
    EditUserNameModalHide = () => {
        this.setState({
            showEditUserNameModal: false,
            profileDetail: ls.get('profile'),
        })
    }
    EditMobileModalShow = (isFromMobile = false) => {
        this.setState({
            showEditMobileModal: true,
            isFromMobileEdit: isFromMobile
        });
    }
    EditMobileModalHide = () => {
        this.setState({
            showEditMobileModal: false,
        });
        this.callProfileDetail();
    }
    EditEmailModalShow = () => {
        this.setState({
            showEditEmailModal: true,
        });
    }
    EditEmailModalHide = () => {
        this.setState({
            showEditEmailModal: false,
        });
        this.callProfileDetail();
    }
    openEditProfile() {
        this.props.history.push({ pathname: '/edit-profile' })
    }
    goToVerifyAccount() {
        this.props.history.push({
            pathname: '/verify-account',
            state: {
                email_verified: this.state.profileDetail.email_verified,
                phone_verfied: this.state.profileDetail.phone_verfied,
                pan_verified: this.state.profileDetail.pan_verified,
                is_bank_verified: this.state.profileDetail.is_bank_verified,
                isFromProfile: true,
                a_aadhar: this.state.profileDetail.aadhar_status
            }
        })
    }
    callUserXPDetail() {
        getUserXPCard().then((responseJson) => {
            if (responseJson && responseJson.response_code == WSC.successCode) {
                this.setState({
                    userXPDetail: responseJson.data.user_xp_card
                })
            }
        })
    }
    onCopyCode = () => {
        Utilities.showToast(AppLabels.MSZ_COPY_CODE, 1000);
        this.setState({ copied: true })
    }
    shareProfileModalShow = (data) => {
        this.setState({
            showShareProfileModal: true,
        });
    }
    shareProfileModalHide = () => {
        this.setState({
            showShareProfileModal: false,
        });
    }
    handleBack = () => {
        if (Constants.GameType.CasualGames) {
            this.props.history.goBack();
        } else {
            if (!isFooterTab('my-profile') && this.state.isXPEnable) {
                this.props.history.push("/more");
            }
            else {
                this.props.history.goBack();
            }
        }
    }

    //BE_Wallet Operator Code List
    getOperatorCodeList = () => {
        let param = {}
        getOperatorCodeList(param).then((responseJson) => {
            if (responseJson && responseJson.response_code === WSC.successCode) {
                this.setState({ operatorCodeList: responseJson.data });
            }
        })
    }

    // Helper function to get operator description based on phone_code
    getOperatorDescription = (phoneCode) => {
        const { operatorCodeList } = this.state;
        if (!phoneCode || !operatorCodeList || operatorCodeList.length === 0) {
            return null;
        }
        
        const matchingOperator = operatorCodeList.find(operator => 
            operator.operator_code === phoneCode
        );
        
        return matchingOperator ? matchingOperator.operator_desc : null;
    }

    render() {
        const {
            showEditUserNameModal,
            showEditMobileModal,
            showEditEmailModal,
            profileDetail,
            isXPEnable,
            userXPDetail,
            profileUrl,
            showShareProfileModal,
            isFromMobileEdit,
            operatorCodeList
        } = this.state;
        
        // Get operator description for current profile
        const operatorDescription = this.getOperatorDescription(profileDetail.phone_code);
        
        return (
            <>
            <div className={`web-container two-column-row my-profile-cnt ${isResponsiveModule(1)} `}>
                <div className="web-column-md">
                { isResponsiveModule(1) && <div className={`desk-page-heading ${isResponsiveModule(1)}`}>
                    <h1 className='reduced-gap'>
                        {AppLabels.MY_PROFILE}
                    </h1>
                </div>}
                    <div className="profile-section profile-view-section">
                        {
                            <CustomHeader {...this.props} HeaderOption={{
                                back: true,
                                goBackMore: !isFooterTab('my-profile') && isXPEnable ? true : false,
                                isPrimary: DARK_THEME_ENABLE ? false : true,
                                notification: isFooterTab('my-profile') ? true : false
                            }} />
                        }
                        {
                            !isFooterTab('my-profile') &&
                            <div className="profile-back" onClick={() => this.handleBack()}>
                                <i className="icon-left-arrow"></i>
                            </div>
                        }
                        <div className='profile-main-cnt'>
                        <UserProfileHeader {...this.props}
                            UserProfileDetail={profileDetail}
                            IsProfileVerifyShow={true}
                            IsImgEditable={true}
                            EditUserNameModalShow={() => this.EditUserNameModalShow()}
                            goToVerifyAccount={() => this.goToVerifyAccount()}
                            StepList={this.state.verificationSteps}
                            accVerified={this.state.accVerified}
                            isXPEnable={isXPEnable}
                            userXPDetail={userXPDetail}
                        />
                        {profileDetail !== '' &&
                                    isXPEnable && userXPDetail &&
                                    <XPProfileCard userXPDetail={userXPDetail} {...this.props} shareProfile={this.shareProfileModalShow} />
                        }
                        {profileDetail !== '' &&
                            <div className={`profile-exp-noxp ${isXPEnable && userXPDetail ? "profile-exp-full" : "noxp"}`}>
                                {(this.state.playingExpdata && Utilities.getMasterData().a_dfs == '1') &&
                                    <div className="section-header">{AppLabels.PLAYING_EXPERIENCE}</div>
                                }
                                {
                                    Utilities.getMasterData().a_dfs == '1' &&
                                <div className={`playing-exp-block`}>
                                    <div className="playing-exp-content">
                                        <Row>
                                            {
                                                _Map(this.state.playingExpdata, (item, index) => {
                                                    return (
                                                        <Col key={index} className= {`${isXPEnable && userXPDetail ? 'col-lg-3 col-6' : "col-6"}`}>
                                                            <DataCountBlock item={item} key={index} onClick={() => ''} countInt={true} />
                                                        </Col>
                                                    )
                                                })
                                            }
                                        </Row>
                                    </div>
                                </div>
                                }
                        </div>
                        }
                        {profileDetail !== '' &&
                            <div className={`profile-body ${Utilities.getMasterData().allow_tp == 1 ? "pt-0" : '' }`}>                                
                                <div className='primary-info-cmn primary-info-box'>
                                    <div className="section-header">{AppLabels.PRIMARY_INFO}</div>
                                    <div className="primary-info-section">
                                        <div className="editable-info">
                                            <div className="info-label">{AppLabels.MOBILE}</div>
                                            <div className="info-value">
                                                        {
                                                            !profileDetail.phone_no
                                                                ? '--'
                                                                : '+' + (profileDetail.phone_code ? profileDetail.phone_code.slice(0, 3) : '') + ' ' + profileDetail.phone_no
                                                        }
                                                {Utilities.getMasterData().allow_tp == 0  && <a href id="mobileEdit" onClick={() => this.EditMobileModalShow(true)}><i className="icon-edit-line"></i></a>}
                                            </div>
                                            {operatorDescription && (
                                                <div className="operator-description" style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                                                    {operatorDescription}
                                                </div>
                                            )}
                                        </div>
                                        <div className="editable-info">
                                            <div className="info-label">{AppLabels.EMAIL}</div>
                                            <div className="info-value">
                                                {profileDetail.email}
                                                {Utilities.getMasterData().allow_tp == 0 && <a href id="emailEdit" onClick={() => this.EditEmailModalShow()}><i className="icon-edit-line"></i></a>}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className='primary-info-cmn'>
                                    <div className="section-header">{AppLabels.BASIC_INFO}</div>
                                    <div className="user-basic-info-section">
                                        {Utilities.getMasterData().allow_tp == 0 &&
                                        <a href id="basicInfoEdit" className="basic-info-edit" onClick={() => this.openEditProfile()}> 
                                            <i className="icon-edit-line"></i>
                                        </a>}
                                        <div className="display-table">
                                            <div className="editable-info">
                                                <div className="info-label">{AppLabels.DOB}</div>
                                                <div className="info-value">
                                                    {profileDetail.dob ?
                                                        <MomentDateComponent data={{ date: profileDetail.dob, format: "MMM DD, YYYY" }} /> :
                                                        <span>--</span>
                                                    }
                                                </div>
                                            </div>
                                            <div className="editable-info">
                                                <div className="info-label">{AppLabels.GENDER}</div>
                                                <div className="info-value text-capitalize">
                                                    {profileDetail.gender || <span>--</span>}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="display-table">
                                            <div className="editable-info">
                                                <div className="info-label">{AppLabels.SETREET_ADDRESS}</div>
                                                <div className="info-value">
                                                    {profileDetail.address || <span>--</span>}
                                                </div>
                                            </div>
                                            <div className="editable-info">
                                                <div className="info-label">{AppLabels.COUNTRY}</div>
                                                <div className="info-value">
                                                    {profileDetail.country_name || <span>--</span>}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="display-table">
                                            <div className="editable-info">
                                                <div className="info-label">{AppLabels.STATE}</div>
                                                <div className="info-value">
                                                    {profileDetail.state_name || <span>--</span>}
                                                </div>
                                            </div>
                                            <div className="editable-info">
                                                <div className="info-label">{AppLabels.CITY}</div>
                                                <div className="info-value">
                                                    {profileDetail.city || <span>--</span>}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        }
                        </div>
                        {
                            showEditUserNameModal &&
                            <EditUserNameModal
                                IsEditUserNameShow={showEditUserNameModal}
                                IsEditUserNameHide={this.EditUserNameModalHide}
                            />
                        }
                        {
                            showEditMobileModal &&
                            <EditMobileModal
                                IsEditMobileShow={showEditMobileModal}
                                IsEditMobileHide={this.EditMobileModalHide}
                                isFrom={isFromMobileEdit ? 'My_Profile' : ''} 
                                onHide={() => this.setState({
                                    showEditMobileModal: false,
                                    isFromMobileEdit: false
                                })}
                                profileDetail={profileDetail}
                            />
                        }
                        {
                            showEditEmailModal &&
                            <EditEmailModal
                                {...this.props}
                                IsEditEmailShow={showEditEmailModal}
                                IsEditEmailHide={this.EditEmailModalHide}
                                email={profileDetail.email}
                                isVerifyMode={false}
                            />
                        }
                        {
                            isXPEnable && showShareProfileModal &&
                            <ShareProfileModal
                                IsModalShow={this.shareProfileModalShow}
                                IsModalHide={this.shareProfileModalHide}
                                profileDetail={profileDetail} />
                        }
                    </div>
                </div>  
            </div>
            </>
        )
    }
}