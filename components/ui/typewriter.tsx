"use client";

import { useState, useEffect } from "react";

interface TypewriterWordProps {
  // The current target word. When this prop changes, the component
  // deletes the current text and types the new word.
  word: string;
  typingSpeed?: number;   // ms per character while typing
  deletingSpeed?: number; // ms per character while deleting
  className?: string;
  showCursor?: boolean;
}

// A single typewriter that animates when its `word` prop changes.
// Use this when you want to control the cycling externally (e.g. synced with another typewriter).
export function TypewriterWord({
  word,
  typingSpeed = 70,
  deletingSpeed = 35,
  className,
  showCursor = true,
}: TypewriterWordProps) {
  const [displayed, setDisplayed] = useState("");
  const [target, setTarget] = useState(word);
  const [deleting, setDeleting] = useState(false);

  // When the word prop changes — start deleting
  useEffect(() => {
    if (word !== target) {
      setDeleting(true);
      setTarget(word);
    }
  }, [word, target]);

  // Drive the character-by-character animation
  useEffect(() => {
    if (deleting) {
      if (displayed.length > 0) {
        const t = setTimeout(
          () => setDisplayed((d) => d.slice(0, -1)),
          deletingSpeed
        );
        return () => clearTimeout(t);
      }
      setDeleting(false); // deletion done — start typing
    } else {
      if (displayed.length < target.length) {
        const t = setTimeout(
          () => setDisplayed(target.slice(0, displayed.length + 1)),
          typingSpeed
        );
        return () => clearTimeout(t);
      }
    }
  }, [displayed, deleting, target, typingSpeed, deletingSpeed]);

  return (
    <span className={className}>
      {displayed}
      {showCursor && <span className="cursor" aria-hidden="true" />}
    </span>
  );
}

// ─── Standalone self-cycling typewriter ─────────────────────────────────────
// Use this when you want a single typewriter that manages its own cycling.
// e.g. <Typewriter words={["hello", "world"]} />

interface TypewriterProps {
  words: string[];
  typingSpeed?: number;
  deletingSpeed?: number;
  pauseDuration?: number; // how long to hold the word before deleting
  className?: string;
  showCursor?: boolean;
}

export function Typewriter({
  words,
  typingSpeed = 70,
  deletingSpeed = 35,
  pauseDuration = 1500,
  className,
  showCursor = true,
}: TypewriterProps) {
  const [index, setIndex] = useState(0);
  const [displayed, setDisplayed] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return; // wait for pause timeout (handled below)

    const word = words[index];

    if (!deleting) {
      if (displayed.length < word.length) {
        const t = setTimeout(
          () => setDisplayed(word.slice(0, displayed.length + 1)),
          typingSpeed
        );
        return () => clearTimeout(t);
      }
      // Finished typing — pause before deleting
      setPaused(true);
      const t = setTimeout(() => {
        setPaused(false);
        setDeleting(true);
      }, pauseDuration);
      return () => clearTimeout(t);
    }

    if (deleting) {
      if (displayed.length > 0) {
        const t = setTimeout(
          () => setDisplayed((d) => d.slice(0, -1)),
          deletingSpeed
        );
        return () => clearTimeout(t);
      }
      // Finished deleting — move to next word
      setDeleting(false);
      setIndex((i) => (i + 1) % words.length);
    }
  }, [displayed, deleting, paused, index, words, typingSpeed, deletingSpeed, pauseDuration]);

  return (
    <span className={className}>
      {displayed}
      {showCursor && <span className="cursor" aria-hidden="true" />}
    </span>
  );
}
