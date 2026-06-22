import React, { Suspense, lazy, useEffect, useState } from 'react';
import { withTranslation } from "react-i18next";
import "./assets/scss/style.scss";
import { DARK_THEME_ENABLE } from './helper/Constants';
import { SessionStorage, Utilities, _isUndefined, sendMessageToApp } from './Utilities/Utilities';
import { createBrowserHistory } from 'history';
import WSManager from './WSHelper/WSManager';
import { socketConnect } from 'socket.io-react';
import * as WSC from "./WSHelper/WSConstants";
import { addVisit } from './WSHelper/WSCallings';
import withClearCache from './CacheBuster';
import 'helper/firebaseConfig';
import useCustomFont from 'Hooks/useCustomFont';
import ls from 'local-storage';
import * as Constants from "helper/Constants";
import i18n from "./i18n";
const NoNetwork = lazy(() => import('./views/NoNetwork/NoNetwork'));
const MyProvider = lazy(() => import('./InitialSetup/MyProvider'));
const history = createBrowserHistory();
const queryString = require('query-string');
const location = history.location;
const parsed = queryString.parse(location.search);
const App = (props) => {
  const [isOnline, setIsOnline] = useState(true);
  useCustomFont()
  
  const applyTranslations = (allLangData) => {
    Object.entries(allLangData).forEach(([langCode, translations]) => {
      i18n.addResourceBundle(langCode, 'translations', translations);
    });
  };

  const fetchRemoteJSON = async () => {
    const now = new Date().getTime();
    const oneHour = 60 * 60 * 1000; 
    const url = `${process.env.REACT_APP_S3_URL}upload/custom_lang.json?${new Date().getTime()}`
    try {
      const cLang = SessionStorage.get('remoteTranslations')
      const lastFetchedTime = SessionStorage.get('DFSSportListTimestamp');
      if (cLang && lastFetchedTime && (now - lastFetchedTime < oneHour)) {
        applyTranslations(cLang);
      } else {
        const res = await fetch(url);
        const remoteTranslations = await res.json();
        SessionStorage.set('remoteTranslations', remoteTranslations);
        SessionStorage.set('remoteTranslationsTimestamp', now);
        applyTranslations(remoteTranslations);
      }
    } catch (err) {
      console.error('Error loading translations from S3:', err);
    }
  };

  useEffect(() => {
    Utilities.setCpSession();
    if (process.env.REACT_APP_GTM_ID != '' && !window.ReactNativeWebView) {
      const TagManager = require('react-gtm-module');
      const tagManagerArgs = {
        gtmId: process.env.REACT_APP_GTM_ID
      };
      TagManager.initialize(tagManagerArgs);
    }
    if (!window.ReactNativeWebView) {
      const SessionLog = require("./helper/SessionLog").default;
      const sessionlog = new SessionLog();
      sessionlog.init();
    }
    if (process.env.REACT_APP_SOCKET_CONNECTION == 1) {
      getSessionKey();
    }
    if (DARK_THEME_ENABLE) {
      document.body.classList.add('body-dark-theme');
    }
    if (!_isUndefined(parsed) && parsed.affcd) {
      WSManager.setAffiliatCode(parsed.affcd);
    }
    if (!_isUndefined(parsed) && parsed.cp) {
      WSManager.setAflcCode(parsed.cp);
    }
    setIsOnline(navigator.onLine);
    setTimeout(() => {
      addVisitCode();
    }, 500);
    disableLogs();
    fetchRemoteJSON();
  }, []);
  const getSessionKey = () => {
    if (!_isUndefined(parsed) && parsed.Sessionkey) {
      localStorage.setItem('id_token', parsed.Sessionkey);
    }
  };
  const addVisitCode = () => {
    WSManager.getAflcCode().then(res => {
      if (!res) return;
      if (!localStorage.getItem('is_cpvisit')) {
        addVisit(res).then(responseJson => {
          if (responseJson.response_code == WSC.successCode) {
            localStorage.setItem('is_cpvisit', 1);
          }
        });
      }
    });
  };
  const disableLogs = () => {
    try {
      if (process.env.NODE_ENV !== "development") {
      }
    } catch (error) {
    }
  };
  const checkIsOnline = () => {
    return (
      <Suspense fallback={<div />}>
        {isOnline ? <MyProvider /> : <NoNetwork />}
      </Suspense>
    );
  };
  return checkIsOnline();
};
export default withClearCache(withTranslation()(socketConnect(App)));
