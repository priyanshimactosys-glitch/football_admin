import React from 'react';
import { Modal } from 'react-bootstrap';
import  { AppLabels } from "helper/AppLabels";
import Images from "components/images";
import ls from 'local-storage';
import SanitizeInnerHTML from 'SanitizeInnerHTML';
import LazyImage from 'LazyImage';
import { isResponsiveModule } from 'Utilities/Utilities';


export default class GuruRosterDetailModal extends React.Component {
    constructor(props, context) {
        super(props, context);
        this.state = {
            isCheckBoxSelected:false
        };
    }

    isCheckBoxSelected=()=>{
        let ischeckBox = !this.state.isCheckBoxSelected ? true: false
        this.setState({
            isCheckBoxSelected: ischeckBox
        })
    }
    okaylistner =()=>{
        if(this.state.isCheckBoxSelected){
            ls.set('guruRosterCheck', 1)

        }
        else{
            ls.set('guruRosterCheck', 0) 
        }
        this.props.IsGuruRosterModalUpHide()
    }
  
    renderTagMessage = rowData => {
        let msg= rowData
        if (msg.includes('A.I')) {
            msg = msg.replace("A.I", '<span style={{"color":"#FA274E"}} className="highlighted-text">' + 'A.I' + '</span>');
            msg = msg.replace("BEST TEAM", '<span style={{"color":"#FA274E"}} className="highlighted-text">' + 'BEST TEAM' + '</span>');

        }

        return msg
    }
   
    render() {
        const {
           
        } = this.state;

           return (
                    <Modal
                        show={this.props.IsGuruRosterModalShow}
                        onHide={this.props.IsGuruRosterModalUpHide}
                        dialogClassName="custom-modal guru-you-modal"
                        className="center-modal"
                        bsClass={`${isResponsiveModule() ? 'responsive-modal' : ''} modal`}
                    >
                     

                        <Modal.Body>
                               <div className="roster-modal-info">
                                   <SanitizeInnerHTML {...{ __html: this.renderTagMessage(AppLabels.AI_HELP_MESSAGE) || '--', Element: 'p' }} />
                                   <div className='main-container-popup'>
                                       <div className='lock-player-container'>
                                           <div className='img-lock-inner'>
                                               <LazyImage className='img-lock' src={Images.LOCK_PLAYER} alt=''/>
                                           </div>
                                           <div className='text-lock-inner'>
                                               <div className='lock-player'>
                                                   {AppLabels.LOCK_PLAYER_TITLE}
                                               </div>
                                               <div className='lock-those-players'>{AppLabels.LOCK_PLAYER_TITLE_DESCRIPTION}</div>

                                           </div>

                                       </div>
                                       <div className='remove-player-container'>

                                           <div className='text-remove-inner'>
                                               <div className='remove-player'>
                                                   {AppLabels.REMOVE_PLAYER_TITLE}
                                               </div>
                                               <div className='remove-those-players'>{AppLabels.REMOVE_PLAYER_TITLE_DESCRIPTION}</div>

                                           </div>
                                           <div className='img-remove-inner'>
                                               <LazyImage className='img-remove' src={Images.REMOVE_PLAYER_ROSTER} alt=''/>
                                           </div>

                                       </div>
                                       <div className='genrate-team-container'>
                                           <div className='img-genrate-team-inner'>
                                               <LazyImage className='img-genrate-team' src={Images.GENRATE_TEAM} alt=''/>

                                           </div>
                                           <div className='text-genrate-team-inner'>
                                               <div className='genrate-team-player'>
                                                   {AppLabels.GENRATE_PLAYER_TITLE}
                                               </div>
                                               <div className='genrate-team-those-players'>{AppLabels.GENRATE_PLAYER_TITLE_DESCRIPTION}</div>

                                           </div>

                                       </div>
                                       <div onClick={()=> this.okaylistner()} className='okay-btn'>{AppLabels.OKAY}</div>
                                       <div className='dont-show-container'>
                                           <div onClick={()=>this.isCheckBoxSelected()} className={'check-btn'+ (this.state.isCheckBoxSelected ? ' active':'')}></div>
                                           <div className='dont-show-this-again'>{AppLabels.DONT_SHOW_THIS_AGAIN}</div>


                                       </div>

                                       
                                   </div>



                               </div>



                        </Modal.Body>
                        <Modal.Footer className='custom-modal-footer dual-btn-footer'>
                            
                        </Modal.Footer>
                    </Modal>
        );
    }
}