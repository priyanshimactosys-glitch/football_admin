import axios from "axios";
import WSManager from "./WSManager";
import * as WSC from "./WSConstants";
import ls from 'local-storage';
import { _isNull, Utilities } from "Utilities/Utilities";
import app_config from "../InitialSetup/AppConfig";
import publisc_apis from "./publicAPIs";
import { getToken, getRefreshToken, setToken, setRefreshToken, removeToken, removeRefreshToken } from "../Utilities/auth";


const getIsIOSApp = () => {
  const isIOSApp = localStorage.getItem("isIOSApp");
  return isIOSApp ? JSON.parse(isIOSApp) : false;
};

// Create Axios instance
const api = axios.create({
  adapter: 'fetch',
  baseURL: process.env.REACT_APP_BASE_URL || "http://localhost:5000",
  // timeout: 10000,
  headers: {
    'Accept': 'application/json, text/plain, */*',
    'Content-Type': 'application/json;charset=UTF-8',
    'Device': window.ReactNativeWebView ? getIsIOSApp() ? 'ios' : 'android' : 'web',
  },
});

// Get/set token using auth utilities
export const getAccessToken = (key = null) => (getToken(key) || getToken('id_temp_token'));
export const getRefreshTokenFromStorage = (key = null) => getRefreshToken(key);

export const setAccessToken = ({ token, expires_at }, key = null) => {
  setToken(token, expires_at, key);
}

export const setSessionToken = (Sessionkey, key = null) => {
  const { access, refresh } = Sessionkey;
  setToken(access.token, access.expires_at, key);
  setRefreshToken(refresh.token, refresh.expires_at, key ? key + '_refresh' : null);
}

// Clear tokens
const clearTokens = (key = null) => {
  removeToken(key);
  removeRefreshToken(key);
};

const isPublicReq = (config) => {
  // Combine baseURL + relative URL if necessary
  const fullUrl = new URL(config.url, config.baseURL);
  const path = fullUrl.pathname.replace(/^\/+/, '');

  const isPublic = publisc_apis.includes(path);
  return isPublic;
}

// Add Authorization header to each request
api.interceptors.request.use((config) => {
  const token = getAccessToken();

  if (!isPublicReq(config) && token) {
    config.headers.Sessionkey = token;
  }

  return config;
});


