import { _Map, _isEmpty, isResponsiveModule, Utilities, _includes, _debounce, _isUndefined, _isNull } from 'Utilities/Utilities';
import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Trans } from 'react-i18next';
import FloatingLabel from 'floating-label-react';
import { inputStyleLeft, darkInputStyleLeft } from 'helper/input-style';
import { AppSelectedSport, DARK_THEME_ENABLE } from 'helper/Constants';
import { pickemUrl, successCode } from 'WSHelper/WSConstants';
import WSManager from 'WSHelper/WSManager';
import Images from 'components/images';
import { AppLabels } from "../../helper/AppLabels";
import PrizeBreak from 'views/PrivateContest/PrizeBreakup';
import PTShareTournament from './PTShareTournament';
import { getPTTourDetail, getUserAadharDetail } from 'WSHelper/WSCallings';
import { MomentDateComponent } from 'Component/CustomComponent';
import ls from 'local-storage';
import PTPrivateContestModal from './PTPrivateContestModal';
import LazyImage from 'LazyImage';
const ReactSelectDD = lazy(() => import('../CustomComponent/ReactSelectDD'));
const {
    REACT_APP_PRIMARY_COLOR
} = process.env;
const API = {
    GET_TOURNAMENT_MASTER_DATA: pickemUrl + 'pickem/tournament/get_tournament_master_data',
    GET_OPEN_TOURNAMENT: pickemUrl + 'pickem/tournament/get_open_tournament',
    CREATE_USER_TOURNAMENT: pickemUrl + 'pickem/tournament/create_user_tournament',
    VALIDATE_TOURNAMENT_CODE: pickemUrl + 'pickem/tournament/validate_tournament_code',
}
const PTCreateTournaments = (props) => {
    const sports_id = AppSelectedSport;
    const tnChar = 25;
    const descChar = 200;
    const minNoOfParticipants = 1;
    const { aadhar_status, aadhar_detail } = WSManager.getProfile()
    const { a_aadhar, a_free_to_play, coin_only, currency_code, a_coin, private_tournament_currency } = Utilities.getMasterData()
    const entryFeeOpt = (private_tournament_currency == "coin" || (a_free_to_play == 1 || coin_only == '1')) ? [
        {
            value: 2,
            label: <LazyImage src={Images.IC_COIN} alt="" />
        }
    ] : private_tournament_currency == "real" ? [
        {
            value: 1,
            label: currency_code
        }
    ] : private_tournament_currency == "both" ? [
        {
            value: 1,
            label: currency_code
        },
        {
            value: 2,
            label: <LazyImage src={Images.IC_COIN} alt="" />
        }
    ] : []
    const showEntryFeeWith = (currency_code != "" && a_coin == "1") ? 1 : currency_code != "" ? 2 : a_coin == "1" ? 3 : 2;
    const [init, setInit] = useState(false)
    const [isFormValid, setIsFormValid] = useState(false);
    const [formPosting, setFormPosting] = useState(false);
    const [errors, setErrors] = useState({});
    const [MasterData, setMasterData] = useState({});
    const [SelectedTab, setSelectedTab] = useState(0);
    const [LeagueList, setLeagueList] = useState([]);
    const [SelectedLeague, setSelectedLeague] = useState(null);
    const [FixtureList, setFixtureList] = useState([]);
    const [sportsIdSet, setSportsIdSet] = useState('');
    const [formData, setFormData] = useState({
        tournament_name: '',
        entry_fee: Utilities.getMasterData().a_free_to_play == '1' ?  '0' : '',
        number_of_winners: '',
        desc: '',
    });
    const [seasonIds, setSeasonIds] = useState([]);
    const [selEntryFee, setSelEntryFee] = useState(null);
    const [prizeData, setPrizeData] = useState([]);
    const [optionSelectedIndex, setOptionSelectedIndex] = useState(0);
    const [showPrizeBreakupModal, setShowPrizeBreakupModal] = useState(false);
    const [showPTShareTournament, setPTShareTournament] = useState(false);
    const [ContestData, setContestData] = useState({});
    const [join_code, setJoinCode] = useState();
    const [joinTourData, setJoinTourData] = useState({});
    const [joinCodeErr, setJoinCodeErr] = useState(false);
    const [joinCodeSuc, setJoinCodsuc] = useState(false);
    const [aadharData, setAadharData] = useState({})
    const debouncedTourCode = useDebounce(join_code, 800);
    const [tourPrivatemodal, setTourPrivatemodal] = useState(false);
    const handleTourClose = () => setTourPrivatemodal(false);
    const handleTourShow = () => setTourPrivatemodal(true);
    useEffect(() => {
        if (debouncedTourCode && debouncedTourCode != '') {
            validateTournamentCode()
        }
    }, [debouncedTourCode]);
    const validateField = (name, value) => {
        let newErrors = { ...errors };
        switch (name) {
            case 'tournament_name':
                if (value.length > tnChar || value.length < 3 || value == '') {
                    newErrors.tournament_name = `Tournament name must be at most ${tnChar} characters.`;
                } else {
                    delete newErrors.tournament_name;
                }
                break;
            case 'entry_fee':
                if (value < 0 || value === '') {
                    newErrors.entry_fee = 'Entry fee cannot be negative.';
                } else if (value % 1 !== 0) {
                    Utilities.showToast("Entry fee should be an integer.")
                    newErrors.entry_fee = 'Entry fee should be an integer.';
                } else if (value == 0) {
                    delete newErrors.number_of_winners;
                } else {
                    delete newErrors.entry_fee;
                }
                break;
            case 'number_of_winners':
                if (value < 1 || value == '') {
                    newErrors.number_of_winners = 'Minimum 1 winner required.';
                } else {
                    delete newErrors.number_of_winners;
                }
                break;
            case 'desc':
                if (value.length > descChar || value.length < 3 || value == '') {
                    newErrors.desc = `Tournament description must be at most ${descChar} characters.`;
                } else {
                    delete newErrors.desc;
                }
                break;
            default:
                break;
        }
        setInit(true)
        setErrors(newErrors);
    };
    const areAllFieldsFilled = () => {
        for (const key in formData) {
            if (!formData[key]) {
                if (formData.entry_fee == 0 && key == 'number_of_winners' && formData.desc != '' && formData.tournament_name != '') {
                    return true;
                } else return false;
            }
        }
        return true;
    };
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        if (name == 'entry_fee') {
            setPrizeData(prevData => ([]))
        }
        setFormData({
            ...formData,
            [name]: value,
            ...(name == 'entry_fee' && value == 0 ? { number_of_winners: '' } : {})
        });
        validateField(name, value);
    };
    const handleJoinChange = (e) => {
        const { value } = e.target;
        setJoinTourData({})
        setJoinCodsuc(false)
        setJoinCodeErr(false)
        setJoinCode(value)
    };
    const handleSubmit = (e) => {
        e.preventDefault();
        if (Object.keys(errors).length === 0) {
            const _prizeData = _Map(prizeData, ({ ...obj }) => {
                return obj
            })
            const FreePrize = [{
                "prize_type": 1,
                "min": 1,
                "max": 1,
                "per": "100.00",
                "amount": "0.00"
            }]
            const params = {
                ...formData,
                ...(formData.entry_fee == 0 ? { number_of_winners: 1 } : {}),
                "sports_id": sports_id,
                "league_id": SelectedLeague.league_id,
                "currency_type": selEntryFee && selEntryFee.value,
                "prize_distribution_detail": formData.entry_fee == 0 ? FreePrize : _prizeData,
                "tournament_id": SelectedLeague.tournament_id
            }
            setFormPosting(true)
            WSManager.Rest(API.CREATE_USER_TOURNAMENT, params).then(({ response_code, data, message, ...res }) => {
                if (response_code == successCode) {
                    Utilities.showToast(message)
                    setContestData(data)
                    setPTShareTournament(true)
                } else {
                    Utilities.showToast(message)
                    setFormPosting(false)
                }
            }).catch((err) => {
                setFormPosting(false)
            });
        } else {
        }
    };
    const handleLeague = (obj) => {
        setSelectedLeague(obj)
    }
    const getTournamentMasterData = (sports_id) => {
        WSManager.Rest(API.GET_TOURNAMENT_MASTER_DATA, {}).then(({ response_code, data, message, ...res }) => {
            if (response_code == successCode) {
                setMasterData(data)
                getSportLeagues(sports_id)
            }
        }).catch((err) => {
        });
    }
    const getSportLeagues = (sports_id) => {
        WSManager.Rest(API.GET_OPEN_TOURNAMENT, {
            "sports_id": sports_id
        }).then(({ response_code, data, message, ...res }) => {
            if (response_code == successCode) {
                setLeagueList(data)
                if (props.location.state) {
                    const selectedTournamentId = props.location.state;
                    const selectedTournament = data.find(
                        (tournament) => tournament.tournament_id == selectedTournamentId
                    );
                    setSelectedLeague(selectedTournament)
                }
            }
        }).catch((err) => {
        });
    }
    const handleEntryFeeType = (obj) => {
        setPrizeData(prevData => ([]))
        setSelEntryFee(obj)
    }
    const calculateWinning = (percentValue, entryFee, minNo) => {
        let { site_rake, host_rake = 0 } = MasterData;
        let totalAmount = parseFloat(entryFee) * minNo;
        let totalRake = parseFloat(site_rake) + parseFloat(host_rake);
        let amountAfterSiteRake, winningAmt
        if (selEntryFee.value == 2) {
            amountAfterSiteRake = totalAmount;
            winningAmt = (amountAfterSiteRake * percentValue) / 100;
            return Math.floor(winningAmt);
        }
        else {
            amountAfterSiteRake = totalAmount - ((totalAmount * totalRake) / 100);
            winningAmt = (amountAfterSiteRake * percentValue) / 100;
            return winningAmt;
        }
    }
    const getPrizeDistributionData = (prize_distribution_data, noOfWinner, entry_fee) => {
        if (noOfWinner !== '') {
            let selectedPrizeData = prize_distribution_data[noOfWinner];
            if (selectedPrizeData && Array.isArray(selectedPrizeData)) {
                for (let i = 0; i < selectedPrizeData.length; i++) {
                    let allItems = selectedPrizeData[i];
                    let totalWinning = 0;
                    for (let j = 0; j < allItems.length; j++) {
                        let winValue = calculateWinning(allItems[j].per, entry_fee, minNoOfParticipants)
                        allItems[j].winning = winValue.toFixed(2);
                        allItems[j].prize_type = selEntryFee.value;
                        totalWinning = totalWinning + winValue;
                    }
                    selectedPrizeData[i].totalWinning = totalWinning.toFixed(2);
                }
                return selectedPrizeData;
            }
            else if (selectedPrizeData) {
                let winValue = calculateWinning(selectedPrizeData.per, entry_fee, minNoOfParticipants)
                selectedPrizeData.winning = winValue.toFixed(2);
                selectedPrizeData.prize_type = selEntryFee.value;
                selectedPrizeData.totalWinning = winValue.toFixed(2);
                return selectedPrizeData;
            }
            else {
                return [];
            }
        }
        else {
            return [];
        }
    }
    const onHideModal = (data) => {
        setShowPrizeBreakupModal(false)
        setOptionSelectedIndex(data)
    }
    const validateTournamentCode = () => {
        setJoinTourData({})
        setJoinCodsuc(false)
        setJoinCodeErr(false)
        if (join_code == '') return;
        WSManager.Rest(API.VALIDATE_TOURNAMENT_CODE, {
            "join_code": join_code,
        }).then(({ response_code, data, message, ...res }) => {
            if (response_code == successCode) {
                setSportsIdSet(data.sports_id)
                getPTTourDetail({
                    "sports_id": data.sports_id,
                    "tournament_id": data.tournament_id
                }).then((res) => {
                    if (res.response_code == successCode) {
                        if (res.data.status == '3') {
                            Utilities.showToast(<Trans>Tournament has been completed</Trans>)
                        } else if (res.data.user_tournament_id > '0') {
                            Utilities.showToast(<Trans>You Already joined this contest or It has been closed</Trans>)
                        } else {
                            setJoinTourData({ ...data, ...res.data })
                        }
                    } else {
                        setJoinCode('')
                        setJoinTourData({})
                        setJoinCodsuc(false)
                        setJoinCodeErr(false)
                    }
                })
                setJoinCodsuc(true)
            } else {
                Utilities.showToast(<Trans>You have entered and Invalid Code</Trans>)
                setJoinCodeErr(true)
                setJoinTourData({ error: true })
            }
        }).catch((err) => {
        });
    }
    const JoinNow = () => {
        ls.set("selectedSports",sportsIdSet)
        props.history.push({
            pathname: '/' + Utilities.getPTSelectedSportsForUrl(joinTourData.sports_id).toLowerCase() + '/pickem/detail/' + joinTourData.tournament_id,
            state: {
                itemContest: joinTourData,
                tourId: joinTourData.tournament_id,
                aadharData: aadharData
            }
        })
    }
    useEffect(() => {
        if (WSManager.loggedIn() && a_aadhar == "1") {
            if (aadhar_status != 1) {
                getUserAadharDetail().then(({ response_code, data, ...res }) => {
                    if (response_code == successCode) {
                        setAadharData(data)
                    }
                })
            }
            else {
                let aadarData = {
                    'aadhar_status': aadhar_status,
                    "aadhar_id": aadhar_detail.aadhar_id
                }
                setAadharData(aadarData)
            }
        }
    }, []);
    useEffect(() => {
        if (init) {
            setIsFormValid(Object.keys(errors).length === 0 && areAllFieldsFilled());
        }
    }, [errors, init]);
    useEffect(() => {
        getTournamentMasterData(sports_id)
        setSelEntryFee(entryFeeOpt[0])
    }, [sports_id]);
    useEffect(() => {
        if (SelectedLeague && !_isEmpty(SelectedLeague)) {
            setSeasonIds(prev => ([]))
        }
    }, [sports_id, SelectedLeague]);
    useEffect(() => {
        if (formData.entry_fee != '' && formData.number_of_winners != '' && !_isEmpty(selEntryFee)) {
            let mData = getPrizeDistributionData(MasterData.prize_distribution, formData.number_of_winners, formData.entry_fee)
            let _prizeData = mData ? Array.isArray(mData) ? mData[optionSelectedIndex] : [mData] : [];
            setPrizeData(prevData => _prizeData)
        }
    }, [formData.entry_fee, formData.number_of_winners, optionSelectedIndex, selEntryFee]);
    const gotoPrivateContest = () => {
            props.history.push('/pickem-tournament-create')
    }
    return (
        <>
            <div className="header-que-icn" onClick={() => handleTourShow()}>?</div>
            <div {...{ className: `tour-backheader mt-3 pad ${isResponsiveModule(1)}` }}>
                <div className="row">
                    <div className="col">
                        <div className="backheader-lft">
                            <button className='btn btn-back-custom btn-rounded' onClick={() => props.history.goBack()}><Trans>Back</Trans></button>
                            <div className="tour-back-title"><Trans>Private Tournament</Trans></div>
                        </div>
                    </div>
                    <div className="col-auto main-action-wrap">
                        <div className='d-flex align-items-center'>
                            <span className='question-icon'> ? </span>
                            <a className='none-line' onClick={() => handleTourShow()}> <Trans>What’s Private Tournament?</Trans>
                            </a>
                        </div>
                    </div>
                </div>
            </div>
            <div {...{ className: `pickem-tournament-create-wrap ${isResponsiveModule(1)}` }}>
                <div className="ptc-tabs">
                    <div {...{ className: `tab ${SelectedTab == 0 ? 'selected' : ''}` }} onClick={() => setSelectedTab(0)} ><Trans>Create Tournament</Trans></div>
                    <div {...{ className: `tab ${SelectedTab == 1 ? 'selected' : ''}` }} onClick={() => setSelectedTab(1)} ><Trans>Join Tournament</Trans></div>
                </div>
                <div className="tourna-lft">
                    <div {...{ className: `pickem-tournament-join ${SelectedTab == 1 ? 'selected' : ''} ${isResponsiveModule(1)}` }}>
                        <div className="ptc-head-title"><Trans>Join Tournament</Trans></div>
                        <div className="ptc-join-form">
                            <div className="ptc-join-title"><Trans>Have a Tournament Code?</Trans></div>
                            <div className="ptc-join-subtitle"><Trans>Use the code you received to join the tournament</Trans></div>
                            <div className="ptc-join-input-lbl"><Trans>Enter Code</Trans></div>
                            <div className="ptc-join-input-wrap">
                                <input type="text" {...{ className: `form-control ptc-join-input ${joinCodeErr ? 'is-error' : ''} ${joinCodeSuc ? 'is-valid' : ''} ` }} id='join_code' name='join_code' value={join_code} onChange={handleJoinChange} />
                                <div className="icon-tick-ic" />
                            </div>
                            <button type="submit" {...{ className: `btn btn-primary ptc-large-btn ${isResponsiveModule(1)}` }} disabled={_isEmpty(joinTourData) || joinCodeErr} onClick={() => JoinNow()}><Trans>Join Now</Trans></button>
                        </div>
                    </div>
                    {(process.env.REACT_APP_DUMMY_BANNER == '1') &&
                        <div className={`default-banner default-banner-private ${isResponsiveModule(0)}`}>
                            <div className='dbnr-title'>
                                <Trans>FANTASY Banner</Trans>
                            </div>
                        </div>
                    }
                </div>
                <form onSubmit={handleSubmit} {...{ className: `pickem-tournament-create ${SelectedTab == 0 ? 'selected' : ''} ${isResponsiveModule(1)}` }}>
                    <div className="ptc-head-title"><Trans>Create Tournament</Trans></div>
                    <div className="ptc-row">
                        <div className="ptc-col">
                            <FloatingLabel
                                autoComplete='off'
                                styles={DARK_THEME_ENABLE ? darkInputStyleLeft : inputStyleLeft}
                                id='tournament_name'
                                name='tournament_name'
                                placeholder={<Trans>Tournament Name</Trans>}
                                type='text'
                                value={formData.tournament_name}
                                maxLength={tnChar}
                                onChange={handleInputChange}
                            />
                            <div className='ptc-caption'>{(tnChar - (formData.tournament_name.length))}/{tnChar} <Trans>characters left</Trans></div>
                        </div>
                        <div className="ptc-col">
                            <div className="reactselectdd-lbl"><Trans></Trans></div>
                            <Suspense fallback={<div />} >
                                <ReactSelectDD
                                    className='ptc-select-field'
                                    classNamePrefix='select'
                                    id="league_list"
                                    onChange={handleLeague}
                                    options={LeagueList}
                                    value={SelectedLeague}
                                    placeholder={<Trans>Tournament</Trans>}
                                    getOptionLabel={(option) => `${option.name}`}
                                    getOptionValue={(option) => `${option['league_id']}`}
                                    isSearchable={true}
                                    theme={(theme) => ({
                                        ...theme,
                                        borderRadius: 0,
                                        colors: {
                                            ...theme.colors,
                                            primary: REACT_APP_PRIMARY_COLOR,
                                        },
                                    })}
                                >
                                </ReactSelectDD>
                            </Suspense>
                            <i className='icon-arrow-down' />
                            {SelectedLeague && <div className='ptc-caption'>{SelectedLeague.fixture} <Trans>Fixture(s)</Trans>, <Trans>End on</Trans><MomentDateComponent data={{ date: SelectedLeague.end_date, format: " D MMM hh:mm A" }} /></div>}
                        </div>
                    </div>
                 {Utilities.getMasterData().a_free_to_play == '0' && <div className="ptc-row">
                        <div className="ptc-col pos-r">
                            <FloatingLabel
                                autoComplete='off'
                                styles={DARK_THEME_ENABLE ? darkInputStyleLeft : inputStyleLeft}
                                id='entry_fee'
                                name='entry_fee'
                                placeholder={<Trans>Entry Fee</Trans>}
                                type='number'
                                value={formData.entry_fee}
                                onChange={handleInputChange}
                            />
                            <div className='ptc-caption'><Trans>Enter zero to make a free contest</Trans></div>
                            {
                                showEntryFeeWith == 1 &&
                                <>
                                    <Suspense fallback={<div />} ><ReactSelectDD
                                        onChange={handleEntryFeeType}
                                        options={entryFeeOpt}
                                        classNamePrefix="secondary"
                                        className="select-secondary minusML10 sel-entry-type"
                                        value={selEntryFee}
                                        placeholder="--"
                                        isSearchable={false}
                                        isClearable={false}
                                        theme={(theme) => ({
                                            ...theme,
                                            borderRadius: 0,
                                            colors: {
                                                ...theme.colors,
                                                primary: process.env.REACT_APP_PRIMARY_COLOR,
                                            },
                                        })}
                                    /></Suspense>
                                    <i className='icon-arrow-down font-12' />
                                </>
                            }
                        </div>
                        {
                            formData.entry_fee > 0 ?
                                <div className="ptc-col">
                                    <FloatingLabel
                                        autoComplete='off'
                                        styles={DARK_THEME_ENABLE ? darkInputStyleLeft : inputStyleLeft}
                                        id='number_of_winners'
                                        name='number_of_winners'
                                        placeholder={<Trans>Number of Winners</Trans>}
                                        type='number'
                                        max={10}
                                        value={formData.number_of_winners}
                                        onChange={handleInputChange}
                                        disabled={formData.entry_fee == '' || formData.entry_fee == 0}
                                        className={formData.entry_fee == '' || formData.entry_fee == 0 ? 'disabled' : ''}
                                    />
                                </div>
                                :
                                <div {...{ className: `ptc-col blank` }} />
                        }
                    </div>}
                    {(formData.entry_fee != '' && formData.entry_fee != 0 && formData.number_of_winners != '') &&
                        <div className="ptc-row">
                            <div className="ptc-col">
                                <div className='winning_distribution_container'>
                                    <div className='winning_distribution_label'>
                                        {AppLabels.WINNING_DISTRIBUTION}
                                        {prizeData && prizeData.length > 1 && <span onClick={() => setShowPrizeBreakupModal(true)}>{AppLabels.EDIT}</span>}
                                    </div>
                                    <div className="winning_distribution_label_msz">
                                        * <Trans>The prize distribution amount will be updated based on the total participants in the tournament.</Trans>
                                        {
                                            selEntryFee && selEntryFee.value == 2 &&
                                            <>
                                                <br />
                                                <Trans>The amount is rounded off to the lower decimal in case of coins only.</Trans>
                                            </>
                                        }
                                    </div>
                                    {prizeData && prizeData.length > 0 ?
                                        <div className='table-container'>
                                            <React.Fragment>
                                                <div className="table-header">
                                                    <div className='header-item'>{AppLabels.RANK}</div>
                                                    <div className='header-item left-align'>{AppLabels.WINNING + '%'}</div>
                                                    <div className='header-item left-align'>{AppLabels.WINNING}</div>
                                                </div>
                                                {
                                                    _Map(prizeData, (item, index) => {
                                                        return (
                                                            <div className="table-body" key={index}>
                                                                <div className='table-item'>{(item.min === item.max) ? item.min : (item.min + '-' + item.max)}</div>
                                                                <div className='table-item left-align'>{item.per}{'%'}</div>
                                                                <div className='table-item bold left-align'>{
                                                                    selEntryFee.value == 2 ?
                                                                        <div>
                                                                            <LazyImage src={Images.IC_COIN} alt="" width='14px' />
                                                                            {
                                                                                item.winning && item.winning
                                                                            }
                                                                        </div>
                                                                        : Utilities.getMasterData().currency_code + ' ' + item.winning
                                                                }</div>
                                                            </div>
                                                        )
                                                    })
                                                }
                                            </React.Fragment>
                                        </div>
                                        :
                                        <div>{AppLabels.MAX_WINNER}</div>
                                    }
                                </div>
                            </div>
                        </div>
                    }
                    <div className="ptc-row">
                        <div className="ptc-col">
                            <FloatingLabel
                                autoComplete='off'
                                styles={DARK_THEME_ENABLE ? darkInputStyleLeft : inputStyleLeft}
                                id='desc'
                                name='desc'
                                placeholder={<Trans>Description</Trans>}
                                type='text'
                                element="textarea"
                                value={formData.desc}
                                maxLength={descChar}
                                onChange={handleInputChange}
                            />
                            <div className='ptc-caption'>{(descChar - (formData.desc.length))}/{descChar} <Trans>characters left</Trans></div>
                        </div>
                    </div>
                    <div className="ptc-row">
                        <div className="align-items-center display-flex ptc-col">
                            <button type="submit" {...{ className: `btn btn-primary ptc-large-btn ${isResponsiveModule(1)}` }}
                                disabled={_isNull(SelectedLeague) || !(isFormValid) || formPosting}
                            ><Trans>Create Tournament</Trans></button>
                        </div>
                    </div>
                </form>
            </div>
            {tourPrivatemodal &&
                <PTPrivateContestModal ShowPrivate={tourPrivatemodal} MHide={handleTourClose}
                    isResponsive={isResponsiveModule()} gotoPrivateContest={handleTourClose}
                />
            }
            {
                showPrizeBreakupModal &&
                <PrizeBreak
                    isShow={showPrizeBreakupModal}
                    isHide={onHideModal}
                    prize_distribution_data={MasterData.prize_distribution}
                    noOfWinner={Number(formData.number_of_winners)}
                    siteRake={MasterData.site_rake}
                    hostRake={MasterData.host_rake || 0}
                    entryFee={Number(formData.entry_fee)}
                    selectedType={selEntryFee.value}
                    optionSelectedIndex={optionSelectedIndex}
                    isResponsive={isResponsiveModule()}
                    minNo={minNoOfParticipants}
                />
            }
            {
                showPTShareTournament &&
                <PTShareTournament {...{
                    ...props,
                    show: showPTShareTournament,
                    onHide: () => setPTShareTournament(false),
                    ContestData: ContestData,
                    isResponsive: isResponsiveModule()
                }} />
            }
        </>
    );
};
export default PTCreateTournaments;
const useDebounce = (value, delay) => {
    const [debouncedValue, setDebouncedValue] = useState(value);
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);
        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);
    return debouncedValue;
};