import React from 'react';
import Images from 'components/images';
import { AppLabels } from "helper/AppLabels";
import { Utilities, formatEntryFee, isResponsiveModule } from 'Utilities/Utilities';
import LazyImage from 'LazyImage';
class H2hCard extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
        }
    }
        isBigCurrency = (contest) =>{
            return Utilities.getMasterData().currency_code.length>2 && !(contest.currency_type == 2 || Utilities.getMasterData().a_free_to_play == 1)
        }
    render() {
        const { h2hPosting } = this.props
        return h2hPosting ? '' : (
            <div className='h2h-card' onClick={() => this.props.goToDetail()}>
                <div className='h2h-card-header h2h-new'>
                    <div className='h2h-left-section'>
                        <div>
                            <h4 className='h2h-left-section-child'>{AppLabels.H2H_CHALLENGE} <div className='info-hh' onClick={(e) => this.props.H2hModalShow(e)}><i className='icon-info'></i></div>
                            </h4>
                        </div>
                    </div>
                    {
                    <div className={` ${isResponsiveModule() &&  window.innerWidth>550 ? "rt-box-h2h" : ''}   ${isResponsiveModule(1)}`}>
                       {isResponsiveModule() &&  window.innerWidth>550 ? <span className='vm-txt'>{AppLabels.VIEW_ALL_H2H}</span>
                       : 
                     <div className='rt-box-h2h-new'><span className='vm-txt-new'>{AppLabels.VIEW_ALL}</span> 
                     <span className="arrow-view">
                        <i className='icon-light-arrow'/>
                        </span></div>
                       }
                       {isResponsiveModule() &&  window.innerWidth>550 && <div className='arrow-icon-container arrow-df'>
                            <i className="icon-arrow-right iocn-first"></i>
                            <i className="icon-arrow-right iocn-second"></i>
                            <i className="icon-arrow-right iocn-third"></i>
                        </div>}
                    </div>}
                </div>
                <div className='h2h-btm-box'>
                    <div className={`left-box-h2h ${isResponsiveModule(1)}`}>
                        <div className='left-box-view-new'>
                            <p className='icon-name'>
                                <span><i className='icon-h2h-logo' /></span>

                            </p>
                            <span className='name-contest'>{this.props.c_name != '' ? this.props.c_name :
                                <span>
                                 {this.props.getPrizeAmount(this.props.item, 1)}</span>
                            }</span>
                        </div>
                        <div>
                        {(this.props.e_fees && this.props.e_fees!='' && parseInt(this.props.e_fees)>0) ?
                            <div className={`ef-btn ${isResponsiveModule(1)} ${this.isBigCurrency(this.props.item)?"big-currency":""}`}>
                                {this.props && this.props.item && this.props.item.currency_type == "1" ? Utilities.getMasterData().currency_code :
                                    this.props.item.currency_type == "2" ? <LazyImage className="img-coin" style={{ height: 15, width: 15, marginRight: 5 }} alt='' src={Images.IC_COIN} /> : ''
                                }
                                {' '}{formatEntryFee(this.props.e_fees)}
                            </div>
                            :
                            <div className={'ef-btn '+isResponsiveModule(1)}>{AppLabels.FREE}</div>
                        }
                        </div>
                    </div>
                </div>

            </div >
        )
    }
}

export default H2hCard;