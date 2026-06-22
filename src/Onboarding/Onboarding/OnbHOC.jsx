import React, { lazy, Suspense } from 'react';
import Style from './onb.module.css'
import LazyImage from 'LazyImage';
import Images from 'components/images';
import { ALLOW_LANG, DARK_THEME_ENABLE } from 'helper/Constants';
import { isResponsiveModule, Utilities } from 'Utilities/Utilities';
const SelectLanguage = lazy(() => import('Component/CustomComponent/SelectLanguage'));

const OnbHOC = ({
    isWelcomeOff = '1',
    setWelcomeOff = () => { },
    children,
    title = '',
    subtitle = null,
    isNotSocial = true,
    onBack,
    headerClass = '',
    containerClass = '',
    ...props
}) => {
    const allowLanguage = ALLOW_LANG
    const splashBg =
        Utilities.getMasterData().signupupload && Utilities.getMasterData().signupupload.trim() != ""
            ?  Utilities.loginSignupImage(Utilities.getMasterData().signupupload)
            : require("../assets/img/onboarding_sp.webp"); 
    return (
        <>
            <div className={`${Style.container} ${containerClass}`}>
                {(isResponsiveModule(2) && !window.ReactNativeWebView) && <div
                    className={`${Style.splash} ${isWelcomeOff == '1' ? Style.is_hide : ''}`}
                    style={{
                        backgroundImage: `url(${splashBg}?v=${Utilities.getMasterData().web_ver || '1'})`,
                        backgroundRepeat: "no-repeat",
                        backgroundPosition: "center",
                        backgroundSize: "cover"
                    }}

                >

                    <div className={Style['splash-head']}>
                        <LazyImage
                            src={Utilities.getbrandImg(('white-brand-logo-header.webp') +
                                '?v=' + (Utilities.getMasterData().web_ver || '1')
                            )}
                            fallbackSrc={Images.WHITE_BRAND_LOGO}
                            alt=""
                            className={Style.logo}
                        />
                    </div>

                    <div className={Style['splash-footer']}>
                        <a className={Style['get-started-btn']} onClick={() => setWelcomeOff(true)}>Get Started</a>
                    </div>
                </div>}
                <div className={Style['main-wrap']}>
                    <div className={`${Style['form-header']} ${headerClass}`}>
                        <div className={Style['header-col']}>
                            {
                                onBack &&
                                <>
                                    {
                                        isNotSocial &&
                                        <i className="icon-left-arrow" onClick={onBack} />
                                    }
                                </>
                            }
                        </div>
                        <div className={Style['header-title']}>
                            <div className={Style.top}>{title}</div>
                            {
                                subtitle &&
                                <div className={`${Style.bottom} ${isNotSocial ? '' : 'text-center'}`}>{subtitle}</div>
                            }
                        </div>
                        <div className={Style['header-col']}>
                            {
                                isNotSocial &&
                                allowLanguage && allowLanguage.length > 1 &&
                                <Suspense fallback={<div />} >
                                    <SelectLanguage isBtn />
                                </Suspense>
            
                                
                            }
                        </div>
                        <div className={Style.botBoder}></div>
                    </div>
                    <div className={Style['form-wrap']}>
                        <div className={Style['form-wrap-inner']}>
                            {children}
                        </div>
                    </div>
                </div>
            </div>

            
        </>
    )
}

export default OnbHOC;