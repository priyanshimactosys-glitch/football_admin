import React from 'react'
import { Modal, OverlayTrigger, Tooltip } from "react-bootstrap";
import { isResponsiveModule, Utilities } from 'Utilities/Utilities';
import { Trans } from 'react-i18next';
import { AppLabels } from 'helper/AppLabels';
import LazyImage from 'LazyImage';
import Images from 'components/images';

function ViewBreakupModal(props) {
    const { MShow, MHide, fixtureData, contestList, status } = props;
    const profileData = localStorage.getItem("profile");
    const filteredContestList = contestList
        .map(contest => {
            const winningTeams = contest.teams.filter(team => team.is_winner === "1");
            if (winningTeams.length > 0) {
                return {
                    ...contest,
                    teams: winningTeams
                };
            }
            return null;
        })
        .filter(Boolean);

    const getPrizeAmount = (conItem) => {
        if (status == 1 || status == 2) {
            return conItem.prize_pool == 0
                ? 'Practice Contest'
                : <span>{Utilities.getMasterData().currency_code}{Utilities.formatPrizePool(parseFloat(conItem.prize_pool).toFixed(0))}</span>;
        }
        const prize_data = conItem.prize_distibution_detail;
        let is_tie_breaker = 0;
        const prizeAmount = { real: 0, bonus: 0, point: 0 };
        prize_data && prize_data.forEach((lObj) => {
            let amount = parseFloat(lObj.max_value || lObj.amount || 0);

            if (lObj.prize_type == 3) {
                is_tie_breaker = 1;
            }

            if (lObj.prize_type == 0) {
                prizeAmount.bonus += amount;
            } else if (lObj.prize_type == 2) {
                prizeAmount.point += amount;
            } else {
                prizeAmount.real += amount;
            }
        });

        if (is_tie_breaker === 0 && prizeAmount.real > 0) {
            return <span>{Utilities.getMasterData().currency_code}{Utilities.getPrizeInWordFormat(prizeAmount.real)}</span>;
        } else if (is_tie_breaker == 0 && prizeAmount.bonus > 0) {
            return (
                <span>
                    <i className="icon-bonus" style={{ width: '13px', height: '14px' }} />
                    {Utilities.numberWithCommas(prizeAmount.bonus.toFixed(0))}
                </span>
            );
        } else if (is_tie_breaker == 0 && prizeAmount.point > 0) {
            return (
                <span style={{ display: 'inline-block' }}>
                    <LazyImage src={Images.IC_COIN} width="12px" height="12px" style={{ marginTop: '2px' }} />
                    {Utilities.numberWithCommas(prizeAmount.point.toFixed(0))}
                </span>
            );
        } else if (prizeAmount.bonus == 0 && prizeAmount.real == 0 && prizeAmount.point == 0) {
            return 'Practice Contest';
        } else {
            return AppLabels.PRIZES;
        }
    };


    const formatPrizePool = (value) => {
        if (typeof value !== 'number') {
            value = parseFloat(value);
        }
        value = Math.ceil(value);
        if (value >= 10000000) {
            const croreValue = value / 10000000;
            return croreValue % 1 === 0
                ? `${croreValue.toFixed(0)} crore`
                : `${Math.ceil(croreValue)} crore`;
        } else if (value >= 100000) {
            const lakhValue = value / 100000;
            return lakhValue % 1 === 0
                ? `${lakhValue.toFixed(0)} lakh`
                : `${Math.ceil(lakhValue)} lakh`;
        }
        return `${value}`;
    };
    const getPrizeForRank = (rank, _prize, isPrize, data) => {
        if (!_prize || !_prize.length) return null;

        const sortedData = [..._prize].sort((a, b) => parseInt(a.min) - parseInt(b.min));
        const prize = sortedData.find(p => {
            const minRank = parseInt(p.min);
            const maxRank = parseInt(p.max);
            return rank >= minRank && rank <= maxRank;
        });

        if (!prize) return null;

        const showAmount = parseFloat(
            data.guaranteed_prize == "3"
                ? prize.amount
                : prize.max_value || prize.min_value || prize.amount
        );
        const formattedAmount = formatPrizePool(showAmount);

        const renderPrize = () => {
            const prizeType = parseInt(prize.prize_type);
            switch (prizeType) {
                case 0:
                    return showAmount > 0 ? (
                        <>
                            <i className="icon-bonus" style={{ position: 'relative', bottom: '2px' }}></i> {formattedAmount}
                        </>
                    ) : 'Glory awaits!';

                case 1:
                    return showAmount > 0 ? (
                        <>
                            {Utilities.getMasterData().a_free_to_play === '1' ? (
                                <LazyImage src={Images.IC_COIN} width="15px" height="15px" />
                            ) : (
                                Utilities.getMasterData().currency_code
                            )}
                            {formattedAmount}
                        </>
                    ) : 'Glory awaits!';

                case 2:
                    return showAmount > 0 ? (
                        <>
                            <LazyImage
                                style={{ marginTop: "-3px" }}
                                src={Images.IC_COIN}
                                width="14px"
                                height="14px"
                            />
                            {formattedAmount}
                        </>
                    ) : 'Glory awaits!';

                case 3:
                    return isPrize ? (
                        <>{prize.max_value}</>
                    ) : (
                        formattedAmount
                    );

                case 4:
                    return (
                        <>
                            {Utilities.getMasterData().a_free_to_play === '1' ? (
                                <LazyImage src={Images.IC_COIN} width="15px" height="15px" />
                            ) : (
                                Utilities.getMasterData().currency_code
                            )}
                            {formattedAmount}
                        </>
                    );

                default:
                    return '--';
            }
        };

        return (
            <div className="cell">
                <div className="val">{renderPrize()}</div>
            </div>
        );
    };

    const filterData = filteredContestList;
    let totalAmount = 0;
    let totalBonus = 0;
    let totalCoin = 0;
    let totalMerch = 0;
    filterData.forEach(item => {
        totalAmount += parseFloat(item.amount || 0);
        totalBonus += parseFloat(item.bonus || 0);
        totalCoin += parseFloat(item.coin || 0);
        totalMerch += item.merchandise ? item.merchandise.length : 0;
    });

    const winningData = totalAmount > 0 ? Utilities.getMasterData().currency_code + totalAmount.toFixed(2) :
        totalBonus > 0 ? "B" + totalBonus.toFixed(2) :
            totalCoin > 0 ? "C" + totalCoin.toFixed(2) :
                totalMerch && totalMerch + " " + AppLabels.MERCHANDISE

    return (
        <div>
            <Modal
                show={MShow}
                onHide={MHide}
                dialogClassName="custom-modal view-breakup-modal"
                className="center-modal"
                bsClass={`${isResponsiveModule(1) ? 'responsive-modal' : 'moduleft-modal'} modal`}
            >
                <Modal.Header className='winning-breakup-header'>
                    <div className='cross-icon-view' onClick={() => MHide()}><i className='icon-close' /></div>
                    <div className='winning-breakup-text'><Trans>Winning Breakup</Trans></div>
                    <div className='team-name-breakup'>{fixtureData.collection_name}</div>
                </Modal.Header>
                <Modal.Body>
                    <div className='winning-breakup-body'>
                        <div className='congretulation-view congretulation-view-border'>
                            <div className='congretulation-text'>
                                {AppLabels.CONGRATULATIONS} {profileData.user_name}
                            </div>
                            <div className='won-text-winning'>
                                <Trans
                                    i18nKey="You've won <0>{{- key}}</0> in <1>{{- key1}}</1> <2>{{- key2}}."
                                    defaults="You've won <0>{{- key}}</0> in <1>{{- key1}}</1> <2>{{- key2}}."
                                    values={{
                                        key: winningData,
                                        key1: filteredContestList && filteredContestList.length,
                                        key2: filteredContestList.length == "1" ? AppLabels.contest : AppLabels.CONTEST_TEXT
                                    }}
                                    components={[]}
                                />
                            </div>
                        </div>
                        <div className='congretulation-view'>
                            <div className='contest-details-text'>
                                {AppLabels.CONTEST_DETAILS_HEADING}
                            </div>
                        </div>
                        {filteredContestList && filteredContestList.length > 0 && filteredContestList.map((item, idx) => {
                            const prizeData = (item && item.prize_distibution_detail) ? item.prize_distibution_detail : '';
                            const isPrize = prizeData ? prizeData.some((data) => data.prize_type == 3) : false;
                            let totalReal = 0;
                            let totalBonus = 0;
                            let totalCoin = 0;
                            const merchCount = {};
                            return (
                                <>
                                    <div className="contest-details-container">
                                        <div className="contest-details-view" key={idx}>
                                            <div className="contest-name-view">
                                                <div className="cont-nm flex-d">
                                                    <div className='d-flex-c lft'>
                                                        <span>
                                                            {item.contest_title ?
                                                                item.contest_title + (item.merchandise && item.merchandise.length > 0 ? " + " + item.merchandise[0] : '') :
                                                                <>
                                                                    {Utilities.getMasterData().a_free_to_play == 0 && getPrizeAmount(item)}
                                                                    {(item.merchandise && item.merchandise.length > 0 ? " + " + item.merchandise[0] : '')}
                                                                </>
                                                            }
                                                        </span>
                                                    </div>
                                                    {/* {
                                                        item.is_2nd_inning == 1 &&
                                                        <OverlayTrigger trigger={['hover']} placement="right" overlay={
                                                            <Tooltip id="tooltip" >
                                                                <strong>{AppLabels.SEC_INNING_CHANCES}</strong>
                                                            </Tooltip>
                                                        }><span onClick={(e) => e.stopPropagation()} className='sec-in-tool'>{AppLabels.SEC_INNING}</span></OverlayTrigger>
                                                    } */}
                                                </div>
                                            </div>
                                            <div className='prize-spots-entry-view'>
                                                <div className='prize-pool-view'>
                                                    <div className='winning-pool-text'>{AppLabels.PRIZE_POOL}</div>
                                                    <div className='prize-pool-value'>
                                                        {getPrizeForRank(1, prizeData, isPrize, item)}
                                                    </div>
                                                </div>
                                                <div className='sopts-view'>
                                                    <div className='winning-pool-text'>{AppLabels.SPOTS}</div>
                                                    <div className='spots-entry-value'>{item.total_user_joined}</div>
                                                </div>
                                                <div className='entry-view'>
                                                    <div className='winning-pool-text'>{AppLabels.ENTRY}</div>
                                                    <div className='spots-entry-value'>
                                                        {item.currency_type == 2 ?
                                                            <LazyImage className="img-coin" alt='' src={Images.IC_COIN} /> : Utilities.getMasterData().currency_code}
                                                        <div className='currency-value'>{Number(parseFloat(item.entry_fee).toFixed(2))}</div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className='winning-from-team-con'>
                                        {item.teams && item.teams.length > 0 && item.teams.map((obj, objIdx) => {
                                            const prizeParts = [];
                                            const real = obj.prize_data.find(p => p.prize_type === "1" && p.amount > 0);
                                            if (real) {
                                                totalReal += parseFloat(real.amount);
                                                prizeParts.push(`${Utilities.getMasterData().currency_code + real.amount}`);
                                            }
                                            if (parseFloat(obj.bonus) > 0) {
                                                totalBonus += parseFloat(obj.bonus);
                                                prizeParts.push(`B${obj.bonus}`);
                                            }
                                            if (parseFloat(obj.coin) > 0) {
                                                totalCoin += parseFloat(obj.coin);
                                                prizeParts.push(`C${obj.coin}`);
                                            }
                                            const merch = obj.prize_data.find(p => p.prize_type === "3" && p.name);
                                            if (merch) {
                                                merchCount[merch.name] = (merchCount[merch.name] || 0) + 1;
                                                prizeParts.push(merch.name);
                                            }
                                            return (
                                                <div className='winning-from-team-view' key={objIdx}>
                                                    <div className='winning-team-text'>
                                                        <Trans
                                                            i18nKey="Winning from  <0>{{- key}}</0>"
                                                            defaults="Winning from  <0>{{- key}}</0>"
                                                            values={{
                                                                key: obj.team_name
                                                            }}
                                                            components={[]}
                                                        />
                                                    </div>
                                                    <div className='winning-team-text winning-team-text-value'>
                                                        {prizeParts.length > 0 ? prizeParts.join(' / ') : '-'}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                        <div className='total-contest-view'>
                                            <div className='total-contest-value'><Trans>Total contest Winnings</Trans></div>
                                            <div className='total-contest-value'>
                                                {[
                                                    item.amount > 0 && `${Utilities.getMasterData().currency_code}${item.amount}`,
                                                    item.bonus > 0 && `B${item.bonus}`,
                                                    item.coin > 0 && `C${item.coin}`,
                                                    item.merchandise && item.merchandise.length > 0 && `${item.merchandise.length} ${AppLabels.MERCHANDISE}`
                                                ].filter(Boolean).join(' / ') || '-'}
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )
                        })
                        }

                    </div>

                </Modal.Body>
            </Modal>
        </div>
    )
}
export default ViewBreakupModal