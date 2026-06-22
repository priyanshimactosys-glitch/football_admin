import React from 'react';
import { Checkbox, FormGroup, Modal } from 'react-bootstrap';
import { _Map, isResponsiveModule } from "Utilities/Utilities";
import  { AL } from "helper/AppLabels";
import Images from 'components/images';
import LazyImage from 'LazyImage';


export default class BenchIntroModal extends React.Component {
    constructor(props, context) {
        super(props, context);
        this.state = {

        };

    }

    render() {
        const { MShow, MHide,notNow, isResponsive} = this.props;
        return (
                    <Modal
                        show={MShow}
                        onHide={MHide}
                        dialogClassName="custom-modal bench-intro-modal ad-backup-modal"
                        className="center-modal"
                        bsClass={`${isResponsive ? 'responsive-modal' : ''} modal`}
                    >
                        <div className={`close-container ${isResponsiveModule(1)}`} onClick={()=>{MHide()}}>
                         <i className='icon-close'/>
                        </div>
                        <Modal.Body>
                            <div className="header-sec">
                                <LazyImage src={Images.BACKUP_NEW_IMAGE} alt=""/>
                            </div>
                            <div className="text-sec">
                                <div className="intro-heading">{AL.BENCH_INTRO_UPDATED}</div>
                                <div className="intro-desc">{AL.AD_BACKUP_PLAYER_DESC}</div>
                                <div className="text-center">
                                    <a href className="btn btn-rounded btn-primary btn-block" onClick={MHide}>{AL.ADD_BACKUP}</a>
                                </div>
                                <div className="dont-show">
                                  <div className='not-now' onClick={()=>{notNow()}}>{AL.NOT_NOW}</div>
                                </div>
                            </div>
                        </Modal.Body>
                    </Modal>
        );
    }
}