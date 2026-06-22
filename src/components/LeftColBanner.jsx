import React from 'react';
import { isResponsiveModule } from '../Utilities/Utilities';
import { Trans } from 'react-i18next';
const LeftColBanner = ({className}) => {
    return (
            (process.env.REACT_APP_DUMMY_BANNER == '1') &&
            <div className={`default-banner only-desktop ${className} ${isResponsiveModule(1)}`}>
                <div className='dbnr-title'>
                    <Trans>FANTASY Banner</Trans>
                </div>
            </div>
    )
}
export default LeftColBanner;