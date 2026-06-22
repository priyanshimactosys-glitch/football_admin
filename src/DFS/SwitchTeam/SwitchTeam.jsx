import { getRosterList, getUserTeams } from 'WSHelper/WSCallings';
import { AppLabels } from 'helper/AppLabels';
import React, { useEffect, useRef, useState } from 'react'
import * as Constants from "../../helper/Constants";
import InfiniteScroll from 'react-infinite-scroll-component';
import ls from 'local-storage';
import TeamItem from './TeamItem';
import { useHistory, useLocation } from 'react-router-dom';
import Images from 'components/images';
import { AppSelectedSport, SELECTED_GAMET, GameType, PFSelectedSport } from '../../helper/Constants';
import { switchTeamContest,  switchTeamContestNF, stockSwitchTeam, PFSwitchTeamContest } from 'WSHelper/WSCallings';
import WSManager from "../../WSHelper/WSManager";
import * as WSC from "../../WSHelper/WSConstants";
import { Utilities, _isEmpty, _filter, _Map, isResponsiveModule } from '../../Utilities/Utilities';
import { NoDataView } from 'Component/CustomComponent';
import { withRedux } from 'ReduxLib';
import CustomHeader from 'components/CustomHeader';
import FieldViewRight from 'DFS/FieldViewRight';
export const ALL_TEAM = "01";
export const TEAM_WITH_TAG = "02";
const secInDay = 86400;
const timeS = 365.25 * secInDay;
const SwitchTeam = (props) => {
    const [activeTab, setActiveTab] = useState(ALL_TEAM);
    const [hasMore, setHasMore] = useState(false);
    const [isLoaderShow, setIsLoaderShow] = useState(false);
    const location = useLocation();
    const history = useHistory();
    const data = location && location.state && location.state.fixtureData ? location.state : props.state;
    const [LobbyData] = useState(data.fixtureData);
    const [fixtureData] = useState(data.fixtureData);
    const [contestData] = useState(data.contestData);
    const [teamData] = useState(data.teamData);
    const [newTeamData, setNewTeamData] = useState();
    const [teamsList, setTeamList] = useState([]);
    const [filterTeamsList, setFilteredTeamList] = useState([]);
    const [selectedTeam, setSelectedTeam] = useState('');
    const [playerList, setPlayerList] = useState([]);
    const [isSecIn, setIsSec] = useState(false);
    const [isRF] = useState(contestData.is_reverse);
    const [timeData, setTimeData] = useState();
    const [sideView, setSideView] = useState(false);
    const [fieldViewRightData, setFieldViewRightData] = useState(false);
    const [updateTeamDetails, setUpdateTeamDetails]= useState(null);
    let isPlayingAnnounced = LobbyData.playing_announce;
    let headerRef = useRef(null);
    const sideViewHide = () => {
        setSideView(false);
    }
    const [allowRevFantasy, setAllowRevFantasy] = useState(Utilities.getMasterData().a_reverse == '1');
    const onSelectTeam = (e, item) => {
        e.stopPropagation()
        e.preventDefault();
        setSelectedTeam(item)
    }
    const submitSwitch = (e) => {
        if (SELECTED_GAMET == GameType.PickFantasy) {
            let apicall = PFSwitchTeamContest
            if (selectedTeam != '') {
                let param = {
                    "sports_id": contestData.sports_id || PFSelectedSport.sports_id,
                    "contest_id": contestData.contest_id,
                    "user_team_id": selectedTeam.user_team_id,
                    "user_contest_id": teamData.user_contest_id,
                }
                apicall(param).then((responseJson) => {
                    if (responseJson.response_code == WSC.successCode) {
                        Utilities.showToast(responseJson.message, 5000);
                        if(history)
                        history.goBack();
                    }
                })
            }
        }
        else {
            let apicall = contestData.is_network_contest == 1 ? switchTeamContestNF : SELECTED_GAMET == GameType.PickFantasy ? PFSwitchTeamContest : switchTeamContest
            if (selectedTeam != '') {
                let param = {
                    ...(SELECTED_GAMET == 'allow_dfs' ? {} : { "sports_id": AppSelectedSport }),
                    "contest_id": contestData.contest_id,
                    "lineup_master_id": selectedTeam.lineup_master_id,
                    "lineup_master_contest_id": teamData.lineup_master_contest_id,
                }
                if (data.isStockF) {
                    apicall = stockSwitchTeam;
                }
                apicall(param).then((responseJson) => {
                    if (responseJson.response_code == WSC.successCode) {
                        Utilities.showToast(responseJson.message, 5000);
                        if (props && props.is_modal) {
                            props.closeModal();
                        } else {
                            history.goBack();
                        }
                    }
                })
            }
        }
    }
    const openLineup = () => {
        let mdata = LobbyData.match_list[0]
        delete mdata['is_tournament'];
        let urlData = { ...LobbyData, ...mdata };
        WSManager.clearLineup()
        let dateformaturl = Utilities.getUtcToLocal(urlData.season_scheduled_date);
        dateformaturl = new Date(dateformaturl);
        dateformaturl = dateformaturl.getDate() + '-' + (dateformaturl.getMonth() + 1) + '-' + dateformaturl.getFullYear();
        if (urlData.home) {
            props.history.push({
                pathname: '/lineup/' + urlData.home.toLowerCase() + "-vs-" + urlData.away.toLowerCase() + "-" + dateformaturl, state: {
                    FixturedContest: contestData,
                    rootDataItem: fixtureData, lineup_master_contest_id: teamData.lineup_master_contest_id,
                    LobyyData: urlData, resetIndex: 1, current_sport: Constants.AppSelectedSport, isSecIn: data.isSecondInning, aadharData: data.aadharData, ifFromSwitchTeamModal: true, isFromMyContestLobby: false
                }
            })
        }
        else {
            let collectionName = Utilities.replaceAll(urlData.collection_name, ' ', '_');
            props.history.push({
                pathname: '/lineup/' + collectionName.toLowerCase() + "-" + dateformaturl, state:
                {
                    FixturedContest: contestData, LobyyData: urlData, resetIndex: 1,
                    rootDataItem: fixtureData, lineup_master_contest_id: teamData.lineup_master_contest_id,
                    current_sport: Constants.AppSelectedSport, isSecIn: data.isSecondInning, aadharData: data.aadharData, ifFromSwitchTeamModal: true, isFromMyContestLobby: false
                }
            })
        }
    }
    const openFieldView = (rootitem, contestItem, teamitem, isEdit, isFromtab, sideView, event) => {
        if (event) {
            event.stopPropagation();
            event.preventDefault()
        }
        setFieldViewRightData(teamitem);
        setSideView(sideView);
        setUpdateTeamDetails(new Date().valueOf());
        let urlData = rootitem;
        urlData = { ...urlData, playing_announce: urlData.match_list[0].playing_announce }
        let dateformaturl = Utilities.getUtcToLocal(urlData.season_scheduled_date);
        dateformaturl = new Date(dateformaturl);
        let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
        let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
        dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();
        let lineupPath = '';
        ls.set('showMyTeam', 1)
        if (sideView == false) {
            if (isEdit == false) {
                if (urlData.home) {
                    let fieldViewPath = '/field-view/' + urlData.home + "-vs-" + urlData.away + "-" + dateformaturl
                    props.history.push({ pathname: fieldViewPath.toLowerCase(), state: { team: teamitem, contestItem: contestItem, rootitem: rootitem, isEdit: isEdit, from: 'MyContest', isFromtab: isFromtab, isFromMyTeams: true, FixturedContest: contestItem, LobyyData: rootitem, resetIndex: 1, isPlayingAnnounced: rootitem.playing_announce || isPlayingAnnounced, team_count: teamsList.length, isSecIn: isSecIn,switchTeamPreview: true } });
                }
                else {
                    let pathurl = Utilities.replaceAll(urlData.collection_name, ' ', '_');
                    let fieldViewPath = '/field-view/' + pathurl + "-" + dateformaturl
                    props.history.push({ pathname: fieldViewPath.toLowerCase(), state: { team: teamitem, contestItem: contestItem, rootitem: rootitem, isEdit: isEdit, from: 'MyContest', isFromtab: isFromtab, isFromMyTeams: true, FixturedContest: contestItem, LobyyData: rootitem, resetIndex: 1, isPlayingAnnounced: rootitem.playing_announce || isPlayingAnnounced, isSecIn: isSecIn,switchTeamPreview: true } });
                }
            }
        }
    }
    useEffect(() => {
        setIsSec(data.contestData.is_2nd_inning == "1");
        headerRef.GetHeaderProps("lobbyheader", '', '', LobbyData);
        const newState = [];
        if (data.teamsList) {
            _Map(data.teamsList, (titem) => {
                const nIndex = data.contestData.teams.findIndex((t) => titem.lineup_master_id == t.lineup_master_id)
                if (nIndex == -1) {
                    newState.push(titem);
                }
            })
            const firstItem = data.teamsList.find((t) => teamData.lineup_master_id == t.lineup_master_id)
            newState.splice(0, 0, firstItem);
        }
        setTeamList(newState);
    }, [])
  useEffect(()=>{
    if(teamData && teamData && teamData.lineup_master_id && teamsList && teamsList.length>0)
      setNewTeamData(teamsList.find(item=>teamData.lineup_master_id==item.lineup_master_id));
  },[teamData, teamsList])
    const fetchMoreData = () => {
    }
    const apiGETRosterList = async () => {
        let param = {
            "league_id": LobbyData.league_id,
            "sports_id": Constants.AppSelectedSport,
            "collection_master_id": LobbyData.collection_master_id,
        }
        var api_response_data = await getRosterList(param);
        if (api_response_data) {
            setPlayerList(api_response_data);
        }
    }
    const getUserLineUpListApi2 = async () => {
        apiGETRosterList();
        let param = {
            "sports_id": Constants.AppSelectedSport,
            "collection_master_id": LobbyData.collection_master_id,
        }
        let user_data = ls.get('profile');
        var user_unique_id = 0;
        if (user_data && user_data.user_unique_id) {
            user_unique_id = user_data.user_unique_id;
        }
        var api_response_data = Constants.SELECTED_GAMET == Constants.GameType.DFS ? await getUserTeams(param, user_unique_id) : await getUserTeams(param, user_unique_id);
        if (api_response_data) {
            setActiveTab(ALL_TEAM)
            setTeamList(api_response_data);
            setFilteredTeamList(api_response_data)
        }
    }
    const addLeadingZeros = (value) => {
        value = String(value);
        while (value.length < 2) {
            value = '0' + value;
        }
        return value;
    }
    const getTimeLeft = (endDate) => {
        let diff = (endDate - Date.now()) / 1000;
        if (diff <= 0) return false;
        const timeLeft = {
            years: 0,
            days: 0,
            hours: 0,
            min: 0,
            sec: 0,
            millisec: 0,
        };
        if (diff >= timeS) { 
            timeLeft.years = Math.floor(diff / timeS);
            diff -= timeLeft.years * timeS;
        }
        if (diff >= secInDay) { 
            timeLeft.days = Math.floor(diff / secInDay);
            diff -= timeLeft.days * secInDay;
        }
        if (diff >= 3600) {
            timeLeft.hours = Math.floor(diff / 3600);
            diff -= timeLeft.hours * 3600;
        }
        if (diff >= 60) {
            timeLeft.min = Math.floor(diff / 60);
            diff -= timeLeft.min * 60;
        }
        timeLeft.sec = diff;
        let cTime = timeLeft.hours + ':' + timeLeft.min + ':' + timeLeft.sec;
        const view = (cTime !== '0:0:0') ?
            <span>
                {timeLeft.hours != 0 && <> <strong>{addLeadingZeros(parseInt(timeLeft.hours))}h{" "}</strong>
                </>}
                <strong>{addLeadingZeros(parseInt(timeLeft.min))}m{" "}</strong>
                <>
                    <strong>{addLeadingZeros(parseInt(timeLeft.sec))}s{" Left"}</strong>
                </>
            </span>
            :
            <span >
                <strong>--</strong>
                <span>:</span>
                <strong>--</strong>
                <span>:</span>
                <strong>--</strong>
            </span>
        return view;
    }
    const HeaderOption = {
        back: props.is_modal ? false : true,
        isPrimary: Constants.DARK_THEME_ENABLE ? false : true,
        fixture: true,
        filter: false,
        title: '',
        hideShadow: false,
        customTitle: AppLabels.SWITCH_TEAM
    }
    const goToPreview = (item, e) => {
        SELECTED_GAMET == GameType.DFS && openFieldView(LobbyData, '', item, '', false, (window.innerWidth > 991 && isResponsiveModule()) ? true : false, e)
    }
    return (
        <div className="web-container web-container-fixed white-bg">
            <CustomHeader
                LobyyData={LobbyData}
                ref={(ref) => headerRef = ref}
                HeaderOption={HeaderOption}
                {...props}
                isHSI={false}
                isSwitchTeam={true} />
            <div className={`bulk-team-container ${isResponsiveModule(1)}`}>
                {<div className='heading-text-name'>
                    {AppLabels.ChooseATeamToReplace} {teamData.team_name}
                </div>}
                <div className='bulk-team-list-container mb30'>
                    <InfiniteScroll
                        dataLength={teamsList.length}
                        next={fetchMoreData()}
                        hasMore={hasMore}
                        scrollableTarget='test'
                        loader={
                            isLoaderShow == true &&
                            <h4 className='table-loader'>{AppLabels.LOADING_MSG}</h4>
                        }>
                        <ul className={`bulk-team-list ${isResponsiveModule(1)}`} id="test">
                            {teamsList &&
                                 <>
                                {_Map(teamsList, (item,index) => {
                                    if(data.teamData.lineup_master_id!=item.lineup_master_id){
                                    return <TeamItem index={index} teamData={data.teamData} LobbyData={LobbyData} activeTab={activeTab} item={item} onSelectTeam={(e, item) => { onSelectTeam(e, item) }} selectedTeam={selectedTeam} playerList={playerList}
                                        goToPreview={(item, e) => { goToPreview(item, e) }}
                                    />
                                    }
                                })}
                                {
                                <div className='already-added-text'>{AppLabels.ALREADY_ADDED}</div>    
                                }
                                {newTeamData &&
                                <TeamItem isAlreadyAdded={true} index={0} teamData={data.teamData} LobbyData={LobbyData} activeTab={activeTab} item={newTeamData} onSelectTeam={(e, item) => { onSelectTeam(e, item) }} selectedTeam={selectedTeam} playerList={playerList}
                                        goToPreview={(item, e) => { goToPreview(item, e) }}
                                />}
                                </>
                            }
                        </ul>
                    </InfiniteScroll>
                    {teamsList.length == 0 && <NoDataView
                        BG_IMAGE={Images.no_data_bg_image}
                        CENTER_IMAGE={Constants.DARK_THEME_ENABLE ? Images.DT_BRAND_LOGO_FULL : Images.NO_DATA_VIEW}
                        MESSAGE_1={AppLabels.NO_ANY_TEAM_AVAILABLE_TO_SWITCH}
                        MESSAGE_2={''}
                    />}
                </div>
            </div>
            {teamsList.length > 0 && <div className='bottom-stickybox'>
                <div className='bottom-stickybox-left'>
                    <div className='bst-col'>
                        <span>{AppLabels.Current}</span>
                        <div className='team-box'>{data.teamData.team_name}</div>
                    </div>
                    <i className='icon-up_down' />
                    <div className='bst-col'>
                        <span>{AppLabels.SWITCH_TO}</span>
                        {selectedTeam ?
                            <div className='team-box'>{selectedTeam.team_name}</div> : '-'}
                    </div>
                </div>
                <button onClick={(e) => submitSwitch(e)} disabled={!selectedTeam || selectedTeam == ''} className='switch-team-btn'>{AppLabels.SWITCH_TEAM}</button>
            </div>}
            {sideView &&
                <FieldViewRight
                    SelectedLineup={[]}
                    LobyyData={LobbyData}
                    FixturedContest={contestData}
                    isFromUpcoming={true}
                    rootDataItem={LobbyData}
                    team={teamData}
                    team_name={teamData.team_name}
                    resetIndex={1}
                    TeamMyContestData={fieldViewRightData}
                    isFromMyTeams={true}
                    ifFromSwitchTeamModal={false}
                    rootitem={LobbyData}
                    sideViewHide={()=>sideViewHide()}
                    isPlayingAnnounced={isPlayingAnnounced}
                    isSecIn={isSecIn}
                    team_count={data.teamsList.length}
                    updateTeamDetails={updateTeamDetails}
                    switchTeamPreview={true}
                />
            }
        </div>
    )
}
export default withRedux(SwitchTeam);