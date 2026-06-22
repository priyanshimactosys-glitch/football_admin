import React from 'react';
import { Utilities, _isUndefined, _isEmpty, _debounce, _filter, _Map, isResponsiveModule } from '../../Utilities/Utilities';
import { getPTMyContest } from '../../WSHelper/WSCallings';
import Images from '../../components/images';
import  { AppLabels } from "../../helper/AppLabels";
import * as Constants from "../../helper/Constants";
import CustomHeader from '../../components/CustomHeader';
import { NoDataView } from '../CustomComponent';
import PTCardTournament from './PTCardTournament';
import { Trans } from 'react-i18next';
import ls from 'local-storage';
export default class PTCompletedList extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            isLoaderShow: false,
            ShimmerList: [1, 2, 3, 4, 5],
            tournamentCard: []
        }
    }
    componentDidMount() {
      this.getMyCollectionsList()
    }
    getMyCollectionsList = async (status) => {
        var param = {
            "sports_id":  ls.get("selectedSports") || Constants.AppSelectedSport,
            "status": 2,
        }
        this.setState({ isLoaderShow: true })
        let apiStatus = getPTMyContest
        var responseJson = await apiStatus(param);
        this.setState({ tournamentCard: responseJson.data, isLoaderShow: false })
    }
    gotoDetails = (item) => {
        this.props.history.push({
            pathname: '/' + Utilities.getPTSelectedSportsForUrl( ls.get("selectedSports") || Constants.AppSelectedSport).toLowerCase() + '/pickem/detail/' + item.tournament_id,
            state: {
                tourId: item.tournament_id
            }
        })
    }
    render() {
        const { tournamentCard
        } = this.state;
        let HeaderOption = {
            title: AppLabels.COMPLETED_PT_TOUR,
            back: true,
            MLogo: false,
            hideShadow: true,
            isPrimary: Constants.DARK_THEME_ENABLE ? false : true,
            notification: false,
            title_text_view :true
        };
        return (
                    <div {...{className: `web-container my-contest-style tab-two-height web-container-fixed pickem-tour-mycontest mt-3 ${isResponsiveModule(1)}`}}>
                        {!this.props.hideHeader &&
                            <CustomHeader {...this.props} HeaderOption={HeaderOption} />
                        }
                        {
                            isResponsiveModule() &&
                            <div {...{ className: `tour-backheader pad ${isResponsiveModule(1)}` }}>
                                <div className="row">
                                <div className="col">
                                    <div className="backheader-lft">
                                        <button className='btn btn-back-custom btn-rounded' onClick={() => this.props.history.goBack()}><Trans>Back</Trans></button>
                                        <div className="tour-back-title"><Trans>Completed Tournament</Trans></div>
                                    </div>
                                </div>
                                </div>
                            </div>
                        }
                        {
                            tournamentCard && tournamentCard.length > 0 &&
                            <div {...{className: `tour-list tour-list-new  ${isResponsiveModule() ? 'tour-list-new-p' : ''}`}}>
                                {
                                    _Map(tournamentCard, (item, idx) => {
                                        return (
                                            <PTCardTournament
                                                item={item}
                                                KEY={idx}
                                                gotoDetails={() => this.gotoDetails(item)}
                                                is_completed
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
                    </div>
        )
    }
}
