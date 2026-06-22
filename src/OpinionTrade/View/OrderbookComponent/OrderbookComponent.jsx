import { AppLabels } from "helper/AppLabels";
import { EmptyScreen } from "OpinionTrade/Components";
import React, { useEffect, useState } from "react"
import { Trans } from "react-i18next";
import * as WSC from "WSHelper/WSConstants";
import WSManager from 'WSHelper/WSManager';
import { socketConnect } from 'socket.io-react';
import ls from 'local-storage';
import { getCSSVariable, hexToRgba } from "Utilities/Utilities";

const API = {
      GET_ORDER_BOOK: WSC.oTradeURL + "trade/lobby/get_order_book",
}
const OrderbookComponent = ({detailQuestion, socket,event_id }) => {
      const [isLoading, setLoading] = useState();
      const [isShow, setShow] = useState(false);
      const [orderbook, setOrderBook] = useState([]);
      const primaryColor =  getCSSVariable('--primary-color');
      const getOrderbook = () => {
            let params = { "event_id": event_id }
            setLoading(true)
            WSManager.Rest(API.GET_ORDER_BOOK, params).then(({ response_code, data, ...res }) => {
                  setLoading(false);
                  if (response_code == WSC.successCode) {
                        setOrderBookAlgo({ order_book: data })

                  }
            });
      }
      useEffect(()=>{
             if (ls.get('profile')) {
                  let { user_id } = ls.get('profile');
                  socket.emit('JoinOpinonTrade', { user_id: user_id });
                  socket.on('UpdateQestnOrderBook', (obj) => {
                        if(obj.event_id == event_id){
                              setOrderBookAlgo(obj)
                         }
                  })
            }

      },[socket])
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
      const returnArray = (data) => {
            let arrOfData = [];
            data.forEach(item => {
                  const fee = item.type == 2
                        ? parseFloat(10 - item.entry_fee).toFixed(1)
                        : parseFloat(item.entry_fee).toFixed(1);

                  const findIndex = arrOfData.findIndex(e =>
                        (e.type == 2
                              ? parseFloat(10 - e.entry_fee).toFixed(1)
                              : parseFloat(e.entry_fee).toFixed(1)
                        ) == fee
                  );

                  if (findIndex !== -1) {
                        arrOfData[findIndex] = {
                              ...arrOfData[findIndex],
                              total: Number(arrOfData[findIndex].total) + Number(item.total)
                        };
                  } else {
                        arrOfData.push({ ...item });
                  }
            });
            return arrOfData;
      };

      const setOrderBookAlgo = (data) => {
            let arrOrder = [];
            returnArray((data.order_book || [])
                  .filter((e) => (e.answer == "2" && e.type != 2) || (e.answer == "1" && e.type == 2))
                  .sort((a, b) =>
                        (a.type != 2 ? parseFloat(a.entry_fee) : parseFloat(10 - a.entry_fee)) >
                              (b.type != 2 ? parseFloat(b.entry_fee) : parseFloat(10 - b.entry_fee)) ? 1 : -1
                  ))
                  .forEach((itm) => {
                        arrOrder.push({
                              right_entry_fee: itm.type != 2 ? parseFloat(itm.entry_fee).toFixed(1) : parseFloat(10 - itm.entry_fee).toFixed(1),
                              right_total: itm.total,
                              right_match: itm.matched,
                              right_unmatch: itm.unmatched,
                              left_entry_fee: '0',
                              left_total: '0',
                              left_match: '0',
                              left_unmatch: '0'
                        });
                  });

            returnArray((data.order_book || [])
                  .filter((e) => (e.answer == "1" && e.type != 2) || (e.answer == "2" && e.type == 2))
                  .sort((a, b) =>
                        (a.type != 2 ? parseFloat(a.entry_fee) : parseFloat(10 - a.entry_fee)) >
                              (b.type != 2 ? parseFloat(b.entry_fee) : parseFloat(10 - b.entry_fee)) ? 1 : -1
                  ))
                  .map((itm, idx) => {
                        const fee = itm.type != 2 ? parseFloat(itm.entry_fee).toFixed(1) : parseFloat(10 - itm.entry_fee).toFixed(1);
                        const match = arrOrder.length > idx ? arrOrder[idx] : undefined;
                        if (match) {
                              match.left_entry_fee = fee;
                              match.left_total = itm.total;
                              match.left_match = itm.matched;
                              match.left_unmatch = itm.unmatched;
                        } else {
                              arrOrder.push({
                                    left_entry_fee: fee,
                                    left_total: itm.total,
                                    left_match: itm.matched,
                                    left_unmatch: itm.unmatched,
                                    right_entry_fee: '0',
                                    right_total: '0',
                                    right_match: '0',
                                    right_unmatch: '0'
                              });
                        }
                  });
            setOrderBook(arrOrder);

      }
      const callOrderbook = () => {
            if (!isLoading && orderbook.length == 0 && !isShow)
                  getOrderbook()
            else if (orderbook.length > 0 && !isShow) {
                  setShow(true);
            }
            else if (isShow) {
                  setShow(false);
            }
      }
      useEffect(()=>{
            callOrderbook()
      },[])
      return (
            <div className='orderbook-main-container'>
                  {
                        <div className='container-total-trades ot-tradesmn'>
                              <div className='header-main' onClick={() => { setShow(true);callOrderbook() }}>
                                    <div className="header-left">
                                          <i className="icon-order-book" />
                                          <span><Trans>Order book</Trans></span>
                                    </div>
                                    <div className="header-right">
                                          <i className={isShow ? 'icon-arrow-up' : 'icon-arrow-down'} />
                                    </div>
                              </div>
                              <div className='sparater-line' />
                              {isShow && <div className='view-total-trades-question'>
                                    {
                                          <>
                                                {
                                                      (!isLoading && orderbook && orderbook.length) >= 0 ?


                                                            <div className='container-total-trades order-book'>
                                                                  <div className='view-total-trades-question'>
                                                                        <>
                                                                              {
                                                                                    orderbook.length >= 0 ?

                                                                                          <div className='order-container'>
                                                                                                {

                                                                                                      <div className="toggle-container-outer">
                                                                                                            <div className="toggle-container pr-0">
                                                                                                                  <div className='toogle-text'><Trans>Price</Trans></div>
                                                                                                                  <div className='toogle-text'>{AppLabels.QTY_AT} <span className='qty-yes'>{detailQuestion?getOptions1(detailQuestion,'key'): 'AppLabels.YES'}</span></div>
                                                                                                            </div>
                                                                                                            <div className="toggle-container pl-2">
                                                                                                                  <div className='toogle-text'><Trans>Price</Trans></div>
                                                                                                                  <div className='toogle-text'>{AppLabels.QTY_AT} <span className='qty-no'>{detailQuestion?getOptions2(detailQuestion,'key'):AppLabels.NO}</span></div>
                                                                                                            </div>
                                                                                                      </div>
                                                                                                }
                                                                                                <div className='view-list-order'>
                                                                                                      {
                                                                                                            [...Array(5).keys()].map((eItem) => {
                                                                                                                  const item = orderbook.length > eItem ? orderbook[eItem] : undefined
                                                                                                                  const maxRightTotal = Math.max(...orderbook.map(e => Number(e.right_total)));
                                                                                                                  const maxLeftTotal = Math.max(...orderbook.map(e => Number(e.left_total)));

                                                                                                                  let left_top = item ? (parseInt(item.left_total) / (parseInt(maxLeftTotal) / 100)) : 0;
                                                                                                                  let right_top = item ? (parseInt(item.right_total) / (parseInt(maxRightTotal) / 100)) : 0;

                                                                                                                  return (
                                                                                                                        <div className='view-order'>
                                                                                                                              <div className='left_view'>
                                                                                                                                    <div className='text-entry'>{item ? item.left_entry_fee : (orderbook.length == 0?"0.0":0)}</div>
                                                                                                                                    <div className='contains-graph left'>
                                                                                                                                          <div style={{ width: `${left_top == 0 ? 0 : left_top < 1 ? 1 : left_top}%`, backgroundColor: (left_top == 0 || !item)?'transparent':hexToRgba(primaryColor,0.3) }} className='filled-view-progress right'>
                                                                                                                                                {<span style={{ color: '#28292D' }}>{item?(item.left_total == 0 ? '0' : item.left_total):0}</span>}
                                                                                                                                          </div>
                                                                                                                                    </div>
                                                                                                                              </div>
                                                                                                                              <div className='vertical-line' />
                                                                                                                              <div className='left_view'>
                                                                                                                                    <div className='text-entry'>{item ? item.right_entry_fee : (orderbook.length == 0?"0.0":0)}</div>
                                                                                                                                    <div className='contains-graph left'>
                                                                                                                                          <div style={{ width: `${right_top == 0 ? 0 : right_top < 1 ? 1 : right_top}%`, backgroundColor: (right_top == 0 || !item)?'transparent':'rgba(239,64,72,0.1)' }} className='filled-view-progress right pink'>
                                                                                                                                                {<span style={{ color: '#28292D' }}>{item?(item.right_total == 0 ? '0' : item.right_total):0}</span>}
                                                                                                                                          </div>
                                                                                                                                    </div>
                                                                                                                              </div>
                                                                                                                        </div>
                                                                                                                  )
                                                                                                            })
                                                                                                      }
                                                                                                </div>
                                                                                          </div>
                                                                                          : !isLoading &&
                                                                                          <EmptyScreen title={AppLabels.THERE_IS_NO_RECORDS_AVAILABLE} />
                                                                              }
                                                                        </>
                                                                  </div>
                                                            </div>
                                                            : !isLoading &&
                                                            <EmptyScreen title={AppLabels.THERE_IS_NO_RECORDS_AVAILABLE} />
                                                }
                                          </>
                                    }
                              </div>}
                        </div>
                  }

            </div>
      )
}

export default socketConnect(OrderbookComponent);