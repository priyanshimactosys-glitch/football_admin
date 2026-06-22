import React, { Component } from 'react';
import  { AL } from "../../helper/AppLabels";
import { Utilities } from '../../Utilities/Utilities';
import LazyImage from 'LazyImage';

class SponserBySection extends Component {
    constructor(props) {
        super(props)
        this.state = {
        }
    }

    render() {

        const { item } = this.props;

        return (
                <div className="sponser-by-section">
                    <div className="sponser-by-inner-section margin-more">
                        <span>{AL.SPONSORED_BY}</span>
                        {
                            window.ReactNativeWebView ?
                                <a
                                    href
                                    onClick={(event) => Utilities.callNativeRedirection(Utilities.getValidSponserURL(item.sponsor_link, event))}>
                                    <LazyImage alt='' className="lobby_sponser-image sponser-card-image" style={{ resizeMode: 'contain' }} src={item.img} />
                                </a>
                                :
                                <a className="image-sponser"
                                    href={Utilities.getValidSponserURL(item.sponsor_link)}
                                    onClick={(event) => event.stopPropagation()}
                                    target='__blank'>
                                    <LazyImage alt='' className="lobby_sponser-image sponser-card-image" style={{ resizeMode: 'contain' }} src={item.img} />
                                </a>
                        }
                    </div>
                </div>
        )
    }
}

export default SponserBySection;