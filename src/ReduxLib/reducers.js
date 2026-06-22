import { createSlice } from '@reduxjs/toolkit';
import Utils from 'Local/Helper/Utils';
import ls from 'local-storage';

const initialState = {
    headerProps: {
        nav: [],
        option: {
            isShow: true
        }
    },
    isAuth: false,
    GameType: Utils.getPickedGameType() || "",
    HeaderMore: {},
    SelectedSport: ls.get("selectedSports"),

    showBanStateModal: false,
    showSpeenWheelModal: false,
    showBanner: false,
    showDailyCheckinBonus: false,
    showRGIModal: false,
    headerBalTimestamp: 0,
    headerProfileTimestamp: 0,
    headerNotifTimestamp: 0,
    showFitler: false,
    isSportsHub: false,
    isRightContainer: false,
    teamsList: [],
    sports_list: {}
};

const masterSlice = createSlice({
    name: 'master',
    initialState,
    reducers: {
        setHeaderProps: (state, action) => {
            state.headerProps = action.payload;
        },
        setHeaderMore: (state, action) => {
            state.HeaderMore = action.payload;
        },
        clearData: (state) => {
            state.headerProps = {};
        },
        setAuth: (state, action) => {
            state.isAuth = action.payload;
        },
        gameTypeHandler: (state, action) => {
            state.GameType = action.payload;
        },
        setAppSelectedSport: (state, action) => {
            state.SelectedSport = action.payload;
        },
        modalToggle: (state, action) => {
            state[action.payload.name] = action.payload.action;
        },
        headerBalUpdate: (state) => {
            state.headerBalTimestamp = new Date().valueOf();
        },
        headerProfileUpdate: (state) => {
            state.headerProfileTimestamp = new Date().valueOf();
        },
        headerNotifUpdate: (state) => {
            state.headerNotifTimestamp = new Date().valueOf();
        },
        headerFitlerToggle: (state, action) => {
            state.showFitler = action.payload;
        },
        setSportsHub: (state, action) => {
            state.isSportsHub = action.payload;
        },
        setRightContainer: (state, action) => {
            state.isSportsHub = action.payload;
        },
        setTeamsList: (state, action) => {
            state.teamsList = action.payload;
        },
        setSportsList: (state, action) => {
            const { game_key, list} = action.payload
            state.sports_list[game_key] = list;
        }
    }
});

export const Actions = masterSlice.actions;
export default masterSlice.reducer;