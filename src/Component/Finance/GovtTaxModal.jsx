import React from 'react'
import { Modal, OverlayTrigger, Tooltip } from "react-bootstrap";
import { isResponsiveModule, Utilities } from 'Utilities/Utilities';
import { Trans } from 'react-i18next';

function GovtTaxModal(props) {
    const { MShow, MHide } = props;

    return (
        <div>
            <Modal
                show={MShow}
                onHide={MHide}
                dialogClassName="custom-modal govt-tax-modal"
                className="center-modal"
                bsClass={`${isResponsiveModule(1) ? 'responsive-modal' : 'moduleft-modal'} modal`}
            >
                <Modal.Header className='govt-tax-header'>
                    <div className='cross-icon-view' onClick={() => MHide()}><i className='icon-close' /></div>
                    <div className='govt-tax-text'><Trans>Govt Tax (GST)</Trans></div>
                </Modal.Header>
                <Modal.Body>
                    <div className='gst-body'>
                        <div className='text-icon-view'>
                            <div>
                                <div className='gst-icon-view'>
                                    <i className='icon-gst-icon-ic' />
                                </div>
                            </div>
                            <div className='gst-text-view'>
                                <Trans
                                    i18nKey="As per the new law, <0>{{- key}}</0> govt. tax (GST) will be applicable at the time if deposit."
                                    defaults="As per the new law, <0>{{- key}}</0> govt. tax (GST) will be applicable at the time if deposit."
                                    values={{
                                        key: Utilities.getMasterData().gst_rate + "%"
                                    }}
                                    components={[]}
                                />
                            </div>

                        </div>
                        <div className='text-icon-view'>
                            <div>
                                <div className='gst-icon-view'>
                                    <i className='icon-icon-tax' />
                                </div>
                            </div>
                            <div className='gst-text-view'><Trans>Taxes on deposits are paid directly to the Government of India and Fantasy has no role in the process.</Trans></div>
                        </div>
                        <div className='got-it-button' onClick={() => MHide()} ><Trans>Okay, Got it</Trans></div>
                    </div>

                </Modal.Body>
            </Modal>
        </div>
    )
}
export default GovtTaxModal
