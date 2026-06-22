import React from 'react';
import  { AppLabels } from "../../helper/AppLabels";
import CustomHeader from '../../components/CustomHeader';
import { getStaticPageData } from '../../WSHelper/WSCallings';
import MetaComponent from '../MetaComponent';
import { DARK_THEME_ENABLE } from '../../helper/Constants';
import { Utilities, isResponsiveModule } from '../../Utilities/Utilities';
import SanitizeInnerHTML from 'SanitizeInnerHTML';
export default class AboutUs extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            pageData: { "page_title": AppLabels.ABOUT_US, "page_content": "" }
        }
    }
    componentDidMount() {
        this.getPageContentData();
    }
    getPageContentData = async () => {
        var page_alias = "about";
        let param = {
            "page_alias": page_alias
        }
        var api_response_data = await getStaticPageData(param);
        if (api_response_data) {
            this.setState({
                pageData: api_response_data
            })
        }
    }
    UNSAFE_componentWillMount(){
        Utilities.setScreenName('aboutus')
    }
    render() {
        const HeaderOption = {
            back: this.props.history.length > 1,
            filter: false,
            title: this.state.pageData.page_title,
            hideShadow: true,
            isPrimary: DARK_THEME_ENABLE ? false : true
        }
        return (
            <>
            <div className={`web-container static-page-wrap ${isResponsiveModule(1)}`}>
                    { isResponsiveModule(1) && <div className={`desk-page-heading ${isResponsiveModule(1)}`}>
                        <h1 className='reduced-gap'>
                            {AppLabels.ABOUT_US}
                        </h1>
                    </div>}
                        <MetaComponent page="aboutus"/> 
                        <CustomHeader {...this.props} HeaderOption={HeaderOption} />
                        <div className="static-page">                            
                            <div className="page-body">
                                <SanitizeInnerHTML {...{ __html: this.state.pageData.page_content }} />
                            </div>
                        </div>
                    </div>
            </>
        )
    }
}