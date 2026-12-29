"use client";
import { useState } from "react";
import { Arrow } from "../room";
import { Perspective } from "../perspective";
import { venues, sample } from "../venues";

const sightlines = [
  "Sit where customers finish their drinks. Can you see the screen without turning away from the table?",
  "Stand by the rest area. Is the screen visible between sets without competing with a mirror or a trainer?",
  "Look down the aisle from the shelf. Is the message visible before the shopper passes the product?",
  "Stand at a gathering spot between classes. Can friends see the screen without blocking a walkway?",
];

export default function SiteVisit() {
  const [room, setRoom] = useState(0);
  const [lists, setLists] = useState({});
  const checks = [
    ["Sightline", sightlines[room]],
    ["Light", "Revisit the spot at the busiest hour. Could window reflections obscure a portrait display?"],
    ["Fit", "Picture a 32-inch screen mounted vertically. Check wall space, power access and sightlines to signs."],
    ["Permission", "Identify who can approve the location, screen content and any placement photos."],
  ];
  const checked = lists[room] || [];
  const summary = ["String Theory / Venue walk", venues[room].name, ...checks.map(([title, note], i) =>
    (checked.includes(i) ? "[Reviewed] " : "[To review] ") + title + "\n" + note),
    "Planning notes only. No location or installation has been approved."].join("\n\n");
  return (
    <section id="visit" className="site-visit">
      <div>
        <p className="folio">On site / {checked.length} of 4 reviewed</p>
        <h2>Take a seat.<br /><em>Look around.</em></h2>
        <div className="site-choices" role="group" aria-label="Venue type">
          {venues.map(({ name }, i) => <button key={name} onClick={() => setRoom(i)} aria-pressed={i === room}>{name}</button>)}
        </div>
        <Perspective key={room} venue={venues[room]} creative={{ ...sample, index: room }} />
        <small>Example placement · Check the view in your own space.</small>
      </div>
      <div>
        <p>Tick each item as you review it. Save the checklist to discuss with your team.</p>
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
