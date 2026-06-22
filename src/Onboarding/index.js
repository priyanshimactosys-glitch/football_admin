// import React, { lazy, useMemo } from 'react';
// import { AppLabels } from "helper/AppLabels";
// import OnboardRoutes from './OnboardRoutes';
// import { _Map } from 'Utilities/Utilities';
// import { Switch } from 'react-router-dom';
// import PageNotFound from 'views/PageNotFound/PageNoFound';
// import { withRedux } from 'ReduxLib';
// import './onb.scss'
// const DashboardRenderRoute = lazy(() => import('InitialSetup/DashboardRenderRoute'));

// const Onboarding = (props) => {
//     const memoizedRoutes = useMemo(() => {
//         return _Map([...OnboardRoutes(AppLabels)], (item, i) => {
//             return <DashboardRenderRoute {...item} key={i} {...props} />;
//         })
//     }, [AppLabels, props]);
//     return (
//         <>
//             <Switch>
//                 {memoizedRoutes}
//             </Switch>
//         </>
//     )
// }

// export default withRedux(Onboarding);