
import React, { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from 'framer-motion/dist/framer-motion';
import { sendMessageToApp } from "Utilities/Utilities";
import WSManager from "WSHelper/WSManager";
import { baseURL, successCode } from "WSHelper/WSConstants";
import { setSessionToken } from "WSHelper/api";
import Cookies from "js-cookie";
import { setRefreshToken, setToken } from "Utilities/auth";

const API = {
    GET_JWT_TOKEN: `${baseURL}user/profile/get_jwt_token`
};

const getJwtExpiry = (jwtToken) => {
    if (!jwtToken) return null;
    try {
        const payloadBase64Url = jwtToken.split('.')[1];
        if (!payloadBase64Url) return null;
        const payloadJson = atob(payloadBase64Url.replace(/-/g, '+').replace(/_/g, '/'));
        const payload = JSON.parse(payloadJson);
        return payload.exp || null;
    } catch {
        return null;
    }
};

const AuthMigration = ({ onChackHandler }) => {
    const [show, setShow] = useState(true);

    const handleDone = useCallback(() => {
        setShow(false);
        setTimeout(onChackHandler, 400);
    }, [onChackHandler]);

    const getJWTtoken = useCallback(() => {
        const idToken = localStorage.getItem('id_token');
        if (!idToken) return;
        WSManager.Rest(API.GET_JWT_TOKEN, { key: idToken })
            .then(({ response_code, data }) => {
                if (response_code === successCode) {
                    setSessionToken(data);
                    localStorage.removeItem('id_token');
                    setTimeout(handleDone, 1000);
                } else {
                    WSManager.logout();
                }
            });
    }, [handleDone]);

    const migrateCookies = useCallback(() => {
        const accessToken = Cookies.get("accessToken");
        const refreshToken = Cookies.get("refreshToken");

        const accessTokenExpiry = getJwtExpiry(accessToken);
        const refreshTokenExpiry = getJwtExpiry(refreshToken);

        if (accessToken) {
            setToken(accessToken, accessTokenExpiry);
            Cookies.remove("accessToken");
        }
        if (refreshToken) {
            setRefreshToken(refreshToken, refreshTokenExpiry);
            Cookies.remove("refreshToken");
        }

        setTimeout(handleDone, 300);
    }, [handleDone]);

    useEffect(() => {
        if (window.ReactNativeWebView) {
            sendMessageToApp({
                action: 'web_loaded',
                targetFunc: 'web_loaded',
            });
        }
        getJWTtoken();
        const timer = setTimeout(migrateCookies, 300);
        return () => clearTimeout(timer);
    }, [getJWTtoken, migrateCookies]);

    return (
        <AnimatePresence>
            {show && (
                <motion.div
                    key="box"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    transition={{ duration: 0.4 }}
                    className="redirect-container align-items-center d-flex justify-content-center flex-column"
                >
                    <div className="title">Redirection...</div>
                    <div className="subtitle">Please wait while we redirect you.</div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default AuthMigration;