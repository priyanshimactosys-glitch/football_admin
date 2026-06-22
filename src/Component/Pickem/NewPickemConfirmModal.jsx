import React, { Component } from 'react';
import { MyContext } from '../../views/Dashboard';
import { Modal, FormGroup } from 'react-bootstrap';
import { inputStyleLeft,darkInputStyleLeft } from '../../helper/input-style';
import { getUserBalance,submitPickemFixture } from '../../WSHelper/WSCallings';
import { MomentDateComponent } from '../CustomComponent';
import { Utilities, _handleWKeyDown } from '../../Utilities/Utilities';
import FloatingLabel from 'floating-label-react';
import Skeleton,{SkeletonTheme} from 'react-loading-skeleton';
import CountdownTimer from '../../views/CountDownTimer';
import WSManager from '../../WSHelper/WSManager';
import Images from '../../components/images';
import * as WSC from "../../WSHelper/WSConstants";
import * as AL from "../../helper/AppLabels";
import CustomHeader from '../../components/CustomHeader';
import { DARK_THEME_ENABLE } from "../../helper/Constants";

class NewConfirmPickem extends Component {
    constructor(props) {
        super(props)
        this.state = {
            bidAmount: '',
            minCoin: (this.props.preData.PickemConfigData && this.props.preData.PickemConfigData.min_value) ? parseInt(this.props.preData.PickemConfigData.min_value) : 10,
            maxCoin: (this.props.preData.PickemConfigData && this.props.preData.PickemConfigData.max_value) ? parseInt(this.props.preData.PickemConfigData.max_value) : 1000,
            isLoading: false,
            point_balance: WSManager.getBalance().point_balance || 0,
        }
    }

    UNSAFE_componentWillMount() {
        document.addEventListener("keydown", _handleWKeyDown, false);
        getUserBalance().then((responseJson) => {
            if (responseJson.response_code === WSC.successCode) {
                this.setState({
                    point_balance: responseJson.data.user_balance.point_balance || 0
                })
                WSManager.setAllowedBonusPercantage(responseJson.data.allowed_bonus_percantage)
                WSManager.setBalance(responseJson.data.user_balance);
            }
        })
    }

    componentWillUnmount() {
        document.removeEventListener("keydown", _handleWKeyDown);
    }

    onChange = (e) => {
        this.setState({ bidAmount: e.target.value })
    }

    submitPrediction = () => {
        const { mHide, successAction ,selectedData} = this.props.preData;
        let preBal = parseInt(this.state.point_balance);
        let bidAmount = parseInt(this.state.bidAmount);
        let updatedBal = preBal - bidAmount;
        let param = {
            "pickem_id": selectedData.pickem_id,
            "team_uid": selectedData.TeamUID,
            "bet_coins": bidAmount
        }
        this.setState({ isLoading: true })
        submitPickemFixture(param).then((responseJson) => {
            if (responseJson.response_code === WSC.successCode) {
                CustomHeader.updateCoinBalance(updatedBal);
                let bal = WSManager.getBalance();
                bal["point_balance"] = updatedBal;
                WSManager.setBalance(bal);
                Utilities.showToast(responseJson.message, 3000, Images.PREDICTION_IC);
                successAction(selectedData);
                this.setState({
                    isLoading: false
                }, () => {
                    mHide();
                });
            } 
            if(responseJson.response_code === 500){
                Utilities.showToast(AL.PICK_EXP_MSG, 1000);
                setTimeout(() => {
                    if (this.props.history.length > 2) {
                        this.props.history.goBack();
                    } else {
                        this.gotoLobby()
                    }
                }, 1000);
            }
            else {
                this.setState({ isLoading: false })
            }
        })
    }

    gotoLobby = () => {
        this.props.history.push("/lobby#" + Utilities.getSelectedSportsForUrl())
    }

    clickEarnCoins = () => {
        if (WSManager.loggedIn()) {
            this.props.history.push("/earn-coins")
        } else {
            this.goToSignup()
        }
    }

    goToSignup = () => {
        this.props.history.push("/signup")
    }

