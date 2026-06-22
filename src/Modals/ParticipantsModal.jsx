import React from 'react';
import { Modal, ProgressBar } from 'react-bootstrap';
import { Images } from 'OpinionTrade/Lib';
import { AL, AppLabels } from "../helper/AppLabels";
import { participantsDetail } from "../WSHelper/WSCallings";
import * as WSC from "../WSHelper/WSConstants";
import { Utilities, _isNull, _isUndefined, isResponsiveModule } from '../Utilities/Utilities';
import { Trans } from 'react-i18next';
import WSManager from 'WSHelper/WSManager';
import LazyImage from 'LazyImage';
import { AppSelectedSport } from 'helper/Constants';
import { SportsIDs } from 'JsonFiles';
import { MomentDateComponent } from 'Component/CustomComponent';
export default class ParticipantsModal extends React.Component {
   constructor(props) {
      super(props)
      this.state = {
         homeTeamPer: "",
         awayTeamPer: "",
         drawTeamPer: "",
         participants_detail: [],
         profileDetail: WSManager.getProfile(),
      }
   }
   ShowProgressBar = (join, total) => {
      return join * 100 / 100;
   }
   componentDidMount() {
      this.PickedPercentageHome()
      this.PickedPercentageAway()
      this.PickedPercentageDraw()
      this.participantsDetail();
      
   }
   PickedPercentageHome = () => {
      const { participantsData } = this.props
      let picked = parseFloat(participantsData.home_count || 0)
      let total = participantsData.total_season_count ? participantsData.total_season_count : 100
      let pickedPer = picked == 0 ? 0 : ((picked / total) * 100).toFixed(2);
      let checkpickedPer = (pickedPer % 1) == 0 ? Math.floor(pickedPer) : pickedPer;
      pickedPer = Math.round(checkpickedPer);
      this.setState({ homeTeamPer: pickedPer })
   }
   PickedPercentageAway = () => {
      const { participantsData } = this.props;
      let picked = parseFloat(participantsData.away_count || 0)
      let total = participantsData.total_season_count ? participantsData.total_season_count : 100
      let pickedPer = picked == 0 ? 0 : ((picked / total) * 100).toFixed(2);
      let checkpickedPer = (pickedPer % 1) == 0 ? Math.floor(pickedPer) : pickedPer;
      pickedPer = Math.round(checkpickedPer);
      this.setState({ awayTeamPer: pickedPer })
   }
   PickedPercentageDraw = () => {
      const { participantsData } = this.props;
      let picked = parseFloat(participantsData.draw_count || 0)
      let total = participantsData.total_season_count ? participantsData.total_season_count : 100
      let pickedPer = picked == 0 ? 0 : ((picked / total) * 100).toFixed(2);
      let checkpickedPer = (pickedPer % 1) == 0 ? Math.floor(pickedPer) : pickedPer;
      pickedPer = Math.round(checkpickedPer);
      this.setState({ drawTeamPer: pickedPer })
   }
   participantsDetail = () => {
      const { details, item } = this.props;
      let param = {
         "tournament_id": details.tournament_id,
         "season_id": item.season_id
      }
      participantsDetail(param).then((responseJson) => {
         if (responseJson.response_code === WSC.successCode) {
            this.setState({
               participants_detail: responseJson.data
            })
         }
      })
   }
   handlePerfectScore = (data) => {
      try {
         return JSON.parse(data)
      }
      catch {
         return data
      }
   }
   render() {
      const { homeTeamPer, awayTeamPer, drawTeamPer, participants_detail } = this.state;
      const { mShow, mHide, participantsData, isResponsive, details, isFor, item } = this.props;
      const { user_id } = this.state.profileDetail;
      const toss_data = this.handlePerfectScore(participantsData.toss_data);
      let scoreData = item && JSON.parse(item.score_data);
      return (
         <Modal
            show={mShow}
            onHide={mHide}
            className="participants-modal-backdrop"
            bsClass={`${isResponsive ? 'responsive-modal' : ''} modal`}>
            <Modal.Body>
               <span onClick={mHide} className="party-mdlclose">
                  <i className="icon-close" />
               </span>
               <div className="participants-view">
                  <div className="heading-view">
                     <div className="participants-number">{participantsData.total_season_count} {AL.PARTICIPANTS}</div>
                  </div>
                  <div className={`match-header-participants ${isResponsiveModule(1)}`}>
                  {AppSelectedSport == SportsIDs.MOTORSPORTS || AppSelectedSport == SportsIDs.tennis || AppSelectedSport == SportsIDs.golf ?
                     <>
                        <div className="mt-match-stats">
                           <div className="coll-nm">{item.collection_name}</div>
                           <div className="coll-dt"><span><MomentDateComponent data={{ date: item.season_scheduled_date, format: "D MMM" }} /></span></div>
                        </div>
                     </>
                     :
                     <>
                        <div className="matc-stats-modal">
                           <div className="left-sec fixture-team-logo-bg left-before pmodal">
                              <LazyImage className='left-sec-img' src={Utilities.teamFlagURL(item.home_id == item.team_id ? item.home_flag : item.away_flag)} alt="" />

                              <div className="tm-nm">{item.home_id == item.team_id ? item.home : item.away}</div>
                              {
                                 // !isLoaderShow && !isRefresh &&
                                 <>
                                    {
                                       AppSelectedSport == SportsIDs.cricket ?
                                          <>
                                             {
                                                scoreData && scoreData[1] ?
                                                   <>
                                                      <>
                                                         {
                                                            item.home_id == item.team_id
                                                               ?
                                                               <div className={"tm-score" + (scoreData[2] ? ' second-inn' : '')}>
                                                                  {scoreData[1].home_team_score}/{scoreData[1].home_wickets}
                                                                  <div className={"tm-over" + (scoreData[2] ? ' second-inn' : '')}>
                                                                     {scoreData[1].home_overs} {AppLabels.OVER}
                                                                  </div>
                                                               </div>
                                                               :
                                                               <div className={"tm-score" + (scoreData[2] ? ' second-inn' : '')}>
                                                                  {scoreData[1].away_team_score}/{scoreData[1].away_wickets}
                                                                  <div className={"tm-over" + (scoreData[2] ? ' second-inn' : '')}>
                                                                     {scoreData[1].away_overs} {AppLabels.OVER}
                                                                  </div>
                                                               </div>}

                                                      </>
                                                      {
                                                         scoreData[2] &&
                                                         <>
                                                            {
                                                               item.home_id == item.team_id ?

                                                                  <div className="tm-score second-inn">
                                                                     {scoreData[2].home_team_score}/{scoreData[2].home_wickets}
                                                                     <div className="tm-over second-inn">
                                                                        {scoreData[2].home_overs} {AppLabels.OVER}
                                                                     </div>
                                                                  </div>
                                                                  :
                                                                  <div className="tm-score second-inn">
                                                                     {scoreData[2].away_team_score}/{scoreData[2].away_wickets}
                                                                     <div className="tm-over second-inn">
                                                                        {scoreData[2].away_overs} {AppLabels.OVER}
                                                                     </div>
                                                                  </div>}
                                                         </>
                                                      }
                                                   </>
                                                   :
                                                   <>
                                                      <div className="tm-score">
                                                         0/0<div className="tm-over">0</div>
                                                      </div>
                                                   </>
                                             }
                                          </>
                                          :
                                          scoreData ?
                                             <div className="tm-score">{item.home_id == item.team_id ? scoreData.home_score : scoreData.away_score}</div>
                                             :
                                             <div className="tm-score">0</div>
                                    }
                                 </>
                              }
                           </div>
                           <div className="middle-sec">
                              <span> {item.status == '2' ? AppLabels.COMPLETED : item.status == '1' ? AppLabels.LIVE : ''} </span>
                           </div>
                           <div className="right-sec fixture-team-logo-bg right-before pmodal">
                              <LazyImage className='right-sec-img' src={Utilities.teamFlagURL(item.home_id == item.team_id ? item.away_flag : item.home_flag)} alt="" />
                              <div className="tm-nm">{item.home_id == item.team_id ? item.away : item.home}</div>
                              {
                                 // !isLoaderShow && !isRefresh &&
                                 <>
                                    {
                                       AppSelectedSport == SportsIDs.cricket ?
                                          <>
                                             {
                                                scoreData && scoreData[1] ?
                                                   <>
                                                      <>
                                                         {
                                                            item.home_id == item.team_id ?

                                                               <div className={"tm-score" + (scoreData[2] ? ' second-inn' : '')}>
                                                                  {scoreData[1].away_team_score}/{scoreData[1].away_wickets}
                                                                  <div className={"tm-over" + (scoreData[2] ? ' second-inn' : '')}>
                                                                     {scoreData[1].away_overs} {AppLabels.OVER}
                                                                  </div>
                                                               </div>
                                                               :
                                                               <div className={"tm-score" + (scoreData[2] ? ' second-inn' : '')}>
                                                                  {scoreData[1].home_team_score}/{scoreData[1].home_wickets}
                                                                  <div className={"tm-over" + (scoreData[2] ? ' second-inn' : '')}>
                                                                     {scoreData[1].home_overs} {AppLabels.OVER}
                                                                  </div>
                                                               </div>

                                                         }
                                                      </>
                                                      {
                                                         scoreData[2] &&
                                                         <>
                                                            {item.home_id == item.team_id ?
                                                               <div className="tm-score second-inn">
                                                                  {scoreData[2].away_team_score}/{scoreData[2].away_wickets}
                                                                  <div className="tm-over second-inn">
                                                                     {scoreData[2].away_overs} {AppLabels.OVER}
                                                                  </div> 
                                                               </div>
                                                               :
                                                               <div className="tm-score second-inn">
                                                                  {scoreData[2].home_team_score}/{scoreData[2].home_wickets}
                                                                  <div className="tm-over second-inn">
                                                                     {scoreData[2].home_overs} {AppLabels.OVER}
                                                                  </div> 
                                                               </div>}

                                                         </>
                                                      }
                                                   </>
                                                   :
                                                   <>
                                                      <div className="tm-score"><div className="tm-over">0</div> 0/0</div>
                                                   </>
                                             }
                                          </>
                                          :
                                          scoreData ?
                                             <div className="tm-score">{item.home_id == item.team_id ? scoreData.away_score : scoreData.home_score}</div>
                                             :
                                             <div className="tm-score">0</div>
                                    }
                                 </>
                              }
                           </div>
                        </div>
                     </>}
                     </div>
                  <div className="slider-view">
                     <ProgressBar >
                        <ProgressBar now={homeTeamPer} key={1} className='primary-progress-bar' />
                        <ProgressBar now={drawTeamPer} key={2} className='draw-progress-bar' />
                        <ProgressBar now={awayTeamPer} key={3} className='secondary-progress-bar' />
                     </ProgressBar>
                     <div className='team-fullname-percentage'>
                        <span>{participantsData.home_name} <span className='font-changes'>{homeTeamPer}%</span></span>
                        <span>{participantsData.away_name} <span className='font-changes'>{awayTeamPer}%</span></span>
                     </div>
                  </div>
                  <div className="participants-name-container">
                     {participants_detail && participants_detail.length > 0 &&
                        participants_detail.map((item, idx) => {
                           return (
                              <div {...{ className: `participants-name-view ${item.user_id == user_id ? 'yourself' : ''}` }} key={idx}>
                                 <div className='images-name-view'>
                                    <LazyImage src={item.image ? Utilities.getThumbURL(item.image) : Images.DEFAULT_AVATAR} alt="" />
                                    <span>
                                       {
                                          item.user_id == user_id ?
                                             <b className='yourself'><Trans>You</Trans></b>
                                             :
                                             item.user_name
                                       }
                                    </span>
                                 </div>
                                 {
                                       details.is_predict_margin != '0'
                                       ?
                                       <div className="team-view-right">
                                          {
                                             isFor == 'comp' &&
                                             <div className="score-row">{Number(item.score) > 0 ? '+' : ''}{Number(item.score)}</div>
                                          }
                                          <div className='Team-name-view'>

                                             {toss_data && (!_isUndefined(toss_data) || !_isNull(toss_data)) ? (item.team_id == toss_data.winner && toss_data.decision == "1") ?
                                                <Trans i18nKey="runTextWinner"
                                                   values={{
                                                      team_name: participantsData.home_id == item.team_id ? participantsData.home : participantsData.away,
                                                      run: item.run
                                                   }} />
                                                :
                                                <Trans i18nKey="wicketTextWinner"
                                                   values={{
                                                      team_name: participantsData.home_id == item.team_id ? participantsData.home : participantsData.away,
                                                      wicket: item.wicket
                                                   }} />
                                                :
                                                <Trans i18nKey="winMarginItemEx"
                                                   values={{
                                                      team_name: item.team_id == participantsData.home_id ? participantsData.home : participantsData.away,
                                                      run: item.run,
                                                      wicket: item.wicket,
                                                   }} />
                                             }
                                          </div>
                                       </div>
                                       :
                                       (details.is_set_prediction == "1" || details.is_score_predict == "1") 
                                       ?
                                       <div className="team-view-right">
                                          {
                                             isFor == 'comp' &&
                                             <div className="score-row">{Number(item.score) > 0 ? '+' : ''}{Number(item.score)}</div>
                                          }
                                          <div className='Team-name-view'>
                                             {item.home_predict} {AppLabels.VS} {item.away_predict}
                                          </div>
                                       </div>
                                       : 
                                       <div className="team-view-right">
                                       {
                                          isFor == 'comp' &&
                                          <div className="score-row">{Number(item.score) > 0 ? '+' : ''}{Number(item.score)}</div>
                                       }
                                       <div className='Team-name-view'>{item.team_id == participantsData.home_id ? participantsData.home : item.team_id == participantsData.away_id ? participantsData.away : 'Draw'}</div>
                                    </div>
                                 }
                              </div>
                           )
                        })
                     }
                  </div>
               </div>
            </Modal.Body>
         </Modal>
      );
   }
}
