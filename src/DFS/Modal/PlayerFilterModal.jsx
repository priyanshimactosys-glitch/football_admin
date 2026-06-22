import React, { useEffect, useState } from "react";
import { Modal } from 'react-bootstrap';
import { isResponsiveModule } from "Utilities/Utilities";
import FilterEnhancedWrapper from "./FilterEnhancedWrapper";
import { AppLabels } from "helper/AppLabels";

const PlayerFilterModal = (props) => {
    const { filterOptions, aplyFilter, closeModals, isShowPlayerFilterModal, masterData } = props;
    const [activeId, setActiveId ] = useState(props.selectSortID.id);
    return (
        <Modal
            show={isShowPlayerFilterModal}
            className={`inactive-modal gps player-filter-modal player-filter-modala-responsive ${isResponsiveModule() ? "modal-filter-responsive" : ""}`}
            style={{ zIndex: 2000, background: 'none' }}
            onHide={closeModals}
            bsClass={`${isResponsiveModule() ? 'responsive-modal' : ''} modal`}
        >
            <Modal.Header>
                <div className="fil-head">
                    <div onClick={() => {closeModals()}}><i className="icon-close" ></i></div>
                    <span className="header-title">{AppLabels.PLAYER_STATS}</span>
                </div>
            </Modal.Header>
            <Modal.Body>
                {
                    filterOptions.map((parentItem) => {
                        if(!parentItem.isShow){
                            return <></>
                        }
                        return <div class='section-item-wrapper'>
                            <span className="section-title">{parentItem.title}</span>
                            {parentItem.list.map((item) => {
                                if(!item.isShow){
                                    return <></>
                                }
                                return (
                                    <div className="wrap" onClick={() => {setActiveId(item.id);aplyFilter(item)}}>
                                        <div><span className="names">{item.name}</span>{item.short && <span className="sub-name">{item.short}</span>}</div>
                                        <div className={`circle ${activeId== item.id ? 'active' : ''}`}>
                                            <i className='icon-tick-ic'></i>
                                        </div>
                                    </div>
                                )
                            })
                            }
                        </div>
                    })
                }

            </Modal.Body>
        </Modal>
    )
}

export default FilterEnhancedWrapper(PlayerFilterModal);