import { Utilities, isResponsiveModule } from 'Utilities/Utilities';
import React from 'react';
import { Trans } from 'react-i18next';
const PageHeadingBlock = ({ title, className = '', back= false, status = '', startDate = '', endDate = '', mb = false, children, leftChild = null, ...rest }) => {
  return (
    <div className={`page-title-block mt-3 ${isResponsiveModule(1)} ${className} ${mb ? 'mb25' : ''}`}>
      {
        back &&
        <button className='btn btn-back-custom btn-rounded' onClick={() => {}}><Trans>Back</Trans></button>
      }
      <div className="page-name"><Trans>{title}</Trans></div>
      {
        leftChild && 
        <div className="head-schedule-date line">
          {leftChild}
        </div>
      }
      {
        status != '' &&
        <div {...{className: `contest-status ${status == '3' ? 'live' : 'completed'}`}}>
          {
            status == '3' ?
            <Trans>Live</Trans>
            :
            <Trans>Completed</Trans>
          }
        </div>
      }
      {
        (startDate != '' && endDate != '') ?
        <div className="head-schedule-date line">{Utilities.getFormatedDateTime(startDate, 'DD MMM')} {" - "} {Utilities.getFormatedDateTime(endDate, 'DD MMM')}</div>
        :
        startDate != '' &&
        <div className="head-schedule-date line">{Utilities.getFormatedDateTime(startDate, 'DD MMM - hh:mm A')}</div>
      }
      <div className="page-title-right">
        {children}
      </div>
    </div>
  );
};
export default PageHeadingBlock;
