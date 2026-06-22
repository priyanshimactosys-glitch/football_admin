import PQueue from "p-queue/dist";
import { getMasterConfig, saveMasterConfig } from "./dbHelper";

export const dbFetchHandler = ({ fetchHandler = () => { }, callback = () => { } }) => {
    const queue = new PQueue({ concurrency: 1 });
    const myPromises = [
        () => new Promise(resolve => {
            getMasterConfig().then(cacheData => {
                if (cacheData) {
                    callback(cacheData);
                }
                resolve()
            })
        }),
        () => new Promise(resolve => {
            fetchHandler().then(data => {
                saveMasterConfig(data);
                callback(data);
                resolve()
            })
        })
    ]
    queue.addAll(myPromises);
}