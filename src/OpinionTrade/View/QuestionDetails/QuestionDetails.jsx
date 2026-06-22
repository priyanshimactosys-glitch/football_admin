
import React, { useState, useEffect } from 'react';
import * as WSC from "WSHelper/WSConstants";
import WSManager from 'WSHelper/WSManager';
import { useHistory, useLocation } from 'react-router-dom';
import { Images } from 'OpinionTrade/Lib';
import CustomHeader from 'components/CustomHeader';
import { DARK_THEME_ENABLE } from 'helper/Constants';
import moment from 'moment';
import { isResponsiveModule, Utilities } from 'Utilities/Utilities';
import ls from 'local-storage';
import OpinionShare from 'Modals/OpinionShare';
import HowtoPlayModal from "Modals/HowtoPlayModal/HowtoPlayModal";
import OpinionRules from 'Modals/OpinionRules';
import OpinionTradeSucess from "Modals/OpinionTradeSucess";
import MatchUnMatchedComponent from './MatchUnMatchedComponent';
import { Trans } from 'react-i18next';
import LazyImage from 'LazyImage';
import { AppLabels } from 'helper/AppLabels';
import { NavLink, } from "react-router-dom";
const API = {
      GET_MY_QUESTION: WSC.oTradeURL + "trade/lobby/get_user_event",
      GET_USER_CLOSED_QUESTION: WSC.oTradeURL + "trade/lobby/get_user_closed_event",
      CANCEL_TRADE: WSC.oTradeURL + "trade/lobby/cancel_trade",
}
const QuestionDetails = (props) => {
      const FIXTUREIMAGE_URL = process.env.REACT_APP_S3_URL + 'upload/trade/event/'
      let history = useHistory();
      const [selectedFixtureList, setSelectedFixtureList] = useState([])
      const [fixtureList, setFixtureList] = useState([])

      const event_id = props.location.state && props.location.state.itemFixture.event_id
      const location = useLocation();
      const [showShareM, setShowShareM] = useState(false);
      const headerOption = {
            menu: false,
            back: true,
            notification: true,
            filter: false,
            MLogo: false,
            title: 'Question Details',
            isPrimary: DARK_THEME_ENABLE ? false : true,
      }
      const [howtomodal, sethowtomodal] = useState(false);
      const [fixtureData, setFixtureData] = useState([])
      const [showRules, setShowRules] = useState(false);
      const [tradeSuccess, setTradeSuccess] = useState(false)
      const [tradeStatus, setTradeStatus] = useState((location && location.state && location.state.tradeStatus) ? location.state.tradeStatus : 'yes')
      const handleClose = () => sethowtomodal(false);
      const hideRulesScoring = () => setShowRules(false);
      const [RawQuestionTrade, setRawQuestionTrade] = useState([])
      const [QuestionTrade, setQuestionTrade] = useState([])
      const [QuestionData, setQuestionData] = useState({})
      const [isLoading, setLoading] = useState(true)

      useEffect(() => {
            ls.remove('fromOpinion')
            if (location.state.fixture)
                  GET_MY_QUESTION()
      }, [location.state.fixture])
      const initialize_questionList = () => {
            GET_MY_QUESTION()
      }
      const hideShareM = () => {
            setShowShareM(false)
      }

      const GET_MY_QUESTION = () => {
            if (location && location.state && location.state.itemFixture && location.state.fixture) {
                  setFixtureList([location.state.fixture])
                  setSelectedFixtureList([location.state.itemFixture])
                  setFixtureData(location.state.fixture)
            }
            let params = { "event_id": event_id }
            WSManager.Rest(((ls.get("activeTab") || 0) == 1 && (ls.get("is_archive") || 0) == 1) ? API.GET_USER_CLOSED_QUESTION : API.GET_MY_QUESTION, params).then(({ response_code, data }) => {
                  
                  if (response_code == WSC.successCode) {
                        setFixtureList([data])
                        setFixtureData(data)
                        setRawQuestionTrade(data.trade_data)
                        setQuestionTrade(data.trade_data)
                        setSelectedFixtureList([{ sports_id: data.sports_id, ...data }])
                        setQuestionData(data);
                  }
                  setLoading(false);
            });
      }
      const goBackPrevious = () => {
            props.history.goBack();
      }
      const getEndedAnswer = (item) => {
            if (item && item.rkey) {
                  const ratio = parseInt(item.rkey) / parseInt(item.event_id)
                  return ratio;
            }
            return "";
      };
      const HeaderComponent = ({ fixtureList, selectedFixtureList }) => {
            const fixtureData = fixtureList[0];
            const qData = selectedFixtureList[0];
            let itemQuantity = qData && fixtureData.traders;
            let totals = 0;
            let totalSumYES = 0;
            let totalSumNO = 0;
            let percentagesOfYES = 0;
            let percentagesOfNO = 0;
            let percentages = 0;
            let isYes = true;
            if (itemQuantity) {
                  totals = parseInt(itemQuantity.total_trade);
                  totalSumYES = itemQuantity.total_yes;
                  totalSumNO = itemQuantity.total_no;
                  percentagesOfYES = (totalSumYES / totals) * 100;
                  percentagesOfNO = (totalSumNO / totals) * 100;
                  percentages = percentagesOfYES;
                  isYes = true;
            }
            if (!fixtureData)
                  return <></>
            return <div className='new-question-detail-header'>
                  {!isResponsiveModule(1) ?
                        <div className={"ot-fixture-team event-s"}>
                              <>
                                    <div className="team-flag-view">
                                          {!isLoading && <LazyImage alt="" className='def-img' src={QuestionData.image_name != '' ? (FIXTUREIMAGE_URL + QuestionData.image_name) : Images.default_opinion} />}
                                    </div>
                                    <div className="txt-title cent"><span>{QuestionData.title}</span></div>
                                    {QuestionData.status == 3 && getEndedAnswer(QuestionData) && getEndedAnswer(QuestionData) != '' ?
                                          <div className={'answer-view' + (getEndedAnswer(QuestionData) == 1 ? '' : ' no')}>
                                                {<Trans>{getEndedAnswer(QuestionData) == 1 ? 'yes' : 'no'}</Trans>}
                                          </div>
                                          : <>
                                                <span className="center mrk-txt"><Trans>The Market Predicts</Trans></span>
                                                <div className="graph-heading">
                                                      <div className={`propbablity`}>{parseInt(getOptionUpdates().percentages)} % <Trans>Probability of</Trans> {isYes == 1 ? <Trans>{getOptions1(QuestionData,'key')}</Trans> : <Trans>{getOptions2(QuestionData,'key')}</Trans>}</div>
                                                </div>
                                          </>}
                              </>
                        </div>
                        :
                        <></>
                  }
            </div>
      }
      const getOptions1 = (data, key) => {
            if (!data.outcomes)
                  return '--'
            const outcomes = JSON.parse(data.outcomes);
            if (outcomes[1]) {
                  return outcomes[1][key];
            }
      }

      const getOptions2 = (data, key) => {
            if (!data.outcomes)
                  return '--'
            const outcomes = JSON.parse(data.outcomes);
            if (outcomes[2]) {
                  return outcomes[2][key];
            }
      }
      const getOptionUpdates = () => {
            const fixtureData = fixtureList[0];
            const qData = selectedFixtureList[0];
            let itemQuantity = qData && fixtureData.traders;
            let percentagesOfYES = 0;
            let percentagesOfNO = 0;
            let percentages = 0;
            let isYes = true;
            if (itemQuantity) {
                  percentagesOfYES = Math.round(getOptions1(fixtureData,'val') * 10);
                  percentagesOfNO = Math.round(getOptions2(fixtureData,'val') * 10);
                  percentages = Math.round(getOptions1(fixtureData,'val') * 10);
                  isYes = 1;
            }

            return { isYes, percentages, fixtureData }
      }
      return (
            <div className={`web-container web-container-fixed ot-completed-wrap ${isResponsiveModule(1)}`}>
                  <CustomHeader isLeftAlign={true} {...props} HeaderOption={headerOption} />
                  <div className='right-container'>
                        {isResponsiveModule(1) &&
                              <>
                                    <div className="breadcrumb-desktop">
                                          <NavLink className='itm itm-home' exact to="/lobby/opinion-trade">{AppLabels.Home}</NavLink>
                                          <i className='itm icon-nextArrow' />
                                          <span className='itm' onClick={goBackPrevious}>{AppLabels.PORTFOLIO}</span>
                                          {/* {(fixtureData.home || fixtureData.away) && <i className='itm icon-nextArrow' />}
                                          {(fixtureData.home || fixtureData.away) && <span className="itm itm-active title-match-vs new-bg-ot">
                                                <span className="txt-title">{fixtureData.home}v{fixtureData.away}</span>
                                          </span>} */}
                                    </div>
                                    <div className={"ot-fixture-team-desktop"}>
                                          <div className='ot-flaglf'>
                                                {!isLoading && QuestionData && <LazyImage alt="" className='def-img' src={QuestionData.image_name != '' ? (FIXTUREIMAGE_URL + QuestionData.image_name) : Images.default_opinion} />}
                                          </div>
                                          <div className='ot-rt'>
                                                <div className="txt-title-desktop"><span className='ot-txt-que'>{QuestionData.title}</span></div>
                                                <div className={`propbablity ${getOptionUpdates().isYes == 1 ? '' : 'no'}`}><Trans>Probability of</Trans> {getOptionUpdates().isYes == 1 ? <Trans>{getOptions1(QuestionData,'key')}</Trans> : <Trans>{getOptions2(QuestionData,'key')}</Trans>} <span className={`op-percent ${getOptionUpdates().isYes == 1 ? '' : 'no'}`}>{parseInt(getOptionUpdates().percentages)}% </span> </div>
                                          </div>
                                    </div>
                              </>
                        }
                        <HeaderComponent fixtureList={fixtureList} selectedFixtureList={selectedFixtureList} QuestionData={QuestionData} />
                        {
                              fixtureList.length > 0 &&
                              <MatchUnMatchedComponent selectedFixtureList={selectedFixtureList} isDetailed={true} history={history} initialize_questionList={initialize_questionList} setTradeStatus={(status) => setTradeStatus(status)} setTradeSuccess={setTradeSuccess} trade_list={QuestionTrade} raw_list={RawQuestionTrade} QuestionData={QuestionData} updateTrade={() => { GET_MY_QUESTION() }} tradeStatus={tradeStatus} completedStatus={props.location.state && props.location.state.status} />
                        }
                  </div>
                  {
                        showShareM && selectedFixtureList.length > 0 &&
                        <OpinionShare
                              preData={{
                                    mShow: showShareM,
                                    mHide: hideShareM,
                                    itemQuestion: selectedFixtureList[0],
                                    isResponsive: isResponsiveModule()
                              }}
                        />
                  }
                  {showRules && <OpinionRules MShow={showRules} MHide={hideRulesScoring} isResponsive={isResponsiveModule()} />}
                  {<HowtoPlayModal mShow={howtomodal} mHide={handleClose} isResponsive={isResponsiveModule()} />}
                  {tradeSuccess && <OpinionTradeSucess isDetails={true} MShow={tradeSuccess} MHide={() => { setTradeSuccess(false) }} isResponsive={isResponsiveModule()} />}
            </div>
      );
};
export default QuestionDetails;
