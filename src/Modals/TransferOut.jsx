import React, { Suspense, lazy } from 'react';
import { Modal } from 'react-bootstrap';
import { Utilities } from '../Utilities/Utilities';
import Images from '../components/images';
import { OverlayTrigger, Tooltip, FormGroup, FormControl } from 'react-bootstrap';
import { AppLabels } from '../helper/AppLabels';
import { tpCreditBalance } from '../WSHelper/WSCallings';
import * as WSC from "../WSHelper/WSConstants";
import LazyImage from 'LazyImage';
const ReactSelectDD = lazy(() => import('../Component/CustomComponent/ReactSelectDD'));
export default class TransferOut extends React.Component {
    constructor(props, context) {
        super(props, context);
        this.state = {
            allCurrency: (Utilities.getMasterData().coin_only == 0 && Utilities.getMasterData().a_coin == 1) ? [
                { label: Utilities.getMasterData().coin_title || "Coin", value: "2" },
                { label: "Bonus", value: "0" },
                { label: "Realcash", value: "1" }
            ] : Utilities.getMasterData().coin_only == 1 ? [{ label: Utilities.getMasterData().coin_title || "Coin", value: "2" }] : Utilities.getMasterData().a_coin == 0 ? [{ label: "Bonus", value: "0" },
            { label: "Realcash", value: "1" }] : '',
            selectedCurency_type: '',
            transferAmt: '',
            isValid: false,
            borderDisable: true
        };
    }
    componentDidMount() {
        if (Utilities.getMasterData().a_coin == 1) {
            this.setState({
                selectedCurency_type: { label: Utilities.getMasterData().coin_title || 'Coin', value: '2' }
            })
        } else if (Utilities.getMasterData().coin_only == 0) {
            this.setState({
                selectedCurency_type: { label: "Realcash", value: "1" }
            })
        }
    }
    handleValueChange = (selectedOption) => {
        this.setState({ selectedCurency_type: selectedOption, transferAmt : '' })
    }
    handleChangeNumber = (e) => {
        let amt = e.target.value;
        if (amt == '') {
            this.setState({ isValid: false, borderDisable: true, transferAmt: '' })
        } else if (/^\d{0,6}(\.\d{0,2})?$/.test(amt) && amt.length <= 9) {
            this.setState({ transferAmt: amt, borderDisable: false }, () => this.checkValidation())
        }
    }
    checkValidation = () => {
        const { selectedCurency_type, transferAmt } = this.state;
        const { data } = this.props;
        if (transferAmt > 0) {
            this.setState({ isValid: false, borderDisable: false })
        }
        if (selectedCurency_type.value == 1) {
            const realAmt = parseInt(data.real_amount) + parseInt(data.total_winning);
            if (realAmt >= transferAmt) {
                this.setState({ isValid: true, borderDisable: true })
            } else {
                this.setState({ borderDisable: false })
            }
        } else if (selectedCurency_type.value == 2) {
            if (parseInt(data.point_balance) >= transferAmt) {
                this.setState({ isValid: true, borderDisable: true })
            } else {
                this.setState({ borderDisable: false })
            }
        } else if (selectedCurency_type.value == 0) {
            if (data.bonus_amount >= transferAmt) {
                this.setState({ isValid: true, borderDisable: true })
            } else {
                this.setState({ borderDisable: false })
            }
        }
    }
    confrimTransfer = () => {
        const { selectedCurency_type, transferAmt } = this.state;
        let param = {
            "amount": transferAmt,
            "currency_type": selectedCurency_type.value
        }
        tpCreditBalance(param).then((responseJson) => {
            if (responseJson.response_code == WSC.successCode) {
                Utilities.showToast(responseJson.message)
                this.props.hideM('submit')
            } else {
                Utilities.showToast(responseJson.message)
                if (transferAmt) {
                    Utilities.showToast(responseJson.error.amount)
                } else {
                    Utilities.showToast(responseJson.error.currency_type)
                }
                this.setState({ isAmountEnter: 0 })
            }
        })
    }
    cancelTransfer = () => {
        this.setState({ selectedCurency_type: '', transferAmt: '' })
        this.props.hideM()
    }
    renderSelectComponent() {
        const { allCurrency, selectedCurency_type } = this.state;
        if (allCurrency.length > 1) {
            return (
                <Suspense fallback={<div />}>
                    <ReactSelectDD
                        className="select-field-transparent"
                        classNamePrefix="select"
                        id="select-country"
                        onChange={this.handleValueChange}
                        options={allCurrency}
                        value={selectedCurency_type}
                        theme={(theme) => ({
                            ...theme,
                            borderRadius: 0,
                            colors: {
                                ...theme.colors,
                                primary: '#013D79',
                            },
                        })}
                    />
                </Suspense>
            );
        } else if (allCurrency.length === 1) {
            return <div className="currency-label">{allCurrency[0].label}</div>;
        } else {
            return null;
        }
    }
    render() {
        const { hideM, data, isResponsive } = this.props;
        const { selectedCurency_type, transferAmt, isValid, borderDisable } = this.state;
        const realAmt = data.real_amount + data.total_winning;
        return (
            <Modal
                show={true}
                onHide={hideM}
                dialogClassName="custom-modal header-circular-modal overflow-hidden transfer-in-out-modal"
                className="center-modal transfer-dialog-modal"
                bsClass={`${isResponsive ? 'responsive-modal' : ''} modal`}
                style={{ maxWidth: "400px" }}
            >
                <Modal.Header >
                    <div className="modal-img-wrap">
                        <div className="wrap">
                            <i className="icon-transfer-out" style={{ fontSize: "22px" }} />
                        </div>
                    </div>
                </Modal.Header>
                <Modal.Body >
                    <div className="webcontainer-inner mt-0">
                        <h2>{AppLabels.TRANSFER_OUT}</h2>
                    </div>
                    <div className="fantasy-balance-text">{AppLabels.FANTASY_BALANCE}</div>
                    <div className="balance-container" style={{ justifyContent: Utilities.getMasterData().a_coin == 1 ? "space-between" : '' }}>
                        {Utilities.getMasterData().coin_only == 0 && <div className="currency-container">
                            <div className="currency-icon">{Utilities.getMasterData().currency_code}</div>
                            <div className={`value-balance ${parseInt(realAmt).toFixed(0).length > 7 ? " font-length-large" : ''} `}>{parseInt(realAmt).toFixed(0)}
                            </div>
                        </div>}
                        {Utilities.getMasterData().a_coin == 1 && <div className="currency-container">
                            <div className="currency-icon"><LazyImage src={Images.IC_COIN} alt="" className='img-coin' /></div>
                            <div className={`value-balance ${parseInt(data.point_balance).toFixed(0).length > 7 ? " font-length-large" : ''} `}>{parseInt(data.point_balance).toFixed(0)}
                            </div>
                        </div>}
                        {Utilities.getMasterData().coin_only == 0 && <div className="currency-container" style={{ marginLeft: Utilities.getMasterData().a_coin == 0 ? "20px" : '' }}>
                            <div className="currency-icon"><i className='icon-bonus' /></div>
                            <div className={`value-balance ${parseInt(data.bonus_amount).toFixed(0).length > 7 ? " font-length-large" : ''} `}>{parseInt(data.bonus_amount).toFixed(0)}
                            </div>
                        </div>}
                    </div>
                    <div className="amount-transfer-section">
                        <div className="amount-transfer-text">{AppLabels.AMOUNT_TO_TRANSFER}</div>
                        <OverlayTrigger trigger={['click']} placement="left" overlay={
                            <Tooltip id="tooltip">
                                {AppLabels.THIS_AMOUNT_WILL_BE_OUT}
                            </Tooltip>
                        }>
                            <span className="icon-info" onClick={(e) => e.stopPropagation()} />
                        </OverlayTrigger>
                    </div>
                    <div className="form-filed-tp">
                        <FormGroup
                            className={`input-label-center zIndex1000 input-transparent select-country-field label-btm-margin ${Utilities.getMasterData().a_coin == 0 ? " select-country-field-without-coin " : " select-country-field-with-coin " }`}
                            controlId="formBasicText">
                            {this.renderSelectComponent()}
                            {Utilities.getMasterData().coin_only == 0 && <i className="icon-arrow-down" />}
                        </FormGroup>
                        <FormGroup
                            className={`input-label-center input-tp-label-center ${!borderDisable ? " input-tp-label-center-active " : ""}`}
                            controlId="formBasicText">
                            <FormControl
                                autoComplete='off'
                                value={transferAmt}
                                type='number'
                                maxLength='15'
                                placeholder='Enter Amount'
                                onChange={this.handleChangeNumber}
                                id='transferAmt'
                                name='transferAmt'
                            />
                        </FormGroup>
                    </div>
                    {
                        transferAmt && <div className="fantasy-wallet-text">
                            {AppLabels.TRANSFER_TEXT} <span>{selectedCurency_type.value == 2 ? <LazyImage src={Images.IC_COIN} width="14px" height="14px" alt="" /> : selectedCurency_type.value == 1 ? Utilities.getMasterData().currency_code : <i className='icon-bonus' />}  {transferAmt}</span> {AppLabels.TO_MAIN_WALLET}
                        </div>
                    }
                    <div className="confirm-cancal-view">
                        <div className={` ${(isValid && borderDisable) ? 'confirm-button ' : ' confirm-button-disable'}`} onClick={isValid ? () => this.confrimTransfer() : ""}>{AppLabels.CONFIRM}</div>
                        <div className="cancel-button" onClick={() => this.cancelTransfer()}>{AppLabels.CANCEL}</div>
                    </div>
                </Modal.Body>
            </Modal>
        );
    }
}