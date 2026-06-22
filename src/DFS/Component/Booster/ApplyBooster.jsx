import React from 'react';
import { Helmet } from "react-helmet";
import { AppSelectedSport, SELECTED_GAMET, GameType, DARK_THEME_ENABLE, setValue } from 'helper/Constants';
import MetaData from "helper/MetaData";
import CustomHeader from 'components/CustomHeader';
import { SportsIDs } from "JsonFiles";
import { Utilities, _isUndefined, _isEmpty, _Map, isResponsiveModule, } from 'Utilities/Utilities';
import { getFixtureDetail, getCollectionBooster,applyBooster,getBoosterList,switchTeamContest,joinContestH2H } from "WSHelper/WSCallings";
import * as WSC from "WSHelper/WSConstants";
import  { AppLabels } from "helper/AppLabels";
import ConfirmationPopup from 'Modals/ConfirmationPopup';
import Thankyou from 'Modals/Thankyou';
import WSManager from 'WSHelper/WSManager';
import Images from 'components/images';
import BoosterConfirmationModal from './BoosterConfirmationModal';
import WhatIsBooster from './WhatIsBooster';
import LazyImage from 'LazyImage';
import eventEmitter from 'helper/eventEmitter';
export default class ApplyBooster extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            teamName: '',
            allPosition: [],
            isSelectPostion: 1,
            LobyyData: this.props.location.state.LobyyData ? this.props.location.state.LobyyData :[] ,
            FixturedContest: this.props.location.state.FixturedContest,
            team_name: this.props.location.state.team_name,
            isFrom: this.props.location.state.isFromFlow,
            isFromMyTeams: this.props.location.state.isFromMyTeams,
            direct: this.props.location.state.direct,
            lineup_master_contest_id:this.props.location.state.lineup_master_contest_id ? this.props.location.state.lineup_master_contest_id:0,
            ifFromSwitchTeamModal:this.props.location.state.ifFromSwitchTeamModal ? this.props.location.state.ifFromSwitchTeamModal:false,
            boosterList: [],
            allBoosterList: [],
            allAvilableBoosterList: [],
            current_sports_id: AppSelectedSport,
            SelectedPlayerPosition: 'All',
            SelectedPositionName: '',
            isTableLoaderShow: false,
            userTeamListSend: [],
            TotalTeam: [],
            isSelectPostion: 1,
            selectedBoosterId: this.props.location.state.booster_id ? this.props.location.state.booster_id:'0',
            showBoosterConfirmationModal:false,
            showWhatISBoosterModal:false,
            isBenchEnable: Utilities.getMasterData().bench_player == '1',
            isFromBench: this.props.location.state.isFromBench || false
        };
    }
    componentDidMount() {
        const matchParam = this.props.match.params;
        if (this.state.LobyyData == undefined || this.state.LobyyData == []) {
            this.FixtureDetail(matchParam)
        }
        this.getBoosterCollection(matchParam)
    }
    filterLineypArrByPosition = (player) => {
        let arrPositionOfSelectedPlayer = this.state.boosterList.filter(function (item) {
            return item.position == player.position_name
        })
        return arrPositionOfSelectedPlayer
    }
    FixtureDetail = async (CollectionData) => {
        let param = {
            "sports_id": SportsIDs[CollectionData.sportsId],
            "collection_master_id": CollectionData.c_id,
        }
        var api_response_data = await getFixtureDetail(param);
        if (api_response_data) {
            this.setState({
                LobyyData: api_response_data
            })
        }
    }
    getBoosterCollection = async (CollectionData) => {
        let param = {
            "sports_id": SportsIDs[CollectionData.sportsId],
            "collection_master_id": CollectionData.c_id,
        }
        var api_response_data = await getCollectionBooster(param);
        if (api_response_data) {
            if (api_response_data && api_response_data.response_code == WSC.successCode) {
                let tempList = [];
                api_response_data && api_response_data.data.position.map((data, key) => {
                    tempList.push({ position_name: data, position_order: key + 1 })
                    return '';
                })
                this.setState({allPosition: tempList,
                    boosterList:api_response_data.data.booster,
                    allBoosterList:api_response_data.data.booster})
            }
           }
    }
    getBoosterListApiCall = async (CollectionData) => {
        let param = {
            "sports_id": SportsIDs[CollectionData.sportsId],
        }
        var api_response_data = await getBoosterList(param);
        if (api_response_data) {
            if (api_response_data && api_response_data.response_code == WSC.successCode) {               
                this.setState({ allAvilableBoosterList:api_response_data.data},()=>{
                    this.setState({
                        showWhatISBoosterModal: true,
                    });
                })
            }
           }
    }
    applyBoosterApiCall = async (CollectionData,booster_id) => {
        let param = {
            "sports_id": SportsIDs[CollectionData.sportsId],
            "collection_master_id": CollectionData.c_id,
            "lineup_master_id":CollectionData.lineupId,
            "booster_id":booster_id
        }
        var api_response_data = await applyBooster(param);
        if (api_response_data) {
            if (api_response_data && api_response_data.response_code == WSC.successCode) {
                Utilities.showToast(api_response_data.message, 1000);
                this.hideBoosterConfirmationModal();
                this.getFlowEditAndJoin();
            }
           }
    }
    switchTeam(CollectionData) {
        let param = {
            "sports_id": SportsIDs[CollectionData.sportsId],
            "contest_id": this.state.FixturedContest.contest_id,
            "lineup_master_id":this.props.match.params.lineupId,
            "lineup_master_contest_id": this.state.lineup_master_contest_id,
        }
        switchTeamContest(param).then((responseJson) => {
            this.setState({ isLoaderShow: false })
            if (responseJson.response_code == WSC.successCode) {
                Utilities.showToast(responseJson.message, 5000);
                this.props.history.push({ pathname: '/my-contests/dfs', state: { from: 'SelectCaptain'} });
                WSManager.clearLineup();
            }
        })
    }
    SendRosterPosition = (item) => {
        this.setState({
            isSelectPostion: item.position_order,
            SelectedPlayerPosition: item.position_name,
            SelectedPositionName: item.position_name
        }, () => {
            this.applyTeamFilter()
        })
    }
    applyTeamFilter() {
        let { boosterList, allBoosterList } = this.state;
        let tempRosterList = allBoosterList;
        if (this.state.SelectedPlayerPosition != 'All') {
            tempRosterList = allBoosterList.filter((player, index, array) => {
                return (player.position == this.state.SelectedPlayerPosition || player.position == 'All' );
            });
            this.setState({ boosterList: tempRosterList }, () => {
            })
        }
        else {
            this.setState({ boosterList: allBoosterList }, () => {
            })
        }
    }
    openBoosterConfirmationModal = () => {
        this.setState({
            showBoosterConfirmationModal: true,
        });
    }
    hideBoosterConfirmationModal = () => {
        this.setState({
            showBoosterConfirmationModal: false,
        });
    }
    openWhatIsBoosterModal = () => {
        this.getBoosterListApiCall(this.props.match.params)
    }
    hideWhatIsBoosterModal = () => {
        this.setState({
            showWhatISBoosterModal: false,
        });
    }
    confirmSaveBooster= () => {
       this.applyBoosterApiCall(this.props.match.params,this.state.selectedBoosterId)
    }
    getFlowEditAndJoin() {
        if (this.state.ifFromSwitchTeamModal) {
            this.switchTeam(this.props.match.params)
        }
        else if ((this.state.isFrom == "MyTeams" || this.state.isFrom == "MyContest" || this.state.isFrom == "editView") && this.state.isFromMyTeams) {
            var go_index;
            if (this.state.direct) {
                if(this.state.isBenchEnable && this.state.isFromBench){
                    go_index = -2
                }
                else{
                    go_index = -1
                }
            }
            else {
                if(this.state.isBenchEnable && this.state.isFromBench){
                    go_index = -4
                }
                else{
                    go_index = -3;
                }
            }
            if (this.state.isFrom == "editView" && !this.state.isClone && !this.state.isFromMyTeams) {
                if(this.state.isBenchEnable && this.state.isFromBench){
                    go_index = -4
                }
                else{
                    go_index = -3;
                }
            }
            WSManager.clearLineup();
            this.props.history.go(go_index);
        }
        else {
            this.ConfirmationModalInit();
        }
    }
    selectBooster=(item)=>{
        var{ selectedBoosterId } = this.state
        if (selectedBoosterId == item.booster_id) {
            this.setState({ selectedBoosterId: '0' })
        }
        else {
            this.setState({ selectedBoosterId: item.booster_id })
        }
    }
    ConfirmationModalInit = () => {
        const { LobyyData, FixturedContest, isSecIn } = this.state
        eventEmitter.emit('initConfirmationModal', {
            fixture_data: LobyyData,
            contest_data: FixturedContest,
            is_from: 'SelectCaptainList',
            isSecIn: isSecIn
        });
    }
    render() {
        var {
            allPosition,
            isSelectPostion,
            boosterList,
            LobyyData,
            selectedBoosterId,
            showBoosterConfirmationModal,
            showWhatISBoosterModal
        } = this.state;
        const HeaderOption = {
            back: true,
            fixture: true,
            hideShadow: true,
            title: '',
            isPrimary: DARK_THEME_ENABLE ? false : true
        }
        var activeSTIDx = 0;
        return (
                    <div className={`two-column-row web-container booster-listing-web-conatiner web-container-fixed ${isResponsiveModule(1)}`}>
                        <Helmet titleTemplate={`${MetaData.template} | %s`}>
                            <title>{MetaData.BOOSTER.title}</title>
                            <meta name="description" content={MetaData.BOOSTER.description} />
                            <meta name="keywords" content={MetaData.BOOSTER.keywords}></meta>
                        </Helmet>
                        <CustomHeader   {...this.props} LobyyData={LobyyData} ref={this.headerRef} HeaderOption={HeaderOption} />
                        { isResponsiveModule(1) && 
                        <div className={`desk-page-heading ${isResponsiveModule(1)}`}>
                            <h1 className='reduced-gap'>
                                {AppLabels.BOOSTERS}
                            </h1> 
                        </div>}
                        <div className="content-dtmain">
                         <div className='pt10'>
                            <div className={isResponsiveModule ? "" : "primary-overlay"}></div>
                            <div className="fantasy-rules-sec">
                                <span className="text-uppercase">
                                    {AppLabels.YOUR_TEAM_NAME}
                                </span>
                                <a href >{this.state.team_name}</a>
                            </div>
                            <LazyImage className='booster-img' src={Images.BOOSTER_STRAIGHT} alt='' onClick={(e) => e.stopPropagation()}/>
                        </div>
                        <div className= "boosters-text">{AppLabels.BOOSTERS}</div>
                        <div className= "you-can-only-apply-one">{AppLabels.ONLY_ONE_BOOSTER}</div>
                        <div onClick={() => this.openWhatIsBoosterModal()} className= "what-are-boosters">{AppLabels.WHAT_ARE_BOOSTERS}</div>
                        <div className={"booster-header "}>
                            <div className="roster-top-header">
                                <div className={"booster-postion-header" + (AppSelectedSport == SportsIDs.football ? ' roster-position-football' : AppSelectedSport == SportsIDs.basketball ? ' roster-position-basketball' : AppSelectedSport == SportsIDs.ncaaf ? ' roster-postion-ncss' : '')}>
                                    <ul>
                                        {
                                            _Map(allPosition, (item, idx) => {
                                                if (isSelectPostion == item.position_order) {
                                                    activeSTIDx = idx;
                                                }
                                                return (
                                                    <li key={idx} className={(this.state.current_sports_id == SportsIDs.kabaddi ? 'three-position ' : '') + (isSelectPostion == item.position_order ? 'active' : '')} onClick={() => this.SendRosterPosition(item)}>
                                                        <a>
                                                            <h4>{item.position_name}</h4>
                                                        </a>
                                                    </li>
                                                )
                                            })
                                        }
                                        <span style={{ width: 'calc(100% / ' + allPosition.length + ')', left: 'calc(' + (100 / allPosition.length * activeSTIDx) + '%)' }} className="active-nav-indicator"></span>
                                    </ul>
                                </div>
                            </div>
                        </div>
                        <div class='row booster-row-ply'>
                            {
                                boosterList && boosterList.map((item, key) => {
                                    return (
                                        <div class='col-xs-6 mt10'>
                                            <div className={"booster-card"}>
                                                <div className="booster-inner-container">
                                                    <div className="inner-layout">
                                                        <div className="position-name"> {item.position}</div>
                                                        <LazyImage src={ item.image_name != ''  && item.image_name!= undefined ? Utilities.getBoosterLogo(item.image_name) :Images.BOOSTER_STRAIGHT} className="bitmap" onClick={(e) => e.stopPropagation()}/>
                                                        <div className="booster-name"> {item.name}</div>
                                                        <div className="get-points-extra"> {AppLabels.GET + " "+parseFloat(item.points).toFixed(1) +"x" + " "+ AppLabels.POINTS_EXTRA }</div>
                                                        <div style={{pointerEvents:selectedBoosterId==item.booster_id || selectedBoosterId =='0' ? '' : 'none'}} onClick={() => this.selectBooster(item)} className={"apply-container"+ (selectedBoosterId==item.booster_id || selectedBoosterId =='0' ? '' : ' disable')}>
                                                            <div className={"apply"}>{ selectedBoosterId==item.booster_id ? AppLabels.REMOVE  : AppLabels.APPLY}</div>
                                                        </div>
                                                    </div>
                                                    <LazyImage src={selectedBoosterId != '0' ?selectedBoosterId == item.booster_id ? Images.BOOSTER_ACTIVE: Images.BOOSTER_DISABLE  :Images.BOOSTER_NORMAL} className={"img"} onClick={(e) => e.stopPropagation()}/>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })
                            }
                        </div>
                        <div className={"booster-footer"}>
                            <div className="btn-wrap">
                            <div onClick={() =>this.getFlowEditAndJoin()} className= "skip-apply-later">{AppLabels.SKIP_APPLY_LATER}</div>
                                <button disabled={selectedBoosterId == '0'} onClick={() =>this.openBoosterConfirmationModal()} className="btn btn-primary btn-block">{AppLabels.APPLY}</button>
                            </div>
                        </div>
                     </div>
                        {showBoosterConfirmationModal &&
                            <BoosterConfirmationModal boosterList={boosterList} selectedBoosterId={selectedBoosterId} confirmBooster={this.confirmSaveBooster} MShow={this.openBoosterConfirmationModal} MHide={this.hideBoosterConfirmationModal} />
                        }
                        {
                            showWhatISBoosterModal &&
                            <WhatIsBooster boosterList={this.state.allAvilableBoosterList} MShow={this.openWhatIsBoosterModal} MHide={this.hideWhatIsBoosterModal} />
                        }
                    </div>
        )
    }
}
