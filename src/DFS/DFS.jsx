import React, { lazy, Suspense, useEffect, useMemo } from 'react';
import { AppLabels } from "helper/AppLabels";
import DFSRoutes from './DFSRoutes';
import { _Map, SessionStorage } from 'Utilities/Utilities';
import { Switch, Route, Redirect } from 'react-router-dom';
import PageNotFound from 'views/PageNotFound/PageNoFound';
import { withRedux } from 'ReduxLib';
import { GameType, SELECTED_GAMET } from 'helper/Constants';
import { fantasyURL, successCode } from 'WSHelper/WSConstants';
import WSManager from 'WSHelper/WSManager';
import { storeFantasyList } from 'helper/FantasyListUtils';

const DashboardRenderRoute = lazy(() => import('InitialSetup/DashboardRenderRoute'));
const DFSJoinFlow = lazy(() => import('DFS/Component/DFSJoinFlow'));
const API = {
    'GET_SPORTS_LIST': `${fantasyURL}fantasy/lobby/get_sports_list`
}
const DFS = (props) => {
    const memoizedRoutes = useMemo(() => {
        return _Map([...DFSRoutes(AppLabels)], (item, i) => {
            return <DashboardRenderRoute {...item} key={i} {...props} />;
        })
    }, [AppLabels, props]);

    const getSportsList = async () => {
        const now = new Date().getTime();
        if (SessionStorage.get('DFSSportList')) {
            const list = SessionStorage.get('DFSSportList')
            storeFantasyList(list)
        } else {
            const { response_code, data } = await WSManager.Rest(API.GET_SPORTS_LIST)
            if (response_code == successCode) {
                SessionStorage.set('DFSSportList', data)
                SessionStorage.set('DFSSportListTimestamp', now);
                storeFantasyList(data)
            }
        }
    }

    useEffect(() => {
        if (SELECTED_GAMET == GameType.DFS) {
            getSportsList()
        }
        return () => { }
    }, [])

    return  (
        <>
            <Switch>
                {memoizedRoutes}
                <Route
                    exact
                    path="/lobby/:param?"
                    render={({ match }) => {
                        const { param } = match.params;
                        if (param === "undefined" || !param) {
                            return <Redirect to="/lobby/dfs" />;
                        }

                        return null;
                    }}
                />

                <Route
                    exact
                    path="/my-contests/:param?"
                    render={({ match }) => {
                        const { param } = match.params;
                        if (param === "undefined" || !param) {
                            return <Redirect to="/my-contests/dfs" />;
                        }

                        return null;
                    }}
                />
                <Route component={PageNotFound} />
            </Switch>

            <Suspense fallback={<div />}>
                <DFSJoinFlow />
            </Suspense>
        </>
    );
};

export default withRedux(DFS);