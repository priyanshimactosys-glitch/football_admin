import React from 'react';
import { Modal } from 'react-bootstrap';
import WSManager from '../WSHelper/WSManager';
import { _isEmpty } from '../Utilities/Utilities';
import ls from 'local-storage';
import { PropsLobby } from 'Component/PropsFantasy';


class AddPlayerProps extends React.Component {
    constructor(props, context) {
        super(props, context);
        this.state = {
            showModal: false,
            showScratchWin: false,
            ActiveScratch: WSManager.getActiveScratch(),
            isH2Hmessage: WSManager.getH2hMessage(),
            isProps: this.props.isProps ? this.props.isProps : ls.get('isProps')
        };
    }

    componentDidMount() {
        if (this.state.ActiveScratch && this.state.ActiveScratch.contest_id && this.state.ActiveScratch.is_scratchwin) {
            this.setState({
                showScratchWin: true
            })
        } else {
            this.setState({
                showModal: this.props.PlayerModalShow
            })
        }
    }

    hideScratchModal = () => {
        this.setState({
            showScratchWin: false,
        })
        setTimeout(() => {
            this.setState({
                showModal: true
            })
        }, 200);
    }

    render() {

        const {  setUpdatedData,user_team_id = false, selectIdxPayout,isResponsive, isChildModal} = this.props;
        return (
                        <Modal
                            show={this.props.PlayerModalShow}
                            dialogClassName="custom-modal player-modal-add"
                            className="center-modal"
                            bsClass={`${isChildModal ? 'is_child' : ''} ${isResponsive ? 'responsive-modal ' : ''} modal`}
                        >
                            <Modal.Header closeButton onHide={this.props.PlayerModalHide}>
                                    <div className='player-add-container'>
                                        <div className="header-add-player">Add Players</div>
                                        <div className='body-view'>
                                            {
                                                (user_team_id && this.props.team_details) &&
                                                    <PropsLobby setUpdatedData={(data)=>setUpdatedData(data)} selectIdxPayout={selectIdxPayout} is_contest_modal={this.props.is_contest_modal} is_add_screen={true} user_team_id={user_team_id} team_details={this.props.team_details}/>
                                            }
                                        </div>
                                    </div>  
                            </Modal.Header>
                          
                        </Modal>
        );
    }
}
AddPlayerProps.defaultProps = {
    isResponsive: false
}
export default AddPlayerProps;