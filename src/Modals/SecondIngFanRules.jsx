import React from 'react';
import { Modal } from 'react-bootstrap';
import Images from '../components/images';
import  { AL } from "../helper/AppLabels";
import { _Map, isResponsiveModule } from '../Utilities/Utilities';
import LazyImage from 'LazyImage';


export default class SecondIngFanRules extends React.Component {
   constructor(props, context) {
      super(props, context);
      this.state = {
         htpText: [
            {
               htp_text: AL.HTP_SECOND_INNING_NEW1
            },
            {
               htp_text: AL.HTP_SECOND_INNING_NEW2
            }
         ],
         rulesText: [
            {
               rules_text: AL.RULES_SECOND_INNING_NEW1
            },
            {
               rules_text: AL.RULES_SECOND_INNING_NEW2
            },
            {
               rules_text: AL.RULES_SECOND_INNING_NEW3
            },
            {
               rules_text: AL.RULES_SECOND_INNING_NEW4
            },
            {
               rules_text: AL.RULES_SECOND_INNING_NEW5
            }
         ]

      };

   }


   render() {

      const { mShow, mHide, isResponsive } = this.props;
      const { htpText,rulesText } = this.state;

      return (
               <Modal
                  show={mShow}
                  onHide={mHide}
                  bsSize="large"
                  dialogClassName={`sec-ing-htp ${isResponsiveModule(1)}`}
                  className=""
                  bsClass={`${isResponsive ? 'responsive-modal' : ''} modal`}
               >
                  <Modal.Body>
                     <div className="sec-ing-htp-view scnd-ing-modal">
                        <div className='sec-ing-header'>
                           <div />
                           <div className='sec-ing-text'>{AL.INNING_FANTASY_RULES}</div>
                           <div> <i onClick={mHide} className="icon-close"></i></div>
                        </div>
                        {/* <div className="create-new-fan-view">{AL.FANTASY_RULES_CHANGE}</div>
                        <div className="htp-view">
                           <div className='htp-text'><LazyImage src={Images.TROPHY_IMG_SECOND} alt=""/> {AL.HOW_TO_PLAY}</div>
                           <ul className='second-inning-rules-view'>
                              {
                                 _Map(htpText, (item, idx) => {
                                    return <>
                                       <li key={idx}>{item.htp_text}</li>
                                    </>
                                 })
                              }
                           </ul>
                        </div>
                        <div className="htp-view rules-view">
                           <div className='htp-text'><LazyImage src={Images.FILE_IMG_SECOND} alt=""/> {AL.RULES}</div>
                           <ul className='second-inning-rules-view mb30'>
                           {
                                 _Map(rulesText, (item, idx) => {
                                    return <>
                                       <li key={idx}>{item.rules_text}</li>
                                    </>
                                 })
                              }
                           </ul>
                        </div> */}
                        <img src={Images.SECOND_INN_FLASH} alt="Flash" className="main-icon" />
                       <h2 className="modal-title">{AL.HOW_TO_PLAY_2ND_INNING}</h2>

                  <div className="steps-container">
                     <div className="step-item">
                        <div className="step-icon-wrapper">                           
                           <div className='step-icon-circle'>
                              <img src={Images.LIVE_CIRCLE_IMG} className="step-icon" alt="Live" />
                           </div>
                           <div className="vertical-line"></div>
                        </div>
                        <div className="step-content">
                           <div className="step-title">{AL.JOIN_2ND_INNING}</div>
                           <div className="step-desc">{AL.SELECT_MATCH}</div>
                        </div>
                     </div>

                     <div className="step-item">
                        <div className="step-icon-wrapper">                           
                           <div className='step-icon-circle'>
                              <img src={Images.TSHIRT_CIRCLE_IMG} className="step-icon" alt="Team" />
                           </div>
                           <div className="vertical-line"></div>
                        </div>
                        <div className="step-content">
                           <div className="step-title">{AL.CREATE_OR_EDIT_TEAM}</div>
                           <div className="step-desc">{AL.SELECT_PLAYERS}</div>
                        </div>
                     </div>

                     <div className="step-item">
                        <div className="step-icon-wrapper">                           
                           <div className='step-icon-circle'>
                              <img src={Images.STAR_123_IMG} className="step-icon" alt="Performers" />
                           </div>
                        </div>
                        <div className="step-content">
                           <div className="step-title">{AL.SECOND_INNING_PERFORMERS_WIN}</div>
                           <div className="step-desc">{AL.WIN_IF_PLAYERS_PERFORM}</div>
                        </div>
                     </div>
                  </div>
                  {/* <div className="footer-note">
                     See 2nd Inning Fantasy <a href="#" className="rules-link">Rules</a>
                  </div> */}
                     </div>
                  </Modal.Body>
               </Modal>
      );
   }
}