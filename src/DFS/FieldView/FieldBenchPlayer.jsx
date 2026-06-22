import Images from "components/images";
import LiveBenchModal from "DFS/Component/Bench/LiveBenchModal";
import { AppLabels } from "helper/AppLabels";
import LazyImage from "LazyImage";
import React, { useEffect, useState } from "react";
import { isResponsiveModule } from "Utilities/Utilities";


const FieldBenchPlayer = (props) => {
    const { isWithDT, benchPlayer, awayTeamAbbr, onModalOpen, isBenchUpdate, isFromUpcoming, isFrom, LobyyData, teamDetails, lineupArr, boosteritem, isBooster, isNoBench, openBoosterDetail } = props;
    const [benchPlayerState, setBenchPlayerState] = useState(benchPlayer);
    const [isLiveModal, setLiveModal] = useState(false);
    const gameStatus = () => {
        let status = 0;
        if (LobyyData) {
            status = LobyyData.status;
        }
        if (teamDetails) {
            status = teamDetails.status;
        }
        return status;
    }
    const hideBenchLiveModal = () => {
        setTimeout(() => {
            setLiveModal(false);
        }, 200);
    }
    useEffect(() => {
        setBenchPlayerState(benchPlayer)
    }, [benchPlayer, isBenchUpdate])
    if (isBooster && !isNoBench) {
        return (
            <div className="d-flex-r justyfy-center">
                <div className={`bench-field-container bench-with-booster ${isResponsiveModule(1)}`} onClick={() => { gameStatus() > 0 ? setLiveModal(true) : onModalOpen() }}>
                    <div className="d-flex-r">
                        <div className="d-flex-r">
                            <LazyImage src={Images.BACKUP_NEW_IMAGE} />
                            <span className="backup-used-text">{`${AppLabels.BACKUPS_USED} (${(teamDetails && teamDetails.bench) ? teamDetails.bench.filter((item) => item.player_in_id != '0').length : 0})`} </span>
                        </div>
                        <div className="arrow" />
                    </div>
                    {isLiveModal && <LiveBenchModal arrOfPlayer={lineupArr} benchPlayer={benchPlayerState} is_open={isLiveModal} hideClearModal={() => hideBenchLiveModal()} teamDetails={teamDetails}/>}
                </div>
                <div className={`bench-field-container  bench-with-booster ${isResponsiveModule(1)}`} onClick={() => { openBoosterDetail() }}>
                    <div className="d-flex-r">
                        <div className="d-flex-r">
                            <LazyImage src={Images.BOOSTER_ACTIVE} />
                            <span className="backup-used-text">{`${AppLabels.BOOSTER_DETAIL} (${(boosteritem && boosteritem.score) ? boosteritem.score : 0})`} </span>
                        </div>
                        <div className="arrow" />
                    </div>
                </div>
            </div>
        )
    } else if (isBooster && isNoBench) {
        return <div className={`bench-field-container ${isWithDT ? ' dt-view ' : ''} ${isResponsiveModule(1)}`} onClick={() => { openBoosterDetail() }}>
            <div className="d-flex-r">
                <LazyImage src={Images.BOOSTER_ACTIVE} />
                <span className="backup-used-text">{`${AppLabels.BOOSTER_DETAIL} (${(boosteritem && boosteritem.score) ? boosteritem.score : 0})`} </span>
                <div className="arrow" />
            </div>
        </div>
    }
    return (
        <div className={`bench-field-container ${isWithDT ? ' dt-view ' : ''} ${isResponsiveModule(1)}`} onClick={() => { gameStatus() > 0 ? setLiveModal(true) : onModalOpen() }}>

            <div className="d-flex-r">
                <LazyImage src={Images.BACKUP_NEW_IMAGE} />
                {gameStatus() > 0 ?
                    <span className="backup-used-text">{`${AppLabels.BACKUPS_USED} (${(teamDetails && teamDetails.bench) ? teamDetails.bench.filter((item) => item.player_in_id != '0').length : 0})`} </span>
                    : benchPlayerState.map((item, idx) => {
                        if (item.display_name)
                            return <div className={`player-box ${isResponsiveModule(1)} ${awayTeamAbbr == item.team_abbr ? ' away' : ''}`}>
                                <span className="back-up">B{idx + 1}</span>
                                <span className="player-name">{item.display_name}</span>
                            </div>
                    })


                }
            </div>
            <div className="arrow">
                <LazyImage src={Images.BACKUP_DRD_ARROW}/>
                </div>

            {isLiveModal && <LiveBenchModal arrOfPlayer={lineupArr} benchPlayer={benchPlayerState} is_open={isLiveModal} hideClearModal={() => hideBenchLiveModal()} teamDetails={teamDetails}/>}
        </div>
    )

}

export default FieldBenchPlayer;