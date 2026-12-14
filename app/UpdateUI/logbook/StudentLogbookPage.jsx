"use client";

import { useEffect, useMemo, useState } from "react";
import Cookies from "js-cookie";
import {
  getStudentLogbookCatalog,
  getStudentLogbookEntries,
  getStudentLogbookMe,
} from "../../helper/apicalls/components/logbook";
import "../../css-styles/css/Skillassessment/my-skills.css";

export default function StudentLogbookPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [profile, setProfile] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [entries, setEntries] = useState([]);

  useEffect(() => {
    const token = Cookies.get("token");
    if (!token) {
      setLoading(false);
      setError("Sign in again to open your logbook.");
      return undefined;
    }

    let cancelled = false;
    setLoading(true);
    setError("");

    Promise.all([
      getStudentLogbookMe(token),
      getStudentLogbookCatalog(token),
      getStudentLogbookEntries(token),
    ])
      .then(async ([meRes, catalogRes, entriesRes]) => {
        const meData = await meRes.json().catch(() => ({}));
        const catalogData = await catalogRes.json().catch(() => ({}));
        const entriesData = await entriesRes.json().catch(() => ({}));
        if (cancelled) return;

        if (!meRes.ok || meData?.status === false) {
          throw new Error(meData?.Details || meData?.message || "Unable to load logbook.");
        }

        setProfile(meData?.data || null);
        setSubjects(Array.isArray(catalogData?.data?.subjects) ? catalogData.data.subjects : []);
        setEntries(Array.isArray(entriesData?.data) ? entriesData.data : []);
      })
      .catch((err) => {
        if (!cancelled) {
          setProfile(null);
          setSubjects([]);
          setEntries([]);
          setError(err?.message || "Unable to load logbook.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const entryCountBySubject = useMemo(() => {
    const counts = {};
    entries.forEach((entry) => {
      const key = String(entry?.subjectId || entry?.subject || "");
      if (!key) return;
      counts[key] = (counts[key] || 0) + 1;
    });
    return counts;
  }, [entries]);

  return (
    <section className="vx-content ospe-page my-skills-page" aria-label="Student logbook">
      <div className="ospe-shell my-skills-shell">
        <nav className="my-skills-page-navigation" aria-label="Page navigation">
          <span className="my-skills-page-navigation-arrows" aria-hidden="true">‹&nbsp;&nbsp;›</span>
          <span>My Pages</span>

          <strong>/ My logbook</strong>
        </nav>

        <section className="my-skills-overview">
          <div className="my-skills-overview-main">
            <span className="ospe-kicker">MY SKILLS</span>
            <div className="my-skills-overview-copy">
              <h1>Logbook</h1>
              <p>
                {loading
                  ? "Loading your logbook…"
                  : "Record your learning experiences, track competency progress, and follow up on faculty verification."}
              </p>
              {!loading && profile?.name ? (
                <p>{profile.name}{profile.registerId ? ` · ${profile.registerId}` : ""}</p>
              ) : null}
            </div>
            <div className="my-skills-overview-inline">
              <span><strong>{subjects.length}</strong> Subjects</span>
              <span><strong>{entries.length}</strong> Entries</span>
            </div>
          </div>
        </section>

        <section className="my-skills-board-shell" aria-label="Logbook subjects">
          <div className="my-skills-board-head">
            <h3>Subjects</h3>
            <span className="ospe-topic-pill">{subjects.length} Subjects</span>
          </div>

          {loading ? (
            <div className="my-skills-empty-state" role="status" aria-live="polite">
              <strong>Loading logbook…</strong>
              <p>Fetching your assigned subjects and entries.</p>
            </div>
          ) : error ? (
            <div className="my-skills-empty-state" role="alert">
              <strong>Logbook unavailable</strong>
              <p>{error}</p>
            </div>
          ) : subjects.length ? (
            <div className="my-skills-activity-list">
              {subjects.map((subject) => {
                const subjectKey = String(subject.id || subject.key || "");
                const count = entryCountBySubject[subjectKey]
                  || entryCountBySubject[String(subject.key || "")]
                  || 0;
                return (
                  <article key={subjectKey || subject.name} className="my-skills-activity-card vx-card">
                    <div className="my-skills-activity-card-head">
                      <strong className="my-skills-activity-title">{subject.name || "Subject"}</strong>
                    </div>
                    <div className="my-skills-activity-info-row">
                      <span className="my-skills-activity-type">
                        {[subject.yearName || subject.year, subject.courseName || subject.course]
                          .filter(Boolean)
                          .join(" · ") || "Assigned subject"}
                      </span>
                      <span className="my-skills-status-pill">
                        {count} {count === 1 ? "entry" : "entries"}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="my-skills-empty-state" role="status" aria-live="polite">
              <strong>No subjects yet</strong>
              <p>Your course and year subjects will appear here once they are assigned.</p>
            </div>
          )}
        </section>
      </div>
    </section>
  );
}
