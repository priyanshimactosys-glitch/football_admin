import React, { useEffect, useState } from 'react';
import CustomHeader from '../../../components/CustomHeader';
import PropsEntry from '../Common/PropsEntry/PropsEntry';
import { AppLabels } from "../../../helper/AppLabels";
import { CommonLabels } from "../../../helper/AppLabels";
import WSManager from '../../../WSHelper/WSManager';
import * as WSC from "../../../WSHelper/WSConstants";
import { useLocation, useParams } from 'react-router-dom';
import { Utilities, _Map, _filter, _isEmpty, getPropsName, isDateTimePast, isResponsiveModule } from '../../../Utilities/Utilities';
import { AppSelectedSport } from '../../../helper/Constants';
import Images from '../../../components/images';
import { ConfirmationPopup, Thankyou } from '../../../Modals';
import ls from 'local-storage';
import { ClearConfirmModal, RefundModal } from '../Common';
import * as Constants from "../../../helper/Constants";
import PropsPlayerCard from '../Common/PropsModal/PropsPlayerCard';
import LazyImage from 'LazyImage';
const API = {
  GET_PAYOUT_MASTER_DATA: WSC.propsURL + "props/lobby/get_payout_master_data",
  GET_USER_TEAM_DETAIL: WSC.propsURL + "props/lobby/get_user_team_detail",
}
const PropsTeamDetails = ({ className = '', openPlayerCard, ...props }) => {
  const [team_detail, setTeamDetail] = useState({});
  const [user_team_id] = useState(props.user_team_id || useParams().user_team_id);
  const [total_correct] = useState(props.total_correct || useParams().total_correct);
  const [props_status] = useState(props.props_status || useParams().props_status);
  const [player_detail, setPlayerDetail] = useState([]);
  const [propsIDs, setPropsIds] = useState(Utilities.getPropsIds(AppSelectedSport))
  const [master, setMaster] = useState({
    payout: [],
    user_setting: {},
    selectedPayout: {}
  })
  const [playerList, setPlayerList] = useState([])
  const [showPlayerCard, setShowPlayerCard] = useState(false);
  const [player_idx, setPlayerIdx] = useState(null);
  const [playerItem, setPlayerItem] = useState({
    player_season_id: null,
    tournament_type: null,
    item: {}
  });
  const HeaderOption = {
    back: true,
    notification: false,
    hideShadow: true,
    isPrimary: true,
    title: props_status == 1 ? "LIVE" : "COMPLETED",
    livedot: props_status == 1
  }
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const isPropsDark = Utilities.propsDarkThemeStatus();
  let resizeWindow = () => {
    setWindowWidth(window.innerWidth);
  };
  useEffect(() => {
  }, [propsIDs]);
  useEffect(() => {
    ls.set('isBackFromEdit', false);
    resizeWindow();
    window.addEventListener("resize", resizeWindow);
    return () => window.removeEventListener("resize", resizeWindow);
  }, []);
  useEffect(() => {
    if (windowWidth > 550 && !props.is_contest_modal) {
      props.history.goBack()
    }
  }, [windowWidth])
  const getPayout = (data, players, detail) => {
    if (detail.payout_type == '1') {
      return _filter(data, obj => Number(obj.picks) <= players.length) || {}
    } else {
      return _filter(data, obj => Number(obj.picks) == players.length)[0] || {}
    }
  }
  const getUserTeamDetail = (user_team_id, props_status, payout) => {
    const params = {
      "user_team_id": user_team_id,
      "status": props_status,
      ...(_isEmpty(Utilities.getPropsIds(AppSelectedSport)) ? { is_props: 1 } : {})
    }
    WSManager.Rest(API.GET_USER_TEAM_DETAIL, params).then(({ response_code, data, ...res }) => {
      if (response_code == WSC.successCode) {
        setTeamDetail(data.team_detail)
        setPlayerDetail(data.player_detail)
        setMaster((prev) => ({
          ...prev,
          selectedPayout: getPayout(payout, data.player_detail, data.team_detail)
        }))
        if (_isEmpty(Utilities.getPropsIds(AppSelectedSport))) {
          setPropsIds(data.props)
          Utilities.setPropsIds(data.props, AppSelectedSport)
        }
      }
    });
  }
  const getPayoutMaster = () => {
    if (_isEmpty(Utilities.getPayoutMdta())) {
      WSManager.Rest(API.GET_PAYOUT_MASTER_DATA, {}).then(({ response_code, data, ...res }) => {
        if (response_code == WSC.successCode) {
          setMaster((prev) => ({
            ...prev,
            payout: data.payout,
            user_setting: data.user_setting
          }))
          getUserTeamDetail(user_team_id, props_status, data.payout)
        }
      });
    }
    else {
      setMaster((prev) => ({
        ...prev,
        payout: Utilities.getPayoutMdta().payout,
        user_setting: Utilities.getPayoutMdta().user_setting
      }))
      getUserTeamDetail(user_team_id, props_status, Utilities.getPayoutMdta().payout)
    }
  }
  const openPlayerCardMobile = (teamDetails, item, idx) => {
    setPlayerList(teamDetails);
    setShowPlayerCard(true)
    setPlayerIdx(idx)
    setPlayerItem((prev => ({
      player_season_id: item.season_prop_id,
      tournament_type: item.tournament_type || '',
      item
    })))
  }
  const openPlayerCardDiff = (player_detail, item, idx) => {
    if (props.openPlayerCard) {
      openPlayerCard(player_detail, item, idx)
    } else {
      openPlayerCardMobile(player_detail, item, idx)
    }
  }
  useEffect(() => {
    getPayoutMaster()
    return () => { }
  }, [user_team_id, props_status])
  const playerStatus = (status) => {
    switch (status) {
      case '1':
        return 'correct'
      case '2':
        return 'wrong'
      case '3':
        return 'notplaying'
      default:
        return ''
    }
  }
  if (!team_detail) { return null }
  let flexArray = Array.isArray(master.selectedPayout) ? master.selectedPayout.filter((item) => item.payout_type == 1) : [];
  let array = flexArray ? flexArray.filter((item) => item.picks == team_detail.total_pick).sort().reverse() : [];
  const isWon = (item) => ((item.type == 1 && (parseFloat(item.score) > parseFloat(item.projection_points))) || (item.type == 2 && (parseFloat(item.projection_points) > parseFloat(item.score))));
  const getSliderWidth = (item, isThumb) => {
    let points = parseFloat(item.projection_points);
    let score = parseFloat(item.score);
    let percentage = 0;
    let totalPercent = 0;
    if (item.type == 1) {
      if (score > points) {
        totalPercent = isThumb ? '96' : '100'
      } else if (score < points) {
        percentage = score / points;
        totalPercent = (percentage * 100);
        if (isThumb && totalPercent > 5) {
          totalPercent = totalPercent - 4;
        }
      }
    } else if (item.type == 2) {
      if (score < points) {
        percentage = score / points;
        totalPercent = (percentage * 100);
        if (isThumb && totalPercent > 5) {
          totalPercent = totalPercent - 4;
        }
      } else if (points < score) {
        totalPercent = isThumb ? '96' : '100'
      }
    }
    return totalPercent + '%'
  }
  const getBottomThumbPosition = (item, isThumb) => {
    let points = parseFloat(item.projection_points);
    let score = parseFloat(item.score);
    if (score > points) {
      let percentage = points / score;
      let totalPercent = (percentage * 100);
      if (isThumb && totalPercent > 5) {
        totalPercent = totalPercent - 4;
      }
      return totalPercent + '%'
    } else {
      return isThumb ? '96%' : '100%'
    }
  }
  const getProbableWinnings = () => {
    let pw = 0;
    if (total_correct && team_detail.payout_points && team_detail.payout_points) {
      if (team_detail.payout_type == 2) {
        if (total_correct == team_detail.payout_points) {
          pw = total_correct * Number(team_detail.entry_fee);
        } else {
          pw = 0;
        }
      } else {
        pw = total_correct * Number(team_detail.entry_fee);
      }
    }
    return pw;
  }
  return (
    <div className={`web-container web-container-fixed props-web-container ${isPropsDark ? 'props-dark':''}  ${className}`}>
      {!props.is_contest_modal && <CustomHeader HeaderOption={HeaderOption} {...props} />}
      <div className={'props-my-entry props-my-entry-gap ' + (props.is_contest_modal ? "top-details0" : "")}>
        <div className="ptd-header mt-2">
          {team_detail.payout_shift ? <div className='title'>
            <span className='total-old-cross'>{team_detail.payout_shift}</span>  <span className='total-new-pick'>
              {team_detail.total_pick} </span>pick entry</div>
            :
            <div className='title'>{team_detail.team_name}</div>
          }
          <div className='tag-ptc-container'>
            <div className="ptc-tags">
            </div>
            <div className={'live-tag ' + (Number(team_detail.winning) > 0 ? "completed" : (team_detail.status == 3) ? "refunded" : "")}>
              {team_detail.status != 2 && team_detail.status != 3 && <div className='crcl-white' />}
              {team_detail.status == 3 ? <div className='txt-tag'>{team_detail.cancel_by == 1 ? AppLabels.CANCELED : AppLabels.REFUNDED}</div> :
                <div className='txt-tag'>{team_detail.status == 0 ? AppLabels.LIVE : Number(team_detail.winning) > 0 ? AppLabels.WON : AppLabels.LOSS}</div>}
            </div>
          </div>
        </div>
        <div className={"ptc-detail-box " + (team_detail.status == 3 ? "ptc-detail-border" : "")}>
          <div className="ptcd-top">
            {
              team_detail.payout_type == 2 ?
                <div className="line1">{CommonLabels.POWER_PLAY}</div>
                :
                <div className="line1">{CommonLabels.FLEXPLAY}</div>
            }
            {
              team_detail.payout_type == 2
                ?
                <div className="line2">{CommonLabels.YOU_MUST_HIT} {master.selectedPayout.correct || '--'} {CommonLabels.OUT_OF} {master.selectedPayout.picks || '--'} {CommonLabels.IN_THE_ENTRY}</div>
                : (team_detail.payout_type == 1 && Array.isArray(master.selectedPayout))
            }
            {
              (team_detail.payout_type == 1 && Array.isArray(master.selectedPayout)) ?
                <>
                  {
                    array.slice(0, array.length >= 3 ? 3 : array.length).reverse()
                      .map((itm, idx) => {
                        return (
                          <>
                            <div style={{ marginBottom: '14px' }} className="line3">{itm.correct || '--'} {CommonLabels.CORRECT_PAYS} <span>{Number(parseFloat(itm.points || 0).toFixed(2)) || '--'}X</span>
                              {((team_detail.payout_shift ? team_detail.total_correct == itm.correct : player_detail.filter((e) => e.status == 1).length == itm.correct) && team_detail.is_winner == 1) && <LazyImage style={{ marginLeft: '5px', marginTop: '-4px', width: '15px', height: '15px' }} src={Images.TICK_IC} alt='' />}
                            </div>
                          </>
                        )
                      })
                  }
                </>
                :
                <>
                  <div className="line3">{master.selectedPayout.correct || '--'} {CommonLabels.CORRECT_PAYS} <span>{Number(parseFloat(master.selectedPayout.points || 0).toFixed(2)) || '--'}X</span>
                    {((team_detail.payout_shift ? team_detail.total_correct == master.selectedPayout.correct : player_detail.filter((e) => e.status == 1).length == master.selectedPayout.correct) && team_detail.is_winner == 1) && <LazyImage style={{ marginLeft: '7px', marginTop: '-4px', width: '15px', height: '15px' }} src={Images.TICK_IC} alt='' />}</div>
                </>
            }
          </div>
          <div style={(team_detail.payout_type == 1 && Array.isArray(master.selectedPayout)) ? { marginTop: '-14px' } : {}} className="ptcd-footer">
            <div className="ptcd-left">
              {AppLabels.ENTRY}
              {
                team_detail.currency_type == '2' ?
                  <LazyImage className="coin-img" src={Images.IC_COIN} alt="" />
                  :
                  " " + Utilities.getMasterData().currency_code
              }
              {team_detail.entry_fee && parseInt(team_detail.entry_fee)}
            </div>
            {Number(team_detail.winning) > 0 && (props_status == Constants.CONTEST_COMPLETED) &&
              <div className="ptcd-right">
                {
                  props_status != 1 ?
                    AppLabels.WON
                    :
                    CommonLabels.PROBABLE_WINNING
                }
                <div className="winings">{
                team_detail.currency_type == '2' ?
                  <LazyImage className="coin-img" src={Images.IC_COIN} alt="" />
                  :
                  " " + Utilities.getMasterData().currency_code
              }{parseFloat(props_status == 1 ? ((team_detail && team_detail.probable_winning) ? team_detail.probable_winning : 0) : ((team_detail && team_detail.winning) ? team_detail.winning : 0)).toFixed(2)}</div>
              </div>}
            {(props_status != Constants.CONTEST_COMPLETED) &&
              <div className="ptcd-right">
                {
                  CommonLabels.PROBABLE_WINNING
                }
                <div className="winings normal">{Utilities.getMasterData().currency_code}{getProbableWinnings()}</div>
              </div>}
          </div>
        </div>
        {
          _Map(player_detail, (item, idx) => {
            return (
              <div {...{ key: idx, className: `ptc-player-card ${props.is_contest_modal ? "responsive" : ""} ${playerStatus(item.status)}` }}>
                <div className="ptcp-left">
                  <LazyImage src={Utilities.playerJersyURL(item.player_image != "" ? item.player_image : item.team_id == item.away_id ? item.away_jersey : item.home_jersey)} className='jimg' />
                  <span className='scoring'>{AppLabels.SCORING}</span>
                </div>
                <div className="ptcp-middle">
                  <div className='name-wrap' onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    openPlayerCardDiff(player_detail, item, idx)
                  }}>
                    <div className="name"
                    >{item.display_name || item.full_name}
                    </div>
                    <i class="icon-status-show"></i>
                  </div>
                  <div className="position">
                    {item.position} - <span className='timing-white team-high'>
                      {item.team_id == item.away_id ? item.away : item.home}  vs {item.team_id == item.away_id ? item.home : item.away}</span>
                  </div>
                  <span className='schedule'><LazyImage src={Images.DATE_TIME} />
                    {Utilities.getFormatedDateTime(item.scheduled_date, ' ddd, MMM DD | hh:mm A')}</span>
                  <div className='slider-main-container'>
                    <div className='track-container'>
                      <div className='start-seporator' />
                      <span {...{ className: `top-thumb ${item.status == 3 ? "" : isWon(item) ? 'won' : 'loss'}` }} style={{ left: getSliderWidth(item, true) }}>{item.score}</span>
                      {item.status != 3 && (item.score != 0) && <div style={{ left: getSliderWidth(item) }} className='thumb-seporator' />}
                      <div className='slidecontainer'>
                        <div {...{ className: `slider ${item.status == 3 ? "" : isWon(item) ? 'won' : 'loss'}` }} style={{ width: getSliderWidth(item) }} />
                      </div>
                      <span className="bottom-thumb" style={{ left: getBottomThumbPosition(item, true) }}>{item.projection_points}</span>
                      <div className='end-seporator' style={{ left: getBottomThumbPosition(item) }} />
                    </div>
                  </div>
                </div>
                <div className={`ptcp-right ${item.status == 3 ? 'dnp' : ''}`}>
                  <span className='moreless'>{item.type == 1 ? AppLabels.MORE : AppLabels.STCK_PS_29}</span>
                  <div className="points-props">
                    <span className='point'>{item.projection_points}</span>
                    <span className="props-name">{getPropsName(propsIDs, item.prop_id)}</span>
                  </div>
                  {
                    (item.status == 3) ?
                      <div className="lbl did-not-play">{CommonLabels.DID_NOT_PLAY}</div>
                      :
                      <>
                        {((item.status != 0)) &&
                          <div className="lbl">
                            {AppLabels.ACTUAL} {Number(parseFloat(item.score || 0).toFixed(2))}</div>
                        }
                      </>
                  }
                </div>
              </div>
            )
          })
        }
      </div>
      {
        showPlayerCard &&
        <PropsPlayerCard
          seletcedProps={playerList}
          isResponsive={isResponsiveModule()}
          windowWidth={windowWidth}
          is_add_screen={false}
          handleChecked={() => { }}
          list={playerList}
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
  );
};
export default PropsTeamDetails;
