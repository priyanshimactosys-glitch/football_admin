import React, { Component } from 'react';
import { MyContext } from '../../views/Dashboard';
import { MomentDateComponent, NoDataView } from '../CustomComponent';
import { getUserPickTourHistory} from '../../WSHelper/WSCallings';
import { _times } from '../../Utilities/Utilities';
import InfiniteScroll from 'react-infinite-scroll-component';
import Skeleton,{SkeletonTheme} from 'react-loading-skeleton';
import Helmet from 'react-helmet';
import MetaData from '../../helper/MetaData';
import CustomHeader from '../../components/CustomHeader';
import Images from '../../components/images';
import * as WSC from "../../WSHelper/WSConstants";
import * as AL from "../../helper/AppLabels";
import {DARK_THEME_ENABLE} from '../../helper/Constants';
import { Utilities } from '../../Utilities/Utilities';

class NewPickUserTourHistory extends Component {
    constructor(props) {
        super(props)
        this.state = {
            TourPickData: [],
            userPreData: [],
            userData: '',
            HOS: {
                back: this.props.history.length > 2,
                fixture: true,
                title: '',
                hideShadow: false,
                MLogo: false,
                statusBox: true,
                statusAll: '',
                isPrimary: DARK_THEME_ENABLE ? false : true,
                UserData: true
            },
            limit: 20,
            offset: 0,
            hasMore: false,
            isListLoading: false,
            touList: []
        }
    }

    UNSAFE_componentWillMount() {
        if(this.props){
            let propsState = this.props && this.props.location && this.props.location.state;
            const {item,TourPickData,status} = propsState;
            this.setState({
                TourPickData: TourPickData,
                userPreData: item,
                HOS: {
                    back: this.props.history.length > 2,
                    fixture: true,
                    title: '',
                    hideShadow: false,
                    MLogo: false,
                    statusBox: true,
                    statusAll: status,
                    isPrimary: DARK_THEME_ENABLE ? false : true,
                    UserData: true
                },
            })
        }
    }

    componentDidMount() {
        this.getUserHistory()
    }
    
    getUserHistory=()=>{        
        let param = {
            "pickem_id": this.state.TourPickData.pickem_id,
            "user_id": this.state.userPreData.user_id
        }
        // param['limit'] = this.state.limit;
        // param['offset'] = this.state.offset;
        // if (!param.offset || param.offset == 0) {
            this.setState({ isListLoading: true })
        // }
        getUserPickTourHistory(param).then((responseJson) => {
            this.setState({ isListLoading: false })
            setTimeout(() => {
                this.setState({
                    isRefresh: false
                })
            }, 2000);
            if (responseJson.response_code === WSC.successCode) {
                let data = responseJson.data
                this.setState({
                    touList: data.history,
                    userData: data.user_info,
                    // touList: param.offset == 0 ? data.history : [...this.state.touList, ...data.history],
                    // userData: param.offset == 0 ? data.user_info : this.state.userData,
                    // hasMore: data.history.length >= param.limit,
                    // offset: data.history.offset
                });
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

    renderItem = (item,idx) => {
        return (
            <div className="display-table" key={item.user_id + idx} id={item.user_id + idx}>
                <div className="dtr dtb">
                    <div className="dtc part-name">
                        <span className="nm">
                            {item.home} vs {item.away}
                        </span>
                        <span className="date">
                            <MomentDateComponent data={{ date: item.season_scheduled_date, format: "D MMM " }} />
                        </span>
                    </div>
                    <div className="dtc part-est-win">
                        {item.score}
                    </div>
                </div>
            </div>
        )
    }

    render() {
        const { userData,HOS ,touList,isListLoading} = this.state;
        return (
            <MyContext.Consumer>
                {(context) => (
                    <div className="web-container prediction-detail-wrap pickem-participants-wrap pickem-tour-user-history">
                        <Helmet titleTemplate={`${MetaData.template} | %s`}>
                            <title>{MetaData.PMPLIST.title}</title>
                            <meta name="description" content={MetaData.PMPLIST.description} />
                            <meta name="keywords" content={MetaData.PMPLIST.keywords}></meta>
                        </Helmet>
                        <CustomHeader 
                            {...this.props} 
                            LobyyData={userData} 
                            HeaderOption={HOS}  
                        />
                        <div className="participants-list">
                            <div className="header-table">
                                <div className="dtr dth">
                                    <div className="dtc part-name">{AL.MATCHES}</div>
                                    <div className="dtc part-pick">{AL.POINTS}</div>
                                </div>
                            </div>
                            <div className={"all-part-table" + (this.props.location.state.status == 2 ? ' all-part-table-cp' : '')}>
                                {
                                    touList.length > 0 && !isListLoading && 
                                    <>
                                    {
                                        touList.map((item, idx) => {
                                            return this.renderItem(item, false, idx);
                                        })
                                    }
                                    <div className="total-fixed-btn">
                                        <div className="tot-pts">{AL.TOTAL_POINTS} </div>
                                        <div className="tot-scr">{userData.total_score || 0}</div>
                                    </div>
                                    </>
                                }
                                {
                                    touList.length === 0 && !isListLoading &&
                                    <NoDataView
                                        BG_IMAGE={Images.no_data_bg_image}
                                        CENTER_IMAGE={DARK_THEME_ENABLE ? Images.DT_BRAND_LOGO_FULL : Images.BRAND_LOGO_FULL}
                                        MESSAGE_1={AL.MORE_COMING_SOON}
                                    />
                                }
                                {
                                    touList.length === 0 && isListLoading &&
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

export default NewPickUserTourHistory;
