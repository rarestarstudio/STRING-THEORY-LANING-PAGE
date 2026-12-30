"use client";

import { useEffect, useRef, useState } from "react";
import Reel from "./reel";
import { flyPoster, viewSwipe } from "./gesture";
import { SectionNavigation } from "./chapters";
import { Perspective } from "./perspective";
import { Network } from "./network";
import { Still } from "./still";
import { ContextTest } from "./context";
import { Finale } from "./finale";
import Walkthrough from "./walkthrough";
import Report from "./report";
import { CampaignLink, Icon } from "./shared";
import { Room, Ad, Arrow, Logo } from "./room";
import { sample, venues, copyIdea } from "./venues";

function checkMedia(kind, url) {
  return new Promise((resolve, reject) => {
    const node = document.createElement(kind === "video" ? "video" : "img");
    const ready = kind === "video" ? "loadeddata" : "load";
    const timeout = setTimeout(() => finish(reject), 6500);
    function finish(callback, value) {
      clearTimeout(timeout);
      node.removeEventListener(ready, loaded);
      node.removeEventListener("error", failed);
      node.removeAttribute("src");
      if (kind === "video") node.load();
      callback(value);
    }
    function loaded() {
      if (kind !== "video") return finish(resolve, {});
      const canvas = document.createElement("canvas");
      const scale = Math.min(
        1,
        640 / Math.max(node.videoWidth, node.videoHeight),
      );
      canvas.width = Math.max(1, Math.round(node.videoWidth * scale));
      canvas.height = Math.max(1, Math.round(node.videoHeight * scale));
      canvas
        .getContext("2d")
        .drawImage(node, 0, 0, canvas.width, canvas.height);
      finish(resolve, {
        duration: node.duration,
        poster: canvas.toDataURL("image/jpeg", 0.85),
      });
    }
    function failed() {
      finish(reject);
    }
    node.addEventListener(ready, loaded);
    node.addEventListener("error", failed);
    if (kind === "video") {
      node.preload = "auto";
      node.muted = true;
      node.playsInline = true;
    }
    node.src = url;
  });
}

function VenueButtons({ venue, choose }) {
  return (
    <div className="venue-buttons" role="group" aria-label="Preview venue">
      {venues.map((place, index) => (
        <button
          type="button"
          key={place.id}
          aria-pressed={venue === index}
          onClick={() => choose(index)}
        >
          {place.name}
        </button>
      ))}
    </div>
  );
}

