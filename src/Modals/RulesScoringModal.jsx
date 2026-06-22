import React, {useState, useEffect } from 'react';
import { Tabs, Tab } from 'react-bootstrap';
import { Modal } from 'react-bootstrap';
import { _Map, _isEmpty, _isUndefined, isResponsiveModule } from "../Utilities/Utilities";
import  { AppLabels } from "../helper/AppLabels";
import { SportsIDs } from "../JsonFiles";
import { AppSelectedSport } from '../helper/Constants';
import { getRulePageData } from '../WSHelper/WSCallings';

const RulesScoringModal =(props)=> {
    const { MShow, MHide, isResponsive } = props;
    const [activeTab, setActiveTab] = useState('test');  

  const [state, setState] = useState({
    rulesArray : [],
    rulesTestArray : [],
    rulesT20Array : [],
    rulesT10Array : [],
    rulesODIArray : [],
  })

  const handleTabRules = (tab) => {
    setActiveTab(tab);
  };

  useEffect(()=>{
    callRulesApi()
  },[])
  
  const callRulesApi=async()=>{
    let param = {
        "sports_id": AppSelectedSport
    }
    
    var api_response_data = await getRulePageData(param);
    if(api_response_data){

        if (AppSelectedSport == SportsIDs.cricket) {
          setState((prev)=>({
            ...prev, 
            rulesArray : api_response_data,
            rulesTestArray : api_response_data.test,
            rulesT20Array : api_response_data.tt,
            rulesT10Array : api_response_data.t10,
            rulesODIArray : api_response_data.one_day,
          }))
        }
        else {
          setState((prev)=>({
            ...prev, 
            rulesArray : api_response_data
          }))
        }
    }
  }
  const test='TEST';
  const ODI='ODI';
  const T20='T20';
  const T10='T10';

        return (
                    <Modal
                        show={MShow}
                        onHide={MHide}

                        dialogClassName={`custom-modal rules-scoring-modal header-circular-modal overflow-hidden ${isResponsiveModule(1)}`}
                        className="center-modal"
                        bsClass={`${isResponsive ? 'responsive-modal' : ''} modal`}
                        backdropClassName='zIndx1050'
                        >
                        <Modal.Header >
                            <div className="modal-img-wrap">
                                <div className="wrap">
                                    <i className="icon-note"></i>
                                </div>
                            </div>
                            {AppLabels.RULES}
                        </Modal.Header>

                        <Modal.Body className="static-page">
                            <React.Fragment>
                                <div className="webcontainer-inner mt-0">
                                    <div className="page-body rules-scoring-body p-0">
                                        {AppSelectedSport == SportsIDs.cricket ?
                                           <>
                                            {_isUndefined(props.LobyyData) && <Tabs activeKey={activeTab} onSelect={handleTabRules} className='custom-nav-tabs'>
                                            <Tab eventKey='test' title={test}>            
                                                <TestRules list={state.rulesTestArray} />
                                            </Tab>
                                            <Tab eventKey='odi' title={ODI}>
                                            <TestRules list={state.rulesODIArray} />
                                            </Tab>
                                            <Tab eventKey='t20' title={T20}>
                                            <TestRules list={state.rulesT20Array} />
                                            </Tab>          
                                            <Tab eventKey='tten' title={T10}>
                                                <TestRules list={state.rulesT10Array} />
                                            </Tab>                  
                                            </Tabs>}
                                            {
                                                !_isUndefined(props.LobyyData) &&
                                                <>
                                                {props.LobyyData.format == "1" || props.LobyyData.match_list[0].format=="1"?
                                                    <TestRules list={state.rulesODIArray} />  
                                                    : 
                                                    props.LobyyData.format == "2" || props.LobyyData.match_list[0].format=="2"?
                                                    <TestRules list={state.rulesTestArray} />  
                                                    : 
                                                    props.LobyyData.format == "3" || props.LobyyData.match_list[0].format=="3" ? 
                                                    <TestRules list={state.rulesT20Array} />
                                                    :
                                                    props.LobyyData.format == "4" || props.LobyyData.match_list[0].format=="4" ? 
                                                    <TestRules list={state.rulesT10Array} /> 
                                                    : ''

                                            }
                                                </>
                                            }

                                           </>
                                          :
                                            <React.Fragment>
                                                <div >
                                            {
                                                _Map(state.rulesArray,(item,indx)=>{
                                                return (
                                                <>
                                                    <div className='type-heading'>{item.name}</div>
                                                            {item.rules.map(rule =>(
                                                            <>
                                                        <ul className="scoring-chart-fntcy" key={indx}>
                                                            <li className="text-block text-left">{rule.score_position}</li>
                                                            <li className="value-block"><strong>{rule.score_points}</strong></li>
                                                        </ul>
                                                            </>
                                                            ))}
                                                        </>
                                                                )
                                                            })
                                                        }
                                                    </div>                        
                                                    </React.Fragment>
                                                    }
                                                </div>
                                            </div>
                                        </React.Fragment>
                                        </Modal.Body>
                                        </Modal>
        );
    }

 
 export default RulesScoringModal


const TestRules = (props) => {
    const {list} = props
    return (
    <div>
        {
            _Map(list,(data,idx)=>{
                return (
                    <>
                        <div className='type-heading' key={idx}>{data.name}</div>
                            {
                                _Map(data.rules,(item,indx)=>{
                                    return (
                                        <ul className="scoring-chart-fntcy" key={indx}>
                                        <>
                                        <li className="text-block text-left">{item.score_position}</li>
                                        <li className="value-block"><strong>{item.score_points}</strong></li>
                                        </>
                                        </ul>
                                    )
                                })
                            }
                    </>
                )
            })
        }
    </div>
  );
};

