import React, { useEffect, useRef, useState } from 'react';
import { socketConnect } from 'socket.io-react';
import ls from 'local-storage';
import WSManager from 'WSHelper/WSManager';
import hoistNonReactStatics from 'hoist-non-react-statics';


const WithSocket = (WrappedComponent) => {
    const HOC = ({ socket, ...props }) => {
        const [currentPath, setCurrentPath] = useState(window.location.pathname);
        const listenerInitialized = useRef(false);
        const prevUserId = useRef(null);

        useEffect(() => {
            WSManager.setSocket(socket); 

            const interval = setInterval(() => {
                if (window.location.pathname !== currentPath) {
                    setCurrentPath(window.location.pathname);
                }
            }, 500);

            return () => clearInterval(interval);
        }, [currentPath]);

        useEffect(() => {
            if (!WSManager.loggedIn()) return;

            let attempts = 0;
            const maxAttempts = 3;
            const retryInterval = 500;
            let intervalId = null;

            const tryEmitUserBlockInfo = () => {
                const profile = ls.get('profile') || {};
                const user_id = profile.user_id;

                if (user_id && prevUserId.current != user_id) {
                    prevUserId.current = user_id;
                    socket.emit('userBlockInfo', { user_id });

                    if (!listenerInitialized.current) {
                        socket.on('userBlockInfo', (obj) => {
                            if (obj !== undefined && obj.user_id == user_id && obj.status == 0) {
                                WSManager.logout();
                            }
                        });
                        listenerInitialized.current = true;
                    }

                    clearInterval(intervalId);
                } else {
                    attempts += 1;
                    if (attempts >= maxAttempts) {
                        clearInterval(intervalId);
                    }
                }
            };

            intervalId = setInterval(tryEmitUserBlockInfo, retryInterval);

            return () => {
                clearInterval(intervalId);
                socket.off('userBlockInfo');
                listenerInitialized.current = false;
            };
        }, [currentPath, WSManager.loggedIn()]);


        return <WrappedComponent {...props} />;
    };

    // Set display name for better debugging
    HOC.displayName = `WithSocket(${WrappedComponent.displayName || WrappedComponent.name || 'Component'})`;
    return HOC;
};

// const withSocket = (WrappedComponent) =>
//     socketConnect(WithSocket(WrappedComponent));

// export default withSocket;

const withSocket = (WrappedComponent) => {
    const Connected = socketConnect(WithSocket(WrappedComponent));
    hoistNonReactStatics(Connected, WrappedComponent); // ✅ Copy static methods
    return Connected;
};

export default withSocket;
