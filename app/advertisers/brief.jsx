"use client";

import { useEffect, useState } from "react";
import { Perspective } from "../perspective";
import { venues, sample } from "../venues";
import { Arrow } from "../room";

const examples = [
  ["Dessert", "One more", "spoon?", "The last sip of coffee, before the bill arrives.", "A brownie sundae to share", "Order one for the table", "Evening coffee"],
  ["Fitness", "One last rep.", "Now what?", "The weights are back on the rack. The fridge is on the way out.", "A cold protein shake", "Pick one up at reception", "After a morning workout"],
  ["Groceries", "What’s for", "dinner?", "A shopper has two bottles in hand. Show the dish they could make tonight.", "Cold-pressed cooking oil", "Find the gold label on this shelf", "Evening grocery run"],
  ["Clothing", "Class is out.", "Where next?", "Friends have ten minutes between classes. Give them a place to meet.", "A limited hoodie drop", "Visit the pop-up by the canteen", "Between afternoon classes"],
];

export default function Brief() {
  const [index, setIndex] = useState(1);
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("venue");
    const position = venues.findIndex((v) => v.id === id);
    if (position >= 0) setIndex(position);
  }, []);
  const [notes, setNotes] = useState({});
  const [category, lead, end, decision, offer, action, timing] = examples[index];
  const venue = venues[index];
  const brief = notes[index] || { offer, action, timing };
  const fields = [["offer", "What are you offering?"], ["timing", "When does it make sense?"], ["action", "What can someone do next?"]];
  const content = [
    "String Theory / Creative brief", "Suggested setting: " + venue.name,
    ...fields.map(([key, label]) => label + "\n" + (brief[key].trim() || "To decide")),
    "Preview format: 9:16 portrait, sound off, still image or up to 10 seconds of video, 40 MB maximum.",
    "Working draft only. Confirm venue, dates and offer before booking.",
  ].join("\n\n");
  return (
    <>
      <section className="ad-studies">
        <div className="ad-intro">
          <p className="folio">For advertisers</p>
          <h1 key={index} aria-live="polite">{lead}{" "}<br /><em>{end}</em></h1>
          <p>{decision}</p>
          <a className="pill blue" href="#write">Write your brief <Arrow>↓</Arrow></a>
        </div>
        <figure className="ad-scene">
          <Perspective key={index} loading="eager" venue={venue} creative={{ ...sample, index }} />
          <figcaption>{venue.name} · {venue.campaign} <span>Concept placement</span></figcaption>
        </figure>
        <div className="product-rail" role="group" aria-label="Choose a product category">
          {examples.map(([name], i) => (
            <button key={name} aria-pressed={index === i} onClick={() => setIndex(i)}>
              <img alt="" src={"/art/" + venues[i].id + ".webp"} />{name}
            </button>
          ))}
        </div>
      </section>
      <section className="brief-pad" id="write" aria-labelledby="brief-heading">
        <div>
          <p className="folio">{category} / {venue.name}</p>
          <h2 id="brief-heading">A brief in<br /><em>three lines.</em></h2>
          <p>Edit the example and save it for your designer. Your text stays in this tab until you download it or leave.</p>
          <a className="ink-link" href={"/?venue=" + venue.id + "#preview"}>Preview a sample in this setting <Arrow /></a>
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
