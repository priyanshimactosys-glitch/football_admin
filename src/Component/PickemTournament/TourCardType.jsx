import React, { useEffect, useMemo, useState } from 'react';
import { Trans } from 'react-i18next';
import { AppSelectedSport } from 'helper/Constants';
import { SportsIDs } from 'JsonFiles';
import { SessionStorage, Utilities, _filter, _isEmpty, isDateTimePast } from 'Utilities/Utilities';
import Images from 'components/images';
import WSManager from 'WSHelper/WSManager';
import { ShareContestModal } from 'Modals';
import LazyImage from 'LazyImage';
const TourCardType = ({ item, shareProps }) => {
    const PTSports = SessionStorage.get('PTSportList')
    const [shareOn, setShareOn] = useState(false)
    const [TourDetail, setTourDetail] = useState([])
    const getSportsName = (data) => {
        const selSports = _filter(PTSports, obj => obj.sports_id == data.sports_id)[0] || {}
        return selSports.name
    }
    const ShareContest = (e) => {
        e.preventDefault()
        e.stopPropagation()
        setShareOn(true)
        setTourDetail({
            "tournament_id": item.tournament_id,
            "tournament_invite_code": item.tournament_invite_code,
        })
    }
    const shareContestModalShow = () => {
        setShareOn(true)
    }
    const shareContestModalHide = () => {
        setShareOn(false)
    }
    const profile = WSManager.getProfile();
    const creator = useMemo(() => {
        return (typeof item.creator == 'string' && JSON.parse(item.creator)) || '';
    }, [item.creator])
    return (
        <>
            {WSManager.loggedIn() &&
                creator && !_isEmpty(creator) &&
                <div className="private-tournament-strip">
                    <div className="private-tournament-view">
                        <div className='private-tour-logo'>P</div> <span><Trans>Private Tournament</Trans></span>
                    </div>
                    <div className="user-name-private"><span>{profile.user_name == creator.user_name ? "YOU" : creator.user_name}</span> <LazyImage src={creator.image ? Utilities.getThumbURL(creator.image) : Images.DEFAULT_USER} alt="" />
                    </div>
                </div>
            }
            {
                item.is_predict_margin != 0 && AppSelectedSport == SportsIDs.cricket ?
                    <div className={`tournament-card-type ${(item.is_pin == "1" && (Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') >= Utilities.getFormatedDateTime(Utilities.getUtcToLocal(item.start_date), 'YYYY-MM-DD HH:mm '))) ? " x-tournament-card-type-pin" : ""}`}><Trans>Predict Margin</Trans></div>
                    :
                    item.data_type &&
                    <div className={`tournament-card-type ${(item.is_pin == "1" && (Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ') >= Utilities.getFormatedDateTime(Utilities.getUtcToLocal(item.start_date), 'YYYY-MM-DD HH:mm '))) ? " x-tournament-card-type-pin" : ""}`}>
                        {
                            AppSelectedSport == 0 &&
                            `${getSportsName(item)} | `
                        }
                        {
                            item.data_type == 1 ?
                                <Trans>Predict Manual</Trans>
                                :
                                item.is_score_predict == '1' ?
                                    <Trans>Score Predictor</Trans>
                                    :
                                    item.is_set_prediction == '1' ?
                                    <>
                                    <Trans>Set Predictor</Trans> {item.no_of_sets ? <> | {item.no_of_sets} <Trans>Sets</Trans></>: ""} 
                                    </>
                                     : <Trans>Pick the winner</Trans>
                        }
                    </div>
            }
            {
                item.is_pin == "1" &&
                // isDateTimePast(item.start_date)
                <div className={`${(shareProps && WSManager.loggedIn()) ? "update-icon-al " : ''}  icon-pin-solid`} />
            }
            {
                item.status !== '3' && shareProps
                && WSManager.loggedIn() &&
                <div className=" share-ic">
                    <span className='share-ic-bg'><i className='icon-share' onClick={(e) => { ShareContest(e) }}/></span>
                </div>
            }
            {shareOn &&
                <div className='modal-pickem'>
                    <ShareContestModal
                        IsShareContestModalShow={shareContestModalShow}
                        IsShareContestModalHide={shareContestModalHide}
                        isPickem={true}
                        FixturedContestItem={TourDetail}
                    />
                </div>
            }
        </>
    );
};
export default TourCardType;
