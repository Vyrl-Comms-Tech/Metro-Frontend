import { useEffect, useState } from "react";
import "../styles/LoadingAnimation.css";
import { enhancedLogoPaths } from "../data/enhancedLogoPaths";

const digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0];

export default function LoadingAnimationPage({ overlay = false, onComplete }) {
  const [sweeping, setSweeping] = useState(false);
  const [uncovered, setUncovered] = useState(false);

  useEffect(() => {
    if (!overlay) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sweepTimer = reducedMotion ? null : window.setTimeout(() => setSweeping(true), 3800);
    const uncoverTimer = reducedMotion ? null : window.setTimeout(() => setUncovered(true), 4600);
    const completeTimer = window.setTimeout(() => onComplete?.(), reducedMotion ? 0 : 5450);

    return () => {
      window.clearTimeout(sweepTimer);
      window.clearTimeout(uncoverTimer);
      window.clearTimeout(completeTimer);
      document.body.style.overflow = previousOverflow;
    };
  }, [overlay, onComplete]);

  return (
    <>
    <main className={`loading-page${overlay ? " loading-page--overlay" : ""}${uncovered ? " loading-page--uncovered" : ""}`}>
      <div className="loading-page__logo-wrap">
        <svg
          className="loading-page__logo"
          viewBox="0 0 1746 836"
          role="img"
          aria-label="Metro Jewellers Dubai"
        >
          <g className="loading-page__outline">
            {enhancedLogoPaths.map((d, index) => (
              <path key={index} d={d} pathLength="1" />
            ))}
          </g>
          <image
            className="loading-page__filled-logo"
            href="/metro-enhanced-logo.png"
            width="1746"
            height="836"
          />
        </svg>
      </div>
      <div
        className="loading-page__counter"
        role="img"
        aria-label="Loading from 0 to 100 percent"
      >
        <div className="loading-page__mask loading-page__mask--hundred">
          <div className="loading-page__number loading-page__number--hundred">
            <span>0</span>
            <span>1</span>
          </div>
        </div>
        <div className="loading-page__mask">
          <div className="loading-page__number loading-page__number--decimal">
            {digits.map((digit, index) => (
              <span key={index}>{digit}</span>
            ))}
          </div>
        </div>
        <div className="loading-page__mask">
          <div className="loading-page__number loading-page__number--unit">
            {digits.map((digit, index) => (
              <span key={index}>{digit}</span>
            ))}
          </div>
        </div>
      </div>
    </main>
    {overlay && sweeping && <div className="loading-page__green-sweep" aria-hidden="true" />}
    </>
  );
}
