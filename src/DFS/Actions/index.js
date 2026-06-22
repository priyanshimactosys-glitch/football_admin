import PQueue from "p-queue/dist";
import { getFixtureContestList, getMyContest, getTeamDetail, getUserTeams } from "WSHelper/WSCallings";
import { fantasyURL } from "WSHelper/WSConstants";
import WSManager from "WSHelper/WSManager";
import { _Map, Utilities } from "Utilities/Utilities";
import { storedData } from "helper/Constants";

const API = {
    "GET_USER_CONTEST_DATA": `${fantasyURL}fantasy/lobby/get_user_contest_data`
}

export async function getFixtureContest(param, tabIdx = 0) {
    const queue = new PQueue({ concurrency: 1 });
    const myPromises = [
        () => new Promise(async resolve => {
            if (tabIdx != 2) {
                const fixtureList = await getFixtureContestList(param)
                resolve({ ...fixtureList })
            } else {
                resolve({ data :{ contest: [], tournament: [] } })
            }
        }),

        () => new Promise(async resolve => {
            const _s = { "contest": [], "team": "0", "2nd_team": 0, "lm_ids": [] }
            const user_data = WSManager.loggedIn() ? await WSManager.Rest(API.GET_USER_CONTEST_DATA, param) : { data: _s };
            resolve(user_data)
        })
    ]
    const [ result = {}, user_data = {}] = await queue.addAll(myPromises);
    const { data, ...rest } = user_data
    return { ...result, data: { ...result.data, user_data: data }, ...(tabIdx == 2 ? { ...rest } : '') }
}

function generateTeamList(teamData, playerList, withKey = false) {
    
    if(withKey) {
        const { pl, c_id, vc_id } = teamData
        const teamPlayerMap = pl;
        const teamPlayerkeys = new Set(Object.keys(teamPlayerMap));

        
        const teamList = playerList.filter(player =>
            teamPlayerkeys.has(player.player_team_id)
        ).map(player => {
            if (withKey) {
                return {
                    ...player,
                    score: teamPlayerMap[player.player_team_id],
                    captain: player.player_team_id == c_id ? 1 : (player.player_team_id == vc_id ? 2 : 0)
                };
            }
            return player;
        });
    
        return teamList;
    } else {
        const teamPlayerIds = new Set(teamData.pl);
        const teamList = playerList.filter(player =>
            teamPlayerIds.has(player.player_team_id)
        );
        return teamList;
    }
}

function generatePlayerListList(teamData, playerList, withKey = false) {
    if(withKey) {
        const { pl, c_id, vc_id } = teamData
        const teamPlayerMap = pl;        
        const teamList = playerList.map(player => {
            if (withKey) {
                return {
                    ...player,
                    score: teamPlayerMap[player.player_team_id],
                    captain: player.player_team_id == c_id ? 1 : (player.player_team_id == vc_id ? 2 : 0)
                };
            }
            return player;
        });
    
        return teamList;
    } else {
        const teamPlayerIds = new Set(teamData.pl);
        const teamList = playerList.filter(player =>
            teamPlayerIds.has(player.player_team_id)
        );
        return teamList;
    }
}

function generateSampleData(teamList, teamData, forTeamDetails = false) {
    const sampleData = {
        position: {},
        team: {},
        other_pl: [],
        vc_data: {},
        c_data: {},
        subs_count: 0,
        playing_unannounce_count: 0,
        playing_announce: 0,
        bench: []
    };

    teamList.forEach(player => {

        const pos = player.position;
        sampleData.position[pos] = (sampleData.position[pos] || 0) + 1;

        const teamAbbr = player.team_abbr;
        sampleData.team[teamAbbr] = (sampleData.team[teamAbbr] || 0) + 1;
        
        if (player.is_playing == "0") {
            sampleData.playing_unannounce_count++;   
        }

        if(player.playing_announce == "1") {
            sampleData.playing_announce = 1;
        }

        if (player.is_sub === "1") {
            sampleData.subs_count++;
        }

        if (player.player_team_id === teamData.c_id) {
            sampleData.c_data = {
                name: player.display_name,
                team: player.team_abbr,
                position: player.position,
                jersey: player.jersey
            };
        }
        if (player.player_team_id === teamData.vc_id) {
            sampleData.vc_data = {
                name: player.display_name,
                team: player.team_abbr,
                position: player.position,
                jersey: player.jersey
            };
        }
    });

    const { other_pl, vc_data, c_data, subs_count, playing_unannounce_count, ...rest } = sampleData

    return forTeamDetails ? rest : sampleData;
}

