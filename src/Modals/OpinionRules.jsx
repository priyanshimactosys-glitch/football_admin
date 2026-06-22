import React, { Suspense, lazy } from 'react';
import { Trans } from 'react-i18next';
import { Modal } from 'react-bootstrap';
import { _Map, isValidURL } from "Utilities/Utilities";
import { AppLabels } from "helper/AppLabels";
import * as Constants from "helper/Constants";
import LazyImage from 'LazyImage';
import Images from 'components/images';
const ReactHTMLParser = lazy(() => import('../Component/CustomComponent/ReactHTMLParser'));

const FLAG_URL = process.env.REACT_APP_S3_URL + 'upload/flag/';
const FIXTUREIMAGE_URL = process.env.REACT_APP_S3_URL + 'upload/trade/event/'

export default class OpinionRules extends React.Component {
  constructor(props, context) {
    super(props, context);
    this.state = {
      rulesAndScoringArray: '',
      rulesAndScoringArrayTest: '',
      rulesAndScoringArrayT20: '',
      rulesAndScoringArrayT10: '',
      rulesAndScoringArrayODI: '',
      rulesScoringData: this.props.fixtureData.type_id == 1?[
{
          heading: '',
          status: 1,
          text: [<Trans>{"The team mentioned in the question (e.g., Team A to win vs Team B) must win the match for the outcome to be Yes. Wins via Super Over, VJD, or DLS methods are also considered valid."}</Trans>],
        },
        {
          heading: '',
          status: 2,
          text: [<Trans>{"If the match is washed out, cancelled, or abandoned, the event will be settled as No (since the condition in the question is not met)."}</Trans>],
        },
        {
          heading: '',
          status: 3,
          text: [<Trans>{"In case of a tie, draw, or no result, the question will be settled as No."}</Trans>]
        },
        {
          heading: '',
          status: 4,
          text: [<Trans>{"If any player is absent hurt or retired hurt, it will be considered as a wicket for the bowling team. Final settlement will be based on the official scorecard."}</Trans>]
        },
        {
          heading: '',
          status: 5,
          text: [<Trans>{"All results will be based on the official match summary provided by recognized sources (e.g., ESPN Cricinfo, ICC, or respective league authorities)."}</Trans>]
        }

      ]:[
        {
          heading: '',
          status: 1,
          text: [<Trans>{"The team mentioned in the question (e.g., Team A to win vs Team B) must achieve the specific outcome stated in the question (e.g., win, score more goals, etc.) for the result to be Yes."}</Trans>],
        },
        {
          heading: '',
          status: 2,
          text: [<Trans>{"If the match is cancelled, abandoned, or not completed, the event will be settled as No."}</Trans>]
        },
        {
          heading: '',
          status: 3,
          text: [<Trans>{"If the match ends in a draw, and the question condition is not met (e.g., Team A to win), the event will be settled as No."}</Trans>]
        },
        {
          heading: '',
          status: 4,
          text: [<Trans>{"For goal-based or stat-based questions, settlement will be based on official match stats from verified sources (e.g., FIFA, UEFA, or official league sites)."}</Trans>]
        },
        {
          heading: 'Extra Time & Penalties:',
          status: 5,
          text: [<Trans>{`
• If the question includes “win the match”, extra time and penalty shootouts will be included.`}</Trans>,<Trans>{`
• If the question says “win in 90 minutes”, only the result after regular time (90 mins + stoppage) is considered.`}</Trans>]
        }
      ]
    };
  }
componentDidMount(){
  const {isResponsive} = this.props;
  if(!isResponsive)
  document.body.classList.add("hide-scroll");
}
componentWillUnmount(){
  document.body.classList.remove("hide-scroll");
}
  render() {
    const { MShow, MHide, isResponsive, fixtureData, res } = this.props;
    const { rulesScoringData } = this.state;
    const rulesBody = (
      <div className="webcontainer-inner mt-0">
        <div className="page-body rules-scoring-body p-0">
          <div className="pick-fantasy-rules-view">
            {
              fixtureData.description && fixtureData.description!='' ?
                <div
                  className="html-container"
                  dangerouslySetInnerHTML={{ __html: fixtureData.description && fixtureData.description!=''?fixtureData.description: AppLabels.NO_RECORD }}
                ></div>
              :(fixtureData.type_id ==1 || fixtureData.type_id == 2) ?
                <>
                  {_Map(rulesScoringData, (item, idx) => (
                    <div className="pick-rules-container pml-changes" key={idx}>
                      <div className="circle-icon">{idx + 1}.</div>
                      <div className="rules-details-view">
                        <div className="heading-text-view">{item.heading}</div>
                        {
                          item.text.map((e)=>{
                            return <div key={e} className="details-text-view">{e}</div>
                          })
                        }
                      </div>
                    </div>
                  ))}
                </>
              :
               <div
                  className="html-container"
                  dangerouslySetInnerHTML={{ __html:  AppLabels.NO_RECORD }}
                ></div>
            }
           {/* <div className=''>{ <Suspense fallback={<div />}><ReactHTMLParser content={fixtureData.description} /></Suspense>}</div> */}
          </div>
        </div>
      </div>
    );
    const matchHeader = fixtureData && (
      <div className='ot-head-pane'>
       <div className='ot-match-title-question'>{fixtureData.topic}</div>
        <div className='ot-match-question'>
          {fixtureData.title}
          <div className="ot-flaglf team-flag-view">
            <LazyImage alt="" src={fixtureData.image_name?FIXTUREIMAGE_URL + fixtureData.image_name:Images.default_opinion} />
          </div>
        </div>

        {fixtureData.source_url &&
          <div className='source-ot'>
            <div className='source-head'>Source of Truth</div>
            {isValidURL(fixtureData.source_url)
            ?<div onClick={()=> window.open(fixtureData.source_url, '_blank')} style={{cursor:'pointer'}} className='source-line'>
              {fixtureData.source_url}
            </div>:
            <span> {fixtureData.source_url}</span>}
          </div>
        }
      </div>
    );

    // Conditionally render pane or normal view
    if (res) {
      return (
        <div className="normal-rules-view">
          {/* {matchHeader} */}
          {rulesBody}
        </div>
      );
    } else {
      return (
        <div className='slide-msx '>
          <div className={`slide-pane-overlay ${MShow ? 'show' : ''}`} onClick={MHide}>
            <div
              className={`slide-pane ${isResponsive ? 'responsive-pane' : 'default-pane'} ${Constants.SELECTED_GAMET === Constants.GameType.OpinionTradeFantasy ? 'op_trade-backdrop' : ''}`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className='slide-rectangle' onClick={MHide} />
              <div className="slide-pane-body">
                {matchHeader}
                {rulesBody}
              </div>
            </div>
          </div>
        </div>
      );
    }
  }
}
