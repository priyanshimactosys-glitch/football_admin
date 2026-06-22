import ls from 'local-storage';
import WSManager from './WSManager';
import { createBrowserHistory } from 'history';
const history = createBrowserHistory();
const location = history.location;

export default class WSClearCache {
    static clearCache = async (web_version) => { 
        try {
            const last_version = await ls.get('cache_web_version') || 1;
            if (Number(last_version) === Number(web_version) || Number(web_version) === 1) {
                return true;
            }       
            const sessionKey = await WSManager.getToken();
            if (!sessionKey) {
                return true;
            }
            const profile = await WSManager.getProfile();
            const dailyData = await WSManager.getDailyData();
            const SHGT = await WSManager.getPickedGameType();
            const selectedSports = await ls.get('selectedSports');
            const SELECTED_GAMET_VALU = await ls.get('SELECTED_GAMET_VALU');
            const i18nextLng = await localStorage.getItem('i18nextLng') || 'en';
            const set_timer = await ls.get('set_timer')||"";
            const session_log = await ls.get('session_log') ||"";
            const masterData = await ls.get('_ms')||"";
            try {
                // localStorage.clear();
                // sessionStorage.clear();
            } catch (err) {
                console.error('Failed to clear storage:', err);
            }

            // Clear cookies with better approach
            try {
                const cookiesToKeep = ['accessToken', 'refreshToken', 'i18nextLng', '_id', '_nm'];
                const cookies = document.cookie.split(';');

                for (const cookie of cookies) {
                    const [cookieName] = cookie.split('=');
                    const trimmedName = cookieName.trim();

                    if (!cookiesToKeep.includes(trimmedName) && trimmedName) {
                        document.cookie = `${trimmedName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${location.hostname}`;
                    }
                }
            } catch (err) {
                console.error('Failed to clear cookies:', err);
            }

            // Clear IndexedDB with better support
            try {
                if ('indexedDB' in window) {
                    if (indexedDB.databases) {
                        const dbs = await indexedDB.databases();
                        await Promise.allSettled(dbs.map(db => {
                            return new Promise((resolve, reject) => {
                                const request = indexedDB.deleteDatabase(db.name);
                                request.onsuccess = () => resolve();
                                request.onerror = () => reject(new Error(`Could not delete DB: ${db.name}`));
                            });
                        }));
                    } else {
                        // Fallback for browsers not supporting indexedDB.databases()
                        const dbDeleteRequest = indexedDB.deleteDatabase('FantasyDB');
                        await new Promise((resolve, reject) => {
                            dbDeleteRequest.onsuccess = resolve;
                            dbDeleteRequest.onerror = reject;
                        });
                    }
                }
            } catch (err) {
                console.error('Failed to clear IndexedDB:', err);
            }

            // Clear Cache Storage API
            try {
                if ('caches' in window) {
                    const cacheKeys = await caches.keys();
                    await Promise.allSettled(cacheKeys.map(key => caches.delete(key)));
                }
            } catch (err) {
                console.error('Failed to clear cache storage:', err);
            }

            // Update app version after successful cache clearing
            ls.set('cache_web_version', web_version);

            // Restore preserved values
            WSManager.setToken(sessionKey);
            WSManager.setProfile(profile);
            WSManager.setDailyData(dailyData);
            WSManager.setPickedGameType(SHGT);
            WSManager.setAppLang(i18nextLng);
            ls.set('selectedSports', selectedSports);
            ls.set('SELECTED_GAMET_VALU', SELECTED_GAMET_VALU);
            set_timer!="" && ls.set('set_timer', set_timer);
            session_log!="" && ls.set('session_log', session_log);
            masterData!="" && ls.set('_ms',masterData);
            return true; // Successfully cleared and restored
        } catch (error) {
            return false; // Something went wrong
        }
    }
}