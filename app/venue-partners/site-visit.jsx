"use client";
import { useState } from "react";
import { Arrow } from "../room";
import { Perspective } from "../perspective";
import { venues, sample } from "../venues";

const sightlines = [
  "Can diners see the screen from their tables?",
  "Can people see the screen while resting between sets?",
  "Can shoppers see the screen as they approach the shelf?",
  "Can students see the screen without blocking the walkway?",
];

export default function SiteVisit() {
  const [room, setRoom] = useState(0);
  const [lists, setLists] = useState({});
  const checks = [
    ["Sightline", sightlines[room]],
    ["Light", "Can visitors read the screen in bright light?"],
    ["Fit", "Is there a power socket and space for a 32-inch vertical screen?"],
    ["Permission", "Who can approve the screen location, ads and photos?"],
  ];
  const checked = lists[room] || [];
  const summary = ["String Theory / Screen checklist", venues[room].name, ...checks.map(([title, note], i) =>
    (checked.includes(i) ? "[Reviewed] " : "[To review] ") + title + "\n" + note),
    "This checklist does not approve a location or an installation."].join("\n\n");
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
          <small>Example screen</small>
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
        <small>Save a copy to keep your notes. Nothing is sent to us.</small>
      </div>
    </section>
  );
}
