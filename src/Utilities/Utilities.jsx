import React from "react";
import WSManager from "../WSHelper/WSManager";
import moment from 'moment';
import { parsePhoneNumberFromString } from 'libphonenumber-js';
import ls from 'local-storage';
import { AppSelectedSport, setValue, DASHBOARD_FOOTER, TOAST, SELECTED_GAMET, GameType, BanStateEnabled, PFSelectedSport, PFDefaultSport } from "../helper/Constants";
import AppConfig from "../InitialSetup/AppConfig";
import MetaData from "../helper/MetaData";
import _Map from 'lodash/map';
import _isNull from 'lodash/isNull';
import _isEmpty from 'lodash/isEmpty';
import _isUndefined from 'lodash/isUndefined';
import _cloneDeep from 'lodash/cloneDeep';
import _findIndex from 'lodash/findIndex';
import _filter from 'lodash/filter';
import _indexOf from 'lodash/indexOf';
import _sumBy from 'lodash/sumBy';
import _debounce from 'lodash/debounce';
import _times from 'lodash/times';
import _mergeWith from 'lodash/mergeWith';
import _isObject from 'lodash/isObject';
import _includes from 'lodash/includes';
import _uniqBy from 'lodash/uniqBy';
import _chain from 'lodash/chain';
import _sortBy from 'lodash/sortBy';
import _omit from 'lodash/omit';
import _invert from 'lodash/invert';
import _chunk from 'lodash/chunk';
import _reduce from 'lodash/reduce';
import _split from 'lodash/split';
import _intersection from 'lodash/intersection';
import * as WSC from "../WSHelper/WSConstants";
import * as Constants from "../helper/Constants";
import { AppLabels } from "../helper/AppLabels";
import { withRouter } from "react-router-dom";
import CountdownTimer from '../views/CountDownTimer';
import store from 'ReduxLib/store';
import { Actions } from 'ReduxLib/reducers';
import _orderBy from 'lodash/orderBy';
import { isTablet } from "react-device-detect";
import { SetFantasyList } from "JsonFiles/Sports";
export {
    _Map,
    _isNull,
    _isEmpty,
    _isUndefined,
    _cloneDeep,
    _findIndex,
    _filter,
    _indexOf,
    _sumBy,
    _debounce,
    _times,
    _mergeWith,
    _isObject,
    withRouter,
    _includes,
    _uniqBy,
    _chain,
    _sortBy,
    _omit,
    _invert,
    _chunk,
    _reduce,
    _orderBy,
    _split,
    _intersection
};
export var APP_MASTER_DATA = '';
export var PROPS_IDS = {};
export var ANDROID_APP_INSTALLED_VERSION = '';
export var PROPS_PAYOUT_MDT = {};
class Utilities {
    static formatPlayerName(fullName) {
        let pName = '';
        try {
            if (fullName) {
                let nameArr = fullName.split(" ");
                if (nameArr.length == 1) {
                    pName = nameArr[0];
                    return pName;
                }
                if (nameArr.length > 0) {
                    pName = nameArr[0].charAt(0);
                }
                if (nameArr.length > 1) {
                    pName = pName + ' ' + nameArr[1];
                }
                if (nameArr.length > 2) {
                    pName = pName + ' ' + nameArr[2];
                }
                return pName;
            }
            return fullName;
        }
        catch (error) {
            return fullName;
        }
    }
    static teamFlagURL(flag) {
        return (flag || '').includes('http') ? flag : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.FLAG + (flag || 'flag_default.jpg');
    }
    static playerJersyURL(jersy) {
        return (jersy || '').includes('http') ? jersy : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.JERSY + jersy;
    }
    static getThumbURL(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.THUMB + file;
    }
    static getPanURL(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.PAN + file;
    }
    static aadharURL(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.AADHAR + file;
    }
    static getUploadURL(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.UPLOAD + file;
    }
    static getBankURL(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.BANK + file;
    }
    static getBannerURL(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.BANNER + file;
    }
    static getAppBannerURL(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.APPBANNER + file;
    }
    static getRewardsURL(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.REWARDS + file;
    }
    static getS3URL(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.S3ASSETS + file;
    }
    static getBadgeURL(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.BADGES + file;
    }
    static getMerchandiseURL(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.MERCHANDISE + file;
    }
    static getSponserURL(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.SPONSER + file;
    }
    static getCategoryURL(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.CATEGORY + file;
    }
    static getOpenPredURL(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.OPENPRED + file;
    }
    static getOpenPredFPPURL(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.OPENPREDFPP + file;
    }
    static getCMSURL(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.CMS + file;
    }
    static getSettingURL(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.SETTING + file;
    }
    static getPickemTourLogo(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.PICKEM_TOUR_LOGO + file;
    }
    static getPickemTourSponsor(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.PICKEM_TOUR_SPONSOR + file;
    }
    static getPickemTeamFlag(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.PICKEM_TEAM_FLAG + file;
    }
    static getDFSTourLogo(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.DFS_TOUR_LOGO + file;
    }
    static getDFSTourSponsor(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.DFS_TOUR_SPONSOR + file;
    }
    static getStockLogo(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.STOCK_LOGO + file;
    }
    static getBoosterLogo(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.BOOSTER_LOGO + file;
    }
    static getH2HLogo(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.H2H + file;
    }
    static getDFSTour(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.DFSTOUR + file;
    }
    static getPickemTour(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.PICKEMTOUR + file;
    }
    static getWhatsNew(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.WHATSNEW + file;
    }
    static getQuizImg(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.GETQUIZIMG + file;
    }
    static getPickImg(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.PICKS + file;
    }
    static casualGamesImg(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.CASUALGAMEIMG + file;
    }
    static getPaymentImg(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.PAYMENTSIMG + file;
    }
    static getSpotlightImg(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.SPOTLIGHTIMG + file;
    }
    static getNewsImg(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.GETNEWSIMG + file;
    }
    static getNewsRef(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.GETNEWSREF + file;
    }
    static getbannerImg(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.GETBANNERIMG + file;
    }
     static getbrandImg(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.GETBRANDIMG + file;
    }
     static loginSignupImage(file) {
        return (file || '').includes('http') ? file : AppConfig.s3.BUCKET + AppConfig.s3.S3_FOLDER.LOGINSIGNUPIMG + file;
    }
    static getTotalUserBalance(mBonusAmount, mRealAmount, mWinningAmount) {
        var bonusAmount = mBonusAmount;
        var realAmount = mRealAmount;
        var winningAmount = mWinningAmount;
        var totalUserBalance = parseFloat(bonusAmount) + parseFloat(realAmount) + parseFloat(winningAmount);
        return totalUserBalance
    }
    static getExactValue = (pPer) => {
        let num = pPer && pPer.toString();
        if (num && num.includes('.')) {
            num = num.slice(0, (num.indexOf(".")) + 2);
        }
        if (num != undefined) {
            return num
        }
    }
    static getExactValueSP = (pPer) => {
        let num = pPer && pPer.toString();
        if (num && num.includes('.')) {
            num = num.slice(0, (num.indexOf(".")) + 3);
        }
        if (num != undefined) {
            return num
        }
    }
    static subNumber = (b, c) => {
        let b1 = b.toString().split(".")
        let b1_max = 0
        if (b1.length == 2) {
            b1_max = b1[1].length
        }
        let c1 = c.toString().split(".")
        let c1_max = 0
        if (c1.length == 2) {
            c1_max = c1[1].length
        }
        let max_len = b1_max > c1_max ? b1_max : c1_max
        return Number((b - c).toFixed(max_len))
    }
    static addNumber = (b, c) => {
        let b1 = b.toString().split(".")
        let b1_max = 0
        if (b1.length == 2) {
            b1_max = b1[1].length
        }
        let c1 = c.toString().split(".")
        let c1_max = 0
        if (c1.length == 2) {
            c1_max = c1[1].length
        }
        let max_len = b1_max > c1_max ? b1_max : c1_max
        return Number((b + c).toFixed(max_len))
    }
    static getBalanceAccToMaxPercentOfEntryFee(mEntryFee) {
        var UserBalance = WSManager.getBalance();
        var allowedBonusPercantage = WSManager.getAllowedBonusPercantage();
        var bonusAmount = parseFloat(UserBalance.bonus_amount);
        var realAmount = UserBalance.real_amount;
        var winningAmount = UserBalance.winning_amount;
        var depositAndWinning = parseFloat(realAmount) + parseFloat(winningAmount);
        var maxBonusAccToEntryFee = parseFloat(allowedBonusPercantage) * parseFloat(mEntryFee) / 100;
        let master_data = Utilities.getMasterData();
        if (master_data.max_contest_bonus > 0) {
            maxBonusAccToEntryFee = maxBonusAccToEntryFee > master_data.max_contest_bonus ? parseFloat(master_data.max_contest_bonus) : maxBonusAccToEntryFee
        }
        if (bonusAmount > maxBonusAccToEntryFee) {
            return (maxBonusAccToEntryFee + depositAndWinning);
        } else {
            return (bonusAmount + depositAndWinning);
        }
    }
    static callNativeRedirection(sponsorLink, event) {
        event.stopPropagation();
        let data = {
            action: 'sponserLink',
            targetFunc: 'sponserLink',
            type: 'link',
            url: sponsorLink,
            detail: ""
        }
        window.ReactNativeWebView.postMessage(JSON.stringify(data));
    }
    static getValidSponserURL(sponserUrl) {
        let sponserUrlConstant = sponserUrl ? sponserUrl : null
        return (sponserUrlConstant);
    }
    static setLocationStatusToApp() {
        if (window.ReactNativeWebView) {
            let dataLoc = { "bs_a": Utilities.getMasterData().bs_a, "bs_fs": Utilities.getMasterData().bs_fs, "bs_tm": Utilities.getMasterData().bs_tm }
            let data = {
                action: 'location',
                targetFunc: 'location',
                locationData: dataLoc
            }
            sendMessageToApp(data)
        }
    }
    static getBalanceInDetail(mEntryFee) {
        let BalanceDetail = {};
        var UserBalance = WSManager.getBalance();
        var allowedBonusPercantage = WSManager.getAllowedBonusPercantage();
        var bonusAmount = parseFloat(UserBalance.bonus_amount);
        var realAmount = UserBalance.real_amount;
        var winningAmount = UserBalance.winning_amount;
        var maxBonusAccToEntryFee = parseFloat(allowedBonusPercantage) * parseFloat(mEntryFee) / 100;
        let master_data = Utilities.getMasterData();
        if (master_data.max_contest_bonus > 0) {
            maxBonusAccToEntryFee = maxBonusAccToEntryFee > master_data.max_contest_bonus ? master_data.max_contest_bonus : maxBonusAccToEntryFee
        }
        if (bonusAmount > maxBonusAccToEntryFee) {
            BalanceDetail['Bonus'] = maxBonusAccToEntryFee;
        } else {
            BalanceDetail['Bonus'] = bonusAmount;
        }
        var EntryFeeLeft = parseFloat(mEntryFee) - parseFloat(BalanceDetail['Bonus']);
        if (realAmount >= EntryFeeLeft) {
            BalanceDetail['Deposit'] = EntryFeeLeft;
        }
        else {
            BalanceDetail['Deposit'] = realAmount;
            if (winningAmount >= (EntryFeeLeft - realAmount)) {
                BalanceDetail['Winning'] = (EntryFeeLeft - realAmount);
            }
            else {
                BalanceDetail['Winning'] = winningAmount;
            }
        }
        return BalanceDetail;
    }
    static getTotalBalance(data) {
        return parseFloat(Number(data.winning_amount) + Number(data.cb_balance || 0)  + Number(data.real_amount)).toFixed(2)
    }
    static setDefaultSport() {
        let master_data = Utilities.getMasterData();
        ls.set('selectedSports', AppSelectedSport || master_data.default_sport);
        setValue.setAppSelectedSport(AppSelectedSport || master_data.default_sport);
    }
    static getMaxBonusAllowedOfEntryFeeContestWise(mEntryFee, maxBonusAllowed) {
    const UserBalance = WSManager.getBalance();
    const bonusAmount = parseFloat(UserBalance.bonus_amount);
    const realAmount = parseFloat(UserBalance.real_amount);
    const winningAmount = parseFloat(UserBalance.winning_amount);
    const cbBalance = parseFloat(UserBalance.cb_balance || 0);
    const depositAndWinning = realAmount + winningAmount;
    const allowedBonusPercentage = maxBonusAllowed;
    const maxBonusAccToEntryFee = (allowedBonusPercentage * mEntryFee) / 100;
    const master_data = Utilities.getMasterData();
    let totalAmt = 0;
    let cashBackBal = 0;
    if (cbBalance > 0) {
        if (realAmount >= mEntryFee) {
            const GST = (mEntryFee * master_data.gst_rate) / 100;
            if (cbBalance > GST) {
                totalAmt = GST + realAmount + winningAmount;
            } else {
                totalAmt = cbBalance + realAmount + winningAmount;
            }
            cashBackBal = totalAmt;
        } else {
            const bonusDiscountGameType =
                SELECTED_GAMET == GameType.PickemTournament
                    ? master_data.pickem_cb_pr
                    : SELECTED_GAMET == GameType.DFS
                    ? master_data.dfs_cb_pr
                    : SELECTED_GAMET == GameType.PropsFantasy
                    ? master_data.allow_props.gst_cb_pr
                    : SELECTED_GAMET == GameType.LiveFantasy
                    ? master_data.lf_cb_pr
                    : SELECTED_GAMET == GameType.LiveQuiz
                    ? master_data.live_quiz_setting.gst_cb_pr
                    : SELECTED_GAMET == GameType.LiveStockFantasy
                    ? master_data.alsf_setting.gst_cb_pr
                    : Constants.SELECTED_GAMET == GameType.PickFantasy
                    ? master_data.picks_cb_pr 
                    : 0;
            const allowedCashback = (bonusDiscountGameType * mEntryFee) / 100;

            if (cbBalance > allowedCashback) {
                totalAmt = allowedCashback + realAmount + winningAmount;
            } else {
                totalAmt = cbBalance + realAmount + winningAmount;
            }
            cashBackBal = totalAmt;
        }
    }
    if (cbBalance > 0) {
        return cashBackBal;
    } else {
        let adjustedMaxBonus = maxBonusAccToEntryFee;
        if (master_data.max_contest_bonus > 0) {
            adjustedMaxBonus = Math.min(maxBonusAccToEntryFee, master_data.max_contest_bonus);
        }
        if (bonusAmount > adjustedMaxBonus) {
            return adjustedMaxBonus + depositAndWinning;
        } else {
            return bonusAmount + depositAndWinning;
        }
    }
}