    render() {

        const { 
            mShow, 
            mHide, 
            selectedData,
            showShareM,
            item,
            isFrom
        } = this.props.preData;
        const { bidAmount, minCoin, isLoading, point_balance ,maxCoin} = this.state;
        let coin_bal = parseInt(point_balance || 0);
        let isBtnEnbl = bidAmount >= minCoin && bidAmount <= coin_bal && bidAmount <= maxCoin;
        let placeholderText = `${AL.ENTER_COINS} (${AL.MIN} ${minCoin} - ${AL.MAX} ${maxCoin})`;
        let inputStyle = DARK_THEME_ENABLE ? darkInputStyleLeft : inputStyleLeft
        return (
            <MyContext.Consumer>
                {(context) => (
                    <Modal
                        show={mShow}
                        onHide={mHide}
                        dialogClassName="modal-pred-confirm header-circular-modal pickem-pred-confirm"
                        className={"center-modal" + (showShareM ? ' opacityZero' : '')}
                    >
                        <Modal.Header >
                            <div className="modal-img-wrap">
                                <div className="wrap">
                                    <i className="icon-pick-team"></i>   
                                </div>
                            </div>
                        </Modal.Header>
                        <Modal.Body>
                            <div className="container">
                                <p className="title-pp">{AL.PICK_YOUR_TEAM}</p>
                                <p className="desc-pp">{AL.PICK_MSG}</p>
                                {/* {
                                    isFrom == 'Lobby' && 
                                    <i
                                        onClick={(e) =>this.props.preData.shareContest(e, item)}
                                        className="icon-share pickem-share"
                                    />
                                } */}
                                <div className="your-pre">
                                    <div className="shimmer-v">
                                    <SkeletonTheme color={DARK_THEME_ENABLE ? "#161920" : null} highlightColor={DARK_THEME_ENABLE ? "#0E2739" : null}>
                
                                        <Skeleton duration={2} width={'100%'} height={'100%'} />
                                        </SkeletonTheme>
                                        </div>

                                    <span>{AL.YOUR_PICK}</span>
                                    <span className="option">
                                        {
                                            selectedData.Flag == Images.DRAW_ICON ? 
                                            <img src={Images.DRAW_ICON} alt="" className="option-img" />
                                            :
                                            <img src={Utilities.getPickemTeamFlag(selectedData.Flag)} alt="" className="option-img" />
                                        }
                                        <span>{selectedData.Name}</span>
                                    </span>
                                    {
                                        <div className="match-timing">
                                            {
                                                Utilities.showCountDown({ game_starts_in: selectedData.startInTime })
                                                    ?
                                                    <div className="countdown time-line">
                                                        {
                                                            selectedData.startInTime && <CountdownTimer
                                                                deadlineTimeStamp={selectedData.startInTime} />
                                                        }
                                                    </div>
                                                    :
                                                    <span>
                                                        <MomentDateComponent data={{ date: selectedData.Date, format: "D MMM - hh:mm A " }} />
                                                    </span>
                                            }
                                        </div>
                                    }
                                </div>
                                <FormGroup
                                    className='xinput-label-center input-transparent'
                                    controlId="formBasicText"
                                >
                                    <FloatingLabel
                                        autoComplete='off'
                                        styles={{ ...inputStyle, ...{ span: { fontSize: placeholderText.length > 35 ? '13px' : '1rem' }, floating: { fontSize: placeholderText.length > 35 ? '11px' : '12px' } } }}
                                        id='amont'
                                        name='amont'
                                        value={bidAmount}
                                        placeholder={placeholderText}
                                        type='text'
                                        maxLength={5}
                                        onChange={this.onChange}
                                    />
                                </FormGroup>
                                <div className="available-bal">
                                    <span>{AL.AVAIL_BAL}</span>
                                    <span className="bal">
                                        <img src={Images.IC_COIN} alt="" />
                                        {Utilities.numberWithCommas(coin_bal)} 
                                    </span>
                                </div>
                                {
                                    (coin_bal < minCoin || coin_bal < bidAmount) && 
                                        <span className="no-coins-msg">
                                            {AL.NO_COINS_MSG}<a href onClick={this.clickEarnCoins}>{AL.EARN_COINS.toLowerCase()}</a>
                                        </span>
                                }
                                <button 
                                    onClick={this.submitPrediction} 
                                    className={"btn btn-m-p" + ((isBtnEnbl && !isLoading) ? '' : ' disabled')}>
                                        {AL.MAKE_PICK}
                                </button>
                            </div>
                        </Modal.Body>
                    </Modal>
                )}
            </MyContext.Consumer>
        )
    }
}

export default NewConfirmPickem;