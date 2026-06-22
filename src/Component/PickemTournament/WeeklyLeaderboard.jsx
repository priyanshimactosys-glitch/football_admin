import React from 'react';
import { Modal } from 'react-bootstrap';
import Images from '../../components/images';
import { Utilities, _Map, _filter, _isEmpty, _isNull, formatEntryFee, isResponsiveModule } from '../../Utilities/Utilities';
import { Trans } from 'react-i18next';
import { NoDataView } from 'Component/CustomComponent';
import { AL, AppLabels } from 'helper/AppLabels';
import { DARK_THEME_ENABLE } from 'helper/Constants';
import LazyImage from 'LazyImage';
import PTFixtureDetailModal from './PTFixtureDetailModal';
import ls from "local-storage";
import { getLineupWithScore } from 'WSHelper/WSCallings';
import * as WSC from "WSHelper/WSConstants";

export default class WeeklyLeaderboard extends React.Component {
    constructor(props, context) {
        super(props, context);
        this.state = {
            showFixDetail : false,
            activeUserDetail : ''
        };

    }

    openFixDetail = (item) => {
        this.setState({
            showFixDetail: true,
            activeUserDetail: item,
        });
    };

    hideFixDetail = () => {
        this.setState({
            showFixDetail: false,
            activeUserDetail: "",
            showFieldView: false,
        });
    };

    showFieldView = (item) => {
        let teamname = item.name.split(" vs ");
        item["home"] = teamname[0];
        item["away"] = teamname[1];
        let param = {
          lineup_master_contest_id: item.lmc_id,
          sports_id: ls.get("selectedSports"),
        };
        let apiCall = getLineupWithScore;
        apiCall(param).then((responseJson) => {
          if (responseJson.response_code == WSC.successCode) {
            this.setState(
              {
                AllLineUPData: responseJson.data,
              },
              () => {
                this.setState({
                  showFieldView: true,
                  activeFix: item,
                });
              }
            );
          }
        });
      };


    render() {
        const { show, hide, isResponsive, weeklyLBData , detail} = this.props;
        const { showFixDetail, activeUserDetail } = this.state;

        return (
            <Modal
                show={show}
                dialogClassName={`custom-modal tour-detail-modal tour-detail-view weekly-prize-modal ${isResponsiveModule(1)}`}
                className="center-modal"
                bsClass={`${isResponsive ? 'responsive-modal' : ''} modal`}
            >
                <Modal.Header>
                    <h2><Trans>weekly Leaderboard</Trans></h2>

                    <span onClick={hide} className="mdl-close">
                        <i className="icon-close"></i>
                    </span>
                </Modal.Header>

                <Modal.Body>
                    <>
                        {((weeklyLBData.own && weeklyLBData.own.length != 0) || (weeklyLBData.other && weeklyLBData.other.length > 0)) ?
                            <div className="leaderboard-table">
                                <div className="leaderboard-header">
                                    <div className="rank-user-view">
                                        <div className="rank-text">{AppLabels.RANK}</div>
                                        <div className="user-text rank-text">{AppLabels.USER}</div>
                                    </div>
                                    <div className="prize-section rank-text">
                                        {AppLabels.PRIZE}
                                    </div>
                                </div>

                                {weeklyLBData.own && weeklyLBData.own.length != 0 && <div className="leaderboard-body leaderboard-body-you">
                                    <div className="rank-user-view" onClick={() => this.openFixDetail(weeklyLBData.own)}>
                                        <div className="rank-view">{weeklyLBData.own.week_rank}</div>
                                        <div className="user-view">
                                            <LazyImage src={weeklyLBData.own && weeklyLBData.own.image ? Utilities.getThumbURL(weeklyLBData.own.image) : Images.DEFAULT_AVATAR} alt="" />
                                            <div className="rank-name-view">
                                                <div className="username-text">{weeklyLBData.own && AppLabels.YOU}</div>
                                                <div className="pts-text">{weeklyLBData.own && weeklyLBData.own.total_score > 0 ? <>{parseFloat(weeklyLBData.own.total_score).toFixed(0)}{AppLabels.PTS}</> : '--'}</div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="prize-text">
                                        {
                                            weeklyLBData.own.amount > 0 ? <>{Utilities.getMasterData().currency_code} {formatEntryFee(weeklyLBData.own.amount)}</>
                                                :
                                                weeklyLBData.own.bonus > 0 ? <><i className='icon-bonus' /> {formatEntryFee(weeklyLBData.own.bonus)}</>
                                                    :
                                                    weeklyLBData.own.coin > 0 ? <><LazyImage src={Images.IC_COIN} width="20px" height="20px" alt="" /> {weeklyLBData.own.coin}</> :
                                                        !_isNull(weeklyLBData.own.merchandise) ? <><LazyImage src={Images.IC_COIN} alt="" /> {weeklyLBData.own.merchandise}</> : '--'
                                        }

                                    </div>
                                </div>}
                                {weeklyLBData.other && weeklyLBData.other.length > 0 &&
                                    weeklyLBData.other.map((item, idx) => {
                                        return (
                                            <div className="leaderboard-body" key={idx}>
                                                <div className="rank-user-view" onClick={() => this.openFixDetail(item)}>
                                                    <div className="rank-view">{item.week_rank}</div>
                                                    <div className="user-view">
                                                        <LazyImage src={item.image ? Utilities.getThumbURL(item.image) : Images.DEFAULT_AVATAR} alt="" />
                                                        <div className="rank-name-view">
                                                            <div className="username-text">{item.user_name}</div>
                                                            <div className="pts-text">{item.total_score > 0 ? <>{parseFloat(item.total_score).toFixed(0)}{AppLabels.PTS}</> : '--'}</div>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="prize-text">
                                                    {
                                                        item.amount > 0 ? <>{Utilities.getMasterData().currency_code} {formatEntryFee(item.amount)}</>
                                                            :
                                                            item.bonus > 0 ? <><i className='icon-bonus' /> {formatEntryFee(item.bonus)}</>
                                                                :
                                                                item.coin > 0 ? <><LazyImage src={Images.IC_COIN} width="20px" height="20px" alt="" /> {item.coin}</> :
                                                                    !_isNull(item.merchandise) ? item.merchandise : '--'
                                                    }

                                                </div>
                                            </div>
                                        )
                                    })

                                }

                            </div> :
                            <NoDataView
                                BG_IMAGE={Images.no_data_bg_image}
                                CENTER_IMAGE={DARK_THEME_ENABLE ? Images.DT_BRAND_LOGO_FULL : Images.NO_DATA_VIEW}
                                MESSAGE_1={AL.NO_DATA_AVAILABLE}
                                isWeek={true}
                            />}
                        {showFixDetail && (
                            <PTFixtureDetailModal
                                {...this.props}
                                show={showFixDetail}
                                hide={this.hideFixDetail}
                                activeUserDetail={activeUserDetail}
                                showFieldView={this.showFieldView}
                                details={detail}
                                isResponsive={isResponsiveModule()}
                            />
                        )}
                    </>
                </Modal.Body>
            </Modal>
        );
    }
}
