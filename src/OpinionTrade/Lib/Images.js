import app_config from "../../InitialSetup/AppConfig";
import { Utilities } from 'Utilities/Utilities';
const getImageBaseUrl=(image) =>{
    let IMAGE_BASE_URL = Utilities.getS3URL(image);
    return process.env.NODE_ENV === 'production' ? IMAGE_BASE_URL : require('../../assets/img/' + image);
}
const Images = {
    S3_BUCKET_IMG_PATH: app_config.s3.BUCKET + "assets/img/",
    LEADERBOARD_ICON: getImageBaseUrl('leaderboard-ic.webp'),
    BANNER_1: getImageBaseUrl('banner-1.webp'),
    BANNER_2: getImageBaseUrl('banner-2.webp'),
    IC_BADGE: getImageBaseUrl('ic-badge.webp'),
    IC_RUPEE: getImageBaseUrl('ic-rupee.webp'),
    BG_EMPTY: getImageBaseUrl('bg-empty.webp'),
    IC_TRADE: getImageBaseUrl('trade.svg'),
    IC_MATCH_TRADE: getImageBaseUrl('matc-trade.svg'),
    IC_UNMATCH_TRADE: getImageBaseUrl('unmatched-trade.svg'),
    IC_COIN: getImageBaseUrl('ic-coin.webp'),
    COIN_IMG: getImageBaseUrl('coin-img.webp'),
    DEFAULT_AVATAR: getImageBaseUrl('default_avatar.svg'),
    IC_SHARE: getImageBaseUrl('share.svg'),
    IC_PINS: getImageBaseUrl('pins.svg'),
    ICON_TRADE: getImageBaseUrl('icon_trade.svg'),
    IC_OPTION: getImageBaseUrl('ic_option.svg'),
    IC_OPTION_DOWN: getImageBaseUrl('ic_option_down.svg'),    
    trades_quantity: getImageBaseUrl('tradesqnty.svg'),
    default_fixture: getImageBaseUrl('default-fixture.svg'),
    default_opinion: getImageBaseUrl('default-opinion.webp'),
    default_opinion_1: getImageBaseUrl('default-opinion1.webp'),
    prize_img:getImageBaseUrl('prizeimg.svg'),
    cash_img:getImageBaseUrl('cashimg.svg'),
    reward_img:getImageBaseUrl('rewardimg.svg'),
    no_graph_data:getImageBaseUrl('no-graph.svg'),
    error:getImageBaseUrl('error.webp'),
    INSUFFICIENT_ICON: getImageBaseUrl('insufficient-icon.svg'),
    YES_IMG : getImageBaseUrl('yes.svg'),
    NO_IMG : getImageBaseUrl('no.svg'),
    GEAR : getImageBaseUrl('gear.svg'),
    Bar_Chart : getImageBaseUrl('Bar_Chart.avif'),
    IC_GROUP : getImageBaseUrl('ic_group.png'),

    
}
export default Images;
