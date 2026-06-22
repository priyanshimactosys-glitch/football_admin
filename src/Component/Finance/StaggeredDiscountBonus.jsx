import React, { useState } from 'react';
import { Helmet } from "react-helmet";
import { Trans } from 'react-i18next';
import MetaData from "../../helper/MetaData";
import { Utilities, _Map, isResponsiveModule } from '../../Utilities/Utilities';
import CustomHeader from '../../components/CustomHeader';
import CustomLoader from '../../helper/CustomLoader';
import { Table } from 'react-bootstrap';

const StaggeredDiscountBonus = (props) => {
    const [isLoading, setIsLoading] = useState(false);

    const HeaderOption = {
        back: true,
        notification: false,
        title: <Trans>Staggered Discount Bonus</Trans>
    };

    const goBackPrevious = () => {
        if (props.history) {
            props.history.goBack();
        }
    };

    const exampleTable = [
        {
            exampleHeading: "E.g. 1: You join 1 contest for NZ vs WI",
            data: [
                {
                    contestName: "contest 1",
                    DBBalance: `${Utilities.getMasterData().currency_code}100`,
                    entry: `${Utilities.getMasterData().currency_code}200`,
                    DBUsed: `${Utilities.getMasterData().currency_code}25 (${Utilities.getMasterData().currency_code}25 > 10% of ${Utilities.getMasterData().currency_code}200)`,
                }
            ]
        },
        {
            exampleHeading: "E.g. 2: You join 2 contest for IND vs AUS",
            data: [
                {
                    contestName: "contest 1",
                    DBBalance: `${Utilities.getMasterData().currency_code}0`,
                    entry: `${Utilities.getMasterData().currency_code}50`,
                    DBUsed: `${Utilities.getMasterData().currency_code}0`,
                },
                {
                    contestName: "contest 2",
                    DBBalance: `${Utilities.getMasterData().currency_code}100`,
                    entry: `${Utilities.getMasterData().currency_code}100`,
                    DBUsed: `${Utilities.getMasterData().currency_code}25 (${Utilities.getMasterData().currency_code}25 > 10% of ${Utilities.getMasterData().currency_code}150)`,
                }
            ]
        }
    ]

    return (
        <>
            <div className={`web-container two-column-row bg-white ${isResponsiveModule(1)}`}>
                {isResponsiveModule(1) && (
                    <div className={`desk-page-heading ${isResponsiveModule(1)} `}>
                        <h1>
                            <span className="btnback-pre" onClick={goBackPrevious}>
                                <Trans>Back</Trans>
                            </span>
                            <Trans>Staggered Discount Bonus</Trans>
                        </h1>
                    </div>
                )}
                <div className="web-column-md">
                    <div className="content-dtmain staggered-discount-bonus">
                        {isLoading && <CustomLoader />}
                        <Helmet titleTemplate={`${MetaData.template} | %s`}>
                            <title>{MetaData.StaggeredDiscountBonus.title}</title>
                            <meta name="description" content={MetaData.StaggeredDiscountBonus.description} />
                            <meta name="keywords" content={MetaData.StaggeredDiscountBonus.keywords}></meta>
                        </Helmet>
                        <CustomHeader {...props} HeaderOption={HeaderOption} />
                        <div className="discount-bonus-header" />
                        <div className='discount-bonus-body'>
                            <div className='discount-bonus-question-container'>
                                <div className='question-view'>
                                    <Trans>What is a Discount Bonus?</Trans>
                                </div>
                                <div className='answer-view'>
                                    <Trans>Get to use your DB to avail discount (to the extent of ₹25 or 10% (whichever is higher)) on the total contest entry amount i.e. the total amount you pay to join contests in a match.</Trans>
                                </div>
                                <div className='answer-view'>
                                    <Trans>Let’s take two examples:</Trans>
                                </div>
                            </div>
                            {exampleTable && exampleTable.length > 0 && exampleTable.map((item, idx) => {
                                return (
                                    <div className='example-container' key={idx}>
                                        <div className='example-heading'>{item.exampleHeading}</div>
                                        <Table className="example-table">
                                            <thead>
                                                <tr>
                                                    <th className="table-heading">Contests Joined</th>
                                                    <th className="table-heading">DB Balance</th>
                                                    <th className="table-heading">Entry</th>
                                                    <th className="table-heading">DB Used</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {item.data && item.data.length > 0 && item.data.map((obj, index) => {
                                                    return (
                                                        <tr key={index}>
                                                            <td className="table-td">{obj.contestName}</td>
                                                            <td className="table-td">{obj.DBBalance}</td>
                                                            <td className="table-td">{obj.entry}</td>
                                                            <td className="table-td">{obj.DBUsed}</td>
                                                        </tr>
                                                    )
                                                })
                                                }
                                            </tbody>
                                        </Table>
                                    </div>
                                )
                            })
                            }

                            <div className='rules-remember-container'>
                                <div className='rules-remember-heading'>
                                    Rules to Remember
                                </div>
                                <ul>
                                    <li>Expires in 14 days from the date of issues</li>
                                    <li>Discount Bonus can be availed only to claim discount while joining public contests</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default StaggeredDiscountBonus;
