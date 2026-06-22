import React from 'react';
import { Modal } from 'react-bootstrap';
import { AL } from "../../helper/AppLabels";
import { Utilities, _Map, _isEmpty, _isNull, _isUndefined, isResponsiveModule } from '../../Utilities/Utilities';
import { pickemTeamHistory, pickemTeamHistoryWeek } from '../../WSHelper/WSCallings';
import { DARK_THEME_ENABLE } from '../../helper/Constants';
import { MomentDateComponent, NoDataView } from '../CustomComponent';
import { AppLabels } from "../../helper/AppLabels";
import Images from '../../components/images';
import { isDateTimePast } from '../../Utilities/Utilities';
import { SportsIDs } from "../../JsonFiles";
import ls from "local-storage";
import { Trans } from 'react-i18next';
import LazyImage from 'LazyImage';
import { ParticipantsModal } from 'Modals';
export default class PTFixtureDetailModal extends React.Component {
   constructor(props, context) {
      super(props, context);
      this.state = {
         ptTeamHistory: [],
         matchDetails: [],
         user_data: '',
         participantsData : [],
         showParticipants : false
      };
   }
   componentDidMount() {
      const { details, weeklyDetail } = this.props;
      if (details.is_week == "1" && weeklyDetail == "week") {
         this.callPTTeamHistoryWeek()
      } else {
         this.callPTTeamHistory()
      }
   }
   callPTTeamHistory = async () => {
      const { activeUserDetail } = this.props
      this.setState({ isLoaderShow: true })
      let param = {
         "user_tournament_id": activeUserDetail.user_tournament_id
      }
      let apiResponse = await pickemTeamHistory(param)
      if (apiResponse) {
         let data = apiResponse.data
         this.setState({
            ptTeamHistory: data,
            matchDetails: data.match,
            user_data: data.user_data
         })
      }
   }
   callPTTeamHistoryWeek = async () => {
      const { activeUserDetail } = this.props
      this.setState({ isLoaderShow: true })
      let param = {
         "user_week_id": activeUserDetail.user_week_id,
         "week_id": ls.get("weekId")
      }
      let apiResponse = await pickemTeamHistoryWeek(param)
      if (apiResponse) {
         let data = apiResponse.data
         this.setState({
            ptTeamHistory: data,
            matchDetails: data.match,
            user_data: data.user_data
         })
      }
   }
   isCorrectMargin = (Item, winResult, winMargin) => {
      try {
         if (!Item.team_id) return '';
         const teamId = winResult.team_id;
         if (!winMargin[teamId]) return '';
         const predictions = winMargin[teamId];
         if (_isEmpty(winResult)) return '';
         if (!winResult.option_id || winResult.option_id.length === 0) return 'panding';
         if (winResult.option_id.length > 0 && Item.team_id !== winResult.team_id) return 'loss';
         let allOptionsMatch = true;
         winResult.option_id.forEach(optionId => {
            const pointObject = winResult.point.find(p => p.option_id === optionId);
            const point = pointObject ? pointObject.point : undefined;
            const match = predictions.find(prediction => prediction.point === point);
            if (!match) {
               allOptionsMatch = false;
            }
         });
         if (allOptionsMatch) {
            return 'won';
         } else {
            return 'loss';
         }
      } catch (error) {
         return '';
      }
   }
   viewParticipants = (item) => {
      this.setState({
         itemData : item,
         showParticipants : true
      })
   }
   render() {
      const { show, hide, details, isResponsive } = this.props;
      const { ptTeamHistory, matchDetails, user_data, showParticipants,itemData } = this.state;
      let AppSelectedSport = ls.get("selectedSports");
      const isDrawVisible = (!(details.data_type == 1 && AppSelectedSport != SportsIDs.soccer) && AppSelectedSport != SportsIDs.tennis &&
         AppSelectedSport != SportsIDs.cricket && details.is_predict_margin != "1" && details.is_score_predict != "1" && details.is_set_prediction != "1");
      return (
         <Modal
            show={show}
            dialogClassName="custom-modal Hello si tour-fix-detail-modal PickemTourModal"
            className="center-modal"
            backdropClassName='tour-fix-detail-modal-backdrop'
            bsClass={`${isResponsive ? 'responsive-modal' : ''} modal`}
         >
            <Modal.Header >
               <div className='usr-nm'> {ptTeamHistory.tournament_name} </div>
               <div className="match-count">
                  <MomentDateComponent data={{ date: ptTeamHistory.start_date, format: "DD MMM" }} />
                  -
                  <MomentDateComponent data={{ date: ptTeamHistory.end_date, format: "DD MMM" }} />
               </div>

               <span onClick={hide} className="mdl-close new-tour-close">
                  <i className="icon-close" />
               </span>
               <div className="center-container tour-hdr mdl-close">
                  <div className="cont-date tour-new-pp">
                     {
                        ptTeamHistory.status == 3 || ptTeamHistory.status == 2 ?
                           <span className="comp-sec">{AppLabels.COMPLETED}</span>
                           :
                           <>
                              {
                                 isDateTimePast(ptTeamHistory.start_date)
                                 &&
                                 <span className="live-sec"><span></span> {AppLabels.LIVE}</span>

                              }
                           </>
                     }
                  </div>
               </div>
            </Modal.Header>
            <Modal.Body className='newLB-body pickLB-body pt-leaderboard-modal-body'>
               <div className="fix-list-wrap newLB">
                  <div className='TourL-profile'>
                     <div className='img-block'>
                        <LazyImage src={user_data.image ? Utilities.getThumbURL(user_data.image) : Images.DEFAULT_AVATAR} className='user-profile-image' alt="" />
                     </div>
                     <div className='detail-block'>
                        <h5 className='name'>{user_data.user_name}</h5>
                        <h6 className='match-joined'>{AppLabels.MATCH_JOINED} <span className='number'>{ptTeamHistory.match && ptTeamHistory.match.length >= 0 ? ptTeamHistory.match.length : ''}</span></h6>
                     </div>
                  </div>
               </div>
               <div className='pick-fix-card-outer'>
                  {matchDetails && matchDetails.length > 0 && matchDetails.map((item, idx) => {
                     let score_data = JSON.parse(item.score_data)
                     let win_margin = JSON.parse(item.win_margin)
                     let win_result = JSON.parse(item.win_result) || {}
                     return (
                        <div {...{
                           className: `pt-lb-card ${(!(details.data_type == 1 && ls.get("selectedSports") != SportsIDs.soccer) && ls.get("selectedSports") != SportsIDs.tennis &&
                              ls.get("selectedSports") != SportsIDs.cricket && details.is_predict_margin != "1" && details.is_score_predict != "1" && details.is_set_prediction != "1") ? " pt-lb-card-draw" : ""}`
                        }} onClick={() => this.viewParticipants(item)}>
                           {
                              item.status == 4 ?
                                 <div className={"countdown-timer-section" + (` predict-timer-view ${(!(details.data_type == 1 && ls.get("selectedSports") != SportsIDs.soccer) && ls.get("selectedSports") != SportsIDs.tennis &&
                                    ls.get("selectedSports") != SportsIDs.cricket && details.is_predict_margin != "1" && details.is_score_predict != "1" && details.is_set_prediction != "1") ? " draw-case-timer" : ''} ${(details.is_score_predict == 1 || details.is_set_prediction == "1") ? " predict-timer-view-score-detail" : ""}`)}>
                                    {AL.MATCH_CANCELLED}
                                 </div>
                                 :
                                 <div className='pick-countdown-tview' key={idx}>
                                    <div className='pick-com-timer'>
                                       <div className={"timer-section" + (` predict-timer-view ${(!(details.data_type == 1 && ls.get("selectedSports") != SportsIDs.soccer) && ls.get("selectedSports") != SportsIDs.tennis &&
                                          ls.get("selectedSports") != SportsIDs.cricket && details.is_predict_margin != "1" && details.is_score_predict != "1" && details.is_set_prediction != "1") ? " draw-case-timer" : ''} ${(details.is_score_predict == 1 || details.is_set_prediction == "1") ? " predict-timer-view-score-detail" : ""}`)}><MomentDateComponent data={{ date: item.scheduled_date, format: "MMM D - hh:mm A " }} /></div>
                                    </div>
                                    <div className='mdl-wt-booster'>
                                       {
                                          item.is_booster == 1 &&
                                          <div {...{ className: `pt-booster-mark visible active` }}>2X</div>
                                       }
                                       <div className={`pick-pts-score pts-score-view ${item.score <= 0 ? " loss" : 'succ-mdl'} ${this.isCorrectMargin(item, win_result, win_margin)}
                                          `}>
                                          {
                                             details.is_predict_margin == 1 &&
                                             <div className="icon-info pts-info-icn">
                                                <div className="pts-info-body">
                                                   {win_result.result_str}
                                                </div>
                                             </div>
                                          }
                                          {
                                             (item.is_booster == 1 && item.is_correct == 1 && item.score > 0) ?
                                                <>
                                                   <span className="pt-ori-score">{item.score > 0 && "+"}{Number(item.score) / 2}</span>{" "}
                                                   {item.is_correct == 1 && "+"}{parseInt(item.score) || 0}
                                                </>
                                                :
                                                <>{item.is_correct == 1 && "+"}{parseInt(item.score) || 0}</>
                                          }
                                       </div>
                                       <div className='icon-view-completed icon-view-complete-detail'> <i className={item.team_id ? item.score > 0 ? "icon-tick-zigzag" : "icon-cross-circular" : ''} /> </div>
                                    </div>
                                 </div>
                           }
                           {(details.is_score_predict == 1 || details.is_set_prediction == "1") ?
                              <div className='pick-option-row pick-option-row-vs'>
                                 <div className='pick-option-col col pick-mdl-l'>
                                    <div className={`pick-option-info ${(item.score > 0 && (item.winning_team_id == item.home_id) && (item.home_predict > item.away_predict)) ? 'correct  ' : (item.score <= 0 && (item.winning_team_id != item.home_id) && (item.home_predict > item.away_predict)) ? ' wrong' : ' no-bg'}`}>
                                       <div className="pick-mdl-card">
                                          <div className='pick-option-img'>
                                             <LazyImage className='img-fluid' src={item.home_flag == "flag_default.jpg" ? Images.DEFAULT_FLAG_IMG : Utilities.teamFlagURL(item.home_flag)} alt='' />
                                          </div>
                                          <div className={`pick-option-name ${(item.winning_team_id != item.home_id) ? 'lossTeam' : ''}`}>
                                             {item.home}
                                          </div>
                                       </div>
                                    </div>
                                 </div>
                                 <div className='pick-option-col col pick-mdl-only-midcol '>

                                    <div className="input-score-sec  input-score-sec-detail">
                                       <div class="hm-score"><p class="blk-txt">{item.home_predict ? item.home_predict : '-'}</p></div>
                                       <div class="ay-score"> <p class="blk-txt">{item.away_predict ? item.away_predict : "-"}</p></div>
                                    </div>
                                    <div className='pick-team-vs'>
                                       {AppLabels.CORRECT_SCORE} {!_isNull(score_data) ? score_data.home_score : '0'} - {!_isNull(score_data) ? score_data.away_score : '0'}
                                    </div>
                                 </div>
                                 <div className="pick-option-col col pick-mdl-r">
                                    <div className={`pick-option-info ${(item.score > 0 && (item.winning_team_id == item.away_id) && (item.home_predict < item.away_predict)) ? 'correct ' : (item.score <= 0 && (item.winning_team_id != item.away_id) && (item.home_predict < item.away_predict)) ? ' wrong' : ' no-bg'}`}>
                                       <div className="pick-mdl-card awycard-r">
                                          <div className='pick-option-img'>
                                             <LazyImage className='img-fluid' src={item.away_flag == "flag_default.jpg" ? Images.DEFAULT_FLAG_IMG : Utilities.teamFlagURL(item.away_flag)} alt='' />
                                          </div>
                                          <div className={`pick-option-name ${(item.winning_team_id != item.away_id) ? 'lossTeam' : ''}`}>
                                             {item.away}
                                          </div>
                                       </div>
                                    </div>
                                 </div>
                              </div>
                              :
                              <div className='pick-option-row'>
                                 <div className={`pick-option-col pick-mdl-l ${isDrawVisible ? " col" : " col"}`}>
                                    <div className={`pick-option-info ${item.team_id == item.winning_team_id && item.team_id == item.home_id ? " correct" : item.team_id == item.home_id && item.team_id != item.winning_team_id ? " wrong" : " no-bg"}`}>
                                       <div className="pick-mdl-card">
                                          <div className='pick-option-img'>
                                             <LazyImage className='img-fluid' src={item.home_flag == "flag_default.jpg" ? Images.DEFAULT_FLAG_IMG : Utilities.teamFlagURL(item.home_flag)} alt='' />
                                          </div>
                                          <div className={`pick-option-name ${(item.winning_team_id != item.home_id) ? 'lossTeam' : ''}`}>
                                             {item.home}
                                          </div>
                                       </div>
                                    </div>
                                 </div>
                                 {
                                    isDrawVisible &&
                                    <div className={`pick-option-col pick-mdl-only-draw ${isDrawVisible ? " col" : " d-none"}`}>
                                       <div className={`pick-option-info  ${score_data && score_data.home_score == score_data.away_score && item.team_id == item.winning_team_id ? " correct" : item.team_id == "0" ? " wrong" : " no-bg"}`}>
                                          <div className="pick-mdl-card">
                                             <div className='pick-option-img'>
                                                <LazyImage className='img-fluid' src={Images.DRSW_TXT_IMG} alt="" />
                                             </div>
                                             <div className={`pick-option-name ${score_data.home_score == score_data.away_score ? "match-draw" : ""} ${(item.draw_count ? item.draw_count == '0' ? 'lossTeam' : '' : 'lossTeam')}`}>
                                                {"Draw"}
                                             </div>
                                          </div>
                                       </div>
                                    </div>
                                 }
                                 <div className={`pick-option-col pick-mdl-r ${isDrawVisible ? " col" : " col"} `}>
                                    <div className={`pick-option-info ${item.team_id == item.winning_team_id && item.team_id == item.away_id ? " correct" : item.team_id == item.away_id && item.team_id != item.winning_team_id ? " wrong" : " no-bg"}`}>
                                       <div className='pick-mdl-card awycard-r'>
                                          <div className='pick-option-img'>
                                             <LazyImage className='img-fluid' src={item.away_flag == "flag_default.jpg" ? Images.DEFAULT_FLAG_IMG : Utilities.teamFlagURL(item.away_flag)} alt='' />
                                          </div>
                                          <div className={`pick-option-name ${(item.winning_team_id != item.away_id) ? 'lossTeam' : ''}`}>
                                             {item.away}
                                          </div>
                                       </div>
                                    </div>
                                 </div>
                              </div>
                           }
                           {
                              details.is_predict_margin == 1 &&
                              <div {...{ className: `win-margin-list mb10` }}>
                                 {
                                    _Map(win_margin[item.team_id], (obj, k) => {
                                       return (
                                          <div {...{
                                             className: `win-margin-item padding ${obj.wicket == item.wicket && obj.run == item.run ? 'selected' : ''} ${item.score == 0 ? " loss" : ''}
                                                   ${this.isCorrectMargin(item, win_result, win_margin, k)}
                                                   ` }}>
                                             {(win_result && win_result.point && win_result.point.length > 0) ?
                                                (item.team_id == win_result.team_id && win_result.type == "wicket") ?
                                                   (<Trans i18nKey="wicketTextWinner"
                                                      values={{
                                                         team_name: item.home_id == item.team_id ? item.home_abbr : item.away_abbr,
                                                         wicket: obj.wicket
                                                      }} />)
                                                   :
                                                   (<Trans i18nKey="runTextWinner"
                                                      values={{
                                                         team_name: item.home_id == item.team_id ? item.home_abbr : item.away_abbr,
                                                         run: obj.run
                                                      }} />)
                                                :
                                                <Trans i18nKey="winMarginItemEx"
                                                   values={{
                                                      team_name: item.home_id == item.team_id ? item.home_abbr : item.away_abbr,
                                                      run: obj.run,
                                                      wicket: obj.wicket,
                                                   }} />
                                             }
                                          </div>
                                       )
                                    })
                                 }
                              </div>
                           }
                        </div>
                     )
                  })}
                  {
                     matchDetails && matchDetails.length == 0 &&
                     <NoDataView
                        BG_IMAGE={Images.no_data_bg_image}
                        CENTER_IMAGE={DARK_THEME_ENABLE ? Images.DT_BRAND_LOGO_FULL : Images.NO_DATA_VIEW}
                        MESSAGE_1={AL.NO_DATA_AVAILABLE}
                     />
                  }
                  {
                     showParticipants &&
                     <ParticipantsModal
                        {...this.props}
                        mShow={showParticipants}
                        participantsData={itemData}
                        mHide={() => this.setState({ showParticipants: false })}
                        item={itemData}
                        details={details}
                        isResponsive={isResponsiveModule()}
                        isFor={"comp"}
                     />
                  }
               </div>
            </Modal.Body>
            <Modal.Footer className='tourLBF'>
               <div className={`footer-tour ${isResponsiveModule(1)}`}>
                  <div>{AL.TOTAL} {' '} {AL.SCORE}
                  </div>
                  <div className='t-score'>{ptTeamHistory.total_score ?

                     Number(parseFloat(ptTeamHistory.total_score || 0).toFixed(2))
                     : 0} {AL.POINTS}</div>
               </div>
            </Modal.Footer>
         </Modal>
      );
   }
}
