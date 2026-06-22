import React from "react";
import  { AppLabels } from "../../helper/AppLabels";
import { isDateTimePast, isResponsiveModule } from "Utilities/Utilities";
import * as Constants from "../../helper/Constants";
import { AppSelectedSport} from '../../helper/Constants';
import { SportsIDs } from '../../JsonFiles';
 
 const HeaderStatusComponent = ({HeaderOption}) => {
   
    return (
        <div className={`new-sts ${isResponsiveModule(1)} ${(AppSelectedSport == SportsIDs.MOTORSPORTS || AppSelectedSport == SportsIDs.golf) ?'golf-mtr-hdr':''}`}>
            {HeaderOption.statusLeaderBoard &&
                <span className={"header-action" }>
                    {HeaderOption.statusLeaderBoard === Constants.CONTEST_LIVE &&
                        <span className={"live-indicator"} />
                    }
                    
                    <span className={`status-text ${HeaderOption.statusLeaderBoard !== Constants.CONTEST_LIVE ? 'live' : 'com-sts'}`}>
                        {HeaderOption.statusLeaderBoard === Constants.CONTEST_LIVE ? AppLabels.LIVE : AppLabels.COMPLETED}
                    </span>
                </span>
            }

            {HeaderOption.statusLQLB &&
                <span className={"header-action"}>
                    {HeaderOption.statusLQLB === Constants.CONTEST_LIVE &&
                        <span className={"live-indicator"} />
                    }
                    <span className={`status-text ${HeaderOption.statusLeaderBoard !== Constants.CONTEST_LIVE ? 'live' : 'com-sts'}`}>
                        {HeaderOption.statusLQLB === Constants.CONTEST_LIVE ? AppLabels.LIVE : AppLabels.COMPLETED}
                    </span>
                </span>
            }

            {HeaderOption.status &&
                   
                    <span className={`${HeaderOption.status == Constants.CONTEST_LIVE ? 'live com-sts' : 'com-sts'}`}>
                    {HeaderOption.status === Constants.CONTEST_LIVE &&
                        <span className={"live-indicator"} />
                    } {HeaderOption.status === Constants.CONTEST_LIVE ? AppLabels.LIVE : AppLabels.COMPLETED}
                    </span>
                
            }

            {HeaderOption.statusAll &&
                <span className={"header-action"}>
                    {HeaderOption.statusAll === Constants.CONTEST_LIVE &&
                        <span className={"live-indicator" } />
                    }
                    <span className={`status-text ${HeaderOption.statusLeaderBoard !== Constants.CONTEST_LIVE ? 'live' : 'com-sts'}`}>
                        {HeaderOption.statusAll === Constants.CONTEST_LIVE ? AppLabels.LIVE : HeaderOption.statusAll === Constants.CONTEST_COMPLETED ? AppLabels.COMPLETED : AppLabels.UPCOMING}
                    </span>
                </span>
            }

            {HeaderOption.tourData && HeaderOption.tourData !== '' &&
                <div className="center-container tour-hdr">
                    <div className="cont-date">
                        {HeaderOption.tourData.status === 3 || HeaderOption.tourData.status === 2 ?
                            <span className="comp-sec">{AppLabels.COMPLETED}</span> :
                            <>
                                {isDateTimePast(HeaderOption.tourData.start_date) ?
                                    <span className="live-sec"><span></span> {AppLabels.LIVE}</span> :
                                    null
                                }
                            </>
                        }
                    </div>
                </div>
            }
        </div>
    );
};


export default HeaderStatusComponent