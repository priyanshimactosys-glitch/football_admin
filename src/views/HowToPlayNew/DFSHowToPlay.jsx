import React, { useState } from 'react';
import { _Map, isResponsiveModule } from '../../Utilities/Utilities';
import CustomHeader from '../../components/CustomHeader';
import { AppLabels } from "../../helper/AppLabels";
import { DARK_THEME_ENABLE } from "../../helper/Constants";
import { Trans } from 'react-i18next';
import { RulesScoringModal } from 'Modals';
import Images from 'components/images';
import LazyImage from 'LazyImage';

const DFSHowToPlay = (props) => {
    const [showRulesModal, setShowRulesModal] = useState(false)
    const goBackPrevious = () => {
        props.history.goBack();
    };

    const HeaderOption = {
        back: true,
        notification: false,
        title: AppLabels.HOW_TO_PLAY_FREE,
        hideShadow: true,
        isPrimary: DARK_THEME_ENABLE ? false : true
    };

    const openRulesModal = () => {
        setShowRulesModal(true)
    }

    const hideRulesModal = () => {
        setShowRulesModal(false)
    }

    const dfsHTPData = [
        {
            "id": "1",
            "heading": <Trans>Select a Contest</Trans>,
            "heading1": <Trans>Choose a Fixture</Trans>,
            "heading2": <Trans>Join a Contest</Trans>,
            "text1": <Trans>Browse upcoming matches across various sports and select one that interests you.</Trans>,
            "text2": <Trans>Pick a contest within that fixture, considering factors like entry fee, prize pool, and competition level.</Trans>,
        },
        {
            "id": "2",
            "heading": <Trans>Create Your Team</Trans>,
            "heading1": <Trans>Player Selection</Trans>,
            "heading2": <Trans>Team Composition</Trans>,
            "text1": <Trans>Build your fantasy team by selecting players from the available list, adhering to the budget constraints and team composition rules specific to the sport.</Trans>,
            "text2": <Trans>Ensure your team meets the required positions and stays within the salary cap, if applicable.</Trans>,
        },
        {
            "id": "3",
            "heading": <Trans>The Captains</Trans>,
            "heading1": <Trans>Captain</Trans>,
            "heading2": <Trans>Vice-Captain</Trans>,
            "heading3": <Trans>Strategic Selection</Trans>,
            "text1": <Trans>Designate a captain whose points will be multiplied (commonly by 2x).</Trans>,
            "text2": <Trans>Assign a vice-captain to earn a slightly lower multiplier (e.g., 1.5x).</Trans>,
            "text3": <Trans>Assign a vice-captain to earn a slightly lower multiplier (e.g., 1.5x).</Trans>,
        },
        {
            "id": "4",
            "heading": <Trans>My Contests</Trans>,
            "heading1": <Trans>Monitor Entries</Trans>,
            "heading2": <Trans>Modify Teams</Trans>,
            "text1": <Trans>Access this section to view all the contests you've joined.</Trans>,
            "text2": <Trans>Make any necessary adjustments to your team before the contest begins, based on the latest player news or match conditions.</Trans>
        },
        {
            "id": "5",
            "heading": <Trans>Where You Stand</Trans>,
            "heading1": <Trans>Leaderboard</Trans>,
            "heading2": <Trans>Winning Criteria</Trans>,
            "text1": <Trans>Access this section to view all the contests you've joined.</Trans>,
            "text2": <Trans>Make any necessary adjustments to your team before the contest begins, based on the latest player news or match conditions.</Trans>
        },
        {
            "id": "6",
            "heading": <Trans>Earning Fantasy Points</Trans>,
            "heading1": <Trans>Scoring Rules</Trans>,
            "heading2": <Trans>Sport-Specific</Trans>,
            "heading3": <Trans>Strategic Team Building</Trans>,
            "text1": <Trans>Points are awarded based on players' real-life performances, with specific actions earning points.</Trans>,
            "text2": <Trans>Each sport has its own scoring system. For example, in cricket, points might be awarded for runs scored, wickets taken, catches, and run-outs.</Trans>,
            "text3": <Trans>Familiarize yourself with the scoring rules to select players who are likely to perform actions that earn higher points.</Trans>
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
                            <Trans>Daily Fantasy Sports</Trans> {AppLabels.DFS} <Trans>apps offer an engaging way to create your own fantasy team and win real cash based on player performances. Here's a concise guide to get you started</Trans>
                            </div>
                            <div className="image-view-desktop">
                                <LazyImage src={Images.HTP_DESKTOP_IMG} alt=""/>
                            </div>
                            <div className="image-view-mobile">
                                <LazyImage src={Images.HTP_MOBILE_IMG} alt=""/>
                            </div>
                            {dfsHTPData && dfsHTPData.map((item, idx) => {
                                return (
                                    <div className="mt-3" key={idx}>
                                        <div className="htp-T-heading-block">
                                            <div className="name">
                                                {item.heading}
                                            </div>
                                        </div>
                                        <ul>
                                            <li>
                                                <div className="heading-view"><span>{item.heading1} </span>{item.text1}</div>
                                            </li>
                                            <li>
                                                <div className="heading-view"><span>{item.heading2} </span>{item.text2}</div>
                                            </li>
                                            {(item.id == "3" || item.id == "6") && <li>
                                                <div className="heading-view"><span>{item.heading3} </span>{item.text3}</div>
                                            </li>}
                                        </ul>
                                    </div>
                                )
                            })}

                            <div className="footer-content-view">
                                <div className="footer-text"><Trans>By following these steps and understanding the scoring system, you can enhance your chances of success in DFS contests.</Trans></div>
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

export default DFSHowToPlay;
