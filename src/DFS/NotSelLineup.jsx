import { _Map, isResponsiveModule } from 'Utilities/Utilities';
import Images from 'components/images';
import React, { useEffect, useState } from 'react'
import { Modal } from "react-bootstrap";
import Select from 'react-select';
import { Utilities } from 'Utilities/Utilities';
import { AppLabels } from 'helper/AppLabels';
import LazyImage from 'LazyImage';

const NotSelLineup = (props) => {
  const { is_open, closeNotSelLineup, playersNotLastMatch, homeAbr, checkPlayerExistInLineup, addPlayerToLineup, substitutesData, lineupArr ,removeSelectedPlayer } = props

  const [playerData, setPlyerData] = useState(playersNotLastMatch.map(item => ({ ...item, isChecked: true })))
  const [subPlayerData, setSubPlayerData] = useState(substitutesData.map(item => ({ ...item, isChecked: true })))

  let plyrCount = playersNotLastMatch.length

  const handleSingleCheck = (itm) => {
    setPlyerData(playerData.map(player =>
      player.player_id === itm.player_id ? { ...player, isChecked: !player.isChecked } : player
    ));
  };
  const handleSingleSubCheck = (itm) => {
    setSubPlayerData(subPlayerData.map(player =>
      player.player_id === itm.player_id ? { ...player, isChecked: !player.isChecked } : player
    ));
  };
  const handleAllCheck = (e) => {
    setPlyerData(playerData.map(player => ({ ...player, isChecked: e.target.checked })));
    setSubPlayerData(subPlayerData.map(player => ({ ...player, isChecked: e.target.checked })));
  };

  const isAllChecked = playerData.every(player => player.isChecked) && subPlayerData.every(player => player.isChecked);

  const removePlayer = (e) => {
    playerData
      .filter((obj) => obj.isChecked)
      .forEach((obj) => addPlayerToLineup(e, obj));

  };
  const removeSubPlayer = (e) => {
    subPlayerData
      .filter((obj) => obj.isChecked)
      .forEach((obj) => addPlayerToLineup(e, obj));

  };
  const removeAllPlayer = (e) => {
    removeSelectedPlayer([... playerData
      .filter((obj) => obj.isChecked), ...subPlayerData.filter((obj) => obj.isChecked)]);
  };
  useEffect(() => {
    setPlyerData(playersNotLastMatch.map(item => ({ ...item, isChecked: true })));
  }, [playersNotLastMatch])

  const checkIsChecked = () => playerData.some((obj) => obj.isChecked) || subPlayerData.some((obj) => obj.isChecked);
  const checkIsUnAnnounceChecked = () => playerData.some((obj) => obj.isChecked);
  const checkIsSubChecked = () => subPlayerData.some((obj) => obj.isChecked);
  const getNotLineUp = () =>{
    if(playersNotLastMatch.length > 0 && substitutesData.length > 0){
           return playersNotLastMatch.length;
    }else if(playersNotLastMatch.length > 0 && substitutesData.length == 0){
      return playersNotLastMatch.length;
    }else return 0
  }
  return (
    <div>
      <Modal
        show={is_open}
        onHide={closeNotSelLineup}
        dialogClassName={"custom-modal team-filter-modal flterItem "+isResponsiveModule(1)}
        bsClass={`${isResponsiveModule() ? 'responsive-modal' : ''} modal`}
        className="center-modal "
      >
        <Modal.Header className="">
          <a href onClick={closeNotSelLineup} className="modal-back">
            <i className="icon-close" />
          </a>
          {getNotLineUp()>0?
          <div className='hed-txt'>{getNotLineUp()} {getNotLineUp() > 1 ? AppLabels.PLAYERS_ARE : AppLabels.PLAYERS_IS} {AppLabels.NOT_IN_LINEUP} </div>
          :
          <div className='hed-txt'>{substitutesData.length} {AppLabels.IMPACT_SUBSTITUTES} </div>

          }
          {
            (playerData.length + subPlayerData.length)> 1 &&
            <div className='sel-all-wrp'>
              <input
                type="checkbox"
                onChange={handleAllCheck}
                checked={isAllChecked}
              />
              <span>{AppLabels.SELECT_ALL}</span>
            </div>
          }

        </Modal.Header>
        <Modal.Body className={"pointer-events-auto"}>
          <div className='main-wrp'>
          {playerData.length > 0 &&
            <div className='sub-main-wrp'>
              <div className='un-txt'>{AppLabels.UNANNOUNCED}</div>
              {playerData.length > 0 &&
                playerData &&
                _Map(playerData, (list, idx) => {
                  return <div className='not-in-lnup' key={idx} >
                    <div className='inn'>
                      <span className={`plyr-ps ${homeAbr == list.team_abbr ? 'hm' : ''}`}>{list.position}</span>
                      <LazyImage className="jersy-view" src={Utilities.playerJersyURL(list.jersey)} alt="" />
                      <span className='player-inf-wrp'>
                        <div className='pl-nm'><span className='rd-dt'></span> {list.display_name}</div>
                        <div className='pl-scr'>{list.team_abbr} | {list.fantasy_score} pts</div>
                      </span>
                    </div>
                    <input type="checkbox" checked={list.isChecked} onChange={() => handleSingleCheck(list)} />
                  </div>
                })
              }
            </div>
            }
            {subPlayerData.length > 0 &&
            <div className='sub-main-wrp'>
              <div className='un-txt sub'>{AppLabels.SUBSTITUTE}</div>
              {
                subPlayerData &&
                _Map(subPlayerData, (list, idx) => {
                  return <div className='not-in-lnup' key={idx}>
                    <div className='inn'>
                      <span className={`plyr-ps ${homeAbr == list.team_abbr ? 'hm' : ''}`}>{list.position}</span>
                      <LazyImage className="jersy-view" src={Utilities.playerJersyURL(list.jersey)} alt="" />
                      <span className='player-inf-wrp'>
                        <div className='pl-nm'><span className='rd-dt sub'></span> {list.display_name}</div>
                        <div className='pl-scr'>{list.team_abbr} | {list.fantasy_score} pts</div>
                      </span>
                    </div>
                    <input type="checkbox" checked={list.isChecked} onChange={() => handleSingleSubCheck(list)} />
                  </div>
                })
              }
            </div>}
            {playerData.length > 0 && subPlayerData.length > 0 &&
              <div className='player-linup-btn-cntr'>
                <div className={`rm-btn-border ${checkIsChecked() ? 'enbl' : ''}`} onClick={(e) => removeAllPlayer(e)}>{AppLabels.REMOVE_ALL}</div>
                <div className={`rm-btn ${checkIsUnAnnounceChecked() ? 'enbl' : ''}`} onClick={(e) => removePlayer(e)}>{AppLabels.REMOVE_UNANNOUNCED}</div>
              </div>
            }
             {playerData.length > 0 && subPlayerData.length ==0 &&
              <div className='player-linup-btn-cntr'>
                <div className={`rm-btn cover-full ${checkIsUnAnnounceChecked() ? 'enbl' : ''}`} onClick={(e) => removePlayer(e)}>{AppLabels.REMOVE}</div>
              </div>
            }
             {playerData.length ==0 && subPlayerData.length > 0 &&
              <div className='player-linup-btn-cntr'>
                <div className={`rm-btn-border enbl cover`} onClick={(e) => closeNotSelLineup()}>{AppLabels.KEEP}</div>
                <div className={`rm-btn cover ${checkIsSubChecked() ? 'enbl' : ''}`} onClick={(e) => removeSubPlayer(e)}>{AppLabels.REMOVE}</div>
              </div>
            }
          </div>
        </Modal.Body>
      </Modal>

    </div>
  )
}

export default NotSelLineup
