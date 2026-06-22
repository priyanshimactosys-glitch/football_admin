import React from 'react';
import { Button } from "react-bootstrap";
import  { AL } from "../../helper/AppLabels";
import Images from '../../components/images';
import LazyImage from 'LazyImage';
export default class XPProfileCard extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
        }
    }
    calcPer = (point, total) => {
        point = parseInt(point);
        total = parseInt(total);
        let per = ((point / total) * 100).toFixed(2)+ '%';
        return per;
    }
    goToPage=(pathname)=>{
        this.props.history.push({ pathname: pathname, state: {goBackProfile: true, userXPDetail: this.props.userXPDetail } });
    }
    render() {
        const {userXPDetail,publicProfile} = this.props;
        let isMaxPt = userXPDetail.max_level == userXPDetail.level_number;
        let total = isMaxPt ? parseInt(userXPDetail.max_end_point) - parseInt(userXPDetail.start_point) : parseInt(userXPDetail.next_level_start_point) - parseInt(userXPDetail.start_point);
        let point = parseInt(userXPDetail.point) - parseInt(userXPDetail.start_point); 
        let maxExc = (userXPDetail.max_end_point && parseInt(userXPDetail.point) > parseInt(userXPDetail.max_end_point)) ? true : false;
        return ( 
            <div className="xpprofile-card">
            <div className="border-box-inn-sec border-box-inn-sec-new">
                <div className="xpprofile-card-body">
                    
                    <div className="level-text-heading">
                    {AL.YOUR_CURRENT_XP_LEVEL}
                    </div>
                    <div className="xpprofile-card-slider xpprofile-card-slider-new">
                        <div className="progress-bar progress-bar-new" style={{ width: (maxExc ? '100%' : this.calcPer(point,total)) }}></div>
                        {!maxExc &&<span>{userXPDetail.level_number}</span>}
                        {
                            maxExc ?
                            <span className="next-lvl">{userXPDetail.level_number}{maxExc && <>+</>}</span>
                            :
                            <span className="next-lvl">{userXPDetail.next_level}</span>
                        }
                    </div>
                    <div className='earn-xp-button'>
                            <Button className="button button-primary-rounded-sm" onClick={()=>this.goToPage('/experience-points')}><LazyImage src={Images.EARN_XPPOINTS} alt="" width="16px" /> {AL.EARN_XP}</Button>
                        </div>
                </div>
            </div>
            </div>  
        )
    }
}