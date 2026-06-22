import React, { Component } from 'react'
import CustomLoader from '../../helper/CustomLoader';
import Images from '../../components/images'
import DownloadButton from '../../Component/DownloadButton'
import { getSourceUrl } from "../../WSHelper/WSCallings";
import * as WSC from "../../WSHelper/WSConstants";
import queryString from 'query-string';
import { isResponsiveModule, Utilities } from '../../Utilities/Utilities';
import * as Constants from "../../helper/Constants";
import { AL } from "helper/AppLabels";
import { Trans } from 'react-i18next';
import LazyImage from 'LazyImage';
export default class DownloadAppPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            posting: true,
            StockPE: false,
            sportsList: Utilities.getMasterData().sports_hub
        }
    }

    componentDidMount() {
        let url = this.props.location.search;
        let urlParams = queryString.parse(url);
        this.checkStkOnly()
        if(urlParams.surl) {
            getSourceUrl({
                "surl": urlParams.surl
            }).then((responseJson) => {
                if (responseJson && responseJson.response_code == WSC.successCode) {
                    this.setState({
                        posting: false 
                    });
                    Utilities.setCpSession(responseJson.data)
                } else {
                    this.setState({
                        posting: false 
                    });
                }
            })
        } else {
            this.setState({
                posting: false 
            });
        }
    }
    checkStkOnly=()=>{
        let tmpAry = []
        for(var item of this.state.sportsList){
            tmpAry.push(item.game_key)
        }
        let StockPE = tmpAry && (
                (tmpAry.length == 1 && tmpAry.includes(Constants.GameType.StockFantasyEquity)) || 
                (tmpAry.length == 1 && tmpAry.includes(Constants.GameType.StockFantasy)) ||  
                (tmpAry.length == 2 && tmpAry.includes(Constants.GameType.StockFantasy && Constants.GameType.StockFantasyEquity)) 
                ) ? true : false;
        this.setState({
            StockPE : StockPE
        })
    }
    goBackPrevious = () =>{
        this.props.history.goBack();
    }

    render() {
        const { posting,StockPE } = this.state;
        return (
            <div className={`web-container two-column-row ${isResponsiveModule(1)}`}>
                { isResponsiveModule(1) && <div className={`desk-page-heading ${isResponsiveModule(1)}`}>
                    <h1>
                        <span className="btnback-pre" onClick={this.goBackPrevious}>
                        <Trans>Back</Trans>
                        </span>
                        {AL.DOWNLOAD_APP}
                    </h1>
                </div>}
                <div className='content-dtmain'>
                <div className={`download-app-body ${isResponsiveModule(1)}`}>
                    <LazyImage alt="" src={Images.BRAND_LOGO_FULL} className="logo-lg" />
                    {
                        StockPE ?
                        <div className="fantasy-expirence-text">The Best Stock Fantasy Experience</div>
                        :
                        <div className="fantasy-expirence-text">The Best Fantasy Sports Experience</div>
                    }
                    <div className="download-app-button-wrap">
                        {
                            posting ?
                            <CustomLoader />
                            :
                            <DownloadButton isFull />
                        }
                    </div>
                </div>
                </div>
            </div>
        )
    }
}
