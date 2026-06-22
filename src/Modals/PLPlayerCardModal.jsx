import React, { Component } from 'react';
import { Modal } from 'react-bootstrap';
import CustomLoader from '../helper/CustomLoader';

class PLPlayerCardModal extends Component {
    constructor(props) {
        super(props)
        this.state = {
            showLoader: true
        }
    }
    
    hideSpinner=()=>{
        this.setState({
            showLoader: false,
            showFullscreen : true,
            showUrlName: false
        })
    }
   

    render() {
        const { mShow, mHide , UrlData} = this.props;
        const { showLoader } = this.state;
        return (
                    <Modal
                        show={mShow}
                        onHide={mHide}
                        dialogClassName="custom-modal view-proof-modal source-url-modal"
                        className={"url-modal url-full-modal" 
                        }
                    >
                        <a 
                            href
                            className="modal-close pl-close"
                            onClick={mHide}>
                            <i className="icon-close"></i>
                        </a>
                        {
                            showLoader &&
                            <CustomLoader />
                        }
                        <iframe load title='cricjam' class="iframe-source" src={UrlData} onLoad={()=>this.hideSpinner()}></iframe>

                    </Modal>
        )
    }
}

export default PLPlayerCardModal;


