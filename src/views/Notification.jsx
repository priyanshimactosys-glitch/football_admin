import React from 'react';
import { Media } from 'react-bootstrap';
import { Utilities, _Map, _filter, _times, gotoDetails, isResponsiveModule } from '../Utilities/Utilities';
import { Helmet } from "react-helmet";
import { setValue, NOTIFICATION_DATA, DARK_THEME_ENABLE } from '../helper/Constants';
import { getNotification } from '../WSHelper/WSCallings';
import InfiniteScroll from 'react-infinite-scroll-component';
import Skeleton, { SkeletonTheme } from 'react-loading-skeleton';
import CustomHeader from '../components/CustomHeader';
import MetaData from "../helper/MetaData";
import Images from '../components/images';
import * as WSC from "../WSHelper/WSConstants";
import { AppLabels } from "../helper/AppLabels";
import { NoDataView, MomentDateComponent } from '../Component/CustomComponent';
import SanitizeInnerHTML from 'SanitizeInnerHTML';
import { Trans } from 'react-i18next';
import LazyImage from 'LazyImage';
var globalThis = null;
const NotificationList = ({ context, notificationItem, iconList, ...restProps }) => {
    let isWinning = notificationItem.notification_type == 24 || notificationItem.notification_type == 27 || notificationItem.notification_type == 36 || notificationItem.notification_type == 38 || notificationItem.notification_type == 42 || notificationItem.notification_type == 47 || notificationItem.notification_type == 51 || notificationItem.notification_type == 54 || notificationItem.notification_type == 59 || notificationItem.notification_type == 68 || notificationItem.notification_type == 34 || notificationItem.notification_type == 60 || notificationItem.notification_type == 61 || notificationItem.notification_type == 72;
    let Data = JSON.parse(notificationItem.content);
    let addClass = notificationItem.subject ? ' card-notification' : '';
    let UnReadNoti = false;
    let ntSubject = notificationItem.subject;
    return <div className={"list-card" + (addClass) + (notificationItem.notification_status == 1 ? ' unread' : '') + (isWinning ? ' winning' : '') + (UnReadNoti ? ' un-read-notify' : '')} onClick={() => gotoDetails(notificationItem, Data, restProps)}>
        {
            notificationItem.subject
                ?
                <React.Fragment>
                    <Media>
                        <Media.Left style={{ background: notificationItem.notification_type == 44 ? '#ffffff' : '' }} align="middle">
                            {
                                iconList == 'icon-ruppee' ?
                                    <span className='notification-type-currency'>{Utilities.getMasterData().currency_code}</span> :
                                    <i
                                        className={iconList}
                                    ></i>
                            }
                        </Media.Left>
                        <Media.Body>
                            <Media.Heading>{notificationItem.notification_type == '23' ? ntSubject.replace("{type}", Data.type) : notificationItem.subject}</Media.Heading>
                            <SanitizeInnerHTML {...{ __html: globalThis.renderTagMessage(notificationItem) || '--', Element: 'p' }} />
                            <Media className="btm-info">
                                <div className="notification-timing">
                                    <MomentDateComponent data={{ date: notificationItem.added_date, format: "D MMM - hh:mm A " }} />
                                </div>
                            </Media>
                        </Media.Body>
                    </Media>
                </React.Fragment>
                :
                (Utilities.getMasterData().a_free_to_play == 1 && Utilities.getMasterData().a_coin == "1" && (notificationItem.notification_type == 6 || notificationItem.notification_type == 184)) ?
                    <React.Fragment>
                        {
                            <i style={{ top: '5px' }}>
                                <LazyImage src={Images.IC_COIN} alt="" width={'20px'} />
                            </i>
                        }
                        <SanitizeInnerHTML {...{ __html: globalThis.renderTagMessage(notificationItem) || '--', Element: 'p' }} />
                        <p className="notification-timing">
                            <MomentDateComponent data={{ date: notificationItem.added_date, format: "D MMM - hh:mm A " }} />
                        </p>
                    </React.Fragment>
                    :
                    <React.Fragment>
                        {
                            iconList == 'icon-ruppee' ?
                                <span className='notification-type-currency'>{Utilities.getMasterData().currency_code}</span> :
                                <i
                                    className={iconList}
                                ></i>
                        }
                        <SanitizeInnerHTML {...{ __html: globalThis.renderTagMessage(notificationItem) || '--', Element: 'p' }} />
                        <p className="notification-timing">
                            <MomentDateComponent data={{ date: notificationItem.added_date, format: "D MMM - hh:mm A " }} />
                        </p>
                    </React.Fragment>
        }
    </div>
}
const Shimmer = () => {
    return (
        <SkeletonTheme color={DARK_THEME_ENABLE ? "#161920" : null} highlightColor={DARK_THEME_ENABLE ? "#0E2739" : null}>
            <div className="shimmer-container">
                <div className="image">
                    <Skeleton width={30} height={30} />
                </div>
                <div className="shimmer-list">
                    <Skeleton height={8} />
                    <Skeleton height={6} width={'50%'} />
                    <div className="pt-md-1">
                        <Skeleton height={4} width={'30%'} />
                    </div>
                </div>
            </div>
        </SkeletonTheme>
    )
}
var hasMore = false;
export default class Notification extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            isLoading: false,
            notificationList: [],
            isLoadMoreLoaderShow: false,
            limit: 20,
            sort_field: "added_date",
            sort_order: "DESC",
            page_no: 1,
            iconByNotificationType: {
                '1': 'icon-my-contests',
                '2': 'icon-trophy-cancelled',
                '3': 'icon-trophy',
                '4': 'icon-ruppee',
                '5': 'icon-mail',
                '6': 'icon-ruppee',
                '7': 'icon-ruppee',
                '8': 'icon-my-contests',
                '9': 'icon-ruppee',
                '20': 'icon-trophy',
                '25': 'icon-ruppee',
                '26': 'icon-ruppee',
                '27': 'icon-ruppee',
                '28': 'icon-ruppee',
                '33': 'icon-ruppee',
                '34': 'icon-ruppee',
                '35': 'icon-ruppee',
                '36': 'icon-ruppee',
                '37': 'icon-ruppee',
                '125': 'icon-trophy-cancelled',
                '138': 'icon-coins-bal-ic',
                '139': 'icon-bonus',
                '140': 'icon-ruppee',
                '141': 'icon-coins-bal-ic',
                '183': 'icon-trophy',
                '223': 'icon-trophy',
                '241': 'icon-trophy',
                '181': 'icon-gift',
                '252': 'icon-thumb',
                '251': 'icon-info-solid',
                '411': 'icon-coins-bal-ic',
                '412': 'icon-ruppee',
                '413': 'icon-bonus',
                '414': 'icon-trophy',
                '472': 'icon-trophy',
                '550': 'icon-gift',
                '437': 'icon-sub-success',
                '438': 'icon-unsubcribed',
                '439': 'icon-renewable',
                '600': 'icon-flash',
            }
        }
    }
    componentDidMount() {
        Utilities.setScreenName('notification')
        Utilities.handleAppBackManage('notification')
        let obj = NOTIFICATION_DATA;
        obj['count'] = 0;
        setValue.setNotificationCount(obj);
        this.getUserNotifications();
        globalThis = this;
    }
    goToLobby = () => {
        this.props.history.push({ pathname: '/' })
    }
    goBackPrevious = () => {
        this.props.history.goBack();
    }
    getUserNotifications() {
        let param = {
            "page_no": this.state.page_no,
            "page_size": this.state.limit,
        }
        this.setState({ isLoading: true })
        getNotification(param).then((responseJson) => {
            this.setState({ isLoading: false })
            if (responseJson.response_code == WSC.successCode) {
                if (typeof responseJson.data != "undefined") {
                    hasMore = responseJson.data.length === this.state.limit;
                    let mergeList = [];
                    if (this.state.page_no > 1) {
                        mergeList = [...this.state.notificationList, ...responseJson.data]
                    }
                    else {
                        mergeList = responseJson.data;
                    }
                    this.setState({ notificationList: mergeList, page_no: this.state.page_no + 1 })
                }
            }
        })
    }
    addSlashIfNeeded = (realValue, bsValue, coinValue, notification_type) => {
        switch (true) {
            case (notification_type == 30 || notification_type == 31):
                return ''
            case (realValue != false && (bsValue != false || coinValue != false)):
            case (bsValue != false && coinValue != false):
                return '/'
            default:
                return ''
        }
    }
    renderTagMessage = rowData => {
        var msg = rowData.message || '';
        const _content = rowData.content ? JSON.parse(rowData.content) : {}
        var content = rowData.content && JSON.parse(rowData.content);
        if (rowData.notification_type === 3 || rowData.notification_type === 254 && content.contest_data && content.contest_data.length > 0) {
            content = content.contest_data[0];
        }
        msg = Utilities.replaceNotifAll(msg, "{{currency}}", Utilities.getMasterData().currency_code);
        msg = Utilities.replaceNotifAll(msg, "{{currency_type}}", _content.currency_type == 2 ? `${Utilities.getMasterData().coin_title} ` : Utilities.getMasterData().currency_code);
        _Map(Object.keys(content), (key, idx) => {
            if (key == 'date') {
                let startDate = Utilities.getUtcToLocal(content.date);
                let date = Utilities.getFormatedDateTime(startDate, "DD - MMMM");
                msg = msg.replace("{{date}}", '<span>' + date + '</span>');
            }
            else {
                msg = msg.replace("{{" + key + "}}", '<span class="highlighted-text">' + content[key] + '</span>');
            }
        });
        const valueone = _content.amount > 0 && _content.amount;
        const valuetwo = _content.bonus > 0 && _content.bonus;
        const valueThree = _content.coins > 0 && _content.coins;
        let result = this.addSlashIfNeeded(valueone, valuetwo, valueThree, rowData.notification_type)
        let startDate = Utilities.getUtcToLocal(_content.start_date)
        let Sdate = Utilities.getFormatedDateTime(startDate, "DD - MMMM");
        let endDate = Utilities.getUtcToLocal(_content.end_date)
        let Edate = Utilities.getFormatedDateTime(startDate, "DD - MMMM");
      
        if (msg.includes('[{real_cr}{amount} / {bonus_cr}{bonus} / {coin} coins]')) {
            let parts = [];
            if (_content.amount > 0) {
                parts.push(Utilities.getMasterData().currency_code + ' ' + _content.amount + result);
            }
            if (_content.bonus > 0) {
                let bonusText = 'B ' + '<span class="highlighted-text">' + _content.bonus + '</span>';
                if (_content.coins > 0) {
                    bonusText += result;
                }
                parts.push(bonusText);
            }
            if (_content.coins > 0) {
                parts.push(_content.coins + ' ' + Utilities.getMasterData().coin_title);
            }
            msg = msg.replace(
                "[{real_cr}{amount} / {bonus_cr}{bonus} / {coin} coins]", 
                '<span class="highlighted-text">' + parts.join(' ') + '</span>'
            );
        } else if (msg.includes('/')) {
            msg = msg.replaceAll("/", '');
        }
        if (msg.includes('[')) {
            msg = msg.replaceAll("[", '').replaceAll(']', '');
        }
      
        if (msg.includes('{real_cr}')) {
            msg = msg.replace("{real_cr}", '<span class="highlighted-text">' + (_content.amount > 0 ? Utilities.getMasterData().currency_code : '') + '</span>');
        }
        if (msg.includes('{amount}')) {
            msg = msg.replace("{amount} ", '<span class="highlighted-text">' + (_content.amount > 0 ? _content.amount + result : '') + ' ' + '</span>');
        }
        if (msg.includes('{bonus_cr}')) {
            msg = msg.replace("{bonus_cr}", '<span class="highlighted-text">' + (_content.bonus > 0 ? ('<i class="icon-bonus"></i>') : '') + '</span>');
        }
        if (msg.includes('{bonus}')) {
            msg = msg.replace("{bonus}", '<span class="highlighted-text">' + (_content.bonus > 0 ? _content.bonus + result : '') + '</span>');
        }
        if (msg.includes('{coin}')) {
            msg = msg.replace("{coin}", '<span class="highlighted-text">' + (_content.coins > 0 ? (_content.coins) : '') + '</span>');
        }
        if (msg.includes('{coins}')) {
            msg = msg.replace("{coins}", '<span class="highlighted-text">' + (_content.coins > 0 ? (_content.coins) : '') + '</span>');
        }
        if (msg.includes('coins')) {
            msg = msg.replace("coins", '<span class="highlighted-text">' + _content.coins > 0 ? Utilities.getMasterData().coin_title : '' + '</span>');
        }
        if (msg.includes('{friend_name}')) {
            msg = msg.replace("{friend_name}", '<span class="highlighted-text">' + (_content.friend_name ? _content.friend_name : ' ') + '</span>');
        }
        if (msg.includes('{doc_type}')) {
            msg = msg.replace("{doc_type}", '<span class="highlighted-text">' + (_content.doc_type ? _content.doc_type : ' ') + '</span>');
        }
        if (msg.includes('{reason}')) {
            msg = msg.replace("{reason}", '<span class="highlighted-text">' + (_content.reason ? _content.reason : ' ') + '</span>');
        }
        if (msg.includes('{event}')) {
            msg = msg.replace("{event}", '<span class="highlighted-text">' + (_content.event ? _content.event : ' ') + '</span>');
        }
        if (msg.includes('{contest}')) {
            msg = msg.replace("{contest}", '<span class="highlighted-text">' + (_content.contest ? _content.contest : ' ') + '</span>');
        }
        if (msg.includes('{match}')) {
            msg = msg.replace("{match}", '<span class="highlighted-text">' + (_content.match ? _content.match : ' ') + '</span>');
        }
        if (msg.includes('{team}')) {
            msg = msg.replace("{team}", '<span class="highlighted-text">' + (_content.team ? _content.team : ' ') + '</span>');
        }
        if (msg.includes('{tournament}')) {
            msg = msg.replace("{tournament}", '<span class="highlighted-text">' + (_content.tournament ? _content.tournament : ' ') + '</span>');
        }
        if (msg.includes('{signup_count}')) {
            msg = msg.replace("{signup_count}", '<span class="highlighted-text">' + (_content.signup_count > 0 ? _content.signup_count : ' ') + '</span>');
        }
        if (msg.includes('{merchandise}')) {
            msg = msg.replace("{merchandise}", '<span class="highlighted-text">' + (_content.merchandise ? _content.merchandise : ' ') + '</span>');
        }
        if (msg.includes('{leaderboard}')) {
            msg = msg.replace("{leaderboard}", '<span class="highlighted-text">' + (_content.leaderboard ? _content.leaderboard : ' ') + '</span>');
        }
        if (msg.includes('{type}')) {
            msg = msg.replace("{type}", '<span class="highlighted-text">' + (_content.type ? _content.type : ' ') + '</span>');
        }
        if (msg.includes('{coin_bal}')) {
            msg = msg.replace("{coin_bal}", '<span class="highlighted-text">' + (_content.coin_bal ? _content.coin_bal : ' ') + '</span>');
        }
        if (msg.includes('{day}')) {
            msg = msg.replace("{day}", '<span class="highlighted-text">' + (_content.day ? _content.day : ' ') + '</span>');
        }
        if (msg.includes('{name}')) {
            msg = msg.replace("{name}", '<span class="highlighted-text">' + (_content.name ? _content.name : ' ') + '</span>');
        }
        if (msg.includes('{quiz_name}')) {
            msg = msg.replace("{quiz_name}", '<span class="highlighted-text">' + (_content.quiz_name ? _content.quiz_name : ' ') + '</span>');
        }
        if (msg.includes('{match_name}')) {
            msg = msg.replace("{match_name}", '<span class="highlighted-text">' + (_content.match_name ? _content.match_name : ' ') + '</span>');
        }
        if (msg.includes('{opinion}')) {
            msg = msg.replace("{opinion}", '<span class="highlighted-text">' + (_content.opinion ? _content.opinion : ' ') + '</span>');
        }
        if (msg.includes('{opinion}')) {
            msg = msg.replace("{opinion}", '<span class="highlighted-text">' + (_content.opinion ? _content.opinion : ' ') + '</span>');
        }
        if (msg.includes('{refund_type}')) {
            msg = msg.replace("{refund_type}", '<span class="highlighted-text">' + (_content.refund_type ? _content.refund_type : ' ') + '</span>');
        }
        if (msg.includes('{quantity}')) {
            msg = msg.replace("{quantity}", '<span class="highlighted-text">' + (_content.quantity ? _content.quantity : ' ') + '</span>');
        }
        if (msg.includes('{currency}')) {
            msg = msg.replace("{currency}", '<span class="highlighted-text">' + Utilities.getMasterData().currency_code + '</span>');
        }
        if (msg.includes('{cancel_reason}')) {
            msg = msg.replace("{cancel_reason}", '<span class="highlighted-text">' + (_content.cancel_reason ? _content.cancel_reason : ' ') + '</span>');
        }
        if (msg.includes('{team_name}')) {
            msg = msg.replace("{team_name}", '<span class="highlighted-text">' + (_content.team_name ? _content.team_name : ' ') + '</span>');
        }
        if (msg.includes('{winning}')) {
            msg = msg.replace("{winning}", '<span class="highlighted-text">' + (_content.winning ? _content.winning : ' ') + '</span>');
        }
        if (msg.includes('{home}')) {
            msg = msg.replace("{home}", '<span class="highlighted-text">' + (_content.home ? _content.home : ' ') + '</span>');
        }
        if (msg.includes('{away}')) {
            msg = msg.replace("{away}", '<span class="highlighted-text">' + (_content.away ? _content.away : ' ') + '</span>');
        }
        if (msg.includes('{category}')) {
            msg = msg.replace("{category}", '<span class="highlighted-text">' + (_content.category ? _content.category : ' ') + '</span>');
        }
        if (msg.includes('{start_date}')) {
            msg = msg.replace("{start_date}", '<span class="highlighted-text">' + (_content.start_date ? Sdate : ' ') + '</span>');
        }
        if (msg.includes('{rank_value}')) {
            msg = msg.replace("{rank_value}", '<span class="highlighted-text">' + (_content.rank_value ? _content.rank_value : ' ') + '</span>');
        }
        if (msg.includes('{end_date}')) {
            msg = msg.replace("{end_date}", '<span class="highlighted-text">' + (_content.end_date ? Edate : ' ') + '</span>');
        }
        if (msg.includes('{contest_name}')) {
            msg = msg.replace("{contest_name}", '<span class="highlighted-text">' + (_content.contest_name ? _content.contest_name : ' ') + '</span>');
        }
        if (msg.includes('{day_number}')) {
            msg = msg.replace("{day_number}", '<span class="highlighted-text">' + (_content.day_number ? _content.day_number : ' ') + '</span>');
        }
        if (msg.includes('{collection_name}')) {
            msg = msg.replace("{collection_name}", '<span class="highlighted-text">' + (_content.collection_name ? _content.collection_name : ' ') + '</span>');
        }
        if (msg.includes('{inning}')) {
            msg = msg.replace("{inning}", '<span class="highlighted-text">' + (_content.inning ? _content.inning : ' ') + '</span>');
        }
        if (msg.includes('{over}')) {
            msg = msg.replace("{over}", '<span class="highlighted-text">' + (_content.over ? _content.over : ' ') + '</span>');
        }
        if (msg.includes('{question}')) {
            msg = msg.replace("{question}", '<span class="highlighted-text">' + (_content.question ? _content.question : ' ') + '</span>');
        }
        if (msg.includes('{level}')) {
            msg = msg.replace("{level}", '<span class="highlighted-text">' + (_content.level ? _content.level : ' ') + '</span>');
        }
        if (msg.includes('{user_name}')) {
            msg = msg.replace("{user_name}", '<span class="highlighted-text">' + (_content.user_name ? _content.user_name : ' ') + '</span>');
        }
        if (msg.includes('{overs}')) {
            msg = msg.replace("{overs}", '<span class="highlighted-text">' + (_content.overs ? _content.overs : ' ') + '</span>');
        }
        if (msg.includes('{cancel_reason_type}')) {
            msg = msg.replace("{cancel_reason_type}", '<span class="highlighted-text">' + (_content.cancel_reason_type ? _content.cancel_reason_type : ' ') + '</span>');
        }
        if (msg.includes('{currency_type}')) {
            msg = msg.replace("{currency_type}", '<span class="highlighted-text">' + (_content.currency_type == 2 ? ' ' + Utilities.getMasterData().coin_title : Utilities.getMasterData().currency_code) + '</span>');
        }
        if (msg.includes('coins')) {
            msg = msg.replace("coins", '<span class="highlighted-text">' + Utilities.getMasterData().coin_title + '</span>');
        }
        return msg;
    };
    fetchMoreData = () => {
        this.getUserNotifications();
    }
    render() {
        const HeaderOption = {
            back: true,
            menu: true,
            title: AppLabels.NOTIFICATIONS,
            isPrimary: DARK_THEME_ENABLE ? false : true
        }
        return (
                    <div className={`web-container notification-container transparent-header web-container-fixed two-column-row ${isResponsiveModule(1)}`}>
                        { isResponsiveModule(1) && <div className={`desk-page-heading ${isResponsiveModule(1)}`}>
                            <h1>
                                <span className="btnback-pre" onClick={this.goBackPrevious}>
                                <Trans>Back</Trans>
                                </span>
                                {AppLabels.NOTIFICATIONS}
                            </h1>
                        </div>}
                        <Helmet titleTemplate={`${MetaData.template} | %s`}>
                            <title>{MetaData.notification.title}</title>
                            <meta name="description" content={MetaData.notification.description} />
                            <meta name="keywords" content={MetaData.notification.keywords}></meta>
                        </Helmet>
                        {!this.props.hideHeader &&
                            <CustomHeader {...this.props} HeaderOption={HeaderOption} />
                        }
                        <div className="">
                            {
                                this.state.notificationList.length > 0 &&
                                <InfiniteScroll
                                    dataLength={this.state.notificationList.length}
                                    next={this.fetchMoreData.bind(this)}
                                    hasMore={hasMore}
                                    scrollableTarget='notification-scroll-list'
                                >
                                    {
                                        <div id="notification-scroll-list" className={`notification-list ${isResponsiveModule(1)}`}>
                                            {
                                                this.state.notificationList.length > 0 && this.state.notificationList.map((item, index) => {
                                                    return (
                                                        <div>
                                                            <NotificationList context={this} notificationItem={item}
                                                                iconList={item.icon_name}
                                                                notificationKey={index} key={"notificationkey-" + index} {...this.props} />
                                                        </div>
                                                    )
                                                })
                                            }
                                        </div>
                                    }
                                </InfiniteScroll>
                            }
                            {
                                this.state.notificationList.length == 0 && !this.state.isLoading &&
                                <NoDataView
                                    BG_IMAGE={Images.no_data_bg_image}
                                    CENTER_IMAGE={Images.no_notification}
                                    MESSAGE_1={AppLabels.DONT_HAVE_ANY + AppLabels.NOTIFICATION_YET}
                                    MESSAGE_2=''
                                    BUTTON_TEXT={AppLabels.GO_BACK_TO_LOBBY}
                                    onClick={this.goToLobby}
                                />
                            }
                            {
                                this.state.notificationList.length == 0 && this.state.isLoading && <div className="shimmer-list-container">
                                    {
                                        _times(15, (index) => {
                                            return (
                                                <Shimmer key={"shimerkey-" + index} />
                                            )
                                        })
                                    }
                                </div>
                            }
                        </div>
                    </div>
        )
    }
}