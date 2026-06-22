
import React, { useState, useEffect, useMemo } from 'react';
import * as WSC from "WSHelper/WSConstants";
import WSManager from 'WSHelper/WSManager';
import { useHistory} from 'react-router-dom';
import { Images } from 'OpinionTrade/Lib';
import CustomHeader from 'components/CustomHeader';
import { DARK_THEME_ENABLE } from 'helper/Constants';
import { EmptyScreen, SelectedFixtureItem } from 'OpinionTrade/Components';
import { _debounce, isResponsiveModule} from 'Utilities/Utilities';
import OpinionTradeSucess from "Modals/OpinionTradeSucess";
import { GET_FIXTURE_DETAILS,GET_FIXTURE_QUESTION,GET_USER_FIXTURE_DATA } from 'WSHelper/WSCallings';
import { Trans } from 'react-i18next';
import { NavLink, } from "react-router-dom";
import LazyImage from 'LazyImage';
import { AppLabels } from 'helper/AppLabels';

const FLAG_URL = process.env.REACT_APP_S3_URL + 'upload/flag/';
const FIXTUREIMAGE_URL = process.env.REACT_APP_S3_URL + 'upload/trade/topic/'
const FixtureDetails = (props) => {
      let history = useHistory();
      const [tab, setTab] = useState('0');
      const [fixture, setFixtureData] = useState(props.location && props.location.state ?props.location.state.fixture:undefined);
      const [selectedFixtureList, setSelectedFixtureList] = useState([]);
      const [trade_data, setTradeData] = useState([]);
      const [tradeSuccess, setTradeSuccess] = useState(false)
      const [tradeStatus, setTradeStatus] = useState('')
      const [tradeItem, setTradeItem] = useState(undefined)
      useEffect(()=>{
         if(!fixture){
            getFixtureDetails()
         }
      },[])
      useEffect(() => {
            if (fixture) {
                  setSelectedFixtureList([]);
                  geQuestionList();
            }
      }, [fixture]);
     
      const getFixtureDetails = () => {
            const path = window.location.pathname
            const pathParts = path.split("/");
            if(pathParts.length < 4){history.replace('/lobby/opinion-trade');}
            let params = {
                  topic_id: pathParts[3],
            };
            GET_FIXTURE_DETAILS(params).then(
                  ({ response_code, data, ...res }) => {
                        if (response_code == WSC.successCode) {
                              setFixtureData(data)
                        }
                  }
            );
      };
      const geQuestionList = () => {
            const path = window.location.pathname
            const pathParts = path.split("/");
            if(pathParts.length < 4){history.replace('/lobby/opinion-trade');}
            let params = {
                  sports_id: fixture.sports_id,
                  topic_id: pathParts[3],
            };
            GET_FIXTURE_QUESTION(params).then(
                  ({ response_code, data, ...res }) => {
                        if (response_code == WSC.successCode) {
                              setSelectedFixtureList([]);
                              getFixtureData(data)
                        }
                  }
            );
      };
      const getFixtureData = (arrOfList = []) => {
            const path = window.location.pathname
            const pathParts = path.split("/");
            if(pathParts.length < 4){history.replace('/lobby/opinion-trade');}
            
            let params = {
                  sports_id: fixture.sports_id,
                  topic_id: pathParts[3],
            };
            GET_USER_FIXTURE_DATA(params).then(
                  ({ response_code, data, ...res }) => {
                        if (response_code == WSC.successCode) {
                              setTradeData(data)
                              setSelectedFixtureList(arrOfList);
                        }
                  }
            );
      };
      const onTabClick = _debounce((selectedTab) => {
            setTab(selectedTab)
      }, 300)

      const timerCallback = () => {
            initialize_questionList()
      };

      const goBackPrevious = () =>{
            props.history.goBack();
      }

      const initialize_questionList = () => {
            setSelectedFixtureList([]);
            geQuestionList();
      };

      const navigateDetails = () => {
            if(WSManager.loggedIn()){
                history.push({ pathname: `/question-details/${fixture.season_type==1?fixture.title:`${fixture.home}_vs_${fixture.away}`}/${tradeItem.event_id}`, state: { itemFixture: tradeItem, fixture: fixture, isFrom: 'OTLoby', tradeStatus: tradeStatus} })
                setTradeItem(undefined)
            }else{
                history.push({ pathname: `/signup` })
            }
        }
      const Questions = useMemo(() => {
            const arrOfTradeIds = (trade_data || []).map((e)=> e.event_id)
            return (
                  <SelectedFixtureItem
                        timerCallback={timerCallback}
                        setTradeSuccess={setTradeSuccess}
                        setTradeStatus={setTradeStatus}
                        setTradeItem={setTradeItem}
                        initialize_questionList={initialize_questionList}
                        toggle={tab == 0}
                        is_fixture_detail_page={true}
                        trade_data={trade_data}
                        fixtureList={[fixture]}
                        selectedFixtureList={tab == 0?selectedFixtureList:selectedFixtureList.filter((e)=> arrOfTradeIds.includes(e.event_id))}
                        setSelectedFixtureList={setSelectedFixtureList}
                        investment={tab == '1' ? true : false}
                        navigationBack={() => { }}
                        refreshData={()=>{geQuestionList()}}
                  />
            );
      }, [selectedFixtureList,fixture,tab,trade_data]);
      const returnHeaderOption=()=>{
            if(fixture){
                  const headerOption = {
                        isAllowLeftAlignContent: false,
                        isBorderWithArrow: false,
                        isShowWallet: true,
                        contestWallet:true,
                        menu: false, back: true, notification: false, filter: false, MLogo: false,
                        title: fixture.name, isPrimary: DARK_THEME_ENABLE ? false : true,
                  }
                  return {isShown:true,data:headerOption}
            }
            return {isShown:false,data:undefined}
      }
      const ObjHeaderItem = returnHeaderOption()
      if(!ObjHeaderItem.isShown){return null}
      return (
            <>
                  {
                        isResponsiveModule(1) &&
                        <div style={{paddingLeft:'20px'}} className="breadcrumb-desktop ot-drt-fixturehdr">
                              <NavLink className='itm itm-home' exact to="/lobby/opinion-trade">{AppLabels.Home}</NavLink>
                              <i className='itm icon-nextArrow'/>
                              <span className='itm itm-active' onClick={goBackPrevious}>{fixture.name}</span>
                        </div>
                  }
            <div className={`web-container two-column-row web-container-fixed ot-completed-wrap ${isResponsiveModule(1)}`}>
                  <CustomHeader {...props} isLeftAlign={true} HeaderOption={ObjHeaderItem.data} />                  
                  { /*
                  isResponsiveModule(1) && <div className={`desk-page-heading ${isResponsiveModule(1)}`}>
                    <h1>
                        <span className="btnback-pre" onClick={goBackPrevious}>
                        <Trans>Back</Trans>
                        </span>
                        <span className='txt-lower-none'>
                        { fixture.home != null ? `${fixture.home}  vs  ${fixture.away}` : `${fixture.title}`}

                        </span>
                    </h1>
                </div>*/
                }

                  <div className='right-container'>
                  {isResponsiveModule(1) && 
                  <>
                        <div className={"ot-fixture-team-desktop ot-drt-fixturedesk"}>
                                    <div className='ot-flaglf'>
                                    <LazyImage alt="" src={(fixture && fixture.image_name) ? FIXTUREIMAGE_URL + fixture.image_name : Images.default_opinion} />
                                    </div>
                              <div className='ot-rt'>
                                    <div className="txt-title-desktop"><span className='ot-txt-que'>{`${fixture.name}`}</span></div>
                                    
                              </div>
                        </div>
                        </>
                  }

                        <div className='ot-tabs-center'>
                              <div className={`tab ${tab == '0' ? 'active' : ''}`} onClick={() => onTabClick(0)}> <span><Trans>All</Trans></span></div>
                              <div className={`tab ${tab == '1' ? 'active' : ''}`} onClick={() => onTabClick(1)}><i className='icon-trade-fill' /> <span><Trans>My Trades</Trans></span></div>
                        </div>
                        <div className="ot-match-conatiner">
                              <div className="ot-question-container">
                                    {(fixture && selectedFixtureList.length > 0)
                                          ? Questions
                                          : (
                                                <EmptyScreen
                                                      title={
                                                            tab == 0
                                                                  ? "There is no question available"
                                                                  : "You haven’t choose any question"
                                                      }
                                                      toggle={tab == 0}
                                                      actionBtn={goBackPrevious}
                                                      btnTitle={"Go to Questions"}
                                                />
                                          )}
                              </div>
                        </div>
                  </div>
                  {tradeSuccess && <OpinionTradeSucess  MShow={tradeSuccess} MHide={(val)=>{if(val){navigateDetails()}setTradeSuccess(false)}} isResponsive={isResponsiveModule()} />}
            </div>
            </>
      )
}

export default FixtureDetails;