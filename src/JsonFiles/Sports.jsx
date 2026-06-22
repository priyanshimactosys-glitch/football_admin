import { SELECTED_GAMET } from 'helper/Constants';
import store from 'ReduxLib/store';
import WSManager from 'WSHelper/WSManager';

export var Sports = {}
export var SportsIDs = {
    baseball: 1,
    football: 2,
    basketball: 4,
    soccer: 5,
    cricket: 7,
    kabaddi: 8,
    badminton: 10,
    tennis: 11,
    PUBG: 12,
    NCAA: 13,
    CSGO: 14,
    MOTORSPORTS: 15,
    LOL: 16,
    // NCAA_BASKETBALL: 18,
    rugby: 3,
    golf: 9
}
export class SetFantasyList {

    static FantasyList(obj) {
        Sports = obj;
    }

    static getFantasyList() {
        const { sports_list } = store.getState();
        return sports_list[SELECTED_GAMET] || Sports || {};
        // return sports_list || Sports || {};
    }
    static getSportName(item) {
    const SSports = SetFantasyList.getFantasyList();
    if (!SSports || !SSports.url) return "";

    const lang = (WSManager.getAppLang()).toLowerCase();
    const keyLang = String(item.sports_id) + lang;
    const keyDefault = String(item.sports_id);

    let name = SSports.url[keyLang] || SSports.url[keyDefault] || "";
    return name ? name.toLowerCase() : "";
}
}
