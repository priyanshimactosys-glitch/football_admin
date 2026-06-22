import React from "react";
import { Images } from "OpinionTrade/Lib";
import { Trans } from "react-i18next";
import LazyImage from "LazyImage";
const EmptyScreen = ({title,toggle=true,btnTitle='',actionBtn, desc}) => {
    return (
        <>
           <div className="empty-container empty-ot-main">
                <LazyImage alt="" className="ot-empty-img" src={Images.BG_EMPTY}/>
                <div className="ot-empty-col-rt">
                    <div className="span-txt-medium"><Trans>Nothing to see here... yet</Trans></div>
                    <div className="span-txt-small"><Trans>{desc?desc:'Your active trades will appear here'}</Trans></div>
                </div>
                {
                    !toggle &&
                        <div onClick={()=>actionBtn('')} className="view-btn">
                            <div className="span-btn-text">{btnTitle}</div>
                        </div>
                }
           </div>
        </>
    ) 
};
export default EmptyScreen;
