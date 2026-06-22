import React from 'react';
import { Modal } from 'react-bootstrap';
import Images from '../../components/images';
import  { AL } from "../../helper/AppLabels";
import { isResponsiveModule } from '../../Utilities/Utilities';
import LazyImage from 'LazyImage';

export default class ExperiencePointsIntroModal extends React.Component {
    constructor(props, context) {
        super(props, context);
        this.state = {
        };
    }


    render() {
        const { showM,hideM } = this.props;
        return (
                    <Modal
                    show={showM}
                    onHide={hideM}
                    dialogClassName="custom-modal xresponsible-gaming-into xp-module-intro"
                    className="center-modal"
                    bsClass={`${isResponsiveModule() ? 'responsive-modal' : ''} modal`}
                >
                    <Modal.Header className="xp-intro-header">
                        <div className="xp-intro-header-img">
                            <LazyImage src={Images.EARN_XPPOINTS} alt="" />
                        </div>
                        {/* <LazyImage src={Images.INTRODUCING_IMG} alt="" style={{maxHeight: 20}} /> */}
                        <h1>{AL.XPERIENCE_POINTS}</h1>
                        <p>{AL.XPERIENCE_POINTS_SUB_HEADING}</p>
                        <i className="icon-close" onClick={()=>this.props.hideM()}></i>   
                    </Modal.Header>

                    <Modal.Body>
                        <React.Fragment>
                        <div className="webcontainer-inner mt-0">  
                            <ul className="intro-xp-point-list">
                                <li>
                                    <span className="xp-list-img-prev"><LazyImage src={Images.EARN_XPPOINTS} alt="" className="star-img" /></span>
                                    <span className="xp-list-txt">{AL.XP_POINT_STEP1}</span>
                                </li>
                                <li>
                                    <span className="xp-list-img-prev"><LazyImage src={Images.EARN_LEVEL} alt="" /></span>
                                    <span className="xp-list-txt">{AL.XP_POINT_STEP2}</span>
                                </li>
                                <li>
                                    <span className="xp-list-img-prev"><LazyImage src={Images.INCREASEL_EVEL} alt="" /></span>
                                    <span className="xp-list-txt">{AL.XP_POINT_STEP3}</span>
                                </li>
                                <li>
                                    <span className="xp-list-img-prev"><LazyImage src={Images.XP_LEVEL} alt="" /></span>
                                    <span className="xp-list-txt">{AL.XP_POINT_STEP4}</span>
                                </li>
                            </ul>
                        </div>
                        </React.Fragment>
                    </Modal.Body>
                    <Modal.Footer>
                        
                    </Modal.Footer>
                    </Modal>
        );
    }
}