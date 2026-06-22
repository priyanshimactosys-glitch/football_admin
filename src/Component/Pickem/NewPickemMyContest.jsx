import React from 'react';
import { Tab, Row, Col, Nav, NavItem } from 'react-bootstrap';
import { MyContext } from '../../InitialSetup/MyProvider';
import { _debounce } from '../../Utilities/Utilities';
import { NewPickemUpcoming, NewPickemLive, NewPickemCompleted } from './index';
import { my_contest_config } from '../../JsonFiles';
import Skeleton from 'react-loading-skeleton';
import queryString from 'query-string';
import CustomHeader from '../../components/CustomHeader';
import WSManager from "../../WSHelper/WSManager";
import * as AL from "../../helper/AppLabels";
import * as Constants from "../../helper/Constants";

/**
  * @class MyContest
  * @description My contest listing of current loggedin user for selected sports
  * @author Vinfotech
*/
class NewPickemMyContest extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            isLoaderShow: false,
            selectedTab: (this.props.location && this.props.location.state) ? (this.props.location.state.from == 'notification' ? Constants.CONTEST_COMPLETED : Constants.CONTEST_UPCOMING) : Constants.CONTEST_UPCOMING,
            sports_id: Constants.AppSelectedSport ? Constants.AppSelectedSport : '',
            selectedFixture: '',
            refreshList: true
        }
    }

    componentDidMount() {
        let url = this.props.location.search;
        let urlParams = queryString.parse(url);

        let contest = urlParams.contest;
        if (contest in my_contest_config.contest_url) {
            let sports_id = Constants.AppSelectedSport;
            this.setState({ selectedTab: my_contest_config.contest_url[contest], sports_id }, () => {
            })
        }
        else {
            if (contest in my_contest_config.contest) {
                this.props.history.replace("/my-contests?contest=" + my_contest_config.contest[contest])
            }
            else {
                this.props.history.replace("/my-contests?contest=" + my_contest_config.contest[this.state.selectedTab])
            }
        }
    }


    UNSAFE_componentWillReceiveProps(nextProps) {
        if (WSManager.loggedIn() && this.props.history.location.pathname == '/my-contests') {

            if (this.state.sports_id != nextProps.selectedSport) {
                this.reload(nextProps);
            }
            else {
                var url = this.props.location.search;
                if (window.location.search != url) {
                    url = window.location.search;
                }
                let urlParams = queryString.parse(url);
                let contest = urlParams.contest;
                if (contest in my_contest_config.contest_url) {
                    let sports_id = Constants.AppSelectedSport;
                    if (my_contest_config.contest_url[contest] != this.state.selectedTab) {
                        this.setState({ selectedTab: my_contest_config.contest_url[contest], sports_id }, () => {
                        })
                    } else {
                        this.setState({ sports_id })
                    }
                }
                else {
                    if (contest in my_contest_config.contest) {
                        this.props.history.replace("/my-contests?contest=" + my_contest_config.contest[contest])
                    }
                    else {
                        this.props.history.replace("/my-contests?contest=" + my_contest_config.contest[this.state.selectedTab])
                    }
                }
            }
        }
    }

    /**
     * @description Call this function when you want to go fo lobby screen
    */
    goToLobby = () => {
        this.props.history.push({ pathname: '/' })
    }

    /**
     * @description Event of tab click (Live, Upcoming, Completed)
     * @param selectedTab value of selected tab
     */
    onTabClick = _debounce((selectedTab) => {
        if (this.state.selectedTab !== selectedTab) {
            window.history.replaceState("", "", "/my-contests?contest=" + my_contest_config.contest[selectedTab]);
            this.setState({
                selectedTab: selectedTab,
            }, () => {
            });
        }
    }, 300)


    /**
     * @description This function is called when sports changed from header
     * @static A static function 
    */
    reload = (nextProps) => {
        if (window.location.pathname.startsWith("/my-contests")) {
            this.setState({
                sports_id: nextProps.selectedSport,
                refreshList: false
            }, () => {
                this.setState({
                    refreshList: true
                })
            })
        }
    }

    /**
     * @description This function render all UI components. It is the React lifecycle methods that called after @see componentWillMount()
     * @return UI Components
    */
    render() {

        let HeaderOption = {
            title: AL.MY_CONTEST,
            notification: true,
            hideShadow: true,
            back: true,
            isPrimary: Constants.DARK_THEME_ENABLE ? false : true
        };

        return (
            <MyContext.Consumer>
                {(context) => (
                    <div className={"web-container open-predict-web-container my-contest-style tab-two-height web-container-fixed prediction-wrap-v" + (this.state.selectedTab == Constants.CONTEST_COMPLETED ? ' bg-white' : '')}>
                        {
                            !this.props.hideHeader &&
                            <CustomHeader {...this.props} HeaderOption={HeaderOption} />
                        }
                        <div className={"tabs-primary " + (!this.props.hideHeader ? ' mt50' : '')}>
                            <Tab.Container id='my-contest-tabs' activeKey={this.state.selectedTab} onSelect={() => console.log('clicked')} defaultActiveKey={this.state.selectedTab}>
                                <Row className="clearfix">
                                    <Col className="top-fixed my-contest-tab circular-tab new-tab" xs={12}>
                                        <Nav>
                                            <NavItem onClick={() => this.onTabClick(Constants.CONTEST_UPCOMING)} eventKey={Constants.CONTEST_UPCOMING}>{AL.UPCOMING}</NavItem>
                                            <NavItem onClick={() => this.onTabClick(Constants.CONTEST_LIVE)} eventKey={Constants.CONTEST_LIVE} className="live-contest"><span><span className="live-indicator"></span> {AL.LIVE} </span></NavItem>
                                            <NavItem onClick={() => this.onTabClick(Constants.CONTEST_COMPLETED)} eventKey={Constants.CONTEST_COMPLETED}>{AL.COMPLETED}</NavItem>
                                        </Nav>
                                    </Col>
                                    <Col className="top-tab-margin" xs={12}>
                                        <Tab.Content animation>
                                            <Tab.Pane eventKey={Constants.CONTEST_LIVE}>
                                                {
                                                    this.state.selectedTab == Constants.CONTEST_LIVE &&  this.state.refreshList &&
                                                    <NewPickemLive
                                                        {...this.props}
                                                        status={this.state.selectedTab}
                                                    />
                                                }
                                            </Tab.Pane>
                                            <Tab.Pane eventKey={Constants.CONTEST_UPCOMING}>
                                                {
                                                    this.state.selectedTab == Constants.CONTEST_UPCOMING &&  this.state.refreshList &&
                                                    <React.Fragment>
                                                        <NewPickemUpcoming
                                                            {...this.props}
                                                            status={this.state.selectedTab} 
                                                        />
                                                    </React.Fragment>
                                                }

                                            </Tab.Pane>
                                            <Tab.Pane eventKey={Constants.CONTEST_COMPLETED}>
                                                {
                                                     this.state.selectedTab == Constants.CONTEST_COMPLETED &&  this.state.refreshList &&
                                                    <NewPickemCompleted
                                                        {...this.props}
                                                        status={this.state.selectedTab}
                                                    />
                                                }

                                            </Tab.Pane>
                                        </Tab.Content>
                                    </Col>
                                </Row>
                            </Tab.Container>
                        </div>
                    </div>
                )}
            </MyContext.Consumer>
        )
    }
}

