"use client";
import { useState } from "react";
import { positionLight, settleLight } from "./gesture";
import { Icon } from "./shared";
import { Room } from "./room";
import { venues, sample, url } from "./venues";
// Fictional aggregate data, unrelated to any creative entered in the local preview.
export const series = [
  {
    label: "Verified plays",
    icon: "screen",
    data: [112, 134, 122, 158, 186, 204, 174],
    event: "Playback complete",
    noun: ["play", "plays"],
    type: "PLY",
    source:
      "The player log links this ad to the café screen and time slot. A full 10-second play counts once.",
    limit: "A play confirms delivery. It can’t tell you who looked.",
  },
  {
    label: "QR scans",
    icon: "scan",
    data: [6, 11, 8, 13, 21, 24, 15],
    event: "Ad link opened",
    noun: ["scan", "scans"],
    type: "QR",
    source:
      "A visit to the offer page through this screen’s QR code counts as a scan.",
    limit: "One person can scan twice. A scan alone can’t confirm a sale.",
  },
  {
    label: "Verified redemptions",
    icon: "offer",
    data: [1, 4, 2, 6, 8, 12, 9],
    event: "Offer redeemed",
    noun: ["redemption", "redemptions"],
    type: "POS",
    source:
      "The café validates an offer code at checkout and links it back to this campaign.",
    limit: "Redemptions alone can’t show how many extra sales the ad caused.",
  },
];
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const dates = days.map((d, i) => "2026-12-" + String(7 + i).padStart(2, "0"));
const csv = [
  "Sample only,Date (IST),Campaign,Screen,Verified plays,QR scans,Verified redemptions",
  ...days.map((d, i) =>
    [
      "Illustrative",
      dates[i],
      "After Hours",
      "DEMO-01",
      ...series.map((m) => m.data[i]),
    ].join(","),
  ),
].join("\r\n");
const sums = series.map((s) => s.data.reduce((a, b) => a + b, 0));
// A deliberately non-scannable illustration for the example visit.
function ScanIllustration() {
  return (
    <svg viewBox="0 0 120 120" className="scan-art" fill="none">
      <path
        d="M22 10H10V22M98 10h12V22M10 98v12H22M98 110h12V98"
        stroke="white"
        strokeWidth="3"
      />
      <rect x="20" y="20" width="80" height="80" rx="4" fill="white" />
      <g stroke="#0b1741" strokeWidth="4.5">
        {[
          [28, 28],
          [72, 28],
          [28, 72],
        ].map(([x, y]) => (
          <g key={x + "-" + y}>
            <rect x={x} y={y} width="20" height="20" />
            <rect x={x + 8} y={y + 8} width="4" height="4" />
          </g>
        ))}
        <path d="M56 26v9h8v-8M64 38v11h-8v-6M27 56h15v7h-6m-9 0h5M49 54v10h8v-6h14M70 55v10M77 56h10v7h6v-9M56 69v13h9v11M56 86v8M63 69h15v8h-7v6h10v10M85 75v-6h8M90 75v8h-6M94 92h-8M71 89v5" />
      </g>
      <path
        className="beam"
        d="M9 60H111"
        stroke="#ff8a3f"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function OfferIllustration() {
  return (
    <div className="offer-art">
      <div className="offer-scene">
        <img src={url("/art/cafe.webp")} alt="" loading="lazy" />
      </div>
      <svg viewBox="0 0 60 60" fill="none">
        <circle cx="30" cy="30" r="29" fill="#fff" />
        <circle cx="30" cy="30" r="24" fill="#2044eb" />
        <path
          d="M19 31l7 7 15-16"
          strokeWidth="4"
          stroke="white"
          pathLength="1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

function SampleRecord({ metric, day }) {
  const entry = series[metric];
  const total = entry.data[day];
  const hour = 18 + (day % 3);
  const minute = (7 + day * 7 + metric * 5) % 60;
  return (
    <div
      id="sample-record"
      tabIndex={-1}
      className="record"
      onPointerMove={positionLight}
      onPointerLeave={settleLight}
      aria-live="polite"
      aria-atomic="true"
    >
      <img
        className="record-backdrop"
        src={url("/stills/pavilion-niche.webp")}
        alt=""
        loading="lazy"
      />
      <div className="ticket-shadow">
        <div className="log-sheet" key={metric}>
          <div className="log-head">
            <img
              src={url("/brand/wordmark.png")}
              width="250"
              height="68"
              alt="String Theory"
              loading="lazy"
            />
            <span>Sample record</span>
          </div>
          <div className="log-title" key={day}>
            <span>
              {days[day]} {day + 7} Dec · {hour}:
              {String(minute).padStart(2, "0")} IST
            </span>
            <span className="log-code">
              {entry.type}–{71 + day}
            </span>
          </div>
          <div className="log-media">
            <div className="log-art" aria-hidden="true">
              {metric === 0 ? (
                <Room venue={venues[0]} creative={sample} />
              ) : metric === 1 ? (
                <ScanIllustration />
              ) : (
                <OfferIllustration />
              )}
            </div>
            <div>
              <h3>{entry.event}</h3>
              <span>After Hours · DEMO–01</span>
            </div>
          </div>
          <div className="explain">
            <p>{entry.source}</p>
            <small>{entry.limit}</small>
          </div>
          <div className="log-tear" key={"stamp" + day}>
            <div>
              <b>
                {total} {entry.noun[total === 1 ? 0 : 1]}
              </b>
              <span>
                {days[day]} {day + 7} Dec
              </span>
            </div>
            <svg viewBox="0 0 142 28" fill="currentColor" aria-hidden="true">
              {Array.from({ length: 36 }, (_, i) => (
                <rect
                  x={i * 4}
                  key={i}
                  y="0"
                  width={
                    1 + (((day * 17 + metric * 7 + i * i + i * day) % 5) % 3)
                  }
                  height="28"
                />
              ))}
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

function navigateGroup(event, index, count, select) {
  const position = {
    ArrowRight: (index + 1) % count,
    ArrowLeft: (index - 1 + count) % count,
    Home: 0,
    End: count - 1,
  }[event.key];
  if (position === undefined) return;
  event.preventDefault();
  event.currentTarget.parentElement
    .querySelectorAll("button")
    [position].focus({ preventScroll: true });
  select(position);
}

export default function Report() {
  const [metric, choose] = useState(0);
  const [day, setDay] = useState(5);
  const [hover, setHover] = useState(null);
  const visibleDay = hover ?? day;
  const m = series[metric];
  const max = Math.max(...m.data);
  return (
    <section
      className="evidence"
      id="measurement"
      tabIndex={-1}
      aria-labelledby="reporttitle"
    >
      <div className="wrap">
        <div className="weekly">
          <div className="week-title">
            <div className="eyeline">
              Campaign reporting <span>Illustrative data</span>
            </div>
            <h2 id="reporttitle">
              What ran<span>?</span> What followed<span>?</span>
            </h2>
          </div>
          <div className="week-meta">
            <strong>
              After Hours <span>/</span> Indiranagar café
            </strong>
            <span>7–13 Dec 2026</span>
          </div>
          <div
            className="totals"
            role="group"
            aria-label="Weekly totals"
            style={{ "--active-metric": metric }}
          >
            {series.map((s, i) => (
              <button
                key={s.type}
                onClick={() => choose(i)}
                onKeyDown={(e) => navigateGroup(e, i, series.length, choose)}
                aria-pressed={i === metric}
              >
                <span>
                  <Icon name={s.icon} size={17} />
                  {s.label}
                </span>
                <strong>{sums[i].toLocaleString("en-US")}</strong>
              </button>
            ))}
          </div>
          <div className="chart-caption">
            <b>{m.label} by day</b>
            <span>Select a day to see its record</span>
          </div>
          <div
            className="bars"
            onPointerLeave={() => setHover(null)}
            onPointerDown={(e) => {
              if (e.pointerType === "touch") {
                const box = e.currentTarget.getBoundingClientRect();
                setHover(
                  Math.max(
                    0,
                    Math.min(
                      6,
                      Math.floor(((e.clientX - box.left) * 7) / box.width),
                    ),
                  ),
                );
                e.currentTarget.setPointerCapture(e.pointerId);
              }
            }}
            onPointerMove={(e) => {
              if (
                e.pointerType !== "touch" ||
                !e.currentTarget.hasPointerCapture(e.pointerId)
              )
                return;
              const box = e.currentTarget.getBoundingClientRect();
              setHover(
                Math.min(
                  6,
                  Math.max(
                    0,
                    Math.floor(((e.clientX - box.left) * 7) / box.width),
                  ),
                ),
              );
            }}
            onPointerUp={() => {
              if (hover != null) setDay(hover);
              setHover(null);
            }}
            onPointerCancel={() => setHover(null)}
            role="group"
            aria-label={m.label + " by day"}
          >
            {days.map((d, i) => (
              <button
                key={d}
                aria-pressed={i === day}
                data-inspect={i === visibleDay}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") setHover(i);
                }}
                aria-label={
                  d + " " + (7 + i) + " Dec, " + m.data[i] + " " + m.label
                }
                onClick={() => {
                  setHover(null);
                  setDay(i);
                }}
                onKeyDown={(e) => {
                  setHover(null);
                  navigateGroup(e, i, days.length, setDay);
                }}
              >
                <span className="column">
                  <span
                    className="bar"
                    style={{ height: (100 * m.data[i]) / max + "%", "--i": i }}
                  >
                    <b key={metric}>{m.data[i]}</b>
                  </span>
                </span>
                <span className="weekday">{d}</span>
              </button>
            ))}
          </div>
        </div>
        <a className="record-jump" href="#sample-record">
          See {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"][visibleDay]}’s record <span aria-hidden="true">↓</span>
        </a>
        <SampleRecord metric={metric} day={visibleDay} />
        <div className="report-credit">
          <p>
            Scans and redemptions require tracking.
            <br />
            Plays confirm delivery, not attention.
          </p>
          <a
            className="export"
            download="String-Theory-SAMPLE-7-13-Dec.csv"
            href={"data:text/csv;charset=utf-8," + encodeURIComponent(csv)}
          >
            <Icon name="download" size={17} /> Sample CSV
          </a>
        </div>
      </div>
    </section>
  );
}
