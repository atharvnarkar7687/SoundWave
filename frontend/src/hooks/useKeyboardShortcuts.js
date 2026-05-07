import { useEffect } from "react";

export function useKeyboardShortcuts({ togglePlay, next, previous, seekBy, setVolumeRelative }) {
  useEffect(() => {
    function onKeyDown(event) {
      const tag = event.target.tagName.toLowerCase();
      if (tag === "input" || tag === "textarea" || event.target.isContentEditable) return;

      if (event.code === "Space") {
        event.preventDefault();
        togglePlay();
      }
      if (event.code === "ArrowRight") seekBy(10);
      if (event.code === "ArrowLeft") seekBy(-10);
      if (event.code === "ArrowUp") {
        event.preventDefault();
        setVolumeRelative(0.05);
      }
      if (event.code === "ArrowDown") {
        event.preventDefault();
        setVolumeRelative(-0.05);
      }
      if (event.key.toLowerCase() === "n") next();
      if (event.key.toLowerCase() === "p") previous();
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [togglePlay, next, previous, seekBy, setVolumeRelative]);
}
