import { isResponsiveModule } from 'Utilities/Utilities';
import React, { Component } from 'react';
import { isTablet } from 'react-device-detect';
import SlidingPane from 'react-sliding-pane';
import 'react-sliding-pane/dist/react-sliding-pane.css';

export default class ReactSlidingPane extends Component {
    isShowPane = () =>{
        const {isContestListFitler } = this.props;
        if(isResponsiveModule(2)){
           if(isContestListFitler && isTablet){
            return true;
           }else{
            return false;
           }
        }else{
            return true;
        }
    }
    render() {
        const { isOpen, from, width, overlayClassName, onRequestClose, children,isContestListFitler } = this.props;
        if(this.isShowPane())
            return <SlidingPane
                className={isResponsiveModule(1)}
                isOpen={isOpen}
                from={from}
                width={width}
                overlayClassName={overlayClassName}
                onRequestClose={onRequestClose}
            >{children}</SlidingPane>

      return null;      
    }
}
