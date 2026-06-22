import React, { Component } from 'react';
import * as WSC from "WSHelper/WSConstants";
import { AL } from "helper/AppLabels";
import WSManager from "WSHelper/WSManager";
import { Helmet } from "react-helmet";
import MetaData from "helper/MetaData";
import { _Map, _isEmpty, isResponsiveModule } from 'Utilities/Utilities';
import CustomHeader from 'components/CustomHeader';
import MetaComponent from 'Component/MetaComponent';
import { AppSelectedSport, DARK_THEME_ENABLE } from 'helper/Constants';
import NDFSLeaderBoard from '../NDFSLeaderboard';
import { getDFSTTournamentLeaderboard } from 'WSHelper/WSCallings';
import ls from "local-storage";
import InfiniteScroll from 'react-infinite-scroll-component';
import NDFSFixtureDetailModal from '../NDFSFixtureDetailModal';
import { FieldView } from 'DFS';
import { MomentDateComponent } from 'Component/CustomComponent';
import { getTeamDetails } from 'DFS/Actions';
class DFSTourLeaderboardNew extends Component {
    constructor(props) {
        super(props)
        this.state = {
            pageNo: 1,
            leaderboardData: [],
            leaderboardList: [],
            ownList: [],
            topList: [],
            prize_data: [],
            hasMore: true,
            page_size: 20,
            youData: '',
            oppData: '',
            ScoreUpdatedDate: '',
            isLoaderShow: false,
            isLoadMoreLoaderShow: false,
            showFixDetail: false,
            activeUserDetail: '',
            showFieldView: false,
            AllLineUPData: '',
            activeFix: '',
            detail: [],
        }
    }
    componentDidMount() {
        this.callLeaderboardApi()
        if(this.props.location.state && this.props.location.state.detailData){
            this.setState({detail : this.props.location.state.detailData})
        }
    }
    showFieldView = (item, lm, val) => {
            this.setState({ showFieldView: false })
            let teamname = item.collection_name ? item.collection_name.split(" vs ") : item.name.split(" vs ")
            item['home'] = teamname[0]
            item['away'] = teamname[1]
            let param = {
                'lineup_master_contest_id': val == "1" ? lm.lmc_id : item.lmc_id,
                "sports_id": AppSelectedSport,
                "lineup_master_id": val == "1" ? lm.lm_id : item.lm_id,
            }
            let apiCall = getTeamDetails
            apiCall(param, item.collection_master_id).then((responseJson) => {
                if (responseJson.response_code == WSC.successCode) {
                    let data = responseJson.data
                    data['all_position'] = responseJson.data.pos_list;
                    this.setState({
                        AllLineUPData: data
                    }, () => {
                        this.setState({
                            showFieldView: true,
                            activeFix: item
                        });
                    })
                }
            })
        }
    onLoadMore() {
        const { isLoaderShow, hasMore } = this.state
        if (!isLoaderShow && hasMore) {
            this.setState({ hasMore: false })
            this.callLeaderboardApi()
        }
    }
    callLeaderboardApi = async () => {
        if (AppSelectedSport == null)
            return;
        this.setState({ isLoaderShow: true })
        let param = {
            "sports_id": ls.get("selectedSports") || AppSelectedSport,
            "tournament_id": ((this.props.match && this.props.match.params && this.props.match.params.tid) || (this.props.location.state && this.props.location.state.tourId)),
            "page_size": this.state.page_size,
            "page_no": this.state.pageNo
        }
        if(this.state.pageNo != '6'){
        let apiResponse = await getDFSTTournamentLeaderboard(param)
        if (apiResponse) {
            let data = apiResponse.data
            let OwnData = []
            if (data.own && this.state.pageNo == 1) {
                OwnData.push(data.own)
            }
            this.setState({
                leaderboardData: this.state.pageNo == 1 ? data.users : [...this.state.leaderboardData, ...data.users],
                ownList: this.state.pageNo == 1 ? OwnData : this.state.ownList,
                pageNo: this.state.pageNo + 1,
                isLoaderShow: false,
                hasMore: data.users && data.users.length === this.state.page_size
            })
        }
    }
    }
    openFixDetail = (e, item) => {
        this.setState({
            showFixDetail: true,
            activeUserDetail: item
        })
    }
    hideFixDetail = () => {
        this.setState({
            showFixDetail: false,
            activeUserDetail: '',
            showFieldView: false
        })
    }
    hideFieldView = () => {
        this.setState({
            showFieldView: false,
            activeFix: ''
        })
    }
    sideViewHide = () => {
        this.setState({
            showFieldView: false,
        })
    }
    gotoBackScreen = () => {
        this.props.history.goBack()
    }
    render() {
        const { leaderboardData, isLoaderShow, ownList, hasMore, showFixDetail, activeUserDetail, showFieldView, AllLineUPData, activeFix, detail } = this.state;
        const HeaderOption = {
            back: true,
            hideShadow: true,
            isPrimary: DARK_THEME_ENABLE ? false : true,
            notification: false,
            tourData: detail,
            share: true,
            isFrom: "DFSDetail"
        }
        return (
            <div className={`dfs-tour-container DFS-tour-dtl leaderboard-new-wrap two-column-row ${isResponsiveModule(1)}`}>                
                <div className={`page-title-block dfs-heading-back-lf ${isResponsiveModule(1)}`}>
                        <button className='btn btn-back-link' onClick={() => this.gotoBackScreen()}>
                            <i className='icon-left-arrow' />
                        </button>
                        <div className='dfs-ld-fixtures-card'>
                                <div className="dfs-tour-name">{detail.name}</div>
                                <div className='dfs-tour-date'>
                                    <MomentDateComponent data={{ date: detail.start_date, format: "D MMM" }} /> -
                                    <MomentDateComponent data={{ date: detail.end_date, format: " D MMM" }} />
                                </div>
                        </div>
                        {
                        detail.status == 3 ?
                            <div className="dfs-cmt-r">{AL.COMPLETED}</div>
                            :
                            <div className={`dfs-tr-live ${WSManager.loggedIn() && ' live-pt-rt'}`}> <span></span>{AL.LIVE}</div>
                        }
                </div>
                <MetaComponent page="lobby" />
                <Helmet titleTemplate={`${MetaData.template} | %s`}>
                    <title>{MetaData.DFSTourList.title}</title>
                    <meta name="description" content={MetaData.DFSTourList.description} />
                    <meta name="keywords" content={MetaData.DFSTourList.keywords}></meta>
                </Helmet>
                <CustomHeader {...this.props} HeaderOption={HeaderOption} />
                <div className="content-dtmain">
                        {
                            leaderboardData && leaderboardData.length > 0 &&
                            <InfiniteScroll
                                dataLength={leaderboardData.length}
                                next={() => this.onLoadMore()}
                                hasMore={hasMore}
                                scrollableTarget='users-scroll-list'>
                                <div className={`leaderboard-wrapper leaderboard-new-wrap ${isResponsiveModule(1)}`}>
                                    <NDFSLeaderBoard
                                        isLoaderShow={isLoaderShow}
                                        ownList={ownList}
                                        leaderboardList={leaderboardData}
                                        openLineup={this.openFixDetail}
                                    />
                                </div>
                            </InfiniteScroll>
                        }
                </div>
                {
                    showFixDetail &&
                    <NDFSFixtureDetailModal
                        {...this.props}
                        show={showFixDetail}
                        hide={this.hideFixDetail}
                        activeUserDetail={activeUserDetail}
                        showFieldView={this.showFieldView}
                        details={detail}
                    />
                }
                {
                    showFieldView &&
                    <FieldView
                        SelectedLineup={AllLineUPData ? AllLineUPData.lineup : ''}
                        MasterData={AllLineUPData || ''}
                        isFrom={'rank-view'}
                        showTeamCount={true}
                        LobyyData={activeFix}
                        isLeaderboard='leaderboard'
                        team_name={AllLineUPData ? (AllLineUPData.team_name || '') : ''}
                        showFieldV={showFieldView}
                        userName={activeUserDetail.user_name}
                        hideFieldV={this.hideFieldView.bind(this)}
                        current_sport={AppSelectedSport}
                        team_count={AllLineUPData ? AllLineUPData.team_count : []}
                        teamDetails={AllLineUPData || ''}
                        isTourLB={true}
                        sideViewHide={this.sideViewHide}
                        benchPlayer={AllLineUPData ? AllLineUPData.bench : ''}
                        isFromLb={true}
                        updateTeamDetails={new Date().valueOf()}
                        isResponsive={isResponsiveModule()}
                    />
                }
            </div>
        );
    }
}

export default DFSTourLeaderboardNew;