    // static getMaxBonusAllowedOfEntryFeeContestWise(mEntryFee, maxBonusAllowed) {
    //     var UserBalance = WSManager.getBalance();
    //     var allowedBonusPercantage = maxBonusAllowed;
    //     var bonusAmount = parseFloat(UserBalance.bonus_amount);
    //     var realAmount = UserBalance.real_amount;
    //     var winningAmount = UserBalance.winning_amount;
    //     var depositAndWinning = parseFloat(realAmount) + parseFloat(winningAmount);
    //     var maxBonusAccToEntryFee = parseFloat(allowedBonusPercantage) * parseFloat(mEntryFee) / 100;
    //     let master_data = Utilities.getMasterData();
    //     var cbBalance = parseFloat(UserBalance.cb_balance || 0)
    //     if (cbBalance > 0) {
    //         if (parseFloat(realAmount) >= parseFloat(mEntryFee)) {
    //             const GST = (mEntryFee * Utilities.getMasterData().gst_rate / 100);
    //             if (parseFloat(cbBalance) > parseFloat(GST)) {
    //                 var totalAmt = parseFloat(GST) + parseFloat(realAmount) + parseFloat(winningAmount)
    //             } else {
    //                 var totalAmt = parseFloat(cbBalance) + parseFloat(realAmount) + parseFloat(winningAmount)
    //             }
    //             var cashBackBal = parseFloat(totalAmt)
    //         } else {
    //             if (parseFloat(realAmount) <= parseFloat(mEntryFee)) {
    //                 const GST = (realAmount * Utilities.getMasterData().gst_rate / 100);
                    
    //                 if (parseFloat(cbBalance) > parseFloat(GST)) {
    //                     var totalAmt = parseFloat(GST) + parseFloat(cbBalance) +  parseFloat(realAmount) + parseFloat(winningAmount)
    //                 } else {
    //                     var totalAmt = parseFloat(cbBalance) + parseFloat(realAmount) + parseFloat(winningAmount)
    //                 }
    //                 var cashBackBal = parseFloat(totalAmt)
    //             }
    //         }
    //     }
    //     if (
    //         // Constants.SELECTED_GAMET == GameType.DFS && 
    //         cbBalance > 0) {
    //         return cashBackBal
    //     } else {
    //         if (master_data.max_contest_bonus > 0) {
    //             maxBonusAccToEntryFee = maxBonusAccToEntryFee > master_data.max_contest_bonus ? parseFloat(master_data.max_contest_bonus) : maxBonusAccToEntryFee
    //         }
    //         if (bonusAmount > maxBonusAccToEntryFee) {
    //             return (maxBonusAccToEntryFee + depositAndWinning);
    //         } else {
    //             return (bonusAmount + depositAndWinning);
    //         }
    //     }
    // }
    static get18YearOldDate = (date) => {
        return new Date(moment().subtract(18, 'years'));
    }
    static getFormatedDate = (data) => {
        return moment(data.date).format(data.format);
    }
    static getUtcToLocal = (date) => {
        return moment(date).utc(true).local().format();
    }
    static getLocalToUtc = (date, formate) => {
        return moment.utc(date).format(formate);
    }
    static getFormatedDateTime = (date, format) => {
        if (format) {
            return moment.utc(date).local().format(format);
        }
        return moment(date).utc().local().format();
    }
    static showCountDown(item, forOHr) {
        let FOH = forOHr || false;
        let scheduleDate = Utilities.getFormatedDateTime(parseInt(item.game_starts_in));
        let currentDate = Utilities.getFormatedDateTime(Date.now());
        var now = moment(currentDate);
        var end = moment(scheduleDate);
        var duration = moment.duration(end.diff(now));
        var hours = duration.asHours();
        var minutes = duration.asMinutes();
        return (minutes >= 0) && (hours <= 12);
    }
    static getHourDiff(date) {
        const scheduleDate = moment(Utilities.getFormatedDateTime(parseInt(date)));
        const currentDate = moment(Utilities.getFormatedDateTime(Date.now()));
        const diffHours = scheduleDate.diff(currentDate, 'hours', true); // returns decimal
        return diffHours;
    }

