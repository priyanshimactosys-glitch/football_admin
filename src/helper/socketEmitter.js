import WSManager from 'WSHelper/WSManager';

export const emitSocketEvent = (eventName, payload) => {
    const socket = WSManager.getSocket();

    if (socket && socket.connected) {
        socket.emit(eventName, payload);
    } else {
        console.warn(`Socket not connected. Cannot emit event: ${eventName}`);
    }
};
