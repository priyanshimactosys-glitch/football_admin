import { Utilities, _Map, _isEmpty } from 'Utilities/Utilities';
import { ptGetMatchStats } from 'WSHelper/WSCallings';
import { successCode } from 'WSHelper/WSConstants';
import { AppSelectedSport } from 'helper/Constants';
import React, { useEffect, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { Trans } from 'react-i18next';
import { SportsIDs } from 'JsonFiles';
import { AppLabels } from 'helper/AppLabels';
const PickemStats = (props) => {
    const { onHide, show, isResponsive,details } = props;
    const {  season_id, home_name, home_id, away_name, away_id, away, home, ...restItem } = props.item;
    const [StatsData, setStatsData] = useState({})
    const [SelectedTab, setSelectedTab] = useState(home_id)
    useEffect(() => {
        ptGetMatchStats({
            "season_id": season_id
        }).then(({ response_code, data, message, ...res }) => {
            if (response_code == successCode) {
                setStatsData(data)
            }
        })
    }, [])
    const handlePerfectScore = (data) => {
        try {
            return JSON.parse(data)
        }
        catch {
            return data
        }
    }
    return (
        <Modal
            show={show}
            onHide={onHide}
            dialogClassName="custom-modal header-circular-modal overflow-hidden transfer-in-out-modal team-stats-mdl"
            className="center-modal transfer-dialog-modal"
            bsClass={`${isResponsive ? 'responsive-modal' : ''} modal`}
        >
            <Modal.Header >
                <div className="modal-img-wrap">
                    <div className="wrap">
                        <i className="icon-ic-stats" style={{ fontSize: "26px" }} />
                    </div>
                </div>
            </Modal.Header>
            <Modal.Body className='pt-stats-body'>
                <div className="webcontainer-inner mt-0">
                    <h2>{details.is_set_prediction == "1" ? <>{AppLabels.PLAYER} {AppLabels.STATS}</> : <Trans>TEAM STATS</Trans>}</h2>
                </div>
                <div className={`team-navigation-container ${(StatsData.h2h && StatsData.h2h.length > 0) && (home_name.length > 10 ||  away_name.length > 10 )? 'navigation-scroll' : ''}`}>
                    <div {...{ className: `navcell ${SelectedTab == home_id ? 'selected' : ''}` }} onClick={() => setSelectedTab(home_id)} title={home_name}><span>{home_name}</span></div>
                    <div {...{ className: `navcell ${SelectedTab == away_id ? 'selected' : ''}` }} onClick={() => setSelectedTab(away_id)} title={away_name}><span>{away_name}</span></div>
                    {
                        StatsData.h2h && StatsData.h2h.length > 0 &&
                        <div {...{ className: `navcell h2h ${SelectedTab == 'h2h' ? 'selected' : ''}` }} onClick={() => setSelectedTab('h2h')}>H2H</div>
                    }
                </div>
                <div className="pt-teamstats-container">
                    <div className="pt-teamstats-head"><Trans i18nKey='LastMatches' values={{
                        match_count: 5,
                        pfx: 5 > 1 ? 'es' : ''
                    }} /></div>
                    <div className="pt-teamstats-scroll">
                        {
                            _Map(StatsData[SelectedTab], (obj, idx) => {
                                let homeScore = handlePerfectScore(obj.score_data) ? handlePerfectScore(obj.score_data).home_score : '';
                                let awayScore = handlePerfectScore(obj.score_data) ? handlePerfectScore(obj.score_data) : '';
                                return (
                                    <div className="pt-teamstats-item" key={idx}>
                                        <div className="ptst-top">{Utilities.getFormatedDateTime(obj.scheduled_date, "MMM DD, YYYY")} | {obj.league_name}</div>
                                        <div className="ptst-fixture">
                                            {
                                                (SelectedTab != 'h2h' && obj.winning_team_id != 0) &&
                                                <div {...{ className: `status-bubble ${obj.winning_team_id == home_id ? 'win' : obj.winning_team_id == away_id ? 'win' : 'loss'}` }} />
                                            }
                                            <div className="ptst-fix-name">
                                                {
                                                    SelectedTab == 'h2h' ?
                                                    <b>{home} vs {away}</b>
                                                    :
                                                    <b>vs {SelectedTab == obj.home_id ? obj.away : obj.home}</b>
                                                }
                                                </div>
                                        </div>
                                        {
                                            obj.score_data &&
                                            <>
                                            {
                                                AppSelectedSport == SportsIDs.cricket ? 
                                                <>
                                                {
                                                    _Map(handlePerfectScore(obj.score_data), (data, j) => {
                                                        return (
                                                            <div className="ptst-bottom" key={j}>
                                                                {obj.home} {data.home_team_score}/{data.home_wickets} ({data.home_overs})
                                                                {" | "}
                                                                {obj.away} {data.away_team_score}/{data.away_wickets} ({data.away_overs})
                                                            </div>
                                                        )
                                                    })
                                                }
                                                </>
                                                :
                                                <div className="ptst-bottom">{obj.home} {handlePerfectScore(obj.score_data).home_score} - {handlePerfectScore(obj.score_data).away_score} {obj.away} </div>
                                            }
                                            </>
                                        }
                                    </div>
                                )
                            })
                        }
                    </div>
                </div>
            </Modal.Body>
        </Modal>
    );
}
export default PickemStats