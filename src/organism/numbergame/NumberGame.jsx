import React, { useEffect, useRef, useState } from "react";
import "./NumberGame.css";

const TARGET = 20;
const KEY_NUMBERS = [2, 5, 8, 11, 14, 17, 20];
const NUMBERS = Array.from({ length: TARGET + 1 }, (_, index) => index);

function chooseBotStep(current) {
  const keyNumber = KEY_NUMBERS.find(
    (number) => number > current && number <= current + 2
  );
  if (keyNumber) {
    return keyNumber - current;
  }
  return Math.min(2, TARGET - current);
}

function applyMove(owners, from, to, owner) {
  const nextOwners = [...owners];
  const firstLit = from === 0 && owner === "player" ? 0 : from + 1;
  for (let number = firstLit; number <= to; number += 1) {
    nextOwners[number] = owner;
  }
  return nextOwners;
}

export default function NumberGame() {
  const [current, setCurrent] = useState(0);
  const [owners, setOwners] = useState(() => Array(TARGET + 1).fill(null));
  const [turn, setTurn] = useState("player");
  const [winner, setWinner] = useState(null);
  const [overlayVisible, setOverlayVisible] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (turn !== "bot" || winner) {
      return undefined;
    }
    timerRef.current = setTimeout(() => {
      const step = chooseBotStep(current);
      const next = Math.min(TARGET, current + step);
      setOwners((previous) => applyMove(previous, current, next, "bot"));
      setCurrent(next);
      if (next === TARGET) {
        setWinner("bot");
        setOverlayVisible(true);
      } else {
        setTurn("player");
      }
    }, 1000);
    return () => clearTimeout(timerRef.current);
  }, [current, turn, winner]);

  const movePlayer = (step) => {
    if (turn !== "player" || winner) {
      return;
    }
    const next = Math.min(TARGET, current + step);
    setOwners((previous) => applyMove(previous, current, next, "player"));
    setCurrent(next);
    if (next === TARGET) {
      setWinner("player");
      setOverlayVisible(true);
    } else {
      setTurn("bot");
    }
  };

  const resetGame = () => {
    clearTimeout(timerRef.current);
    setCurrent(0);
    setOwners(Array(TARGET + 1).fill(null));
    setTurn("player");
    setWinner(null);
    setOverlayVisible(false);
  };

  const statusText = winner
    ? winner === "player"
      ? "Kamu mencapai 20."
      : "Bot mencapai 20."
    : turn === "bot"
      ? "Bot sedang mikir..."
      : current === 0
        ? "Kamu mulai duluan. Pilih +1 atau +2."
        : "Giliranmu. Pilih +1 atau +2.";

  return (
    <section className="number-game" aria-label="Kejar Angka 20">
      <div className="number-game__heading">
        <div>
          <h2 className="number-game__title">Kejar Angka 20</h2>
          <p className="number-game__rules">
            Gantian tambah 1 atau 2. Yang mencapai 20 menang.
          </p>
        </div>
        <div className="number-game__legend" aria-hidden="true">
          <span className="number-game__legend-item number-game__legend-item--player">
            Kamu
          </span>
          <span className="number-game__legend-item number-game__legend-item--bot">
            Bot
          </span>
        </div>
      </div>

      <div className="number-game__track" aria-label={`Angka sekarang ${current} dari 20`}>
        {NUMBERS.map((number) => {
          const owner = owners[number];
          const classes = [
            "number-game__circle",
            owner ? `number-game__circle--${owner}` : "",
            number === current ? "number-game__circle--current" : "",
          ]
            .filter(Boolean)
            .join(" ");
          return (
            <span key={number} className={classes}>
              {number}
            </span>
          );
        })}
      </div>

      <div className="number-game__mobile">
        <div
          className={`number-game__big-circle ${
            owners[current] ? `number-game__big-circle--${owners[current]}` : ""
          }`}
          aria-label={`Angka sekarang ${current}`}
        >
          {current}
        </div>
        <div className="number-game__progress" aria-hidden="true">
          <div
            className="number-game__progress-fill"
            style={{ width: `${(current / TARGET) * 100}%` }}
          />
        </div>
        <div className="number-game__progress-labels" aria-hidden="true">
          <span>0</span>
          <span>{current} / 20</span>
          <span>20</span>
        </div>
      </div>

      <div className="number-game__controls">
        <p className="number-game__status" role="status" aria-live="polite">
          {statusText}
        </p>
        <div className="number-game__buttons">
          <button
            type="button"
            className="number-game__button"
            onClick={() => movePlayer(1)}
            disabled={turn !== "player" || Boolean(winner)}
          >
            +1
          </button>
          <button
            type="button"
            className="number-game__button"
            onClick={() => movePlayer(2)}
            disabled={turn !== "player" || Boolean(winner)}
          >
            +2
          </button>
          {winner && !overlayVisible ? (
            <button
              type="button"
              className="number-game__button number-game__button--again"
              onClick={resetGame}
            >
              Main Lagi
            </button>
          ) : null}
        </div>
      </div>

      {winner && overlayVisible ? (
        <div className="number-game__overlay">
          <div className="number-game__popup" role="dialog" aria-modal="false">
            <button
              type="button"
              className="number-game__close"
              aria-label="Tutup pop-up"
              onClick={() => setOverlayVisible(false)}
            >
              ×
            </button>
            <p className="number-game__result">
              {winner === "player" ? "You Win" : "You Lose"}
            </p>
            <button
              type="button"
              className="number-game__button number-game__button--again"
              onClick={resetGame}
            >
              Main Lagi
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
