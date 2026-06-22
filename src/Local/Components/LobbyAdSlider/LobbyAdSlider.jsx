import Images from 'components/images';
import LazyImage from 'LazyImage';
import React, { useEffect, useState } from 'react';
import Slider from 'react-slick';
import { _Map } from 'Utilities/Utilities';
import * as Constants from "helper/Constants";
import { getLobbyBanner } from 'WSHelper/WSCallings';
import ls from 'local-storage';
import CustomHeader from 'components/CustomHeader';
const LobbyAdSlider = ({ single = false }) => {
  const slickSettings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
  };
  const [isLoaderShow, setIsLoaderShow] = useState(false);
  const [bannerList, setBannerList] = useState([]);
  const [bannerData, setBannerData] = useState({});
  const getBannerList = async (resolve = () => { }) => {
    let sports_id = ls.get("selectedSports") || Constants.AppSelectedSport;
    if (!sports_id) return;
    if (bannerData[sports_id]) {
      parseBannerData(bannerData[sports_id]);
    } else {
      setTimeout(async () => {
        setIsLoaderShow(true);
        let param = { "sports_id": sports_id };
        let api_response_data = await getLobbyBanner(param);
        if (api_response_data && param.sports_id === (ls.get("selectedSports") || Constants.AppSelectedSport)) {
          resolve();
          setBannerData((prevData) => ({ ...prevData, [sports_id]: api_response_data }));
          parseBannerData(api_response_data);
        }
        setIsLoaderShow(false);
      }, 1500);
    }
  };
  const parseBannerData = (bdata) => {
    let refData = '';
    let temp = [];
    _Map(bdata, (item) => {
      if (item.banner_type_id == 11) {
        temp.push(item);
      }
    });
    if (refData) {
      setTimeout(() => {
        CustomHeader.showRCM(refData);
      }, 200);
    }
    setBannerList(temp);
  };
  useEffect(() => {
    getBannerList();
    return () => { }
  }, [])
  const images = [
    {
      src: Images.season_long_fantanst,
    },
  ]
  return (
    <>
   {bannerList && bannerList.length > 0 ? 
   <Slider {...slickSettings}>
      {
        _Map(bannerList, (item, idx) => {
          return (
            <LazyImage className='sld-res-img' src={item.image} alt="" key={idx} />
          )
        })
      }
    </Slider>
    :
   <Slider {...slickSettings}>
      {
        _Map(images, (item, idx) => {
          return (
            <LazyImage className='sld-res-img' src={item.src} alt="" key={idx} />
          )
        })
      }
    </Slider>
    }
    </>
  );
};
export default LobbyAdSlider;
