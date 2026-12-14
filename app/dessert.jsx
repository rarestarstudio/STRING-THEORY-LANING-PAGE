"use client";
import { useState } from "react";
import { positionLight, settleLight } from "./gesture";
import { Icon } from "./shared";
import { Ad } from "./room";
import { url } from "./venues";

export function Dessert() {
  const [table, setTable] = useState(false);
  function toggle() {
    setTable(!table);
  }
  return (
    <section
      className="intertitle"
      id="story"
      tabIndex={-1}
      onPointerMove={positionLight}
      onPointerLeave={settleLight}
      aria-labelledby="context"
      data-table={table}
    >
      <div className="dessert-image">
        <img
          width="1672"
          height="941"
          className="table-still"
          src={url("/stills/brownie.webp")}
          alt="A brownie sundae, two spoons and coffee cups by the café window."
          loading="lazy"
        />
        <div className="scoop-poster" aria-hidden="true">
          <Ad index={0} />
        </div>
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
          {table ? "See the ad" : "See the dessert"} <b>↗</b>
        </span>
      </button>
      <div className="story">
        <div className="story-shot">In action</div>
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
              ? "One brownie. Two spoons. The room is half the ad."
              : "Two coffees almost gone. A sundae appears on the café screen."}
          </p>
        </div>
        <div className="story-links">
          <button className="pill" onClick={toggle} aria-pressed={table}>
            <Icon name={table ? "replay" : "play"} size={17} />{" "}
            {table ? "See the ad" : "At the table"}
          </button>
          <a href="#how" className="pill explore">
            <Icon name="screen" size={18} />
            How it works
          </a>
        </div>
      </div>
    </section>
  );
}
