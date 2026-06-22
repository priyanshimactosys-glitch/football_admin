import React, { useEffect, forwardRef, useImperativeHandle } from 'react';
import { useTimer } from "react-timer-hook";
import { Helper } from 'Local';
import { isDateTimePast } from 'Utilities/Utilities';
const { Utils } = Helper
const Timer = forwardRef(({
    date,
    isHeader,
    format,
    callback = () => { },
    data,
    sap = ' : ',
    onSecChange = () => { }
}, ref) => {
    const {
        days,
        hours,
        seconds,
        minutes,
        pause
    } = useTimer({
        expiryTimestamp: Utils.getTodayTimestamp(date),
        onExpire: callback,
        autoStart: true
    });
    useEffect(() => {
        onSecChange(seconds)
    }, [seconds])
    useImperativeHandle(ref, () => ({
        pause,
    }));
    return (
        days === 0 && !isDateTimePast(date) ?
           hours>0?
            <div className={`timer ${data ? 'link-normal' : 'link-danger'}`}>{Utils.digit(hours)}{'h '}{Utils.digit(minutes)}{'m'} {isHeader?' left':""}</div>
            :
            <div className={`timer ${data ? 'link-normal' : 'link-danger'}`}>{Utils.digit(minutes)}{'m '}{Utils.digit(seconds)}{'s'} {isHeader?' left':""}</div>
            :
            <>{Utils.getUtcToLocal(date, format)}</>
    )
})
export default Timer;
