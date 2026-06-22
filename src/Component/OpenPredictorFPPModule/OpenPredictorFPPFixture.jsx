import React, { Component } from 'react';
import { NavItem } from 'react-bootstrap';
class OpenPredictorFPPFixture extends Component {
    constructor(props) {
        super(props)
        this.state = {
            isActive: this.props.isActive || false,
            isMyContest: this.props.isMyContest || false,
            isLive: false
        }
    }
    UNSAFE_componentWillReceiveProps(nextProps) {
        if (nextProps.isActive != this.props.isActive) {
            this.setState({
                isActive: nextProps.isActive
            })
        }
    }

    timerCallback = () => {
        this.setState({
            isLive: true
        })
    }

    onSelect = (e) => {
        if (e) {
            e.stopPropagation();
            e.preventDefault();
        }
        const { item, onSelect } = this.props;
        if (this.state.isActive) {
            if (!this.state.isMyContest) {
                onSelect('')
            }
        } else {
            onSelect(item)
        }

    }

    render() {
        const { item } = this.props;
        const { isActive } = this.state;
        return (
                    <NavItem key={item.season_game_uid}
                        onClick={this.onSelect} eventKey={item.season_game_uid}
                        className={(isActive ? ' active' : '')}>
                        <span>
                            {item.name || item.category_name}
                        </span>
                    </NavItem>
        )
    }
}

export default OpenPredictorFPPFixture;