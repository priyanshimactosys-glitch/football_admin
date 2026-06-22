import { SetFantasyList, Sports } from "JsonFiles/Sports";
import { Actions } from "ReduxLib/reducers";
import { Utilities } from "Utilities/Utilities";
import { SELECTED_GAMET } from "./Constants";
import { store } from "ReduxLib";

const mergeSportsData = (...sources) => {
    const result = {
        default_sport: (sources[0] && sources[0].default_sport) || 0,
        url: {},
    };
    for (const src of sources) {
        if ('default_sport' in src) {
            result.default_sport = src.default_sport;
        }
        Object.assign(result.url, src.url);
        for (const [key, val] of Object.entries(src)) {
            if (key != 'default_sport' && key != 'url') {
                result[key] = val;
            }
        }
    }
    return result;
}

export const storeFantasyList = (flist = [], notStore = true) => {
    const { default_sport = '7', l_list = [] } = Utilities.getMasterData();
    const data = {
        default_sport: Number(default_sport),
        url: {}
    };

    for (const { sports_id = '0', sports_name, ...rest } of flist) {
        const spID = Number(sports_id);
        const spName = (rest.en || sports_name || '').toLowerCase();

        if (!spName || !spID) continue;

        data[spName] = spID;
        data.url[spID] = spName;

        for (const key of l_list) {
            if (!key) continue;
            data.url[`${spID}${key}`] = rest[key] ? rest[key].toLowerCase() : '';
        }
    }
    const list = mergeSportsData(Sports, data)
    const _list = {...list, list: flist}
    if(notStore) {
        store.dispatch(Actions.setSportsList({ game_key: SELECTED_GAMET, list: {...list, list: flist} }));
    }
    SetFantasyList.FantasyList({...list, list: _list})
};