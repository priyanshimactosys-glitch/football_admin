import React from 'react';
import { Utilities, _isUndefined, _isEmpty, _debounce, _filter, _Map, isResponsiveModule } from '../../Utilities/Utilities';
import { my_contest_config } from '../../JsonFiles';
import { getPTMyContest } from '../../WSHelper/WSCallings';
import Images from '../../components/images';
import WSManager from "../../WSHelper/WSManager";
import  { AppLabels } from "../../helper/AppLabels";
import * as Constants from "../../helper/Constants";
import queryString from 'query-string';
import CustomHeader from '../../components/CustomHeader';
import { NoDataView } from '../CustomComponent';
import PTCardTournament from './PTCardTournament';
import { Trans } from 'react-i18next';
import ls from 'local-storage';
export default class PTMyContest extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            isLoaderShow: false,
            liveContestList: [],
            upcomingContestList: [],
            ShimmerList: [1, 2, 3, 4, 5],
            completedContestList: [],
            sports_id: ls.get("selectedSports") || Constants.AppSelectedSport ? Constants.AppSelectedSport : '',
            selectedTab: (this.props.location && this.props.location.state) ? (this.props.location.state.from == 'notification' || this.props.location.state.from == 'lobby-completed' ? Constants.CONTEST_COMPLETED : this.props.location.state.from == 'lobby-live' ? Constants.CONTEST_LIVE : Constants.CONTEST_UPCOMING) : Constants.CONTEST_UPCOMING,
            tournamentCard: []
        }
    }
    componentDidMount() {
        Utilities.setScreenName('contests')
        Utilities.handleAppBackManage('my-contest')
        WSManager.setH2hMessage(false)
        let url = this.props.location.search;
        let urlParams = queryString.parse(url);
        let contest = urlParams.contest;
        if (contest in my_contest_config.contest_url) {
            let { sports_id } = this.state;
            sports_id =  ls.get("selectedSports") || Constants.AppSelectedSport;
            this.setState({ selectedTab: my_contest_config.contest_url[contest], sports_id }, () => {
                this.getMyCollectionsList(this.state.selectedTab)
            })
        }
        else {
            if (contest in my_contest_config.contest) {
                this.props.history.replace("/my-contests/pickem-tournament?contest=" + my_contest_config.contest[contest])
            }
            else {
                this.props.history.replace("/my-contests/pickem-tournament?contest=" + my_contest_config.contest[this.state.selectedTab])
            }
            this.setState({ sports_id:  ls.get("selectedSports") || Constants.AppSelectedSport }, () => {
                this.getMyCollectionsList(this.state.selectedTab)
            })
        }
    }
    UNSAFE_componentWillReceiveProps(nextProps) {
        if (WSManager.loggedIn() && this.props.history.location.pathname == '/my-contests/pickem-tournament') {
            if (this.state.sports_id != nextProps.selectedSport) {
                this.reload(nextProps);
            }
            else {
                let url = this.props.location.search;
                let urlParams = queryString.parse(url);
                let contest = urlParams.contest;
                if (contest in my_contest_config.contest_url) {
                    let { sports_id } = this.state;
                    sports_id =  ls.get("selectedSports") || Constants.AppSelectedSport;
                    let tmpSelectedTab = my_contest_config.contest_url[contest];
                    if (this.state.selectedTab != tmpSelectedTab || this.state.sports_id != ( ls.get("selectedSports") || Constants.AppSelectedSport)) {
                        this.setState({ selectedTab: my_contest_config.contest_url[contest], sports_id }, () => {
                            this.getMyCollectionsList(this.state.selectedTab)
                        })
                    }
                }
                else {
                    if (contest in my_contest_config.contest) {
                        this.props.history.replace("/my-contests/pickem-tournament?contest=" + my_contest_config.contest[contest])
                    }
                    else {
                        this.props.history.replace("/my-contests/pickem-tournament?contest=" + my_contest_config.contest[this.state.selectedTab])
                    }
                }
            }
        }
    }
    goLobby = () => {
        this.props.history.push({ pathname: '/' })
    }
    onTabClick = _debounce((selectedTab) => {
        window.history.replaceState("", "", "/my-contests/pickem-tournament?contest=" + my_contest_config.contest[selectedTab]);
        this.setState({ selectedTab: selectedTab }, () => {
            this.getMyCollectionsList(this.state.selectedTab)
        });
    }, 300)
    getMyCollectionsList = async (status) => {
        var param = {
            "sports_id":  ls.get("selectedSports") || Constants.AppSelectedSport,
            is_previous: 1
        }
        this.setState({ isLoaderShow: true })
        let apiStatus = getPTMyContest
        var responseJson = await apiStatus(param);
        this.setState({ tournamentCard: responseJson.data, isLoaderShow: false })
    }
    reload = (nextProps) => {
        if (window.location.pathname.startsWith("/my-contests/pickem-tournament")) {
            this.setState({ completedContestList: [], liveContestList: [], upcomingContestList: [], sports_id: nextProps.selectedSport }, () => {
                this.getMyCollectionsList(this.state.selectedTab)
            })
        }
    }
    gotoDetails = (item) => {
        Constants.setValue.setAppSelectedSport(item.sports_id);
        this.props.history.push({
            pathname: '/' + Utilities.getPTSelectedSportsForUrl(item.sports_id).toLowerCase() + '/pickem/detail/' + item.tournament_id,
            state: {
                tourId: item.tournament_id
            }
        })
    }
    showCompltedList = (sports_id) => {
        if(WSManager.loggedIn()){
            this.props.history.push({
                pathname: '/' + Utilities.getPTSelectedSportsForUrl(sports_id).toLowerCase() + '/pickem-tournament-completed-list' 
            })
        }
        else{
            setTimeout(() => {
                this.props.history.push({ pathname: '/signup' })
                Utilities.showToast(AppLabels.Please_Login_Signup_First, 3000);
            }, 10);
        }
    }
    render() {
        const {
            tournamentCard
        } = this.state;
        let HeaderOption = {
            title: AppLabels.MY_CONTEST,
            notification: true,
            hideShadow: true,
            back: true,
            isPrimary: Constants.DARK_THEME_ENABLE ? false : true
        };
        return (
                    <div className={" my-contest-style tab-two-height web-container-fixed pickem-tour-mycontest"}>
                        {!this.props.hideHeader &&
                            <CustomHeader {...this.props} HeaderOption={HeaderOption} />
                        }
                        <div {...{ className: `tour-backheader mt-3  pad ${isResponsiveModule(1)}` }}>
                            <div className="row">
                                <div className="col">
                                    <div className="backheader-lft without-back">
                                        <div className="tour-back-title"><Trans>My Contests</Trans></div>
                                    </div>
                                </div>
                                <div className="col-auto main-action-wrap">
                                    <a className='none-line' onClick={() => this.showCompltedList(Constants.AppSelectedSport)}>
                                    {AppLabels.VIEW_ALL} {" "}{AppLabels.COMPLETED}
                                    </a>
                                </div>
                            </div>
                        </div>
                        {
                            tournamentCard && tournamentCard.length > 0 &&
                            <div {...{className: `tour-list tour-list-new ${isResponsiveModule(1)}`}}>
                                {
                                    _Map(tournamentCard, (item, idx) => {
                                        return (
                                            <PTCardTournament
                                                item={item}
                                                KEY={idx}
                                                gotoDetails={() => this.gotoDetails(item)}
                                            />
                                        )
                                    })
                                }
                            </div>
                        }
                        {
                            tournamentCard && tournamentCard.length == 0 &&
                            <NoDataView
                                BG_IMAGE={Images.no_data_bg_image}
                                CENTER_IMAGE={Constants.DARK_THEME_ENABLE ? Images.DT_BRAND_LOGO_FULL : Images.NO_DATA_VIEW}
                                MESSAGE_1={AppLabels.NO_FIXTURES_MSG1}
                            />
                        }
                        <div {...{className: `all-completed-view all-completed-view-new ${isResponsiveModule(1)}`}} onClick={() => this.showCompltedList(Constants.AppSelectedSport)}>
                            <div className="completed-text">{AppLabels.VIEW_ALL} {" "}{AppLabels.COMPLETED}</div>
                        </div>
                    </div>
        )
    }
}