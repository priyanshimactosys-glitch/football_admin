import React from 'react';
import { Button } from 'react-bootstrap';
import { isResponsiveModule } from 'Utilities/Utilities';
import Images from 'components/images';
import { AppLabels } from "helper/AppLabels";
import LazyImage from 'LazyImage';

const XpProfileCard = ({ calcPer = () => { }, goToPage = () => { }, point, total, userXPDetail, maxExc, ...rest }) => {
  return (
    <div className={`xpprofile-card m-0 mb20 p-0 ${isResponsiveModule(1)}`}>
      <div className="border-box-inn-sec border-box-inn-sec-new">
        <div className="xpprofile-card-body">
          <div className="level-text-heading">
            {AppLabels.YOUR_CURRENT_XP_LEVEL}
          </div>
          <div className="xpprofile-card-slider xpprofile-card-slider-new">
            <div className="progress-bar progress-bar-new" style={{ width: (maxExc ? '100%' : calcPer(point, total)) }}></div>
            {!maxExc && <span>{userXPDetail.level_number}</span>}
            {
              maxExc ?
                <span className="next-lvl">{userXPDetail.level_number}{maxExc && <>+</>}</span>
                :
                <span className="next-lvl">{userXPDetail.next_level}</span>
            }
          </div>
          <div className='earn-xp-button'>
            <Button className="button button-primary-rounded-sm" onClick={() => goToPage('/experience-points')}><LazyImage src={Images.EARN_XPPOINTS} alt="" width="16px" /> {AppLabels.EARN_XP}</Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default XpProfileCard;