export default function Experience() {
  const [creative, setCreative] = useState(sample);
  const [tool, setTool] = useState("Samples");
  const [brand, setBrand] = useState("");
  const [tone, setTone] = useState("Blue");
  const [venue, setVenue] = useState(0);
  const [alternate, setAlternate] = useState(true);
  // Carry only a known venue key across pages. Files and draft text stay local.
  useEffect(() => {
    const key = new URLSearchParams(window.location.search).get("venue");
    const index = venues.findIndex((place) => place.id === key);
    if (index < 0) return;
    setVenue(index);
    setCreative({ ...sample, index });
  }, []);
  const Shot = alternate ? Perspective : Room;
  const changeView = (
    <button
      type="button"
      className="camera-switch"
      aria-label="Switch view"
      title={"Switch " + venues[venue].name + " view"}
      aria-pressed={alternate}
      onClick={() => setAlternate(!alternate)}
    >
      <svg
        width="19"
        height="19"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M4 7.5A9 9 0 0 1 20.3 9M20 4v5h-5 M20 16.5A9 9 0 0 1 3.7 15M4 20v-5h5" />
        <circle cx="12" cy="12" r="2.5" />
      </svg>
      Switch view
    </button>
  );

  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const studio = useRef(null);
  const touchStart = useRef(null);
  const [drop, setDrop] = useState(false);
  const [teaser, setTeaser] = useState(null);
  const visibleCreative =
    teaser == null ? creative : { ...sample, index: teaser };
  const [mediaStatus, setMediaStatus] = useState(
    "Your file stays on your device.",
  );
  const [open, setOpen] = useState(false);
  const dialog = useRef(null);
  const watch = useRef(null);
  const opener = useRef(null);
  function openTheater(event) {
    opener.current = event.currentTarget;
    dialog.current.showModal();
    setOpen(true);
  }

  const uploadVersion = useRef(0);
  const activeVenue = venues[venue];
  const shotContext = alternate
    ? ["With friends", "Between sets", "In the aisle", "After class"][venue]
    : activeVenue.context;
  const shotTime = alternate
    ? ["19:46", "09:30", "12:25", "16:15"][venue]
    : activeVenue.moment;

  useEffect(() => {
    if (creative?.local) return () => URL.revokeObjectURL(creative.url);
  }, [creative]);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    observer.observe(studio.current);
    return () => observer.disconnect();
  }, []);

  function choose(index) {
    setVenue(index);
  }

  function upload(event) {
    const file = event.target.files[0];
    event.target.value = "";
    addFile(file);
  }
  async function addFile(file) {
    if (!file) return;
    setTool("Upload");
    setTeaser(null);
    const version = ++uploadVersion.current;
    const kind = file.type.startsWith("image/")
      ? "image"
      : file.type.startsWith("video/")
        ? "video"
        : null;
    if (!kind) return setMediaStatus("Choose an image or video.");
    if (file.size > 40 * 1024 * 1024)
      return setMediaStatus("Choose a file up to 40 MB.");
    const url = URL.createObjectURL(file);
    setMediaStatus("Checking your creative…");
    try {
      const { duration, poster } = await checkMedia(kind, url);
      if (version !== uploadVersion.current) return URL.revokeObjectURL(url);
      if (
        kind === "video" &&
        (!Number.isFinite(duration) || duration > 10 || duration <= 0)
      ) {
        URL.revokeObjectURL(url);
        return setMediaStatus("Choose a video up to 10 seconds long.");
      }
      setBrand("");
      setPaused(window.matchMedia("(prefers-reduced-motion: reduce)").matches);

      setCreative({
        url,
        kind,
        poster,
        duration,
        name: file.name,
        local: true,
      });
      setMediaStatus("On this device only.");
      if (studio.current?.getBoundingClientRect().top < -50)
        studio.current.scrollIntoView({ block: "nearest" });
    } catch {
      URL.revokeObjectURL(url);
      if (version === uploadVersion.current)
        setMediaStatus(
          "This browser couldn’t open that file. Try JPG, PNG, WebP, MP4 or WebM.",
        );
    }
  }

  function changeCreative(next) {
    setTeaser(null);
    uploadVersion.current += 1;
    setBrand("");
    setCreative(next);

    setMediaStatus(
      next ? "Your preview stays on this device." : "Creative cleared.",
    );
  }

  function makeSample(value, colour) {
    uploadVersion.current += 1;
    setTeaser(null);
    setBrand(value);
    setTone(colour);
    const label = value.trim();
    setCreative(
      label
        ? {
            kind: "brand",
            brand: label,
            tone: colour,
            name: label + " · " + colour + " sample",
          }
        : sample,
    );
    setMediaStatus(
      label
        ? "On this device only."
        : "Sample creative ready.",
    );
  }

  function afterClose() {
    setOpen(false);
    (opener.current ?? watch.current)?.focus({ preventScroll: true });
  }
  function preset(i, button) {
    setTool("Samples");
    flyPoster(button, studio.current?.querySelector(".screen"));
    changeCreative({
      ...sample,
      index: i,
      name: venues[i].campaign + " · sample",
    });
  }
  const playbackControl = creative?.kind === "video" && (
    <button
      type="button"
      className="text-button"
      onClick={() => setPaused(!paused)}
    >
      {paused ? "Play video" : "Pause video"}
    </button>
  );

  function showPlacement(where, product = where, sideView = false) {
    setAlternate(sideView);
    choose(where);
    if (!creative || creative.kind === "sample") preset(product);
  }
  return (
    <>
      <a className="skip" href="#preview">
        Skip to preview
      </a>
      <SectionNavigation />
      <main>
        <Reel onTry={showPlacement} />
        <ContextTest onTry={showPlacement} />
        <Network onTry={showPlacement} />
        <section
          id="preview"
          tabIndex={-1}
          className="preview"
          aria-labelledby="studio-title"
        >
          <div
            className="wrap lab"
            data-dragging={drop}
            onDragOver={(e) => {
              if (
                e.dataTransfer.types.includes("Files") ||
                e.dataTransfer.types.includes("application/x-string-theory")
              ) {
                e.preventDefault();
                e.dataTransfer.dropEffect = "copy";
                setDrop(true);
              }
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setDrop(false);
            }}
            onDrop={(e) => {
              e.preventDefault();
              setDrop(false);
              const index = e.dataTransfer.getData(
                "application/x-string-theory",
              );
              if (e.dataTransfer.files.length) addFile(e.dataTransfer.files[0]);
              else if (/^[0-3]$/.test(index)) preset(Number(index));
            }}
          >
            <div className="lead">
              <h2 id="studio-title">See your ad here.</h2>
            </div>
            <div className="preview-figure">
              <div
                className="monitor"
                ref={studio}
                {...viewSwipe(touchStart, choose, venue)}
              >
                {drop && (
                  <div className="drop-layer">
                    <Icon name="upload" size={32} />
                    Drop to preview
                  </div>
                )}
                <Shot
                  venue={activeVenue}
                  key={creative?.kind === "video" ? "video" : venue}
                  creative={visibleCreative}
                  play={visible && !open && !paused}
                />
                <div className="view-label" key={venue + "-" + alternate}>
                  <small>
                    Concept placement
                  </small>
                  <strong>{activeVenue.name}</strong>
                  <span>
                    {shotContext} · {shotTime}
                  </span>
                </div>
                <div className="view-actions">
                  <button
                    className="round expand"
                    type="button"
                    aria-label="Full screen"
                    title="Full screen"
                    ref={watch}
                    onClick={openTheater}
                    disabled={!creative}
                  >
                    <Icon name="expand" />
                  </button>
                  {changeView}
                </div>
                {playbackControl}
              </div>
              <VenueButtons venue={venue} choose={choose} />
              <div className="cue" aria-live="polite" aria-atomic="true">
                <div>
                  <em key={copyIdea(visibleCreative, venue)}>
                    {copyIdea(visibleCreative, venue)}
                  </em>
                </div>
              </div>
            </div>
            <div className="editor">
              <div className="creative-tools" role="group" aria-label="Choose creative">
                {["Samples", "Your brand", "Upload"].map(option => (
                  <button type="button" key={option} aria-pressed={tool === option}
                    onClick={() => {
                      setTeaser(null);
                      setTool(option);
                    }}>
                    {option}
                  </button>
                ))}
              </div>
              <div className="creative-panel">
                <div className="brand-entry" hidden={tool !== "Your brand"}>
                  <label htmlFor="brand-text">Brand name</label>
                  <div className="brand-tools">
                    <input
                      id="brand-text"
                      autoComplete="organization"
                      placeholder="Enter a name"
                      maxLength={24}
                      enterKeyHint="go"
                      onKeyDown={(e) => {
                        if (
                          e.key === "Enter" &&
                          brand.trim() &&
                          !e.nativeEvent.isComposing
                        ) {
                          e.preventDefault();
                          openTheater(e);
                        }
                      }}
                      value={brand}
                      onChange={(e) => makeSample(e.target.value, tone)}
                    />
                    <div className="tones" role="group" aria-label="Brand colour">
                      {["Blue", "Plum", "Lime"].map((c) => (
                        <button
                          type="button"
                          key={c}
                          aria-pressed={tone === c}
                          data-tone={c}
                          aria-label={c}
                          disabled={!brand.trim()}
                          onClick={() => makeSample(brand, c)}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <div
                  className="posters" hidden={tool !== "Samples"}
                  role="group"
                  aria-label="Campaign samples"
                >
                  {venues.map((v, i) => (
                    <button
                      key={i}
                      type="button"
                      aria-label={v.campaign}
                      aria-pressed={
                        creative?.kind === "sample" && creative.index === i
                      }
                      draggable
                      onPointerMove={(e) => {
                        if (
                          e.pointerType === "mouse" &&
                          !e.buttons &&
                          (e.movementX || e.movementY) &&
                          creative?.kind === "sample"
                        )
                          setTeaser(i);
                      }}
                      onPointerLeave={() => setTeaser(null)}
                      onFocus={() => { if (creative?.kind === "sample") setTeaser(i); }}
                      onBlur={() => setTeaser(null)}
                      onDragStart={(e) => {
                        e.dataTransfer.effectAllowed = "copy";
                        e.dataTransfer.setData(
                          "application/x-string-theory",
                          String(i),
                        );
                        setTeaser(null);
                      }}
                      onDragEnd={() => setDrop(false)}
                      onClick={(event) => preset(i, event.currentTarget)}
                    >
                      <Ad index={i} />
                      <i aria-hidden="true">
                        <Icon name="tick" size={14} />
                      </i>
                    </button>
                  ))}
                </div>
                <div className="file-row" hidden={tool !== "Upload"}>
                  <label className="file-drop">
                    <Icon name="upload" size={20} />
                    <span>
                      {creative?.local ? "Replace file" : "Choose a file"}
                    </span>
                    <input
                      type="file"
                      accept="image/*,video/*"
                      onChange={upload}
                    />
                  </label>
                  <small>
                    Image or video up to 10s
                    <br />
                    9:16 ideal · 40 MB max
                  </small>
                </div>
              </div>
              <div className="status-line">
                <span className="media-status" role="status">
                  {creative?.local && <strong>{creative.name} · </strong>}
                  {tool === "Upload" || creative?.local || !creative
                    ? mediaStatus
                    : tool === "Your brand" && !brand ? "Type to preview"
                    : creative.kind === "brand" ? creative.brand : venues[visibleCreative.index].campaign}
                </span>
                <button
                  className="clear"
                  type="button"
                  onClick={() => { changeCreative(null); setTool("Samples"); }}
                  disabled={!creative}
                >
                  Clear
                </button>
              </div>
              <CampaignLink />
              <a href="#how" className="see-steps">
                How it works <Arrow>↓</Arrow>
              </a>
            </div>
          </div>
        </section>
        <dialog
          ref={dialog}
          className="theater"
          aria-labelledby="theater-title"
          onClose={afterClose}
          onClick={(e) => {
            if (e.target === e.currentTarget) dialog.current.close();
          }}
        >
          <div className="theater-inner">
            <div className="theater-bar">
              <div className="cinema-brand">
                <Logo />
              </div>
              <h2 id="theater-title">
                {activeVenue.name} · {shotContext}
              </h2>
              <button
                autoFocus
                type="button"
                className="round"
                aria-label="Close"
                onClick={() => dialog.current.close()}
              >
                <Arrow>×</Arrow>
              </button>
            </div>
            {open && (
              <div
                className="theater-stage"
                {...viewSwipe(touchStart, choose, venue)}
              >
                <Shot venue={activeVenue} creative={creative} play={!paused} />
                {changeView}
              </div>
            )}
            <div className="theater-bar">
              <VenueButtons venue={venue} choose={choose} />
              {playbackControl}
              <CampaignLink />
            </div>
          </div>
        </dialog>
        <Walkthrough
          key={[
            venue,
            alternate,
            creative?.kind,
            creative?.index,
            creative?.url,
          ].join("-")}
          venue={venue}
          creative={creative}
          alternate={alternate}
        />
        <Report />
        <section className="terrace" id="campaign" aria-labelledby="campaign-title">
          <Still name="day-terrace" width={1881} height={836} small={1170}
            sizes="(max-width: 760px) 151vw, 100vw" alt="A student in a cobalt hoodie walking into the afternoon sun." />
          <div>
            <h2 id="campaign-title">Where will they<br /><em>see your ad?</em></h2>
            <CampaignLink />
          </div>
        </section>
      </main>
      <Finale />
    </>
  );
}
