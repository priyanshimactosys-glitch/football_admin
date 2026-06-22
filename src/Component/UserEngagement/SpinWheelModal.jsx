import React from 'react';
import { Modal } from 'react-bootstrap';
import Images from '../../components/images';
import  { AL } from "../../helper/AppLabels";
import { isResponsiveModule } from '../../Utilities/Utilities';
import LazyImage from 'LazyImage';

export default class SpinWheel extends React.Component {
    constructor(props, context) {
        super(props, context);
        this.state = {
        };

    }

    render() { 
        const { isShow, isHide } = this.props;
        return (
                    <Modal
                        show={isShow}
                        onHide={isHide}
                        dialogClassName="custom-bg-modal custom-modal header-circular-modal overflow-hidden sw-modal nw-hcmodal"
                        className="center-modal custom-bg-modal-dialog"
                        bsClass={`${isResponsiveModule() ? 'responsive-modal' : ''} modal`}
                    >
                        <a href className="close-header" onClick={isHide}><i className="icon-close"></i></a>
                        <Modal.Header >
                            <div className="modal-img-wrap">
                                <div className="wrap with-img">
                                    <LazyImage src={Images.SPIN_IC} alt="" /> 
                                </div>
                            </div>
                            {AL.WOW}!
                        </Modal.Header>

                        <Modal.Body>
                            <div className="text-cont">{AL.PLAYED_ALL_SPIN}</div>
                            <div className="text-cont">{AL.TOMORROW_MORE_RWD}</div>
                            <div className="MBtmImgSec">
                                <LazyImage src={Images.SPIN_BIGGER} alt="" />
                            </div>
                        </Modal.Body>
                    </Modal>
        );
    }
}