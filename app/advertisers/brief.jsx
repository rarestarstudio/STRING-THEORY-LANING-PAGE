"use client";

import { useEffect, useState } from "react";
import { Perspective } from "../perspective";
import { venues, sample } from "../venues";
import { Arrow } from "../room";

const examples = [
  ["Dessert", "Show diners a sundae before they ask for the bill.", "A brownie sundae to share", "Order one for the table", "Evening coffee"],
  ["Fitness", "Show gym members where to buy a shake.", "A cold protein shake", "Pick one up at reception", "After a morning workout"],
  ["Groceries", "Show shoppers a recipe beside the cooking oil.", "Cold-pressed cooking oil", "Find the gold label on this shelf", "Evening grocery run"],
  ["Clothing", "Tell students where to try on hoodies.", "New hoodies", "Try one on by the canteen", "Between afternoon classes"],
];

export default function Brief() {
  const [index, setIndex] = useState(1);
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("venue");
    const position = venues.findIndex((v) => v.id === id);
    if (position >= 0) setIndex(position);
  }, []);
  const [notes, setNotes] = useState({});
  const [category, decision, offer, action, timing] = examples[index];
  const venue = venues[index];
  const brief = notes[index] || { offer, action, timing };
  const fields = [["offer", "Your offer"], ["timing", "When to show the ad"], ["action", "What should customers do?"]];
  const content = [
    "String Theory / Ad brief", "Example venue: " + venue.name,
    ...fields.map(([key, label]) => label + "\n" + (brief[key].trim() || "To decide")),
    "Preview format: 9:16 portrait, sound off, still image or up to 10 seconds of video, 40 MB maximum.",
    "This is a draft. It does not reserve a screen or confirm availability.",
  ].join("\n\n");
  return (
    <>
      <section className="ad-studies">
        <div className="ad-intro">
          <p className="folio">For advertisers</p>
          <h1>Write an<br /><em>ad brief.</em></h1>
          <p aria-live="polite">{decision}</p>
          <a className="pill blue" href="#write">Create a brief <Arrow>↓</Arrow></a>
        </div>
        <figure className="ad-scene">
          <Perspective key={index} loading="eager" venue={venue} creative={{ ...sample, index }} />
          <figcaption>{venue.name} · {venue.campaign} <span>Example screen</span></figcaption>
        </figure>
        <div className="product-rail" role="group" aria-label="Choose a product category">
          {examples.map(([name], i) => (
            <button key={name} aria-pressed={index === i} onClick={() => setIndex(i)}>
              <img alt="" src={"/art/" + venues[i].id + "-sm.webp"}
                onError={e => {
                  const img = e.currentTarget;
                  if (img.src.endsWith("-sm.webp")) img.src = img.src.replace("-sm.webp", ".webp");
                }} />{name}
            </button>
          ))}
        </div>
      </section>
      <section className="brief-pad" id="write" aria-labelledby="brief-heading">
        <div>
          <p className="folio">{category} / {venue.name}</p>
          <h2 id="brief-heading">What to include.</h2>
          <p className="brief-example">Describe your offer, when to show it and what customers should do.</p>
          <p>Edit the example and download a copy.</p>
          <a className="ink-link" href={"/?venue=" + venue.id + "#preview"}>Preview a sample <Arrow /></a>
        </div>
        <div>
          {fields.map(([key, label]) => (
            <label key={key}>{label}
              <input type="text" autoComplete="off" value={brief[key]} maxLength={96}
                onChange={(event) => setNotes({ ...notes, [index]: { ...brief, [key]: event.target.value } })} />
            </label>
          ))}
          <a className="pill blue" download={"String-Theory-" + venue.id + "-brief.txt"}
            href={"data:text/plain;charset=utf-8," + encodeURIComponent(content)}>
            Download brief <Arrow>↓</Arrow>
          </a>
        </div>
      </section>
    </>
  );
}
