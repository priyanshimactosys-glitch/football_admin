import React from 'react';
import { Route, Switch } from "react-router-dom";
import { RenderRoute } from 'Local';
import { RouteMap } from 'OpinionTrade';
import Utils from 'Local/Helper/Utils/Utils';
const Provider = () => {
  const { route, header } = RouteMap
  return (
    <>
      <Switch>
        {
          route.map((route, idx) => {
            return route.Component ?
              <Route {...{
                ...route,
                key: idx,
                render: (props) => <RenderRoute {...props} {...route} header={header} />
              }} />
              :
              null;
          })
        }
      </Switch>
    </>
  );
};
export default Provider;
