import Images from 'components/images';
import React, { useEffect, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { Utilities } from 'Utilities/Utilities';
import ls from 'local-storage';
import { AppLabels } from 'helper/AppLabels';
import { Trans } from 'react-i18next';
import LazyImage from 'LazyImage';

const SpotLightModal = (props) => {
    const { show, hide } = props
    const [leagueData, setLeagueData] = useState(Utilities.getMasterData().spotlight)
    const [leagueID, setLeagueID] = useState(ls.get("selectedLeagueId"))

    const uniqueSports = [...new Set(leagueData.map(item => item.sp))];


    const leaguesBySport = uniqueSports.map(sport => ({
        sport,
        leagues: leagueData.filter(league => league.sp == sport)
    }));

    const removeAllData = () =>{
        ls.remove("spotlightActive")
        ls.remove("selectedSpotlight")
        ls.remove("selectedLeagueId")
        hide("remove")
        const eventNew = new Event('spotlightChangNew');
        window.dispatchEvent(eventNew);
        setTimeout(() => {
            props.history.push("/lobby" + Utilities.getGameTypeHash());
        }, 300);
    }
    const leagueChange = (item) =>{
        const gamesArray = JSON.parse(item.games);
        ls.set("spotlightActive", gamesArray)
        ls.set("selectedSpotlight", item)
        ls.set("selectedSports", item.sp_id)
        ls.set("selectedLeagueId", item.id)
        
        const event = new Event('spotlightChange');
        window.dispatchEvent(event);
        hide(); 
        setTimeout(() => {
            props.history.push("/lobby" + Utilities.getGameTypeHash());
        }, 300);

    }

    return (
        <Modal
            show={show}
            onHide={() => hide()}
            dialogClassName="custom-bg-modal custom-modal header-circular-modal spotlight-league-modal info-details-modal-view "
            className="center-modal custom-bg-modal-dialog spotlight-league-modal-bg"
            bsClass={`${true ? 'responsive-modal' : ''} modal`}
        >
            <a href className="close-header"
                onClick={() => hide()}
            ><i className="icon-close"></i></a>
            <Modal.Header className="">
                <div className="modal-img-wrap">
                    <div className="wrap ">
                        <i className='icon-sports-info' />
                    </div>
                </div>
                {AppLabels.SELECT_LEAGUE}

            </Modal.Header>
            <Modal.Body className='innner-text-info'>
                <div className="sports-league-container">
                    {leaguesBySport && leaguesBySport.length > 0 &&
                        leaguesBySport.map((item, idx) => {
                            return (
                                <div className="sports-league-view">
                                    <div className="sports-name-view" key={idx}>
                                        {item.sport}
                                    </div>
                                    {item.leagues && item.leagues.length > 0 && item.leagues.map((obj, index) => {
                                        return (
                                            <div className="league-container" key={index}>
                                               <div className="img-league-view">
                                               <LazyImage src={obj.l_icon ? Utilities.getSpotlightImg(obj.l_icon) : obj.sp_id == "1" ? Images.BASEBALL_1 : obj.sp_id == "2" ? Images.NFL_1 : obj.sp_id == "3" ? Images.RUGBY_1 : obj.sp_id == "4" ? Images.BASKETBALL_1 : obj.sp_id == "5" ? Images.SOCCER_1 : obj.sp_id == "6" ? Images.HOCKEY_1 : obj.sp_id == "7" ? Images.CRICKET_1 : obj.sp_id == "8" ? Images.KABADDI_1 : obj.sp_id == "9" ? Images.GOLF_1 : obj.sp_id == "10" ? Images.BADMINTON_1 : obj.sp_id == "11" ? Images.TENNIS_1 : obj.sp_id == "13" ? Images.NCAA_1 : obj.sp_id == "15" ? Images.FL1 : ''} />
                                               <div className="league-name">{obj.name}</div>
                                               </div>
                                               <div className={`play-button ${leagueID == obj.id ? " play-button-disable" : ""}`}  onClick={() => leagueChange(obj)}>
                                             
                                                {  Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') > Utilities.getFormatedDateTime(Utilities.getUtcToLocal(ls.get("selectedSpotlight").ed), 'YYYY-MM-DD HH:mm ') ? AppLabels.PICK_NO_COMPLETED_CONTEST2 : <Trans>Lets Play !</Trans>}
                                               </div>
                                            </div> 
                                        )
                                    })}
                                </div>
                            )
                        })}
                        <div className="view-all-btn">
                        <div className="view-all-button" onClick={() => removeAllData()}>
                            <Trans>view all leagues</Trans>
                        </div>
                        </div>
                </div>

            </Modal.Body>

        </Modal>
    )
}

export default SpotLightModal
