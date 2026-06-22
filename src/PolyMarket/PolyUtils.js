import { GameType, SELECTED_GAMET } from "helper/Constants";
import { getRefreshTokenFromStorage } from "WSHelper/api";
import { baseURL } from "WSHelper/WSConstants";
import WSManager from "WSHelper/WSManager";
import { SessionStorage, Utilities } from "Utilities/Utilities";
import { setToken } from "Utilities/auth";



export const polymarketHandling = async (type = '', value = null) => {
    if (SELECTED_GAMET !== GameType.PolyMarket) return false;

    const { REACT_APP_POLYMARKET_BASE_URL } = process.env;
    const isAsk = SessionStorage.get('isAsk')

    if (!WSManager.getToken() && isAsk == 1) {
        SessionStorage.remove('isAsk')
        try {
            if (getRefreshTokenFromStorage() == undefined) {
                window.location.href = '/signup'
                return false;
            }
            const { data } = await WSManager.Rest(baseURL + 'user/auth/refresh_token', {
                refresh_token: getRefreshTokenFromStorage(),
            });

            setToken(data.token, data.expires_at);
        } catch (err) {
            console.error('Token refresh failed:', err);
            WSManager.logout();
            return false;
        }
    }

    if (type === 'login' || type === 'signup') {
        const tokenCandidate = value || WSManager.getToken();
        let token = '401';
        if (tokenCandidate) {
            if (tokenCandidate.access && tokenCandidate.access.token) {
                token = tokenCandidate.access.token;
            } else {
                token = tokenCandidate;
            }
        }

        const lang = WSManager.getAppLang();
        const fantasyGame =  Utilities.getMasterData().sports_hub.find(
            game => game.game_key == SELECTED_GAMET
        );

        let gameUrl = '';
        if (fantasyGame && fantasyGame.game_data) {
            try {
                const gameDataParsed = JSON.parse(fantasyGame.game_data);
                gameUrl = gameDataParsed.game_url || '';
            } catch (e) {
                console.error('Invalid JSON in game_data:', e);
            }
        }
        const tokenValue = (token && token.access && token.access.token) || token || '401';
        const finalUrl = gameUrl
            ? gameUrl.replace('{token}', tokenValue) + `&lang=${lang}&theme=light`
            : `${REACT_APP_POLYMARKET_BASE_URL}?&token=${tokenValue}&lang=${lang}&theme=light`;
        // const redirectUrl = `${REACT_APP_POLYMARKET_BASE_URL}?&token=${token}&lang=${lang}&theme=light`;
        window.location.href = finalUrl;
    }
};

export const polymarketInit = (gamelist = []) => {
    if (SELECTED_GAMET == GameType.PolyMarket) return false;
    const urlParams = new URLSearchParams(window.location.search);
    const gameType = urlParams.get('ref');
    const isAsk = urlParams.get('is');
    if(isAsk == 1) {
        SessionStorage.set('isAsk', isAsk)
    }
    const exists = gamelist.find(item => item.game_key === atob(gameType));
    if (!exists) {
        return false;
    }
    WSManager.setPickedGameType(exists.game_key);
    WSManager.setPickedGameTypeID(exists.sports_hub_id);
}