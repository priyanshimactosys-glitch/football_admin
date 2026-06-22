import React from 'react';
import * as AppLabels from "../../helper/AppLabels";
import { Utilities, _Map } from '../../Utilities/Utilities';
import { withRouter } from "react-router-dom";


class PickemLeaderboardItem extends React.Component {
    goToDetails = (id) => {
        this.props.history.push({
            pathname: '/pickem/stats', state: {
                user_id: id,
                selectedTab: this.props.selectedTab
            }
        })
    }
    render() {
        let { userRank, leaderboardData } = this.props;
        return (
            <div>
                <div className="ranking-list my-ranking-list">
                    <div className="display-table-cell text-center">
                        <div className="rank">{userRank.user_rank}</div>
                    </div>
                    <div className={"display-table-cell pl-1  pt3 pb3"}>
                        <div className="user-name-container pointer-cursor" onClick={() => this.goToDetails(userRank.user_id)}>
                            {
                                <div className="user-name">{AppLabels.You}</div>
                            }
                        </div>
                    </div>
                    <div className="display-table-cell">
                        <div className="points">{userRank.coins}</div>
                    </div>
                    <div className='space' />

                </div>
                {
                    leaderboardData.length > 0 &&
                    <div>
                        <div className="ranking-list user-list-header">
                            <div className="display-table-cell text-center">
                                <div className="list-header-text">{AppLabels.RANK}</div>
                            </div>
                            <div className="display-table-cell pl-1 pointer-cursor">
                                <div className="list-header-text left pl6">{AppLabels.NAME}</div>
                            </div>
                            <div className="display-table-cell">
                                <div className="list-header-text text-right mr10">{AppLabels.PTS}</div>
                            </div>
                        </div>
                        <div className='p-height' id='scrollableTarget'>

                            <div className="leaderboard-listing">

                                {_Map(leaderboardData, (item, idx) => {

                                    return (
                                        <div className="ranking-list" key={idx}>
                                            <div className="display-table-cell text-center">
                                                <div className="rank">{item.user_rank}</div>
                                            </div>
                                            <div className="display-table-cell pl-1 pos-r">

                                                <div className="user-name-container pointer-cursor" onClick={() => this.goToDetails(item.user_id)}>
                                                    <div className="user-name">{item.user_detail.name}</div>
                                                </div>
                                                <img alt="" className="winner-ic" src={Utilities.getBadgeURL(item.badge_icon)} />


                                            </div>
                                            <div className="display-table-cell">
                                                <div className="points">{item.coins}</div>
                                            </div>
                                        </div>
                                    )
                                })}

                            </div>


                        </div>

                    </div>
                }
            </div>
        )
    }

}
export default withRouter(PickemLeaderboardItem);