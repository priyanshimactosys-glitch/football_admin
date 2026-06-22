import React, { useEffect, useRef, useState } from 'react';
import { withRouter } from 'react-router-dom';
import { withRedux } from 'ReduxLib';
import LanguagePopup from 'Modals/LanguagePopup';
import DownloadAppModal from 'Modals/DownloadAppModal';
import { ALLOW_LANG } from 'helper/Constants';
import WSManager from 'WSHelper/WSManager';
import { Utilities, _isEmpty } from 'Utilities/Utilities';
import LazyImage from 'LazyImage';
import * as Constants from "helper/Constants";

const { REACT_APP_COPYRIGHT } = process.env

const DefaultFooter = (props) => {
  const { root, i18n, location, is_responsive, ...rest } = props
  const { option } = root.headerProps;
  const { isFooterShow } = option

  const [showLang, setShowLang] = useState(false)
  const [showDwnld, setShowDwnld] = useState(false)
  const [selectedLang, setSelectedLang] = useState('')
  const refContainer = useRef(null)
  const refInner = useRef(null)
  const refContainer2 = useRef(null)
  const refInner2 = useRef(null)
  const [isScrollable, setIsScrollable] = useState(false);
  const [isScrollable2, setIsScrollable2] = useState(false);

  useEffect(() => {
    const i18nLang = i18n.language == 'en-US' ? 'en' : i18n.language
    const _lang = ALLOW_LANG.find(obj => obj.value == i18nLang)
    setSelectedLang(_lang || {})
  }, [i18n.language])
  useEffect(() => {

    const checkScrollable = () => {
      if (refInner && refInner.current && refContainer &&  refContainer.current) {
        const innerWidth = refInner.current.clientWidth;
        const containerWidth = refContainer.current.clientWidth;
        setTimeout(() => {
          if (innerWidth && containerWidth) {
            setIsScrollable((innerWidth + 25) >= containerWidth);
          }
        }, 200);
      } else {
        // console.error("Either refInner or refContainer is undefined");
      }
    };
    checkScrollable();
    window.addEventListener('resize', checkScrollable);
    return () => {
      window.removeEventListener('resize', checkScrollable);
    };
  }, [refInner.current]);
  useEffect(() => {
    const checkScrollableF = () => {
      if (refInner2.current) {
        setTimeout(() => { setIsScrollable2((refInner2.current.clientWidth + 25) >= refContainer2.current.clientWidth) }, 200);
      }
    };
    checkScrollableF();
    window.addEventListener('resize', checkScrollableF);
    return () => {
      window.removeEventListener('resize', checkScrollableF);
    };
  }, [refInner2.current]);


  const languageList = ALLOW_LANG
  const defaultLang = WSManager.getAppLang() || Utilities.getMasterData().default_lang

  let Sponsor_banner_Show = Utilities.getMasterData().allow_sponsors
  const { category, sponser_footer_banner } = Utilities.getMasterData().sponser_footer_banner;

  const categoriesWithBanners = category.map(cat => ({
    ...cat,
    banners: sponser_footer_banner.filter(banner => banner.category_id === cat.category_id && banner.category_id != 1)
  }));
  const categoriesNon1 = categoriesWithBanners.filter(c => c.category_id != 1)
  const nonEmpty = categoriesNon1.filter(category => category.banners.length > 0).length;
  const bannerL = categoriesNon1.length

  const DataForImages = (dataBanners, idx, ct_id) => {
    let DtaLength = dataBanners.length
    return (
        <>
        {ct_id == 2 ?
          <div className={`image-flex-dr ${(idx == 2 ? isScrollable2 : isScrollable) && DtaLength.length >2 && 'animated-cont'}`} ref={idx == 2 ? refInner2 : refInner}>
            {dataBanners.map(banner => (
              <div className={'footer-img'}>
                <LazyImage key={banner.id} src={Utilities.getUploadURL("sponserimage/" + banner.image)} alt={`Banner ${banner.id}`} />
              </div>
            ))}
          </div>
          :
          ((idx == 2 ? !isScrollable2 : !isScrollable)) ?
            <div className={`image-flex-dr ${(idx == 2 ? isScrollable2 : isScrollable) && DtaLength.length >2 &&'animated-cont'}`} ref={idx == 2 ? refInner2 : refInner}>
              {dataBanners.map(banner => (
                <div className={'footer-img'}>
                  <LazyImage key={banner.id} src={Utilities.getUploadURL("sponserimage/" + banner.image)} alt={`Banner ${banner.id}`} />
                </div>
              ))}
            </div>
            :
            <div className='marque-wrap'>
              <div className={`image-flex-dr ${(idx == 2 ? isScrollable2 : isScrollable) && 'animated-cont'}`} ref={idx == 2 ? refInner2 : refInner}>
                {dataBanners.map(banner => (
                  <div className={'footer-img'}>
                    <LazyImage key={banner.id} src={Utilities.getUploadURL("sponserimage/" + banner.image)} alt={`Banner ${banner.id}`} />
                  </div>
                ))}
              </div>
              <div className={`image-flex-dr ${(idx == 2 ? isScrollable2 : isScrollable) && 'animated-cont'}`} ref={idx == 2 ? refInner2 : refInner}>
                {dataBanners.map(banner => (
                  <div className={'footer-img'}>
                    <LazyImage key={banner.id} src={Utilities.getUploadURL("sponserimage/" + banner.image)} alt={`Banner ${banner.id}`} />
                  </div>
                ))}
              </div>
            </div>
        }
      </>
    )
  }
  return isFooterShow || is_responsive ?
    (
      <>
      {
        Constants.SELECTED_GAMET == Constants.GameType.OpinionTradeFantasy && 
        <div className={`default-footer-placeholder ${is_responsive ? 'is_responsive' : ''}`} />
      }
      <footer {...{ className: `default-footer ${Constants.SELECTED_GAMET == Constants.GameType.OpinionTradeFantasy?' opinion-trade':""} ${is_responsive ? 'is_responsive' : ''} ${Sponsor_banner_Show == 1 && nonEmpty > 0 ? '' : 'height-sm'}` }}>
        {
          Sponsor_banner_Show == 1 && categoriesNon1 && categoriesNon1.length > 0 &&
          <div className={`footer-sponsor-wrap ${nonEmpty == 1 && 'centeralize-content'}`}>
            {categoriesNon1.map((category, idx) => (

              <>
                {
                  !_isEmpty(category.banners) &&
                  <div key={category.category_id}
                    className={`main-footer-sponsor ${category.category_id == 2 ? 'official-wfx' : nonEmpty == 2 || bannerL == 2 ? 'w-100pct' : 'wfx-others'} ${(idx == 2 && !isScrollable2 || idx == 1 && !isScrollable) ? 'aic-wrap' : ''}`}
                    ref={idx == 2 ? refContainer2 : refContainer}
                  >
                    <div className='title-foot-sponsor'>{category.name}</div>
                    {DataForImages(category.banners, idx, category.category_id)}
                  </div>
                }
              </>
            ))}
          </div>
        }
        <div className='footer-bttm-white'>
          <div className="container">
            <div className='ft-col-copy'>
              {REACT_APP_COPYRIGHT}
            </div>
            <div className='ft-col-r'>
              {
                !_isEmpty(selectedLang) &&
                <a className='language-dropdown' onClick={languageList.length > 1 ? () => setShowLang(true) : null}>
                  <span className='lng-txt'>{selectedLang.label}</span>
                  {
                    languageList.length > 1 &&
                    <i className='icon-more-large'></i>
                  }
                </a>
              }
            </div>
          </div>
        </div>
        {
          showLang &&
          <LanguagePopup {...props} IsLanguagePopupShow={showLang} IsLanguagePopupHide={() => setShowLang(false)} LanguageList={languageList} DefaultLanguage={defaultLang}
            isResponsive={is_responsive} />
        }
        {
          showDwnld &&
          <DownloadAppModal show={showDwnld} handleClose={() => setShowDwnld(false)} onSubmit={''} isResponsive={is_responsive} />
        }
      </footer >
      </>
    ) : null;
};
const DefaultFooterWrap = withRouter(DefaultFooter, { withRef: true })
export default withRedux(DefaultFooterWrap);
