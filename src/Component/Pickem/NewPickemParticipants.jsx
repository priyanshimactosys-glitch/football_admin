import React, { Component } from 'react';
import { MyContext } from '../../views/Dashboard';
import { NoDataView } from '../CustomComponent';
import { getPickemParticipants , getPickTourParticipants} from '../../WSHelper/WSCallings';
import { Utilities, _times } from '../../Utilities/Utilities';
import InfiniteScroll from 'react-infinite-scroll-component';
import Skeleton,{SkeletonTheme} from 'react-loading-skeleton';
import Helmet from 'react-helmet';
import MetaData from '../../helper/MetaData';
import CustomHeader from '../../components/CustomHeader';
import Images from '../../components/images';
import * as WSC from "../../WSHelper/WSConstants";
import * as AL from "../../helper/AppLabels";
import {DARK_THEME_ENABLE} from '../../helper/Constants';

class NewPickemParticipants extends Component {
    constructor(props) {
        super(props)
        this.state = {
            PLIST: [],
            OWNDATA: '',
            PNO: 1,
            PSIZE: 20,
            HMORE: false,
            ISLOAD: false,
            PMID: '',
            isLeader: false,
            LData: '',
            HOS: {
                back: this.props.history.length > 2,
                fixture: true,
                title: '',
                hideShadow: false,
                MLogo: false,
                statusBox: true,
                status: (this.props.location && this.props.location.state) ? this.props.location.state.status : '',
                isPrimary: DARK_THEME_ENABLE ? false : true
            },
            isTour: false,
            TourDetail: ''
        }
    }

    UNSAFE_componentWillMount() {
        Utilities.setScreenName('PMPLIST')
        
        if (this.props.match && this.props.match.params) {
            let isTour = this.props && this.props.location && this.props.location.state && this.props.location.state.isTour ? this.props.location.state.isTour : false;
            let item = this.props && this.props.location && this.props.location.state && this.props.location.state.item ? this.props.location.state.item : '';
            let TourDetail = this.props && this.props.location && this.props.location.state && this.props.location.state.TourDetail ? this.props.location.state.TourDetail : '';
            const matchParam = this.props.match.params;
            let pmid = atob(matchParam.pickem_id)
            // let pmid = atob(matchParam.pickem_id)
            if(isTour){
                TourDetail['is_tournament'] = 1
            }
            this.setState({
                PMID: pmid,
                LData: item,
                isTour: isTour,
                TourDetail: TourDetail
            }, () => {
                this.getDetail();
            });
        }
    }

    getDetail() {
        const { PNO, PSIZE, PLIST, PMID, OWNDATA,isTour,LData } = this.state;
        let param = {
            "page_no": PNO,
            "page_size": PSIZE,
        }
        if(isTour){
            param['pickem_season_id'] = LData.pickem_season_id;
        }
        else{
            param['pickem_id'] = PMID;
        }
        this.setState({ ISLOAD: true });
        let apiCall = isTour ? getPickTourParticipants : getPickemParticipants
        apiCall(param).then((responseJson) => {
            this.setState({ ISLOAD: false });
            if (responseJson.response_code === WSC.successCode) {
                let ownData = responseJson.data.own || '';
                let listOther = responseJson.data.other_list || [];
                this.setState({
                    PLIST: [...PLIST, ...listOther],
                    OWNDATA: PNO === 1 ? ownData : OWNDATA,
                    HMORE: listOther.length >= (PSIZE - (ownData || OWNDATA ? 1 : 0)),
                    PNO: PNO + 1
                })
            }
        })
    }

    renderShimmer = (idx) => {
        return (
            <SkeletonTheme key={idx} color={DARK_THEME_ENABLE ? "#030409" : null} highlightColor={DARK_THEME_ENABLE ? "#0E2739" : null}>  
                <div key={idx} className="list-item shimmer-list-item">
                    <span className="shimmer">
                        <Skeleton height={6} width={'90%'} />
                        <Skeleton height={4} width={'50%'} />
                    </span>
                    <span className="amount">
                        <Skeleton height={6} width={'30%'} />
                    </span>
                    <span className="amount">
                        <Skeleton height={6} width={'40%'} />
                    </span>
                </div>
            </SkeletonTheme>
        )
    }

