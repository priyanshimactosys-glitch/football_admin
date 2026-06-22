import React from 'react';
import { Helmet } from "react-helmet";
import { getStaticPageData } from '../../WSHelper/WSCallings';
import MetaData from "../../helper/MetaData";
import CustomHeader from '../../components/CustomHeader';
import  { AppLabels } from "../../helper/AppLabels";
import { DARK_THEME_ENABLE } from '../../helper/Constants';
import { Utilities, isResponsiveModule } from '../../Utilities/Utilities';
import SanitizeInnerHTML from 'SanitizeInnerHTML';


export default class Legality extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            pageData: { "page_title": AppLabels.LEGALITY, "page_content": "" },
            pageTitle: ''
        }
    }
    componentDidMount() {
        Utilities.setScreenName('ContactUs')
        this.getPageContentData();
    }

    getPageContentData=async()=> {
        var page_alias = "legality";
        let param = {
            "page_alias": page_alias
        }
        
        var api_response_data = await getStaticPageData(param);
        if(api_response_data){
            this.setState({
                pageData: api_response_data,
                pageTitle: api_response_data.page_title
            })
        }
    }
    render() {
        const HeaderOption = {
            back: this.props.history.length > 1,
            filter: false,
            title: this.state.pageTitle ? this.state.pageTitle : AppLabels.LEGALITY,
            hideShadow: true,
            isPrimary: DARK_THEME_ENABLE ? false : true
        }

        return (
                    <div className={`web-container static-page-wrap ${isResponsiveModule(1)}`}>
                        { isResponsiveModule(1) && <div className={`desk-page-heading ${isResponsiveModule(1)}`}>
                            <h1 className='reduced-gap'>
                                {AppLabels.LEGALITY}
                            </h1>
                        </div>}

                        <Helmet titleTemplate={`${MetaData.template} | %s`}>
                            <title>{MetaData.termsconditions.title}</title>
                            <meta name="description" content={MetaData.termsconditions.description} />
                            <meta name="keywords" content={MetaData.termsconditions.keywords}></meta>
                        </Helmet>
                        <CustomHeader {...this.props} HeaderOption={HeaderOption} />
                        <div className="static-page">
                            <div className="page-body">
                                <SanitizeInnerHTML {...{ __html: this.state.pageData.page_content }} />
                            </div>
                        </div>
                    </div>
        )
    }
}
