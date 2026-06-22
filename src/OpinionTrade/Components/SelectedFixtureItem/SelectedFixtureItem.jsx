import React, { useEffect, useState } from "react";
import { Trans } from 'react-i18next';
import { isResponsiveModule, SessionStorage, Utilities } from "Utilities/Utilities";
import InfiniteScroll from 'react-infinite-scroll-component';
import ContestDetailsModal from "Modals/ContestDetailsModal";
import { useHistory } from 'react-router-dom';
import { Images } from "OpinionTrade/Lib";
import moment from "moment";
import WSManager from "WSHelper/WSManager";
import { AppLabels } from "helper/AppLabels";
import CancelOrderModal from "Modals/CancelOrderModal";
import * as WSC from "WSHelper/WSConstants";
import { GET_USER_QUESTION_TRADE } from "WSHelper/WSCallings";
import LazyImage from "LazyImage";
import EmptyScreen from "../EmptyScreen";
import { socketConnect } from 'socket.io-react';
import ls from 'local-storage';

const FIXTUREIMAGE_URL = process.env.REACT_APP_S3_URL +'upload/trade/event/'
const SelectedFixtureItem = ({ is_fixture_detail_page,socket,trade_data,setTradeSuccess, onCancel, setTradeItem, fixtureList,selectedFixtureList,setSelectedFixtureList, fetchMoreData, hasMore=false, toggle = true, isDetailed = false, initialize_questionList, setTradeStatus, refreshData,navigationBack }) => {
    const [contestDeatailModal, setContestDeatailModal] = useState(false);
    const [contestDetail, setContestDetail] = useState([])
    const [status, setStatus] = useState()
    const [isCancelAllOrder, setCancelAllOrder] = useState(false);
    const [cancelOrderModal, setCancelOrderModal] = useState(false);
    const [sortDetailsList, setSortDetailsList] = useState('');
    const [RawQuestionTrade, setRawQuestionTrade] = useState([])
    const [QuestionTrade, setQuestionTrade] = useState([])
    let history = useHistory();
    useEffect(()=>{
            if (ls.get('profile')) {
                let { user_id } = ls.get('profile');
                socket.emit('JoinOpinonTrade', { user_id: user_id });
                socket.on('UpdateQestnTradeOT', (obj) => {
                    const updatedData = selectedFixtureList.map((e) =>{
                          if(e.event_id === obj.event_id){
                            let outcomes = typeof e.outcomes === "string" ? JSON.parse(e.outcomes) : e.outcomes;
                            outcomes[1]={...outcomes[1], val: obj.price.opt1}
                            outcomes[2]={...outcomes[2], val: obj.price.opt2}
                            return {...e,
                              outcomes: outcomes,
                             }
                          }
                           else 
                            return e;
                        }                   
                      );
                    setSelectedFixtureList(updatedData);
                })
        }

    },[socket])
    const is_exist_new_tag = (created_date) => {
        var start_time = new Date(moment.utc(created_date).local()).getTime();
        var end_time = new Date().getTime();
        return ((end_time - start_time) / 1000) < 7200
    }
    const is_exist_live_tag = (item) => {
        var start_time = new Date(moment.utc(item.deadline).local()).getTime();
        var end_time = new Date().getTime();
        return end_time >= start_time && item.status == 0;
    }
    const openModal = (item, status) => {
        if (WSManager.loggedIn()) {
            setContestDeatailModal(true);
            setContestDetail(item)
            setStatus(status)
        } else {
            history.push({ pathname: `/signup` })
        }
    };
    const BtnClose = () => {
        setContestDeatailModal(false);
        setContestDetail()
        setStatus()
    };
    const navigateDetails = (item) => {
        if (WSManager.loggedIn()) {
            history.push({ pathname: `/event/${item.slug}/${item.event_id}`, state: { is_fixture_detail_page:is_fixture_detail_page,itemFixture: item, fixture: item, isFrom: 'OTLoby', answerTab: '' } })
        } else {
            history.push({ pathname: `/signup` })
        }
    }
    const navigateWallet = () => {
        if (WSManager.loggedIn()) {
            history.push({ pathname: `/my-wallet` })
        } else {
            history.push({ pathname: `/signup` })
        }
    }
    const getEndedAnswer = (item) => {
        if (item && item.rkey) {
            const ratio = item.rkey / item.event_id
            return ratio;
        }
        return "";
    };
    const convertDataToOutput = (array) => {
        let output = [
            {
                "name": "yes",
                "list": [
                    { "name": "unmatched", "list": [] },
                    { "name": "matched", "list": [] },
                    { "name": "sold", "list": [] },
                ]
            },
            {
                "name": "no",
                "list": [
                    { "name": "unmatched", "list": [] },
                    { "name": "matched", "list": [] },
                    { "name": "sold", "list": [] }
                ]
            }
        ];
        array.forEach(item => {
            let answerCategory = item.answer === "1" ? "yes" : "no";
            let tStatusCategory;
            if (item.t_status === "unmatched" || item.t_status === "cancel") {
                tStatusCategory = "unmatched";
            } else if (item.t_status === "matched" || item.t_status === "sell") {
                tStatusCategory = "matched";
            } else if (item.t_status === "sold") {
                tStatusCategory = "sold";
            } else {
                tStatusCategory = "";
            }
            if (tStatusCategory) {
                let answerList = output.find(o => o.name === answerCategory).list;
                let statusList = answerList.find(l => l.name === tStatusCategory).list;
                statusList.push(item);
            }
        });
        return output;
    }
    const getUserQuestionTrade = (event_id) => {
        const params = {
            "event_id": event_id
        }
        GET_USER_QUESTION_TRADE(params).then(({ response_code, data, ...res }) => {
            if (response_code == WSC.successCode) {
                let output = convertDataToOutput(data);
                setRawQuestionTrade(data)
                setQuestionTrade(output)
            }
        })
    }
    return (
        <>
            <InfiniteScroll
                dataLength={selectedFixtureList.length}
                next={fetchMoreData || null}
                hasMore={hasMore}
                scrollableTarget="scrollableDiv"
                className={toggle ? "" : 'pading-btm'}>
                <div className={`ot-fixture-row ${isResponsiveModule(1)}`}>
                {
                    selectedFixtureList.map((item, idx) => {
                        if (fixtureList == undefined) { return null }
                        // let itemMatch = fixtureList.find((e) => e.topic_id == item.topic_id);
                        const outcomes = typeof item.outcomes === "string" ? JSON.parse(item.outcomes) : item.outcomes;
                        // if (!itemMatch) { return null }
                        const dataTrade = (trade_data || []).find((e)=> e.event_id == item.event_id) 
                        const { currency_code } = Utilities.getMasterData()
                        return (
                            <div style={{ marginBottom: isDetailed ? '10px' : '20px' }} key={idx} className='ot-fixture-view '>
                                <div style={{height:`calc(100% - ${36+(dataTrade?34:0)}px)`}} className='fixture-title-view'>
                                    <div className='view-tag-container'>
                                        <div className='view-tag'>
                                            <div className="quantity-container-trade d-flex">
                                                <LazyImage alt="" src={Images.IC_GROUP} />
                                               <div className='quantity-text no-trade'>
                                                    {item.traders ? (
                                                        <>
                                                        {Utilities.formatTrade(item.traders)} {AppLabels.traders}
                                                        </>
                                                    ) : (
                                                        <>
                                                        0 {AppLabels.traders}
                                                        </>
                                                    )}
                                                    {item.created_date && is_exist_new_tag(item.created_date) && <span> |</span>}
                                                </div>
                                            </div>
                                            {
                                                item.created_date && is_exist_new_tag(item.created_date) &&
                                                <div className='item-new-tag'>
                                                    <span>{AppLabels.NEW}</span>
                                                </div>      
                                            }                                                
                                        </div>                                     
                                    </div>
                                    <div className={`text-image-row ${isResponsiveModule(1)}`}>
                                        <div style={{ cursor: isDetailed ? "auto" : "pointer" }} onClick={() => isDetailed ? null : navigateDetails(item)} className='text-fixture'>{item.title}</div>
                                        <LazyImage alt="" fallbackSrc={Images.default_opinion_1} src={item.image_name? FIXTUREIMAGE_URL + item.image_name: Images.default_opinion_1} />
                                    </div>
                                </div>
                                {(item && item.status == 0 && item.is_pause != '1') &&
                                    <>
                                        <div className={`answer-title-view ${isResponsiveModule(1)}`}>
                                            <div className='view-question-toggle'>
                                                <div onClick={() => is_exist_live_tag(item) ? null : openModal(item, "yes")} style={{ cursor: is_exist_live_tag(item) ? "auto" : "pointer" }} className={'item-yes'}>
                                                    {
                                                        item.currency == '1' ?
                                                            <span>{`${outcomes[1] !== undefined && outcomes[1].key} ${currency_code}${outcomes[1] !== undefined && outcomes[1].val || '0'}`}</span>
                                                            :
                                                            <>
                                                                <span>{`${outcomes[1] !== undefined && outcomes[1].key || '0'} `}</span>
                                                                <LazyImage alt="" src={Images.IC_COIN} />
                                                                <span>{`${outcomes[1] !== undefined && outcomes[1].val || '0'}`}</span>
                                                            </>
                                                    }
                                                </div>
                                                <div onClick={() => is_exist_live_tag(item) ? null : openModal(item, "no")} style={{ cursor: is_exist_live_tag(item) ? "auto" : "pointer" }} className={'item-no'}>
                                                    {
                                                        item.currency == '1' ?
                                                            <span>{`${outcomes[2] !== undefined && outcomes[2].key || '0'} ${currency_code}${outcomes[2] !== undefined && outcomes[2].val || '0'}`}</span>
                                                            :
                                                            <>
                                                                <span>{`${outcomes[2] !== undefined && outcomes[2].key || '0'} `}</span>
                                                                <LazyImage alt="" src={Images.IC_COIN} />
                                                                <span>{`${outcomes[2].val !== undefined && outcomes[2].val || '0'}`}</span>
                                                            </>
                                                    }
                                                </div>
                                            </div>
                                        </div>
                                        {
                                            (dataTrade) &&
                                            <div className="ot-bttm-strip-info">
                                                <div className="ot-invent-lft">
                                                    <i className="icon-trases-ic" />
                                                    <span className="ot-gains-txt">
                                                        {AppLabels.INVESTED+' '}{item.currency == '1' ? currency_code : <LazyImage alt="" src={Images.IC_COIN} />}{Utilities.formatAmount(dataTrade.entry_fee)}
                                                    </span>
                                                    <span className="ot-gains-txt">
                                                        {AppLabels.Gains+' '}{item.currency == '1' ? currency_code : <LazyImage alt="" src={Images.IC_COIN} />}{Utilities.formatAmount(dataTrade.return_val)}
                                                    </span>
                                                </div>
                                                {
                                                    dataTrade.open > 0 &&
                                                        <div className="ot-cancel-btn" onClick={()=>{
                                                            getUserQuestionTrade(item.event_id)
                                                            setSortDetailsList({...item})
                                                            setCancelAllOrder(true);
                                                            setCancelOrderModal(true)
                                                        }}>
                                                            <Trans>Cancel </Trans>
                                                        </div>
                                                }
                                            </div>
                                        }
                                    </>
                                }
                                {(item && Number(item.rkey) > 0) && <div className={`question-ended-view ${getEndedAnswer(item) == 1 ? "yes" : "no"}`}><i className="icon-thumbs-up" />{" "}{`${AppLabels.QUESTION_ENDED_IN} ${getEndedAnswer(item) == 1 ? AppLabels.YES : AppLabels.NO}`}</div>}
                            </div>
                        )
                    })
                }
                </div>
            {selectedFixtureList.length == 0 &&
                <EmptyScreen
                     title={<Trans>Nothing to see here... yet</Trans>}
                />
            }
            </InfiniteScroll>
            {contestDeatailModal && (
                <ContestDetailsModal isDetailed={isDetailed} setTradeStatus={setTradeStatus} setTradeSuccess={setTradeSuccess} setTradeItem={setTradeItem} initialize_questionList={initialize_questionList} navigateWallet={navigateWallet} status={status} IsShow={contestDeatailModal} contestDetail={contestDetail} BtnClose={BtnClose} navigationBack={navigationBack} isResponsive={isResponsiveModule()} />
            )}
            {
                cancelOrderModal &&
                <CancelOrderModal
                    isCancelAll={isCancelAllOrder}
                    sortDetailsList={RawQuestionTrade}
                    IsShow={cancelOrderModal}
                    BtnClose={() => { setCancelOrderModal(!cancelOrderModal) }}
                    QuestionData={sortDetailsList}
                    updateTrade={(event_id) => { if(refreshData)refreshData() }}
                    isResponsive={isResponsiveModule()}
                />
            }
        </>
    )
}
export default socketConnect(SelectedFixtureItem);
