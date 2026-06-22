import React, { Component } from "react";
import Highcharts from 'highcharts'
import HighchartsReact from 'highcharts-react-official'
import _ from 'lodash';
import * as WSC from "WSHelper/WSConstants";
import { GET_GRAPH_DATA } from "WSHelper/WSCallings";
import { getCSSVariable, hexToRgba, isResponsiveModule, Utilities } from "Utilities/Utilities";
import { Trans } from "react-i18next";
import moment from 'moment-timezone';
import { Images } from "OpinionTrade/Lib";
import { AL, AppLabels } from "helper/AppLabels";
import LazyImage from "LazyImage";
class EventGraph extends Component {
    constructor(props) {
        super(props)
        this.state = {
            TeamGraphSeries: [],
            TeamGraphCategories: [],
            statusData: {},
            filtertype: 1,
            statusType: 1,
            status: '',
            firstTime: true,
            selectedHr: 'All',
            hrMenus: ['All', '30 m', '2 hr', '4 hr'],
            gridStatus: true
        }
    }
    isFilterVisible = (filter) => {
        const toDate = new Date();
        let fromDate = new Date(toDate);
        switch (filter) {
            case 2:
                fromDate.setMinutes(fromDate.getMinutes() - 30);
                break;
            case 3:
                fromDate.setHours(fromDate.getHours() - 2);
                break;
            case 4:
                fromDate.setHours(fromDate.getHours() - 4);
                break;
            default:
                break;
        }
        if (filter != 1) {
            const addedDate = this.convertToLocalTime(this.props.QuestionData.added_date);
            if (addedDate < fromDate) {
                return true;
            } else if (addedDate > fromDate) {
                return false;
            }
        }
        else {
            return true;
        }
    }
    componentDidMount() {
        Highcharts.setOptions({
            time: {
                useUTC: false // This ensures it uses the local timezone
            }
        });
        let val = (Number(this.getOptions1(this.props.QuestionData,'val'))) * 10;
        this.setState({ status: val.toFixed(2), firstTime: false })

        this.getGraphData(1, 1);
    }
    CoinUserGraphToggle = () => {
        this.setState({
            ShowCoinUserGraph: !this.state.ShowCoinUserGraph
        });
    }
    convertToLocalTime = (utcTime, timeZone) => {
        const utcDate = new Date(utcTime); // UTC time
        const localDate = new Date(utcDate.getTime() + utcDate.getTimezoneOffset() * 60000 * -1); // Adjust for local timezone
        return localDate;
    };
    // Function to convert UTC time to local time in specified timezone
    getDatesOnly = (utcTime, timeZone) => {
        return moment(utcTime).format('YYYY-MM-DD');
    };
    getGraphData = (filter, status) => {
        this.setState({ statusType: status, filtertype: filter })
        const toDate = new Date();
        let fromDate = new Date(toDate);
        switch (filter) {
            case 1:
                fromDate = this.props.QuestionData.added_date
                break;
            case 2:
                fromDate.setMinutes(fromDate.getMinutes() - 30);
                break;
            case 3:
                fromDate.setHours(fromDate.getHours() - 2);
                break;
            case 4:
                fromDate.setHours(fromDate.getHours() - 4);
                break;
            default:
                break;
        }
        if (filter != 1) {
            const addedDate = this.convertToLocalTime(this.props.QuestionData.added_date);
            if (addedDate < fromDate) {

            } else if (addedDate > fromDate) {
            }
        }
        let param = {
            "answer": status,
            "type": filter,
            "event_id": this.props.data,
            "start_date": fromDate ? filter == '1' ? fromDate : Utilities.getLocalToUtc(fromDate, 'YYYY-MM-DD hh:mm:00') : '',
            "end_date": filter == '1' ? this.props.scheduledDate : toDate ? Utilities.getLocalToUtc(toDate, 'YYYY-MM-DD hh:mm:59') : ''
        }

        GET_GRAPH_DATA(param).then(ResponseJson => {
            if (ResponseJson.response_code == WSC.successCode) {

                //// 
                // this.setState({ statusData: ResponseData.total_count, TeamGraphCategories: ResponseData.prbty_graph, })
                // let percentages = [];
                // ResponseData.prbty_graph.map((item, index) => {
                //     percentages.push(Number(status == 1 ? item.opt1 : item.opt2) * 10)
                // })
                // let timeZone = Utilities.getMasterData().timezone.value || Utilities.getMasterData().timezone;
                // let addedDates = ResponseData.prbty_graph.map(item => this.convertToLocalTime(item.added_date, timeZone));
                // const firstTimestamp = addedDates.length > 0 ? this.getDatesOnly(addedDates[0]) : '';
                // const lastTimestamp = addedDates.length > 0 ? this.getDatesOnly(addedDates[addedDates.length - 1]) : '';
                ////
                const outComesData = JSON.parse(this.props.QuestionData.outcomes)
                let ResponseData = ResponseJson.data.length == 0?[{added_date: this.props.QuestionData.created_date,opt1: outComesData["1"].val,opt2: outComesData["2"].val},{added_date: moment(new Date().toISOString()).format('YYYY-MM-DD HH:mm:ss'),opt1: outComesData["1"].val,opt2: outComesData["2"].val}]:ResponseJson.data
                this.setState({ statusData: ResponseData.length, TeamGraphCategories: ResponseData, })
                let percentages = [];
                ResponseData.map((item, index) => {
                    percentages.push(Number(status == 1 ? item.opt1 : item.opt2) * 10)
                })
                let timeZone = Utilities.getMasterData().timezone.value || Utilities.getMasterData().timezone;
                let addedDates = ResponseData.map(item => this.convertToLocalTime(item.added_date, timeZone));
                if (percentages.length == 1) {
                    percentages.splice(0, 0, 0)
                    addedDates.splice(0, 0, this.convertToLocalTime(fromDate, timeZone));
                }
                if (this.state.firstTime) {
                    let val = (Number(this.getOptions1(this.props.QuestionData,'val'))) * 10;
                    this.setState({ status: val.toFixed(2), firstTime: false })
                }
                const firstTimestamp = addedDates.length > 0 ? this.getDatesOnly(addedDates[0]) : '';
                const lastTimestamp = addedDates.length > 0 ? this.getDatesOnly(addedDates[addedDates.length - 1]) : '';
                const isSingleDay = firstTimestamp == lastTimestamp;
                const filtertype = this.state.filtertype;
                const primaryColor =  getCSSVariable('--primary-color')
                this.setState({
                    CoinVsUsersGraph: {
                        chart: {
                            styledMode: false,
                            backgroundColor: '#ffffff',
                            type: 'areaspline',
                            spacing: [10, 10, 15, 10],
                            marginLeft: 25
                        },
                        title: {
                            text: '',
                        },
                        xAxis: {
                            type: "datetime",
                            categories:addedDates,
                            tickAmount: 5, // Show approx 5 date ticks
                            labels: {
                                rotation: 0,
                                overflow: 'justify',
                                step: 1,
                                style: {
                                    whiteSpace: 'nowrap',
                                    fontSize: '12px',
                                    color: '#808080',
                                },
                                formatter: function () {
                                    return Highcharts.dateFormat(filtertype == 1 ? "%e %b" : "%H:%M", this.value);
                                },
                            },
                            tickPositioner: function () {
                                const positions = [];
                                const total = this.categories.length;
                                const interval = Math.max(1, Math.floor(total / 5));
                                for (let i = 0; i < total; i += interval) {
                                positions.push(i);
                                }
                                return positions;
                            },
                        },
                        yAxis: [
                            {
                                visible: false,
                            },
                            {
                                min: 0,
                                max: 100,
                                tickInterval: 25,
                                opposite: true,
                                labels: {
                                    formatter: function () {
                                        return this.value + '%';
                                    },
                                    style: {
                                        fontSize: '12px',
                                        color: '#808080',
                                    },
                                },
                                gridLineColor: '#f0f0f0',
                                gridLineWidth: 1,
                                title: { text: '' },
                            }
                        ],
                        tooltip: {
                            shared: true,
                            backgroundColor: '#ffffff',
                            borderColor: this.state.statusType == '1' ? primaryColor : '#EF4048',
                            borderRadius: 5,
                            shadow: true,
                            formatter: function () {
                                return `${Highcharts.dateFormat(isSingleDay ? "%H:%M" : "%e %b %H:%M", this.x)} <br> <b>${AppLabels.Probability+' ' + this.y + '%'}<b>`;
                            },
                            style: {
                                color: '#000000',
                                fontSize: '12px',
                            },
                            valueSuffix: '%',
                        },
                        plotOptions: {
                            areaspline: {
                                fillOpacity: 0.1,
                                lineColor: this.state.statusType == '1' ? primaryColor : '#EF4048',
                                lineWidth: 2,
                                marker: {
                                    enabled: false,
                                    radius: 3,
                                },
                            },
                            series: {
                                pointStart: 0,
                                pointInterval: 1,
                            },
                        },
                        series: [{
                            data: percentages.map(value => parseFloat(value.toFixed(2))),
                            name: AppLabels.Probability,
                            color: this.state.statusType == '1' ? primaryColor : '#EF4048',
                            fillColor: {
                                linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 },
                                stops: [
                                     [0, this.state.statusType == '1' ? hexToRgba(primaryColor,0.3) : 'rgba(250,112,131,0.3)'],
                                    [1, 'rgba(255,255,255,0)']
                                ]
                            },
                            yAxis: 1,
                            enableMouseTracking: true,
                            showInLegend: false,
                            pointPlacement: 'on',
                            marker: {
                                enabled: addedDates.length == 1, // Ensures points are visible
                                radius: 5 // Adjusts the size of the points
                            }
                        }],
                        credits: {
                            enabled: false,
                        },
                    }
                })
            }
        }).catch(error => {
            console.error(error);
        })
    }
    onFilterBtnClick(rSelected, index) {
        let status = this.state.statusType
        this.setState({ filtertype: rSelected, selectedHr: this.state.hrMenus[index] }, () => {
            this.getGraphData(rSelected, status);
        }
        );
    }
     getOptions1 = (data, key) => {
            if (!data.outcomes)
            return '--'
            const outcomes = JSON.parse(data.outcomes);
            if (outcomes[1]) {
            return outcomes[1][key];
            }
      }

     getOptions2 = (data, key) => {
            if (!data.outcomes)
            return '--'
            const outcomes = JSON.parse(data.outcomes);
            if (outcomes[2]) {
            return outcomes[2][key];
            }
      }
    onStatusClick = (status) => {
        let val = status == 1 ? ((this.getOptions1(this.props.QuestionData,'val') * 10)) : ((this.getOptions2(this.props.QuestionData,'val') * 10));
        this.setState({ statusType: status, status: val.toFixed(2) })
        this.getGraphData(this.state.filtertype, status);
    }
    render() {
        let { CoinVsUsersGraph, status, TeamGraphCategories } = this.state
        return (
            <React.Fragment>
                <div className={`pre-graph ${isResponsiveModule(1) ? "" : "m-l-0"}`}>
                    <div className="graph-box">
                        <div className="distributed-box">
                            <div className="custom-graph">
                                <div className="cts-top-row">
                                    <div className={`${this.state.statusType == 1 ? 'yes-colors' : 'no-colors'}`}>
                                        {this.state.statusType == 1 ?
                                            <span className={`status-btn-new`} onClick={() => this.onStatusClick(2)}><LazyImage alt="" src={Images.YES_IMG} /></span>
                                            :
                                            <span className={`status-btn-new no`} onClick={() => this.onStatusClick(1)}><LazyImage alt="" src={Images.NO_IMG} /></span>
                                        }
                                        <div className="col-guide">
                                            <span className='timeline-txt'>{this.state.statusType == 1 ? <span><Trans>Yes</Trans></span> : <span><Trans>No</Trans></span>}</span>
                                            <span className={this.state.statusType == 1 ? 'blue-cl' : 'red-cl'}>{parseInt(status) ? (parseInt(status) == 0 ? (this.state.statusType == 1 ? '>99' : '<1') : parseInt(status).toFixed(0)) : (this.state.statusType == 1 ? '>99' : '<1')}% {AppLabels.Probability}</span>
                                        </div>
                                    </div>
                                    <div className="col-times">
                                        {this.isFilterVisible(2) &&
                                            <div className={`${this.state.filtertype == 2 ? `active-block${this.state.statusType == 2?"-no":''}` : ''}`} eventKey="3" onClick={(e) => this.onFilterBtnClick(2, 1)}>
                                                30 m
                                            </div>}
                                        {this.isFilterVisible(3) &&
                                            <div className={`${this.state.filtertype == 3 ? `active-block${this.state.statusType == 2?"-no":''}` : ''}`} eventKey="3" onClick={(e) => this.onFilterBtnClick(3, 2)}>
                                                2 hr
                                            </div>}
                                        {this.isFilterVisible(4) &&
                                            <div className={`${this.state.filtertype == 4 ? `active-block${this.state.statusType == 2?"-no":''}` : ''}`} eventKey="3" onClick={(e) => this.onFilterBtnClick(4, 3)}>
                                                4 hr
                                            </div>}
                                        <div className={`${this.state.filtertype == 1 ? `active-block${this.state.statusType == 2?"-no":''}` : ''}`} eventKey="3" onClick={(e) => this.onFilterBtnClick(1, 0)}>
                                            {<Trans>All</Trans>}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="graph-p-box">
                                {TeamGraphCategories.length > 0 ?
                                    <HighchartsReact
                                        highcharts={Highcharts}
                                        options={CoinVsUsersGraph}
                                        containerProps={{ style: { height: 300 } }}
                                    />
                                    :
                                    <div className="nodata-container" >
                                        {AL.NO_TRANSACTION_DATA}
                                    </div>
                                }
                                <div className="discover-box">
                                    <span className="title-txt">{AppLabels.DISCOVER_EVENT_MILESTONES}</span>
                                    <span className="sub-title-txt">{AppLabels.TAP_THE_POINTS_ON_THE_GRAPH}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </React.Fragment>
        )
    }
}
export default EventGraph;
