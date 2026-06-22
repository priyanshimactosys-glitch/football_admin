/* eslint-disable eqeqeq */
import React from 'react';
import { Row, Col } from 'react-bootstrap';
import { AppLabels } from "../../helper/AppLabels";
import * as Constants from "../../helper/Constants";
import PhoneInput from 'react-phone-input-2'
import { Utilities, _isEmpty } from 'Utilities/Utilities';


export default class CustomPhoneInput extends React.Component {
    constructor(props, context) {
        super(props, context);
        this.state = {
            inputFocus: false,
            value: '',
            data: '',
            countryDetails: {},
            SingleCountry: false
        };
    }

    onFocusChange = (focus) => {
        this.setState({
            inputFocus: focus
        })
    }

    onChange = (value) => {
        const { countryDetails } = this.state
        if (!value) return;
        let _value = `${value}`
        if(!value.startsWith('+')) {
            _value = `+${value}`
        }
        this.props.handleOnChange(_value, { ...countryDetails, countryCode: countryDetails.countryCode.toLowerCase() });
    }

    componentDidMount() {
        const { login_data } = Utilities.getMasterData()
        const loginData = login_data.split('_');
        this.setState({
            SingleCountry: Number(loginData[0]),
            countryDetails: {
                "name": "India",
                "dialCode": loginData[1],
                "countryCode": loginData[2].toUpperCase(),
            }
        });
    }


    render() {
        let defCode = Constants.DEFAULT_COUNTRY_CODE.length > 1 ? ('+' + Constants.DEFAULT_COUNTRY_CODE) : ('+ ' + Constants.DEFAULT_COUNTRY_CODE)
        let phoneValue = this.props.phone ? this.props.phone : defCode
        let { propsData } = this.props
        const { countryDetails, SingleCountry } = this.state
        return (
            <div className={"phone-input-section" + (this.props.isFormLeft ? ' phone-input-from-left' : '') + (this.state.inputFocus ? ' phone-input-focus' : '')}>
                {this.props.isFormLeft &&
                    <Row>
                        <Col xs={12}>
                            <div className="phone-no-label">
                                {AppLabels.MOBILE_NUMBER}
                            </div>
                        </Col>
                    </Row>
                }
                {
                    !_isEmpty(countryDetails) &&
                    <div className={`react-tel-input ${SingleCountry == 1 ? 'single-country' : ''}`}>
                        <PhoneInput
                            inputProps={{
                                name: 'phone',
                                required: true,
                                id: this.props.id || ''
                            }}
                            countryCodeEditable={false}
                            autoFormat={false}
                            enableSearchField={true}
                            preferredCountries={[countryDetails.countryCode]}
                            value={propsData ? propsData : phoneValue}
                            onChange={this.onChange}
                            onFocus={() => this.onFocusChange(true)}
                            onBlur={() => this.onFocusChange(false)}
                            disableDropdown={SingleCountry == 1}
                            specialLabel=""
                        />
                    </div>
                }
            </div>
        );
    }
}
