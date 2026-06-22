import React, { useEffect, useState } from 'react';
import { Utilities, _Map } from '../../../Utilities/Utilities';
import { casualGamesApi, pokerGetGameUrl } from '../../../WSHelper/WSCallings';
import WSManager from '../../../WSHelper/WSManager';
import LazyImage from 'LazyImage';
const CasualGamesLobby = ({ ...props }) => {

  const [casualGameData, setCasualGameData] = useState([])

  const checkOldUrl = () => {
    let url = window.location.href;
    if (!url.includes('#casual')) {
      url = url + "#casual";
    }
    window.history.replaceState("", "", url);
  }

  useEffect(() => {
    checkOldUrl();
    getCSList();
  }, [])

  const getCSList = async () => {    
      var api_response_data = await casualGamesApi();
      setCasualGameData(api_response_data.data)
  }
 
  const onGamesClick = (item) => {
    if (WSManager.loggedIn()) {
      let url = item.game_url
      const replacedUrl = url.replace('{token}', WSManager.getToken() || WSManager.getTempToken()).replace('{game_id}', item.game_id);
      switch (item.game_id) {
        case '2':
          pokerGetGameUrl().then(({data}) => {
            props.history.push({ pathname: '/casual-game', state: { src_url: data.game_url, item: {name: 'Poker'} } })
          })
          break;
        default:
          props.history.push({ pathname: '/casual-game', state: { src_url: replacedUrl, item: item } })
          break;
      }
    }
    else {
      props.history.push({ pathname: '/signup' })
    }
  }


  return (
    <>
      <div className='casual-game-container'>
        <div className='casual-card-row'>
          {
            _Map(casualGameData, (item, idx) => {
              return (
                <div className='casual-card' onClick={() => onGamesClick(item, idx)}>
                  <div className='c-image'>
                    <LazyImage alt='' className='img-fluid' src={Utilities.casualGamesImg(item.image_name)} />
                  </div>
                  <div className='casual-content'>
                    <div className='c-game-name'>{item.name}</div>
                    <div className='c-game-desc'>{item.description}</div>
                  </div>
                </div>
              );
            })
          }

        </div>
      </div>
    </>
  )
};
export default CasualGamesLobby;