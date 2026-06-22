import React from 'react';
import { Modal } from 'react-bootstrap';
import { _Map } from '../../Utilities/Utilities';
import  { AppLabels } from "../../helper/AppLabels";
import {SELECTED_GAMET,GameType} from "../../helper/Constants";

export default class SkipConfirmationModal extends React.Component {
    constructor(props, context) {
        super(props, context);
        this.state = {

        }
    }

    render() {
        const { isResponsive, isChildModal = false } = this.props;
        return (
                    <Modal
                    show={this.props.isShow}
                    onHide={this.props.isHide}
                    dialogClassName="custom-modal skip-confirmation"
                    className="center-modal"
                    bsClass={`${isChildModal ? 'is_child' : ''} ${isResponsive ? 'responsive-modal' : ''} modal`}
                    >
                        <Modal.Header >
                                <span className='join-title'>{SELECTED_GAMET == GameType.PickemTournament ? AppLabels.JOIN_TOURNAMENT_TEXT : AppLabels.JOIN_CONTEST}</span>
                                <div className='msg'>
                                    <div>{SELECTED_GAMET == GameType.PickemTournament ? AppLabels.JOIN_SKIP_MSG1_TOUR : AppLabels.JOIN_SKIP_MSG1}</div>
                                    <div>{AppLabels.JOIN_SKIP_MSG2}</div>
                                </div>
                                <div onClick={()=>this.props.onJoinClick()} className='join-now-btn'><span> {AppLabels.CONTEST_JOIN_NOW}</span></div>
                                <div onClick={()=>this.props.onJoinLaterClick()} className='join-later'><span>{AppLabels.JOIN_LATER}</span></div>
                        </Modal.Header>
                       
                    </Modal>
        )
    }
}