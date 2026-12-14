"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import "../styles/scss/components/referenceKeys.scss";

const ReferenceKeys = ({ content }) => {
  if (!content) return null;

  const { big6_matches, systems, mechanisms, entities, ui_markdown } = content;

  return (
    <div className="reference-keys">
      {/* Summary */}
      {ui_markdown && (
        <div className="rk-card">
          <div className="rk-card-header">
            <h2 className="rk-title">Summary</h2>
          </div>
          <div className="rk-card-content rk-markdown">
            <ReactMarkdown>{ui_markdown}</ReactMarkdown>
          </div>
        </div>
      )}

      {/* Big-6 */}
      {big6_matches?.length > 0 && (
        <div className="rk-card">
          <div className="rk-card-header">
            <h2 className="rk-subtitle">Diseases (Big-6)</h2>
          </div>
          <div className="rk-card-content">
            <ul className="rk-list">
              {big6_matches.map((item, idx) => (
                <li key={idx}>
                  <span className="rk-bold">{item.name}</span>
                  <span className="rk-confidence">
                    ({Math.round(item.confidence * 100)}% confidence)
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Systems */}
      {systems?.length > 0 && (
        <div className="rk-card">
          <div className="rk-card-header">
            <h2 className="rk-subtitle">Systems</h2>
          </div>
          <div className="rk-card-content">
            <ul className="rk-list">
              {systems.map((item, idx) => (
                <li key={idx}>
                  <span className="rk-bold">{item.name}</span>
                  <span className="rk-confidence">
                    ({Math.round(item.confidence * 100)}% confidence)
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Mechanisms */}
      {mechanisms?.length > 0 && (
        <div className="rk-card">
          <div className="rk-card-header">
            <h2 className="rk-subtitle">Mechanisms</h2>
          </div>
          <div className="rk-card-content">
            <ul className="rk-list">
              {mechanisms.map((item, idx) => (
                <li key={idx}>
                  <span className="rk-bold">{item.name}</span>
                  <span className="rk-confidence">
                    ({Math.round(item.confidence * 100)}% confidence)
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Entities */}
      {entities?.length > 0 && (
        <div className="rk-card">
          <div className="rk-card-header">
            <h2 className="rk-subtitle">Entities</h2>
          </div>
          <div className="rk-card-content rk-entities">
            {entities.map((item, idx) => (
              <div key={idx} className="rk-entity">
                <span className="rk-bold">{item.name}</span>
                <div className="rk-entity-meta">
                  {item.type} — {Math.round(item.confidence * 100)}%
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ReferenceKeys;
