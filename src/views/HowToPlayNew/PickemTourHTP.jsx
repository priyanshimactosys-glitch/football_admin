import React, { useState } from 'react';
import { _Map, isResponsiveModule } from '../../Utilities/Utilities';
import CustomHeader from '../../components/CustomHeader';
import { AppLabels } from "../../helper/AppLabels";
import { DARK_THEME_ENABLE } from "../../helper/Constants";
import { Trans } from 'react-i18next';
import { RulesScoringModal } from 'Modals';
import Images from 'components/images';
import LazyImage from 'LazyImage';

const PickemTourHTP = (props) => {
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

    const HTPPICKHTPData = [
        {
            "id": "1",
            "heading": <Trans>Whats Pick’em Tournament?</Trans>,
            "text1": <Trans>Pick’em Tournament is an engaging game where you predict the outcomes of matches. Just pick the winning team, make accurate predictions, and win exciting prizes!</Trans>,
        },
        {
            "id": "2",
            "heading": <Trans>Tournament Types</Trans>,
            "text1": <><Trans>Pick the Winner</Trans><Trans>Simply select the team you think will win.</Trans></>,
            "text2": <><Trans>Score Predictor (Football)</Trans><Trans>Predict the exact final score for the match.</Trans></>,
            "text3": <><Trans>Predict Margin (Cricket)</Trans><Trans>Choose the winning team and predict the margin by which they will win.</Trans></>,
            "text4": <><Trans>Set Predictor (Tennis)</Trans> <Trans>Predict the exact final set result for the match.</Trans></>,
        },
        {
            "id": "3",
            "heading": <Trans>Weekly Tournaments</Trans>,
            "text1": <Trans>Climb the weekly leaderboards for seasonal games and boost your overall score by competing in short-term challenges.</Trans>,
        },
        {
            "id": "4",
            "heading": <Trans>Select the Tournament</Trans>,
            "text1": <Trans>Browse your favorite leagues, pick your preferred tournament type, and join live or upcoming matches. Explore the schedule and start predicting!</Trans>,
        },
        {
            "id": "5",
            "heading": <Trans>Check Stats</Trans>,
            "text1": <Trans>Analyze stats from previous games to make informed decisions. Compare team performance data to refine your predictions.</Trans>,
        },
        {
            "id": "6",
            "heading": <Trans>Where You Stand</Trans>,
            "text1": <Trans>Keep track of your performance and ranking on the leaderboard, based on your total winnings. Challenge others and aim for the top spot!</Trans>,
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
                            <div className="image-view-desktop">
                                <LazyImage src={Images.HTP_PICK_DESKTOP_IMG} alt=""/>
                            </div>
                            <div className="image-view-mobile">
                                <LazyImage src={Images.HTP_PICK_MOBILE_IMG} alt=""/>
                            </div>
                            {HTPPICKHTPData && HTPPICKHTPData.map((item, idx) => {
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
                                            {item.text2 &&  <li>
                                                <div className="heading-view">{item.text2}</div>
                                            </li>}
                                            {item.text3 && <li>
                                                <div className="heading-view">{item.text3}</div>
                                            </li>}
                                            {item.text4 && <li>
                                                <div className="heading-view">{item.text4}</div>
                                            </li>}
                                        </ul>
                                    </div>
                                )
                            })}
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

export default PickemTourHTP;
