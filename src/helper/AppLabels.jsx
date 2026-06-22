import i18n from "../i18n";
import { Utilities } from "../Utilities/Utilities";
function transtale(key) {
  return i18n.t(key);
}
export var CommonLabels = {}
export var AppLabels = {}
export var AL = {}
export function replace_PANTOID(string, PAN, PAN_TO_ID) {
  if (Utilities.getMasterData().int_version == 1 || Utilities.getMasterData().a_free_to_play == 1) {
    const PAN_TEXT = PAN || "";
    const PAN_TO_ID_TEXT = PAN_TO_ID || "";
    const regexPAN = new RegExp(PAN_TEXT, "g");
    return string.replace(regexPAN, PAN_TO_ID_TEXT);
  } else {   
    return string;
  }
}
export function changeLanguageString() {
  translateCommonModule();
}
function translateCommonModule() {
  let home = transtale("home");
  let free_to_play = transtale("free_to_play");
  let sports_hub = transtale("sports_hub");
  let coins = transtale("coins");
  let onboarding = transtale("onboarding");
  let drawer = transtale("drawer");
  let leaderboard = transtale("leaderboard");
  let fixturecontest = transtale("fixturecontest");
  let rosterfield = transtale("rosterfield");
  let playercard = transtale("playercard");
  let mycontest = transtale("mycontest");
  let createcontest = transtale("createcontest");
  let mywallet = transtale("mywallet");
  let invite = transtale("invite");
  let profile = transtale("profile");
  let notification = transtale("notification");
  let static_pages = transtale("static_pages");
  let contest_listing = transtale("contest_listing");
  let item_details = transtale("item_details");
  let referral_friend = transtale("referral_friend");
  let ui_standardization = transtale("ui_standardization");
  let esport = transtale("esport");
  let affiliate = transtale("affiliate");
  let private_contest = transtale("private_contest");
  let coachmarks = transtale("coachmarks");
  let coin_entry = transtale("coin_entry");
  let coin_module = transtale("coin_module");
  let self_exclusion = transtale("self_exclusion");
  let team_compare = transtale("team_compare");
  let pickem_tournament = transtale("pickem_tournament");
  let reverse_fantasy = transtale("reverse_fantasy");
  let dfs_tournament = transtale("dfs_tournament");
  let scorecardstats = transtale("scorecardstats");
  let booster = transtale("booster");
  let xp_point = transtale("xp_point");
  let stock_fantasy = transtale("stock_fantasy");
  let bench = transtale("bench");
  let stock_equity = transtale("stock_equity");
  let quiz = transtale("quiz");
  let usrengmnt = transtale("usrengmnt");
  let gamecenter = transtale('gamecenter');
  let stock_predict = transtale("stock_predict");
  let livefantasy = transtale("livefantasy");
  let dfshtp = transtale("dfshtp");
  let predictors = transtale("predictors");
  let livestock = transtale('livestock');
  let pickfantasy = transtale("pickfantasy");
  let newDFSTour = transtale("newDFSTour");
  let pickemTour = transtale("pickemTour");
  let tourLeaderboard = transtale("tourLeaderboard");
  let net_winning_text = transtale('net_winning_text');
  let custom_withdrwal = transtale('custom_withdrwal');
  let redeem_confirm_modal = transtale('redeem_confirm_modal');
  let second_inning_rules = transtale('second_inning_rules');
  let rookie_HTP_text = transtale('rookie_HTP_text');
  let leaderboard_new_text = transtale('leaderboard_new_text');
  let common_text = transtale('common_text');
  let h2h_text = transtale('h2h_text');
  let geoLocation = transtale("geoLocation");
  let common = transtale("common");
  let Manual_payment = transtale('Manual_payment');
  let sports_hub_new_changes = transtale('sports_hub_new_changes');
  let second_inning_new_changes = transtale('second_inning_new_changes');
  let new_xp_changes = transtale('new_xp_changes');
  let common_module = transtale('common_module');
  let probo = transtale('probo');
  CommonLabels = { 
    ...home,
    ...free_to_play,
    ...sports_hub,
    ...coins,
    ...onboarding,
    ...drawer,
    ...leaderboard,
    ...fixturecontest,
    ...rosterfield,
    ...playercard,
    ...mycontest,
    ...createcontest,
    ...mywallet,
    ...invite,
    ...profile,
    ...notification,
    ...static_pages,
    ...contest_listing,
    ...item_details,
    ...referral_friend,
    ...ui_standardization,
    ...esport,
    ...affiliate,
    ...private_contest,
    ...coachmarks,
    ...coin_entry,
    ...coin_module,
    ...self_exclusion,
    ...team_compare,
    ...pickem_tournament,
    ...reverse_fantasy,
    ...dfs_tournament,
    ...scorecardstats,
    ...booster,
    ...xp_point,
    ...stock_fantasy,
    ...bench,
    ...stock_equity,
    ...quiz,
    ...usrengmnt,
    ...gamecenter,
    ...stock_predict,
    ...livefantasy,
    ...dfshtp,
    ...predictors,
    ...livestock,
    ...pickfantasy,
    ...newDFSTour,
    ...pickemTour,
    ...tourLeaderboard,
    ...net_winning_text,
    ...custom_withdrwal,
    ...redeem_confirm_modal,
    ...second_inning_rules,
    ...rookie_HTP_text,
    ...leaderboard_new_text,
    ...common_text,
    ...h2h_text,
    ...geoLocation,
    ...common,
    ...Manual_payment,
    ...sports_hub_new_changes,
    ...second_inning_new_changes,
    ...new_xp_changes,
    ...common_module,
    ...probo
  }
  AppLabels = CommonLabels;
  AL = CommonLabels;
  var tmp_en = AppLabels;
	var pattern = /{{_COINS_}}/g;
	var final_en = JSON.stringify(tmp_en).replace(pattern, Utilities.getMasterData().coin_title);
	final_en = JSON.parse(final_en);
  AppLabels = final_en;
  AL = final_en;
  CommonLabels = final_en;
  AppLabels.replace_PANTOID = (str) => replace_PANTOID(str, AppLabels.PAN, AppLabels.PAN_TO_ID);
}
