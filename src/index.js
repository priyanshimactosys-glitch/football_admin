import 'react-app-polyfill/ie9';
import React from 'react';
import ReactDOM from 'react-dom';
import { SocketProvider } from 'socket.io-react';
import { io } from 'socket.io-client';
import './index.css';
import { I18nextProvider } from "react-i18next";
import i18n from "./i18n";
import App from './App';
import * as serviceWorker from './serviceWorker';
import * as WSC from "./WSHelper/WSConstants";
import ErrorBoundary from './Component/ErrorBoundary';
import { Provider } from 'react-redux';
import { store } from 'ReduxLib';
const URL = process.env.REACT_APP_SOCKET_ENABLE === '1' ? WSC.nodeBaseURL : null;
const socket = URL ? io(URL, { transports: ['websocket'], upgrade: true }).connect() : { emit: () => {}, on: () => {}, off: () => {}, disconnect: () => {}, connect: () => {}};
ReactDOM.render(
    <Provider store={store}><SocketProvider socket={socket}><I18nextProvider i18n={i18n}><ErrorBoundary><App /></ErrorBoundary></I18nextProvider></SocketProvider></Provider>
, document.getElementById('root'));
serviceWorker.unregister();
