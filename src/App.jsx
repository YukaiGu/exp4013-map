import React, { useMemo, useState } from "react";
import { ComposableMap, Geographies, Geography } from "react-simple-maps";
import exhibitionData from "./biennale_map_data.json";

const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

const exhibitionLabels = {
  1: "1st Exhibition",
  2: "2nd Exhibition",
  3: "3rd Exhibition",
  4: "4th Exhibition",
  5: "5th Exhibition",
  6: "6th Exhibition",
  7: "7th Exhibition",
  8: "8th Exhibition",
  9: "9th Exhibition",
  10: "10th Exhibition",
  11: "11th Exhibition",
  12: "12th Exhibition",
  13: "13th Exhibition",
  14: "14th Exhibition"
};

const countryAliases = {
  USA: "United States of America",
  "United States": "United States of America",
  "United Kingdom": "United Kingdom",
  "South Korea": "South Korea",
  "Hong Kong": "Hong Kong",
  Taiwan: "Taiwan",
  Russia: "Russia"
};

function normalizeCountryName(name) {
  return countryAliases[name] || name;
}

function getLogValue(count) {
  return Math.log(count + 1);
}

function interpolateBlueRed(t) {
  const clamped = Math.max(0, Math.min(1, t));

  const start = { r: 59, g: 130, b: 246 };
  const end = { r: 220, g: 38, b: 38 };

  const r = Math.round(start.r + (end.r - start.r) * clamped);
  const g = Math.round(start.g + (end.g - start.g) * clamped);
  const b = Math.round(start.b + (end.b - start.b) * clamped);

  return `rgb(${r}, ${g}, ${b})`;
}

function getCountryColor(count, maxCount) {
  if (!count || maxCount === 0) {
    return "#e5e7eb";
  }

  const logCount = getLogValue(count);
  const logMax = getLogValue(maxCount);
  const ratio = logCount / logMax;

  return interpolateBlueRed(ratio);
}

export default function App() {
  const [selectedExhibition, setSelectedExhibition] = useState("14");
  const [hoverInfo, setHoverInfo] = useState({
    country: "",
    count: 0
  });

  const currentData = exhibitionData[selectedExhibition] || {};

  const maxCount = useMemo(() => {
    const values = Object.values(currentData);
    return values.length ? Math.max(...values) : 0;
  }, [currentData]);

  const totalCountries = useMemo(() => {
    return Object.keys(currentData).length;
  }, [currentData]);

  const totalArtistCounts = useMemo(() => {
    return Object.values(currentData).reduce((sum, value) => sum + value, 0);
  }, [currentData]);

  const sortedCountries = useMemo(() => {
    return Object.entries(currentData).sort((a, b) => b[1] - a[1]);
  }, [currentData]);

  return (
    <div className="page">
      <header className="header">
        <h1>Shanghai Biennale Artist Origins</h1>
        <p>
          Click an exhibition below to view the distribution of artist nationalities.
          Country color uses a blue-to-red scale based on log(count + 1), so smaller
          counts remain visible instead of being crushed by China’s monster numbers.
        </p>
      </header>

      <main className="main-layout">
        <section className="map-section">
          <div className="map-header">
            <h2>{exhibitionLabels[Number(selectedExhibition)]}</h2>
            <div className="stats-row">
              <div className="stat-box">
                <span className="stat-label">Countries</span>
                <span className="stat-value">{totalCountries}</span>
              </div>
              <div className="stat-box">
                <span className="stat-label">Total counts</span>
                <span className="stat-value">{totalArtistCounts}</span>
              </div>
            </div>
          </div>

          <div className="map-container">
            <ComposableMap
              projection="geoEqualEarth"
              projectionConfig={{ scale: 170 }}
              style={{ width: "100%", height: "100%" }}
            >
              <Geographies geography={geoUrl}>
                {({ geographies }) =>
                  geographies.map((geo) => {
                    const rawName = geo.properties.name;
                    const normalizedName = normalizeCountryName(rawName);
                    const count =
                      currentData[normalizedName] ||
                      currentData[rawName] ||
                      0;

                    return (
                      <Geography
                        key={geo.rsmKey}
                        geography={geo}
                        fill={getCountryColor(count, maxCount)}
                        stroke="#ffffff"
                        strokeWidth={0.6}
                        onMouseEnter={() => {
                          setHoverInfo({
                            country: rawName,
                            count: count
                          });
                        }}
                        onMouseLeave={() => {
                          setHoverInfo({
                            country: "",
                            count: 0
                          });
                        }}
                        style={{
                          default: {
                            outline: "none"
                          },
                          hover: {
                            outline: "none",
                            fill: count ? "#7f1d1d" : "#cbd5e1",
                            cursor: "pointer"
                          },
                          pressed: {
                            outline: "none"
                          }
                        }}
                      />
                    );
                  })
                }
              </Geographies>
            </ComposableMap>
          </div>

          <div className="map-footer">
            <div className="hover-panel">
              {hoverInfo.country ? (
                <>
                  <div className="hover-country">{hoverInfo.country}</div>
                  <div className="hover-count">Artist count: {hoverInfo.count}</div>
                </>
              ) : (
                <div className="hover-placeholder">
                  Hover over a country to inspect the value.
                </div>
              )}
            </div>

            <div className="legend-panel">
              <div className="legend-label">Low</div>
              <div className="legend-gradient"></div>
              <div className="legend-label">High</div>
            </div>
          </div>
        </section>

        <aside className="side-panel">
          <h3>Top Countries</h3>
          <ol className="country-list">
            {sortedCountries.map(([country, count]) => (
              <li key={country} className="country-item">
                <span>{country}</span>
                <strong>{count}</strong>
              </li>
            ))}
          </ol>
        </aside>
      </main>

      <section className="button-section">
        {Array.from({ length: 14 }, (_, i) => String(i + 1)).map((edition) => (
          <button
            key={edition}
            className={
              selectedExhibition === edition
                ? "edition-button active"
                : "edition-button"
            }
            onClick={() => setSelectedExhibition(edition)}
          >
            {edition}
          </button>
        ))}
      </section>
    </div>
  );
}