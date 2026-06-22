import React from 'react';
import  { AppLabels } from "../../helper/AppLabels";
import { Helmet } from "react-helmet";
import MetaData from "../../helper/MetaData";
import CustomHeader from '../../components/CustomHeader';
import { getStaticPageData } from '../../WSHelper/WSCallings';
import { DARK_THEME_ENABLE } from '../../helper/Constants';
import { Utilities, isResponsiveModule } from '../../Utilities/Utilities';
import SanitizeInnerHTML from 'SanitizeInnerHTML';

export default class RulesScoring extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            pageData: { "page_title": AppLabels.RULES_AND_SCORING, "page_content": "" },
            email: 'contact@abc.com',
            pageTitle: ''
        }
    }
    componentDidMount() {
        Utilities.setScreenName('rulesscoring')

        this.getPageContentData();
    }

    getPageContentData=async()=> {
        var page_alias = "rules_and_scoring";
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
            hideShadow: true,
            isPrimary: DARK_THEME_ENABLE ? false : true,
            title: this.state.pageTitle ? this.state.pageTitle : AppLabels.RULES_AND_SCORING
        }

        return (
                    <div className={`web-container static-page-wrap ${isResponsiveModule(1)}`}>
                        { isResponsiveModule(1) && <div className={`desk-page-heading ${isResponsiveModule(1)}`}>
                            <h1 className='reduced-gap'>
                                {AppLabels.RULES_SCORING}
                            </h1>
                        </div>}
                        <Helmet titleTemplate={`${MetaData.template} | %s`}>
                            <title>{MetaData.rulesscoring.title}</title>
                            <meta name="description" content={MetaData.rulesscoring.description} />
                            <meta name="keywords" content={MetaData.rulesscoring.keywords}></meta>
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