    static getExactValueContest = (pPer) => {
        let num = pPer && pPer.toString();
        if (num && num.includes('.')) {
            num = num.slice(0, (num.indexOf(".")) + 3);
        }
        if (num != undefined) {
            return num
        }
    }
    static minuteDiffValue(item) {
        let currentDate = Utilities.getFormatedDateTime(Date.now());
        let scheduleDate = Utilities.getFormatedDateTime(item.date);
        var now = moment(currentDate);
        var end = moment(scheduleDate);
        var duration = moment.duration(now.diff(end));
        var minutes = duration.asMinutes();
        return minutes;
    }
    static minuteDiffValueStock(item, timeToCompare) {
        let currentDate = Utilities.getFormatedDateTime(Date.now());
        let scheduleDate = Utilities.getFormatedDateTime(item.date);
        var now = moment(currentDate);
        var end = moment(scheduleDate);
        var duration = moment.duration(now.diff(end));
        var minutes = duration.asMinutes();
        return minutes <= timeToCompare;
    }
    static minuteDiffValueGeo() {
        let currDate = new Date();
        let vvvvsdv = currDate.getHours() + ":" + currDate.getMinutes() + ":" + currDate.getSeconds();
    }
    static getSec(date, configTime) {
        var dt;
        var isSafari = window.safari !== undefined;
        if (isSafari) {
            dt = moment(date).toDate()
        }
        else if (navigator.userAgent.match(/(iPod|iPhone|iPad)/) && navigator.userAgent.match(/AppleWebKit/)) {
            dt = moment(date).toDate()
        }
        else {
            dt = new Date(date);
        }
        dt.setSeconds(dt.getSeconds() + configTime + 3);
        let dateObj = Utilities.getUtcToLocal(dt)
        let game_starts_in = new Date(dateObj).getTime();
        let currentTime = Date.now()
        var seconds = Math.floor((game_starts_in - (currentTime)) / 1000);
        var minutes = Math.floor(seconds / 60);
        var hours = Math.floor(minutes / 60);
        var days = Math.floor(hours / 24);
        seconds = seconds - (days * 24 * 60 * 60) - (hours * 60 * 60) - (minutes * 60);
        return minutes < 0 ? -1 : seconds;
    }
    static getSecOther(date) {
        var dt;
        var isSafari = window.safari !== undefined;
        if (isSafari) {
            dt = moment(date).toDate()
        }
        else if (navigator.userAgent.match(/(iPod|iPhone|iPad)/) && navigator.userAgent.match(/AppleWebKit/)) {
            dt = moment(date).toDate()
        }
        else {
            dt = new Date(date);
        }
        dt.setSeconds(dt.getSeconds());
        let dateObj = Utilities.getUtcToLocal(dt)
        let game_starts_in = new Date(dateObj).getTime();
        let currentTime = Date.now()
        var seconds = Math.floor((game_starts_in - (currentTime)) / 1000);
        var minutes = Math.floor(seconds / 60);
        var hours = Math.floor(minutes / 60);
        var days = Math.floor(hours / 24);
        seconds = seconds - (days * 24 * 60 * 60) - (hours * 60 * 60) - (minutes * 60);
        return minutes < 0 ? -1 : seconds;
    }
    static getCurrentTime() {
        var currentdate = new Date();
        var datetime = currentdate.getDate() + "/"
            + (currentdate.getMonth() + 1) + "/"
            + currentdate.getFullYear() + " @ "
            + currentdate.getHours() + ":"
            + currentdate.getMinutes() + ":"
            + currentdate.getSeconds();
        return datetime;
    }
    static scrollToTop() {
        window.scrollTo(0, 0)
    }
    static kFormatter(num) {
        return Math.abs(num) > 9999 ? Math.sign(num) * ((Math.abs(num) / 1000).toFixed(1)) + 'K' : Math.sign(num) * Math.abs(num).toFixed(0)
    }
    static kLowerFormatter(num) {
        return Math.abs(num) > 9999 ? Math.sign(num) * (Math.floor(Math.abs(num) / 1000)) + 'K' : Math.sign(num) * Math.abs(num).toFixed(0)
    }
    static numberWithCommas(x) {
        if (x) {
            if (parseFloat(x) > 10000000)
                return Utilities.kFormatter(x)
            else
                return x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
        } return x
    }
    static showToast(message = "", duration = 2000, icon = 'icon-ic-info') {
        if (message != "" && TOAST && TOAST.showToast) {
            TOAST.showToast({ message: message, duration: duration, icon: icon });
        }
    }
    static handleAppBackManage = (pageType) => {
        if (window.ReactNativeWebView) {
            let data = {
                action: 'SessionKey',
                targetFunc: 'SessionKey',
                page: pageType,
                SessionKey: WSManager.getToken() ? WSManager.getToken() : WSManager.getTempToken() ? WSManager.getTempToken() : '',
            }
            window.ReactNativeWebView.postMessage(JSON.stringify(data));
        }
    }
    static sendProfileDataToApp = (profileData, action) => {
        if (window.ReactNativeWebView) {
            let data = {
                action: action,
                targetFunc: action,
                page: profileData,
                SessionKey: WSManager.getToken() ? WSManager.getToken() : WSManager.getTempToken() ? WSManager.getTempToken() : '',
            }
            window.ReactNativeWebView.postMessage(JSON.stringify(data));
        }
    }
    static getSelectedSportsForUrl(sports_id) {
        const Sports = SetFantasyList.getFantasyList()
        let selectedSports = sports_id;
        let sports_url = '';
        if (typeof sports_id == "undefined") {
            selectedSports = ls.get("selectedSports") || AppSelectedSport;
        }
        if (selectedSports != null) {
            sports_url = Sports.url && Sports.url[selectedSports] ? Sports.url[selectedSports].toLowerCase() : '';
        }
        if (SELECTED_GAMET == GameType.OpinionTradeFantasy) {
            sports_url = Utilities.getOTSelectedSportsForUrl(selectedSports)
        }
        return sports_url
    }
    static getPFSelectedSportsForUrl(sports_id) {
        let selectedSports = sports_id;
        let sports_url = '';
        if (typeof sports_id == "undefined") {
            selectedSports = PFSelectedSport && PFSelectedSport.name;
        }
        if (selectedSports != null) {
            sports_url = selectedSports.toLowerCase();
        }
        return sports_url
    }
    static getPFSelectedSportsID(sport) {
        let selectedSports = sport;
        let SID = ''
        let SLIST = ls.get('PFSportList')
        if (typeof sport == "undefined") {
            selectedSports = PFSelectedSport.sports_id;
        }
        if (selectedSports != null && SLIST) {
            for (var obj of SLIST) {
                if (obj.name.toLowerCase() === selectedSports) {
                    SID = obj.sports_id;
                    ls.set('PFSSport', obj)
                    setValue.setPFSelectedSport(obj);
                }
            }
        }
        return SID ? SID : PFDefaultSport.sports_id
    }
    static getPTSelectedSportsForUrl(sports_id) {
        let selectedSports = sports_id;
        let SID = ''
        let SLIST = SessionStorage.get('PTSportList')
        let sports_url = '';
        if (selectedSports != null && SLIST) {
            for (var obj of SLIST) {
                if (obj.sports_id === selectedSports) {
                    SID = obj.name;
                }
            }
            sports_url = SID.toLowerCase();
        }
        return sports_url
    }
    static getOTSelectedSportsForUrl(sports_id) {
        let selectedSports = sports_id;
        let SID = ''
        let SLIST = SessionStorage.get('OTSportList')
        let sports_url = '';
        if (selectedSports != null && SLIST) {
            for (var obj of SLIST) {
                if (obj.sports_id === selectedSports) {
                    SID = obj.name;
                }
            }
            sports_url = SID.toLowerCase();
        }
        return sports_url
    }
    static getGameTypeHash() {
        var lobbyHash = ''
        if (SELECTED_GAMET == GameType.Pred) {
            lobbyHash = '#prediction'
        }
        if (SELECTED_GAMET == GameType.OpenPred) {
            lobbyHash = '#open-predictor'
        }
        if (SELECTED_GAMET == GameType.Free2Play) {
            lobbyHash = '#freeToPlay'
        }
        if (SELECTED_GAMET == GameType.OpenPredLead) {
            lobbyHash = '#open-predictor-leaderboard'
        }
        if (SELECTED_GAMET == GameType.MultiGame) {
            lobbyHash = '#multigame'
        }
        if (SELECTED_GAMET == GameType.Pickem) {
            lobbyHash = '#pickem'
        }
        if (SELECTED_GAMET == GameType.Tournament) {
            lobbyHash = '#tournament'
        }
        if (SELECTED_GAMET == GameType.StockFantasy) {
            lobbyHash = '#stock-fantasy'
        }
        if (SELECTED_GAMET == GameType.StockFantasyEquity) {
            lobbyHash = '#stock-fantasy-equity'
        }
        if (SELECTED_GAMET == GameType.StockPredict) {
            lobbyHash = '#stock-prediction'
        }
        if (SELECTED_GAMET == GameType.LiveStockFantasy) {
            lobbyHash = '#live-stock-fantasy'
        }
        if (SELECTED_GAMET == GameType.PickFantasy) {
            lobbyHash = '#pick-fantasy'
        }
        if (SELECTED_GAMET == GameType.PickemTournament) {
            lobbyHash = '#pickem-tournament'
        }
        if (SELECTED_GAMET == GameType.PropsFantasy) {
            lobbyHash = '#props'
        }
        if (SELECTED_GAMET == GameType.CasualGames) {
            lobbyHash = '#casual'
        }
        if (SELECTED_GAMET == GameType.OpinionTradeFantasy) {
            lobbyHash = '#opinion-trade'
        }
        return lobbyHash
    }
    static getPFUrlSports() {
        var sportsId = PFSelectedSport;
        let url = window.location.href;
        if (url.includes("#")) {
            let urlArr = url.split("#");
            _Map(urlArr, (item) => {
                let selectedSports = item.toLowerCase();
                let SLIST = ls.get('PFSportList')
                for (var obj of SLIST) {
                    if (obj.name.toLowerCase() === selectedSports) {
                        sportsId = obj;
                        ls.set('PFSSport', sportsId)
                        setValue.setPFSelectedSport(sportsId);
                    }
                }
            })
        }
        sportsId = (sportsId === "null" || sportsId === null) ? PFDefaultSport : sportsId
        return sportsId
    }
    static getUrlSports() {
        const Sports = SetFantasyList.getFantasyList()
        var sportsId = AppSelectedSport;
        let url = window.location.href;
        if (url.includes("#")) {
            let urlArr = url.split("#");
            _Map(urlArr, (item) => {
                let selectedSports = item.toLowerCase();
                if (selectedSports in Sports) {
                    sportsId = Sports[selectedSports] + "";
                    ls.set('selectedSports', sportsId)
                    setValue.setAppSelectedSport(sportsId);
                }
            })
        }
        sportsId = (sportsId === "null" || sportsId === null) ? Sports.default_sport : sportsId
        return sportsId + "";
    }
    static setUrlParams = (LobyyData) => {
        let dateformaturl = Utilities.getFormatedDateTime(LobyyData.season_scheduled_date);
        dateformaturl = new Date(dateformaturl);
        let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
        let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
        dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();
        let urlParams = LobyyData.home + "-vs-" + LobyyData.away + "-" + dateformaturl;
        return urlParams.toLowerCase();
    }
    static replaceAll = (stringLabel, stringToFind, stringToReplace) => {
        const regex = '/';
        if (stringToFind === stringToReplace) return stringLabel;
        var temp = stringLabel;
        var index = temp.indexOf(stringToFind);
        while (index !== -1) {
            temp = temp.replace(stringToFind, stringToReplace);
            index = temp.indexOf(stringToFind);
        }
        return stringLabel.replaceAll(regex, stringToReplace);
    }
    static replaceNotifAll = (stringLabel, stringToFind, stringToReplace) => {
        if (stringToFind === stringToReplace) return stringLabel;
        var temp = stringLabel;
        var index = temp.indexOf(stringToFind);
        while (index !== -1) {
            temp = temp.replace(stringToFind, stringToReplace);
            index = temp.indexOf(stringToFind);
        }
        return temp;
    }
    static getMasterData() {
        return APP_MASTER_DATA || ''

        // const { sports_list } = store.getState()
        // return (APP_MASTER_DATA && { ...APP_MASTER_DATA, ...(SELECTED_GAMET == GameType.DFS ? { fantasy_list: sports_list[SELECTED_GAMET] } : { fantasy_list: [] }) }) || '';
    }
    static setMasterData(data) {
        APP_MASTER_DATA = data;
        ls.set('_ms', data)
    }
    static getAndroidAppVersion() {
        return ANDROID_APP_INSTALLED_VERSION;
    }
    static setAndroidAppVersion(version) {
        ANDROID_APP_INSTALLED_VERSION = version;
    }
    static getGameTypeSports() {
        var sportData = Utilities.getMasterData().sports_hub || [];
        let tempArray = []
        sportData.map((item, key) => {
            tempArray.push({
                sports_hub_id: item.sports_hub_id,
                game_key: item.game_key,
                allowed_sports: item.allowed_sports
            })
        })
        return tempArray;
    }
    static floorFigure(figure) {
        var d = Math.pow(10, 1);
        return (parseInt(figure * d) / d).toFixed(1);
    }
    static formatAmount(value) {
        if (typeof value !== 'number') {
            value = parseFloat(value);
        }
        if (value >= 10000000) {
            const croreValue = value / 10000000;
            return croreValue % 1 === 0 ? `${croreValue.toFixed(0)}cr` : `${croreValue.toFixed(0)}crore`;
        } else if (value >= 100000) {
            const lakhValue = value / 100000;
            return lakhValue % 1 === 0 ? `${lakhValue.toFixed(0)}l` : `${lakhValue.toFixed(0)}lakh`;
        }
        return value.toFixed(2);
    }
    static formatTrade(value) {
        if (typeof value !== 'number') {
            value = parseFloat(value);
        }
        if (value >= 10000000) {
            const croreValue = value / 10000000;
            return croreValue % 1 === 0 ? `${croreValue.toFixed(0)}cr` : `${croreValue.toFixed(0)}crore`;
        } else if (value >= 100000) {
            const lakhValue = value / 100000;
            return lakhValue % 1 === 0 ? `${lakhValue.toFixed(0)}l` : `${lakhValue.toFixed(0)}lakh`;
        }
        return value.toFixed(0);
    }
    // static getPrizeInWordFormat(number) {
    //     number = parseFloat(number)
    //     let numberName = number;
    //     let intVersion = Utilities.getMasterData().int_version
    //     if (intVersion == "1") {
    //         if (number <= 999999) {
    //             number = number.toFixed(0)
    //             number = new Intl.NumberFormat('en-US').format(number)
    //             numberName = number
    //         }
    //         else if (number >= 1000000 && number <= 9999999) {
    //             number = (number / 1000000).toFixed(2)
    //             number = new Intl.NumberFormat('en-US').format(number)
    //             numberName = number + " Million";
    //         }
    //         else if (number >= 10000000) {
    //             number = (number / 1000000).toFixed(0)
    //             number = new Intl.NumberFormat('en-US').format(number)
    //             numberName = number + " Million";
    //         }
    //     }
    //     else {
    //         if (number < 100000) {
    //             number = number.toFixed(0)
    //             number = new Intl.NumberFormat('en-IN').format(number)
    //             numberName = number
    //         }
    //         else if (number >= 100000 && number <= 999999) {
    //             number = (number / 100000).toFixed(1)
    //             number = new Intl.NumberFormat('en-IN').format(number)
    //             numberName = number + " Lakhs";
    //         }
    //         else if (number >= 1000000 && number <= 9999999) {
    //             number = (number / 100000).toFixed(1)
    //             number = new Intl.NumberFormat('en-IN').format(number)
    //             numberName = number + " Lakhs";
    //         }
    //         else if (number >= 10000000) {
    //             number = (number / 10000000).toFixed(1)
    //             number = new Intl.NumberFormat('en-IN').format(number)
    //             numberName = number + " Crores";
    //         }
    //     }
    //     return numberName;
    // }
    static getPrizeInWordFormat = (num) => {
        const number = parseFloat(num);
        const intVersion = Utilities.getMasterData().int_version;
        if (isNaN(number)) return num;
        if (intVersion == '1') {
          if (number < 1e6) {
            return new Intl.NumberFormat('en-US').format(Math.round(number));
          }
          if (number < 1e9) {
            return `${new Intl.NumberFormat('en-US').format((number / 1e6).toFixed(2))} Million`;
          }
          return `${new Intl.NumberFormat('en-US').format((number / 1e9).toFixed(2))} Billion`;
        } else {
          if (number < 1e5) {
            return new Intl.NumberFormat('en-IN').format(Math.round(number));
          }
          if (number < 1e6) {
            return `${new Intl.NumberFormat('en-IN').format((number / 1e5).toFixed(1))} Lakh`;
          }
          if (number < 1e7) {
            return `${new Intl.NumberFormat('en-IN').format((number / 1e5).toFixed(1))} Lakhs`;
          }
          return `${new Intl.NumberFormat('en-IN').format((number / 1e7).toFixed(1))} Crore`;
        }
      };
    static isValidPhoneNumber = (phone) => {
        if (!phone) {
            return false;
        }
        let formatedNum = parsePhoneNumberFromString(phone.toString());
        return formatedNum && formatedNum.isValid();
    }
    static isValidPhoneNotMandate = (phone) => {
        let formatedNum = parsePhoneNumberFromString(phone.toString());
        return formatedNum && formatedNum.isValid();
    }
    static setPathName = (pathName, from) => {
        if (window.ReactNativeWebView) {
            let data = {
                action: from,
                pathName: pathName,
                targetFunc: from
            }
            window.ReactNativeWebView.postMessage(JSON.stringify(data));
        }
    }
    static handelNativeGoogleLogin(mcontex) {
        window.addEventListener('message', (e) => {
            if (e.data == null) { return }
            if (e.data.locale != undefined) {
                WSManager.setAppLang(e.data.locale);
            }
            if (e.data.UserProfile != undefined) {
                WSManager.setProfile(e.data.UserProfile);
            }
            if (e.data.LoginSessionKey != '' && e.data.LoginSessionKey != undefined) {
                WSManager.setToken(e.data.LoginSessionKey);
            }
            if (e.data.isMobileApp != '' && e.data.isMobileApp != undefined) {
                WSManager.setIsMobileApp(e.data.isMobileApp);
            }
            if (e.data.action == 'push' && e.data.type == 'deviceid') {
                if (e.data.token && e.data.token != WSC.DeviceToken.getDeviceId()) {
                    WSC.DeviceToken.setDeviceId(e.data.token);
                    if (mcontex && mcontex.updateDeviceToken) {
                        mcontex.updateDeviceToken();
                    }
                }
            }
        });
    }
    static setCpSession(src = null) {
        if (window.ReactNativeWebView) return null
        if (src) {
            window.sessionStorage.setItem("c367d", encodeURIComponent(src));
        } else {
            const urlParams = new URLSearchParams(window.location.search);
            const utm_source = urlParams.get('utm_source');
            let getcp = this.getCpSessionPath()
            if (getcp.includes(utm_source)) return null
            if (utm_source) {
                window.sessionStorage.setItem("c367d", encodeURIComponent(window.location.search));
            }
        }
    }
    static getDeviceType() {
        let device_type = window.ReactNativeWebView ? (WSManager.getIsIOSApp() ? WSC.deviceTypeIOS : WSC.deviceTypeAndroid) : WSC.deviceType
        return device_type;
    }
    static getCpSession() {
        if (window.ReactNativeWebView) return null
        const urlParams = new URLSearchParams(decodeURIComponent(window.sessionStorage.getItem("c367d")));
        return {
            source: urlParams.get('utm_source') || '',
            medium: urlParams.get('utm_medium') || '',
            campaign: urlParams.get('utm_campaign') || '',
            term: urlParams.get('utm_term') || '',
            content: urlParams.get('utm_content') || '',
        }
    }
    static getRandomRefrenceId() {
        let uid = Math.floor((Math.random() * 999999999 * 888888) + 1)
        return uid;
    }
    static getCpSessionPath() {
        if (window.ReactNativeWebView) return null
        return decodeURIComponent(window.sessionStorage.getItem("c367d"))
    }
    static bannedStateToast(bn_state) {
        if (bn_state == 1) {
            Utilities.showToast(AppLabels.FREE_CONTEST_INSTED, 3000)
        }
        if (bn_state == 2) {
            Utilities.showToast(AppLabels.USER_FROM_BANNED_STATE_ARE_NOT_ALLOWED, 3000)
        }
    }
    static bannedStateStatus = (bn_state, entry_fee = 1, isJoined = 0) => {
        if (bn_state) {
            if ((bn_state == 1 || bn_state == 2) && entry_fee > 0 && isJoined == 0) {
                return true;
            } else {
                return false;
            }
        }
    }
    static setScreenName(key = null) {
        let data = {
            targetFunc: 'setScreenName',
            screen_name: key ? `${MetaData.template} | ${MetaData[key].title}` : window.location.pathname
        }
        if (window.ReactNativeWebView) {
            window.ReactNativeWebView.postMessage(JSON.stringify(data));
        }
    }
    static gtmEventFire(event, object = {}, is_direct = false) {
        let eventPayload = {
            ...(!is_direct && { 'user_id': WSManager.getProfile().user_unique_id }),
            ...(!is_direct && { 'user_name': WSManager.getProfile().user_name }),
            ...object
        }
        if (window.ReactNativeWebView) {
            let data = {
                targetFunc: 'gtmEventFire',
                event: event,
                Payload: eventPayload
            }
            window.ReactNativeWebView.postMessage(JSON.stringify(data));
        } else {
            if (window.dataLayer) {
                window.dataLayer.push({
                    'event': event,
                    ...eventPayload
                })
            }
        }
    }
    static getLineupPosCount() {
        return new Promise((resolve, reject) => {
            let lineupData = ls.get('Lineup_data')
            let positions = []
            function count_duplicate(a) {
                let counts = {}
                for (let i = 0; i < a.length; i++) {
                    if (counts[a[i]]) {
                        counts[a[i]] += 1
                    } else {
                        counts[a[i]] = 1
                    }
                }
                return counts
            }
            lineupData && lineupData.length > 0 && lineupData.forEach(function (obj) {
                positions.push(obj.position)
            })
            resolve(count_duplicate(positions))
        })
    }
    static setH2hData(dataFromConfirmPopUp, contest_id) {
        WSManager.setH2hMessage(true);
        ls.set('h2hTab', true);
        if (dataFromConfirmPopUp.FixturedContestItem && dataFromConfirmPopUp.FixturedContestItem.is_scratchwin == 1 && Utilities.getMasterData().a_scratchwin == 1) {
            WSManager.setActiveScratch({
                contest_id: contest_id,
                is_scratchwin: true
            })
        }
    }
    static geoLocationChanges(b_s) {
        let geoPlayFree = localStorage.getItem('geoPlayFree')
        let latlongv = localStorage.getItem('encodedLatLong') == 0 ? true : false
        let bslist = ls.get('bslist')
        let { master_state_id } = WSManager.getProfile()
        let { a_country, bs_sa, bs_a } = Utilities.getMasterData();
        let _banStates = Object.keys(bslist || {});
        const [country, bannedState] = b_s
        const banStates = bannedState ? _banStates.filter((obj) => obj == bannedState) : _banStates.filter((obj) => obj == master_state_id)
        if (WSManager.loggedIn()) {
            if (bs_a == 0) {
                localStorage.setItem('banned_on', 0)
            }
            else {
                if (bs_a == 1) {
                    if (!latlongv && banStates.length == 0) {
                        localStorage.setItem('banned_on', 0)
                    }
                    if (!latlongv && banStates.length != 0) {
                        localStorage.setItem('banned_on', 2)
                    }
                    if (latlongv && geoPlayFree == 'true') {
                        localStorage.setItem('banned_on', 1)
                    }
                    if (window.ReactNativeWebView) {
                        if (!latlongv && geoPlayFree == true) {
                            localStorage.setItem('banned_on', 1)
                        }
                    }
                }
            }
        }
        if (b_s) {
            if (a_country && a_country.includes(country) == true) {
                if (bs_sa == "0") {
                    localStorage.setItem('playFreeContest', 'false')
                    window.location.assign('/banned-state');
                }
                else {
                    localStorage.setItem('playFreeContest', 'true')
                }
            }
            else if (a_country && a_country.includes(country) == false) {
                window.location.assign('/banned-state');
            }
        }
    }
    static aadharConfirmation(aadhar_data, props) {
        if (aadhar_data.aadhar_status == "0" && (aadhar_data.aadhar_detail.aadhar_id)) {
            Utilities.showToast(AppLabels.VERIFICATION_PENDING_MSG, 3000);
            props.history.push({ pathname: '/aadhar-verification' })
        }
        else {
            Utilities.showToast(AppLabels.AADHAAR_NOT_UPDATED, 3000);
            props.history.push({ pathname: '/aadhar-verification' })
        }
    }
    static approxeq(svr_time, epsilon = null) {
        return new Promise((resolve, reject) => {
            resolve(true)
        })
    }
    static setSocketEve(obj, is_direct = false) {
        const _obj = _cloneDeep(obj)
        let _skev = ls.get('_skev') || []
        return new Promise((resolve, reject) => {
            if (obj != undefined) {
                let _local_time = Math.round(Date.now() / 1000)
                Utilities.approxeq(_obj.time).then(res => {
                    let _data = {
                        ..._obj,
                        local_time: _local_time,
                    }
                    if (_obj.over_time) {
                        if (is_direct) {
                            _data = {
                                ..._data,
                                timer_date: _obj.market_date_time + Number(_obj.over_time) + 3,
                            }
                        } else {
                            _data = {
                                ..._data,
                                timer_date: _local_time + Number(_obj.over_time) + 2,
                            }
                        }
                    }
                    if (_filter(_skev, o => o.collection_id == _data.collection_id).length > 0) {
                        _skev = _Map(_skev, (obj) => {
                            if (obj.collection_id == _data.collection_id) {
                                obj = _data
                            }
                            return obj;
                        })
                        ls.set('_skev', _skev)
                    } else {
                        ls.set('_skev', [..._skev, _data])
                    }
                    resolve(_data)
                }).catch(err => {
                    let myConfirmWindow = window.confirm("Your device date is inaccurate, adjust your clock and try again")
                    if (myConfirmWindow == true || myConfirmWindow == false) {
                        window.location.reload()
                    }
                })
            }
        })
    }
    static removeSoketEve(collection_id) {
        let _skev = ls.get('_skev')
        let _arr = _filter(_skev, o => o.collection_id != collection_id)
        ls.set('_skev', _arr);
    }
    static exportFunction = (query_string, export_url) => {
        var query_string = query_string;
        let sessionKey = WSManager.getToken();
        query_string += "&Sessionkey" + "=" + sessionKey;
        let target_url = WSC.userURL + export_url + query_string
        if (window.ReactNativeWebView) {
            setTimeout(() => {
                let data = {
                    action: "external_link",
                    type: 'external_link',
                    targetFunc: "external_link",
                    url: target_url,
                };
                sendMessageToApp(data)
            }, 100);
        } else {
            window.open(target_url, '_blank');
        }
    }
    static downloadFile = (fileURL, meta = {}) => {
        var filename = fileURL.substring(fileURL.lastIndexOf('/') + 1);
        if (!window.ActiveXObject) {
            if (navigator.userAgent.toLowerCase().match(/(ipad|iphone|safari)/) && navigator.userAgent.search("Chrome") < 0) {
                var save = document.createElement('a');
                save.href = fileURL;
                save.target = '_blank';
                save.download = filename;
                document.location = save.href;
            }
            else if (navigator.userAgent.toLowerCase().match(/(android)/)) {
                if (window.ReactNativeWebView) {
                    let data = {
                        action: 'download',
                        targetFunc: 'download',
                        type: 'team',
                        url: fileURL,
                        meta: { "file_name": filename, ...meta }
                    }
                    sendMessageToApp(data);
                }
                else {
                    let save = document.createElement('a');
                    save.href = fileURL;
                    save.target = '_blank';
                    save.download = filename;
                    var evt = new MouseEvent('click', {
                        'view': window,
                        'bubbles': true,
                        'cancelable': false
                    });
                    save.dispatchEvent(evt);
                    (window.URL || window.webkitURL).revokeObjectURL(save.href);
                }
            }
            else {
                fetch(fileURL)
                    .then(response => {
                        return response.blob();
                    })
                    .then(blob => {
                        const url = window.URL.createObjectURL(new Blob([blob]));
                        const link = document.createElement('a');
                        link.href = url;
                        link.setAttribute('download', filename);
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                    })
                    .catch(error => {
                    });
            }
        }
        else if (!!window.ActiveXObject && document.execCommand) {
            var _window = window.open(fileURL, '_blank');
            _window.document.close();
            _window.document.execCommand('SaveAs', true, filename)
            _window.close();
        }
    }
    static getPropsIds(sports_id) {
        return PROPS_IDS[sports_id] || {};
        // const propsIds=[]; 
        // Object.keys(PROPS_IDS).forEach(key => {
        //     PROPS_IDS[key].map((item)=>{
        //       propsIds.push(item);
        //     })

        // });
        // return propsIds;
    }
    static setPropsIds(data, sports_id) {
        PROPS_IDS[sports_id] = data;
    }
    static setSelectedSports = (sports_id) => {
        ls.set('selectedSports', sports_id)
    }
    static getPayoutMdta() {
        return PROPS_PAYOUT_MDT || {};
    }
    static setPayoutMdta(data) {
        PROPS_PAYOUT_MDT = data;
    }
    static formatPrizePool(value) {
        if (typeof value !== 'number') {
            value = parseFloat(value);
        }
        if (value >= 10000000) {
            const croreValue = value / 10000000;
            return croreValue % 1 === 0 ? `${croreValue.toFixed(2)} crore` : `${croreValue.toFixed(2)} crore`;
        } else if (value >= 100000) {
            const lakhValue = value / 100000;
            return lakhValue % 1 === 0 ? `${lakhValue.toFixed(2)} lakh` : `${lakhValue.toFixed(2)} lakh`;
        }
        return value % 1 === 0 ? `${value.toFixed(0)}` : `${value.toFixed(2)}`;
    }
    static propsDarkThemeStatus() {
        //  return  true; 
        let whref = window.location.href;
        if (SELECTED_GAMET == GameType.PropsFantasy && !whref.includes("sports-hub")) {
            if (Utilities.getMasterData().allow_props.dark_mode === '1') {
                return true;
            }
            return false;
        }

    }
    static OT_IMG_URL(image, endPoints) {
        const url = process.env.REACT_APP_S3_URL + 'upload/' + endPoints + image;
        if (image) {
            return url;
        }
        return '';
    }
    static bannedStateStatus = (bn_state, entry_fee = 1, isJoined = 0) => {
        if (bn_state) {
            if ((bn_state == 1 || bn_state == 2) && entry_fee > 0 && isJoined == 0) {
                return true;
            } else {
                return false;
            }
        }
        return false;
    }
    static showTime = (item) => {
        if (item) {
            const showTime = moment.utc(item.season_scheduled_date).diff(moment.utc(), 'minutes') > 60;
            return showTime
        }
        return false;
    }
}
export function parseURLDate(date) {
    let dateformaturl = Utilities.getUtcToLocal(date);
    dateformaturl = new Date(dateformaturl);
    let dateformaturlDate = ("0" + dateformaturl.getDate()).slice(-2)
    let dateformaturlMonth = ("0" + (dateformaturl.getMonth() + 1)).slice(-2)
    dateformaturl = dateformaturlDate + '-' + dateformaturlMonth + '-' + dateformaturl.getFullYear();
    return dateformaturl;
}
function createSlug(str) {
    return str
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '') 
        .replace(/\s+/g, '-')         
        .replace(/-+/g, '-');
}
export async function BannerRedirectLink(result, props) {
    const { banner_type_id, name } = result
    Utilities.gtmEventFire('banner_click', {
        banner_type_id,
        banner_name: name
    }, false)
    if (result.banner_type_id == 1) {
        let dateformaturl = parseURLDate(result.schedule_date); 
        let leagueNameSlug = createSlug(result.league_name);
        // let contestListingPath = Utilities.getSelectedSportsForUrl().toLowerCase() + '/contest-listing/' + result.collection_master_id + '/' + result.home + "-vs-" + result.away + "-" + dateformaturl + "?sgmty=" + btoa(SELECTED_GAMET);
        let finalSlug = leagueNameSlug + '-' + result.home.toLowerCase() + '-vs-' + result.away.toLowerCase() + '-' + dateformaturl;

let basePath = Utilities.getSelectedSportsForUrl().toLowerCase();
if (!basePath.startsWith('/')) {
    basePath = '/' + basePath;
}
let contestListingPath = basePath + '/contest-listing/' + result.collection_master_id + '/'
  + finalSlug + '?sgmty=' + btoa(SELECTED_GAMET);
        props.history.push({ pathname: contestListingPath });
    }
    else if (result.banner_type_id == 2) {
        props.history.push({ pathname: '/refer-friend' });
    }
    else if (result.banner_type_id == 3) {
        props.history.push({ pathname: '/add-funds' });
    }
    else if (result.banner_type_id == 4) {
        if (result.target_url.includes('legality')) {
            props.history.push({ pathname: '/legality' });
        } else if (result.target_url.includes('/refer-friend')) {
            props.history.push({ pathname: '/refer-friend' });
        } else if (result.target_url.includes('/add-funds')) {
            props.history.push({ pathname: '/add-funds' });
        } else if (result.target_url.includes('feature/rookie')) {
            props.history.push({ pathname: '/feature/rookie' });
        } else {
            if (result.target_url.includes('http')) {
                let check = await checkSponserUrlDomain(result.target_url, process.env.REACT_APP_BASE_URL)
                if (check) {
                    if (window.ReactNativeWebView) {
                        let pathName = result.target_url;
                        if (pathName.includes("https") || pathName.includes("http")) {
                            const domainRemoved = pathName.replace(/^https?:\/\/[^/]+/, "");
                            props.history.push(domainRemoved);
                        } else {
                            props.history.push(pathName);
                        }
                    } else {
                        window.open(result.target_url, "_blank")
                    }
                }
                else {
                    if (window.ReactNativeWebView) {
                        setTimeout(() => {
                            let data = {
                                action: "external_link",
                                type: 'external_link',
                                targetFunc: "external_link",
                                url: result.target_url,
                            };
                            sendMessageToApp(data)
                        }, 100);
                    } else {
                        window.open(result.target_url, "_blank")
                    }
                }
            }
        }
    }
}
export function checkSponserUrlDomain(sponserUrl, baseUrl) {
    var isPathSame = false;
    const sponserUrlPath = new URL('', sponserUrl);
    const baseUrlPath = new URL('', baseUrl);
    if (sponserUrlPath.hostname.replace('www.', '') == baseUrlPath.hostname.replace('www.', '')) {
        isPathSame = true;
    }
    return isPathSame;
}
export function callNativeRedirection(url) {
    let data = {
        action: 'bannerLinkRedirection',
        targetFunc: 'bannerLinkRedirection',
        type: 'link',
        url: url,
    }
    window.ReactNativeWebView.postMessage(JSON.stringify(data));
}
export function getImageBaseUrl(image) {
    let IMAGE_BASE_URL = Utilities.getS3URL(image);
    return process.env.NODE_ENV === 'production' ? IMAGE_BASE_URL : require('./../assets/img/' + image);
}
export function _handleWKeyDown(event) {
    const BACKSPACE = 8;
    const LEFT_ARROW = 37;
    const RIGHT_ARROW = 39;
    const DELETE = 46;
    const ENTER = 13;
    var isValidKey = event.keyCode === ENTER || event.keyCode === BACKSPACE || event.keyCode === LEFT_ARROW || event.keyCode === RIGHT_ARROW || event.keyCode === DELETE;
    if (this && event.target instanceof HTMLInputElement) {
        const regex = /^[0-9\b]+$/;
        if (event.key !== '' && !regex.test(event.key) && !isValidKey) {
            event.preventDefault();
        }
    }
}
export function isValidJson(text) {
    if (typeof text !== "string") {
        return false;
    }
    else {
        return true;
    }
}
export function checkBanState(selectedFixture, CustomHeader, isFrom, isShare) {
    let isFromShare = isShare || false
    let isValid = true;
    if (BanStateEnabled) {
        let banStates = Object.keys(Utilities.getMasterData().banned_state || {});
        let freeEntry = selectedFixture ? selectedFixture.entry_fee > 0 : false;
        if (!WSManager.getProfile().master_state_id && freeEntry && Utilities.getMasterData().a_aadhar != "1") {
            isValid = false;
            CustomHeader.showBanStateModal({ isFrom: isFrom ? isFrom : 'CL', isFromShare: isFromShare || false });
        } else if (banStates.includes(WSManager.getProfile().master_state_id) && freeEntry) {
            isValid = false;
            CustomHeader.showBanStateMSGModal({ isFrom: isFrom ? isFrom : 'CL', title: 'You are unable to enter contests', Msg1: 'Sorry, but players from ', Msg2: ' are not able to enter contests at this time', isFromShare: isFromShare || false });
        }
    }
    return isValid;
}
export function checkIsRealMoney(cItem) {
    if (cItem.prize_type == 1 && cItem.currency_type == 1 && cItem.entry_fee > 0) {
        return true;
    }
    var realAmount = 0;
    let prizeData = cItem.prize_distibution_detail ? cItem.prize_distibution_detail : cItem.prize_distribution_detail || [];
    if (SELECTED_GAMET == GameType.PickFantasy) {
        prizeData = JSON.parse(prizeData)
    }
    prizeData && prizeData.map(function (lObj, lKey) {
        let amount = 0;
        if (lObj.max_value) {
            amount = parseFloat(lObj.max_value);
        } else {
            amount = parseFloat(lObj.amount);
        }
        if (lObj.prize_type == 1) {
            realAmount = realAmount + amount;
        }
    })
    if (realAmount > 0) {
        return true;
    }
    return false;
}
export {
    Utilities
};
export function checkFlow(nextStepData) {
    let pathName = '/' + nextStepData.data.next_step;
    if (nextStepData.data.next_step === 'login_success') {
        WSManager.setToken(nextStepData.data.Sessionkey);
        pathName = '/lobby';
    } else if (nextStepData.data.next_step === 'phone') {
        pathName = '/pick-mobile';
    }
    return { pathname: pathName, state: { nextStepData: nextStepData } }
}
export function isFooterTab(tab_key) {
    let allFooterTabs = DASHBOARD_FOOTER.tabs;
    for (let i = 0; i < allFooterTabs.length; i++) {
        if (allFooterTabs[i].tab_key === tab_key) {
            return true;
        }
    }
    return false;
}
export function sendMessageToApp(action) {
    if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify(action));
    }
}
export function blobToFile(theBlob, fileName) {
    theBlob.lastModifiedDate = new Date();
    theBlob.name = fileName;
    return new File([theBlob], fileName, { name: fileName, lastModifiedDate: Date.now() });
}
export function compressImg(mfile, options) {
    const imageCompression = require('browser-image-compression').default;
    return imageCompression(mfile, options);
}
export function checkSame(date1, date2) {
    return moment(date1).isSame(date2);
}
export function isDateTimePast(season_scheduled_date) {
    let date = moment(season_scheduled_date).utc(true).local().valueOf()
    let now = moment().utc().local().valueOf();
    return now > date;
}
export function IsGameTypeEnabled(gameKey) {
    let testArray = Utilities.getMasterData().sports_hub.filter(obj => obj.game_key == gameKey)
    return testArray.length > 0 ? true : false
}
export function SportsSchedule({ item = {}, timerCallback = () => { } }) {
    const { season_scheduled_date, end_scheduled_date, game_starts_in } = item
    const toLocal = (date, format = '') => {
        return moment(date).utc(true).local().format(format);
    }
    const _startD = toLocal(season_scheduled_date, 'DD')
    const _endD = toLocal(end_scheduled_date, 'DD')
    const _startM = toLocal(season_scheduled_date, 'MM')
    const _endM = toLocal(end_scheduled_date, 'MM')
    const _startY = toLocal(season_scheduled_date, 'YYYY')
    const _endY = toLocal(end_scheduled_date, 'YYYY')
    return (
        <>
            {
                Utilities.showCountDown(item) ?
                    <span className="tour-timer-color">
                        {game_starts_in && <CountdownTimer timerCallback={() => timerCallback(item)} deadlineTimeStamp={game_starts_in} />}
                    </span>
                    :
                    <>
                        {
                            (_endD > _startD || Number(_endM) > Number(_startM) || Number(_endY) > Number(_startY)) ?
                                <>
                                    {
                                        `${toLocal(season_scheduled_date, 'DD MMM, hh:mm A')} - ${toLocal(end_scheduled_date, 'DD MMM, hh:mm A')}`
                                    }
                                </>
                                :
                                <>
                                    {
                                        `${toLocal(season_scheduled_date, 'DD MMM, hh:mm A')} - ${toLocal(end_scheduled_date, 'hh:mm A')}`
                                    }
                                </>
                        }
                    </>
            }
        </>
    )
}
export function addOrdinalSuffix(number) {
    if (!number) return 0;
    const suffixes = ['th', 'st', 'nd', 'rd'];
    const absNumber = Math.abs(number);
    const lastTwoDigits = absNumber % 100;
    let suffix;
    if (lastTwoDigits >= 11 && lastTwoDigits <= 13) {
        suffix = suffixes[0];
    } else {
        const lastDigit = absNumber % 10;
        suffix = suffixes[lastDigit] || suffixes[0];
    }
    return `${number}${number == 0 ? '' : suffix}`;
}
export function convertToTimestamp(date) {
    return new Date(Utilities.getUtcToLocal(date)).getTime()
}
export function prizeDataInclude(arr) {
    let _arr = _Map(arr, (obj) => {
        let prize_data = []
        switch (true) {
            case obj.bonus > 0:
                prize_data.push({ prize_type: '0', amount: obj.bonus })
                break;
            case obj.amount > 0:
                prize_data.push({ prize_type: '1', amount: obj.amount })
                break;
            case obj.coin > 0:
                prize_data.push({ prize_type: '2', amount: obj.coin })
                break;
            case obj.merchandise != '':
                prize_data.push({ prize_type: '3', name: obj.merchandise })
                break;
            default:
                break;
        }
        return { ...obj, prize_data }
    })
    return _arr;
}
export function getPropsName(list, id) {
    const obj = _filter(list, o => o.prop_id == id)[0] || {}
    return obj.name
}
export function getSelectedSports(bool = false) {
    const { default_sport } = Utilities.getMasterData()
    return bool ? default_sport : (ls.get('selectedSports') || default_sport)
}
export function setPickedGameType(value) {
    let strObj = JSON.stringify(value);
    store.dispatch(Actions.gameTypeHandler(value));
    localStorage.setItem('SHGT', btoa(strObj));
}
export function isDesktop() {
    const breakpoint = 767;
    const windowWidth = window.innerWidth
    const { sports_hub = [], default_sport } = Utilities.getMasterData()
    const { GameType } = store.getState()
    let gameType = (sports_hub || []).find(item => item.game_key == GameType) || sports_hub[0];
    let is_desktop_val = gameType.is_desktop == 1 ? 0 : gameType.is_desktop
    const _finalBreakpoint = windowWidth > breakpoint && gameType && is_desktop_val == 1 && Constants.ModuleRedirect.includes(GameType)
    return {
        is_desktop: _finalBreakpoint,
        game_key: GameType || sports_hub[0].game_key,
        game_route: Constants.GAME_ROUTE[GameType] || '',
        selected_game: AppSelectedSport || default_sport,
        is_desktop_val: is_desktop_val
    }
}
export function headerBalUpdate() {
    try {
        store.dispatch(Actions.headerBalUpdate())
    } catch (error) {
    }
}
export function headerProfileUpdate() {
    try {
        store.dispatch(Actions.headerProfileUpdate())
    } catch (error) {
    }
}
export function headerNotifUpdate() {
    try {
        store.dispatch(Actions.headerNotifUpdate())
    } catch (error) {
    }
}
export function headerFitlerToggle(bool) {
    try {
        store.dispatch(Actions.headerFitlerToggle(bool))
    } catch (error) {
    }
}
export function getValueByKey(obj, key) {
    for (const prop in obj) {
        if (obj.hasOwnProperty(prop)) {
            if (prop === key) {
                return obj[prop];
            } else if (typeof obj[prop] === 'object') {
                const result = getValueByKey(obj[prop], key);
                if (result !== undefined) {
                    return result;
                }
            }
        }
    }
    return undefined;
}
export function getDashboardPath(path, SELECTED_GAMET) {
    try {
        if (SELECTED_GAMET) {
            return `/${path}/${Constants.GAME_ROUTE[SELECTED_GAMET]}`
        } else {
            return '/sports-hub'
        }
    } catch (error) {
    }
}
export function gotoDetails(NotificationData, contentData, props) {
    ls.remove("spotlightActive")
    ls.remove("selectedSpotlight")
    ls.remove("selectedLeagueId")
    if (!NotificationData.notification_type) {
        return true;
    }
    let pushStockType = ['80', '81', '82', '83', '84', '85', '86', '87', '88'];
    let myContestTypes = ['32', '34', '35', '44'];
    let walletTypes = ['2', '3', '4', '5', '7', '9', '11', '33'];
    let transaction = ['17', '18', '19', '20', '21', '22', '25', '26', '27', '28', '30', '31', '45', '48', '49', '63', '65', '57', '52', '55', '70', '67', '69', '73', '41', '74'];
    let prediction = ['39', '42', '40'];
    let stockF = ['71', '72'];
    let feedback = ['29']
    let pickem = ["50", '51'];
    let profile = ['15', '16'];
    let reffrnd = ['6', '8', '10', '12', '14', '43']
    let xpPoint = ['24'];
    let pickfantasy = ['62', '64'];
    let propsFantasy = ['53', '54'];
    let OpenPredictorPool = ['58', '56'];
    let dfsTournament = ['36'];
    let opinionTrade = ['46', '47'];
    let LiveFantasy = ['66', '68'];
    let affiliateProgram = ['23'];
    let OpenPredictorPrize = ['59', '60', '61'];
    let LiveQuiz = ['75', '76', '77', '78', '79'];
    if (LiveQuiz.indexOf(NotificationData.notification_type) > -1) {
        WSManager.setPickedGameType(GameType.LiveQuiz)
        if (NotificationData.notification_type == '75' || NotificationData.notification_type == '79') {
            props.history.push({ pathname: '/my-contests/live-quiz', state: { from: 'notification' } });
        }
        if (NotificationData.notification_type == '77') {
            props.history.push('/my-contests/live-quiz?contest=completed');
        }
        if (NotificationData.notification_type == '78' || NotificationData.notification_type == '76') {
            props.history.push('/lobby/live-quiz');
        }
    }
    if (pushStockType.indexOf(NotificationData.notification_type) > -1) {
        if (contentData.stock_type && contentData.stock_type == '1') {
            WSManager.setPickedGameType(Constants.GameType.StockFantasy)
        } else if (contentData.stock_type && contentData.stock_type == '2') {
            WSManager.setPickedGameType(Constants.GameType.StockFantasyEquity)
        } else if (contentData.stock_type && contentData.stock_type == '3') {
            WSManager.setPickedGameType(Constants.GameType.StockPredict)
        } else if (contentData.stock_type && contentData.stock_type == '4') {
            WSManager.setPickedGameType(Constants.GameType.LiveFantasy)
        }
        if (NotificationData.notification_type == '80' || NotificationData.notification_type == '83' || NotificationData.notification_type == '84' || NotificationData.notification_type == '86') {
            props.history.push("/sports-hub#" + Utilities.getSelectedSportsForUrl())
            props.history.push({ pathname: '/lobby', state: { stockStatistic: false } });
        }
        else if (NotificationData.notification_type == '85' || NotificationData.notification_type == '88') {
            let pushListingObj = {}
            pushListingObj['category_id'] = contentData.category_id;
            pushListingObj['collection_id'] = contentData.collection_id;
            props.history.push("/sports-hub#" + Utilities.getSelectedSportsForUrl())
            props.history.push({ pathname: '/lobby', state: { contestListing: true, pushListing: pushListingObj } });
        }
        else if (NotificationData.notification_type == '81' || NotificationData.notification_type == '82') {
            props.history.push("/sports-hub#" + Utilities.getSelectedSportsForUrl())
            props.history.push({ pathname: '/lobby', state: { stockStatistic: true } });
        }
    }
    if (OpenPredictorPrize.indexOf(NotificationData.notification_type) > -1) {
        WSManager.setPickedGameType(GameType.OpenPredLead)
        if (NotificationData.notification_type == "59") {
            props.history.push('/leaderboard');
        }
        if (NotificationData.notification_type == "60") {
            props.history.push({ pathname: '/leaderboard', state: { notification_type: NotificationData.notification_type } });
        }
        if (NotificationData.notification_type == "61") {
            props.history.push({ pathname: '/leaderboard', state: { notification_type: NotificationData.notification_type } });
        }
    }
    if (LiveFantasy.indexOf(NotificationData.notification_type) > -1) {
        WSManager.setPickedGameType(Constants.GameType.LiveFantasy)
        if (contentData.sports_id) {
            ls.set('selectedSports', contentData.sports_id);
            setValue.setAppSelectedSport(contentData.sports_id);
        }
        if (NotificationData.notification_type == '66') {
            props.history.push({ pathname: '/my-contests', state: { from: 'notification' } });
        }
        if (NotificationData.notification_type == '68') {
            props.history.push('/my-contests/live-fantasy?contest=completed');
        }
    }
    if (opinionTrade.indexOf(NotificationData.notification_type) > -1) {
        WSManager.setPickedGameType(GameType.OpinionTradeFantasy)
        if (contentData.sports_id) {
            ls.set('selectedSports', contentData.sports_id);
            setValue.setAppSelectedSport(contentData.sports_id);
        }
        if (NotificationData.notification_type == '46') {
            props.history.push({ pathname: '/my-contests/opinion-trade', state: { from: 'notification' } });
        }
        if (NotificationData.notification_type == '47') {
            props.history.push({ pathname: '/my-contests/opinion-trade', state: { from: 'notification' } });
        }
    }
    if (dfsTournament.indexOf(NotificationData.notification_type) > -1) {
        if (contentData.sports_id) {
            ls.set('selectedSports', contentData.sports_id);
            setValue.setAppSelectedSport(contentData.sports_id);
        }
        if (NotificationData.notification_type == '36') {
            props.history.push({ pathname: `${contentData.sports_id}/dfs-tournament-detail/${contentData.tournament_id}` });
        }
    }
    if (OpenPredictorPool.indexOf(NotificationData.notification_type) > -1) {
        WSManager.setPickedGameType(GameType.OpenPred)
        if (NotificationData.notification_type == '56') {
            props.history.push("/lobby#")
        }
        if (NotificationData.notification_type == "58") {
            props.history.push('/my-contests/open-predictor-pool?contest=completed');
        }
    }
    if (pickfantasy.indexOf(NotificationData.notification_type) > -1) {
        WSManager.setPickedGameType(GameType.PickFantasy)
        if (contentData.sports_id) {
            const PFSSport = ls.get('PFSportList');
            const PFSSportList = PFSSport.filter(obj => obj.sports_id == contentData.sports_id)
            ls.set('PFSSport', PFSSportList[0]);
        }
        if (NotificationData.notification_type == "62") {
            props.history.push({ pathname: '/my-contests', state: { from: 'notification' } });
        }
        if (NotificationData.notification_type == "64") {
            props.history.push('/my-contests/picks-fantasy?contest=completed');
        }
    }
    if (propsFantasy.indexOf(NotificationData.notification_type) > -1) {
        WSManager.setPickedGameType(GameType.PropsFantasy)
        if (contentData.sports_id) {
            ls.set('selectedSports', contentData.sports_id);
            setValue.setAppSelectedSport(contentData.sports_id);
        }
        if (NotificationData.notification_type == '53') {
            props.history.push('/my-contests?contest=upcoming');
        }
        if (NotificationData.notification_type == '54') {
            props.history.push('/my-contests/props-fantasy?contest=completed');
        }
    }
    if (stockF.indexOf(NotificationData.notification_type) > -1) {
        if (contentData.stock_type == '1') {
            WSManager.setPickedGameType(GameType.StockFantasy)
        }
        else if (contentData.stock_type == '2') {
            WSManager.setPickedGameType(GameType.StockFantasyEquity)
        }
        else if (contentData.stock_type == '3') {
            WSManager.setPickedGameType(GameType.StockPredict)
        }
        else if (contentData.stock_type == '4') {
            WSManager.setPickedGameType(GameType.LiveStockFantasy)
        }
        if (NotificationData.notification_type == '71') {
            props.history.push({ pathname: '/my-contests', state: { from: NotificationData.notification_type == '71' ? 'notification' : '' } });
        }
        if (NotificationData.notification_type == '72') {
            if (contentData.stock_type == '1') {
                WSManager.setPickedGameType(GameType.StockFantasy)
                props.history.push('/my-contests/stock-fantasy?contest=completed');
            }
            else if (contentData.stock_type == '2') {
                WSManager.setPickedGameType(GameType.StockFantasyEquity)
                props.history.push('/my-contests/stock-equity-fantasy?contest=completed');
            }
            else if (contentData.stock_type == '3') {
                WSManager.setPickedGameType(GameType.StockPredict)
                props.history.push('/my-contests/stock-prediction?contest=completed');
            }
            else if (contentData.stock_type == '4') {
                WSManager.setPickedGameType(GameType.LiveStockFantasy)
                props.history.push('/my-contests/live-stock-fantasy?contest=completed');
            }
        }
    }
    if (myContestTypes.indexOf(NotificationData.notification_type) > -1) {
        WSManager.setPickedGameType(GameType.DFS)
        if (contentData.sports_id) {
            ls.set('selectedSports', contentData.sports_id);
            setValue.setAppSelectedSport(contentData.sports_id);
        }
        if (NotificationData.notification_type == '32' || NotificationData.notification_type == '35' || NotificationData.notification_type == '44') {
            props.history.push({ pathname: '/my-contests', state: { from: 'notification' } });
        }
        if (NotificationData.notification_type == '34') {
            props.history.push('/my-contests/dfs?contest=completed');
        }
    }
    if (pickem.indexOf(NotificationData.notification_type) > -1) {
        if (NotificationData.notification_type == '50') {
            props.history.push('/my-contests/pickem-tournament?contest=upcoming');
        }
        if (NotificationData.notification_type == '51') {
            if (contentData.sports_id) {
                ls.set('selectedSports', contentData.sports_id);
                setValue.setAppSelectedSport(contentData.sports_id);
            }
            props.history.push('/' + Utilities.getSelectedSportsForUrl() + '/pickem-tournament-completed-list');
        }
        else {
            props.history.push({ pathname: '/my-contests', state: { from: 'notification' } });
        }
    }
    if (walletTypes.indexOf(NotificationData.notification_type) > -1) {
        props.history.push({ pathname: '/my-wallet' });
    }
    if (prediction.indexOf(NotificationData.notification_type) > -1) {
        WSManager.setPickedGameType(GameType.Pred)
        if (NotificationData.notification_type == '42') {
            props.history.push('/my-contests/prediction?contest=completed');
        }
        if (NotificationData.notification_type == '40' || NotificationData.notification_type == '39') {
            props.history.push("/lobby#" + Utilities.getSelectedSportsForUrl() + "#prediction")
        }
    }
    if (transaction.indexOf(NotificationData.notification_type) > -1) {
        props.history.push({ pathname: '/transactions', state: { from: 'notification' } });
    }
    if (reffrnd.indexOf(NotificationData.notification_type) > -1) {
        props.history.push({ pathname: '/refer-friend', state: { from: 'notification' } });
    }
    if (feedback.indexOf(NotificationData.notification_type) > -1) {
        props.history.push({ pathname: '/feedback', state: { from: 'notification' } });
    }
    if (profile.indexOf(NotificationData.notification_type) > -1) {
        props.history.push({ pathname: '/my-profile', state: { from: 'notification' } });
    }
    if (xpPoint.indexOf(NotificationData.notification_type) > -1) {
        props.history.push({ pathname: '/experience-points', state: { from: 'notification' } });
    }
    if (affiliateProgram.indexOf(NotificationData.notification_type) > -1) {
        if (contentData.type == 'Approved') {
            props.history.push({ pathname: '/affiliate-program', state: { from: 'notification' } });
        }
    }
    if (NotificationData.notification_type == '38') {
        props.history.push({ pathname: '/global-leaderboard', state: { contentData: contentData } });
    }
}
export const keyExists = (obj, key) => {
    if (!obj || (typeof obj !== "object" && !Array.isArray(obj))) {
        return false;
    }
    else if (obj.hasOwnProperty(key)) {
        return obj[key];
    }
    else if (Array.isArray(obj)) {
        for (let i = 0; i < obj.length; i++) {
            const result = keyExists(obj[i], key);
            if (result) {
                return result;
            }
        }
    }
    else {
        for (const k in obj) {
            const result = keyExists(obj[k], key);
            if (result) {
                return result;
            }
        }
    }
    return '';
};
export const isResponsiveModule = (type = 0) => {
    const { sports_hub } = Utilities.getMasterData()
    let gameType = sports_hub.find(item => item.game_key == SELECTED_GAMET) || sports_hub[0];
    let whref = window.location.href;
    let pathArr = ["verify-account", "pan-verification", "bank-verification", "aadhar-verification", "edit-profile", "add-funds", "payment-method", "transactions", "rewards", "withdraw", "tds-dashboard", "self-exclusion", "signup", "verify", "create-account", "password", "enter-email", "forgot-password", "pick-mobile", "ChangePassword", "earn-coins", "my-profile", "my-wallet", "experience-points", "feedback", "about-us", "terms-condition", "faq", "privacy-policy", "legality", "rules-and-scoring", "refund-policy", "how-to-play", "how-it-works", "offers", "contact-us", "delete-account", "buy-coins", "more", "sports-hub", "edit-referral-code", "season-long", "user-invoice"];
    const hasIsDesktop2 = sports_hub.some(item => item.is_desktop == "2");
    const isPathIncluded = (pathArr, url) => {
        return pathArr.some(path => url.includes(path)) && hasIsDesktop2;
    };
    const iPasView = 768;
    switch (true) {
        case type == 1:
            if ((window.innerWidth > 550) && (window.innerWidth <= 1024) && iPasView) {
                return 'is_responsive is-tablet-view';
            } else {
                return ((window.innerWidth > 550) && ((gameType.is_desktop == '2' || isPathIncluded(pathArr, whref))) ? 'is_responsive' : '');
            }
        case type == 2:
            return gameType.is_desktop == '0' ? false : ((gameType.is_desktop == '2' || isPathIncluded(pathArr, whref)) && window.innerWidth >= 550);
        case type == 3:
            return (gameType.is_desktop == '0' && window.innerWidth > 550);
        default:
            return (window.innerWidth > 550 && gameType.is_desktop == '2' || isPathIncluded(pathArr, whref));
    }
}
export const getTourStatus = (tourData) => {
    if (tourData.status == '3') {
        return '3'
    } else if (isDateTimePast(tourData.start_date)) {
        return '2'
    } else {
        return '1'
    }
}
export const SessionStorage = {
    set: (key, value) => {
        sessionStorage.setItem(key, JSON.stringify(value));
    },
    get: (key) => {
        const data = sessionStorage.getItem(key);
        if (!data) {
            return null;
        }
        return JSON.parse(data);
    },
    remove: (key) => {
        sessionStorage.removeItem(key);
    },
}
export function getPrizeAmountLabel(item) {
    const getWinCalculation = (prize_data) => {
        let parsedPrizeData;
        try {
            parsedPrizeData = JSON.parse(prize_data);
        } catch (e) {
            parsedPrizeData = prize_data;
        }
        prize_data = parsedPrizeData
        let prizeAmount = { 'real': 0, 'bonus': 0, 'point': 0, 'is_tie_breaker': 0 };
        prize_data && prize_data.map(function (lObj, lKey) {
            var amount = 0;
            if (lObj.max_value) {
                amount = parseFloat(lObj.max_value);
            } else {
                amount = parseFloat(lObj.amount);
            }
            if (lObj.prize_type == 3) {
                prizeAmount['is_tie_breaker'] = 1;
            }
            if (lObj.prize_type == 0) {
                prizeAmount['bonus'] = parseFloat(prizeAmount['bonus']) + amount;
            } else if (lObj.prize_type == 2) {
                prizeAmount['point'] = parseFloat(prizeAmount['point']) + amount;
            } else {
                prizeAmount['real'] = parseFloat(prizeAmount['real']) + amount;
            }
        })
        return prizeAmount;
    }
    let prizeAmount = getWinCalculation(item.prize_distibution_detail);
    return item.contest_name != '' ? item.contest_name : 'Win ' + (
        prizeAmount.is_tie_breaker == 0 && prizeAmount.real > 0 ?
            Utilities.getMasterData().currency_code + ' ' + Utilities.getPrizeInWordFormat(prizeAmount.real)
            : (prizeAmount.is_tie_breaker == 0 && prizeAmount.bonus > 0) ?
                Utilities.numberWithCommas(parseFloat(prizeAmount.bonus).toFixed(0))
                : (prizeAmount.is_tie_breaker == 0 && prizeAmount.point > 0) ?
                    Utilities.numberWithCommas(parseFloat(prizeAmount.point).toFixed(0))
                    : 'Prizes'
    )
}
export const findAllKeysInNestedObject = (obj, targetKey) => {
    let results = [];
    function search(obj, key) {
        if (obj.name == key) {
            results.push(obj.list);
        }
        for (let k in obj) {
            if (obj[k] && typeof obj[k] === 'object') {
                search(obj[k], key);
            }
        }
    }
    search(obj, targetKey);
    return results[0] || '';
}
export const nameValue = (name, LobyyData) => {
    if (name && name.includes('{{home_team}}')) {
        return name.replace('{{home_team}}', LobyyData.home);
    } else if (name && name.includes('{{away_team}}')) {
        return name.replace('{{away_team}}', LobyyData.away);
    } else {
        return name;
    }
}
export const formatEntryFee = (entry_fee) => {
    const [whole, decimal] = entry_fee.toString().split(".");
    if (decimal == "00" || decimal == "0" || !decimal) {
        return Utilities.numberWithCommas(whole);
    } else {
        return Utilities.numberWithCommas(entry_fee);
    }
}

