import React, { useEffect, useMemo, useState } from 'react';
import { Col, Nav, NavItem, Row, Tab } from 'react-bootstrap';
import { SessionStorage, Utilities, _Map, _debounce, _filter, _includes, _isEmpty, _isNull, isMultiSportProps, isResponsiveModule } from '../../../Utilities/Utilities';
import { AppSelectedSport } from '../../../helper/Constants';
import { AppLabels } from "../../../helper/AppLabels";
import * as Constants from "../../../helper/Constants";
import * as WSC from "../../../WSHelper/WSConstants";
import { useLocation, useParams } from 'react-router-dom';
import { my_contest_config } from '../../../JsonFiles';
import LiveProps from './LiveProps';
import UpcomingProps from './UpcomingProps';
import CompletedProps from './CompletedProps';
import ls from 'local-storage';
import { CommonLabels } from "../../../helper/AppLabels";
import PropsMyEntry from '../PropsMyEntry';
import PropsTeamDetails from '../PropsTeamDetails';
import Images from 'components/images';
import { getMasterData } from 'WSHelper/WSCallings';
import WSManager from 'WSHelper/WSManager';
import CustomLoader from 'helper/CustomLoader';
import SwipeableViews from "react-swipeable-views";
import PropsPlayerCard from '../Common/PropsModal/PropsPlayerCard';
import LazyImage from 'LazyImage';
const API = {
  GET_MY_WINNING_HISTORY: WSC.propsURL + "props/lobby/get_my_winning_history"
}
const PropsMyContest = (props) => {
  const { allow_props } = Utilities.getMasterData()
  const { search } = useLocation()
  const searchParams = new URLSearchParams(search);
  const contest = searchParams.get("contest");
  const [selectedTab, setSelectedTab] = useState(null)
  const [team_details, setTeamDetails] = useState(null)
  const [winningHistory, setWinningHistory] = useState(null)
  let SLIST = SessionStorage.get('PTSportList')
  const [AvaSports, setAvaSports] = useState(SLIST || []);
  const [state, setState] = useState({
    sports_id: AppSelectedSport,
    MESSAGE_1: '',
    MESSAGE_2: ''
  })
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const [loading, setLoading] = useState(false)
  const [team_detail, setTeamDetail] = useState([])
  const [showPlayerCard, setShowPlayerCard] = useState(false);
  const [player_idx, setPlayerIdx] = useState(null);
  const [playerItem, setPlayerItem] = useState({
    player_season_id: null,
    tournament_type: null,
    item: {}
  });
  const isPropsDark = Utilities.propsDarkThemeStatus();
  let resizeWindow = () => {
    setWindowWidth(window.innerWidth);
  };
  useEffect(() => {
    resizeWindow();
    window.addEventListener("resize", resizeWindow);
    return () => window.removeEventListener("resize", resizeWindow);
  }, []);
  const onTabClick = _debounce((tab) => {
    if (selectedTab == tab) return
    setTeamDetails(null)
    window.history.replaceState("", "", "/my-contests/props-fantasy?contest=" + my_contest_config.contest[tab]);
    setSelectedTab(tab)
  }, 300);
  const goLobby = () => {
    props.history.push({ pathname: '/' })
  }
  const getWinningHistory = () => {
    setLoading(true)
    const params = {
      "sports_id": isMultiSportProps() ? '' : AppSelectedSport,
      ...(_isEmpty(Utilities.getPropsIds(AppSelectedSport)) ? { is_props: 1 } : {})
    }
    WSManager.Rest(API.GET_MY_WINNING_HISTORY, params).then(({ response_code, data, ...res }) => {
      if (response_code == WSC.successCode) {
        setWinningHistory(data)
        setLoading(false)
      }
    });
  }
  useEffect(() => {
    ls.remove('in_params')
    ls.remove('isProps')
    if (contest in my_contest_config.contest_url) {
      setSelectedTab(my_contest_config.contest_url[contest])
    } else {
      setSelectedTab(0)
      window.history.replaceState("", "", "/my-contests/props-fantasy?contest=" + my_contest_config.contest[0]);
    }
    getWinningHistory();
    return () => { }
  }, [])
  useEffect(() => {
    let MESSAGE_1 = selectedTab == Constants.CONTEST_UPCOMING ? CommonLabels.ENTRY_MSG_1 : (selectedTab == Constants.CONTEST_LIVE ? CommonLabels.ENTRY_MSG_2 : CommonLabels.ENTRY_MSG_3)
    let MESSAGE_2 = selectedTab == Constants.CONTEST_UPCOMING ? AppLabels.NO_UPCOMING_CONTEST2 : (selectedTab == Constants.CONTEST_LIVE ? AppLabels.NO_LIVE_CONTEST2 : AppLabels.NO_COMPLETED_CONTEST2)
    setState((prev) => ({
      ...prev,
      MESSAGE_1: MESSAGE_1,
      MESSAGE_2: MESSAGE_2
    }))
    return () => { }
  }, [selectedTab])
  useEffect(() => {
    if (selectedTab != 0 && !_isNull(selectedTab)) {
      setSelectedTab(0)
      window.history.replaceState("", "", "/my-contests/props-fantasy?contest=" + my_contest_config.contest[0]);
    }
    return () => { }
  }, [AppSelectedSport])
  const PropsMyEntryView = useMemo(() => {
    if (!team_details) { return null }
    if (selectedTab != 0) {
      return (
        <PropsTeamDetails selectedTab={selectedTab} is_contest_modal={true} props_status={selectedTab} user_team_id={team_details.user_team_id} total_correct={team_details.total_correct} className={`sticky-container notUpcoming ${isPropsDark ? 'dark-secondary' : ''}`} openPlayerCard={(teamDetails, item, idx) => { openPlayerCard(teamDetails, item, idx) }} isPropsDark={isPropsDark} />
      )
    }
    return (
      <PropsMyEntry is_contest_modal={true} setTeamDetails={setTeamDetails} team_details={team_details} user_team_id={team_details.user_team_id} history={props.history} isPropsDark={isPropsDark} />
    )
  }, [team_details, selectedTab]);
  const handleMouseDown = e => {
  }
  const styles = {
    slide: {
      color: '#fff',
    }
  };
  const { MESSAGE_1, MESSAGE_2 } = state;
  const ComponentProps = {
    selectedTab: selectedTab,
    goLobby,
    MESSAGE_1,
    MESSAGE_2
  }
  const openPlayerCard = (teamDetails, item, idx) => {
    setTeamDetail(teamDetails);
    setShowPlayerCard(true)
    setPlayerIdx(idx)
    setPlayerItem((prev => ({
      player_season_id: item.season_prop_id,
      tournament_type: item.tournament_type || '',
      item
    })))
  }
  const isCoinShow = () => {
    if (!winningHistory || !allow_props) {
      return false;
    }
    if (allow_props.coins == 1 || Number(winningHistory.total_coin) > 0) {
      return true;
    } else return false;
  }
  const isRealMoneyShow = () => {
    if (!winningHistory || !allow_props) {
      return false;
    }
    if (allow_props.real_cash == 1 || Number(winningHistory.real_cash) > 0) {
      return true;
    } else return false;
  }
  return (
    <>
      <div className={`xweb-container my-contest-style xtab-two-height web-container-fixed ${isResponsiveModule(1)} ${isPropsDark ? 'props-dark' : ''}`}>
        <div className={"tabs-primary"}>
          <Tab.Container id='my-contest-tabs' activeKey={selectedTab} onSelect={() => { }} defaultActiveKey={selectedTab}>
            {loading ? <CustomLoader />
              : <div className='props-jersy-container'>
                <div className={`jersy-view ${AvaSports.length > 1 ? 'my-contest' : ''}`}>
                  <div className='winning-history-container'>
                    <div className='winning-history-box'>
                      <span className='left-text'>{winningHistory && winningHistory.entries_won || '--'}</span>
                      <span className='right-text'>{AppLabels.ENTRIES_WON}</span>
                    </div>
                    <div className='winning-history-box ammount'>
                      <div>
                        {isRealMoneyShow() && <span className='left-text amount'>{`${Utilities.getMasterData().currency_code}${winningHistory && winningHistory.total_real || '--'}`}</span>}
                        {isCoinShow() && <div className='left-text amount coin'><LazyImage className="coin-img" src={Images.IC_COIN} alt="" />{winningHistory && parseInt(winningHistory.total_coin) || '--'}</div>}
                        {!isRealMoneyShow() && !isCoinShow()
                          && <span className='left-text amount'>{`${Utilities.getMasterData().currency_code}${winningHistory && winningHistory.total_real || '--'}`}</span>
                        }
                      </div>
                      <span className='right-text amt-txt'>{AppLabels.AMOUNT_WON}</span>
                    </div>
                  </div>
                  <Row style={{ justifyContent: 'center' }} className="clearfix">
                    <Col className="top-fixed my-contest-tab circular-tab circular-tab-new xnew-tab tab-margin" xs={12}>
                      <Nav>
                        <NavItem className='tab-txt' onClick={() => onTabClick(Constants.CONTEST_UPCOMING)} eventKey={Constants.CONTEST_UPCOMING}>{AppLabels.OPEN_ENTRIES}</NavItem>
                        <NavItem className='tab-txt' onClick={() => onTabClick(Constants.CONTEST_LIVE)} eventKey={Constants.CONTEST_LIVE}><span> {AppLabels.IN_PROGRESS} </span></NavItem>
                        <NavItem className='tab-txt' onClick={() => onTabClick(Constants.CONTEST_COMPLETED)} eventKey={Constants.CONTEST_COMPLETED}>{AppLabels.PAST_ENTRIES}</NavItem>
                      </Nav>
                    </Col>
                    <Col className="top-tab-marginx" xs={12}>
                      {
                        <SwipeableViews index={selectedTab}
                          onChangeIndex={(index) => onTabClick(index)}
                          enableMouseEvents
                        >
                          {selectedTab == 0 && <div onMouseDown={handleMouseDown} style={Object.assign({}, styles.slide)}>
                            <UpcomingProps team_details={team_details} setTeamDetails={setTeamDetails} isResponsive={isResponsiveModule() && windowWidth > 550} {...ComponentProps}
                              openPlayerCard={(teamDetails, item, idx) => { openPlayerCard(teamDetails, item, idx) }} isPropsDark={isPropsDark} />
                          </div>}
                          {selectedTab == 1 && <div onMouseDown={handleMouseDown} style={Object.assign({}, styles.slide)}>
                            <LiveProps team_details={team_details} is_modal={true} windowWidth={windowWidth} setTeamDetails={setTeamDetails} isResponsive={isResponsiveModule() && windowWidth > 550} {...ComponentProps} openPlayerCard={(teamDetails, item, idx) => { openPlayerCard(teamDetails, item, idx) }} isPropsDark={isPropsDark} />
                          </div>}
                          {selectedTab == 2 &&
                            <div onMouseDown={handleMouseDown} style={Object.assign({}, styles.slide)}>
                              <CompletedProps team_details={team_details} windowWidth={windowWidth} setTeamDetails={setTeamDetails} isResponsive={isResponsiveModule() && windowWidth > 550} {...ComponentProps} isPropsDark={isPropsDark} />
                            </div>}
                        </SwipeableViews>
                      }
                    </Col>
                  </Row>
                </div>
                <div className='widget-view sticky-top-fix'>
                  {
                    team_details ?
                      PropsMyEntryView
                      :
                      <div className='empty-container-props contest-props'>
                        <LazyImage src={Images.emptyIC} alt='' />
                        <div>{CommonLabels.NO_TRANSACTION_DATA}</div>
                      </div>
                  }
                </div>
              </div>}
          </Tab.Container>
        </div>
        {
          showPlayerCard &&
          <PropsPlayerCard
            seletcedProps={team_detail}
            isResponsive={isResponsiveModule()}
            windowWidth={windowWidth}
            is_add_screen={false}
            handleChecked={() => { }}
            list={team_detail}
            player_idx={player_idx}
            player_season_id={playerItem.player_season_id}
            tournament_type={playerItem.tournament_type}
            item={playerItem}
            onHide={() => [setShowPlayerCard(false), setPlayerIdx(null)]}
            propsList={[]}
            hideStrip={true}
            isPropsDark={isPropsDark}
          />
        }
      </div>
    </>
  );
};
export default PropsMyContest;
