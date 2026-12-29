import { url } from "./venues";

export function Preloader() {
  return (
    <div className="intro-loader" aria-hidden="true">
      <div
        className="intro-loader-wordmark"
        style={{ "--intro-logo": 'url("' + url("/brand/wordmark.svg") + '")' }}
      >
        <img
          src={url("/brand/wordmark-outline.svg")}
          width="1524"
          height="432"
          alt=""
        />
        <div className="intro-loader-mask">
          <div className="intro-loader-water">
            <div className="intro-loader-wave" />
            <div className="intro-loader-wave" />
          </div>
        </div>
      </div>
    </div>
  );
}

export const startPreloader =
  'if (location.pathname === "/" && !matchMedia("(prefers-reduced-motion: reduce)").matches && !location.hash) document.documentElement.classList.add("with-intro")';
