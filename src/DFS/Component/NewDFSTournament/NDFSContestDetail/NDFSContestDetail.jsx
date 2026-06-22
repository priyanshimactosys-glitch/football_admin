import React, { lazy, Suspense } from 'react';
import { Modal, Tab, Row, Col, Nav, NavItem, Table } from 'react-bootstrap';
import Images from 'components/images';
import { AL, AppLabels } from "helper/AppLabels";
import { Utilities, _Map, _isEmpty, isResponsiveModule } from 'Utilities/Utilities';
import { MomentDateComponent, NoDataView } from 'Component/CustomComponent';
import { getDFSTTournamentLeaderboard } from 'WSHelper/WSCallings';
import { AppSelectedSport, DARK_THEME_ENABLE } from 'helper/Constants';
import NDFSLeaderBoard from '../NDFSLeaderboard';
import InfiniteScroll from 'react-infinite-scroll-component';
import CountdownTimer from 'views/CountDownTimer';
import { SportsIDs } from 'JsonFiles';
import { CommonLabels } from "helper/AppLabels";
import LazyImage from 'LazyImage';
import ls from "local-storage";
import { Trans } from 'react-i18next';
const ReactSlickSlider = lazy(() => import('Component/CustomComponent/ReactSlickSlider'));
var globalThis = null;
export default class NDFSContestDetail extends React.Component {
    constructor(props, context) {
        super(props, context);
        this.state = {
            selectedTab: '0',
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
        };
    }
    componentDidMount() {
        globalThis = this;
        let prize = this.prizeDetail(this.props.detailData.prize_detail)
        if (this.props && this.props.activeTab && prize[0].amount) {
            this.setState({                
                selectedTab: this.props.activeTab
            }, () => {
                if (this.props.activeTab == 2) {
                    this.callLeaderboardApi()
                }
            });
        } else {
            this.setState({ selectedTab: this.props.activeTab || '1' },  () => {
                if (this.props.activeTab == 2) {
                    this.callLeaderboardApi()
                }
        })
        }
    }
    onTabClick = (selectedTab) => {
        this.setState({
            selectedTab: selectedTab,
            pageNo: 1
        }, () => {
            if (selectedTab == '2' && _isEmpty(this.state.leaderboardData)) {
                this.callLeaderboardApi()
            }
        });
    }
    prizeDetail = (data) => {
        try {
            return JSON.parse(data)
        }
        catch {
            return data
        }
    }
    setCurrentMaxPrize = (minMaxValue, prizeItem) => {
        var finalPrize;
        return minMaxValue;
        var maxMini;
        if (prizeItem.prize_type == 2) {
            maxMini = prizeItem.max - prizeItem.min + 1;
            finalPrize = (Math.ceil(minMaxValue) / maxMini)
        } else {
            maxMini = prizeItem.max - prizeItem.min + 1;
            finalPrize = (parseFloat(minMaxValue).toFixed(2) / maxMini)
        }
        finalPrize = finalPrize.toFixed(0);
        finalPrize = Utilities.numberWithCommas(finalPrize);
        return finalPrize;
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
            "tournament_id": this.props.detailData.tournament_id,
            "page_size": this.state.page_size,
            "page_no": this.state.pageNo
        }
        if(this.state.pageNo != "6"){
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
                hasMore: data.users.length === this.state.page_size
            })
        }
    }
    }
    handleRefresh = () => {
        if (!this.state.isLoaderShow) {
            this.setState({ hasMore: false, pageNo: 1, isRefresh: true, leaderboardData: [] }, () => {
                this.callLeaderboardApi();
            })
        }
    }
    bannerImg = (data) => {
        try {
            return JSON.parse(data)
        }
        catch {
            return data
        }
    }
    renderBannerSection = (bannImg) => {
        var settings = {
            touchThreshold: 10,
            infinite: true,
            slidesToScroll: 1,
            slidesToShow: 1,
            variableWidth: false,
            initialSlide: 0,
            dots: false,
            autoplay: true,
            autoplaySpeed: 5000,
            centerMode: bannImg.length == 1 ? false : true,
            responsive: [
                {
                    breakpoint: 500,
                    settings: {
                        className: "center",
                        centerPadding: "20px",
                    }
                },
                {
                    breakpoint: 360,
                    settings: {
                        className: "center",
                        centerPadding: "15px",
                    }
                }
            ]
        };
        if (bannImg.length > 0) {
            return <div className="banner-sec">
                <Suspense fallback={<div />} ><ReactSlickSlider settings={settings}>
                    {
                        bannImg.map((item, idx) => {
                            return (
                                <div className={`bann-item ${bannImg.length == 1 ? ' single-ban' : ''}`}>
                                    <div className="bann-inn">
                                        <LazyImage src={Utilities.getDFSTour(item)} alt="" />
                                    </div>
                                </div>
                            )
                        })
                    }
                </ReactSlickSlider>
                </Suspense>
            </div>
        }
        else {
            return <></>
        }
    }
    openFixDetail = (e, item) => {
        this.props.openFixDetail(item)
    }
    showTourTiming = (item) => {
        let sDate = new Date(Utilities.getUtcToLocal(item.season_scheduled_date))
        let game_starts_in = Date.parse(sDate)
        item['game_starts_in'] = game_starts_in;
        return <>
            {Utilities.showCountDown(item) && item.status != 3 ?
                <div className="countdown time-line">
                    {item.game_starts_in &&
                        (Utilities.minuteDiffValue({ date: item.game_starts_in }) <= 0) &&
                        <CountdownTimer deadlineTimeStamp={item.game_starts_in} />
                    }
                </div>
                :
                <MomentDateComponent data={{ date: item.season_scheduled_date, format: "D MMM - hh:mm A " }} />}
        </>
    }
    render() {
        const { selectedTab, leaderboardData, isLoaderShow, ownList, hasMore } = this.state;
        const { show, hide, detailData, isResponsive } = this.props;
        let newPrizeDistributionList = this.prizeDetail(detailData.prize_detail)
        let BannerImages = this.bannerImg(detailData.banner_images)
        let is_tour_game = AppSelectedSport == SportsIDs.MOTORSPORTS || AppSelectedSport == SportsIDs.tennis || AppSelectedSport == SportsIDs.golf
        let { int_version } = Utilities.getMasterData()
        const dfsNameLeage = CommonLabels.TOURNAMENT_RULES_TXT_1;
        const dfsNameLeageRep = dfsNameLeage.replace("NAME", detailData.name).replace("LEAGUE", detailData.league);
        const topTeams = CommonLabels.TOURNAMENT_RULES_TXT_5;
        const topTeamsName = topTeams.replace("5", detailData.no_of_fixture);
        const topTeamsAll = CommonLabels.TOURNAMENT_RULES_TXT_5;
        const topTeamsNameAll = topTeamsAll.replace("Top 5 Teams", AppLabels.All + " " + AppLabels.MATCHES);
        return (
            <Modal
                show={show}
                dialogClassName={`custom-modal tour-detail-modal tour-detail-view dfs-tour-mdl ${isResponsiveModule(1)}`}
                className="center-modal"
                bsClass={`${isResponsive ? 'responsive-modal' : ''} modal`}>
                <Modal.Header >
                    <h2>{detailData.name}</h2>
                    <p>
                        <MomentDateComponent data={{ date: detailData.start_date, format: "D MMM" }} /> -
                        <MomentDateComponent data={{ date: detailData.end_date, format: "D MMM" }} />
                    </p>
                    <span onClick={hide} className="mdl-close">
                        <i className="icon-close"></i>
                    </span>
                </Modal.Header>
                <Modal.Body>
                    <Tab.Container id='my-contest-tabs' activeKey={selectedTab} defaultActiveKey={selectedTab}>
                        <Row className="clearfix">
                            <Col className="link-tab" xs={12}>
                                <Nav>
                                    <NavItem onClick={() => this.onTabClick('1')} eventKey={'1'}>
                                        {AL.RULES}
                                    </NavItem>
                                    <NavItem onClick={() => this.onTabClick('3')} eventKey={'3'}>
                                        {int_version == "1" ? AL.GAMES : AL.FIXTURES}
                                    </NavItem>
                                    {newPrizeDistributionList && newPrizeDistributionList[0].amount != "0" && <NavItem onClick={() => this.onTabClick('0')} eventKey={'0'}>
                                        {AL.PRIZES}
                                    </NavItem>}
                                    <NavItem onClick={() => this.onTabClick('2')} eventKey={'2'}>
                                        {AL.LEADERBOARD}
                                    </NavItem>
                                </Nav>
                            </Col>
                            <Col className="top-tab-margin" xs={12}>
                                <Tab.Content animation className={isResponsiveModule(1)}>
                                    {newPrizeDistributionList[0].amount  && 
                                    <Tab.Pane eventKey={'0'}>
                                        {BannerImages && BannerImages.length > 0 &&
                                            this.renderBannerSection(BannerImages)
                                        }
                                        <div className="sec-header-btn mt-3">
                                            <span>
                                                {AL.ALL_PRIZES}
                                            </span>
                                        </div>
                                        <Table className='prize-table'>
                                            <tbody>
                                                {_Map(newPrizeDistributionList, (prizeItem, idx) => {
                                                    return (
                                                        <tr key={idx}>
                                                            <td className='trn-num-col'>{prizeItem.min == prizeItem.max ? prizeItem.min : prizeItem.min + ' - ' + prizeItem.max}</td>
                                                            <td className='text-bold trn-prize-col'>
                                                                {
                                                                    (prizeItem.prize_type == 0) ?
                                                                        <div className='winning'>
                                                                            <span className="contest-prizes">
                                                                                {<span style={{ display: 'inlineBlock' }} className="bonus-txt">B</span>}

                                                                                {this.setCurrentMaxPrize(prizeItem.amount, prizeItem)}
                                                                            </span>
                                                                        </div>
                                                                        :
                                                                        (prizeItem.prize_type == 1) ?
                                                                            <div className='winning'>
                                                                                <span className="contest-prizes" style={{ display: 'inlineBlock' }}>
                                                                                    <span className="curr">{Utilities.getMasterData().currency_code}</span>
                                                                                    {this.setCurrentMaxPrize(prizeItem.amount, prizeItem)}
                                                                                </span>
                                                                            </div>
                                                                            :
                                                                            (prizeItem.prize_type == 2) ?
                                                                                <div className='winning'>
                                                                                    {
                                                                                        <span className="contest-prizes">
                                                                                            <LazyImage style={{ marginTop: "0px" }} src={Images.IC_COIN} width="10px" height="10px" />
                                                                                            {this.setCurrentMaxPrize(prizeItem.amount, prizeItem)}
                                                                                        </span>
                                                                                    }
                                                                                </div>
                                                                                :
                                                                                (prizeItem.prize_type == 3) ?
                                                                                    <div className='winning'>
                                                                                        {<span className="contest-prizes" style={{ display: 'inlineBlock' }}>
                                                                                            {prizeItem.amount}
                                                                                        </span>}
                                                                                    </div>
                                                                                    :
                                                                                    (prizeItem.prize_type == 4) ?
                                                                                        <div className='winning'>
                                                                                            {<span className="contest-prizes" style={{ display: 'inlineBlock' }}>
                                                                                                <span className="curr">{Utilities.getMasterData().currency_code}</span>
                                                                                                {prizeItem.amount}
                                                                                            </span>}
                                                                                        </div>
                                                                                        : ''
                                                                }
                                                            </td>
                                                        </tr>
                                                    )
                                                })
                                                }
                                            </tbody>
                                        </Table>
                                    </Tab.Pane>}
                                    <Tab.Pane eventKey={'1'}>
                                        {BannerImages && BannerImages.length > 0 &&
                                            this.renderBannerSection(BannerImages)
                                        }
                                        <div className='whatsTour-responsive tour-rules'>
                                            <div className='dfs-heading-rule'>
                                                <span>{AppLabels.DFS}</span> {AL.TOURNAMENT}
                                            </div>
                                            <div className='drule-box rl-one'>
                                                <div className='drule-heading'><Trans>Tournament Duration & Fixtures</Trans></div> 
                                                <ul className='drule-box-list'>
                                                    <li><Trans>The Tournament Duration is from</Trans> <span className='highlight-txt'><MomentDateComponent data={{ date: detailData.start_date, format: "MMMM Do" }} /> to {' '}
                                                    <MomentDateComponent data={{ date: detailData.end_date, format: "MMMM Do" }} /></span>.</li>
                                                    <li><Trans>All the matches included in this tournament are listed in the Fixtures tab</Trans></li>
                                                    <li><Trans>Only contests from these matches will count towards your tournament score</Trans></li>
                                                    <li><Trans>Look for contests with the tag to participate</Trans></li>
                                                </ul>                                               
                                            </div>
                                            <div className='drule-box rl-two'>
                                                <div className='drule-heading'><Trans>How Are Scores Counted</Trans></div> 
                                                <div className='drule-heading-nd'><Trans>Best Team from Each Match</Trans></div>
                                                <ul className='drule-box-list'>
                                                    <li><Trans>From each match, only your highest-scoring team will count towards your tournament total</Trans></li>
                                                    <li><Trans>You can create multiple teams per contest—this helps improve your chances of getting a top team selected</Trans></li>
                                                </ul>
                                            </div>
                                            <div className='drule-box rl-three'>
                                                <div className='drule-heading'><Trans>What is a DFS Tournament?</Trans></div> 
                                                <ul className='drule-box-list'>                                                    
                                                    <li><Trans>A DFS Tournament is a way to compete over multiple contests and track your total performance</Trans></li>
                                                    <li><Trans>You don’t need to join the tournament separately—just join has the Tournament tag and you’ll be automatically included</Trans></li>
                                                    <li><Trans>Your performance across these contests gets accumulated,and your rank on the leaderboard reflects your total score throughout the tournament</Trans></li>
                                                    <li><Trans>It's a fun way to stay engaged and test your consistency over a series of matches—not just one</Trans></li>
                                                </ul>                                               
                                            </div>

                                            {/* <div className="what-is-dfs-tour text-center">
                                                <h6>{dfsNameLeageRep}</h6>
                                            </div>
                                            <div className="mt-3">
                                                <div className="tour-T-heading-block">
                                                    <div className="name">{CommonLabels.TOURNAMENT_RULES_TXT_2}</div>
                                                </div>
                                                <ul>
                                                    <li className="list">{CommonLabels.DATES} <MomentDateComponent data={{ date: detailData.start_date, format: "MMMM Do" }} /> to {' '}
                                                    <MomentDateComponent data={{ date: detailData.end_date, format: "MMMM Do" }} />.</li>
                                                    <li className="list">{CommonLabels.TOURNAMENT_RULES_TXT_3 + " " +  CommonLabels.TOURNAMENT_RULES_TXT_4 }</li>                                                    
                                                </ul>
                                            </div>
                                            <div className="mt-3">
                                                <div className="tour-T-heading-block">
                                                    <div className="name">
                                                    {detailData.no_of_fixture != "0" ?
                                                                <>
                                                               {topTeamsName}
                                                                </>
                                                                :
                                                                 <>
                                                                {topTeamsNameAll}
                                                            </>
                                                            
                                                          }
                                                </div>
                                                </div>
                                                <ul>
                                                <li className="list">{CommonLabels.TOURNAMENT_RULES_TXT_6 + " " +  CommonLabels.TOURNAMENT_RULES_TXT_7 }</li>
                                                <li className="list">{CommonLabels.TOURNAMENT_RULES_TXT_8 + " " +  CommonLabels.TOURNAMENT_RULES_TXT_9 }</li>
                                                </ul>
                                            </div>
                                            <div className="mt-3">
                                                <div className="tour-T-heading-block">
                                                    <div className="name">{CommonLabels.TOURNAMENT_RULES_TXT_10}</div>
                                                </div>
                                                <ul>
                                                <li className="list">{CommonLabels.TOURNAMENT_RULES_TXT_11 + " " +  CommonLabels.TOURNAMENT_RULES_TXT_12 }</li>
                                                <li className="list">{CommonLabels.TOURNAMENT_RULES_TXT_13 + " " +  CommonLabels.TOURNAMENT_RULES_TXT_14 }</li>
                                                <li className="list">{CommonLabels.TOURNAMENT_RULES_TXT_15 + " " +  CommonLabels.TOURNAMENT_RULES_TXT_16 }</li>
                                                </ul>
                                            </div>
                                            <div className="mt-3">
                                                <div className="tour-T-heading-block">
                                                    <div className="name">{CommonLabels.TOURNAMENT_RULES_TXT_17}</div>
                                                </div>
                                                <ul>
                                                <li className="list">{CommonLabels.TOURNAMENT_RULES_TXT_18 + " " +  CommonLabels.TOURNAMENT_RULES_TXT_19 }</li>                                                
                                                </ul>
                                            </div>
                                            <div className="mt-3">
                                                <div className="tour-T-heading-block">
                                                    <div className="name">{CommonLabels.TOURNAMENT_RULES_TXT_20}</div>
                                                </div>
                                                <ul>
                                                <li className="list">{CommonLabels.TOURNAMENT_RULES_TXT_20 + " " +  CommonLabels.TOURNAMENT_RULES_TXT_21 }</li>
                                                </ul>
                                            </div>
                                            <div className="rules-img-view-container">
                                                {CommonLabels.TOURNAMENT_RULES_TXT_22} 
                                                <a onClick={() => this.onTabClick('3')} eventKey={'3'}>{CommonLabels.TOURNAMENT_RULES_TXT_23} </a>
                                                {CommonLabels.TOURNAMENT_RULES_TXT_24}
                                            </div>                                            
                                            <div className="rules-img-view-container">
                                                <LazyImage src={Images.DFS_TMENT_RULES_IMG} />
                                            </div>                                             */}
                                        </div>
                                    </Tab.Pane>
                                    <Tab.Pane eventKey={'2'}>
                                        <div className="leaderboard-wrapper leaderboard-new-wrap mt-0" id="users-scroll-list">
                                            {
                                                leaderboardData && leaderboardData.length > 0 &&
                                                <InfiniteScroll
                                                    dataLength={leaderboardData.length}
                                                    next={() => this.onLoadMore()}
                                                    hasMore={hasMore}
                                                    scrollableTarget={"users-scroll-list"}>
                                                    <div >
                                                        <NDFSLeaderBoard
                                                            isLoaderShow={isLoaderShow}
                                                            ownList={ownList}
                                                            leaderboardList={leaderboardData}
                                                            openLineup={this.openFixDetail}
                                                        />
                                                    </div>
                                                </InfiniteScroll>
                                            }
                                            {
                                                leaderboardData && leaderboardData.length == 0 &&
                                                <NoDataView
                                                    BG_IMAGE={Images.no_data_bg_image}
                                                    CENTER_IMAGE={DARK_THEME_ENABLE ? Images.DT_BRAND_LOGO_FULL : Images.NO_DATA_VIEW}
                                                    MESSAGE_1={AL.NO_DATA_AVAILABLE}
                                                />
                                            }
                                        </div>
                                    </Tab.Pane>
                                    <Tab.Pane eventKey={'3'}>
                                        <div className="tr-fix-list">
                                            <div className="tour-extra-info">
                                                {AL.TOUR_WILL_COVER} <MomentDateComponent data={{ date: detailData.start_date, format: "D MMM" }} />-
                                                <MomentDateComponent data={{ date: detailData.end_date, format: "D MMM" }} />. {AL.SOME_ADDED_SOON}
                                            </div>
                                            {
                                                detailData && detailData.match && detailData.match.length > 0 &&
                                                _Map(detailData.match, (match, idx) => {
                                                    return (
                                                        is_tour_game ?
                                                            <div className="fix-card is_tour_game">
                                                                <div className="fix-cardleft">
                                                                    <div className="fxtitle">{match.tournament_name}</div>
                                                                    <div className="fxdate">
                                                                        {
                                                                            match.status != 2 &&
                                                                                Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') > Utilities.getFormatedDateTime(Utilities.getUtcToLocal(match.season_scheduled_date), 'YYYY-MM-DD HH:mm ')
                                                                                ? <span className="live">{AL.LIVE}</span> :
                                                                                <div className="dt-tm">
                                                                                    {this.showTourTiming(match)}
                                                                                </div>
                                                                        }
                                                                    </div>
                                                                </div>
                                                                <div className="fix-cardright">
                                                                    {
                                                                        match.status == 2 &&
                                                                        <>
                                                                            {
                                                                                match.status_overview == 3 ?
                                                                                    <span className="live">{AL.CANCELED}</span>
                                                                                    :
                                                                                    <span className="comp">{AL.COMPLETED}</span>
                                                                            }
                                                                        </>
                                                                    }
                                                                </div>
                                                            </div>
                                                            :
                                                            <div className="fix-card">
                                                                <div className="left-sec">
                                                                    <LazyImage src={Utilities.teamFlagURL(match.home_flag)} alt="" className="home-team-flag" />
                                                                    <span className="tm-nm">{match.home}</span>
                                                                </div>
                                                                <div className="center-sec">
                                                                    {
                                                                        match.status == 2 &&
                                                                        <>
                                                                            {
                                                                                match.status_overview == 3 ?
                                                                                    <span className="live">{AL.CANCELED}</span>
                                                                                    :
                                                                                    <span className="comp">{AL.COMPLETED}</span>
                                                                            }
                                                                        </>
                                                                    }
                                                                    {
                                                                        match.status != 2 &&
                                                                            Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') > Utilities.getFormatedDateTime(Utilities.getUtcToLocal(match.season_scheduled_date), 'YYYY-MM-DD HH:mm ')
                                                                            ? <span className="live">{AL.LIVE}</span> :
                                                                            <div className="dt-tm">
                                                                                {this.showTourTiming(match)}
                                                                            </div>
                                                                    }
                                                                </div>
                                                                <div className="right-sec">
                                                                    <span className="tm-nm">{match.away}</span>
                                                                    <LazyImage src={Utilities.teamFlagURL(match.away_flag)} alt="" className="home-team-flag" />
                                                                </div>
                                                            </div>
                                                    )
                                                })
                                            }
                                        </div>
                                    </Tab.Pane>
                                </Tab.Content>
                            </Col>
                        </Row>
                    </Tab.Container>
                </Modal.Body>
            </Modal>
        );
    }
}