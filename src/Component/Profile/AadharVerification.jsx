import React from 'react'
import  { AppLabels } from '../../helper/AppLabels'
import MetaData from '../../helper/MetaData'
import { Helmet } from 'react-helmet'
import CustomLoader from '../../helper/CustomLoader'
import AadharVerificationManual from './AadharVerificationManual'
import AadharVerificationAutokyc from './AadharVerificationAutokyc'
import WSManager from '../../WSHelper/WSManager'
import { Utilities, isResponsiveModule } from '../../Utilities/Utilities'
import * as Constants from "../../helper/Constants";
import CustomHeader from '../../components/CustomHeader'
import { Trans } from 'react-i18next'

export default class AadharVerification extends React.Component {
    constructor(props) {
        super(props)
        const adr_mode = Utilities.getMasterData().adr_mode
        this.state = {
            manualVerification: adr_mode == 1 ? false : true
        }
    }
    toggleView = () => {
        this.setState({
            manualVerification: !this.state.manualVerification
        })
    }

    backAction = () => {
        const { history } = this.props
        const { manualVerification } = this.state
        if (manualVerification) {
            this.toggleView()
        } else {
            history.goBack()
        }

    }
    goBackPrevious=()=>{
        this.props.history.goBack();
    }
    render() {
        const HeaderOption = {
            back: true,
            notification: false,
            hideShadow: true,
            title: WSManager.getProfile().aadhar_status == "1" ? AppLabels.AADHAR + " " + AppLabels.DETAILS : AppLabels.AadharVerification,
            fromProfile: true,
            isPrimary: Constants.DARK_THEME_ENABLE ? false : true
        }
        const { history } = this.props
        const { manualVerification } = this.state
        const AadhaarProps = {
            ...this.props,
            toggleView: this.toggleView
        }

        return (
            <div className={`web-container verify-account-white two-column-row ${isResponsiveModule(1)} `}>
                    { isResponsiveModule(1) && <div className={`desk-page-heading ${isResponsiveModule(1)}`}>
                        <h1>
                            <span className="btnback-pre" onClick={this.goBackPrevious}>
                            <Trans>Back</Trans>
                            </span>
                            {WSManager.getProfile().aadhar_status == "1" ? AppLabels.AADHAR + " " + AppLabels.DETAILS : AppLabels.AadharVerification}
                        </h1>
                    </div>}
                    <div className="web-column-md">
                {this.state.isLoading && <CustomLoader />}
                <Helmet titleTemplate={`${MetaData.template} | %s`}>
                    <title>{MetaData.aadhaar.title}</title>
                    <meta
                        name="description"
                        content={MetaData.aadhaar.description}
                    />
                    <meta
                        name="keywords"
                        content={MetaData.aadhaar.keywords}
                    ></meta>
                </Helmet>
                <CustomHeader {...this.props} HeaderOption={HeaderOption} />
                <div className="content-dtmain">
                

                <div className={manualVerification ? '' : 'fx-height'}>
                    {manualVerification ?
                        <AadharVerificationManual {...AadhaarProps} />
                        :
                        <AadharVerificationAutokyc {...AadhaarProps} />
                    }
                </div>
                </div>
                </div>
            </div>
        )
    }
}