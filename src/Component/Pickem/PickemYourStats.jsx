import React, { Fragment } from 'react';
import { Tab, Tabs, Row, Col, Nav, NavItem } from 'react-bootstrap';
import Images from '../../components/images';
import * as AppLabels from "../../helper/AppLabels";
import * as NC from "../../WSHelper/WSConstants";
import { MyContext } from '../../InitialSetup/MyProvider';
import { Helmet } from "react-helmet";
import MetaData from "../../helper/MetaData";
import InfiniteScroll from 'react-infinite-scroll-component';
import Skeleton from 'react-loading-skeleton';
import { _Map, _debounce, Utilities } from '../../Utilities/Utilities';
import CustomHeader from '../../components/CustomHeader';
import { GetUserWeeklyLeaderboard, GetUserMonthlyLeaderboard } from '../../WSHelper/WSCallings';
import { NoDataView } from '../../Component/CustomComponent';
import { DARK_THEME_ENABLE } from '../../helper/Constants';



const Shimmer = () => {
    return (
        <div className="ranking-list shimmer margin-2p">
            <div className="display-table-cell text-center">
                <div className="rank">-</div>
                <div className="rank-heading">{AppLabels.RANK}</div>
            </div>
            <div className="display-table-cell pl-1 pointer-cursor">
                <figure className="user-img shimmer">
                    <Skeleton circle={true} width={40} height={40} />
                </figure>
                <div className="user-name-container shimmer">
                    <Skeleton count={2} />
                </div>
            </div>
            <div className="display-table-cell">
                <div className="points">-</div>
                <div className="points-heading">{AppLabels.POINTS}</div>
            </div>
        </div>
    )
}

