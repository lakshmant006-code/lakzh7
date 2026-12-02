import React, { useEffect } from "react";
import { initUiSounds } from "../../utils/uiSounds";
import "./SoundToggle.css";

/** Starts the hover and press sounds, and shows a plain up-arrow (no frame) in the bottom-left corner that scrolls back to the top. */
const SoundToggle = () => {
  useEffect(() => initUiSounds(), []);

  return (
    <button
      type="button"
      className="sound-toggle"
      aria-label="Back to top"
      title="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 20V5M5.5 11.5L12 5l6.5 6.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
};

export default SoundToggle;
