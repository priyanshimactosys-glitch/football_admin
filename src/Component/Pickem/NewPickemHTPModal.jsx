import React from 'react';
import { Modal, Button, Label } from 'react-bootstrap';
import Images from '../../components/images';
import { MyContext } from '../../InitialSetup/MyProvider';
import * as AppLabels from "../../helper/AppLabels";
import { DARK_THEME_ENABLE } from '../../helper/Constants';

export default class NewPIckemHTPModal extends React.Component {
    constructor(props, context) {
        super(props, context);
        this.state = {
        };
    }

    render() {
        const { show, hide } = this.props.ModalData;
        return (
            <MyContext.Consumer>
                {(context) => (
                    <div>
                        <Modal 
                                show={show} 
                                onHide={() => hide()} 
                                bsSize="large" 
                                dialogClassName="hall-of_fame-modal pickem-htp-modal" 
                                className=""
                            >
                            <Modal.Header closeButton>
                            </Modal.Header>
                            <Modal.Body>

                                <div >
                                    <div>
                                        <div>
                                            <Label className='how-to_play_label'>{AppLabels.PICKEM} </Label>
                                            <div className="h2-htp-text">{AppLabels.HOW_TO_PLAY}? </div>
                                        </div>
                                    </div>
                                    <div className="htp-step-section" >
                                        <div className="box-sec">
                                            <div className="border-box-sec"></div>
                                            <div className="box-sec-inner"></div>
                                            <div className='text-blue'>
                                                {AppLabels.PICKEM_HTP_LABEL1}
                                            </div>
                                            <div className='create-your-team-and'>
                                                {AppLabels.PICKEM_HTP_MSG1}
                                            </div>
                                            <img alt="PICKEM HTP 1" src={DARK_THEME_ENABLE ? Images.DT_PICKEM_HTP1 : Images.PICKEM_HTP1} className='ic1'></img>
                                        </div>
                                        <div className="box-sec right">
                                            <div className="border-box-sec"></div>
                                            <div className="box-sec-inner"></div>
                                            <div className='text-blue'>
                                                {AppLabels.PICKEM_HTP_LABEL2}
                                            </div>
                                            <div className='create-your-team-and'>
                                                {AppLabels.PICKEM_HTP_MSG2}
                                            </div>
                                            <img alt="PICKEM HTP 2" src={DARK_THEME_ENABLE ? Images.DT_PICKEM_HTP2 : Images.PICKEM_HTP2} className='ic2'></img>
                                        </div>
                                        <div className="box-sec">
                                            <div className="border-box-sec"></div>
                                            <div className="box-sec-inner"></div>
                                            <div className='text-blue'>
                                                {AppLabels.PICKEM_HTP_LABEL3}
                                            </div>
                                            <div className='create-your-team-and'>
                                                {AppLabels.PICKEM_HTP_MSG3}
                                            </div>
                                            <img alt="PICKEM HTP 3" src={DARK_THEME_ENABLE ? Images.DT_PICKEM_HTP3 : Images.PICKEM_HTP3} className='ic3'></img>
                                        </div>
                                        {/* <div className='parallelogram-outer-white'>
                                            <div className='parallelogram-outer-full-white'>
                                                <div className='plan-bg'>
                                                    <Label className='text-blue right-s'>{AppLabels.PICKEM_HTP_LABEL1}</Label><br></br>
                                                </div>
                                                <div style={{ marginTop: '12px' }} className='plan-bg'>
                                                    <Label className='create-your-team-and'>{AppLabels.PICKEM_HTP_MSG1}</Label><br></br>
                                                </div>
                                            </div>
                                            <img alt="PICKEM HTP 1" src={DARK_THEME_ENABLE ? Images.DT_PICKEM_HTP1 : Images.PICKEM_HTP1} className='ic1'></img>
                                        </div>
                                        <div className='parallelogram-outer-r-white'>
                                            <img alt="PICKEM HTP 2" src={DARK_THEME_ENABLE ? Images.DT_PICKEM_HTP2 : Images.PICKEM_HTP2} className='ic2'></img>
                                            <div className='parallelogram-outer-r-full-white'>

                                                <div className='parallelogram-outer-full-white'>
                                                    <div className='plan-bg-r'>
                                                        <Label className='text-blue left-s'>{AppLabels.PICKEM_HTP_LABEL2}</Label><br></br>
                                                    </div>
                                                    <div style={{ marginTop: '12px' }} className='plan-bg-r'>
                                                        <Label className='create-your-team-and'>{AppLabels.PICKEM_HTP_MSG2}</Label><br></br>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className='parallelogram-outer-white'>
                                            <img alt="PICKEM HTP 3" src={DARK_THEME_ENABLE ? Images.DT_PICKEM_HTP3 : Images.PICKEM_HTP3} className='ic3'></img>
                                            <div className='parallelogram-outer-full-white'>
                                                <div className='plan-bg shift-left'>
                                                    <Label className='text-blue right-s'>{AppLabels.PICKEM_HTP_LABEL3}</Label><br></br>
                                                </div>
                                                <div style={{ marginTop: '20px' }} className='plan-bg'>
                                                    <Label className='create-your-team-and'>{AppLabels.PICKEM_HTP_MSG3}</Label><br></br>
                                                </div>

                                            </div>
                                        </div> */}
                                    </div>
                                </div>
                                <Button onClick={() => hide()} className="btn-block btn-primary button-footer-modal btn btn-default"> {AppLabels.GOT_IT}</Button>

                            </Modal.Body>
                        </Modal>

                    </div>
                )}
            </MyContext.Consumer>
        );
    }
}