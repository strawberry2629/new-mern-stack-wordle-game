import React, { useState, useEffect, useCallback } from 'react';
import './App.css';

const API_URL = 'http://localhost:5000/api';
const MAX_GUESSES = 6;
const WORD_LENGTH = 5;

const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACK'],
];

export default function App() {
  const [guesses, setGuesses] = useState([]); // [{ word: 'REACT', result: ['correct', ...] }]
  const [currentGuess, setCurrentGuess] = useState('');
  const [gameOver, setGameOver] = useState(false);
  const [message, setMessage] = useState('');
  const [letterStatuses, setLetterStatuses] = useState({}); // For coloring the keyboard

  const submitGuess = useCallback(async () => {
    if (currentGuess.length !== WORD_LENGTH) {
      setMessage('Not enough letters');
      return;
    }

    try {
      const res = await fetch(`${API_URL}/guess`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guess: currentGuess }),
      });
      const data = await res.json();

      if (!res.ok) {
        setMessage(data.error || 'Error checking guess');
        return;
      }

      const newGuesses = [...guesses, { word: data.guess, result: data.result }];
      setGuesses(newGuesses);
      setCurrentGuess('');
      setMessage('');

      // Update keyboard key colors (priority: correct > present > absent)
      setLetterStatuses((prev) => {
        const updated = { ...prev };
        data.guess.split('').forEach((letter, i) => {
          const status = data.result[i];
          if (status === 'correct') {
            updated[letter] = 'correct';
          } else if (status === 'present' && updated[letter] !== 'correct') {
            updated[letter] = 'present';
          } else if (!updated[letter]) {
            updated[letter] = 'absent';
          }
        });
        return updated;
      });

      if (data.isWin) {
        setMessage('🎉 You won!');
        setGameOver(true);
      } else if (newGuesses.length === MAX_GUESSES) {
        setMessage('Game over! Try again.');
        setGameOver(true);
      }
    } catch {
      setMessage('Cannot reach server. Is Express running?');
    }
  }, [currentGuess, guesses]);

  const handleKeyPress = useCallback(
    (key) => {
      if (gameOver) return;

      if (key === 'ENTER') {
        submitGuess();
      } else if (key === 'BACK' || key === 'BACKSPACE') {
        setCurrentGuess((prev) => prev.slice(0, -1));
      } else if (/^[A-Z]$/.test(key) && currentGuess.length < WORD_LENGTH) {
        setCurrentGuess((prev) => prev + key);
      }
    },
    [currentGuess, gameOver, submitGuess]
  );

  // Listen to physical keyboard
  useEffect(() => {
    const onKeyDown = (e) => {
      handleKeyPress(e.key.toUpperCase());
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleKeyPress]);

  const resetGame = async () => {
    await fetch(`${API_URL}/new-game`, { method: 'POST' });
    setGuesses([]);
    setCurrentGuess('');
    setGameOver(false);
    setMessage('');
    setLetterStatuses({});
  };

  return (
    <div className="game-container">
      <h1>Wordle Clone</h1>
      {message && <div className="message">{message}</div>}

      {/* 6x5 Board */}
      <div className="board">
        {Array.from({ length: MAX_GUESSES }).map((_, rowIndex) => {
          const submitted = guesses[rowIndex];
          const isCurrentRow = rowIndex === guesses.length && !gameOver;

          return (
            <div key={rowIndex} className="row">
              {Array.from({ length: WORD_LENGTH }).map((_, colIndex) => {
                let letter = '';
                let status = '';

                if (submitted) {
                  letter = submitted.word[colIndex];
                  status = submitted.result[colIndex];
                } else if (isCurrentRow) {
                  letter = currentGuess[colIndex] || '';
                }

                return (
                  <div key={colIndex} className={`tile ${status}`}>
                    {letter}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* On-Screen Keyboard */}
      <div className="keyboard">
        {KEYBOARD_ROWS.map((row, rowIndex) => (
          <div key={rowIndex} className="keyboard-row">
            {row.map((key) => (
              <button
                key={key}
                className={`key ${key.length > 1 ? 'wide' : ''} ${letterStatuses[key] || ''}`}
                onClick={() => handleKeyPress(key)}
              >
                {key === 'BACK' ? '⌫' : key}
              </button>
            ))}
          </div>
        ))}
      </div>

      {gameOver && (
        <button className="reset-btn" onClick={resetGame}>
          Play Again
        </button>
      )}
    </div>
  );
}