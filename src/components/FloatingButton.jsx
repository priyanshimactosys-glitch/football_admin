import React, { useState, useEffect } from 'react';
import './FloatingButton.scss';

const FloatingButton = ({ children }) => {
    const [isVisible, setIsVisible] = useState(true);
    const [prevScrollY, setPrevScrollY] = useState(0);
    let scrollTimeout;

    useEffect(() => {
        const handleScroll = () => {
            const threshold = 100;
            const currentScrollY = window.scrollY;
            const fullScrollHeight = document.documentElement.scrollHeight - window.innerHeight;

            clearTimeout(scrollTimeout);

            scrollTimeout = setTimeout(() => {
                if (isVisible) {
                    setIsVisible(true);
                }
            }, 1500);

            if (currentScrollY === fullScrollHeight) {
                setIsVisible(true);
            } else if ((currentScrollY > prevScrollY && currentScrollY > threshold && isVisible)) {
                setIsVisible(false);
            } else if (
                (currentScrollY < prevScrollY || currentScrollY <= threshold) &&
                !isVisible
            ) {
                setIsVisible(true);
            }

            setPrevScrollY(currentScrollY);
        };

        window.addEventListener('scroll', handleScroll);
        return () => {
            window.removeEventListener('scroll', handleScroll);
        };
    }, [isVisible, prevScrollY]);

    return (
        <div className={`bottom-footer ${isVisible ? '' : 'visible'}`}>
            {children}
        </div>
    );
};

export default FloatingButton;
