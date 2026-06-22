import React, { Component,lazy, Suspense } from 'react';
import { MyContext } from '../../views/Dashboard';
import { Utilities } from '../../Utilities/Utilities';
import { getPickemDetail } from '../../WSHelper/WSCallings';
import Helmet from 'react-helmet';
import NewConfirmPickem from './NewPickemConfirmModal';
import MetaData from '../../helper/MetaData';
import WSManager from '../../WSHelper/WSManager';
import { CircularProgressBar, MomentDateComponent } from "../CustomComponent";
import CustomHeader from '../../components/CustomHeader';
import CountdownTimer from '../../views/CountDownTimer';
import Images from '../../components/images';
import * as WSC from "../../WSHelper/WSConstants";
import * as AL from "../../helper/AppLabels";
import ls from 'local-storage';
import { Sports } from "../../JsonFiles";
import { DARK_THEME_ENABLE, GameType, setValue} from '../../helper/Constants';
const NewPickemHTPModal = lazy(()=>import('./NewPickemHTPModal'));

class PickemShare extends Component {
    constructor(props) {
        super(props)
        this.state = {
            HOS: {
                back: this.props.history.length > 2,
                fixture: false,
                title: '',
                hideShadow: false,
                MLogo: false,
                isPrimary: DARK_THEME_ENABLE ? false : true
            },
            LData: '',
            detail: '',
            showCP: false,
            sourceUrlShow: false,
            showHTP: false,
            selectedData: '',
            PickemConfigData: []
        }
    }

    UNSAFE_componentWillMount() {
        this.setPickemMinMaxBidLimit();
        WSManager.setShareContestJoin(true);
        WSManager.setPickedGameType(GameType.Pickem);
        if (this.props.match && this.props.match.params) {
            const matchParam = this.props.match.params;
            let selectedSports = this.props.match.params.sportsId;
            if (selectedSports in Sports) {
                var sportsId = Sports[selectedSports] + "";
                ls.set('selectedSports', sportsId)
                setValue.setAppSelectedSport(sportsId);
            }
            let pmid = atob(matchParam.pickem_id)
            this.getDetail(pmid);
        }
    }

    setPickemMinMaxBidLimit=()=>{
        let PickemConfigData = this.state.PickemConfigData;
        PickemConfigData.min_value = Utilities.getMasterData().pickem_min || '10';
        PickemConfigData.max_value = Utilities.getMasterData().pickem_max || '100';
        this.setState({
            PickemConfigData: PickemConfigData
        })
    }

    showHTPModal = () => {
        this.setState({
            showHTP: true
        })
    }

    hideHTPModal = () => {
        this.setState({
            showHTP: false
        })
    }

    getDetail(pickem_master_id) {
        let param = {
            "pickem_id": pickem_master_id
        }
        getPickemDetail(param).then((responseJson) => {
            if (responseJson.response_code === WSC.successCode) {
                if (responseJson.data) {
                    this.setState({
                        detail: responseJson.data.result
                    });
                } else {
                    Utilities.showToast(AL.PICK_EXP_MSG, 1000);
                    setTimeout(() => {
                        if (this.props.history.length > 2) {
                            this.props.history.goBack();
                        } else {
                            this.gotoLobby()
                        }
                    }, 1000);
                }
            }
            if (responseJson.response_code === 500){
                Utilities.showToast(AL.PICK_EXP_MSG, 1000);
                setTimeout(() => {
                    if (this.props.history.length > 2) {
                        this.props.history.goBack();
                    } else {
                        this.gotoLobby()
                    }
                }, 1000);
            }
        })
    }

    onMakePrediction = (optName, optFlag, uid, schDate, startInTime) => {
        if (WSManager.loggedIn()) {
            this.setState({
                selectedData: {
                    'pickem_id': this.state.detail.pickem_id,
                    'Name': optName,
                    'Flag': optFlag,
                    'TeamUID': uid,
                    'Date': schDate,
                    'startInTime': startInTime
                }
            })
            this.setState({
                showCP: true
            })
        } else {
            this.goToSignup()
        }
    }

    hideCP = () => {
        this.setState({
            showCP: false
        })
    }

    goToSignup = () => {
        const matchParam = this.props.match.params;
        let selectedSports = this.props.match.params.sportsId;
        if (selectedSports in Sports) {
            var sportsId = Sports[selectedSports] + "";
            ls.set('selectedSports', sportsId)
            setValue.setAppSelectedSport(sportsId);
        }
        let pathName = '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + "/pickem-detail/" + matchParam.league_id + '/' + matchParam.pickem_id
        this.props.history.push({
            pathname: '/signup', state: {
                joinContest: true,
                lineupPath: pathName,
                FixturedContest: this.state.detail,
                LobyyData: this.state.detail,
                sportsId: sportsId
            }
        })
    }

