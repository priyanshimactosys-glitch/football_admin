import React from 'react';
import CustomLoader from 'helper/CustomLoader';
import Loadable from "react-loadable";
import WSManager from 'WSHelper/WSManager';
import { isResponsiveModule } from 'Utilities/Utilities';

function LoadingComponent(showHeader) {
    return <div className="web-container bg-white">{showHeader && <div className="app-header-style" />}<CustomLoader isResponsive={isResponsiveModule(1)} /></div>;
}

const Login = Loadable({
    loader: () => import('./Login'),
    delay: 0,
    loading: LoadingComponent
});
const Verify = Loadable({
    loader: () => import('./Verify'),
    delay: 0,
    loading: LoadingComponent
});
const CreateAccount = Loadable({
    loader: () => import('./CreateAccount'),
    delay: 0,
    loading: LoadingComponent
});
const EnterPassword = Loadable({
    loader: () => import('./EnterPassword'),
    delay: 0,
    loading: LoadingComponent
});
const ForgotEmailPassword = Loadable({
    loader: () => import('./ForgotEmailPassword'),
    delay: 0,
    loading: LoadingComponent
});
const ChangePassword = Loadable({
    loader: () => import('./ChangePassword'),
    delay: 0,
    loading: LoadingComponent
});
const ResetPassword = Loadable({
    loader: () => import('./ResetPassword'),
    delay: 0,
    loading: LoadingComponent
});

const OptionProps = {
    exact: true,
    hideSports: true,
    hideSubheader: true,
    IsthirdParty: true,
    isResponsive: true,
    isOnboarding: true,
    className: 'bg-texture',
    HeaderOption: {
        hideHeader: true
    }
}
const OnboardRoutes = () => {
    return ([
        {
            path: "/signup",
            name: "signup",
            Component: Login,
            ...OptionProps
        },
        {
            path: "/verify",
            name: "verify",
            Component: Verify,
            ...OptionProps
        },
        {
            path: "/create-account",
            name: "create-account",
            Component: CreateAccount,
            ...OptionProps
        },
        {
            path: "/password",
            name: "password",
            Component: EnterPassword,
            ...OptionProps
        },
        {
            path: "/enter-email",
            name: "enter-email",
            Component: ForgotEmailPassword,
            ...OptionProps
        },
        {
            path: "/change-password",
            name: "change-password",
            Component: ChangePassword,
            ...OptionProps
        },
        {
            path: "/forgot-password",
            name: "forgot-password",
            Component: ResetPassword,
            ...OptionProps
        },
    ])
}
export default OnboardRoutes;