let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(p => {
    if (error) {
      p.reject(error);
    } else {
      p.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  (err) => {
    const originalRequest = err.config;

    if (
      err.response &&
      err.response.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url.includes('user/auth/refresh_token')
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: (token) => {
              if (!isPublicReq(originalRequest) && token) {
                originalRequest.headers.Sessionkey = `${token}`;
              }
              resolve(api(originalRequest));
            },
            reject,
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      return new Promise(async (resolve, reject) => {
        try {
          const res = await axios.post(WSC.baseURL + 'user/auth/refresh_token', {
            refresh_token: getRefreshToken(),
          });

          const newToken = res.data.data.token;

          setToken(newToken, res.data.data.expires_at);

          processQueue(null, newToken);
          if (!isPublicReq(originalRequest) && newToken) {
            originalRequest.headers.Sessionkey = `${newToken}`;

            // Logout Specific
            const fullUrl = new URL(originalRequest.url, originalRequest.baseURL);
            const path = fullUrl.pathname.replace(/^\/+/, '');
            if(path == 'user/auth/logout') {
              const data = JSON.parse(originalRequest.data);
              originalRequest.data = JSON.stringify({...data, Sessionkey: newToken})
            }
          }
          resolve(api(originalRequest));
        } catch (refreshErr) {
          processQueue(refreshErr, null);
          clearTokens();
          WSManager.logout();
          reject(refreshErr);
        } finally {
          isRefreshing = false;
        }
      });
    }

    return Promise.reject(err);
  }
);


export const post = async (url, param = {}) => {
  let LSTStamp = ls.get('GLTStamp') || '';
  let cacheKey = "";

  if (param) {
    cacheKey = (url + JSON.stringify(param));
  }
  else {
    cacheKey = url + "";
  }

  const apiHeader = {
    'Accept-Language': WSManager.getAppLang(),
  };
  if (param.apiversion) {
    apiHeader['Apiversion'] = param.apiversion;
  }
  if (url.includes('/fantasy/') || url.includes('/pickem/') || url.includes('/props/')) {
    apiHeader['spt_id'] = ls.get('selectedLeagueId') || '';
  }

  if (Utilities.getMasterData().bs_a == 1) {
    const latLong = WSC.UserLatLong.getLatLong() || ls.get('encodedLatLong') || '';
    apiHeader['Ult'] = latLong;
  }

  // Location check logic
  if (LSTStamp) {
    const now = Date.now();
    if (now > LSTStamp) {
      ls.remove('GLTStamp');
      const bs_tm = Number(Utilities.getMasterData().bs_tm || 0);
      const expiry = new Date(now + bs_tm * 60 * 1000);
      ls.set('GLTStamp', Date.parse(expiry));
      apiHeader['loc_check'] = 1;
    }
  } else {
    const bs_tm = Number(Utilities.getMasterData().bs_tm || 0);
    const expiry = new Date(Date.now() + bs_tm * 60 * 1000);
    ls.set('GLTStamp', Date.parse(expiry));
  }

  // Add security headers
  const HeaderObject = WSManager.manageSecurityData(param, url);
  if (HeaderObject) {
    apiHeader['User-Token'] = HeaderObject.UserToken;
    apiHeader['RequestTime'] = HeaderObject.Date;
    apiHeader['_ga_token'] = HeaderObject.GA_TOKEN;
    apiHeader['X-RefID'] = HeaderObject.UserRefID;
  }
  if (url.includes('join_game')) {
    window.posting = true;
  }
  const requestBody = WSManager.isNotEnc(url)
    ? param
    : { data: WSManager.dataEncrypt(JSON.stringify(param)) };

  try {
    const response = await api.post(url, requestBody, { headers: apiHeader });

    const bannedCS = (response.headers && response.headers.get('banned_cs')) ? response.headers.get('banned_cs').split('_') : '';
    Utilities.geoLocationChanges(bannedCS);

    const dataEncodingHeader = response.headers['data-encoding'];
    const responseJson = response.data;

    window.posting = false;

    if (responseJson.response_code !== WSC.successCode) {
      let errorMsg = responseJson.message || responseJson.global_error || '';
      if (!errorMsg && responseJson.error) {
        for (const key in responseJson.error) {
          errorMsg = responseJson.error[key];
        }
      }
      if (responseJson.response_code === WSC.sessionExpireCode) {
        Utilities.showToast(responseJson.global_error, 5000);
          WSManager.logout();
      }
    }

    return dataEncodingHeader == '1'
      ? { ...responseJson, data: WSManager.dataDecrypt(responseJson.data) }
      : responseJson;

  } catch (error) {
    window.posting = false;
    if (!url.includes('/logout')) {
      showError(error)
    }
    return {};
  }
};

export const get = async (url, param = {}) => {
  try {
    const response = await api.get(url, {
      ...param,
    });

    const bannedCS = response.headers && response.headers.banned_cs;
    if (bannedCS) {
      const b_s = bannedCS ? bannedCS.split('_') : '';
      Utilities.geoLocationChanges(b_s);
    }

    const responseJson = response.data;

    if (responseJson.response_code !== WSC.successCode) {
      let errorMsg = responseJson.message || responseJson.global_error || '';
      if (!errorMsg && responseJson.error) {
        for (let key in responseJson.error) {
          errorMsg = responseJson.error[key];
          break;
        }
      }

      if (responseJson.response_code === WSC.sessionExpireCode) {
        // Optionally handle session expiry
      } else {
        Utilities.showToast(errorMsg, 5000);
      }
    }
    return responseJson;
  } catch (error) {
    showError(error)
    throw error;
  }
}

export const restS3Api = async (s3Url, apiUrl, param = {}) => {
  let LSTStamp = ls.get('GLTStamp') || '';
  let responseJson = null;

  try {
    const isS3Allowed = app_config && app_config.s3 && app_config.s3.BUCKET_STATIC_DATA_ALLOWED && s3Url && _isNull(ls.get('selectedLeagueId'));
    const s3Key = (s3Url && s3Url.split('/').pop()) || apiUrl;
    const masterData = Utilities.getMasterData();
    const bs_tm = masterData && masterData.bs_tm ? Number(masterData.bs_tm) : 0;
    const futureDate = new Date(Date.now() + bs_tm * 60 * 1000);

    if (isS3Allowed) {
      const s3LastTime = WSManager.getS3LastTime();
      const oldDateData = s3LastTime[s3Key];
      let timestamp = '';

      const needsTimestamp = !oldDateData ||
        Utilities.minuteDiffValue(oldDateData) > 1 ||
        [
          WSC.GET_CONTEST_LEADERBOARD,
          WSC.GET_CONTEST_DETAIL,
          WSC.GET_FIXTURE_DETAIL,
          WSC.GET_USER_LINEUP_LIST,
          WSC.GET_ALL_ROSTER
        ].indexOf(apiUrl) !== -1;

      if (needsTimestamp) {
        timestamp = '?' + Date.now();
        s3LastTime[s3Key] = { date: Date.now() };
        WSManager.setS3LastTime(s3LastTime);
      }

      const headers = {
        'Accept-Language': WSManager.getAppLang(),
      };
      const secData = WSManager.manageSecurityData(param, apiUrl);

      if (secData) {
        headers['User-Token'] = secData.UserToken;
        headers['RequestTime'] = secData.Date;
        headers['_ga_token'] = secData.GA_TOKEN;
        headers['X-RefID'] = secData.UserRefID;
      }

      if (masterData && masterData.bs_a == 1) {
        headers['Ult'] = WSC.UserLatLong.getLatLong() || ls.get('encodedLatLong') || '';
      }

      LSTStamp = ls.get('GLTStamp');
      if (!LSTStamp || Date.now() > LSTStamp) {
        ls.set('GLTStamp', Date.parse(futureDate));
        headers['loc_check'] = 1;
      }

      try {
        const s3Response = await fetch(s3Url + '?' + Date.now(), {
          method: 'GET',
          mode: 'cors',
          headers
        });
  
        if (s3Response.ok) {
          const banned_cs = s3Response.headers.get('banned_cs');
          const bannedArray = banned_cs ? banned_cs.split('_') : '';
          Utilities.geoLocationChanges(bannedArray);
  
          const json = await s3Response.json();
          return json.enc === 1 ? WSManager.dataDecrypt(json.data) : json;
        }
      } catch (error) {
        console.error(error);
      }
    }

    const actualBaseURL =
      apiUrl.indexOf('user/') === 0
        ? WSC.userURL
        : apiUrl.indexOf('fantasy/') === 0
          ? WSC.fantasyURL
          : WSC.baseURL;

    const headers = {
      'Accept-Language': WSManager.getAppLang()
    };

    const secData = WSManager.manageSecurityData(param, apiUrl);
    if (secData) {
      headers['User-Token'] = secData.UserToken;
      headers['RequestTime'] = secData.Date;
      headers['_ga_token'] = secData.GA_TOKEN;
      headers['X-RefID'] = secData.UserRefID;
    }

    if (
      apiUrl.indexOf('/fantasy/') !== -1 ||
      apiUrl.indexOf('/lobby/') !== -1 ||
      apiUrl.indexOf('/pickem/') !== -1 ||
      apiUrl.indexOf('/props/') !== -1
    ) {
      headers['spt_id'] = ls.get('selectedLeagueId') || '';
    }

    if (masterData && masterData.bs_a == 1) {
      headers['Ult'] = WSC.UserLatLong.getLatLong() || ls.get('encodedLatLong') || '';
    }

    LSTStamp = ls.get('GLTStamp');
    if (!LSTStamp || Date.now() > LSTStamp) {
      ls.set('GLTStamp', Date.parse(futureDate));
      headers['loc_check'] = 1;
    }

    const body = WSManager.isNotEnc(apiUrl)
      ? param
      : { data: WSManager.dataEncrypt(JSON.stringify(param)) };

    const response = await api.post(actualBaseURL + apiUrl, body, { headers });
    const dataEncodingHeader = response.headers['data-encoding'];
    responseJson = response.data;

    return dataEncodingHeader === '1'
      ? WSManager.dataDecrypt(responseJson.data)
      : responseJson.data;

  } catch (err) {
    throw err;
  }
};


const showError = (error) => {
  try {
    const errData = error.response.data
    if (errData.response_code !== WSC.successCode) {
      let errorMsg = errData.message || errData.global_error || '';
      if (!errorMsg && errData.error) {
        for (const key in errData.error) {
          errorMsg = errData.error[key];
        }
      }
      Utilities.showToast(errorMsg, 5000);
    }
  } catch (error) {}
}