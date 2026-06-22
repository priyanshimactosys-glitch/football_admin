import React, { useState, lazy, Suspense, useEffect } from 'react';
import { Row, Col } from 'react-bootstrap';
import { _Map, Utilities, _filter, isResponsiveModule } from '../../Utilities/Utilities';
import { GetDetailsNews, GetNewsList } from '../../WSHelper/WSCallings';
import WSManager from "../../WSHelper/WSManager";
import { useHistory } from 'react-router-dom';
import Images from '../../components/images';
import * as WSC from "../../WSHelper/WSConstants";
import { CommonLabels } from 'helper/AppLabels';
import CustomLoader from 'helper/CustomLoader';
import { NewsShareContest } from '.';
import { LobbyAdSlider } from 'Local/Components';
import LazyImage from 'LazyImage';
const ReactSlickSlider = lazy(() => import('../../Component/CustomComponent/ReactSlickSlider'));
const NewsDetails = (props) => {
   const [posting, setPosting] = useState(false);
   const [newsList, setNewsList] = useState([]);
   const [details, setDetails] = useState({});
   const [isLoading, setIsLoading] = useState(true);
   const [shareContest, setShareContest] = useState(false);
   const [shareContestDetail, setShareContestDetail] = useState({});
   const [news_id, setNews_id] = useState(props.match.params.newsId);
   const history = useHistory();
   useEffect(() => {
      getDetails(news_id);
   }, [news_id]);
   const getDetails = async (id) => {
      setPosting(true);
      const param = {
         "news_id": id
      }
      try {
         const responseJson = await GetDetailsNews(param);
         if (responseJson && responseJson.response_code === WSC.successCode) {
            setDetails(responseJson.data)
            getNewsList();
            setTimeout(() => {
               setIsLoading(false)
            }, 500)

         }
      } catch (error) {
         console.error('Error fetching country list:', error);
      }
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
            const data = responseJson.data;
            let news_id = props.match.params.newsId;
            const filteredNewsData = data.filter(item => item.news_id != news_id);
            setNewsList(filteredNewsData)
         }
      } catch (error) {
         setPosting(false);
      }
   };
   useEffect(() => {
      const sp_HubBanner = Utilities.getMasterData().sp_hub_banner;
      const Featured_bnr = _filter(sp_HubBanner, (obj) => {
         return obj.banner_type_id == 7;
      })
   }, []);
   const handleVideoClick = (url) => {
      window.open(url, '_blank');
   };
   const getYouTubeThumbnail = (url) => {
      const videoId = url.match(/(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
      return videoId ? `https://img.youtube.com/vi/${videoId[1]}/hqdefault.jpg` : null;
   };
   const getYouTubeVedioId = (url) => {
      var regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
      var match = url.match(regExp);
      return (match && match[7].length == 11) ? match[7] : false;
   }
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
      let url = item.url ? item.url : '';
      let isInAppLink = false;
      if (url.includes(process.env.REACT_APP_BASE_URL)) {
         url = url.split(process.env.REACT_APP_BASE_URL)[1];
      } else {
         isInAppLink = true;
      }
      return (
         <>
            {item.image != '' &&
               <div className="gametp-banr-itm">
                  <LazyImage src={Utilities.getbannerImg(item.image)} alt="" onClick={(e) =>item.url ? bannerRedirect(e,item.url) : '' }/>
               </div>
            }</>
      );
   };
   const bannerRedirect = (e,url) =>{
      window.open(url, '_blank');
   }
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
                  infinite: BannerList && BannerList.length > 2 ? true : false,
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
                              slidesToShow: BannerList && BannerList.length == "1" ? 1 : 1.8,
                              slidesToScroll: 1,
                              infinite: true,
                          },
                      },
                  ]
              } : {
                  slidesToShow: BannerList && BannerList.length == "1" ? 1 : 1.8,
                  slidesToScroll: 1
              }),
              responsive: [
                  {
                      breakpoint: 767,
                      settings: {
                          slidesToShow: BannerList && BannerList.length == "1" ? 1 : 1.2,
                      }
                  },
              ]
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
   const gotoDetails = (item) => {
      setIsLoading(true)
      setNews_id(item.news_id)
      history.push({ pathname: `/latest-news/news-detail/${item.news_id}` });
   };
   const urlRef = (e, item) => {
      window.open(item.url, '_blank');
   };
   const videoID = details.url ? getYouTubeVedioId(details.url) : null;
   const newsListDetails = newsList && newsList.length > 0 && newsList.slice(0, 4);
   const newsListDetailsMob = newsList && newsList.length > 0 && newsList.slice(0, 2);
   const HasTagValue = details.hashtag ? JSON.parse(details.hashtag) : '';
   const RefValue = details.reference ? JSON.parse(details.reference) : '';
   const BannerList = details.banner && JSON.parse(details.banner)
   return (
      <div className='new-latest-news'>
         {
            isLoading && <CustomLoader isResponsive={isResponsiveModule(1)}/>
         }
         <div className="sports-hub-c new-sport-hub new-sport-hub-news">
            <div className="dashboard-container">
               <ul className="card-container">
                  {BannerList && BannerList.length > 0 && <div className="new-game-wrap">
                     {BannerList && BannerList.length > 0 &&
                        <div className="gametp-banr-slider">
                           <Suspense fallback={<div />}>
                              <ReactSlickSlider settings={settingsBnr}>
                                 {_Map(BannerList, (item, idx) => {
                                    return renderFeaturedBanner(item)
                                 })}
                              </ReactSlickSlider>
                           </Suspense>
                        </div>
                     }
                  </div>}
               </ul>
            </div>
         </div>
         <div className="news-container">
            <Row>
               <Col md={9}>
                  <div className=''>
                     <div className="detail-page-view">
                        <div className="news-detail-view">
                          {details.cat_name && <div className="entertainment-view">
                              {details.cat_name} <div className='dot-view' /> {details.added_date && timeSince(details.added_date)}
                           </div>}
                           <div className="title-text-view">{details.title}</div>
                           {(details.url || details.image) && <div className="img-video-view">
                              <div className="thumbnail-wrapper">

                                 {videoID ? (
                                    <iframe className=""
                                    allowFullScreen id={details.news_id} type="text/html"
                                       src={"https://www.youtube.com/embed/" + videoID}
                                       frameborder="0"></iframe>
                                 ) : details.image ? (
                                    <LazyImage
                                       src={Utilities.getNewsImg(details.image)}
                                       alt=''
                                    />
                                 ) : ''}
                              </div>
                           </div>}
                           <div className="description-box">
                              {details.description}
                           </div>
                           {details.content && <div className="html-content-view" dangerouslySetInnerHTML={{ __html: details.content }}>
                           </div>}
                           {HasTagValue && HasTagValue.length > 0 && <div className="tags-view-mobile">
                              <div className="tags-text">{CommonLabels.TAGS_TEXT}</div>
                              <div className="tags-container">
                                 {HasTagValue.map((item, idx) => {
                                    return (
                                       <div className="tags-box" key={idx}>{item}</div>
                                    )
                                 })
                                 }
                              </div>
                           </div>}
                           {RefValue && RefValue.length > 0 &&
                              <div className="ref-container-mobile">
                                 <div className="ref-box">
                                 <div className="ref-text">{CommonLabels.REFERENCE_TEXT}</div>
                                    {RefValue.map((item, idx) => {
                                       return (
                                          <>
                                             {item.image && <LazyImage src={Utilities.getNewsRef(item.image)} onClick={(e) => urlRef(e, item)} alt="" key={idx} />}
                                          </>
                                       )
                                    })
                                    }
                                 </div>
                              </div>
                           }
                        </div>
                     </div>
                     {newsListDetails && newsListDetails.length > 0 && <div className="more-News-text">More News</div>}
                     <div className="more-news-section">
                        {!isLoading && newsListDetailsMob && newsListDetailsMob.length > 0 &&
                           newsListDetailsMob.map((item, idx) => {
                              const thumbnailUrl = item.url ? getYouTubeThumbnail(item.url) : null;
                              return (
                                 <div className="inner-view-more" key={idx} onClick={() => gotoDetails(item)}>
                                    <div className="img-video-view" >
                                       {thumbnailUrl ? (
                                          <LazyImage
                                             src={thumbnailUrl}
                                             alt=''
                                             onClick={() => handleVideoClick(item.url)}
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
                                    <div className="tilte-text-more">{item.title}</div>
                                    <div className="entertainment-text-more"><div className="cat-name">{item.cat_name}</div><div className='dot-view' /> {timeSince(item.added_date)}</div>
                                 </div>
                              )
                           })
                        }
                     </div>
                     <div className='row-container-view row-container-view-desktop'>
                        {!isLoading && newsListDetails && newsListDetails.length > 0 &&
                           newsListDetails.map((item, idx) => {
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
                                                      onClick={() => handleVideoClick(item.url)}
                                                      style={{ cursor: 'pointer' }}
                                                   />
                                                ) : item.image ? (
                                                   <LazyImage
                                                      src={Utilities.getNewsImg(item.image)}
                                                      alt=''
                                                   />
                                                ) :
                                                   <LazyImage src={Images.SIX_IMG} alt="" />}
                                                {thumbnailUrl && <div className="play-icon"><LazyImage src={Images.YOUTUBE_IMG} alt="" /></div>}
                                             </div>
                                          </div>
                                          <div className="news-detail-view">
                                             <div className="title-text-view">{item.title}</div>
                                             <div className="entertainment-view">
                                                {item.cat_name} <div className='dot-view' /> {timeSince(item.added_date)}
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
                  </div>
               </Col>
               <Col md={3}>
               <div className='google-news-view'>
                     <div className={`no-tour-box visible-desktop ${isResponsiveModule(1)}`}>
                        <LobbyAdSlider />
                     </div>
                  </div>
                  {HasTagValue && HasTagValue.length > 0 && <div className="tags-view">
                     <div className="tags-text">{CommonLabels.TAGS_TEXT}</div>
                     <div className="tags-container">
                        {HasTagValue.map((item, idx) => {
                           return (
                              <div className="tags-box" key={idx}>{item}</div>
                           )
                        })
                        }
                     </div>
                  </div>}
                  {RefValue && RefValue.length > 0 &&
                     <div className="ref-container">
                        <div className="ref-box" >
                        <div className="ref-text">{CommonLabels.REFERENCE_TEXT}</div>
                           {RefValue.map((item, idx) => {
                              return (
                                 <>
                                    {item.image && <LazyImage src={Utilities.getNewsRef(item.image)} onClick={(e) => urlRef(e, item)} alt="" key={idx} />}
                                 </>
                              )
                           })
                           }
                        </div>
                     </div>
                  }
               </Col>
            </Row>
         </div>
         {shareContest && <NewsShareContest
            IsShareContestModalShow={ShareContestModal}
            IsShareContestModalHide={ShareContestModalHide}
            FixturedContestItem={shareContestDetail} />}
      </div>
   );
}
export default NewsDetails;
