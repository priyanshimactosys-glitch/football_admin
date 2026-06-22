import React, { useState, useEffect, useRef } from 'react';

const secInDay = 86400;
const timeS = 365.25 * secInDay;

const Countdown = ({ deadlineTimeStamp, timerCallback, isStockF }) => {
    const [time, setTime] = useState({
        days: 0,
        hours: 0,
        min: 0,
        sec: 0,
    });

    const intervalRef = useRef(null);

    const calculateCountdown = (endDate) => {
        let diff = (endDate - Date.now()) / 1000;
        if (diff <= 0) return false;

        const timeLeft = {
            years: 0,
            days: 0,
            hours: 0,
            min: 0,
            sec: 0,
            millisec: 0,
        };

        if (diff >= timeS) {
            timeLeft.years = Math.floor(diff / timeS);
            diff -= timeLeft.years * timeS;
        }
        if (diff >= secInDay) {
            timeLeft.days = Math.floor(diff / secInDay);
            diff -= timeLeft.days * secInDay;
        }
        if (diff >= 3600) {
            timeLeft.hours = Math.floor(diff / 3600);
            diff -= timeLeft.hours * 3600;
        }
        if (diff >= 60) {
            timeLeft.min = Math.floor(diff / 60);
            diff -= timeLeft.min * 60;
        }
        timeLeft.sec = diff;

        return timeLeft;
    };

    const setTimerValue = (timeLeft) => {
        setTime({
            days: timeLeft.days,
            hours: timeLeft.hours,
            min: timeLeft.min,
            sec: parseInt(timeLeft.sec),
        });
    };

    const stop = (isWillUnmount = false) => {
        if (timerCallback && !isWillUnmount) {
            timerCallback(true);
        }
        setTime({ days: 0, hours: 0, min: 0, sec: 0 });
        clearInterval(intervalRef.current);
    };

    useEffect(() => {
        const updateTimer = () => {
            const date = calculateCountdown(deadlineTimeStamp);
            if (date) {
                setTimerValue(date);
            } else {
                stop();
            }
        };

        updateTimer(); 
        intervalRef.current = setInterval(updateTimer, 1000);

        return () => {
            stop(true);
        };
    }, [deadlineTimeStamp]);

    const addLeadingZeros = (value) => {
        value = String(value);
        while (value.length < 2) {
            value = '0' + value;
        }
        return value;
    };

    const { hours, min, sec } = time;

    const showHours = hours > 0;
    const showMinutes = min > 0 || hours > 0;
    const showSeconds = hours === 0;
    const timeUp = hours === 0 && min === 0 && sec === 0;

    return (
        !timeUp ? (
            <span style={isStockF ? { fontSize: 10, textTransform: 'lowercase' } : { textTransform: 'lowercase' }}>
                {showHours && (
                    <>
                        <strong>{addLeadingZeros(hours)}h</strong>{' : '}
                    </>
                )}
                {showMinutes && (
                    <>
                        <strong>{addLeadingZeros(min)}m</strong>
                        {showSeconds && ' : '}
                    </>
                )}
                {showSeconds && (
                    <strong>{addLeadingZeros(sec)}s</strong>
                )}
            </span>
        ) : (
            <span>
                <strong>Time’s Up!</strong>
            </span>
        )
    );
};

export default Countdown;
