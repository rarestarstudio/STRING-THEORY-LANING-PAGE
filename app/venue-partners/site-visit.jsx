"use client";
import { useState } from "react";
import { Arrow } from "../room";
import { Perspective } from "../perspective";
import { venues, sample } from "../venues";

const sightlines = [
  "Can you see the screen from your table?",
  "Can you see the screen from the rest area between sets?",
  "Is the screen visible before shoppers pass the shelf?",
  "Can students see the screen without blocking the walkway?",
];

export default function SiteVisit() {
  const [room, setRoom] = useState(0);
  const [lists, setLists] = useState({});
  const checks = [
    ["Sightline", sightlines[room]],
    ["Light", "Does glare obscure the screen at peak hours?"],
    ["Fit", "Is there power and wall space for a 32-inch vertical screen?"],
    ["Permission", "Who approves the location, content and photos?"],
  ];
  const checked = lists[room] || [];
  const summary = ["String Theory / Venue walk", venues[room].name, ...checks.map(([title, note], i) =>
    (checked.includes(i) ? "[Reviewed] " : "[To review] ") + title + "\n" + note),
    "Planning notes only. No location or installation has been approved."].join("\n\n");
  return (
    <section id="visit" className="site-visit">
      <div>
        <p className="folio" role="status">{venues[room].name} / {checked.length} of 4 reviewed</p>
        <h2>Screen checklist.</h2>
        <div className="site-choices" role="group" aria-label="Venue type">
          {venues.map(({ name }, i) => <button key={name} onClick={() => setRoom(i)} aria-pressed={i === room}>{name}</button>)}
        </div>
        <Perspective key={room} venue={venues[room]} creative={{ ...sample, index: room }} />
        <div className="visit-caption">
          <small>Example placement</small>
          <a className="ink-link" href={"/?venue=" + venues[room].id + "#preview"}>Try your ad <Arrow /></a>
        </div>
      </div>
      <div>
        {checks.map(([title, note], i) => (
          <label key={title}>
            <input type="checkbox" checked={checked.includes(i)}
              onChange={e=>setLists({...lists,[room]:e.target.checked?[...checked,i]:checked.filter(item=>item!==i)})} />
            <span><strong>{title}</strong>{note}</span>
          </label>
        ))}
        <a className="ink-link" download={"String-Theory-" + venues[room].id + "-walk.txt"}
          href={"data:text/plain;charset=utf-8," + encodeURIComponent(summary)}>Save checklist <Arrow>↓</Arrow></a>
        <small>Your notes stay on this device. Nothing is submitted.</small>
      </div>
    </section>
  );
}
