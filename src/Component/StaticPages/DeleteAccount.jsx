import React from 'react';
import  { AppLabels } from "../../helper/AppLabels";
import CustomHeader from '../../components/CustomHeader';
import { getStaticPageData } from '../../WSHelper/WSCallings';
import MetaComponent from '../MetaComponent';
import { DARK_THEME_ENABLE } from '../../helper/Constants';
import { Utilities, isResponsiveModule } from '../../Utilities/Utilities';
import SanitizeInnerHTML from 'SanitizeInnerHTML';

export default class DeleteAccount extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            pageData: {"page_title":AppLabels.DELETE_ACCOUNT,"page_content":""},
            is_visible: false
        }
    }
    componentDidMount() {
        var scrollComponent = this;
        document.addEventListener("scroll", function(e) {
            scrollComponent.toggleVisibility();
        });
        Utilities.setScreenName('deleteaccount')
        
        this.getPageContentData();        
    }

    toggleVisibility() {
        if (window.pageYOffset > 200) {
          this.setState({
            is_visible: true
          });
        } else {
          this.setState({
            is_visible: false
          });
        }
    }
    scrollToTop() {
        window.scrollTo({
          top: 0,
          behavior: "smooth"
        });
    }

    getPageContentData=async()=> {
        var page_alias = "delete_account";
        let param = {
            "page_alias": page_alias
        }
        
        var api_response_data = await getStaticPageData(param);
        if(api_response_data){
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
            isPrimary: DARK_THEME_ENABLE ? false : true
        }

        return (
                    <div className={`web-container static-page-wrap ${isResponsiveModule(1)}`}>
                        { isResponsiveModule(1) && <div className={`desk-page-heading ${isResponsiveModule(1)}`}>
                            <h1 className='reduced-gap'>
                                {AppLabels.DELETE_ACCOUNT}
                            </h1>
                        </div>}
                          <MetaComponent page="deleteaccount"/> 
                          <CustomHeader {...this.props} HeaderOption={HeaderOption} />
                        
                        <div className="static-page">   
                        {
                            this.state.is_visible &&
                            <a className="fixed-scroll" href onClick={() => this.scrollToTop()}>
                                <i className="icon-left-arrow"></i>   
                            </a>
                        }
                            <div className="page-body">                            
                                <SanitizeInnerHTML {...{ __html: this.state.pageData.page_content }} />
                            </div>
                        </div>
                    </div>
        )
    }
}