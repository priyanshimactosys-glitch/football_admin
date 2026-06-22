import React from 'react';
import { isDesktop } from 'Utilities/Utilities';
export default class CustomLoader extends React.Component {
    render() {
        let desktopObject = isDesktop();
        
        const { isFrom, isResponsive } = this.props;
        let isResponsiveModule = isResponsive ? 'isresponsive-loader' : '';
        return (
            <>
            { desktopObject.is_desktop_val == 0 ?
                <div className={`loader-back`}>
                <div className={"loader-custom" +(isFrom=="Guru" ? ' guru': '')}></div>
            </div>
            :
            <div className={`loader-back isresponsive-loader`}>
                <div className={"loader-custom" +(isFrom=="Guru" ? ' guru': '')}></div>
            </div>}
            </>
        );
    }
}