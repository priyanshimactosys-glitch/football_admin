import React from 'react';
import { Modal } from 'react-bootstrap';
import Images from '../../components/images';
import  { AL } from "../../helper/AppLabels";
import { isResponsiveModule, Utilities } from '../../Utilities/Utilities';
import LazyImage from 'LazyImage';

export default class BecomeAffiliateNew extends React.Component {
    constructor(props, context) {
        super(props, context);
        this.state = {
            posting: false
        };
    }

    earnMore = () => {
        this.props.preData.goToEarnMoreScr();
    }

    render() {
        const { mShow, mHide, showGoBack } = this.props.preData;
        return (
                    <Modal
                        show={mShow}
                        onHide={mHide}
                        dialogClassName="custom-bg-modal custom-modal header-circular-modal affliate overflow-hidden nw-hcmodal"
                        className="center-modal custom-bg-modal-dialog"
                        bsClass={`${isResponsiveModule(1) ? 'responsive-modal' : 'moduleft-modal'} modal`}
                    >
                        <a href className="close-header" onClick={() => mHide()} ><i className="icon-close"></i></a>
                        <Modal.Header style={{ paddingTop: 55 }} >
                            <div className="modal-img-wrap">
                                <div className="wrap with-img">
                                    <LazyImage src={Images.EMOJI_POPUP_TOP} alt="" />
                                </div>
                            </div>
                            {AL.AFFILIATE_TUP_HEAD_TXT}
                        </Modal.Header>

                        <Modal.Body>
                            <div style={{ marginBottom: 12 }} className="text-cont">{AL.AFFILIATE_TUP_TXT1}</div>
                            <div style={{ marginBottom: 12 }} className="text-cont">{AL.AFFILIATE_TUP_TXT2}</div>
                            <div style={{ marginBottom: 12 }} className="text-cont">{AL.AFFILIATE_TUP_TXT3}</div>
                            {Utilities.getMasterData().a_coin == "1" ?
                                (<div onClick={() => this.earnMore()} className={'join-now text-uppercase'}>{showGoBack ? 'GO Back' : AL.EARN_MORE}</div>) : (<div style={{ marginBottom: 12 }} className="text-cont">Thankyou</div>)
                            }
                            <div style={{ height: 230 }} className="MBtmImgSec">
                                <LazyImage src={Images.COINS_BAG_IMG} alt="" />
                            </div>
                        </Modal.Body>

                    </Modal>
        );
    }
}