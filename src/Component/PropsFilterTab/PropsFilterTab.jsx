/* eslint-disable react/react-in-jsx-scope */
import React, { useState } from "react";
import { ChevronUp, ChevronDown } from "lucide-react";

const statsCategories = [
  { id: "goal-saves", label: "GOAL SAVES" },
  { id: "shots", label: "SHOTS" },
  { id: "goals", label: "GOALS" },
  { id: "goals-allowed", label: "GOALS ALLOWED" },
  { id: "shots-on-target", label: "SHOTS ON TARGET" },
  { id: "assists", label: "ASSISTS" },
  { id: "cards", label: "CARDS" },
  { id: "passes-attempted", label: "PASSES ATTEMPTED" },
  { id: "goal-assist", label: "GOAL + ASSIST" },
  { id: "shots-assisted", label: "SHOTS ASSISTED" },
  { id: "clearances", label: "CLEARANCES" },
  { id: "tackles", label: "TACKLES" },
  { id: "fouls-drawn", label: "FOULS DRAWN" },
  { id: "attempted-dribble", label: "ATTEMPTED DRIBBLE" },
  { id: "fouls", label: "FOULS" },
  { id: "offside", label: "OFFSIDE" },
];

export function PropsFilterTab() {
  const [showAll, setShowAll] = useState(false);
  const [selectedStat, setSelectedStat] = useState("goal-saves");

  const toggleShowAll = () => {
    setShowAll(!showAll);
  };

  const selectStat = (statId) => {
    setSelectedStat(statId);
  };

  const firstRowStats = statsCategories.slice(0, 9);
  const remainingStats = statsCategories.slice(7);

  return (
    <div className="props-filter-tab-container">
      <div className="props-filter-tab-wrapper">
        {firstRowStats.map((stat) => (
          <button
            key={stat.id}
            onClick={() => selectStat(stat.id)}
            className={`stat-button ${
              selectedStat === stat.id ? "selected" : ""
            }`}
          >
            {stat.label}
          </button>
        ))}

        <button onClick={toggleShowAll} className="show-all-button">
          SHOW ALL
          {showAll ? (
            <ChevronUp className="chevron-icon" />
          ) : (
            <ChevronDown className="chevron-icon" />
          )}
        </button>
      </div>
      <div className="props-filter-tab-wrapper">
        {showAll &&
          remainingStats.map((stat) => (
            <button
              key={stat.id}
              onClick={() => selectStat(stat.id)}
              className={`stat-button ${
                selectedStat === stat.id ? "selected" : ""
              }`}
            >
              {stat.label}
            </button>
          ))}
      </div>
    </div>
  );
}