export default class PickemYourStats extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            isLoaderShow: false,
            isLoadMoreLoaderShow: false,
            hasMore: true,
            leaderboardList: [],
            ShimmerList: [1, 2, 3, 4, 5],
            user_id: '',
            selectedTab: '',
            weekRank: [],
            monthRank: []
        }
        this.headerRef = React.createRef();
    }

    UNSAFE_componentWillMount() {
        Utilities.setScreenName('leaderboard')
        
        if (this.props.location.state) {
            this.setState({
                user_id: this.props.location.state.user_id,
                selectedTab: this.props.location.state.selectedTab,
            })
        } else {
            
        }
    }

    goBack() {
        this.props.history.goBack();
    }

    componentDidMount() {
        if (this.props.location.state) {
            this.getLeaderboard();
        }
    }

    getLeaderboard() {
        const { selectedTab, user_id } = this.state;
        let param = {
            user_id: user_id
        }
        let callService = selectedTab == 1 ? GetUserWeeklyLeaderboard(param) : GetUserMonthlyLeaderboard(param)

        this.setState({ isLoaderShow: true })
        callService.then((responseJson) => {
            setTimeout(() => {
                this.setState({ isLoaderShow: false })
            }, 100);
            if (responseJson && responseJson.response_code == NC.successCode) {
                this.setState({
                    leaderboardList: responseJson.data.leaderboard,
                    hasMore: responseJson.data.leaderboard.length === 20,
                    weekRank: responseJson.data.week_rank !== null ? responseJson.data.week_rank : [],
                    monthRank: responseJson.data.month_rank !== null ? responseJson.data.month_rank : [],
                });
            }
        })
    }

    onLoadMore() {
        if (!this.state.isLoaderShow && this.state.hasMore) {
            this.setState({ hasMore: false })
            this.getLeaderboard()
        }
    }





    /**
     * @description Event of tab click (Live, Upcoming, Completed)
     * @param selectedTab value of selected tab
     */
    onTabClick = _debounce((selectedTab) => {
        this.setState({ selectedTab: selectedTab }, () => {
            this.getLeaderboard()
        });
    }, 300)


    render() {
        const HeaderOption = {
            back: true,
            notification: true,
            title: AppLabels.YOUR_STATS,
            hideShadow: true,
            isPrimary: DARK_THEME_ENABLE ? false : true
        }
        const { selectedTab, weekRank, monthRank } = this.state
        return (
            <MyContext.Consumer>
                {(context) => (
                    <div className="web-container">
                        <Helmet titleTemplate={`${MetaData.template} | %s`}>
                            <title>{MetaData.leaderboard.title}</title>
                            <meta name="description" content={MetaData.leaderboard.description} />
                            <meta name="keywords" content={MetaData.leaderboard.keywords}></meta>
                        </Helmet>
                        <CustomHeader
                            ref={(ref) => this.headerRef = ref}
                            HeaderOption={HeaderOption}
                            {...this.props} />
                        <Row>
                            <Col sm={12}>

                                <div className="leaderboard-wrapper pickem-leaderbord dashboard-container without-sports-tab ">
                                    <div className="stats-header">
                                        <div className="stats-header-item">
                                            <h4>{weekRank.user_rank ? weekRank.user_rank : "-"}</h4>
                                            <div className="stats-info">
                                                <span>{AppLabels.THIS_WEEK_RANK}</span>
                                                <span>{weekRank.coins ? weekRank.coins : "-"} {AppLabels.PTS}</span>
                                            </div>
                                        </div>
                                        <div className="stats-header-item">
                                            <h4>{monthRank.user_rank ? monthRank.user_rank : "-"}</h4>
                                            <div className="stats-info">
                                                <span>{AppLabels.THIS_MONTH_RANK}</span>
                                                <span>{monthRank.user_rank ? monthRank.user_rank : "-"} {AppLabels.PTS}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="tabs-custom p-t-10">
                                        <Tabs defaultActiveKey={selectedTab} id={'leaderboard-tab'}>
                                            <Row className="clearfix">
                                                <Col className="" xs={12}>
                                                    <Nav>
                                                        <NavItem onClick={() => this.onTabClick(1)} eventKey={1} className="live-contest"> {AppLabels.WEEKS} </NavItem>
                                                        <NavItem onClick={() => this.onTabClick(2)} eventKey={2}>{AppLabels.MONTHS}</NavItem>
                                                    </Nav>
                                                </Col>
                                                <Col xs={12}>
                                                    <Tab.Content animation>
                                                        <Tab.Pane eventKey={1}>
                                                            {
                                                                (this.state.leaderboardList.length == 0 && this.state.isLoaderShow) ?
                                                                    this.state.ShimmerList.map((item, index) => {
                                                                        return (
                                                                            <Shimmer key={index} />
                                                                        )
                                                                    })
                                                                    :
                                                                    (this.state.leaderboardList.length == 0 && !this.state.isLoaderShow) ?
                                                                        <NoDataView
                                                                            BG_IMAGE={Images.no_data_bg_image}
                                                                            CENTER_IMAGE={Images.teams_ic}
                                                                            MESSAGE_1={AppLabels.MORE_COMING_SOON}
                                                                            MESSAGE_2={''}
                                                                            BUTTON_TEXT={AppLabels.GO_TO_MY_CONTEST}
                                                                            onClick={this.goBack.bind(this)}
                                                                        />
                                                                        :

                                                                        <div>
                                                                            <div className="leaderboard-header m-t-10">

                                                                                <div className="ranking-list wid-full user-list-header">
                                                                                    <div className="display-table-cell text-left">
                                                                                        <div className="list-header-text text-left">{AppLabels.WEEKS}</div>
                                                                                    </div>
                                                                                    <div className="display-table-cell pl-1 pointer-cursor">
                                                                                        <div className="list-header-text left pl6">{AppLabels.RANK}</div>
                                                                                    </div>
                                                                                    <div className="display-table-cell">
                                                                                        <div className="list-header-text text-right mr10">{AppLabels.PTS}</div>
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                            <div className='p-height' id='scrollableTarget'>
                                                                                <InfiniteScroll
                                                                                    dataLength={this.state.leaderboardList.length}
                                                                                    next={() => this.onLoadMore()}
                                                                                    hasMore={!this.state.isLoaderShow && this.state.hasMore}
                                                                                    scrollableTarget={'scrollableTarget'}
                                                                                    loader={
                                                                                        this.state.isLoadMoreLoaderShow &&
                                                                                        <h4 className='table-loader'>{AppLabels.LOADING_MSG}</h4>
                                                                                    }>
                                                                                    <div className="leaderboard-listing">

                                                                                        {_Map(this.state.leaderboardList, (item, idx) => {

                                                                                            return (
                                                                                                <div className="ranking-list wid-full" key={idx}>
                                                                                                    <div className="display-table-cell text-left">
                                                                                                        <div>{item.label}</div>
                                                                                                    </div>
                                                                                                    <div className="display-table-cell pl-1 pos-r">
                                                                                                        <div className="user-name-container">
                                                                                                            <div className="points">{item.user_rank}</div>
                                                                                                        </div>
                                                                                                    </div>
                                                                                                    <div className="display-table-cell">
                                                                                                        <div className="points">{item.coins}</div>
                                                                                                    </div>
                                                                                                </div>
                                                                                            )
                                                                                        })}

                                                                                    </div>

                                                                                </InfiniteScroll>
                                                                            </div>


                                                                        </div>
                                                            }
                                                        </Tab.Pane>
                                                        <Tab.Pane eventKey={2}>
                                                            {
                                                                (this.state.leaderboardList.length == 0 && this.state.isLoaderShow) ?
                                                                    this.state.ShimmerList.map((item, index) => {
                                                                        return (
                                                                            <Shimmer key={index} />
                                                                        )
                                                                    })
                                                                    :
                                                                    (this.state.leaderboardList.length == 0 && !this.state.isLoaderShow) ?
                                                                        <NoDataView
                                                                            BG_IMAGE={Images.no_data_bg_image}
                                                                            CENTER_IMAGE={Images.teams_ic}
                                                                            MESSAGE_1={AppLabels.MORE_COMING_SOON}
                                                                            MESSAGE_2={''}
                                                                            BUTTON_TEXT={AppLabels.GO_TO_MY_CONTEST}
                                                                            onClick={this.goBack.bind(this)}
                                                                        />
                                                                        :

                                                                        <div>
                                                                            <div className="leaderboard-header m-t-10">

                                                                                <div className="ranking-list wid-full user-list-header">
                                                                                    <div className="display-table-cell text-left">
                                                                                        <div className="list-header-text text-left">{AppLabels.MONTHS}</div>
                                                                                    </div>
                                                                                    <div className="display-table-cell pl-1 pointer-cursor">
                                                                                        <div className="list-header-text left pl6">{AppLabels.RANK}</div>
                                                                                    </div>
                                                                                    <div className="display-table-cell">
                                                                                        <div className="list-header-text text-right mr10">{AppLabels.PTS}</div>
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                            <div className='p-height' id='scrollableTarget'>
                                                                                <InfiniteScroll
                                                                                    dataLength={this.state.leaderboardList.length}
                                                                                    next={() => this.onLoadMore()}
                                                                                    hasMore={!this.state.isLoaderShow && this.state.hasMore}
                                                                                    scrollableTarget={'scrollableTarget'}
                                                                                    loader={
                                                                                        this.state.isLoadMoreLoaderShow &&
                                                                                        <h4 className='table-loader'>{AppLabels.LOADING_MSG}</h4>
                                                                                    }>
                                                                                    <div className="leaderboard-listing">

                                                                                        {_Map(this.state.leaderboardList, (item, idx) => {

                                                                                            return (
                                                                                                <div className="ranking-list wid-full" key={idx}>
                                                                                                    <div className="display-table-cell text-left">
                                                                                                        <div>{item.label}</div>
                                                                                                    </div>
                                                                                                    <div className="display-table-cell pl-1 pos-r">
                                                                                                        <div className="user-name-container">
                                                                                                            <div className="points">{item.user_rank}</div>
                                                                                                        </div>
                                                                                                    </div>
                                                                                                    <div className="display-table-cell">
                                                                                                        <div className="points">{item.coins}</div>
                                                                                                    </div>
                                                                                                </div>
                                                                                            )
                                                                                        })}

                                                                                    </div>

                                                                                </InfiniteScroll>
                                                                            </div>


                                                                        </div>
                                                            }
                                                        </Tab.Pane>
                                                    </Tab.Content>
                                                </Col>
                                            </Row>
                                        </Tabs>
                                    </div>

                                </div>
                            </Col>
                        </Row>


                    </div>
                )}
            </MyContext.Consumer>
        )
    }
}
