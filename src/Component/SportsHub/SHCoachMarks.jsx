import React, { Component } from 'react';
import { Modal } from 'react-bootstrap';
import { Utilities } from '../../Utilities/Utilities';
import Images from '../../components/images';
import  { AL } from "../../helper/AppLabels";
import LazyImage from 'LazyImage';

class SHCoachMarks extends Component {
    constructor(props) {
        super(props)
        this.state = {
            ANMTC: ''
        }
    }

    componentDidMount() {
        setTimeout(() => {
            this.setState({ ANMTC: "animate-v" });
        }, 100);
    }

    hideModal = () => {
        if (this.props.cmData.mHide) {
            this.props.cmData.mHide();
        } else {
            this.props.history.push('/');
        }
    }
    startPlaying = () => {
        if (this.props.cmData.mHide) {
            this.props.cmData.mHide();
        } else {
            this.props.history.push("/sports-hub#" + Utilities.getSelectedSportsForUrl());
        }
    }

    render() {
        const { mShow } = this.props.cmData;
        let spImg = Utilities.getMasterData().hub_icon;
        return (
                    <Modal
                        show={mShow}
                        dialogClassName={"coin-coachmark sh-coachmark " + this.state.ANMTC}
                        className="center-modal coin"
                        animation={false}
                    >
                        <Modal.Header >
                            <a href onClick={this.hideModal} className="modal-close">
                                <i className="icon-close"></i>
                            </a>
                        </Modal.Header>
                        <Modal.Body>
                            <div className="v-container">
                                <LazyImage src={Images.SHUB_COUCHMARK} alt="" className="top-img sports" />
                                <div className="text-c">
                                    <LazyImage src={Images.COIN_LINE} alt="" className="line-img min-line" />
                                    <div className="detail-container">
                                        <p className="title">{AL.VARIETY_GAME}</p>
                                        <p className="desc">{''}</p>
                                        <button onClick={this.startPlaying} className="btn btn-primary btn-earn">{AL.START_PLAYING}</button>
                                    </div>
                                </div>
                            </div>

                            <div className="ring-container">
                                <div className="pulse-view" style={{ animationDelay: "-2s" }}></div>
                                <div className="pulse-view" style={{ animationDelay: "-1s" }}></div>
                                <div className="pulse-view" style={{ animationDelay: "0s" }}></div>
                            </div>
                            <div className="coin-footer">
                                <LazyImage src={spImg ? Utilities.getSettingURL(spImg) : Images.DT_SPORTS_HUB} alt="" />
                            </div>
                        </Modal.Body>
                    </Modal>
        )
    }
}

export default SHCoachMarks;