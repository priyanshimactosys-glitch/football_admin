import React, { Component, Suspense, lazy, useEffect, useRef, useState } from "react";
import { Modal } from 'react-bootstrap';
import { AL, AppLabels } from "helper/AppLabels";
import { _Map, isResponsiveModule, Utilities } from "Utilities/Utilities";
import { SportsIDs } from "JsonFiles";
import { AppSelectedSport } from 'helper/Constants';
import LazyImage from "LazyImage";
import PlayerFilterModal from "DFS/Modal/PlayerFilterModal";
import { Trans } from "react-i18next";
const BenchPlayerList = (props) => {

   const  isPlayerExsits = (player, PSList) => {
        let value = false
        for (var item of PSList) {
            if (player.player_team_id == item.player_team_id) {
                value = true
            }
        }
        return value
    }
    const {
        MasterData,
        rosterList,
        isSelectPostion,
        SPFP,
    } = props;
    let allPosition = MasterData.all_position;
    var activeSTIDx = 0;
    let PosNm = SPFP + 1;
     const [isShowPlayerFilterModal, setShowPlayerFilterModal] =useState(false);
     const [sort_field, setSortField] =useState(props.sort_field);
     const [sort_order, setSortOrder] =useState(props.sort_order);
     const [selectSortID, setSelectSortID]= useState({ name: 'Total Points', id: 3, keyValue: 'fantasy_score', short: 'Points', symbol: '' });
     const [rosterFilterList, setRosterFilterList] = useState(props.rosterList);
     const [addedPList, setAddedList] = useState(props.addedPList);
     const scrollRef = useRef(null);

     useEffect(()=>{
        setAddedList(props.addedPList);
     },[props.addedPList])
     useEffect(()=>{
    
        setRosterFilterList(props.rosterList);
     },[])
     useEffect(()=>{
        setRosterFilterList(props.rosterList);
     },[props.rosterList])
     const aplyFilterPlayer = (item) =>{
        if(item){ 
             setSelectSortID(item);  
            setShowPlayerFilterModal(false);  
            setSortField(item.keyValue);
            setSortOrder(sort_order);
            const key=item.keyValue
            setRosterFilterList(rosterFilterList.sort((a, b) => (sort_order == 'DESC' ? b[key]- a[key] : a[key] - b[key])))                
 
      } 
      else{
        setSelectSortID(item);
        setShowPlayerFilterModal(true);  
      }
      }
const addedPlayerCount=() =>{
   let count =0;
    for(let i=0;i<addedPList.length;i++){
       if(addedPList[i].player_team_id){
        count++;
       }
   } 
   return count;
}     
const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollTop, scrollBottom, scrollHeight } = scrollRef.current;
    }
  };

    return (
        <div className="filter-container bench-player-list">
        <div className="filter-body self-exc-limit-wrap">
            <div className="table-roster-header table-roster-header-bench  bench">
                <table className="table primary-table">
                    <tbody>
                        <tr>
                            <td className="player-td-h-left text-left">{AppLabels.PLAYERS}</td>
                            {selectSortID && AppSelectedSport == SportsIDs.cricket ?
                                                        <td className="text-center score-td text-capitalize" > <div onClick={() => {
                                                            if(sort_field!='salary'){
                                                                setSortField(selectSortID.keyValue)
                                                                setSortOrder(sort_order == 'DESC' ? 'ASC' : 'DESC')
                                                                setRosterFilterList(rosterFilterList.sort((a, b) => (sort_order == 'DESC' ? a[selectSortID.keyValue] - b[selectSortID.keyValue]: b[selectSortID.keyValue] - a[selectSortID.keyValue])))
                                                            }
                                                            else{
                                                                setSortField(selectSortID.keyValue)
                                                                setSortOrder('DESC')
                                                                setRosterFilterList(rosterFilterList.sort((a, b) => (b[selectSortID.keyValue] - a[selectSortID.keyValue])))
                                                            }
                                                                    }}><div className='edit-icon-container' onClick={(e)=>{e.preventDefault();e.stopPropagation();setShowPlayerFilterModal(true)}}><i className='icon-edit-line'/></div>{selectSortID.short || selectSortID.name}  {sort_field == selectSortID.keyValue && <i className={sort_order == 'DESC' ? "icon-down-arrow" : 'icon-down-arrow up'}></i>}</div>
                                                        </td>
                                                        :
                                                        <td className="text-center score-td text-capitalize" > <div className="bench-header-td" onClick={() =>  {
                                                            setSortField('fantasy_score')
                                                            setSortOrder(sort_order == 'DESC' ? 'ASC' : 'DESC')
                                                            setRosterFilterList(rosterFilterList.sort((a, b) => (sort_order == 'DESC' ? a['fantasy_score'] - b['fantasy_score']: b['fantasy_score'] - a['fantasy_score'])))
                                                                                                       
                                                        }}>{AL.POINTS}  {sort_field == 'fantasy_score' && <i className={sort_order == 'DESC' ? "icon-down-arrow" : 'icon-down-arrow up'}></i>}</div>
                                                         </td>
                           }
                           

                            <td className="text-center salary-td" ><div className="bench-header-td" onClick={() => {
                                 if(sort_field!='salary'){
                                    setSortField('salary')
                                    setSortOrder('DESC')
                                    setRosterFilterList(rosterFilterList.sort((a, b) => (b['salary'] - a['salary']))) 
                                }else{
                                    setSortField('salary')
                                    setSortOrder(sort_order == 'DESC' ? 'ASC' : 'DESC')
                                    setRosterFilterList(rosterFilterList.sort((a, b) => (sort_order == 'DESC' ? a['salary'] - b['salary']: b['salary'] - a['salary'])))
            }
                      
                            }}>{AL.CREDITS}  {sort_field == 'salary' && <i className={sort_order == 'DESC' ? "icon-down-arrow" : 'icon-down-arrow up'}></i>}</div>
                            </td>

                        </tr>
                    </tbody>
                </table>
            </div>
            <div className={`main-tb-wrap ${isResponsiveModule(1)}`} 
            onScroll={handleScroll}
            id="scrollDemo"
            ref={scrollRef}
            >
                {
                    rosterFilterList.length > 0 &&
                    <table className="table primary-table" >
                        <tbody>
                            {
                                _Map(rosterFilterList, (item, idx) => {
                                    return (
                                        <tr key={idx}
                                            onClick={() => isPlayerExsits(item, addedPList)?props.removePlayer(item):props.addBenchPlayer(item)}
                                            className={addedPList && (addedPList.length > 0 && (isPlayerExsits(item, addedPList)) ? 'selected' : (addedPlayerCount()==4 && !isPlayerExsits(item,addedPList))?'disabled':'')}
                                        >
                                            <td className="player-td-left">
                                                <div className="roster-player-detail roster-player-detail-bench" >
                                                    <div className="roster-player-image">
                                                        <LazyImage src={Utilities.playerJersyURL(item.jersey)} alt="" />
                                                    </div>
                                                    <div className="roster-player-content">
                                                        <h4><a>{item.display_name}</a></h4>
                                                        <span className="roster-player-team">{item.team_abbreviation || item.team_abbr} | {item.position} </span>
                                                        
                                                        {
                                                            item.sports_id != SportsIDs.kabaddi && item.playing_announce == 1 && item.is_playing == 1 &&
                                                            <div className="text-success m-h-xs"> <span className="playing_indicator"></span> {AL.PLAYING}</div>
                                                        }
                                                        {
                                                            item.sports_id == SportsIDs.kabaddi && item.playing_announce == 1 && item.is_playing == 1 &&
                                                            <div className="text-success m-h-xs"> <span className="playing_indicator"></span> {AL.ANNOUNCED}</div>
                                                        }
                                                        {
                                                            item.lmp && item.lmp == 1 && item.playing_announce == 0 &&
                                                            <div className="played-last-match-text played-last-match-text-bench"> <span className="playing_indicator"></span> {AL.PLAYED_LAST_MATCH}</div>
                                                        }
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="text-center score-td bench-point-td">
                                                {/* <div className="roster-player-salary"><span>{parseFloat(item[selectSortID.keyValue])+ selectSortID.symbol}</span></div> */}
                                                <div className="roster-player-salary">
                                                    <span>
                                                        {!isNaN(parseFloat(item[selectSortID.keyValue]))
                                                            ? parseFloat(item[selectSortID.keyValue]) + selectSortID.symbol
                                                            : '0' + selectSortID.symbol}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="text-center salary-td bench-salary-td">
                                                <div className="d-flex-r flex-end-r gap10">
                                                <div className="roster-player-salary">{item.salary}</div>
                                                <a className={"btn-roster-action-new " +  (isPlayerExsits(item, addedPList) ? 'added' : '')} >
                                                    <span className='icon-place-posi'><i className={isPlayerExsits(item, addedPList) ? "icon-decrease-ic" : "icon-plus-circled"}></i></span>
                                                </a>
                                                </div>
                                            </td>
                                        </tr>
                                    )
                                })
                            }
                        </tbody>
                    </table>
                }
                {
                    rosterList.length == 0 &&
                    <div className="noDataFound">
                        {AL.NO_DATA_FOUND}
                    </div>
                }
               
            </div>
            {isShowPlayerFilterModal && <PlayerFilterModal masterData={MasterData} selectSortID={selectSortID} 
            isShowPlayerFilterModal={isShowPlayerFilterModal} closeModals={()=>{setShowPlayerFilterModal(false)}} aplyFilter={(item)=>{
                aplyFilterPlayer(item)
            }}/>}
        </div>
        </div>
    )
}
export default BenchPlayerList
