import React from 'react';
import { Modal } from 'react-bootstrap';
import  { AppLabels } from "../helper/AppLabels";
import ScratchWinModal from './ScratchWinModal';
import WSManager from '../WSHelper/WSManager';
import { GameType, SELECTED_GAMET } from '../helper/Constants';
import { _isEmpty,isResponsiveModule,Utilities  } from '../Utilities/Utilities';
import ls from 'local-storage';
import { CommonLabels } from "../helper/AppLabels";
import * as Constants from "../helper/Constants";
import { withRouter } from 'react-router-dom';




class Thankyou extends React.Component {
    constructor(props, context) {
        super(props, context);
        this.state = {
            showModal: false,
            showScratchWin: false,
            ActiveScratch: WSManager.getActiveScratch(),
            isH2Hmessage: WSManager.getH2hMessage(),
            isProps: this.props.isProps ? this.props.isProps : ls.get('isProps')
        };
    }

    componentDidMount() {
        let lobbyData=JSON.parse(sessionStorage.getItem('lobbyDataItem'));
        if(this.props.isFrom=='paymentMethod'){
            this.setState({
                lobbyDataItem : lobbyData
            })
        }
        if (this.state.ActiveScratch && this.state.ActiveScratch.contest_id && this.state.ActiveScratch.is_scratchwin) {
            this.setState({
                showScratchWin: true
            })
        } else {
            this.setState({
                showModal: this.props.ThankyouModalShow
            })
        }
    }

    hideScratchModal = () => {
        this.setState({
            showScratchWin: false,
        })
        setTimeout(() => {
            this.setState({
                showModal: true
            })
        }, 200);
    }

    gotoDetailsFromPrivate = (item) => {
        if (WSManager.loggedIn()) {
            Constants.setValue.setAppSelectedSport(item.sports_id);
            this.props.history.push({
                pathname: '/' + Utilities.getPTSelectedSportsForUrl(item.sports_id).toLowerCase() + '/pickem/detail/' + item.tournament_id,
            })
        } else {
            this.props.history.push({ pathname: '/signup' })
        }
    }

    render() {

        const { goToLobbyClickEvent, seeMyContestEvent, isDFSTour, isStock, isPickemTournament, user_team_id = false, isResponsive, isChildModal,gotoDetails,fixtureContestItem,FixturedContest,isFrom,isPropsDark, isDFSTournament} = this.props;
        const { isProps,lobbyDataItem } = this.state;
        const context = {}
        return (
                    <>
                        <Modal
                            show={this.props.ThankyouModalShow}
                            dialogClassName="custom-modal thank-you-modal"
                            className={`center-modal ${isPropsDark ? 'dark-modal':''} ${Constants.SELECTED_GAMET == Constants.GameType.LiveQuiz ? 'LQ-modal-align' : ''}`}
                            bsClass={`${isChildModal ? 'is_child' : ''} ${isResponsiveModule ? 'responsive-modal  ' : ''} modal`}
                        >
                            <Modal.Header>
                                <div className="header-modalbg">
                                    <i className="icon-tick-circular primary-icon"></i>
                                </div>
                            </Modal.Header>
                            <div>
                                <Modal.Body>
                                    <div className="thank-you-body">
                                        <h4>{AppLabels.JOIN_SUCCESS_TITLE}</h4>
                                        {
                                            SELECTED_GAMET == GameType.LiveQuiz ? 
                                            <p>{AppLabels.JOIN_SUCCESS}.</p>
                                            :
                                            <p>
                                                {
                                                    (SELECTED_GAMET == GameType.PickemTournament || isDFSTournament) ? '' :
                                                        SELECTED_GAMET == GameType.PropsFantasy ? user_team_id ? CommonLabels.JOIN_SUCCESS_EDIT : CommonLabels.JOIN_SUCCESS :
                                                            isStock ?
                                                                AppLabels.JOIN_PORTFOLIO_SUCCESS_MESSAGE :
                                                                this.state.isH2Hmessage && !_isEmpty(this.state.isH2Hmessage) ?
                                                                    AppLabels.THANKU_MESSAGE_H2H :
                                                                    AppLabels.JOIN_SUCCESS_MESSAGE
                                                }
                                            </p>
                                        }
                                    </div>
                                </Modal.Body>
                                <Modal.Footer className='custom-modal-footer'>
                                <div className="btn-grops-footer">
                                        {SELECTED_GAMET != GameType.PickemTournament &&  <a onClick={() => goToLobbyClickEvent(this.state, context)}>
                                            {
                                                isProps ?
                                                    <span>{AppLabels.GO_BACK_TO_LOBBY}</span>
                                                    :
                                                    <span>{AppLabels.JOIN_MORE_POPUP} <br></br> {(isDFSTour || isPickemTournament || isDFSTournament) ? AppLabels.TOURNAMENT_POPUP : AppLabels.CONTESTS_POPUP}</span>
                                            }
                                        </a>}
                                        {(SELECTED_GAMET == GameType.PickemTournament || (SELECTED_GAMET == GameType.DFS && isDFSTournament))  && <a onClick={() => {
                                           if(isDFSTournament){
                                            seeMyContestEvent(fixtureContestItem)
                                           } else
                                           if(fixtureContestItem){
                                                gotoDetails(fixtureContestItem)
                                            }else
                                            if(isFrom=='private'|| isFrom=='paymentMethod'){ 
                                               this.gotoDetailsFromPrivate(FixturedContest || lobbyDataItem)
                                            }
                                        }}>
                                            {
                                                isProps ?
                                                    <span>{AppLabels.START_PLAYING_NOW}</span>
                                                    :
                                                    <span>{this.props.from && this.props.from == 'MyContest' ? AppLabels.DISMISS : AppLabels.START_PLAYING_NOW}</span>
                                            }
                                        </a>}
                                       {!isDFSTournament && <a onClick={() => seeMyContestEvent(this.state, context)}>
                                            {
                                                isProps ?
                                                    <span>{AppLabels.SEE_MY_CONTESTS}</span>
                                                    :
                                                    <span>{this.props.from && this.props.from == 'MyContest' ? AppLabels.DISMISS : AppLabels.SEE_MY_CONTESTS}</span>
                                            }
                                        </a>}
                                    </div>
                                </Modal.Footer>
                            </div>
                        </Modal>
                        {
                            this.state.showScratchWin &&
                            <ScratchWinModal showModal={this.state.showScratchWin} hideModal={this.hideScratchModal} isResponsive={isResponsive}/>
                        }
                    </>
        );
    }
}
Thankyou.defaultProps = {
    isStock: false,
    isProps: false,
    isResponsive: false
}
export default withRouter(Thankyou);