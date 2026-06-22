import React from 'react';
import { Modal } from 'react-bootstrap';
import * as AppLabels from "../../helper/AppLabels";
import { MyContext } from '../../InitialSetup/MyProvider';

export default class AlertPickAction extends React.Component {
    constructor(props, context) {
        super(props, context);
        this.state = {
        };

    }

    componentDidMount() {
    }

    render() {

        const { isShow, isHide, message, Action,isFrom,itemIndex, pickUID, pickData } = this.props;

        return (
            <MyContext.Consumer>
                {(context) => (
                    <Modal
                        show={isShow}
                        dialogClassName="custom-modal thank-you-modal confirmation-modal confirmation-modal-contestlist pick-confirm-alert"
                        className="center-modal"
                    //dialogClassName="custom-modal thank-you-modal confirmation-modal"
                    >
                        <Modal.Body>
                            <React.Fragment>
                                {/* <div className='devider-line'></div> */}
                                <div className="my-alert-message-text">
                                    <span>{message}</span>
                                </div>
                                <div className="footer-actn-btn">
                                    <a className='my-alert-button-text' onClick={() => Action(itemIndex,pickUID, pickData)}>{AppLabels.YES}</a>
                                    <a className='my-alert-button-text' onClick={() => isHide()}>{AppLabels.NO}</a>
                                </div>
                            </React.Fragment>
                        </Modal.Body>
                    </Modal>

                )}
            </MyContext.Consumer>
        );
    }
}