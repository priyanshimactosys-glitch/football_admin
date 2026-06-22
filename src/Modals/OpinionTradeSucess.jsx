import React from 'react';
import { Modal } from 'react-bootstrap';
import { _Map } from "Utilities/Utilities";
import { Images } from 'OpinionTrade/Lib';
import * as Constants from "helper/Constants";
import LazyImage from 'LazyImage';
import { AppLabels } from 'helper/AppLabels';

export default class OpinionTradeSucess extends React.Component {
  
    render() {

        const { MShow,MHide,isDetails, isResponsive} = this.props;
        return (
                    <Modal
                        show={MShow}
                        dialogClassName="custom-modal rules-scoring-modal modal-dialog-centered header-circular-modal overflow-hidden"
                        bsClass={`${Constants.SELECTED_GAMET == Constants.GameType.OpinionTradeFantasy ? 'op_trade-backdrop' : ''} ${isResponsive ? 'responsive-modal' : 'moduleft-modal'} modal`}
                    >
                        <Modal.Header >
                            <div className="modal-img-wrap">
                                <div className="wrap-icon">
                                    <LazyImage style={{marginTop:'-3px',marginLeft:'-3px'}} alt='' src={Images.ICON_TRADE}/> 
                                </div>
                            </div>
                        </Modal.Header>

                        <Modal.Body className="static-page">
                            <React.Fragment>
                            <div className="webcontainer-inner mt-0">  
                            <div className="page-body rules-scoring-body p-0">
                                    <React.Fragment>
                                       <div className="pick-fantasy-rules-view">
                                            <div className='txt-trade-order'>{AppLabels["Trade Order Placed!"]}</div>
                                            
                                            <div className='txt-trade-desc'>{AppLabels["Check question details to view order status"]}</div>
                                            <div onClick={()=>MHide(true)} className='btn-trade'>
                                                <div className='txt-btn-trade'>{isDetails?AppLabels["Done"]:AppLabels["Go to Question Details"]}</div>
                                            </div>
                                       </div>
                                    </React.Fragment>
                            </div>
                        </div>
                            </React.Fragment>
                        </Modal.Body>
                    </Modal>
        );
    }
}