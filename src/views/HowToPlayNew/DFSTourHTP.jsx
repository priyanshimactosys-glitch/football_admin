import React, { useState } from 'react';
import { _Map, isResponsiveModule } from '../../Utilities/Utilities';
import CustomHeader from '../../components/CustomHeader';
import { AppLabels } from "../../helper/AppLabels";
import { DARK_THEME_ENABLE } from "../../helper/Constants";
import { Trans } from 'react-i18next';
import { RulesScoringModal } from 'Modals';
import Images from 'components/images';
import LazyImage from 'LazyImage';

const DFSTourHTP = (props) => {
    const [showRulesModal, setShowRulesModal] = useState(false)
    const goBackPrevious = () => {
        props.history.goBack();
    };

    const HeaderOption = {
        back: true,
        notification: false,
        title: AppLabels.HOW_TO_PLAY_FREE,
        hideShadow: true,
        earnCoin: true,
        isPrimary: DARK_THEME_ENABLE ? false : true
    };

    const openRulesModal = () => {
        setShowRulesModal(true)
    }

    const hideRulesModal = () => {
        setShowRulesModal(false)
    }

    const dfsTOURHTPData = [
        {
            "id": "1",
            "heading": <Trans>1. What’s a DFS Tournament?</Trans>,
            "text1": <Trans>A DFS Tournament involves selecting fantasy teams for various fixtures within a league, with the objective of accumulating the highest total points across these games.</Trans>,
        },
        {
            "id": "2",
            "heading": <Trans>2. How to Join</Trans>,
            "text1": <Trans>Participation: Enter the tournament by joining any contest associated with the listed fixtures.</Trans>,
            "text2": <Trans>Point Accumulation: Your team's performance in each fixture contributes to your overall tournament points.</Trans>,
        },
        {
            "id": "3",
            "heading": <Trans>3. Multiple Teams</Trans>,
            "text1": <Trans>Enhanced Chances: In multi-entry contests, creating multiple teams can increase your likelihood of success.</Trans>,
            "text2": <Trans>Flexibility: You can modify your team selections up until the match goes live.</Trans>,
        },
        {
            "id": "4",
            "heading": <Trans>4. Tournament Type</Trans>,
            "text1": <Trans>Top Teams: This format considers the highest-scoring team from the top 'n' fixtures in the tournament.</Trans>,
            "text2": <Trans>All Teams: This format aggregates points from all teams you've created across all fixtures in the tournament.</Trans>,
        },
        {
            "id": "5",
            "heading": <Trans>5. Leaderboard</Trans>,
            "text1": <Trans>Scoring: Your total score is calculated based on the tournament type.</Trans>,
            "text2": <Trans>Ranking: The leaderboard reflects participants' standings, updated as fixtures conclude.</Trans>,
        },
    ]

    return (
        <>
            <div className={`web-container redeem-coins-cont two-column-row ${isResponsiveModule(1)} `}>
                {isResponsiveModule(1) && (
                    <div className={`desk-page-heading ${isResponsiveModule(1)}`}>
                        <h1>
                            <span className="btnback-pre" onClick={goBackPrevious}>
                                <Trans>Back</Trans>
                            </span>
                            {AppLabels.HOW_TO_PLAY_FREE}
                        </h1>
                    </div>
                )}
                <div className="web-column-md">
                    <CustomHeader {...props} HeaderOption={HeaderOption} />
                    <div className="content-dtmain">
                        <div className="dfs-how-to-play-container">
                            <div className="dfs-rules-view">
                                {AppLabels.DAILY_FANTASY_SPORTS + " " + AppLabels.DFS}  123 <Trans>league tournaments allows you to compete for top positions by accumulating points across multiple fixtures. Here's a concise guide to help you navigate the process:</Trans>
                            </div>
                            <div className="image-view-desktop">
                                <LazyImage src={Images.HTP_DFS_TOUR_DESKTOP_IMG} alt=""/>
                            </div>
                            <div className="image-view-mobile">
                                <LazyImage src={Images.HTP_DFS_TOUR_MOBILE_IMG} alt=""/>
                            </div>
                            {dfsTOURHTPData && dfsTOURHTPData.map((item, idx) => {
                                return (
                                    <div className="mt-3" key={idx}>
                                        <div className="htp-T-heading-block">
                                            <div className="name">
                                                {item.heading}
                                            </div>
                                        </div>
                                        <ul>
                                            <li>
                                                <div className="heading-view">{item.text1}</div>
                                            </li>
                                            {item.text2 && <li>
                                                <div className="heading-view">{item.text2}</div>
                                            </li>}
                                        </ul>
                                    </div>
                                )
                            })}

                            <div className="footer-content-view">
                                <div className="footer-text"><Trans>By following these steps and actively managing your teams, you can enhance your performance and enjoy the competitive thrill of DFS league tournaments.</Trans></div>
                                <div className="check-url-view"><Trans>Check</Trans> <a onClick={() => openRulesModal()}><Trans>Fantasy Point System</Trans></a></div>
                            </div>
                        </div>
                    </div>
                </div>
                {
                    showRulesModal &&
                    <RulesScoringModal MShow={showRulesModal} MHide={hideRulesModal} isResponsive={isResponsiveModule()} />
                }
            </div>
        </>
    );
};

export default DFSTourHTP;

