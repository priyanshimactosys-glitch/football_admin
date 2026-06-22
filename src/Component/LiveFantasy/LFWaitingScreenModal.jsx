import React from 'react';
import { Modal } from 'react-bootstrap';
import  { AL } from "../../helper/AppLabels";
import Images from '../../components/images';
import ls from 'local-storage';
import WSManager from '../../WSHelper/WSManager';
import { Utilities } from '../../Utilities/Utilities';
import { socketConnect } from 'socket.io-react';
import LazyImage from 'LazyImage';
var globalThis = null;


class LFWaitingModal extends React.Component {
    constructor(props, context) {
        super(props, context);
        this.state = {
        };

    }
    componentWillUnmount() {  
        const { socket } = this.props
        socket.off('updateMatchOverStatus')   
    }

    componentDidMount() {
        const { socket } = this.props
        ls.set("isULF", true)
        globalThis = this;

        this._isMounted = true;
        let userId = ls.get('profile').user_id;
        let collection_id = this.props.collection_id ? this.props.collection_id : this.props.OverData.collection_id
            if (WSManager.loggedIn()) {
                socket.emit('JoinMatchLF', { collection_id: collection_id, user_id: userId });
                socket.on('updateMatchOverStatus', (obj) => {
                    if (obj != undefined) {
                        globalThis.gotoLiveMatchOver(obj)

                    }
                })

                socket.on('disconnect', function () {
                    let interval = null
                    let isConnected = null
                    socket.off('updateMatchOverStatus')
                    interval = setInterval(() => {
                        if (isConnected) {
                            clearInterval(interval);
                            interval = null;
                            socket.emit('JoinMatchLF', { collection_id: collection_id, user_id: userId });
                            socket.on('updateMatchOverStatus', (obj) => {
                                if (obj != undefined) {
                                    globalThis.gotoLiveMatchOver(obj)

                                }
                            })
                            return;
                        }
                        isConnected = socket.connected;
                        socket.connect();
                    }, 500)
                });


            }
    }
    gotoLiveMatchOver = (obj)=>{
        if(obj.status == 1){
            this.props.hide(obj.status)
        }
  

    }
    componentWillMount() {
        const { socket } = this.props
        this._isMounted = false;
        socket.off('updateMatchOverStatus')
    }

    render() {

        const { show, hide,OverData,LobyyData } = this.props;
        let match_over = OverData.over ? OverData.over : OverData.overs ? OverData.overs : LobyyData.overs ;

        return (
                    <Modal
                        show={show}
                        dialogClassName="custom-modal waiting-screen"
                        className="center-modal"
                    >
                        <Modal.Header >
                            <div className="over-dtl">
                                <a href className="mdl-back">
                                    <i onClick={()=>hide()} className="icon-left-arrow"></i>
                                </a>
                                {AL.OVER} {match_over} 
                            </div>
                        </Modal.Header>

                        <Modal.Body>
                            <div className="ws-body">
                                <p className="grab-text">{AL.GRAP_TEXT}</p>
                               
                                <div  className="img-sc">
                                    <LazyImage src={Images.LF_WAITING_IMG} alt="" />
                                </div>
                                <div className="tips-sc">
                                    <LazyImage src={Images.BULB} alt="" />
                                    <h5>{AL.TIPS}</h5>
                                    <p>{AL.TIPS_TEXT}</p>
                                </div>
                                <div className="rules-sc">
                                    <h5>{AL.RULES} -</h5>
                                    <div className="lbl">{AL.RULES_DESC_LF.replace('10', Utilities.getMasterData().lf_predict_time)}</div>
                                    <ul>
                                        <li>- {AL.LF_WAITING_SC_TXT1}</li>
                                        <li>- {AL.LF_WAITING_SC_TXT2}</li>
                                        <li>- {AL.LF_WAITING_SC_TXT1}</li>
                                        <li>- {AL.LF_WAITING_SC_TXT2}</li>
                                    </ul>
                                </div>
                            </div>
                        </Modal.Body>
                    </Modal>
        );
    }
}
export default socketConnect(LFWaitingModal)