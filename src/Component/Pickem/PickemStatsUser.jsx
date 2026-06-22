import React from 'react';
import { Row, Col } from 'react-bootstrap';
import { MyContext } from '../../InitialSetup/MyProvider';
import { Helmet } from "react-helmet";
import MetaData from "../../helper/MetaData";
import CustomHeader from '../../components/CustomHeader';
import { DARK_THEME_ENABLE } from '../../helper/Constants';
import { Utilities } from '../../Utilities/Utilities';

export default class PickemStatsUser extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            isLoaderShow: false,
            isLoadMoreLoaderShow: false,
            hasMore: true            
        }
        this.headerRef = React.createRef();
    }
    goBack() {
        this.props.history.goBack();
    }
    UNSAFE_componentWillMount(){
        Utilities.setScreenName('leaderboard')
    }
    render() {
        const HeaderOption = {
            back: true,
            notification: true,
            title: "Maria Gonzalez",
            hideShadow: true,
            isPrimary: DARK_THEME_ENABLE ? false : true
        }
        const {  } = this.state
        return (
            <MyContext.Consumer>
                {(context) => (
                    <div className="web-container">
                        <Helmet titleTemplate={`${MetaData.template} | %s`}>
                            <title>{MetaData.leaderboard.title}</title>
                            <meta name="description" content={MetaData.leaderboard.description} />
                            <meta name="keywords" content={MetaData.leaderboard.keywords}></meta>
                        </Helmet>
                        <CustomHeader
                            ref={(ref) => this.headerRef = ref}
                            HeaderOption={HeaderOption}
                            {...this.props} />
                        <Row>
                            <Col sm={12}>

                                <div className="leaderboard-wrapper pickem-leaderbord dashboard-container without-sports-tab ">
                                    <div className="stats-header">
                                        <div  className="stats-header-item">
                                            <h4>80</h4>
                                            <div className="stats-info">
                                                <span>This Month’s Rank</span>
                                                <span>80.0 Pts</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="stats-sub-header">Picks of this week</div>
                                    

                                </div>
                            </Col>
                        </Row>

                        
                    </div>
                )}
            </MyContext.Consumer>
        )
    }
}
