import React from 'react';
import LazyImage from 'LazyImage';
import Images from 'components/images';
import * as Constants from "helper/Constants";
import { SportsIDs } from "JsonFiles";
import { Trans } from 'react-i18next';

const NoDataView = ({  MESSAGE_1, BUTTON_TEXT, onClick, BUTTON_TEXT_2, onClick_2 }) => {
    return (
        <div className={`no-data-container-dfs no-data-container `}> 
            <div className="no-image-container">
            <div className="no-data-view-new">
                <LazyImage alt="" className="" src={Images.MY_CONTEST_NODATA_IMG} />
            </div>
            <div className="sports-image">
                <LazyImage alt="" className="" src={
                    Constants.AppSelectedSport==SportsIDs.cricket ? Images.CRICKET_IMG :
                    Constants.AppSelectedSport==SportsIDs.soccer ?  Images.SOCCER_IMG : 
                    Constants.AppSelectedSport==SportsIDs.basketball ? Images.BASKETBALL_IMG : 
                    Constants.AppSelectedSport==SportsIDs.kabaddi ? Images.KABADDI_IMG : 
                    Constants.AppSelectedSport==SportsIDs.football ? Images.FOOTBALL_IMG : 
                    Constants.AppSelectedSport==SportsIDs.baseball ? Images.BASEBALL_IMG : 
                    Constants.AppSelectedSport==SportsIDs.golf ? Images.GOLF_IMG : 
                    Constants.AppSelectedSport==SportsIDs.tennis ? Images.TENNIS_IMG :
                    Constants.AppSelectedSport==SportsIDs.MOTORSPORTS ? Images.MOTOR_SPROTS_IMG :
                    Constants.AppSelectedSport==SportsIDs.rugby ? Images.FOOTBALL_IMG : 
                    Constants.AppSelectedSport==SportsIDs.NCAA ? Images.BASKETBALL_IMG : ''
                    } />
            </div>
            </div>
            <div className='no-data-view-text'>
                {MESSAGE_1 && <div className='text-view'>
                    <Trans>Track your performance here once your match goes live</Trans>
                    {/* {MESSAGE_1} */}
                    </div>}
            </div>
            {BUTTON_TEXT && onClick && (
                <div onClick={onClick} className="no-data-button mt30">
                    <span>{BUTTON_TEXT}</span>
                </div>
            )}
            {BUTTON_TEXT_2 && onClick_2 && (
                <div onClick={onClick_2} className="no-data-button mt15">
                    <span>{BUTTON_TEXT_2}</span>
                </div>
            )}
        </div>
    );
};

export default NoDataView;

