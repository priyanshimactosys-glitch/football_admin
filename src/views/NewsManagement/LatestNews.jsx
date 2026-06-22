import React, { useState, lazy, Suspense, useEffect } from 'react';
import { Row, Col } from 'react-bootstrap';
import { _Map, BannerRedirectLink, Utilities, _filter, isResponsiveModule } from '../../Utilities/Utilities';
import { GetNewsList, getLobbyBanner } from '../../WSHelper/WSCallings';
import WSManager from "../../WSHelper/WSManager";
import { useHistory } from 'react-router-dom';
import Images from '../../components/images';
import * as WSC from "../../WSHelper/WSConstants";
import { NewsShareContest } from '.';
import { NoDataView } from 'Component/CustomComponent';
import { AL } from 'helper/AppLabels';
import CustomLoader from 'helper/CustomLoader';
import { LobbyAdSlider } from 'Local/Components';
import LazyImage from 'LazyImage';
const ReactSlickSlider = lazy(() => import('../../Component/CustomComponent/ReactSlickSlider'));
const LatestNews = () => {
   const [FSPBanner, setFSPBanner] = useState([]);
   const [isLoaderShow, setIsLoaderShow] = useState(false);
   const [posting, setPosting] = useState(false);
   const [newsList, setNewsList] = useState([]);
   const [newsHighLighList, setNewsHighLighList] = useState([]);
   const [shareContest, setShareContest] = useState(false);
   const [shareContestDetail, setShareContestDetail] = useState({});
   const [isLoading, setIsLoading] = useState(false);
   const history = useHistory();
   const getBannerList = (resolve = () => { }) => {
      setTimeout(async () => {
         setIsLoaderShow(true);
         let param = {
            "sports_id": ''
         };
         var api_response_data = await getLobbyBanner(param);
         if (api_response_data) {
            resolve();
            parseBannerData(api_response_data);
         }
         setIsLoaderShow(false);
      }, 1500);
   };
   const getNewsList = async () => {
      setPosting(true);
      const param = {
         "lang": WSManager.getAppLang()
      }
      try {
         const responseJson = await GetNewsList(param);
         setPosting(false);
         if (responseJson && responseJson.response_code === WSC.successCode) {
            setNewsList(responseJson.data.filter(news => news.is_highlight === "0"));
            setNewsHighLighList(responseJson.data.filter(news => news.is_highlight === "1"));
            setTimeout(() => {
               setIsLoading(false)
            }, 500)
         }
      } catch (error) {
         setPosting(false);
         console.error('Error fetching country list:', error);
      }
   };
   const parseBannerData = (bdata) => {
      let temp = [];
      _Map(bdata, (item) => {
         temp.push(item);
      });
      setFSPBanner(temp);
   };
   useEffect(() => {
      const sp_HubBanner = Utilities.getMasterData().sp_hub_banner;
      const Featured_bnr = _filter(sp_HubBanner, (obj) => {
         return obj.banner_type_id == 7;
      })
      setFSPBanner(Featured_bnr)
      getNewsList();
   }, []);
   const handleVideoClick = (e, url) => {
      e.stopPropagation()
      window.open(url, '_blank');
   };
   const getYouTubeThumbnail = (url) => {
      const videoId = url.match(/(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
      return videoId ? `https://img.youtube.com/vi/${videoId[1]}/hqdefault.jpg` : null;
   };
   function timeSince(date) {
      const localDate = Utilities.getUtcToLocal(date);
      const adedDate = Utilities.getFormatedDateTime(localDate, 'DD MMM');
      const now = new Date();
      const timeDiff = now - new Date(localDate);
      const msPerMinute = 60 * 1000;
      const msPerHour = msPerMinute * 60;
      const msPerDay = msPerHour * 24;
      let timeSince;
      if (timeDiff < msPerHour) {
         const minutes = Math.round(timeDiff / msPerMinute);
         timeSince = `${minutes}m ago`;
      } else if (timeDiff < msPerDay) {
         const hours = Math.round(timeDiff / msPerHour);
         timeSince = `${hours}h ago`;
      } else {
         timeSince = adedDate;
      }
      return timeSince;
   }
   const renderFeaturedBanner = (item) => {
      let url = item.target_url;
      let isInAppLink = false;
      if (url.includes(process.env.REACT_APP_BASE_URL)) {
         url = url.split(process.env.REACT_APP_BASE_URL)[1];
      } else {
         isInAppLink = true;
      }
      return (
         <div className="gametp-banr-itm" onClick={() => goToScreen(url, item.target_url, isInAppLink, item.name)}>
            <LazyImage src={item.image} alt="" />
         </div>
      );
   };
  var settingsBnr = {
             touchThreshold: 10,
             variableWidth: false,
             initialSlide: 0,
             dots: false,
             autoplay: true,
             autoplaySpeed: 2500,
             ...(isResponsiveModule() ? {
                 slidesToShow: 3,
                 slidesToScroll: 1,
                 infinite: FSPBanner.length > 2 ? true : false,
                 responsive: [
                     {
                         breakpoint: 1024, 
                         settings: {
                             slidesToShow: 2,
                             slidesToScroll: 1,
                         },
                     },
                     {
                         breakpoint: 768, 
                         settings: {
                             slidesToShow: FSPBanner.length == "1" ? 1 : 1.8,
                             slidesToScroll: 1,
                             infinite: true,
                         },
                     },
                 ]
             } : {
                 slidesToShow: FSPBanner.length == "1" ? 1 : 1.8,
                 slidesToScroll: 1
             }),
             responsive: [
                 {
                     breakpoint: 767,
                     settings: {
                         slidesToShow: FSPBanner.length == "1" ? 1 : 1.2,
                     }
 
                 },
             ]
         };
   const goToScreen = (url, targetUrl, isInAppLink, name) => {
      if (WSManager.loggedIn()) {
         BannerRedirectLink(targetUrl, history);
      } else {
         history.push({ pathname: '/signup' });
      }
   };
   const gotoDetails = (item) => {
      history.push({ pathname: `/latest-news/news-detail/${item.news_id}` });
   };

   const ShareContestModal = (e, item) => {
      e.stopPropagation();
      setShareContest(true)
      setShareContestDetail(item)
   }
   const ShareContestModalHide = () => {
      setShareContest(false)
      setShareContestDetail({})
   }
   return (
      <div className='new-latest-news'>
         {
            isLoading && <CustomLoader isResponsive={isResponsiveModule(1)} />
         }
         <div className="sports-hub-c new-sport-hub new-sport-hub-news">
            <div className="dashboard-container">
               <ul className="card-container">
               <div className={`new-game-wrap ${FSPBanner && FSPBanner.length == "1" ? " " : ""}`}>
                     {FSPBanner && FSPBanner.length > 0 &&
                        <div className="gametp-banr-slider">
                           <Suspense fallback={<div />}>
                              <ReactSlickSlider settings={settingsBnr}>
                                 {_Map(FSPBanner, (item, idx) => {
                                    return renderFeaturedBanner(item);
                                 })}
                              </ReactSlickSlider>
                           </Suspense>
                        </div>
                     }
                  </div>
               </ul>
            </div>
         </div>
         <div className="news-container">
            <Row>
               <Col md={9}>
                  <div className=''>
                     {newsHighLighList && newsHighLighList.length > 0 && newsHighLighList.map((item, idx) => {
                        const thumbnailUrl = item.url ? getYouTubeThumbnail(item.url) : null;
                        return (
                           <div className="hightlight-new-view" key={idx}>
                              <div className="hightlight-imge-video">
                                 <div className="thumbnail-wrapper">
                                    {thumbnailUrl ? (
                                       <LazyImage
                                          src={thumbnailUrl}
                                          alt=""
                                          onClick={(e) => handleVideoClick(e, item.url)}
                                          style={{ cursor: 'pointer' }}
                                       />
                                    ) :
                                       item.image ? (
                                          <LazyImage
                                             src={Utilities.getNewsImg(item.image)}
                                             alt=''
                                          />
                                       )
                                          :
                                          <LazyImage src={Images.SIX_IMG} alt="" />}
                                    {thumbnailUrl && <div className="play-icon"><LazyImage src={Images.YOUTUBE_IMG} alt="" /></div>}
                                 </div>
                              </div>
                              <div className="highlight-news-title" onClick={() => gotoDetails(item)}>
                                 <div className="title-text-view">
                                    {item.title}
                                 </div>
                                 <div className="featured-view">Featured</div>
                                 <div className="entertainment-view">
                                    <div className="cat-name">{item.cat_name}</div> <div className='dot-view' />
                                    {timeSince(item.added_date)}
                                 </div>
                                 <div className="share-icon-view" onClick={(e) => ShareContestModal(e, item)}>
                                    <i className='icon-share' />
                                 </div>
                              </div>
                           </div>
                        );
                     })}
                     {newsHighLighList == '' && newsList && newsList.length == 1 && newsList.map((item, idx) => {
                        const thumbnailUrl = item.url ? getYouTubeThumbnail(item.url) : null;
                        return (
                           <div className="hightlight-new-view" key={idx}>
                              <div className="hightlight-imge-video">
                                 <div className="thumbnail-wrapper">
                                    {thumbnailUrl ? (
                                       <LazyImage
                                          src={thumbnailUrl}
                                          alt=""
                                          onClick={(e) => handleVideoClick(e, item.url)}
                                          style={{ cursor: 'pointer' }}
                                       />
                                    ) :
                                       item.image ? (
                                          <LazyImage
                                             src={Utilities.getNewsImg(item.image)}
                                             alt=''
                                          />
                                       )
                                          :
                                          <LazyImage src={Images.SIX_IMG} alt="" />}
                                    {thumbnailUrl && <div className="play-icon"><LazyImage src={Images.YOUTUBE_IMG} alt="" /></div>}
                                 </div>
                              </div>
                              <div className="highlight-news-title" onClick={() => gotoDetails(item)}>
                                 <div className="title-text-view">
                                    {item.title}
                                 </div>
                                 <div className="entertainment-view">
                                    <div className="cat-name">{item.cat_name}</div> <div className='dot-view' />
                                    {timeSince(item.added_date)}
                                 </div>
                                 <div className="share-icon-view" onClick={(e) => ShareContestModal(e, item)}>
                                    <i className='icon-share' />
                                 </div>
                              </div>
                           </div>
                        );
                     })}
                     <div className='row-container-view'>
                        {newsList && ((newsHighLighList && newsHighLighList.length == 1 && newsList.length >= 0) || (newsHighLighList && newsHighLighList.length == 0 && newsList.length > 1)) &&
                           newsList.map((item, idx) => {
                              const thumbnailUrl = item.url ? getYouTubeThumbnail(item.url) : null;
                              return (
                                 <div className='col-view-container' key={idx}>
                                    <div className="news-listing-view" onClick={() => gotoDetails(item)}>
                                       <div className="inner-view-news">
                                          <div className="img-video-view">
                                             <div className="thumbnail-wrapper">
                                                {thumbnailUrl ? (
                                                   <LazyImage
                                                      src={thumbnailUrl}
                                                      alt=''
                                                      onClick={(e) => handleVideoClick(e, item.url)}
                                                      style={{ cursor: 'pointer' }}
                                                   />
                                                ) : item.image ? (
                                                   <LazyImage
                                                      src={Utilities.getNewsImg(item.image)}
                                                      alt=''
                                                   />
                                                ) :
                                                   <LazyImage src={Images.SIX_IMG} alt="" />
                                                }
                                                {thumbnailUrl && <div className="play-icon"><LazyImage src={Images.YOUTUBE_IMG} alt="" /></div>}
                                             </div>
                                          </div>
                                          <div className="news-detail-view">
                                             <div className="title-text-view">{item.title}</div>
                                             <div className="entertainment-view">
                                                <div className="cat-name">{item.cat_name}</div> <div className='dot-view' />
                                                {timeSince(item.added_date)}
                                             </div>
                                             <div className="share-icon-view" onClick={(e) => ShareContestModal(e, item)}>
                                                <i className='icon-share' />
                                             </div>
                                          </div>
                                       </div>
                                    </div>
                                 </div>
                              );
                           })}
                     </div>
                     {
                        (newsHighLighList.length === 0 && newsList.length === 0) && <NoDataView
                           BG_IMAGE={Images.no_data_bg_image}
                           CENTER_IMAGE={Images.NO_DATA_VIEW}
                           MESSAGE_1={AL.NO_DATA_AVAILABLE}
                           CLASS='padding-news'
                        />
                     }
                  </div>
               </Col>
               <Col md={3}>
                  <div className='google-news-view'>
                     <div className={`no-tour-box visible-desktop ${isResponsiveModule(1)}`}>
                        <LobbyAdSlider />
                     </div>
                  </div>
               </Col>
               {shareContest && <NewsShareContest
                  IsShareContestModalShow={ShareContestModal}
                  IsShareContestModalHide={ShareContestModalHide}
                  FixturedContestItem={shareContestDetail} />}
            </Row>
         </div>
      </div>
   );
}
export default LatestNews;
