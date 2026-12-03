import React, { useEffect } from "react";
import { initUiSounds } from "../../utils/uiSounds";
import "./SoundToggle.css";

/** Starts the hover and press sounds, and shows nothing (the corner button is gone). */
const SoundToggle = () => {
  useEffect(() => initUiSounds(), []);

  return null;
};

export default SoundToggle;
