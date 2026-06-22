import React, { Component } from 'react';
import { _Map } from '../Utilities/Utilities';
import ScheduleComponent from './ScheduleComponent';

class FixtureDetail extends Component {
    constructor(props) {
        super(props)
        this.state = {
            TData: [],
            matchList: []
        }
    }

    componentDidMount() {
        this.setState({
            TData: this.props.data,
            matchList: this.props.data.match_list
        })
    }


   
    groupData = (data) => {
        let result = data.reduce((groups, match) => {
            const date = match.season_scheduled_date.split(' ')[0];
            if (!groups[date]) {
                groups[date] = [];
            }
            groups[date].push(match);
            return groups;
        }, {});

        return result;
    }

    getGroupArray = (match_list) => {
        let groups = this.groupData(match_list);
        let groupArrays = Object.keys(groups).map((date) => {
            return {
                date,
                matches: groups[date]
            };
        });
        return groupArrays;
    }

    renderItem = (obj) => {
        return <ScheduleComponent key={obj.season_game_uid} item={obj} date={obj.date} />
    }


    render() {
        let matchList = this.props.LobyyData.match_list ? this.getGroupArray(this.props.LobyyData.match_list) : [];
        return (
           <React.Fragment>
               {
                   _Map(matchList, (obj) => {
                       return this.renderItem(obj)
                   })

               }
           </React.Fragment>
        )
    }
}

export default FixtureDetail;
