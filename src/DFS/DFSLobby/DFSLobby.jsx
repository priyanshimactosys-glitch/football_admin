import PageHeadingBlock from 'Component/PageHeadingBlock';
import { AppLabels } from "helper/AppLabels";
import { AppSelectedSport, GameType, LOBBY_FILTER_ARRAY, SELECTED_GAMET } from 'helper/Constants';
import React, { useEffect, useState } from 'react';
import WSManager from 'WSHelper/WSManager';
import { NavLink } from "react-router-dom";
import Button from 'react-bootstrap/lib/Button';
import { _isEmpty, _Map, BannerRedirectLink, isResponsiveModule, Utilities } from 'Utilities/Utilities';
import MetaComponent from 'Component/MetaComponent';
import { LobbyAdSlider } from 'Local/Components';
import API from "../API.json";
import { BUCKET_DATA_PREFIX, S3_BUCKET_PATH } from 'WSHelper/WSConstants';
import Utils from 'Local/Helper/Utils';
import { LobbyBannerSlider } from 'Component/CustomComponent';
import PQueue from 'p-queue/dist';
const DFSLobby = (props) => {
  const [showShadow, setsSowShadow] = useState(true);
  const [ContestList, setContestList] = useState([{}]);
  const { private_contest, a_dfst, allow_gc } = Utilities.getMasterData()
  const DFSTourEnable = a_dfst == 1;
  const [BannerList, setBannerList] = useState([]);
  const [BannerData, setBannerData] = useState({});
  const parseBannerData = (bdata) => {
    let refData = '';
    let temp = [];
    _Map(bdata, (item, idx) => {
      if (item.game_type_id == 0 || WSManager.getPickedGameTypeID() == item.game_type_id) {
        if (item.banner_type_id == 2) {
          refData = item;
        }
        if (item.banner_type_id == 1) {
          let dateObj = Utilities.getUtcToLocal(item.schedule_date)
          if (Utilities.minuteDiffValue({ date: dateObj }) < 0) {
            temp.push(item);
          }
        }
        else {
          temp.push(item);
        }
      }
    })
    setBannerList(() => temp)
  }
  const redirectLink = (result, isRFBanner) => {
    if (isRFBanner) {
    }
    else {
      if (WSManager.loggedIn()) {
        BannerRedirectLink(result, props)
      }
      else {
        props.history.push({ pathname: '/signup' })
      }
    }
  }
  const getBannerList = (resolve) => {
    if (AppSelectedSport) {
      if (BannerData[AppSelectedSport]) {
        parseBannerData(BannerData[AppSelectedSport])
      } else {
        WSManager.RestS3ApiCall(Utils.s3AppStaticPath(['lobby_banner_list', AppSelectedSport]), API.GET_LOBBY_BANNER_LIST, { "sports_id": AppSelectedSport }).then((res => {
          resolve();
          setBannerData(prev => ({
            ...prev,
            [AppSelectedSport]: res
          }))
          parseBannerData(res)
        }))
      }
    }
  }
  const sequentiallyCalling = () => {
    const queue = new PQueue({ concurrency: 1 });
    const myPromises = [
      () =>
        new Promise(resolve => {
          if (props.location.pathname == '/lobby/dfs') {
            WSManager.setFromConfirmPopupAddFunds(false);
          }
          resolve()
        }),
      () =>
        new Promise(resolve => {
          resolve()
        }),
      () => new Promise(resolve => {
        resolve()
      }),
      () => new Promise(resolve => {
        if (allow_gc == 1) {
          resolve()
        } else {
          resolve()
        }
      }),
      () => new Promise(resolve => {
        getBannerList(resolve);
      })
    ];
    queue.addAll(myPromises);
  }
  useEffect(() => {
    sequentiallyCalling()
    return () => { }
  }, [])
  return (
    <div className="web-container">
      <MetaComponent page="lobby" />
      <PageHeadingBlock title={AppLabels.DAILY_FANTASY}
        leftChild={
          <a className='decoration-under'
            onClick={(e) => { this.showDFSHTPModal(e) }}
          >
            {AppLabels.HOW_TO_PLAY_FREE}
          </a>
        }>
        {
          DFSTourEnable &&
          <>
            <Button className='btn btnStyle btn-rounded small' onClick={() => this.showTourList()}> {AppLabels.TOURNAMENT}</Button>
          </>
        }
        {
          WSManager.loggedIn() && ContestList.length > 0 &&
          <>
            {
              SELECTED_GAMET != GameType.DFS && private_contest == '1' &&
              <NavLink exact to={"/create-contest"} className="btn btnStyle btn-rounded small">
                <span className="text-uppercase">{AppLabels.Create_a_Contest}</span>
              </NavLink>
            }
            <NavLink exact to="/private-contest" className="btn btnStyle btn-rounded small">
              <span className="league-code-btn text-uppercase">
                {AppLabels.JOIN_CONTEST}
              </span>
            </NavLink>
          </>
        }
      </PageHeadingBlock>
      {
        !_isEmpty(BannerList) &&
        <div className={`${isResponsiveModule(1)} ${!_isEmpty(BannerList) ? 'banner-v animation' : 'banner-v'}`}>
          {
            !_isEmpty(BannerList) && <LobbyBannerSlider BannerList={BannerList} redirectLink={redirectLink} />
          }
        </div>
      }
      <div className={`page-top-header visible-mobile ${isResponsiveModule(1)}`}>
        <span className='bg-strip'>{AppLabels.DAILY_FANTASY}</span>
        <a className='page-top-action' onClick={(e) => { this.showDFSHTPModal(e) }} >
          {AppLabels.HOW_TO_PLAY_FREE}
        </a>
      </div>
      <div className={`visible-mobile-flex justify-content-center ${isResponsiveModule(1)} ${DFSTourEnable ? 'tp-btn-sec' : ''}`}>
        {
          DFSTourEnable &&
          <div className="my-lobby-dfs-tabs">
            <Button className='btn btnStyle btn-rounded small' onClick={() => this.showTourList()}> {AppLabels.TOURNAMENT}</Button>
          </div>
        }
        {
          WSManager.loggedIn() && ContestList.length > 0 &&
          <div className={"contest-action single-btn-contest-action m-0"}>
            {
              SELECTED_GAMET != GameType.DFS && private_contest == '1' &&
              <NavLink exact to={"/create-contest"} className="btn btnStyle btn-rounded small">
                <span className="text-uppercase">{AppLabels.Create_a_Contest}</span>
              </NavLink>
            }
            <NavLink exact to="/private-contest" className="btn btnStyle btn-rounded small ">
              <span className="league-code-btn text-uppercase">
                {AppLabels.JOIN_CONTEST}
              </span>
            </NavLink>
          </div>
        }
      </div>
      <div className={`responsive-container  ${isResponsiveModule(1)}`}>
        <div className="left-column">
          <div {...{ className: `my-lobby-fixture-wrap left-side-list visible-desktop pb0 ${isResponsiveModule(1)}` }}>
            <div className="no-tour-box">
              <LobbyAdSlider />
            </div>
          </div>
        </div>
        <div className="right-column"></div>
      </div>
    </div>
  );
};
export default DFSLobby;