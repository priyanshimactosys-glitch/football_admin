import React, { useState, useEffect } from "react";
import packageJson from "../package.json";
import moment from "moment";
import AuthMigration from "./Component/AuthMigration";
import Cookies from "js-cookie";
const buildDateGreaterThan = (latestDate, currentDate) => {
    const momLatestDateTime = moment(latestDate);
    const momCurrentDateTime = moment(currentDate);
    return momLatestDateTime.isAfter(momCurrentDateTime);
};

function withClearCache(Component) {
    function ClearCacheComponent(props) {
        const [isLatestBuildDate, setIsLatestBuildDate] = useState(false);
        const [hasIdToken, setHasIdToken] = useState(false);

        useEffect(() => {
            // Check for id_token in localStorage
            const idToken = localStorage.getItem("id_token");
            const accessToken = Cookies.get("accessToken")
            const refreshToken = Cookies.get("refreshToken")
            setHasIdToken(!!idToken || !!accessToken || !!refreshToken);

            // Cache clearing logic
            if (process.env.NODE_ENV === "production") {
                fetch(`/meta.json?${new Date().getTime()}`, { cache: 'no-cache' })
                    .then((response) => response.json())
                    .then((meta) => {
                        const latestVersionDate = meta.buildDate;
                        const currentVersionDate = packageJson.buildDate;
                        const shouldForceRefresh = buildDateGreaterThan(
                            latestVersionDate,
                            currentVersionDate
                        );
                        if (shouldForceRefresh) {
                            setIsLatestBuildDate(false);
                            refreshCacheAndReload();
                        } else {
                            setIsLatestBuildDate(true);
                        }
                    })
                    .catch((error) => {
                        console.error("Error fetching meta.json:", error);
                        setIsLatestBuildDate(true); // Fallback to render Component
                    });
            } else {
                setIsLatestBuildDate(true);
            }
        }, []);
        const refreshCacheAndReload = () => {
            if (caches) {
                caches.keys().then(async (names) => {
                    await Promise.all(names.map((name) => caches.delete(name)));
                });
            }
            window.location.reload(true);
        };
        return (
            <React.Fragment>
                {
                    hasIdToken ? (<AuthMigration {...props} onChackHandler={() => setHasIdToken(false)} />)
                        :
                        <>
                            {isLatestBuildDate ? <Component {...props} /> : null}
                        </>
                }
            </React.Fragment>
        );
    }
    return ClearCacheComponent;
}
export default withClearCache;