    renderItem = (item, isown, idx) => {
        const {isTour} = this.state;
        let WonAmt = item.prize_data && item.prize_data.length > 0 && item.prize_data[0].amount ? item.prize_data[0].amount : 0;
        return (
            <div className="display-table" key={item.user_id + idx} id={item.user_id + idx}>
                <div className={"dtr dtb" + (isown ? ' own-data' : '')}>
                    <div className="dtc part-name">
                        <span className="nm">{item.user_name}</span>
                        {isown && <span>({AL.YOU})</span>}
                    </div>
                    {
                        !isTour &&
                        <>
                            <div className="dtc part-pick">
                                {item.user_selected_pick}
                            </div>
                            <div className="dtc part-bet">
                                <img src={Images.IC_COIN} alt=""/> {parseInt(Utilities.numberWithCommas(item.bet_coins))}
                            </div>
                            {this.props.location.state.status == 2 ?
                                <div className="dtc part-est-win text-success">
                                    <img src={Images.IC_COIN} alt=""/>  
                                    {
                                        item.WonAmt ?
                                        parseInt(Utilities.numberWithCommas(Utilities.kFormatter(item.WonAmt)))
                                        :
                                        item.prize_data && item.prize_data.length > 0 ?
                                        parseInt(Utilities.numberWithCommas(Utilities.kFormatter(item.prize_data[0].amount)))
                                        :
                                        0
                                    }
                                </div>
                                    :
                                <div className="dtc part-est-win">
                                    <img src={Images.IC_COIN} alt=""/>
                                    {parseInt(Utilities.numberWithCommas(Utilities.kFormatter(item.estimated_winning)))}
                                </div>
                            }
                        </>
                    }
                </div>
            </div>
        )
    }

    render() {
        const { PLIST, HOS, ISLOAD, OWNDATA, HMORE,LData,isTour,TourDetail } = this.state;
        return (
            <MyContext.Consumer>
                {(context) => (
                    <div className={"web-container prediction-detail-wrap pickem-participants-wrap" + (isTour ? ' pickem-tourparticipants' : '')}>
                        <Helmet titleTemplate={`${MetaData.template} | %s`}>
                            <title>{MetaData.PMPLIST.title}</title>
                            <meta name="description" content={MetaData.PMPLIST.description} />
                            <meta name="keywords" content={MetaData.PMPLIST.keywords}></meta>
                        </Helmet>
                        <CustomHeader 
                            {...this.props} 
                            LobyyData={isTour ? TourDetail : LData} 
                            HeaderOption={HOS}  
                        />
                        <div className={"participants-list" + (!isTour && this.props.location.state.status == 1 ? ' live-particiapnt-list' : ' ')}>
                            <div className="header-table">
                                <div className="dtr dth">
                                    <div className="dtc part-name">{AL.USER_NAME}</div>
                                    {
                                        !isTour &&
                                        <>
                                            <div className="dtc part-pick">{AL.PICK}</div>
                                            <div className="dtc part-bet">{AL.BET}</div>
                                            <div className="dtc part-est-win">{this.props.location.state.status == 2 ? AL.WON : AL.EST_WIN}</div>
                                        </>
                                    }
                                </div>
                            </div>
                            <div className={"all-part-table" + (this.props.location.state.status == 2 ? ' all-part-table-cp' : '')}>
                                {
                                    OWNDATA && 
                                    this.renderItem(OWNDATA, true, -1)
                                }
                                {
                                    PLIST.length > 0 && <InfiniteScroll
                                        dataLength={PLIST.length}
                                        hasMore={!ISLOAD && HMORE}
                                        next={() => this.getDetail()}
                                    >
                                        <React.Fragment>
                                            {
                                                PLIST.map((item, idx) => {
                                                    return this.renderItem(item, false, idx);
                                                })
                                            }
                                        </React.Fragment>
                                    </InfiniteScroll>
                                }
                                {
                                    PLIST.length === 0 && !OWNDATA && !ISLOAD &&
                                    <NoDataView
                                        BG_IMAGE={Images.no_data_bg_image}
                                        CENTER_IMAGE={DARK_THEME_ENABLE ? Images.DT_BRAND_LOGO_FULL : Images.BRAND_LOGO_FULL}
                                        MESSAGE_1={AL.MORE_COMING_SOON}
                                    />
                                }
                                {
                                    PLIST.length === 0 && ISLOAD &&
                                    _times(16, (idx) => {
                                        return this.renderShimmer(idx)
                                    })
                                }
                            </div>
                        </div>
                    </div>
                )}
            </MyContext.Consumer>
        )
    }
}

export default NewPickemParticipants;
