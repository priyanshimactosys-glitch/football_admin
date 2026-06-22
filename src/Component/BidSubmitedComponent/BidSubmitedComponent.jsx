import React, { useEffect, useState } from "react";
import Lottie from "lottie-react";
import animationData from "./animlot.json";
import { Trans } from "react-i18next";
const BidSubmitedComponent = ({isShow,fullW}) => {
     const [showView, setShowView] = useState(isShow);  
     useEffect (()=>{
       setShowView(isShow);
      },[isShow])
      if(!showView)
        return <></>;
    return <div className={`bid-submited-view ${fullW?'full-w':''}`}>
        <div style={{ width: 150, height: 150 }}>
            <Lottie animationData={animationData} loop={true} />
        </div>
        <span className="title-text"><Trans>Bid Submitted</Trans>!</span>
    </div>
}
export default BidSubmitedComponent