function keyGenerate (name, p) {
    const sorted = Object.keys(p)
        .sort()
        .reduce((acc, key) => {
            acc[key] = p[key];
            return acc;
        }, {});

    return `KEY_${name}_${Object.values(sorted).join('_')}`;
}

export async function getPlayerList(params) {
    try {
        const key = keyGenerate("get_user_lineup_list", {
            collection_master_id: params.collection_master_id
        });

        const storedPlayerList = storedData[key] && storedData[key].player_list;
        const list = storedPlayerList || (await getUserTeams({ ...params, sports_id: Utilities.getSelectedSportsForUrl() })).player_list;

        return list
    } catch (error) {
        const fallbackResponse = await getUserTeams(params);
        return fallbackResponse;
    }
}

export async function getUserTeam(param, type) {
    try {
        let data = { collection_master_id: param.collection_master_id }
        const key = keyGenerate(type == 'previous' ? `get_previous_user_team_list` : "get_user_lineup_list", data);
        const response = await getUserTeams(param, type);
        const { lineup_list, player_list } = response;

        const lineupList = _Map(lineup_list, lineup => {
            const teamData = JSON.parse(lineup.team_data);
            const teamList = generateTeamList(teamData, player_list);
            const sampleData = generateSampleData(teamList, teamData);
            storedData[key] = response;

            return {
                ...lineup,
                lineup: teamList,
                ...sampleData
            };
        });

        return lineupList;
    } catch (error) {
        console.error(error);
        return [];
    }
}


export async function getUserLineUp(param) {
    // const key = keyGenerate("get_user_lineup_list", {
    //     collection_master_id: param.collection_master_id
    // });
    // const { lineup_list, player_list } = storedData[key];
    // const lineupList = _Map(lineup_list, lineup => {
    //     const teamData = JSON.parse(lineup.team_data);
    //     const teamList = generateTeamList(teamData, player_list);
    //     const sampleData = generateSampleData(teamList, teamData);
    //     storedData[key] = response;

    //     return {
    //         ...lineup,
    //         lineup: teamList,
    //         ...sampleData
    //     };
    // });
    // const response = lineupList || (await getUserTeam(param))
    const response = await getUserTeam(param)
    return { data: response, response_code: 200};
}

export async function getTeamDetails(param = {}, collection_master_id) {
    try {
        const response = await getTeamDetail(param);
        const { team_data: teamData, bench, player_list = [] } = response.data;

        // const userPlayerList = player_list // await getPlayerList({ ...param, collection_master_id });
        const userPlayerList = generatePlayerListList(teamData, player_list, true);
        let teamList = generateTeamList(teamData, userPlayerList, true);
        const sampleData = generateSampleData(teamList, teamData, true);

        const BenchData = []
        if(bench) {
            Object.entries(bench).forEach(([key, player]) => {
                const _p = userPlayerList.find(o => o.player_team_id == player.p_id)
                const _tp = teamList.find(o => o.player_team_id == player.p_id)
                BenchData.push({
                    _tp,
                    ..._p,
                    ...player, 
                    status: player.s,
                    priority: player.prt,
                    player_team_id: player.p_id,
                    player_in_id: player.op_id,
                    reason: player.s_type,
                })
            });
        }
        if(BenchData.length > 0) {
            const _teamList = _Map(teamList, player => {
                const _p = BenchData.find(o => (o.p_id == player.player_team_id && o.s == 1))
                return {...player, sub_in: _p ? 1 : 0}
            })
            teamList = _teamList
        }

        return {
            ...response,
            data: {
                ...response.data,
                ...sampleData,
                lineup: teamList,
                bench: BenchData,
                player_list: userPlayerList
            }
        };
    } catch (error) {
        const fallbackResponse = await getTeamDetail(param);
        return fallbackResponse;
    }
}

export async function getMyContestAPI(params) {
    try {
        // const userPlayerList = await getPlayerList({ ...params, sports_id: Utilities.getSelectedSportsForUrl() });
        const response = await getMyContest(params);

        return {
            ...response,
            data: {
                ...response.data,
                player_list: response.data.player_list || [] // userPlayerList
            }
        };
     } catch (error) {        
        const fallbackResponse = await getMyContest(params);
        return fallbackResponse;
    }
}