/**
  * @description Display shimmer effects while loading list
  * @return UI components
*/
const Shimmer = ({ idx }) => {
    return (
        <div className="contest-list pickem-lobby-shimmer">
            <div className="shimmer-container">
                <div className="shimmer-top-view">
                    <div className="shimmer-top-inner-view">
                        <div className="shimmer-image predict ">
                            <Skeleton width={24} height={24} circle={true} />
                        </div>
                        <div className="shimmer-line predict">
                            <Skeleton height={34} width={34} />
                        </div>                                                        
                        <div className="shimmer-line predict">
                            <Skeleton height={14} width={'50%'} />
                        </div>                                                        
                    </div>
                    <div className="shimmer-top-inner-view">
                        <div className="shimmer-image predict">
                            <Skeleton width={24} height={24} circle={true} />
                        </div>
                        <div className="shimmer-line predict">
                            <Skeleton height={34} width={34} />
                        </div>                                                        
                        <div className="shimmer-line predict">
                            <Skeleton height={14} width={'50%'} />
                        </div>                                                        
                    </div>
                </div>
                <div className="shimmer-bottom-view m-0">
                    <div className="progress-bar-default">
                        <Skeleton height={8} width={'100%'} />
                    </div>
                    <div className="progress-bar-default">
                        <Skeleton height={8} width={'100%'} />
                    </div>
                </div>
            </div>
        </div>
    )
}

export default NewPickemMyContest