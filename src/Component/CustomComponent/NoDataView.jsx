import LazyImage from 'LazyImage';
import React from 'react';
class NoDataView extends React.Component {
    render() {
        let { CENTER_IMAGE, MESSAGE_1, MESSAGE_2, MESSAGE_3, BUTTON_TEXT, onClick, BUTTON_TEXT_2, onClick_2, CLASS, isWeek } = this.props;
        return (
            <div className={`no-data-container  + (CLASS || '') ${isWeek ? " no-data-container-week" : ""}`}> 
                <div className="no-data-view-new">
                    <LazyImage alt="" className="" src={CENTER_IMAGE} />
                </div>
                 <div className='no-data-view-text'>
                {
                    MESSAGE_1 &&
                    <h3>{MESSAGE_1}</h3>
                }
                {
                    MESSAGE_3 &&
                    <p>{MESSAGE_3}</p>
                }
                {
                    MESSAGE_2 &&
                    <h2>{MESSAGE_2}</h2>
                }
                </div>
                {
                    BUTTON_TEXT && onClick &&
                    <div onClick={() => onClick()} className="no-data-button mt30">
                        <span>{BUTTON_TEXT}</span>
                    </div>
                }
                {
                    BUTTON_TEXT_2 && onClick_2 &&
                    <div onClick={() => onClick_2()} className="no-data-button mt15">
                        <span>{BUTTON_TEXT_2}</span>
                    </div>
                }
            </div>
        );
    }
}

export default NoDataView;