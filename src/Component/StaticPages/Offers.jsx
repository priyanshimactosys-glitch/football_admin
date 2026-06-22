import React from 'react';
import CustomHeader from '../../components/CustomHeader';
import { Helmet } from "react-helmet";
import MetaData from "../../helper/MetaData";
import { getStaticPageData } from '../../WSHelper/WSCallings';
import { NoDataView } from '../../Component/CustomComponent';
import Images from '../../components/images';
import  { AL } from "../../helper/AppLabels";
import  { AppLabels } from "../../helper/AppLabels";
import * as Constants from "../../helper/Constants";
import { Utilities, isResponsiveModule } from '../../Utilities/Utilities';
import SanitizeInnerHTML from 'SanitizeInnerHTML';
export default class Offers extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            pageData: { "page_title": "Offers", "page_content": "" }
        }
    }
    componentDidMount() {
        Utilities.setScreenName('privacypolicy') 
        this.getPageContentData()
    }
    getPageContentData = async () => {
        var page_alias = "offers";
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
    render() {
        const HeaderOption = {
            back: this.props.history.length > 1,
            filter: false,
            title: this.state.pageData.page_title,
            hideShadow: true,
            isPrimary: Constants.DARK_THEME_ENABLE ? false : true
        }
        return (
                    <div className={`web-container static-page-wrap ${isResponsiveModule(1)}`}>
                        { isResponsiveModule(1) && <div className={`desk-page-heading ${isResponsiveModule(1)}`}>
                            <h1 className='reduced-gap'>
                                {AppLabels.OFFERS}
                            </h1>
                        </div>}
                        <Helmet titleTemplate={`${MetaData.template} | %s`}>
                            <title>{MetaData.offers.title}</title>
                            <meta name="description" content={MetaData.offers.description} />
                            <meta name="keywords" content={MetaData.offers.keywords}></meta>
                        </Helmet>
                        <CustomHeader {...this.props} HeaderOption={HeaderOption} />
                        <div className="static-page">
                            <div className="page-body">
                                {this.state.pageData && this.state.pageData.page_content 
                                    ?
                                    <SanitizeInnerHTML {...{ __html: this.state.pageData.page_content }} />
                                    :
                                    <NoDataView
                                        BG_IMAGE={Images.no_data_bg_image}
                                        CENTER_IMAGE={Constants.DARK_THEME_ENABLE ? Images.DT_BRAND_LOGO_FULL : Images.NO_DATA_VIEW}
                                        MESSAGE_1={AL.NO_FIXTURES_MSG1}
                                        MESSAGE_2={AL.NO_FIXTURES_MSG2}
                                        onClick_2={this.joinContest}
                                    />
                                }
                            </div>
                        </div>
                    </div>
        )
    }
}