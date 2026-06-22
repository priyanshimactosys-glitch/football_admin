import React from 'react';
import { Modal } from 'react-bootstrap';
import Particles from '../CustomComponent/Particles';
import Images from '../../components/images';
import  { AL } from "../../helper/AppLabels";
import { Utilities, isResponsiveModule } from '../../Utilities/Utilities';
import LazyImage from 'LazyImage';

class RedeemSuccess extends React.Component {
    static id = 1;
    constructor(props, context) {
        super(props, context);
        this.state = { particles: [] }
    }

    componentDidMount() {
        this.handleOnClick()
    }

    clean(id) {
        this.setState({
            particles: this.state.particles.filter(_id => _id !== id)
        });
    }

    handleOnClick = () => {
        const id = RedeemSuccess.id;
        RedeemSuccess.id++;

        this.setState({
            particles: [...this.state.particles, id]
        });
        setTimeout(() => {
            this.clean(id);
        }, 7000);
    }

    render() {

        const { mShow, mHide, redeemData } = this.props.rmData;
        return (
                    <Modal
                        show={mShow}
                        onHide={mHide}
                        dialogClassName="redeem-success particles"
                        className="center-modal redeem redeem-container-new"
                        bsClass={`${isResponsiveModule() ? 'responsive-modal' : ''} modal`}
                    >
                        <Modal.Body>
                            <LazyImage src={Images.COIN_BAG} alt="" className="img-bag" />
                            <div>
                                <h4 className="title">{AL.YAHOO}</h4>
                                {
                                    redeemData.type === "2" && <p className="desc">{Utilities.getMasterData().currency_code}<span>{redeemData.value}</span> {AL.CR_REAL_CASH}</p>
                                }
                                {
                                    redeemData.type === "1" && <p className="desc"><i className="icon-bonus" /><span>{redeemData.value}</span> {AL.CR_BONUS_CASH}</p>
                                }
                                {
                                    redeemData.type === "3" && <p className="desc">{AL.CR_GIFT}</p>
                                }
                                {
                                    redeemData.prediction_master_id && <p className="desc">{AL.COINS_WON_MSG}<LazyImage className="coin-img" src={Images.IC_COIN} alt="" /><span>{redeemData.amount}</span>{AL.COINS_WON_MSG1}</p>
                                }
                            </div>
                        </Modal.Body>
                        {this.state.particles.map(id => (
                            <Particles key={id} count={Math.floor(window.innerWidth / 5)} />
                        ))}
                    </Modal>
        );
    }
}
export default RedeemSuccess;
