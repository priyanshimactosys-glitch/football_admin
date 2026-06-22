import React, { useState, useEffect } from 'react';
import { Trans, withTranslation } from "react-i18next";
import { isResponsiveModule, Utilities } from '../../Utilities/Utilities';
import { getMechandiseData } from 'WSHelper/WSCallings';
import * as WSC from "../../WSHelper/WSConstants";
import { MomentDateComponent, NoDataView } from 'Component/CustomComponent';
import { AppLabels } from 'helper/AppLabels';
import Images from '../../components/images';
import _ from 'lodash';
const Merchandise = (props) => {
  const [merchandiseData, setMerchandiseData] = useState({
    dfs: [],
    dfsTournament: [],
    pickem: []
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isDFSCollapsed, setIsDFSCollapsed] = useState(true);
  const [isDFSTournamentCollapsed, setIsDFSTournamentCollapsed] = useState(false);
  const [isPickemCollapsed, setIsPickemCollapsed] = useState(true);
  const [isDFSCollapsedIn, setIsDFSCollapsedIn] = useState({});
  const [isDFSTourCollapsedIn, setIsDFSTourCollapsedIn] = useState({});
  const [isPickemCollapsedIn, setIsPickemCollapsedIn] = useState({});
  const goBackPrevious = () => {
    props.history.goBack();
  };
  useEffect(() => {
    if (resultDFS && resultDFS.length == 0) {
      setIsDFSTournamentCollapsed(true);
    }
    if (resultDFS && resultDFSTournament && resultDFS.length == 0 && resultDFSTournament.length == 0) {
      setIsPickemCollapsed(false);
    }
  }, [resultDFS, resultDFSTournament]);
  useEffect(() => {
    if(Utilities.getMasterData().a_free_to_play == 0){
    getMerchandiseData();
    }
    setMerchandiseData(props.location.state && props.location.state.merchandise)
  }, []);
  const getMerchandiseData = async () => {
    const param = {
      page_no: 1,
      page_size: 100,
      source: ""
    };
    try {
      const responseJson = await getMechandiseData(param);
      if (responseJson && responseJson.response_code == WSC.successCode) {
        setMerchandiseData(responseJson.data);
        setTimeout(() => {
          setIsLoading(false);
        }, 500);
      }
    } catch (error) {
      console.error('Error fetching merchandise data:', error);
    }
  };
  const filterMerchandiseData = (data, sourceCode) => {
    const sourceCodeValues =
      sourceCode == "dfs"
        ? ["3"]
        : sourceCode == "dfsTournament"
          ? ["372"]
          : sourceCode == "pickemTournament"
            ? ["531", "534"]
            : [];
    const dfs = data.filter((item) => sourceCodeValues.includes(item.source));
    const groupedData = dfs.reduce((acc, curr) => {
      const { category_id } = curr;
      const customData =  curr.custom_data || JSON.parse(curr.custom_data || "{}");
      if (!acc[category_id]) {
        acc[category_id] = {
          category_id: category_id,
          category: customData.category || curr.category,
          merchandise: customData.merchandise || curr.merchandise,
          contest_name: customData.contest_name || "",
          date_added: curr.date_added,
          data: [],
        };
      }
      acc[category_id].data.push(customData);
      return acc;
    }, {});
    return Object.values(groupedData);
  };
  const toggleCollapse = (index) => {
    setIsDFSCollapsedIn((prevState) => ({
      ...prevState,
      [index]: !prevState[index],
    }));
  };
  const toggleCollapseDFSTour = (index) => {
    setIsDFSTourCollapsedIn((prevState) => ({
      ...prevState,
      [index]: !prevState[index],
    }));
  };
  const toggleCollapsePickem = (index) => {
    setIsPickemCollapsedIn((prevState) => ({
      ...prevState,
      [index]: !prevState[index],
    }));
  };
  const resultDFS = merchandiseData && merchandiseData.length > 0 && filterMerchandiseData(merchandiseData, "dfs");
  const resultDFSTournament = merchandiseData && merchandiseData.length > 0 && filterMerchandiseData(merchandiseData, "dfsTournament");
  const resultPickem = merchandiseData && merchandiseData.length > 0 && filterMerchandiseData(merchandiseData, "pickemTournament");
  return (
    <div className={`web-container more-container-view two-column-row ${isResponsiveModule(1)}`}>
      {isResponsiveModule(1) && (
        <div className={`desk-page-heading ${isResponsiveModule(1)}`}>
          <h1>
            <span className="btnback-pre" onClick={goBackPrevious}>
              <Trans>Back</Trans>
            </span>
            {AppLabels.MERCHANDISE_TXT + " " + AppLabels.WINNINGS}
          </h1>
        </div>
      )}
      <div className={`responsive-container responsive-container-more ${isResponsiveModule(1)}`}>
        <div className="web-column-md content-dtmain content-dtamin-merchanidse">
          {
            merchandiseData && merchandiseData.length > 0 &&
             <>
            {resultDFS && resultDFS.length > 0 && <div className="merchndise-source-view">
                <div className="game-type-view" onClick={() => setIsDFSCollapsed(!isDFSCollapsed)}>
                  <div className="game-type-name">{AppLabels.DFS}</div>
                  <div className="arrow-view">
                    <i className={`icon-arrow-${isDFSCollapsed ? 'up' : 'down'}`} />
                  </div>
                </div>
                {
                  isDFSCollapsed && resultDFS && resultDFS.length > 0 && resultDFS.map((item, index) => {
                    const convertedArray = item.data.map(entry => {
                      try {
                          return typeof entry === "string" ? JSON.parse(entry) : entry;
                      } catch (error) {
                          return entry; 
                      }
                  });
                    return(
                    <div className="team-container-winning" key={`dfs-${index}`} onClick={() => toggleCollapse(index)}>
                      <div className="team-container-up">
                        <div className="team-name-view">
                          <div className="team-name">{item.category}</div>
                          <div className="time-view"> <MomentDateComponent data={{ date: item.date_added, format: "D MMM YYYY" }} /></div>
                        </div>
                        <div className="merchandise-winning">
                          <div className="merchandise-text">{AppLabels.MERCHANDISE_TXT}</div>
                          <div className="merchandise-win">{item.data.length}</div>
                        </div>
                      </div>
                      {isDFSCollapsedIn[index] && <div className="team-container-bottom">
                        <div className="table-Header-view">
                          <div className="serial-view"><Trans>S.No</Trans></div>
                          <div className="contest-name">{AppLabels.CONTEST_NAME}</div>
                          <div className="merchandise-name  merchandise-color-changes">{AppLabels.MERCHANDISE_TXT}</div>
                        </div>
                        {item.data && convertedArray.length > 0 && convertedArray.map((obj, index) => {
                          return (
                            <div className="table-body-view" key={index}>
                              <div className="serial-view">{index + 1}</div>
                              <div className="contest-name">{obj.contest_name}
                              </div>
                              <div className="merchandise-name">{obj.merchandise}</div>
                            </div>
                          )
                        })}
                      </div>}
                      <span className={`arrow-icon-lobby-container inarrow ${isDFSCollapsedIn[index] ? 'arup' : 'ardown'}`}>
                        <i className="icon-arrow-right iocn-first"></i>
                        <i className="icon-arrow-right iocn-second"></i>
                        <i className="icon-arrow-right iocn-third"></i>
                      </span>
                    </div>
                  )})}
              </div>}
             {resultDFSTournament && resultDFSTournament.length > 0 && <div className="merchndise-source-view">
                <div className="game-type-view" onClick={() => setIsDFSTournamentCollapsed(!isDFSTournamentCollapsed)}>
                  <div className="game-type-name">{AppLabels.DFS_TOURNAMENT}</div>
                  <div className="arrow-view">
                    <i className={`icon-arrow-${isDFSTournamentCollapsed ? 'up' : 'down'}`} />
                  </div>
                </div>
                {isDFSTournamentCollapsed && resultDFSTournament && resultDFSTournament.length > 0 && resultDFSTournament.map((item, index) => {
                  const convertedArray = item.data.map(entry => {
                    try {
                        return typeof entry === "string" ? JSON.parse(entry) : entry;
                    } catch (error) {
                        return entry; 
                    }
                });
                  return(
                  <div className="team-container-winning" key={`dfsTournament-${index}`} onClick={() => toggleCollapseDFSTour(index)}>
                    <div className="team-container-up">
                      <div className="team-name-view">
                        <div className="team-name">{item.category}</div>
                        <div className="time-view"> <MomentDateComponent data={{ date: item.date_added, format: "D MMM YYYY" }} /></div>
                      </div>
                      <div className="merchandise-winning">
                        <div className="merchandise-text">{AppLabels.MERCHANDISE_TXT}</div>
                        <div className="merchandise-win">{item.data.length}</div>
                      </div>
                    </div>
                    {isDFSTourCollapsedIn[index] && item.data && item.data.length > 0 &&  <div className="team-container-bottom">
                      <div className="table-Header-view">
                        <div className="serial-view"><Trans>S.No</Trans></div>
                        <div className="contest-name">{AppLabels.TOURNAMENT_NAME}</div>
                        <div className="merchandise-name  merchandise-color-changes">{AppLabels.MERCHANDISE_TXT}</div>
                      </div>
                      {item.data && convertedArray.length > 0 && convertedArray.map((obj, index) => {
                        return (
                          <div className="table-body-view" key={index}>
                            <div className="serial-view">{index + 1}</div>
                            <div className="contest-name">{obj.category}
                            </div>
                            <div className="merchandise-name">{obj.merchandise}</div>
                          </div>
                        )
                      })}
                    </div>}
                    <span className={`arrow-icon-lobby-container inarrow ${isDFSTourCollapsedIn[index] ? 'arup' : 'ardown'}`}>
                      <i className="icon-arrow-right iocn-first"></i>
                      <i className="icon-arrow-right iocn-second"></i>
                      <i className="icon-arrow-right iocn-third"></i>
                    </span>
                  </div>
                )})}
              </div>}
             {resultPickem && resultPickem.length > 0 && <div className="merchndise-source-view">
                <div className="game-type-view" onClick={() => setIsPickemCollapsed(!isPickemCollapsed)}>
                  <div className="game-type-name">{AppLabels.PICKEM}</div>
                  <div className="arrow-view">
                    <i className={`icon-arrow-${isPickemCollapsed ? 'down' : 'up'}`} />
                  </div>
                </div>
                {!isPickemCollapsed && resultPickem && resultPickem.length > 0 && resultPickem.map((item, index) => {
                  const convertedArray = item.data.map(entry => {
                    try {
                        return typeof entry === "string" ? JSON.parse(entry) : entry;
                    } catch (error) {
                        return entry; 
                    }
                });
                  return(
                  <div className="team-container-winning" key={`pickem-${index}`} onClick={() => toggleCollapsePickem(index)}>
                    <div className="team-container-up" >
                      <div className="team-name-view">
                        <div className="team-name">{item.category}</div>
                        <div className="time-view"> <MomentDateComponent data={{ date: item.date_added, format: "D MMM YYYY" }} /></div>
                      </div>
                      <div className="merchandise-winning">
                        <div className="merchandise-text">{AppLabels.MERCHANDISE_TXT}</div>
                        <div className="merchandise-win">{item.data.length}</div>
                      </div>
                    </div>
                    {isPickemCollapsedIn[index] && item.data && item.data.length > 0 && <div className="team-container-bottom">
                      <div className="table-Header-view">
                        <div className="serial-view"><Trans>S.No</Trans></div>
                        <div className="contest-name">{AppLabels.TOURNAMENT_NAME}</div>
                        <div className="merchandise-name  merchandise-color-changes">{AppLabels.MERCHANDISE_TXT}</div>
                      </div>
                      {item.data && convertedArray.length > 0 && convertedArray.map((obj, index) => {
                        return (
                          <div className="table-body-view" key={index}>
                            <div className="serial-view">{index + 1}</div>
                            <div className="contest-name">{obj.tournament || obj.category}
                            </div>
                            <div className="merchandise-name">{obj.merchandise}</div>
                          </div>
                        )
                      })}
                    </div>}
                    <span className={`arrow-icon-lobby-container inarrow ${isPickemCollapsedIn[index] ? 'arup' : 'ardown'}`}>
                      <i className="icon-arrow-right iocn-first"></i>
                      <i className="icon-arrow-right iocn-second"></i>
                      <i className="icon-arrow-right iocn-third"></i>
                    </span>
                  </div>
                )})}
              </div>}
            </>
          }
          {
           (merchandiseData && merchandiseData.length == "0" || _.isUndefined(merchandiseData)) &&
            <div className='no-data-view-merchanidse'>
              <NoDataView
                BG_IMAGE={Images.no_data_bg_image}
                CENTER_IMAGE={Images.NO_DATA_VIEW}
                MESSAGE_1={AppLabels.NO_DATA_AVAILABLE}
                CLASS='pt40-per'
              />
            </div>
          }
        </div>
      </div>
    </div>
  );
};
export default withTranslation()(Merchandise);