export const insertCSSRule = (props) => {
    const { p_color, p_text, b_color, b_text, s_color, s_text, font_family } = props;
    var styleEl = document.createElement('style'), styleSheet;
    document.head.appendChild(styleEl);
    styleSheet = styleEl.sheet;

    styleSheet.insertRule(`
            * {
                --primary-color: ${p_color || process.env.REACT_APP_PRIMARY_COLOR} !important;              
                --secondary-color: ${p_text || '#ffffff'} !important;              
                --primary-font: ${font_family || 'Roboto'} !important; 
                --secondary-text-color: ${s_text || '#ffffff'} !important;                           
                }
        `, 0);
}

export const isMultiSportProps = () => {
    const {
        allow_props
    } = Utilities.getMasterData();
    if (SELECTED_GAMET == GameType.PropsFantasy && allow_props && allow_props.multi_sports_bet == 1) {
        return true;
    }
    return false;
}

export const isSinglePlayerProps = () => {
    const { allow_props } = Utilities.getMasterData();
    if (SELECTED_GAMET == GameType.PropsFantasy && allow_props && allow_props.single_props == 1) {
        return true;
    }
    return false;
}
export const isValidURL =(str) =>{
  const pattern = new RegExp('^(https?:\\/\\/)?'+ // protocol
    '((([a-zA-Z\\d]([a-zA-Z\\d-]*[a-zA-Z\\d])*)\\.)+[a-zA-Z]{2,})'+ // domain
    '(\\:\\d+)?(\\/[-a-zA-Z\\d%@_.~+&:]*)*'+ // port and path
    '(\\?[;&a-zA-Z\\d%@_.,~+&:=-]*)?'+ // query string
    '(\\#[-a-zA-Z\\d_]*)?$','i');
  return !!pattern.test(str);
}
export const getCSSVariable = (variable) => {
    if (typeof window !== "undefined") {
        return getComputedStyle(document.documentElement).getPropertyValue(variable);
    }
}
export const hexToRgba = (hex, alpha = 1) =>{
  const r = parseInt(hex.substr(1, 2), 16);
  const g = parseInt(hex.substr(3, 2), 16);
  const b = parseInt(hex.substr(5, 2), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// export function updatePrizeDistribution(prizeDistribution, plusConfig, totalUserJoined, entryFee) {
//   if (typeof prizeDistribution == 'string') {
//     prizeDistribution = JSON.parse(prizeDistribution);
//   }

//   if (typeof plusConfig == 'string') {
//     plusConfig = JSON.parse(plusConfig);
//   }

//   const updatedPrizes = JSON.parse(JSON.stringify(prizeDistribution)); // Deep copy
//   const addWinnerLimit = parseInt(plusConfig.add_winner_limit, 10);
//   const gWinnerLimit = parseInt(plusConfig.g_winner_limit, 10);
//   const topWinners = plusConfig.top_winners;

//   let extraBlocks = 0;
//   if (totalUserJoined > gWinnerLimit && addWinnerLimit > 0) {
//     extraBlocks = Math.floor((totalUserJoined - gWinnerLimit) / addWinnerLimit);
//   }
//   updatedPrizes.forEach(rank => {
//     const rankNo = parseInt(rank.min, 10);
//     if (topWinners.hasOwnProperty(rankNo)) {
//       const increment = topWinners[rankNo] * extraBlocks;
//       const original = parseFloat(rank.amount);
//       const newAmount = original + increment;
//       rank.amount = String(newAmount);
//       rank.original_amount = String(original);
//       rank.min_value = newAmount.toFixed(2);
//       rank.max_value = newAmount.toFixed(2);
//     }
//   });
//   if (extraBlocks > 0) {
//     const lastIndex = updatedPrizes.length - 1;
//     const lastMax = parseInt(updatedPrizes[lastIndex].max, 10);
//     updatedPrizes[lastIndex].max = String(lastMax + extraBlocks);
//     updatedPrizes[lastIndex].original_max = String(lastMax);
//   }
//   const last = updatedPrizes[updatedPrizes.length - 1];
//   const maxWinner = parseInt(last.max, 10);

//   return updatedPrizes;
// //   {
// //     prize_distribution: updatedPrizes,
// //     max_winner: maxWinner,
// //     guaranteed_pool: totalUserJoined * entryFee,
// //   };
// }


export function updatePrizeDistribution(prizeDistribution, plusConfig, totalUserJoined, entryFee) {
  if (typeof prizeDistribution == 'string') {
    prizeDistribution = JSON.parse(prizeDistribution);
  }

  if (typeof plusConfig == 'string') {
    plusConfig = JSON.parse(plusConfig);
  }

  const updatedPrizes = JSON.parse(JSON.stringify(prizeDistribution)); // Deep copy
  const addWinnerLimit = parseInt(plusConfig.add_winner_limit, 10);
  const gWinnerLimit = parseInt(plusConfig.g_winner_limit, 10);
  const topWinners = plusConfig.top_winners;

  let extraBlocks = 0;
  if (totalUserJoined > gWinnerLimit && addWinnerLimit > 0) {
    extraBlocks = Math.floor((totalUserJoined - gWinnerLimit) / addWinnerLimit);
  }

  updatedPrizes.forEach(rank => {
    const rankNo = parseInt(rank.min, 10);
    if (topWinners.hasOwnProperty(rankNo)) {
      const increment = topWinners[rankNo] * extraBlocks;
      if (increment > 0) {
        const original = parseFloat(rank.amount);
        const newAmount = original + increment;
        const rangeCount = parseInt(rank.max) - parseInt(rank.min) + 1;
        rank.amount = String(newAmount);
        rank.original_amount = String(original);
        rank.min_value = newAmount.toFixed(2);
        rank.max_value = (rangeCount * newAmount).toFixed(2);
        // rank.max_value = newAmount.toFixed(2);
      }
    }
  });

  if (extraBlocks > 0) {
    const lastIndex = updatedPrizes.length - 1;
    const lastMax = parseInt(updatedPrizes[lastIndex].max, 10);
    updatedPrizes[lastIndex].max = String(lastMax + extraBlocks);
    updatedPrizes[lastIndex].original_max = String(lastMax);
  }

  const last = updatedPrizes[updatedPrizes.length - 1];
  const maxWinner = parseInt(last.max, 10);

  return updatedPrizes;
}
