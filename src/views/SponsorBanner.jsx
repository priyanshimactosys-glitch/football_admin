import React, { useMemo } from 'react';
import Utils from 'Local/Helper/Utils';
import Slider from 'react-slick';
import ls from 'local-storage';
import LazyImage from 'LazyImage';

const SponsorBanner = ({ id, from, LobyyData }) => {
    const sportsId = ls.get("selectedSports");
    const { allow_sponsors = 0, sponser_banner = [] } = Utils.getMasterData();

    const bannerSelected = useMemo(() => {
        const banners = sponser_banner.filter(banner =>
            banner.game_type_id == id &&
            (banner.sports_id == sportsId || banner.sports_id == '0')
        );

        const matchingLeagueBanners = banners.filter(
            banner => LobyyData && LobyyData.league_id == banner.league_id
        );

        return matchingLeagueBanners.length > 0
            ? matchingLeagueBanners
            : banners.filter(banner => banner.league_id == '0');
    }, [id, sportsId, LobyyData]);

    const slickSettings = useMemo(() => ({
        dots: false,
        infinite: true,
        speed: 500,
        slidesToShow: from === 'pt-tour-detail' ? (bannerSelected.length > 1 ? 1.5 : 1) : 1,
        slidesToScroll: 1,
        autoplay: true,
        centerMode:
            (from === 'pt-tour-detail' && bannerSelected.length === 1) ||
            from === 'roster-btm',
        responsive: [
            {
                breakpoint: 1024,
                settings: {
                    slidesToShow: 1,
                    slidesToScroll: 1,
                    infinite: true,
                    dots: true,
                    centerMode: false,
                },
            },
            {
                breakpoint: 600,
                settings: {
                    slidesToShow: 1,
                    slidesToScroll: 1,
                    centerMode: false,
                },
            },
            {
                breakpoint: 480,
                settings: {
                    slidesToShow: 1,
                    slidesToScroll: 1,
                    centerMode: false,
                },
            },
        ],
    }), [from, bannerSelected.length]);

    const absoluteHt = from !== 'pt-live' && from !== 'pt-tour-detail';
    const mobWd = from === 'pt-live' || from === 'pt-tour-detail';

    return (
        <div className={`
            ${from === 'cont-list' ? 'mb-20per' : ''} 
            ${Number(allow_sponsors) === 1 ? 'sponsor-banner-wrapper' : 'hide-sponsors'} 
            ${from === 'pt-live' ? 'live-mb' : ''}
            ${from === 'pt-tour-detail' ? 'pt-tour-detail' : ''}
            ${from === 'roster-top' ? 'roster-top' : ''}
            ${absoluteHt ? 'absolute-wrap' : ''}
            ${mobWd ? 'w100wrap' : ''}
        `}>
            <Slider {...slickSettings}>
                {bannerSelected.map((banner, index) => (
                    <a href={banner.target_url} target='_blank' key={index} rel="noopener noreferrer">
                        <LazyImage
                            src={banner.image}
                            className={`
                                ${from === 'roster-btm' ? 'roster-btm-k' : ''}
                                ${bannerSelected.length === 1 ? 'w-100px-fx' : ''}
                            `}
                        />
                    </a>
                ))}
            </Slider>
        </div>
    );
};

export default SponsorBanner;