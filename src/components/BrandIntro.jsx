import { useEffect, useRef, useState } from "react";
import logo from "../assets/images/logoInverted.png";
import "./BrandIntro.css";

// The SVGator template reaches its final logo at 6.5 seconds.
const ANIMATION_DURATION = 6800;

function BrandIntro({ onComplete }) {
  const [showAnimation, setShowAnimation] = useState(false);
  const [ready, setReady] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [visible, setVisible] = useState(true);
  const timers = useRef([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(false);
      return undefined;
    }

    timers.current.push(window.setTimeout(() => setShowAnimation(true), 500));
    // Always release the homepage, even if the SVG or its player fails to load.
    timers.current.push(window.setTimeout(() => setVisible(false), 10000));
    const activeTimers = timers.current;
    return () => activeTimers.forEach(window.clearTimeout);
  }, []);

  useEffect(() => {
    if (!visible) onComplete();
  }, [visible, onComplete]);

  const finish = () => {
    setLeaving(true);
    timers.current.push(window.setTimeout(() => setVisible(false), 300));
  };

  const handleAnimationLoad = () => {
    if (ready) return;
    setReady(true);
    timers.current.push(window.setTimeout(finish, ANIMATION_DURATION));
  };

  if (!visible) return null;

  return (
    <section
      className={`brand-intro${leaving ? " brand-intro--leaving" : ""}`}
      aria-label="RECursion introduction"
    >
      <button className="brand-intro__skip" type="button" onClick={finish}>
        Skip intro
      </button>
      <img
        className={`brand-intro__initial-logo${
          ready ? " brand-intro__initial-logo--hidden" : ""
        }`}
        src={logo}
        alt=""
      />
      {showAnimation && (
        <iframe
          className="brand-intro__animation"
          title=""
          aria-hidden="true"
          tabIndex="-1"
          sandbox="allow-scripts allow-same-origin"
          src={`${process.env.PUBLIC_URL}/animation/recursion-intro.svg`}
          onLoad={handleAnimationLoad}
        />
      )}
    </section>
  );
}

export default BrandIntro;
