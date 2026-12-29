"use client";
import { useState } from "react";
import { Icon } from "./shared";
import { Arrow } from "./room";
import { Perspective } from "./perspective";
import { url, venues, sample } from "./venues";

export function Dessert() {
  const [table, setTable] = useState(false);
  function toggle() {
    setTable((current) => !current);
  }
  return (
    <section
      className="intertitle"
      id="story"
      tabIndex={-1}
      aria-labelledby="context"
      data-table={table}
    >
      <div
        className="dessert-image"
        role="img"
        aria-label={
          table
            ? "A sundae and two spoons by the café window."
            : "Two friends having coffee beside a screen advertising the sundae."
        }
      >
        <img
          width="1672"
          height="941"
          className="table-still"
          src={url("/stills/brownie.webp")}
          alt="A brownie sundae, two spoons and coffee cups by the café window."
          loading="lazy"
        />
        <Perspective venue={venues[0]} creative={sample} className="cafe-shot" />
      </div>
      <button
        type="button"
        className="reveal-dessert"
        aria-label={
          table ? "Show the original sundae ad" : "See the sundae at the table"
        }
        onClick={toggle}
      >
        <span>
          {table ? "See the ad" : "See the dessert"} <b><Arrow>→</Arrow></b>
        </span>
      </button>
      <div className="story">
        <div className="story-shot">After Hours · Café concept</div>
        <h2 id="context" key={table} aria-live="polite">
          {table ? (
            <>
              “Shall we
              <br />
              split one?”
            </>
          ) : (
            <>
              “Anything
              <br />
              else?”
            </>
          )}
        </h2>
        <div className="story-voice" key={"copy" + table}>
          <p>
            {table
              ? "One brownie lands between the coffee cups. Two spoons."
              : "The coffee is almost gone. A brownie sundae appears on the screen beside the table."}
          </p>
        </div>
        <div className="story-links">
          <button className="pill" onClick={toggle} aria-pressed={table}>
            <Icon name={table ? "replay" : "play"} size={17} />{" "}
            {table ? "Replay the scene" : "See the dessert"}
          </button>
        </div>
      </div>
    </section>
  );
}
