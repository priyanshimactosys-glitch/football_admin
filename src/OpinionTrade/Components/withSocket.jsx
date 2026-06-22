import React, { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import ls from 'local-storage'
function withSocket(WrappedComponent, socketUrl) {
  return function WithSocketWrapper(props) {
    const [socketData, setSocketData] = useState(null);
    const addSocketListner = (socketInstance) => {
    let { user_id } = ls.get('profile');
    socketInstance.emit('JoinOpinonTrade', { user_id: user_id });
    socketInstance.on('JoinOpinonTrade', (obj) => {
      setSocketData(obj)
    })
    socketInstance.emit('UpdateQestnTradeOT', { user_id: user_id });
    socketInstance.on('UpdateQestnTradeOT', (obj) => {
      setSocketData(obj)
    })
}
    useEffect(() => {
      const socketInstance = io(socketUrl);
      socketInstance.on('connect', () => {
        addSocketListner(socketInstance);
      });
      return () => {
        socketInstance.disconnect();
      };
    }, [socketUrl]);
    return  <WrappedComponent {...props} socketData={socketData} />;
  };
}
export default withSocket;