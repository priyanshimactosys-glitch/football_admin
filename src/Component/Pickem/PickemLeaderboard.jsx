import React, { Suspense, lazy } from 'react';
import { Tab, Tabs, Row, Col, Nav, NavItem } from 'react-bootstrap';
import Images from '../../components/images';
import * as AppLabels from "../../helper/AppLabels";
import * as NC from "../../WSHelper/WSConstants";
import PickemLeaderboardItem from "./PickemLeaderboardItem";
import { MyContext } from '../../InitialSetup/MyProvider';
import { Helmet } from "react-helmet";
import MetaData from "../../helper/MetaData";
import Skeleton from 'react-loading-skeleton';
import { Utilities, _debounce } from '../../Utilities/Utilities';
import CustomHeader from '../../components/CustomHeader';
import { GetPickemLeaderboard, GetWeekList, GetMonthList } from '../../WSHelper/WSCallings';
import { NoDataView } from '../../Component/CustomComponent';
import { DARK_THEME_ENABLE } from '../../helper/Constants';
import LBAnimation from '../../Component/FantasyRefLeaderboard/LeaderboardAnimation';
const ReactSelectDD = lazy(()=>import('../CustomComponent/ReactSelectDD'));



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

export default class PickemLeaderboard extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            isLoaderShow: false,
            isLoadMoreLoaderShow: false,
            hasMore: true,
            leaderboardList: [],
            userRankList: [],
            ShimmerList: [1, 2, 3, 4, 5],
            status: '',
            selectedTab: 1,
            WeekList: [],
            selectedWeek: '',
            curentWeek: '',
            MonthList: [],
            selectedMonth: '',
            curentMonth: '',
            isCMounted: false
        }
        this.headerRef = React.createRef();
    }



    goBack() {
        this.props.history.goBack();
    }

    componentDidMount() {
        Utilities.setScreenName('leaderboard')
        
        this.getLeaderboard();
        this.GetWeeks()
        this.setState({isCMounted: true})
    }

    GetWeeks() {
        let param = {

        }
        this.setState({ isLoaderShow: true })
        GetWeekList(param).then((responseJson) => {

            if (responseJson && responseJson.response_code == NC.successCode) {
                this.setState({
                    WeekList: responseJson.data
                }, () => {
                    this.handleWeekChange(responseJson.data[0])
                });
                this.setState({ isLoaderShow: false })
            }
        })
    }
    GetMonths() {
        let param = {

        }
        this.setState({ isLoaderShow: true })
        GetMonthList(param).then((responseJson) => {

            if (responseJson && responseJson.response_code == NC.successCode) {

                this.setState({
                    MonthList: responseJson.data
                }, () => {
                    this.handleMonthChange(responseJson.data[0])
                });
                this.setState({ isLoaderShow: false })
            }
        })
    }


    getLeaderboard() {
        const { selectedTab, curentWeek, curentMonth } = this.state;
        var param = {

        }
        if (selectedTab == 1) {
            param = {
                "type": selectedTab,
                "week": curentWeek
            }
        } else {
            param = {
                "type": selectedTab,
                "month": curentMonth
            }
        }
        this.setState({ isLoaderShow: true })
        GetPickemLeaderboard(param).then((responseJson) => {
            setTimeout(() => {
                this.setState({ isLoaderShow: false })
            }, 100);
            if (responseJson && responseJson.response_code == NC.successCode) {
                this.setState({
                    leaderboardList: responseJson.data.leaderboard,
                    userRankList: responseJson.data.you !== null ? responseJson.data.you : [],
                    hasMore: responseJson.data.leaderboard.length === 20,
                });
            }
        })
    }


    /**
     * @description Event of tab click (Live, Upcoming, Completed)
     * @param selectedTab value of selected tab
     */
    onTabClick = _debounce((selectedTab) => {
        this.setState({ selectedTab: selectedTab }, () => {
            if (selectedTab == 2) {
                this.GetMonths()
            } else
                this.GetWeeks()
        });
    }, 300)

    handleWeekChange = (week) => {
        this.setState({ selectedWeek: week, curentWeek: week.week_id }, () => {
            this.getLeaderboard()
        })
    }

    handleMonthChange = (month) => {
        this.setState({ selectedMonth: month, curentMonth: month.month }, () => {
            this.getLeaderboard()
        })
    }



    render() {
        const HeaderOption = {
            back: true,
            notification: true,
            title: AppLabels.LEADERBOARD,
            hideShadow: true,
            isPrimary: DARK_THEME_ENABLE ? false : true
        }
        const leaderboardItemProps = {
            userRank: this.state.userRankList,
            leaderboardData: this.state.leaderboardList,
            selectedTab: this.state.selectedTab
        }
        const { selectedTab, WeekList, selectedWeek, MonthList, selectedMonth, isCMounted } = this.state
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
                                    <div className="tabs-custom p-t-10">
                                        <Tabs defaultActiveKey={selectedTab} id={'leaderboard-tab'}>
                                            <Row className="clearfix">
                                                <Col className="" xs={12}>
                                                    <Nav>
                                                        <NavItem onClick={() => this.onTabClick(1)} eventKey={1} className="live-contest">{AppLabels.WEEKLY} </NavItem>
                                                        <NavItem onClick={() => this.onTabClick(2)} eventKey={2}>{AppLabels.MONTHLY}</NavItem>
                                                    </Nav>
                                                </Col>
                                                <Col xs={12}>
                                                    <Tab.Content animation>
                                                        <Tab.Pane eventKey={1}>
                                                            <div className="custom-dropd">
                                                                {isCMounted && <Suspense fallback={<div />} ><ReactSelectDD
                                                                    onChange={this.handleWeekChange}
                                                                    classNamePrefix="secondary"
                                                                    options={WeekList}
                                                                    value={selectedWeek}
                                                                    arrowRenderer={this.arrowRenderer}
                                                                    placeholder="--"
                                                                    isSearchable={false}
                                                                    isClearable={false}
                                                                    theme={(theme) => ({
                                                                        ...theme,
                                                                        borderRadius: 0,
                                                                        colors: {
                                                                            ...theme.colors,
                                                                            primary: process.env.REACT_APP_PRIMARY_COLOR,
                                                                        },
                                                                    })}
                                                                /></Suspense>}
                                                            </div>
                                                            {
                                                                (this.state.userRankList.length == 0 && this.state.leaderboardList.length == 0 && this.state.isLoaderShow) ?
                                                                    this.state.ShimmerList.map((item, index) => {
                                                                        return (
                                                                            <Shimmer key={index} />
                                                                        )
                                                                    })
                                                                    :
                                                                    (this.state.userRankList.length == 0 && this.state.leaderboardList.length == 0 && !this.state.isLoaderShow) ?
                                                                        // <NoDataView
                                                                        //     BG_IMAGE={Images.no_data_bg_image}
                                                                        //     CENTER_IMAGE={Images.teams_ic}
                                                                        //     MESSAGE_1={AppLabels.MORE_COMING_SOON}
                                                                        //     MESSAGE_2={''}
                                                                        //     BUTTON_TEXT={AppLabels.GO_TO_MY_CONTEST}
                                                                        //     onClick={this.goBack.bind(this)}
                                                                        // />
                                                                        <div className="leaderbrd-ani-wrapper">
                                                                            <LBAnimation />
                                                                        </div>
                                                                        :

                                                                        <div>
                                                                            <div className="leaderboard-header">
                                                                                <PickemLeaderboardItem {...leaderboardItemProps} />
                                                                            </div>



                                                                        </div>
                                                            }
                                                        </Tab.Pane>
                                                        <Tab.Pane eventKey={2}>
                                                            <div className="custom-dropd">
                                                            {isCMounted && <Suspense fallback={<div />} ><ReactSelectDD
                                                                    onChange={this.handleMonthChange}
                                                                    classNamePrefix="secondary"
                                                                    options={MonthList}
                                                                    value={selectedMonth}
                                                                    arrowRenderer={this.arrowRenderer}
                                                                    placeholder="--"
                                                                    isSearchable={false}
                                                                    isClearable={false}
                                                                    theme={(theme) => ({
                                                                        ...theme,
                                                                        borderRadius: 0,
                                                                        colors: {
                                                                            ...theme.colors,
                                                                            primary: process.env.REACT_APP_PRIMARY_COLOR,
                                                                        },
                                                                    })}
                                                                /></Suspense>}
                                                            </div>
                                                            {
                                                                (this.state.userRankList.length == 0 && this.state.leaderboardList.length == 0 && this.state.isLoaderShow) ?
                                                                    this.state.ShimmerList.map((item, index) => {
                                                                        return (
                                                                            <Shimmer key={index} />
                                                                        )
                                                                    })
                                                                    :
                                                                    (this.state.userRankList.length == 0 && this.state.leaderboardList.length == 0 && !this.state.isLoaderShow) ?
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
                                                                            <div className="leaderboard-header">

                                                                                <PickemLeaderboardItem {...leaderboardItemProps} />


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
