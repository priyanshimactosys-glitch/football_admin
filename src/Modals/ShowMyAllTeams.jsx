import React from 'react';
import {  Modal } from 'react-bootstrap';
import  { AppLabels } from "../helper/AppLabels";
import { _Map } from '../Utilities/Utilities';

export default class ShowMyAllTeams extends React.Component {
    constructor(props, context) {
        super(props, context);
        this.state = {
            
        };
    }

    render() {

        const { show, hide,data, isResponsive } = this.props;
        return (
                    <Modal
                        show={show}
                        onHide={hide}
                        dialogClassName="custom-modal thank-you-modal my-team-modal" 
                        className="center-modal"
                        backdropClassName="transparent-backdrop"
                        bsClass={`${isResponsive ? 'responsive-modal' : ''} modal`}
                    >
                        <form>
                            <Modal.Body>
                                <div className="my-teams-section">
                                    <div className="heading">{AppLabels.MYTEAMS}</div>
                                    {
                                        _Map(data,(item,idx)=>{
                                            return(
                                                <div>{item.team_name}</div>
                                            )
                                        })
                                    }
                                </div>
                            </Modal.Body>
                        </form>
                    </Modal>
        );
    }
}