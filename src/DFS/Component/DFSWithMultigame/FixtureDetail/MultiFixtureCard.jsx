import React from 'react';
import { Timer } from "Local/Components";
import { Utilities, _isEmpty } from "Utilities/Utilities";
import { useParams } from 'react-router-dom/cjs/react-router-dom.min';
import { AppLabels } from 'helper/AppLabels';
import LazyImage from 'LazyImage';
import { Helper } from 'Local';
const {  _ } = Helper;
const MultiFixtureCard = (props) => {
  const { item, msterId, getMultistats, selTab, handleCardHighlight, index, highlightedCardIndex, multiStats, week_id } = props;
  const score = item.score_data;
 const params = useParams()
 const {sports_id} = params
  const handleCardClick = () => {
    if ((selTab == 'stats') || (selTab == 'scorecard')) {
      getMultistats(item.season_id, msterId);
      handleCardHighlight(index);
    }
  }
    const highlight= selTab == 'stats'&& highlightedCardIndex == index ? "highlighted" : "" || selTab == 'scorecard' && highlightedCardIndex == index ? "highlighted" : "";
  return (
    <div className="multi-fix-wrap">
      <div
        className={`multi-fix-card ${highlight} ${week_id > 0 ? 'weekly-card' : ''}`}
        onClick={() => handleCardClick()}
      >
        <div className="tm-flag">
          <LazyImage src={Utilities.teamFlagURL(item.home_flag)} alt="" />
        </div>
        <div className="match-nm">
          <div className='team-nm-sec'>
            {item.home} <span>vs</span>{item.away}
          </div>
          <div className='mm-date-view'>
            {
              item.status == '1' && item.status_overview == '0' ? <div className="tag live">{AppLabels.LIVE}</div>
              :
              item.status == '2' && item.status_overview == '4' ? <div className="tag cmplt">{AppLabels.COMPLETED}</div>
              :
               item.status == '2' && item.status_overview == '3' ? <div className="tag cancel">{AppLabels.CANCELED}</div> :
            !_.isEmpty(score) && !_.isUndefined(score)? (
               <div className='score-multi'>
               { sports_id == 7?
                <>
                 <span className='home-sls'>
                {score && score['1'] && score['1'].home_team_score}
                {(sports_id == 7 || sports_id == 11 || sports_id == 15) ? <>/</> : ''}
                {score && score['1']&& score['1'].home_wickets}
                </span>
                <span className='over-text'>{score && score['1']&& score['1'].home_overs}</span>
                </> 
                :
                <span className='home-sls'>
                  {score && score.home_score}
                </span>}
                {
                  sports_id == 7?
                  <>
                    <span className='away-sls'>
                      {score && score['1'] && score['1'].away_team_score}
                      {(sports_id == 7 || sports_id == 11 || sports_id == 15) ? <>/</> : ''}
                      {score && score['1'] && score['1'].away_wickets} 
                    </span>
                    <span className='over-text'>{score && score['1'] && score['1'].away_overs}</span>
                  </>
                  :
                  <span className='away-sls'>
                    {score && score.away_score}
                  </span>   
                }
                </div>
            ) : (
              <Timer date={item.season_scheduled_date} />
            )}
          </div>
        </div>
        <div className="tm-flag">
          <LazyImage src={Utilities.teamFlagURL(item.away_flag)} alt="" />
        </div>
      </div>
    </div>
  );
};
export default MultiFixtureCard;
