import React, { lazy, Suspense } from 'react';
import { Modal, Tab, Row, Col, Nav, NavItem, Table, Button } from 'react-bootstrap';
import Images from '../../components/images';
import { AL } from "../../helper/AppLabels";
import { Utilities, _Map, _filter, _isEmpty, formatEntryFee, isResponsiveModule } from '../../Utilities/Utilities';
import { MomentDateComponent, NoDataView } from '../CustomComponent';
import { getPTLeaderboard } from '../../WSHelper/WSCallings';
import { AppSelectedSport } from '../../helper/Constants';
import PTLeaderboard from './PTLeaderboard';
import InfiniteScroll from 'react-infinite-scroll-component';
import CountdownTimer from '../../views/CountDownTimer';
import { Trans } from 'react-i18next';
import { SportsIDs } from 'JsonFiles';
import LazyImage from 'LazyImage';
import WSManager from 'WSHelper/WSManager';
const ReactSlickSlider = lazy(() => import('../CustomComponent/ReactSlickSlider'));
var globalThis = null;
export default class PTContestDetailModal extends React.Component {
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
            activeIndex: null
        };
    }
    componentDidMount() {
        globalThis = this;
        if (this.props && this.props.activeTab) {
            this.setState({
                selectedTab: this.props.activeTab
            }, () => {
                if (this.state.selectedTab == '2') {
                    this.callLeaderboardApi()
                }
            });
        }
    }
    onTabClick = (selectedTab) => {
        this.setState({
            selectedTab: selectedTab,
            pageNo: 1
        }, () => {
            if (selectedTab == '2') {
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
        if (prizeItem.prize_type == 2) {
            finalPrize = parseInt(minMaxValue).toFixed(0)
        } else {
            finalPrize = minMaxValue
        }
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
            "sports_id": AppSelectedSport,
            "tournament_id": this.props.detailData.tournament_id,
            "page_size": this.state.page_size,
            "page_no": this.state.pageNo
        }
        if(this.state.pageNo != 6){
        let apiResponse = await getPTLeaderboard(param)
        if (apiResponse) {
            let data = apiResponse.data
            let OwnData = []
            if (data.own) {
                OwnData.push(data.own)
            }
            this.setState({
                leaderboardData: this.state.pageNo == 1 ? data.users : [...this.state.leaderboardData, ...data.users],
                ownList: OwnData,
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
    openFixDetail = (e, item) => {
        this.props.openFixDetail(item)
    }
    prizepoolSubmition = (perfectScore) => {
        let realPrize = 0
        let bonusPrize = 0
        let coinPrize = 0
        let mercPrize = ''
        _Map(perfectScore, (score, indx) => {
            if (score.prize_type == 0) {
                bonusPrize = parseInt(bonusPrize) + parseInt(score.amount)
            }
            if (score.prize_type == 1) {
                realPrize = parseInt(realPrize) + parseInt(score.amount)
            }
            if (score.prize_type == 2) {
                coinPrize = parseInt(coinPrize) + parseInt(score.amount)
            }
            if (score.prize_type == 3 && mercPrize == '') {
                mercPrize = score.amount
            }
        })
        return (
            <>
                {
                    realPrize > 0 ?
                        <>{Utilities.getMasterData().a_free_to_play == '1' ? <LazyImage
                            src={Images.IC_COIN} width="15px" height="15px" /> : Utilities.getMasterData().currency_code + ' ' + realPrize}</>
                        :
                        (
                            coinPrize > 0 ?
                                <> <LazyImage alt='' style={{ marginRight: '2px', marginBottom: '1px' }} src={Images.IC_COIN} width="14px" height="14px" /> {coinPrize} </>
                                :
                                (
                                    bonusPrize > 0 ?
                                        <> <span style={{ display: 'inlineBlock' }} className="bonus-txt">B</span> {bonusPrize}</>
                                        :
                                        mercPrize
                                )
                        )
                }
            </>
        )
    }
    showTourTiming = (item) => {
        let sDate = new Date(Utilities.getUtcToLocal(item.scheduled_date))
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
                <MomentDateComponent data={{ date: item.scheduled_date, format: "D MMM - hh:mm A " }} />}
        </>
    }
    getJackpotVal = () => {
        const { detailData, perfect_Score } = this.props;
        if (perfect_Score && perfect_Score.length > 0) {
            try {
                return _filter(perfect_Score, (item, index) => (parseInt(item.correct) < detailData.match.length || index == 0))[0] || {}
            } catch (error) {
                return {}
            }
        } else return {}
    }
    handlePerfectScore = (data) => {
        try {
            return JSON.parse(data)
        }
        catch {
            return data
        }
    }
    togglePrizeData = (idx) => {
        this.setState((prevState) => ({
            activeIndex: prevState.activeIndex === idx ? null : idx,
        }));
    };
    render() {
        const { selectedTab, leaderboardData, isLoaderShow, ownList, hasMore } = this.state;
        const { show, hide, detailData, perfect_Score, realPSSum, isResponsive } = this.props;
        let newPrizeDistributionList = this.prizeDetail(detailData.prize_detail)
        let BannerImages = this.bannerImg(detailData.banner_images)
        let isUpcoming = Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') < Utilities.getFormatedDateTime(Utilities.getUtcToLocal(detailData.start_date), 'YYYY-MM-DD HH:mm ') ? true : false
        const hasPrizeDetail = detailData.week && detailData.week.detail &&
            detailData.week.detail.some(item => item.prize_detail);
        return (
            <Modal
                show={show}
                onHide={hide}
                dialogClassName={`tour-detail-pickem custom-modal tour-detail-modal tour-detail-view  ttmodalonly ${detailData.is_week == "1" ? " tour-detail-view-week" : ""} ${isResponsiveModule(1)}`}
                className="center-modal"
                bsClass={`${isResponsive ? 'responsive-modal' : ''} modal`}
            >
                <Modal.Header >
                    <h2>{detailData.name}</h2>
                    <p className='tour-dt-large'>
                        <MomentDateComponent data={{ date: detailData.start_date, format: "D MMM" }} /> -
                        <MomentDateComponent data={{ date: detailData.end_date, format: "D MMM" }} />
                    </p>
                    <span onClick={hide} className="mdl-close">
                        <i className="icon-close"></i>
                    </span>
                    {
                        <div className='pickem-mdl-join'>
                            {
                                detailData.entry_fee &&
                                <Button className='btn btn-primary btn-rounded' disabled={detailData.user_tournament_id > "0"} onClick={() => this.props.joinTournament()}>
                                    {
                                        <>
                                            {AL.JOINED_WITH} {' '}
                                            {
                                                parseFloat(detailData.entry_fee) > 0 ?
                                                    <>
                                                        {detailData.currency_type == 2 ?
                                                            <LazyImage className="img-coin" style={{ height: 15, width: 15, margin: "3px 2px " }} alt='' src={Images.IC_COIN} /> : Utilities.getMasterData().currency_code
                                                        } {" "}
                                                        {formatEntryFee(detailData.entry_fee)}
                                                    </>
                                                    :
                                                    <>{AL.FREE}</>
                                            }</>
                                    }
                                </Button>
                            }
                        </div>
                    }
                </Modal.Header>
                <Modal.Body>
                    <Tab.Container id='my-contest-tabs' activeKey={selectedTab} defaultActiveKey={selectedTab}>
                        <Row className="clearfix">
                            {WSManager.loggedIn() && <Col className="link-tab" xs={12}>
                                <Nav>
                                    {(hasPrizeDetail || (perfect_Score && perfect_Score.length > 0) || (newPrizeDistributionList && (newPrizeDistributionList.length > 1 || (newPrizeDistributionList.length == 1 && (newPrizeDistributionList[0].amount > 0 || newPrizeDistributionList[0].prize_type == 3))))) &&
                                        <NavItem onClick={() => this.onTabClick('0')} eventKey={'0'}>
                                            {AL.PRIZES}
                                        </NavItem>}
                                    <NavItem onClick={() => this.onTabClick('1')} eventKey={'1'}>
                                        {AL.RULES}
                                    </NavItem>
                                    <NavItem onClick={() => this.onTabClick('2')} eventKey={'2'}>
                                        {AL.LEADERBOARD}
                                    </NavItem>
                                    <NavItem onClick={() => this.onTabClick('3')} eventKey={'3'}>
                                        {AL.FIXTURES}
                                    </NavItem>
                                </Nav>
                            </Col>}
                            <Col className={`top-tab-margin ${selectedTab == "0" ? "firstprize" : ''}`} xs={12}>
                                <Tab.Content animation>
                                    {(hasPrizeDetail || (perfect_Score && perfect_Score.length > 0) || (newPrizeDistributionList && (newPrizeDistributionList.length > 1 || (newPrizeDistributionList.length == 1 && (newPrizeDistributionList[0].amount > 0 || newPrizeDistributionList[0].prize_type == 3))))) && <Tab.Pane eventKey={'0'}>
                                        {BannerImages && BannerImages.length > 0 &&
                                            <RenderBannerSection bannImg={BannerImages} />
                                        }
                                        {Utilities.getMasterData().a_free_to_play == 0 && <div className='prize-text-attain-view'>{AL.PRIZE_TEXT_ATTAIN}</div>}
                                        {perfect_Score && perfect_Score.length > 0 &&
                                            <>
                                                {
                                                    realPSSum != 0 &&
                                                    <div className={`sec-header-btn ${Utilities.getMasterData().a_free_to_play == 1 ? " mt-3" : ""}`}>
                                                        <span>
                                                            {AL.JACKPORT_TEXT} {AL.PRIZES}
                                                        </span>
                                                    </div>
                                                }
                                                <div className={`jacport-img-view ${realPSSum == 0 ? 'mt-4' : ''}`}>
                                                    <LazyImage src={Images.PICKEM_JACKPORT} />
                                                </div>
                                                <Table className='prize-table'>
                                                    <tbody>
                                                        {
                                                            perfect_Score && perfect_Score.length > 0 &&
                                                            _Map(perfect_Score, (item, index) => {
                                                                return (
                                                                    <>
                                                                        {
                                                                            (parseInt(item.correct) < detailData.match.length || index == 0) &&
                                                                            <tr >
                                                                                <td className='text-capitalize'>{index == 0 ? AL.JACKPORT_TEXT : item.correct + ' ' + AL.CORRECT_TEXT}</td>

                                                                                <td className='text-bold'>
                                                                                    {
                                                                                        <div className='winning'>
                                                                                            <span className="contest-prizes">
                                                                                                {
                                                                                                    item.prize_type == 0 ?
                                                                                                        <span style={{ display: 'inlineBlock' }} className="bonus-txt">B</span>
                                                                                                        :
                                                                                                        item.prize_type == 1 ?
                                                                                                            <span className='xml-2'>{Utilities.getMasterData().a_free_to_play == '1' ? <LazyImage
                                                                                                                src={Images.IC_COIN} width="15px" height="15px" /> : Utilities.getMasterData().currency_code}  </span>
                                                                                                            :
                                                                                                            item.prize_type == 2 ?
                                                                                                                <LazyImage alt='' style={{ marginRight: '2px', marginBottom: '1px' }} src={Images.IC_COIN} width="14px" height="14px" />
                                                                                                                :
                                                                                                                ''
                                                                                                }
                                                                                                {' ' + formatEntryFee(item.amount)}


                                                                                            </span>
                                                                                        </div>
                                                                                    }
                                                                                </td>
                                                                            </tr>
                                                                        }
                                                                    </>
                                                                )
                                                            })
                                                        }
                                                    </tbody>
                                                </Table>
                                            </>
                                        }
                                        {
                                            newPrizeDistributionList[0].amount != '0' &&
                                            <div className={`sec-header-btn ${Utilities.getMasterData().a_free_to_play == 1 ? " mt-3" : ""}`}>
                                                <span>
                                                    {detailData.is_week == "1" ? <Trans>Global Prizes</Trans> : AL.ALL_PRIZES}
                                                </span>
                                            </div>}
                                        {newPrizeDistributionList[0].amount != "0" &&
                                            <Table className='prize-table prize-table-pickem'>
                                                <tbody>
                                                    {_Map(newPrizeDistributionList, (prizeItem, idx) => {
                                                        return (Number(this.setCurrentMaxPrize(prizeItem.amount, prizeItem)) > 0 || prizeItem.prize_type == 3) ? (
                                                            <tr key={idx}>
                                                                <td>{prizeItem.min == prizeItem.max ? prizeItem.min : prizeItem.min + ' - ' + prizeItem.max}</td>
                                                                <td className='text-bold'>
                                                                    {
                                                                        (prizeItem.prize_type == 0) ?
                                                                            <div className='winning'>
                                                                                <span className="contest-prizes">
                                                                                    {<span style={{ display: 'inlineBlock' }} className="bonus-txt">B</span>}

                                                                                    { ' ' + formatEntryFee(this.setCurrentMaxPrize(prizeItem.amount, prizeItem))}
                                                                                </span>
                                                                            </div>
                                                                            :
                                                                            (prizeItem.prize_type == 1) ?
                                                                                <div className='winning'>
                                                                                    <span className="contest-prizes" style={{ display: 'inlineBlock' }}>
                                                                                        <span className="curr">{Utilities.getMasterData().a_free_to_play == '1' ? <LazyImage
                                                                                            src={Images.IC_COIN} width="15px" height="15px" /> : Utilities.getMasterData().currency_code}</span>
                                                                                        {formatEntryFee(this.setCurrentMaxPrize(prizeItem.amount, prizeItem))}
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
                                                                                                    <span className="curr">{Utilities.getMasterData().a_free_to_play == '1' ? <LazyImage
                                                                                                        src={Images.IC_COIN} width="15px" height="15px" /> : Utilities.getMasterData().currency_code}</span>
                                                                                                    {formatEntryFee(prizeItem.amount)}
                                                                                                </span>}
                                                                                            </div>
                                                                                            : ''
                                                                    }
                                                                </td>
                                                            </tr>
                                                        ) : ''
                                                    })
                                                    }
                                                </tbody>
                                            </Table>}
                                        <div className="prize-text-attain-view help-text-sm mv-bttm">* <Trans>The prize distribution amount will be updated based on the total participants in the tournament</Trans></div>
                                        {detailData.is_week == "1" && detailData.week.detail && detailData.week.detail.length > 0 && detailData.week.detail.some(item => item.prize_detail != null) &&
                                            <>
                                                {detailData.week.detail.map((item, idx) => {
                                                    const prizeData = this.handlePerfectScore(item.prize_detail || '');
                                                    return (
                                                        <>
                                                            {prizeData && prizeData.length > 0 && <div className="sec-header-btn" key={idx}>
                                                              <span>
                                                                    {item.name}
                                                                </span>
                                                            </div>}
                                                            <div className="week-data-prize-view" key={idx}>
                                                                {prizeData && prizeData.length > 0 && prizeData.map((obj, index) => {
                                                                    return (
                                                                        <div className="inner-container-view" key={index}>
                                                                            <div className="rank-view">{obj.min === obj.max ? obj.min : `${obj.min} - ${obj.max}`}</div>
                                                                            <div className="prize-view">
                                                                                {
                                                                                    obj.prize_type == 0 ?
                                                                                        <span style={{ display: 'inline-block' }} className="bonus-txt">B</span>
                                                                                        :
                                                                                        obj.prize_type == 1 ?
                                                                                            <span className='xml-2'>{Utilities.getMasterData().a_free_to_play === '1' ? <LazyImage src={Images.IC_COIN} width="15px" height="15px" /> : Utilities.getMasterData().currency_code} </span>
                                                                                            :
                                                                                            obj.prize_type == 2 ?
                                                                                                <LazyImage alt='' style={{ marginRight: '2px', marginBottom: '1px' }} src={Images.IC_COIN} width="14px" height="14px" />
                                                                                                :
                                                                                                ''
                                                                                }
                                                                                {' ' + formatEntryFee(obj.amount)}
                                                                            </div>
                                                                        </div>
                                                                    );
                                                                })}
                                                            </div>
                                                        </>
                                                    )
                                                })}
                                            </>
                                        }
                                    </Tab.Pane>}
                                    {(AppSelectedSport == SportsIDs.tennis && detailData.is_set_prediction == '1') ?
                                        <Tab.Pane eventKey={'1'}>
                                            {BannerImages && BannerImages.length > 0 &&
                                                <RenderBannerSection bannImg={BannerImages} />
                                            }
                                            <div className='quizrules-wrap pickem-rule-wrap'>
                                                <div className='quizrules-heading'><Trans>Pick'em</Trans> <br />
                                                    {
                                                        (detailData.is_predict_margin != 0 && AppSelectedSport == SportsIDs.cricket) ?
                                                            <span><Trans>Predict Margin</Trans></span>
                                                            :
                                                            detailData.is_score_predict == '1' ?
                                                                <span><Trans>Score Predictor</Trans></span>
                                                                :
                                                                detailData.is_set_prediction == '1' ?
                                                                <span><Trans>Set Predictor</Trans></span>
                                                                :
                                                                <span><Trans>Pick The Winner</Trans></span>
                                                    }
                                                </div>
                                                <div className='quizrules-shadow sh-alice-blue'>
                                                    <Trans>Tournament Details</Trans>
                                                </div>
                                                <div className='quizrules-quote'>
                                                    <Trans>Tournament Type : Set Predictor exclusively for the</Trans> {detailData.name}.
                                                </div>
                                                <div className='quizrules-quote'> <Trans>Participation Fee</Trans>
                                                    <span {...{ className: `quiz-noti ml-2 ${detailData.entry_fee > 0 ? 'qn-primary' : 'qn-success'}` }} >
                                                        {
                                                            detailData.entry_fee > 0 ? (
                                                                detailData.currency_type == 2 ?
                                                                    <LazyImage className="img-coin" style={{ height: 15, width: 15, margin: "3px 2px " }} alt='' src={Images.IC_COIN} /> :
                                                                    Utilities.getMasterData().currency_code
                                                            ) : ""
                                                        }
                                                        {
                                                            detailData.entry_fee > 0 ?
                                                                detailData.entry_fee
                                                                :
                                                                <Trans>FREE</Trans>
                                                        }
                                                    </span>
                                                </div>
                                                <div className='quizrules-shadow sh-orange'>
                                                    <Trans>Make Your Predictions</Trans>
                                                </div>
                                                <div className='quizrules-quote'><Trans>Provide a prediction for the exact final scoreline based on the number of sets.</Trans></div>
                                                <div className='quizrules-quote'><Trans>Example: 3 Sets (2-1), 5 Sets (4-1)</Trans></div>
                                                <div className='quizrules-shadow sh-green'>
                                                    <Trans>Point Accumulation</Trans>
                                                </div>
                                                <div className='quizrules-quote'>
                                                    <Trans>Points are awarded for every correct prediction.</Trans>
                                                </div>
                                                <div className='quizrules-quote'>
                                                    <Trans>2x points are awarded if booster is applied.</Trans>
                                                </div>
                                                <div className='quizrules-shadow sh-alice-blue'>
                                                    <Trans>Leaderboard and Scoring</Trans>
                                                </div>
                                                <div className='quizrules-quote'>
                                                    <Trans>No Negative Scoring: Confidently make your predictions without the fear of losing points.</Trans>
                                                </div>
                                                <div className='quizrules-quote'>
                                                    <Trans>Rankings are determined based on total points accumulated throughout the tournament.</Trans>
                                                </div>
                                                <div className='quizrules-quote'>
                                                    <Trans>The leaderboard updates after each match, showing your standing in real-time.</Trans>
                                                </div>
                                                <div className='quizrules-shadow sh-alice-blue'>
                                                    <Trans>Key Rules</Trans>
                                                </div>
                                                <div className='quizrules-quote'>
                                                    <Trans>Predictions must be submitted before the start of each match. Late submissions will not be accepted.</Trans>
                                                </div>
                                                <div className='quizrules-quote'>
                                                    <Trans>Matches canceled or postponed will not affect scoring; predictions for these matches will be voided.</Trans>
                                                </div>
                                                <div className='quizrules-quote'>
                                                    <Trans>Only registered participants who have paid the participation fee can play.</Trans>
                                                </div>
                                            </div>
                                        </Tab.Pane>
                                        :
                                        <Tab.Pane eventKey={'1'}>
                                            {BannerImages && BannerImages.length > 0 &&
                                                <RenderBannerSection bannImg={BannerImages} />
                                            }
                                            <div className='quizrules-wrap pickem-rule-wrap'>
                                                <div className='quizrules-heading'><Trans>Pick'em</Trans> <br />
                                                    {
                                                        (detailData.is_predict_margin != 0 && AppSelectedSport == SportsIDs.cricket) ?
                                                            <span><Trans>Predict Margin</Trans></span>
                                                            :
                                                            detailData.is_score_predict == '1' ?
                                                                <span><Trans>Score Predictor</Trans></span>
                                                                :
                                                                <span><Trans>Pick The Winner</Trans></span>
                                                    }
                                                </div>
                                                <div className='quizrules-shadow sh-alice-blue'>
                                                    <Trans>Tournament Details</Trans>
                                                </div>
                                                <div className='quizrules-quote'>
                                                    <Trans>Pick’em tournament is of the</Trans>{" "}
                                                    {detailData.is_week == "1" ? <><Trans>weekly </Trans>{" "}</> : ""}
                                                    {(detailData.is_predict_margin != 0 && AppSelectedSport == SportsIDs.cricket) ?
                                                        <span><Trans>Predict Margin</Trans></span>
                                                        :
                                                        detailData.is_score_predict == '1' ?
                                                            <span><Trans>Score Predictor</Trans></span>
                                                            :
                                                            <span><Trans>Pick The Winner</Trans></span>
                                                    }
                                                    <Trans>type exclusively for the thrilling</Trans>
                                                    {" "}
                                                    {detailData.name}
                                                </div>
                                                <div className='quizrules-shadow sh-lt-green'>
                                                    <Trans>Participation Fee</Trans>
                                                </div>
                                                <div className='quizrules-quote'>
                                                    <Trans>Join the tournament for just</Trans>{" "}
                                                    <span {...{ className: `quiz-noti ${detailData.entry_fee > 0 ? 'qn-primary' : 'qn-success'}` }} >
                                                        {
                                                            detailData.entry_fee > 0 ? (
                                                                detailData.currency_type == 2 ?
                                                                    <LazyImage className="img-coin" style={{ height: 15, width: 15, margin: "3px 2px " }} alt='' src={Images.IC_COIN} /> :
                                                                    Utilities.getMasterData().currency_code
                                                            ) : ""
                                                        }
                                                        {
                                                            detailData.entry_fee > 0 ?
                                                                detailData.entry_fee
                                                                :
                                                                <Trans>FREE</Trans>
                                                        }
                                                    </span>
                                                    {" "} {(detailData.is_predict_margin == "1" || detailData.is_score_predict == "1") ? <Trans>and make predictions on the final scores for each match.</Trans> :
                                                        <Trans>and pick the winning team for each match.</Trans>
                                                    }
                                                </div>
                                                <div className='quizrules-shadow sh-orange'>
                                                    <Trans>Prediction </Trans>
                                                </div>
                                                {(detailData.is_predict_margin == "1" || detailData.is_score_predict == "1") ?
                                                    <div className='quizrules-quote'><Trans>Predict the winning team and their final score for every match in the tournament.</Trans></div> :
                                                    <div className='quizrules-quote'><Trans>Predict the winning team for every match.</Trans></div>}
                                                <div className='quizrules-quote'><Trans>At the end, the total points you earn will determine your rank.</Trans></div>
                                                <div className='quizrules-shadow sh-lt-blue'>
                                                    <Trans>Scoring Rules</Trans>
                                                </div>
                                                <div className='quizrules-quote'><Trans>Accumulate points for every correct prediction.</Trans></div>
                                                {(detailData.is_predict_margin == "1" || detailData.is_score_predict == "1") && <div className='quizrules-quote'><Trans>The higher the risk, the higher the reward—bold predictions can lead to big wins!</Trans></div>}
                                                {(detailData.is_predict_margin == "1" || detailData.is_score_predict == "1") ? <div className='quizrules-quote'><Trans>No negative scoring, so go ahead and make confident predictions.</Trans></div>
                                                    :
                                                    <div className='quizrules-quote'>
                                                        <Trans
                                                            i18nKey="Get <0>{{- key}}</0> points for correct prediction and <1>{{- key1}}</1> for incorrect one."
                                                            defaults="Get <0>{{- key}}</0> points for correct prediction and <1>{{- key1}}</1> for incorrect one."
                                                            values={{
                                                                key: "10",
                                                                key1: "-5"
                                                            }}
                                                            components={[<span className='quiz-noti qn-success' /> , <span className='quiz-noti qn-error' />]}
                                                        />
                                                    </div>
                                                }
                                                <div className='quizrules-shadow sh-green'>
                                                    <Trans>Winning Criteria</Trans>
                                                </div>
                                                <div className='quizrules-quote'>
                                                    <Trans>Ranks are based on the total points earned during the tournament spell. Climb to the top of the leaderboard and win amazing prizes</Trans>
                                                </div>
                                                <div className='quizrules-shadow sh-alice-blue'>
                                                    <Trans>Get Started Now</Trans>
                                                </div>
                                                <div className='quizrules-quote'>
                                                    <Trans>Test your instincts and strategic skills in this exciting Pick’em tournament. Join the</Trans>
                                                    {" " + detailData.name + " "}
                                                    {detailData.is_week == "1" ? <><Trans>weekly</Trans>{" "}</> : ""}
                                                    <Trans>challenge today and claim your chance to win big!</Trans>
                                                </div>
                                            </div>
                                        </Tab.Pane>
                                    }
                                    <Tab.Pane eventKey={'2'}>
                                        <div className="leaderboard-wrapper leaderboard-new-wrap mt-0" id="users-scroll-list">
                                            {
                                                !isUpcoming && leaderboardData && leaderboardData.length > 0 &&
                                                <InfiniteScroll
                                                    dataLength={leaderboardData.length}
                                                    next={() => this.onLoadMore()}
                                                    hasMore={hasMore}
                                                    scrollableTarget='users-scroll-list'>
                                                    <div >
                                                        <PTLeaderboard
                                                            isLoaderShow={isLoaderShow}
                                                            ownList={ownList}
                                                            leaderboardList={leaderboardData}
                                                            openLineup={this.openFixDetail}
                                                        />
                                                    </div>
                                                </InfiniteScroll>
                                            }
                                            {
                                                (isUpcoming || (leaderboardData && leaderboardData.length == 0)) &&
                                                <NoDataView
                                                    BG_IMAGE={Images.no_data_bg_image}
                                                    CENTER_IMAGE={Images.NO_DATA_VIEW}
                                                    MESSAGE_1={AL.NO_DATA_AVAILABLE}
                                                />
                                            }
                                        </div>
                                    </Tab.Pane>
                                    <Tab.Pane eventKey={'3'}>
                                        <div className="tr-fix-list pickem-fix-mdl">
                                            <div className="tour-extra-info">
                                                {AL.TOUR_WILL_COVER} <MomentDateComponent data={{ date: detailData.start_date, format: "D MMM" }} /> -
                                                <MomentDateComponent data={{ date: detailData.end_date, format: "D MMM" }} />. {AL.SOME_ADDED_SOON}
                                            </div>
                                            {
                                                detailData && detailData.match && detailData.match.length > 0 &&
                                                _Map(detailData.match, (match, idx) => {
                                                    return (
                                                        <div className="fix-card">
                                                            <div className="left-sec">
                                                                <LazyImage src={match.home_flag == "flag_default.jpg" ? Images.DEFAULT_FLAG_IMG : Utilities.teamFlagURL(match.home_flag)} alt="" className="home-team-flag" />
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
                                                                        Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') > Utilities.getFormatedDateTime(Utilities.getUtcToLocal(match.scheduled_date), 'YYYY-MM-DD HH:mm ')
                                                                        ? <span className="live">{AL.LIVE}</span> :
                                                                        <div className="dt-tm">
                                                                            {this.showTourTiming(match)}
                                                                        </div>
                                                                }
                                                            </div>
                                                            <div className="right-sec">
                                                                <span className="tm-nm">{match.away}</span>
                                                                <LazyImage src={match.away_flag == "flag_default.jpg" ? Images.DEFAULT_FLAG_IMG : Utilities.teamFlagURL(match.away_flag)} alt="" className="home-team-flag" />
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



const RenderBannerSection = ({bannImg}) => {
        var settings = {
            touchThreshold: 10,
            infinite: bannImg.length > 1,
            slidesToScroll: 1,
            slidesToShow: 1.2,
            variableWidth: false,
            initialSlide: 0,
            dots: false,
            autoplay: true,
            autoplaySpeed: 5000,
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
            return <div className="banner-sec ptc-mdl-sld">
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