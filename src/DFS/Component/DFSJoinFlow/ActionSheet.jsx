import React, { useEffect, useMemo, useState } from 'react';
import { Utilities, _isEmpty, getPrizeAmountLabel, isResponsiveModule } from 'Utilities/Utilities';
import  { AL } from "helper/AppLabels";
import LazyImage from 'LazyImage';

const ActionSheet = ({ onClose = () => { }, contestData = {}, CallJoinGameApi = () => {}, showSuccess = false }) => {
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        setIsOpen(!_isEmpty(contestData))
        CallJoinGameApi(contestData, false)
        localStorage.removeItem('contestData')
        return () => { }
    }, [contestData])

    const fixture_data = useMemo(() => {
        return contestData.fixture_data || {}
    }, [contestData])
    const contest_data = useMemo(() => {
        return contestData.contest_data || {}
    }, [contestData])

    useEffect(() => {
        if(showSuccess) {
            setTimeout(() => {
                setIsOpen(false)
            }, 3500);
        }
    }, [showSuccess])


    return (
        <div className={`joinflow-action-sheet ${isOpen ? '' : 'sheet-close'} ${isResponsiveModule(1)}`}>
            {
                showSuccess ?
                <>
                    <div className="action-thank-you">
                        <div className="check-background">
                            <svg viewBox="0 0 65 51" fill="none"><path d="M7 25L27.3077 44L58.5 7" stroke="white" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" /></svg>
                        </div>
                        <div className="action-fixture-footer anim">Contest Joined</div>
                    </div>
                </>
                :
                <>
                    <div className="action-fixture-details">
                        {
                            fixture_data.match_list.length > 1 ?
                                <>
                                <div className="action-multi-tag">{AL.MULTIGAME}</div>
                                <div className="action-fixture-title">{fixture_data.collection_name}</div>
                                </>
                                :
                                fixture_data.match_list.length == 1 ?
                                    <>
                                        <div className="flags">
                                            <div className="f-item">
                                                <LazyImage src={Utilities.teamFlagURL(fixture_data.home_flag)} alt="" />
                                            </div>
                                            <div className="f-item">
                                                <LazyImage src={Utilities.teamFlagURL(fixture_data.away_flag)} alt="" />
                                            </div>
                                        </div>
                                        <div className="action-fixture-title">{fixture_data.home} vs {fixture_data.away}</div>
                                    </>
                                    :
                                    <></>
                        }

                    </div>
                    <div className="action-loader" />
                    <div className="action-fixture-footer">Joining contest <b>{getPrizeAmountLabel(contest_data)}</b> now</div>
                </>
            }
        </div>
    );
};

export default ActionSheet;