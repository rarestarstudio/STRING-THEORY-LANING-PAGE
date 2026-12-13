import { url } from "./venues";

export function Signet() {
  return (
    <i aria-hidden="true" className="signet">
      <img width={390} height={61} src={url("/brand/lockup.png")} alt="" />
    </i>
  );
}
