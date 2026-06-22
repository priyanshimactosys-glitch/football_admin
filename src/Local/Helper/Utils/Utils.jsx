import _ from 'lodash';
import moment from 'moment';
import { Utilities, _filter, _isEmpty } from 'Utilities/Utilities';
import ls from 'local-storage';
import { GameType } from 'helper/Constants';
import store from 'ReduxLib/store';
import { Actions } from 'ReduxLib/reducers';
import { getUserAadharDetail } from 'WSHelper/WSCallings';
import { AppLabels } from "helper/AppLabels";
import i18n from 'i18n';
import WSManager from 'WSHelper/WSManager';
import { BUCKET_DATA_PREFIX, S3_BUCKET_PATH } from 'WSHelper/WSConstants';

const Utils = {
    getUtcToLocal: (date, format = 'DD MMM - hh:mm A') => {
        return moment(date).utc(true).local().format(format);
    },

    isDateTimePast: (dt) => {
        let date = moment(dt).utc(true).local().valueOf()
        let now = moment().utc().local().valueOf();
        return now > date;
    },

    getTodayTimestamp: (_utc = '') => {
        // let date = new Date(_utc)
        let today = moment(_utc).utc(true).local().valueOf();
        return today;
    },

    digit: (value) => {
        const leftDigit = value >= 10 ? value.toString()[0] : '0';
        const rightDigit = value >= 10 ? value.toString()[1] : value.toString();
        return (
            leftDigit + rightDigit
        )
    },

    getMasterData: () => {
        const masterData = ls.get('_ms');
        return masterData || {};

    },
    setPickedGameType: (value) => {
        let strObj = JSON.stringify(value);
        store.dispatch(Actions.gameTypeHandler(value));
        localStorage.setItem('SHGT', btoa(strObj));
    },
    getPickedGameType: () => {
        let obj = localStorage.getItem('SHGT');
        return obj ? JSON.parse(atob(obj)) : null;
    },
    getSports: () => {
        const masterData = Utils.getMasterData() || {};
        const { sports_hub = [], fantasy_list = [] } = masterData;

        const game_key = Utils.getPickedGameType() || 'allow_dfs';
        if (!localStorage.getItem('SHGT')) {
            Utils.setPickedGameType('allow_dfs');
        }
        const _sports = _.filter(sports_hub, (obj) => obj.game_key == game_key)[0];
        const sports = _.filter(fantasy_list, (obj) => _.includes(((_sports && _sports.allowed_sports) ? _sports.allowed_sports : []), obj.sports_id));


        if (game_key == GameType.OpinionTradeFantasy) {

        }
        return sports;
    },

    setSelectedSports: (sports_id) => {
        store.dispatch(Actions.setAppSelectedSport(sports_id));
        ls.set('selectedSports', sports_id)
    },

    setBalance: (userBalance) => {
        localStorage.setItem('userBalance', JSON.stringify(userBalance))
    },

    getGameTypeName: () => {
        const i18nLang = i18n.language == 'en-US' ? 'en' : i18n.language
        const masterData = Utils.getMasterData() || {};
        const { sports_hub = [] } = masterData;
        const _store = store.getState()
        const _GameType = sports_hub.find((obj) => obj.game_key == _store.GameType);
        const lang = i18nLang + '_t'
        return (!_isEmpty(_GameType) && _GameType[lang] + ' ') || ''
    },

    getAadharStatus: ({ contest, ...props }) => {
        return new Promise((resolve, reject) => {
            const { a_aadhar } = Utilities.getMasterData()
            const loggedIn = WSManager.loggedIn()
            if (a_aadhar != 1 || !loggedIn || contest.entry_fee == 0) return resolve(true);
            const doAadhar = ({ aadhar_detail, aadhar_status }) => {
                if (aadhar_status == '0' && aadhar_detail.aadhar_id == "0") {

                    Utilities.showToast(AppLabels.AADHAAR_NOT_UPDATED, 3000);
                    props.history.push("/aadhar-verification");
                    resolve(false)
                } else if (aadhar_status == '0' && aadhar_detail.aadhar_id != "0") {

                    Utilities.showToast(AppLabels.VERIFICATION_PENDING_MSG, 3000);
                    props.history.push("/aadhar-verification");
                    resolve(false)
                } else if (aadhar_status == '1' && aadhar_detail.aadhar_id != "0") {

                    resolve(true)
                } else if (aadhar_status == '2' && aadhar_detail.aadhar_id != "0") {

                    Utilities.showToast(AppLabels.AADHAAR_NOT_UPDATED, 3000);
                    props.history.push("/aadhar-verification");
                    resolve(false)
                }
            }
            if (_isEmpty(WSManager.getProfile().aadhar_detail) || (WSManager.getProfile().aadhar_status != "1")) {
                getUserAadharDetail().then(({ response_code, data }) => {
                    if (response_code == '200') {
                        const _profile = WSManager.updateProfile(data)
                        doAadhar(_profile)
                    }
                })
            } else {
                doAadhar(WSManager.getProfile())
            }
        })
    },
    s3AppStaticPath: (params, withLang = true) => {
        const AppLANG = localStorage.getItem('i18nextLng') ? localStorage.getItem('i18nextLng') : '';
        const S3_URL_PREFIX = S3_BUCKET_PATH + "appstatic/" + BUCKET_DATA_PREFIX;
        const filename = params.join('_')
        return `${S3_URL_PREFIX}${filename}${withLang ? `_${AppLANG}` : ``}.json`;
    }
}

export default Utils;