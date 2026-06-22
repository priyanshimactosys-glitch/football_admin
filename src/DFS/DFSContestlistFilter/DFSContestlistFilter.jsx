import React, { useState , useEffect} from 'react';
import { AppLabels } from "helper/AppLabels";
import { Utilities, _Map, isResponsiveModule } from 'Utilities/Utilities';
import Images from 'components/images';
import LazyImage from 'LazyImage';
const DFSContestlistFilter = (props) => {
const DefaultSelection = {
    entry_fee_from: 0,
    entry_fee_to: '',
    participants_from: 0,
    participants_to: '',
    prizepool_from: 0,
    prizepool_to: '',
    isApplied: false}

    const [selectedCLFilter, setSelectedCLFilter] = useState(DefaultSelection)

    useEffect(() => {
        if (props.desktopFilter) {
          setSelectedCLFilter(DefaultSelection)
        }
    },[props.desktopFilter])
    
    const contestListEntryFee = [
        {
            status: 1,
            entry_fee_from: 0,
            entry_fee_to: 50
        },
        {
            status: 2,
            entry_fee_from: 51,
            entry_fee_to: 100
        },
        {
            status: 3,
            entry_fee_from: 101,
            entry_fee_to: 1001
        },
        {
            status: 4,
            entry_fee_from: 1001,
            entry_fee_to: 'Above'
        },
    ]
    const contestListprizepool = [
        {
            status: 1,
            prizepool_from: 0,
            prizepool_to: 50
        },
        {
            status: 2,
            prizepool_from: 51,
            prizepool_to: 100
        },
        {
            status: 3,
            prizepool_from: 101,
            prizepool_to: 1001
        },
        {
            status: 4,
            prizepool_from: 1001,
            prizepool_to: 'Above'
        },
    ]
    const contestListSlotsSize = [
        {
            status: 1,
            participants_from: 0,
            participants_to: 2
        },
        {
            status: 2,
            participants_from: 3,
            participants_to: 10
        },
        {
            status: 3,
            participants_from: 11,
            participants_to: 100
        },
        {
            status: 4,
            participants_from: 101,
            participants_to: 1000
        },
        {
            status: 5,
            participants_from: 1001,
            participants_to: 'Above'
        },
    ]
    const CLFilter = (item, type) => {
        let tmpFilter = selectedCLFilter
        if (type == 'entry_fee') {
            tmpFilter.entry_fee_from = item.entry_fee_from;
            tmpFilter.entry_fee_to = item.entry_fee_to;
        }
        if (type == 'prize_pool') {
            tmpFilter.prizepool_from = item.prizepool_from;
            tmpFilter.prizepool_to = item.prizepool_to;
        }
        if (type == 'slot_size') {
            tmpFilter.participants_from = item.participants_from;
            tmpFilter.participants_to = item.participants_to;
        }
        tmpFilter.isApplied = true
        setSelectedCLFilter(prev => ({...prev, tmpFilter}))
        props.filterContestList(tmpFilter);
    }
    return (
        <>
            <div className={`contestlist-filter-box mb20 ${isResponsiveModule(1)}`}>
           {props.isFilterShow? <>
            <div className={`contestlist-filter-header ${props.totalContestCount <= 1 ? " filter-disabled" : ''}`}>
                    <span>Filters</span>
                    <i className="icon-reload" onClick={() => [setSelectedCLFilter(DefaultSelection), props.filterContestList(DefaultSelection), props.clearFilter()]} />
                </div>
                <div className={`contestlist-filter-body ${props.contestLength.length<=2?'disable-fltr':''} ${props.totalContestCount <= 1 ? " filter-disabled" : ''}`}>
                    <div className="clf-head">{AppLabels.Entry_fee}</div>
                    <div className="clf-list">
                        {
                            _Map(contestListEntryFee, (item, idx) => {
                                return (
                                    <div  key={idx} className={`clf-item ${selectedCLFilter.entry_fee_from==item.entry_fee_from && selectedCLFilter.entry_fee_to==item.entry_fee_to? 'active' : ''}`} onClick={() => CLFilter(item, 'entry_fee')}>
                                        {/* {Utilities.getMasterData().a_free_to_play == 1 ? <i><LazyImage style={{ width: '10px', position: 'relative', top: '-1px' }}
                                            className="img-fluid fl-imgcoin" src={Images.IC_COIN} alt="" /></i> :
                                            (Utilities.getMasterData().currency_code)
                                        } */}
                                        {item.entry_fee_from}
                                        {item.entry_fee_to == 'Above' ? <> & {AppLabels.ABOVE_TEXT}</> : <> - 
                                        {/* {Utilities.getMasterData().a_free_to_play == 1 ?
                                            <i><LazyImage style={{ width: '10px', position: 'relative', top: '-1px' }} className="img-fluid fl-imgcoin" src={Images.IC_COIN}
                                                alt="" /></i> : (Utilities.getMasterData().currency_code)} */}
                                                {item.entry_fee_to}</>}
                                    </div>
                                )
                            })
                        }
                    </div>
                    <div className="clf-head">{AppLabels.PRIZE_POOL}</div>
                    <div className="clf-list">
                        {
                            _Map(contestListprizepool, (item, idx) => {
                                return (
                                    <div key={idx}
                                        className={`clf-item ${selectedCLFilter.prizepool_from == item.prizepool_from && selectedCLFilter.prizepool_to == item.prizepool_to ? ' active' : ''}`}
                                        onClick={() => CLFilter(item, 'prize_pool')}>
                                        {/* {Utilities.getMasterData().a_free_to_play == 1 ? <i><LazyImage style={{ width: '10px', position: 'relative', top: '-1px' }} className="img-fluid fl-imgcoin" src={Images.IC_COIN} alt="" /></i> : (Utilities.getMasterData().currency_code)} */}
                                        {item.prizepool_from}
                                        {item.prizepool_to == 'Above' ? <> & {AppLabels.ABOVE_TEXT}</> : <> - 
                                        {/* {Utilities.getMasterData().a_free_to_play == 1 ? <i><LazyImage style={{ width: '10px', position: 'relative', top: '-1px' }} className="img-fluid fl-imgcoin" src={Images.IC_COIN} alt="" /></i> : (Utilities.getMasterData().currency_code)} */}
                                        {item.prizepool_to} </>}
                                    </div>
                                )
                            })
                        }
                    </div>
                    <div className="clf-head">{AppLabels.SLOTS_SIZE}</div>
                    <div className="clf-list">
                        {
                            _Map(contestListSlotsSize, (item, idx) => {
                                return (
                                    <div key={idx} 
                                                            className={`clf-item ${selectedCLFilter.participants_from == item.participants_from && selectedCLFilter.participants_to == item.participants_to? ' active' : ''}`}  
                                                            onClick={() => CLFilter(item, 'slot_size')}>
                                                                {item.participants_from}  
                                                                {item.participants_to == 'Above' ? <> & {AppLabels.ABOVE_TEXT}</> : item.participants_to ? <>-{item.participants_to}</> : '' } 
                                                            </div>
                                )
                            })
                        }
                    </div>
                </div>
            </>:
        <LazyImage src={Images.ADV_IMAGE}/>
        }
            </div>
        </>
    )
}
export default DFSContestlistFilter

