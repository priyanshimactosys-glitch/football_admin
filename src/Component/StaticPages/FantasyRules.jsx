import React from 'react';
import { Tabs, Tab} from 'react-bootstrap';
import { AL, AppLabels } from "../../helper/AppLabels";
import { Helmet } from "react-helmet";
import MetaData from "../../helper/MetaData";
import { Utilities, _Map, _isEmpty, _isNull, isResponsiveModule } from "../../Utilities/Utilities";
import CustomHeader from '../../components/CustomHeader';
import { SportsIDs } from "../../JsonFiles";
import { AppSelectedSport, DARK_THEME_ENABLE } from '../../helper/Constants';
import { getRulePageData } from '../../WSHelper/WSCallings';
import { Trans } from 'react-i18next';
import ls from 'local-storage';
export default class FantasyRules extends React.Component {
    constructor(props) {
        super(props);
        this.handleSelect = this.handleSelect.bind(this);
        this.state = {
            pageData: {
                "page_title": (localStorage.getItem('i18nextLng') == 'es') ? AppLabels.FANTASY + ' ' +
                    AppLabels.RULES : AppLabels.FANTASY + ' ' +
                AppLabels.RULES
            },
            key: 1,
            rulesAndScoringArray: '',
            rulesAndScoringArrayTest: '',
            rulesAndScoringArrayT20: '',
            rulesAndScoringArrayT10: '',
            rulesAndScoringArrayODI: '',
            SLIST: [],
            sports_id: AppSelectedSport,
            isLoading: true,
            windowWidth: window.innerWidth > 550 ? 550 : window.innerWidth,
        }
    }
    componentDidMount() {
        Utilities.setScreenName('rulesscoring')
        this.setData()
        window.addEventListener('resize', (event) => {
            this.setState({
                windowWidth: window.innerWidth > 550 ? 550 : window.innerWidth
            })
        });
    }
    componentWillUnmount() {
        window.removeEventListener('resize', () => { });
        ls.set("PTCSportsshow",0)
    }
    reload = (nextProps) => {
        if (window.location.pathname.includes("/fantasy-rules")) {
            this.setState({
                sports_id: ls.get("selectedSports") || nextProps.selectedSport,
            }, () => {
                this.callGET_SCORING_MASTER_DATA();
            })
        }
    }
    UNSAFE_componentWillReceiveProps(nextProps) {
        if (this.state.sports_id != nextProps.selectedSport) {
            this.reload(nextProps);
        }
    }
    callGET_SCORING_MASTER_DATA = async () => {
        let param = {
            "sports_id": this.state.sports_id
        }
        this.setState({
            isLoading: true
        })
        var api_response_data = await getRulePageData(param);
        if (api_response_data) {
            if (this.state.sports_id == SportsIDs.cricket) {
                this.setState({
                    rulesAndScoringArray: api_response_data,
                    rulesAndScoringArrayTest: api_response_data.test,
                    rulesAndScoringArrayT20: api_response_data.tt,
                    rulesAndScoringArrayT10: api_response_data.t10,
                    rulesAndScoringArrayODI: api_response_data.one_day
                })
            }
            else {
                this.setState({
                    rulesAndScoringArray: api_response_data
                })
            }
        }
        this.setState({
            isLoading: false
        })
    }
    handleSelect(key) {
        this.setState({ key });
    }
    setData = () => {
        const sports_id = Utilities.getUrlSports();
        const fantasy_list = Utilities.getMasterData().fantasy_list;
        this.setState({
            SLIST: fantasy_list || [],
            sports_id: sports_id || AppSelectedSport
        }, () => {
            this.callGET_SCORING_MASTER_DATA()
        })
    }
    onTabClick = (item) => {
        this.setState({ sports_id: item.sports_id }, () => {
            this.callGET_SCORING_MASTER_DATA()
        });
    }
    goBackPrevious = () => {
        this.props.history.goBack();
    }
    rulesAndScoringArrayMap = (data) => {
        return (
            data &&
            _Map(data, (item, idx) => {
                return (
                    <React.Fragment key={item.name}>
                        <div className='scr-separate-box'>
                            <div className="type-heading">{item.name.toLowerCase()}</div>
                            <ul className="scoring-chart">
                                {
                                    item.rules &&
                                    _Map(item.rules, (scoring, idx) => {
                                        return (
                                            <li key={scoring.master_scoring_id}>
                                                <div className="display-table">
                                                    <div className="text-block">{scoring.score_position}</div>
                                                    <div className={`value-block ${scoring.score_points < 0 ? "negative-score" : ""}`}><i className='pts-plus'>+</i>{scoring.score_points} <i className='pts'>{AL.PTS}</i> </div>
                                                </div>
                                            </li>
                                        );
                                    })
                                }
                            </ul>
                        </div>
                    </React.Fragment>
                );
            }))
    }
    render() {
        const { isLoading } = this.state
        const HeaderOption = {
            back: this.props.history.length > 1,
            filter: false,
            title: this.state.pageData.page_title,
            isPrimary: DARK_THEME_ENABLE ? false : true,
            PTCIcon: true
        }
        return (
            <div className={`web-container static-page web-container-fixed rules-scoring-static-page two-column-row ${isResponsiveModule(1)}`}>
                <Helmet titleTemplate={`${MetaData.template} | %s`}>
                    <title>{MetaData.rulesscoring.title}</title>
                    <meta name="description" content={MetaData.rulesscoring.description} />
                    <meta name="keywords" content={MetaData.rulesscoring.keywords}></meta>
                </Helmet>
                <CustomHeader {...this.props} HeaderOption={HeaderOption} />
                {isResponsiveModule(1) && <div className={`desk-page-heading ${isResponsiveModule(1)}`}>
                    <h1>
                        <span className='btn btn-back-link btn-previous-posi' onClick={this.goBackPrevious}>
                            <i className='icon-left-arrow' />
                        </span>
                        <Trans>Fantasy Rules</Trans>
                    </h1>
                </div>}
                <div className="content-dtmain rules-scoring-cnt">
                    <div className={"page-body rules-scoring-body" + (this.state.sports_id != SportsIDs.cricket ? ' p25' : '')}>
                        {!this.props.location.state && !isLoading && this.state.sports_id == SportsIDs.cricket &&
                            <>
                                <Tabs
                                    activeKey={this.state.key}
                                    onSelect={this.handleSelect}
                                    id="controlled-tab-example" className="custom-nav-tabs"
                                >
                                    <Tab eventKey={1} title={AppLabels.TEST}>
                                        {this.rulesAndScoringArrayMap(this.state.rulesAndScoringArrayTest)}
                                    </Tab>
                                    <Tab eventKey={2} title={AppLabels.ODI}>
                                        {this.rulesAndScoringArrayMap(this.state.rulesAndScoringArrayODI)}
                                    </Tab>
                                    <Tab eventKey={3} title={AppLabels.T20}>
                                        {this.rulesAndScoringArrayMap(this.state.rulesAndScoringArrayT20)}
                                    </Tab>
                                    <Tab eventKey={4} title={'T10'}>
                                        {this.rulesAndScoringArrayMap(this.state.rulesAndScoringArrayT10)}
                                    </Tab>
                                </Tabs>
                            </>
                        }
                        {
                            this.props.location.state && this.props.location.state.formatType && !isLoading && this.state.sports_id == SportsIDs.cricket &&
                            <>
                                {
                                    this.props.location.state.formatType == "1" ?
                                        this.rulesAndScoringArrayMap(this.state.rulesAndScoringArrayODI)
                                        :
                                        this.props.location.state.formatType == "2" ?
                                            this.rulesAndScoringArrayMap(this.state.rulesAndScoringArrayTest)
                                            :
                                            this.props.location.state.formatType == "3" ?
                                                this.rulesAndScoringArrayMap(this.state.rulesAndScoringArrayT20)
                                                :
                                                this.props.location.state.formatType == "4" ?
                                                    this.rulesAndScoringArrayMap(this.state.rulesAndScoringArrayT10)
                                                    : ''
                                }
                            </>
                        }
                        {!isLoading && this.state.sports_id != SportsIDs.cricket &&
                            <React.Fragment>
                                {_isEmpty(this.state.rulesAndScoringArray) &&
                                    <div className="text-center">{AppLabels.NO_SCORING_RULES}</div>
                                }
                                {
                                    _Map(this.state.rulesAndScoringArray && this.state.rulesAndScoringArray.length > 0 && this.state.rulesAndScoringArray, (list, idx) => {
                                        return (
                                            <>
                                                <div className='scr-separate-box'>
                                                    <div className="type-heading">{list.name.toLowerCase()}</div>
                                                    <ul className="scoring-chart">
                                                        {
                                                            _Map(list.rules, (item) => {
                                                                return (
                                                                    <li key={item.master_scoring_id}>
                                                                        <div className="display-table">
                                                                            <div className="text-block">{item.score_position}</div>
                                                                            <div className={`value-block ${item.score_points < 0 ? "negative-score" : ""}`}><i className='pts-plus'>+</i>{item.score_points}<i className='pts'>{AL.PTS}</i></div>
                                                                        </div>
                                                                    </li>
                                                                );
                                                            })
                                                        }
                                                    </ul>
                                                </div>
                                            </>
                                        )
                                    })
                                }
                            </React.Fragment>
                        }
                    </div>
                </div>
            </div>
        )
    }
}