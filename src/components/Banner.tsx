import type { CSSProperties } from "react";
import ship from "../assets/ship.png";

type Props = { progress: number; lost: boolean };

/** The ship moves towards the planet with every guess and only lands on a win. */
const Banner = ({ progress, lost }: Props) => (
  <div className="banner" aria-hidden="true">
    <img
      alt=""
      className={lost ? "ship lost" : "ship"}
      src={ship}
      style={{ "--progress": progress } as CSSProperties}
    />
  </div>
);

export default Banner;
