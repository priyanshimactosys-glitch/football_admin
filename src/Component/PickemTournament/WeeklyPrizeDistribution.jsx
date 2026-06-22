import React from 'react';
import { Modal, Table } from 'react-bootstrap';
import Images from '../../components/images';
import { Utilities, _Map, _filter, _isEmpty, formatEntryFee, isResponsiveModule } from '../../Utilities/Utilities';
import { Trans } from 'react-i18next';
import { AppLabels } from 'helper/AppLabels';
import LazyImage from 'LazyImage';

export default class WeeklyPrizeDistribution extends React.Component {
    constructor(props, context) {
        super(props, context);
        this.state = {
        
        };

    }

    handlePerfectScore = (data) => {
        try {
            return JSON.parse(data)
        }
        catch {
            return data
        }
    }



    render() {
        const { show, hide, isResponsive, activeWeekData } = this.props;
        let perfect_Score_week = this.handlePerfectScore(activeWeekData && activeWeekData.prize_detail)

        return (
                    <Modal
                        show={show}
                        dialogClassName={`custom-modal tour-detail-modal tour-detail-view weekly-prize-modal ${isResponsiveModule(1)}`}
                        className="center-modal"
                        bsClass={`${isResponsive ? 'responsive-modal' : ''} modal`}
                    >
                        <Modal.Header>
                            <h2><Trans>Weekly Prize</Trans></h2>
                          
                            <span onClick={hide} className="mdl-close">
                                <i className="icon-close"></i>
                            </span>
                        </Modal.Header>

                        <Modal.Body>
                        <div className='weekly-prize-container'>
                                        {perfect_Score_week && perfect_Score_week.length > 0 &&
                                            <>

                                                <div className="heading-container">
                                                    <hr className="line1" />
                                                    <h2 className="heading-text"><Trans>GAMEWEEK</Trans> {AppLabels.PRIZES}</h2>
                                                    <hr className="line2" />
                                                </div>

                                                <Table className='prize-table'>
                                                    <tbody>
                                                        {
                                                            perfect_Score_week && perfect_Score_week.length > 0 &&
                                                            _Map(perfect_Score_week, (item, index) => {
                                                                return (
                                                                    <>
                                                                        {

                                                                            <tr key={index}>
                                                                               <td><div className="prize-view-number">
                                                                            {item.min == item.max ? item.min : item.min + ' - ' + item.max}
                                                                                    </div></td>

                                                                                <td>
                                                                                    {
                                                                                        <div className='winning'>
                                                                                            <span className="contest-prizes conp-large">
                                                                                                {
                                                                                                    item.prize_type == 0 ?
                                                                                                        <i style={{ display: 'inlineBlock' }} className="icon-bonus"></i>
                                                                                                        :
                                                                                                        item.prize_type == 1 ?
                                                                                                            <span className='xml-2'>{Utilities.getMasterData().a_free_to_play == '1' ? <LazyImage src={Images.IC_COIN} width="15px" height="15px" /> : Utilities.getMasterData().currency_code}  </span>
                                                                                                            :
                                                                                                            item.prize_type == 2 ?
                                                                                                                <LazyImage alt='' style={{ marginRight: '2px', marginBottom: '1px' }} src={Images.IC_COIN} width="14px" height="14px" />
                                                                                                                :
                                                                                                                ''
                                                                                                }
                                                                                                {' ' + item.prize_detail != "3" ? formatEntryFee(item.amount) : item.amount}


                                                                                            </span>
                                                                                        </div>

                                                                                    }
                                                                                </td>


                                                                            </tr>
                                                                        }
                                                                    </>
                                                                )
                                                            })
                                                        }
                                                    </tbody>
                                                </Table>
                                            </>
                                        }</div>
                        </Modal.Body>
                    </Modal>
        );
    }
}

