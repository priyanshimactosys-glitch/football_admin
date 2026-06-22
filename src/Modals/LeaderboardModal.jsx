import React from 'react';
import { Modal } from 'react-bootstrap';
import Images from '../components/images';
import  { AL } from "../helper/AppLabels";
import LazyImage from 'LazyImage';

export default class LeaderboardModal extends React.Component {
    constructor(props, context) {
        super(props, context);
        this.state = {
        };

    }

    componentDidMount() {
    }

    gotIT = () => {
        this.props.mHide()
        if (window.location.pathname !== '/leaderboard') {
            this.props.history.push('/global-leaderboard?type=2')
        }
    }

    render() {

        const { mShow, mHide } = this.props;

        return (
                    <Modal
                        show={mShow}
                        onHide={mHide}
                        dialogClassName="custom-modal leaderboard-modal"
                        className="modal-full-screen"
                    >
                        <Modal.Body>
                            <a href className="modal-close" onClick={mHide}>
                                <i className="icon-close"></i>
                            </a>
                            <div className="main-heading mt-lg-5">{AL.WHAT_IS_LEADERBOARD}</div>
                            <div className="main-sub-heading">{AL.LB_TEXT1}</div>
                            <div className="img-sec full-w">
                                <LazyImage src={Images.RFLB2} alt="" />
                            </div>
                            <div className="heading">{AL.FANTASY_POINTS}</div>
                            <div className="sub-heading">{AL.LB_TEXT3}</div>
                            <div className="btn-sec">
                                <a onClick={this.gotIT} href className="btn btn-rounded btn-primary">{AL.GOT_IT}</a>
                            </div>
                        </Modal.Body>
                    </Modal>
        );
    }
}