import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { _isEmpty} from 'Utilities/Utilities';
const CSGameFrame = ({ ...props }) => {
    const { state = {} } = useLocation()
    const { src_url, item = {} } = state
    
    useEffect(() => {
        if(_isEmpty(state)) {
            props.history.push({ pathname: '/lobby' })
        }
    }, [])


    const iframeRef = useRef(null);

    const sendMessageToIframe = () => {
        const message = 'Hello from parent!';
        iframeRef.current.contentWindow.postMessage(message, '*');
    };

    const receiveMessageFromIframe = (event) => {
        if (event.data.source || event.data.target || event.data.params) return;
        if (event.data.action) {
            switch (event.data.action) {
                case 'CLICKED_BACK_BUTTON':
                    props.history.goBack()
                    break;

                case 'CLICKED_ADD_MONEY':
                    props.history.push({ pathname: '/my-wallet' })
                    break;

                default:
                    break;
            }
        }
    };

    useEffect(() => {
        window.addEventListener('message', receiveMessageFromIframe);
        document.documentElement.setAttribute("class", 'disable-bounce-scroll');
        return () => {
            window.removeEventListener('message', receiveMessageFromIframe);
            document.documentElement.removeAttribute("class");
        };
    }, []);

    return (
        <div className='web-container web-container-fixed cs-web-container'>
            <div className="cs-iframe-wrap">
                <iframe 
                    src={src_url} 
                    title={item.name} 
                    className='cs-iframe'
                    ref={iframeRef}
                />
            </div>
        </div>
    )
}
export default CSGameFrame;