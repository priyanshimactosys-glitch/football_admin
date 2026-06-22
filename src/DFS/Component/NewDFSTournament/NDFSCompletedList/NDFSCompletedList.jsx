import React, { Component } from 'react';
import { AL } from "helper/AppLabels";
import Images from 'components/images';
import { getDFSTTournamentList } from 'WSHelper/WSCallings';
import { _times, Utilities, _Map, isResponsiveModule } from 'Utilities/Utilities';
import CustomHeader from 'components/CustomHeader';
import { AppSelectedSport, DARK_THEME_ENABLE } from 'helper/Constants';
import NDFSTourCard from '../NDFSTourCard';
import { NoDataView } from 'Component/CustomComponent';
import { Trans } from 'react-i18next';
import ls from 'local-storage';

class NDFSCompletedList extends Component {
    constructor(props) {
        super(props)
        this.state = {
            tournamentList: [],
            isListLoading: false,
            showHTP: false,
            showRulesModal: false,
            BannerList: [],
            leaderboardData: [],
            isLoaderShow: false,
            ownList: [],
            pageNo: 1,
            hasMore: true,
            page_size: 20,
            selectvalue: [],
            selectedOption: [],
            activeUserDetail: [],
            showFieldView: false,
            showFixDetail: false,
            activeFix: '',
            AllLineUPData: ''
        }
    }

    componentDidMount = () => {
        this.getTourList()
    }

    getTourList = async () => {
        if (AppSelectedSport == null)
            return;
        this.setState({
            isListLoading: true
        })
        let param = {
            "sports_id": ls.get("selectedSports") || AppSelectedSport,
            "status": 2
        }
        let apiResponse = await getDFSTTournamentList(param)
        let data = apiResponse.data;
        let tournamentFilterData = data.filter((item, idx) => {
            return (item.status == 3 ? item :
                Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') > Utilities.getFormatedDateTime(Utilities.getUtcToLocal(item.start_date), 'YYYY-MM-DD HH:mm ')
            )
        })
        let dataTournament = tournamentFilterData.map((item, idx) => {
            return { "label": item.name, "value": item.tournament_id, "statusItem": item.status, "startedDate": item.start_date }
        })

        if (apiResponse) {
            this.setState({
                tournamentList: apiResponse.data,
                isListLoading: false,
                selectvalue: dataTournament,
                selectedOption: dataTournament[0]
            })
        }
    }

    goToDetail = (item) => {
        this.props.history.push({
            pathname: '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/dfs-tournament-detail/' + item.tournament_id,
            state: {
                tourId: item.tournament_id,
                completedItem: true
            }
        })
    }




    render() {
        const { tournamentList, isListLoading } = this.state;
        const HeaderOption = {
            back: true,
            MLogo: false,
            hideShadow: true,
            isPrimary: DARK_THEME_ENABLE ? false : true,
            notification: false,
            title: AL.COMPLETED_DFS_TOUR,
            title_text_view: true,
            isFrom: 'ndfs-tour'
        }
        return (
                    <div {...{ className: `web-container my-contest-style tab-two-height web-container-fixed pickem-tour-mycontest mt-3 ${isResponsiveModule(1)}` }}>

                        {!this.props.hideHeader &&
                            <CustomHeader {...this.props} HeaderOption={HeaderOption} />
                        }
                        {
                            isResponsiveModule() &&
                            <div {...{ className: `tour-backheader pad ${isResponsiveModule(1)}` }}>
                                <div className="row">
                                    <div className="col">
                                        <div className="backheader-lft">
                                            <button className='btn btn-back-link' onClick={() => this.props.history.goBack()}>
                                            <i className='icon-left-arrow' />
                                            </button>
                                            <div className="tour-back-title"><Trans>Completed Tournament</Trans></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        }

                        {
                            !isListLoading && tournamentList && tournamentList.length > 0 &&
                            <div {...{ className: `tour-list tour-list-new dfs-list-row  ${isResponsiveModule() ? 'tour-list-new-p' : ''}` }}>
                                {
                                    _Map(tournamentList, (item, idx) => {
                                        return (
                                            <NDFSTourCard
                                                item={item}
                                                KEY={idx}
                                                goToDetail={() => this.goToDetail(item)}
                                                is_completed
                                            />
                                        )
                                    })
                                }
                            </div>
                        }
                        {
                                !isListLoading && tournamentList && tournamentList.length == 0 &&
                                <NoDataView
                                    BG_IMAGE={Images.no_data_bg_image}
                                    CENTER_IMAGE={DARK_THEME_ENABLE ? Images.DT_BRAND_LOGO_FULL : Images.NO_DATA_VIEW}
                                    MESSAGE_1={AL.NO_DATA_AVAILABLE}
                                />
                            }
                    </div>
        );
    }
}

export default NDFSCompletedList;

