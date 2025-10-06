"use client";

import React, { useEffect, useRef, useState } from "react";

type CellState = "empty" | "filled" | "absent" | "present" | "correct";

const WORDS = ["DEVOP", "CODER", "REACT", "PRISM" , "MARSA"];
const TARGET = "MARSA";

function computeColors(guess: string, target: string): CellState[] {
  const res: CellState[] = Array(5).fill("absent");
  const targetArr = target.split("");
  const used: boolean[] = Array(5).fill(false);

  // First pass: mark correct positions
  for (let i = 0; i < 5; i++) {
    if (guess[i] === targetArr[i]) {
      res[i] = "correct";
      used[i] = true;
    }
  }

  // Second pass: mark present (wrong position), taking care with duplicates
  for (let i = 0; i < 5; i++) {
    if (res[i] === "correct") continue;
    for (let j = 0; j < 5; j++) {
      if (!used[j] && guess[i] === targetArr[j]) {
        res[i] = "present";
        used[j] = true;
        break;
      }
    }
  }

  // Remaining entries stay as 'absent'
  return res;
}

export default function DoodleWordleHero({
  className = "",
}: {
  className?: string;
}) {
  // single-row letters and states
  const [letters, setLetters] = useState<string[]>(Array(5).fill(""));
  const [cellStates, setCellStates] = useState<CellState[]>(
    Array(5).fill("empty")
  );

  // store timer ids so we can clear on unmount
  const timeoutsRef = useRef<number[]>([]);

  useEffect(() => {
    const letterDelay = 140; // ms between letters
    const revealDelay = 400; // ms after reveal before resetting (for non-final words)
    let delay = 500; // initial delay before the first letter

    // schedule animations for each word sequentially
    for (let w = 0; w < WORDS.length; w++) {
      const word = WORDS[w];
      const isLast = w === WORDS.length - 1;

      // reveal letters one by one
      for (let i = 0; i < 5; i++) {
        const t = window.setTimeout(() => {
          setLetters((prev) => {
            const copy = [...prev];
            copy[i] = word[i];
            return copy;
          });
          setCellStates((prev) => {
            const copy = [...prev];
            copy[i] = "filled";
            return copy;
          });
        }, delay + i * letterDelay);
        timeoutsRef.current.push(t as unknown as number);
      }

      // reveal colors after all letters are shown
      const revealAt = delay + 5 * letterDelay + 220;
      const tReveal = window.setTimeout(() => {
        const colors = computeColors(word, TARGET);
        setCellStates(colors);
      }, revealAt);
      timeoutsRef.current.push(tReveal as unknown as number);

      if (!isLast) {
        // reset after a short pause so the next word can play
        const resetAt = revealAt + revealDelay;
        const tReset = window.setTimeout(() => {
          setLetters(Array(5).fill(""));
          setCellStates(Array(5).fill("empty"));
        }, resetAt);
        timeoutsRef.current.push(tReset as unknown as number);

        // next word should start a bit after reset
        delay = resetAt + 100;
      } else {
        // final word: do NOT reset — animation should freeze on the final reveal
      }
    }

    // cleanup on unmount
    return () => {
      timeoutsRef.current.forEach((id) => clearTimeout(id));
      timeoutsRef.current = [];
    };
  }, []);

  const cellClass = (state: CellState) => {
    const base =
      "w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center text-xl sm:text-2xl font-bold rounded-md border-2 transition-all duration-300";
    switch (state) {
      case "empty":
        return `${base} bg-[#121213] border-[#3a3a3c] text-white`;
      case "filled":
        return `${base} bg-[#121213] border-[#3a3a3c] text-white`;
      case "absent":
        return `${base} bg-[#3a3a3c] border-[#3a3a3c] text-white`;
      case "present":
        return `${base} bg-yellow-500 border-yellow-600 text-white`;
      case "correct":
        return `${base} bg-pink-500 border-pink-600 text-white`;
      default:
        return base;
    }
  };

  return (
    <section
      className={`w-full flex items-center justify-center p-6 ${className}`}
    >
      <div className="max-w-2xl w-full flex flex-col items-center">
        <div className="grid gap-3">
          {/* single row */}
          <div className="flex gap-3 justify-center">
            {letters.map((ch, idx) => {
              const state = cellStates[idx] || "empty";
              return (
                <div key={idx} className={cellClass(state)} aria-hidden>
                  <span className="inline-block leading-none">{ch}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
