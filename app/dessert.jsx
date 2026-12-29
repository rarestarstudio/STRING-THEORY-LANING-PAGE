"use client";
import { useState } from "react";
import { Icon } from "./shared";
import { Arrow } from "./room";
import { url } from "./venues";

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
            : "Two cups of coffee and a brownie sundae on the café table."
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
        <img className="cafe-shot" src={url("/stills/pavilion-table.webp")} loading="lazy" alt="" />
      </div>
      <button
        type="button"
        className="reveal-dessert"
        aria-label={
          table ? "Return to the café table" : "See the sundae at the table"
        }
        onClick={toggle}
      >
        <span>
          {table ? "See the table" : "See the dessert"} <b><Arrow>→</Arrow></b>
        </span>
      </button>
      <div className="story">
        <div className="story-shot">After Hours · Café concept</div>
        <h2 id="context" key={table} aria-live="polite">
          {table ? (
            <>
              “Shall we split one?”
            </>
          ) : (
            <>
              “Anything else?”
            </>
          )}
        </h2>
        <div className="story-voice" key={"copy" + table}>
          <p>
            {table
              ? "The brownie arrives with two spoons. There’s your offer, right there on the table."
              : "The coffee is almost gone. A sundae appears on the café screen just before the bill."}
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
