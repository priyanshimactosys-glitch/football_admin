import React, { useState } from "react";
import { _Map, isResponsiveModule, parseURLDate, Utilities } from "Utilities/Utilities";
import { useHistory, useLocation } from 'react-router-dom';
import { Trans } from "react-i18next";
import { DARK_THEME_ENABLE } from "helper/Constants";
import CustomHeader from "components/CustomHeader";
import Images from "components/images";
import { AppLabels } from "helper/AppLabels";
import * as Constants from "helper/Constants";
import { DMMultiCard } from "../DFSWithMultigame";
import FixtureContest from "DFS/FixtureContest";
import { NoDataView } from "Component/CustomComponent";
import { CollectionInfoModal } from "Modals";
import ls from 'local-storage';
import WSManager from "WSHelper/WSManager";
import ReactSlickSlider from "Component/CustomComponent/ReactSlickSlider";
import NDFSTourCardLiveCompleted from "Component/NewDFSTournament/NDFSTourCardLiveCompleted";
const settings = {
    touchThreshold: 10,
    slidesToScroll: 1,
    slidesToShow: isResponsiveModule(1) ? 1 : 1,
    initialSlide: 0,
    className: 'slide-lister',
    dots: false,
    autoplay: isResponsiveModule(1) ?true:false,
    autoplaySpeed: 5000,
    arrows: false,
    infinite: isResponsiveModule(1) ?true:false,
    centerMode: isResponsiveModule(1) ?false:true,
    variableWidth: false,
    responsive: [
        {
            breakpoint: 500,
            settings: {
            }
        },
        {
            breakpoint: 360,
            settings: {
            }
        }
    ]
};
const LobbyMatches = (props) => {
    const location = useLocation();
    const history = useHistory();
    const data = location.state;
    const [fixtureData] = useState(data.leagueItem ? data.fixtureData : [])
    const [fixtureList] = useState(data.leagueItem ? data.leagueItem.contests : [])
    const [tournamentList] = useState(data.leagueItem ? data.leagueItem.tourList : [])
    const [showCollectionInfo, setShowCollectionInfo] = useState(false);
    const [LobyyData, setLobbyData] = useState();
    const [innerWidthFx] = useState(window.innerWidth <= 1000);
    const HeaderOption = {
        back: true,
        fixture: false,
        hideShadow: true,
        isPrimary: DARK_THEME_ENABLE ? false : true,
        centerStatus: (data && data.leagueItem) ? data.leagueItem.league_name : '',
    }
    const timerCompletionCall = (item) => {
    }
    const goToTourDetail = (item) => {
        if (WSManager.loggedIn()) {
            history.push({
                pathname: '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/dfs-tournament-detail/' + item.tournament_id,
                state: {
                    tourId: item.tournament_id,
                    completedItem: item.status == 3 ? true : false
                }
            })
        }
        else {
            history.push({ pathname: '/signup' })
        }
    }
    const showTourList = (event) => {
        if (event) {
            event.stopPropagation();
        }
        if (WSManager.loggedIn()) {
            history.push({
                pathname: '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/dfs-tournament-list'
            })
        }
        else {
            history.push({ pathname: '/signup' })
        }
    }
    const goToTourDetailLB = (event, TourFilter) => {
        event.stopPropagation();
        history.push({
            pathname: '/' + Utilities.getSelectedSportsForUrl().toLowerCase() + '/dfs-tournament-detail/' + TourFilter[0].tournament_id,
            state: {
                tourId: TourFilter[0].tournament_id,
            }
        })
    }
    const joinContest = () => {
        if (WSManager.loggedIn()) {
            history.push({ pathname: '/private-contest' })
        }
        else {
            history.push({ pathname: '/signup' })
        }
    }
    const CollectionInfoShow = (event) => {
        event.stopPropagation();
        setShowCollectionInfo(true)
    }
    const CollectionInfoHide = () => {
        setShowCollectionInfo(false)
    }
    const gotoDetails = (data, event) => {
        ls.remove('guru_lineup_data')
        event.preventDefault();
        if (data.tournament_id) {
            this.goToTourDetail(data)
        }
        else {
            const regex = /[ \/,\s]/g;
            const timeRemaining = Utilities.getFormatedDateTime(Utilities.getUtcToLocal(data.season_scheduled_date), 'YYYY-MM-DD HH:mm ') > Utilities.getFormatedDateTime(Date.now(), 'YYYY-MM-DD HH:mm ')
            if (data.status == 1 && !timeRemaining || data.status == 0 && !timeRemaining) {
                history.push({ pathname: '/my-contests/dfs', state: { from: data.is_live == 1 ? 'lobby-live' : 'lobby-completed' } });
            } else {
                if (data.match_list.length >= 1 && data.is_tour_game != 1) {
                    data.home = data.match_list[0].home;
                    data.home_flag = data.match_list[0].home_flag;
                    data.away = data.match_list[0].away;
                    data.away_flag = data.match_list[0].away_flag;
                    data.league_name = data.league_name || data.match_list[0].league_name;
                } else if (data.is_tour_game == 1) {
                    data.tournament_name_url = data.tournament_name.replaceAll(regex, '-')
                    data.league_name_url = data.league_name.replaceAll(regex, '-')
                }
                let dateformaturl = parseURLDate(data.season_scheduled_date);
                setLobbyData(data);
                let contestListingPath = Utilities.getSelectedSportsForUrl().toLowerCase() + '/contest-listing/' + data.collection_master_id + '/' + (data.is_tour_game == 1 ? data.league_name_url : data.league_name) + '-' + (data.is_tour_game == 1 ? data.tournament_name_url : (data.home + "-vs-" + data.away)) + "-" + dateformaturl;
                let CLPath = contestListingPath.toLowerCase() + "?sgmty=" + btoa(Constants.SELECTED_GAMET)
                history.push({ pathname: '/' + CLPath, state: { FixturedContest: fixtureData, LobyyData: data, lineupPath: CLPath, redirectionPath:'lobbymatches', leagueItem: data.leagueItem} })
            }
        }
    }
    const gotoGameCenter = (data, event) => {
        event.stopPropagation();
        let gameCenter = '/game-center/' + data.collection_master_id;
        history.push({ pathname: gameCenter, state: { LobyyData: data } })
    }
    return (
        <>
            <div {...{ className: `responsive-container  ${isResponsiveModule(1)} fixture-detail` }}>
                <div className={`lobby-matches-responsive-container lobby-anim ${isResponsiveModule(1)}`}>
                    {
                        isResponsiveModule() &&
                        <div {...{ className: `lobby-matches-backheader ${isResponsiveModule(1)}` }}>
                            <div className="row">
                                <div className="col">
                                    <div className="fixture-flex-lobby">
                                        <div className='backheader-lft lobby-tour-view'>
                                            <button className='btn btn-back-custom lobby-tour-view btn-rounded' onClick={() => history.goBack()}><Trans>Back</Trans></button>
                                            <div className='tour-back-title-container'>
                                                <div className="tour-back-title">{(data && data.leagueItem) ? data.leagueItem.league_name : ''}</div>
                                                <div className="league-name">{(data && data.leagueItem) ? data.leagueItem.league_name.league_name : ''}</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    }
                    <CustomHeader
                        HeaderOption={HeaderOption}
                        {...props} />
                    <div className={"lobby-match-slider " + isResponsiveModule(1)}>
                        {tournamentList.length > 1 && 
                        <ReactSlickSlider settings={settings}>
                            {_Map(tournamentList, (tourItem, tourIdx) => {
                                return (
                                    <div {...{ className: `desktop-mobile-card ${isResponsiveModule(1)}` }}>
                                        <div className={`lobby-tour-sec tour-sec `}>
                                            <NDFSTourCardLiveCompleted item={tourItem} goToDetail={goToTourDetail} />
                                        </div>
                                    </div>
                                )
                            })
                            }
                        </ReactSlickSlider>}
                        {
                            Utilities.getMasterData().a_dfst == 1 && tournamentList.length ==1 &&
                            <div {...{ className: `desktop-mobile-card ${isResponsiveModule(1)}` }}>
                                <div className={`lobby-tour-sec tour-sec lobby-matches`}>
                                    <NDFSTourCardLiveCompleted lobbyMatches={true} item={tournamentList[0]} goToDetail={goToTourDetail} />
                                </div>
                            </div>
                        }
                    </div>
                    <div className={`lobby-matches-main-container ${isResponsiveModule(1)}`}>
                        {
                            fixtureList.length > 0 &&
                            fixtureList.map((item, index) => {
                                return (
                                    <React.Fragment key={item.collection_master_id} >
                                        {
                                            <>
                                                {
                                                    item.season_game_count > 1 ?
                                                        <DMMultiCard
                                                            {...props}
                                                            key={item.collection_master_id}
                                                            indexKey={item.collection_master_id}
                                                            ContestListItem={item}
                                                            gotoDetails={gotoDetails}
                                                            CollectionInfoShow={CollectionInfoShow}
                                                            IsCollectionInfoHide={CollectionInfoHide}
                                                            timerCallback={() => timerCompletionCall(item)}
                                                            lobby={true}
                                                            flexWrapView={true}
                                                            lobbyMatches={true}
                                                        />
                                                        :
                                                        <>
                                                            <FixtureContest
                                                                {...props}
                                                                onLBClick={(e) => {
                                                                    e.stopPropagation()
                                                                    CustomHeader.LBModalShow()
                                                                }}
                                                                indexKey={item.collection_master_id}
                                                                ContestListItem={item}
                                                                gotoDetails={gotoDetails}
                                                                gotoGameCenter={gotoGameCenter}
                                                                showTourList={showTourList}
                                                                CollectionInfoShow={CollectionInfoShow}
                                                                IsCollectionInfoHide={CollectionInfoHide}
                                                                timerCallback={() => timerCompletionCall(item)}
                                                                teamNameText={false}
                                                                goToTourDetailLB={goToTourDetailLB}
                                                                mbtm={Utilities.getMasterData().allow_sponsors == 1 && !innerWidthFx && index == 1}
                                                                lobby={true}
                                                                flexWrapView={true}
                                                                lobbyMatches={true}
                                                                dfsTeamCard={true}
                                                            />
                                                        </>
                                                }
                                            </>
                                        }
                                    </React.Fragment>)
                            })
                        }
                    </div>
                    {
                        (!fixtureList || fixtureList.length == 0) &&
                        <NoDataView
                            BG_IMAGE={Images.no_data_bg_image}
                            CENTER_IMAGE={Constants.DARK_THEME_ENABLE ? Images.DT_BRAND_LOGO_FULL : Images.NO_DATA_VIEW}
                            MESSAGE_1={AppLabels.NO_FIXTURES_MSG1}
                            MESSAGE_2={AppLabels.NO_FIXTURES_MSG2}
                            onClick_2={joinContest}
                        />
                    }
                    {showCollectionInfo &&
                        <CollectionInfoModal IsCollectionInfoShow={showCollectionInfo} IsCollectionInfoHide={CollectionInfoHide} />
                    }
                </div>
            </div>
        </>
    )
}
export default LobbyMatches;