    timerCallback = () => {

    }

    gotoLobby = () => {
        this.props.history.push("/lobby#" + Utilities.getSelectedSportsForUrl())
    }

    PickedPercentage = (picked, total) => {
        let pickedPer = picked == 0 ? 0 : ((picked / total) * 100).toFixed(2);
        let checkpickedPer = (pickedPer % 1) == 0 ? Math.floor(pickedPer) : pickedPer;
        pickedPer = Math.round(checkpickedPer);
        return pickedPer;
    }

    render() {
        const { HOS, selectedData, detail, showCP, showHTP,PickemConfigData } = this.state;
        
        let total_user_joined = (parseFloat(detail.home_predict || 0) + parseFloat(detail.away_predict || 0) + parseFloat(detail.draw_predict || 0))
        return (
            <MyContext.Consumer>
                {(context) => (
                    <div className="web-container prediction-detail-wrap">
                        <Helmet titleTemplate={`${MetaData.template} | %s`}>
                            <title>{MetaData.PMSHARE.title}</title>
                            <meta name="description" content={MetaData.PMSHARE.description} />
                            <meta name="keywords" content={MetaData.PMSHARE.keywords}></meta>
                        </Helmet>
                        <CustomHeader 
                            {...this.props} 
                            HeaderOption={HOS} 
                            openPage={this.openPage} 
                        />
                        {
                            detail !== '' &&
                            <React.Fragment>
                                <div className="pickem-share-wrap">
                                    <i className="icon-share"></i>
                                    <div className="pickem-info-header">
                                        <div className="pickem-info-top">
                                            <div className="name">
                                                {AL.PICKEM}
                                                <a 
                                                    href
                                                    onClick={() => { this.showHTPModal() }}>
                                                    <i className="icon-info"></i> {AL.HOW_TO_PLAY} ?
                                                </a>
                                            </div>
                                        </div>
                                        <div className="pickem-info-bottom">
                                            <div className="pickem-timer">
                                                {
                                                    Utilities.showCountDown({ game_starts_in: detail.game_starts_in })
                                                    ?
                                                    <div className="countdown-timer-section">
                                                        {
                                                            detail.game_starts_in && <CountdownTimer
                                                                timerCallback={this.timerCallback}
                                                                deadlineTimeStamp={detail.game_starts_in} />
                                                        }
                                                    </div>
                                                    :
                                                    <div className="timer-section">
                                                        <MomentDateComponent data={{ date: detail.season_scheduled_date, format: "D MMM - hh:mm A " }} />
                                                    </div>
                                                }
                                                <div className="league-name">{detail.league_name}</div>
                                            </div>
                                        </div>
                                    </div>
                                    {
                                        detail.total_user_joined == 0 ?
                                            <div className="pickem-prize-section be-first">                                    
                                                {AL.BE_FIRST}
                                            </div>
                                            :
                                            <div className="pickem-prize-section">      
                                                {AL.PRIZE_POOL} 
                                                <span><img src={Images.IC_COIN} alt=""/> {detail.total_pool}</span>
                                            </div>
                                    }
                                    <div className="pickem-que">{AL.PICKEM_SHARE_MSG}</div>
                                    <div className={"option-section" + (detail.allow_draw == 1 ? ' option-sec-trio' : '')}>
                                        <div 
                                            className="option-info "
                                            onClick={() => this.onMakePrediction(
                                                detail.home,
                                                detail.home_flag,
                                                detail.home_uid,
                                                detail.season_scheduled_date,
                                                detail.game_starts_in
                                                )
                                            }
                                        >
                                            {/* <span className="correct-text">{AL.CORRECT_ANS}</span> */}
                                            <div className='option-info-inner'>
                                                <div className="option-img">                                                    
                                                    <CircularProgressBar
                                                        data={detail}
                                                        progressPer={this.PickedPercentage(
                                                            detail.home_predict,
                                                            total_user_joined
                                                        )
                                                        }
                                                    />
                                            {/* <img src={Utilities.teamFlagURL(detail.home_flag)} alt=""/>
                                            <span className="opt-name">{detail.home}</span> */}
                                                    <div className="option-img-wrap">
                                                        <img src={Utilities.getPickemTeamFlag(detail.home_flag)} alt="" />
                                                    </div>
                                                </div>
                                                <div className="option-name">{detail.home}</div>
                                            </div>
                                        </div>
                                        {
                                            detail.allow_draw == 1 &&
                                            <div 
                                                className="option-info "
                                                onClick={() => this.onMakePrediction(
                                                        'DRAW',
                                                        Images.DRAW_ICON,
                                                        0,
                                                        detail.season_scheduled_date,
                                                        detail.game_starts_in
                                                    )
                                                }
                                            >
                                                {/* <span className="correct-text">{AL.CORRECT_ANS}</span> */}
                                                    <div className='option-info-inner'>
                                                        <div className="option-img">                                                    
                                                            <CircularProgressBar
                                                                data={detail}
                                                                progressPer={this.PickedPercentage(
                                                                    detail.draw_predict,
                                                                    total_user_joined
                                                                )
                                                                }
                                                            />
                                                            <div className="option-img-wrap">
                                                                <img src={Images.DRAW_ICON} alt="" />
                                                            </div>
                                                        </div>
                                                        <div className="option-name">DRAW</div>
                                                    </div>
                                            </div>
                                        }
                                        <div 
                                            className="option-info "
                                            onClick={() => this.onMakePrediction(
                                                detail.away,
                                                detail.away_flag,
                                                detail.away_uid,
                                                detail.season_scheduled_date,
                                                detail.game_starts_in
                                                )
                                            }
                                        >
                                            {/* <span className="correct-text">{AL.CORRECT_ANS}</span> */}
                                            <div className='option-info-inner'>
                                                <div className="option-img">                                                    
                                                    <CircularProgressBar
                                                        data={detail}
                                                        progressPer={this.PickedPercentage(
                                                            detail.away_predict,
                                                            total_user_joined
                                                        )
                                                        }
                                                    />
                                                    <div className="option-img-wrap">
                                                        <img src={Utilities.getPickemTeamFlag(detail.away_flag)} alt="" />
                                                    </div>
                                                </div>
                                                <div className="option-name">{detail.away}</div>
                                            </div>
                                        </div>
                                    </div>


                                    {/* <ul className="option-info">
                                        <li
                                            onClick={() => this.onMakePrediction(
                                                detail.home,
                                                detail.home_flag,
                                                detail.home_uid,
                                                detail.season_scheduled_date,
                                                detail.game_starts_in
                                            )}
                                        >
                                            <img src={Utilities.teamFlagURL(detail.home_flag)} alt=""/>
                                            <span className="opt-name">{detail.home}</span>
                                            <CircularProgressBar
                                                data={detail}
                                                progressPer={this.PickedPercentage(
                                                    detail.home_coins,
                                                    detail.total_pool
                                                )
                                                }
                                            />
                                        </li>
                                        {
                                            detail.allow_draw == 1 &&
                                            <li
                                                onClick={() => this.onMakePrediction(
                                                    'DRAW',
                                                    Images.DRAW_ICON,
                                                    0,
                                                    detail.season_scheduled_date,
                                                    detail.game_starts_in
                                                )}
                                            >
                                                <img src={Images.DRAW_ICON} alt=""/>
                                                <span className="opt-name">DRAW</span>
                                                <CircularProgressBar
                                                    data={detail}
                                                    progressPer={this.PickedPercentage(
                                                        detail.draw_coins,
                                                        detail.total_pool
                                                    )
                                                    }
                                                />
                                            </li>
                                        }
                                        <li
                                            onClick={() => this.onMakePrediction(
                                                detail.away,
                                                detail.away_flag,
                                                detail.away_uid,
                                                detail.season_scheduled_date,
                                                detail.game_starts_in
                                            )}
                                        >
                                            <img src={Utilities.teamFlagURL(detail.away_flag)} alt=""/>
                                            <span className="opt-name">{detail.away}</span>
                                            <CircularProgressBar
                                                data={detail}
                                                progressPer={this.PickedPercentage(
                                                    detail.away_coins,
                                                    detail.total_pool
                                                )
                                                }
                                            />
                                        </li>
                                    </ul> */}
                                </div>

                                <div className="lobby-go">
                                    {this.props.history.length <= 2 && <a href onClick={this.gotoLobby}>{AL.GO_TO_LOBBY}</a>}
                                </div>
                            </React.Fragment>
                        }
                        {
                            showHTP &&
                            <Suspense fallback={<div />} >
                            <NewPickemHTPModal
                                ModalData={{
                                    show: showHTP,
                                    hide: this.hideHTPModal
                                }}
                            />
                            </Suspense>
                        }
                        {
                            showCP && <NewConfirmPickem {...this.props} preData={{
                                mShow: showCP,
                                mHide: this.hideCP,
                                selectedData: selectedData,
                                successAction: this.gotoLobby,
                                PickemConfigData: PickemConfigData
                            }} />
                        }
                    </div>
                )}
            </MyContext.Consumer>
        )
    }
}

export default PickemShare;
