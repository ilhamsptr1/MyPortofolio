import { useCallback, useEffect, useRef, useState } from 'react';

const MS_SIZE = 8;
const MS_MINES = 10;
const MS_BEST_KEY = 'ilham_pos_ms_best_v1';
const SNAKE_SIZE = 15;
const SNAKE_HIGH_KEY = 'ilham_pos_snake_high_v1';

function makeEmptyBoard() {
  return Array.from({ length: MS_SIZE * MS_SIZE }, (_, idx) => ({
    idx,
    mine: false,
    revealed: false,
    flagged: false,
    adj: 0,
  }));
}

function getNeighbors(idx) {
  const r = Math.floor(idx / MS_SIZE);
  const c = idx % MS_SIZE;
  const out = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < MS_SIZE && nc >= 0 && nc < MS_SIZE) {
        out.push(nr * MS_SIZE + nc);
      }
    }
  }
  return out;
}

function populateMines(board, safeIdx) {
  const next = board.map((cell) => ({ ...cell }));
  const forbidden = new Set([safeIdx, ...getNeighbors(safeIdx)]);
  const pool = next.map((c) => c.idx).filter((i) => !forbidden.has(i));
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  pool.slice(0, MS_MINES).forEach((mIdx) => {
    next[mIdx].mine = true;
  });
  next.forEach((cell) => {
    if (!cell.mine) {
      cell.adj = getNeighbors(cell.idx).filter((n) => next[n].mine).length;
    }
  });
  return next;
}

function revealCells(board, startIdx) {
  const next = board.map((cell) => ({ ...cell }));
  const stack = [startIdx];
  while (stack.length > 0) {
    const cur = stack.pop();
    if (next[cur].revealed || next[cur].flagged) continue;
    next[cur].revealed = true;
    if (next[cur].adj === 0 && !next[cur].mine) {
      getNeighbors(cur).forEach((n) => {
        if (!next[n].revealed && !next[n].flagged) stack.push(n);
      });
    }
  }
  return next;
}

function Minesweeper({ sound, t }) {
  const [board, setBoard] = useState(makeEmptyBoard);
  const [placed, setPlaced] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | playing | won | lost
  const [flagMode, setFlagMode] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [best, setBest] = useState(() => {
    try {
      const saved = Number(localStorage.getItem(MS_BEST_KEY));
      return saved > 0 ? saved : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (status !== 'playing') return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [status]);

  const reset = () => {
    sound.tap();
    setBoard(makeEmptyBoard());
    setPlaced(false);
    setStatus('idle');
    setSeconds(0);
  };

  const toggleFlag = (idx) => {
    if (status === 'won' || status === 'lost') return;
    setBoard((prev) => {
      if (prev[idx].revealed) return prev;
      sound.tap();
      const next = prev.map((c) => (c.idx === idx ? { ...c, flagged: !c.flagged } : c));
      return next;
    });
  };

  const dig = (idx) => {
    if (status === 'won' || status === 'lost') return;
    let working = board;
    if (working[idx].flagged || working[idx].revealed) return;

    if (!placed) {
      working = populateMines(working, idx);
      setPlaced(true);
      setStatus('playing');
    }

    if (working[idx].mine) {
      sound.back();
      setBoard(working.map((c) => (c.mine ? { ...c, revealed: true } : c)));
      setStatus('lost');
      return;
    }

    sound.tap();
    const revealed = revealCells(working, idx);
    const safeRemaining = revealed.filter((c) => !c.mine && !c.revealed).length;
    setBoard(revealed);
    if (safeRemaining === 0) {
      sound.select(true);
      setStatus('won');
      const finalTime = Math.max(1, seconds);
      if (best === null || finalTime < best) {
        setBest(finalTime);
        try {
          localStorage.setItem(MS_BEST_KEY, String(finalTime));
        } catch {
          // Ignore storage error
        }
      }
    }
  };

  const flagsUsed = board.filter((c) => c.flagged).length;

  return (
    <div className="pos-ms-wrap">
      <div className="pos-game-hud">
        <div className="pos-game-stat">
          <span>{t.win.games.mines}</span>
          <strong>{Math.max(0, MS_MINES - flagsUsed)}</strong>
        </div>
        <div className="pos-game-stat">
          <span>{t.win.games.time}</span>
          <strong>{seconds}s</strong>
        </div>
        <div className="pos-game-stat">
          <span>{t.win.games.best}</span>
          <strong>{best ? `${best}s` : '-'}</strong>
        </div>
      </div>

      <div className="pos-ms-controls">
        <div className="pos-game-toggle" role="group" aria-label="Touch mode">
          <button
            type="button"
            className={`pos-win-btn ${!flagMode ? 'is-active' : ''}`}
            onClick={() => {
              sound.tap();
              setFlagMode(false);
            }}
          >
            {t.win.games.dig}
          </button>
          <button
            type="button"
            className={`pos-win-btn ${flagMode ? 'is-active' : ''}`}
            onClick={() => {
              sound.tap();
              setFlagMode(true);
            }}
          >
            ⚑ {t.win.games.flag}
          </button>
        </div>

        <button type="button" className="pos-win-btn is-primary" onClick={reset}>
          {t.win.games.newGame}
        </button>
      </div>

      {status === 'won' && <div className="pos-game-banner is-win">{t.win.games.won}</div>}
      {status === 'lost' && <div className="pos-game-banner is-lost">{t.win.games.lost}</div>}

      <div className="pos-ms-grid" role="grid" aria-label="Minesweeper board">
        {board.map((cell) => (
          <button
            key={cell.idx}
            type="button"
            className={`pos-ms-cell ${cell.revealed ? 'is-open' : ''} ${
              cell.revealed && cell.mine ? 'is-mine' : ''
            } ${cell.revealed && cell.adj > 0 ? `is-n${cell.adj}` : ''}`}
            onClick={() => (flagMode ? toggleFlag(cell.idx) : dig(cell.idx))}
            onContextMenu={(e) => {
              e.preventDefault();
              toggleFlag(cell.idx);
            }}
            aria-label={`Cell ${cell.idx + 1}`}
          >
            {cell.revealed
              ? cell.mine
                ? '✕'
                : cell.adj > 0
                  ? cell.adj
                  : ''
              : cell.flagged
                ? '⚑'
                : ''}
          </button>
        ))}
      </div>
    </div>
  );
}

function randomFood(snake) {
  const occupied = new Set(snake.map((p) => `${p.x},${p.y}`));
  const free = [];
  for (let y = 0; y < SNAKE_SIZE; y++) {
    for (let x = 0; x < SNAKE_SIZE; x++) {
      if (!occupied.has(`${x},${y}`)) free.push({ x, y });
    }
  }
  return free[Math.floor(Math.random() * free.length)] || { x: 0, y: 0 };
}

function SnakeGame({ sound, t }) {
  const initialSnake = [
    { x: 7, y: 7 },
    { x: 6, y: 7 },
    { x: 5, y: 7 },
  ];
  const [snake, setSnake] = useState(initialSnake);
  const [food, setFood] = useState({ x: 11, y: 7 });
  const [running, setRunning] = useState(false);
  const [dead, setDead] = useState(false);
  const [score, setScore] = useState(0);
  const [high, setHigh] = useState(() => {
    try {
      return Number(localStorage.getItem(SNAKE_HIGH_KEY)) || 0;
    } catch {
      return 0;
    }
  });

  const dirRef = useRef({ x: 1, y: 0 });
  const pendingDirRef = useRef({ x: 1, y: 0 });

  const setDir = useCallback(
    (nx, ny) => {
      const cur = dirRef.current;
      if (cur.x + nx === 0 && cur.y + ny === 0) return;
      pendingDirRef.current = { x: nx, y: ny };
      if (!running && !dead) setRunning(true);
    },
    [dead, running]
  );

  const reset = () => {
    sound.tap();
    dirRef.current = { x: 1, y: 0 };
    pendingDirRef.current = { x: 1, y: 0 };
    setSnake(initialSnake);
    setFood({ x: 11, y: 7 });
    setScore(0);
    setDead(false);
    setRunning(true);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        setDir(0, -1);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        setDir(0, 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        setDir(-1, 0);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        setDir(1, 0);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setDir]);

  useEffect(() => {
    if (!running || dead) return;
    const id = setInterval(() => {
      dirRef.current = pendingDirRef.current;
      setSnake((prev) => {
        const head = {
          x: prev[0].x + dirRef.current.x,
          y: prev[0].y + dirRef.current.y,
        };
        const hitWall =
          head.x < 0 || head.x >= SNAKE_SIZE || head.y < 0 || head.y >= SNAKE_SIZE;
        const hitSelf = prev.some((seg) => seg.x === head.x && seg.y === head.y);
        if (hitWall || hitSelf) {
          sound.back();
          setDead(true);
          setRunning(false);
          return prev;
        }
        const ate = head.x === food.x && head.y === food.y;
        const next = ate ? [head, ...prev] : [head, ...prev.slice(0, -1)];
        if (ate) {
          sound.select(true);
          setFood(randomFood(next));
          setScore((sc) => {
            const nextScore = sc + 10;
            if (nextScore > high) {
              setHigh(nextScore);
              try {
                localStorage.setItem(SNAKE_HIGH_KEY, String(nextScore));
              } catch {
                // Ignore
              }
            }
            return nextScore;
          });
        }
        return next;
      });
    }, 150);
    return () => clearInterval(id);
  }, [dead, food.x, food.y, high, running, sound]);

  const snakeSet = new Set(snake.map((s) => `${s.x},${s.y}`));
  const headKey = `${snake[0].x},${snake[0].y}`;

  return (
    <div className="pos-snake-wrap">
      <div className="pos-game-hud">
        <div className="pos-game-stat">
          <span>{t.win.games.score}</span>
          <strong>{score}</strong>
        </div>
        <div className="pos-game-stat">
          <span>{t.win.games.high}</span>
          <strong>{high}</strong>
        </div>
        <button
          type="button"
          className="pos-win-btn is-primary"
          onClick={() => (dead ? reset() : setRunning((r) => !r))}
        >
          {dead ? t.win.games.newGame : running ? t.win.games.pause : t.win.games.start}
        </button>
      </div>

      {dead && <div className="pos-game-banner is-lost">{t.win.games.gameOver}</div>}

      <div className="pos-snake-stage">
        <div className="pos-snake-board" aria-label="Snake grid">
          {Array.from({ length: SNAKE_SIZE * SNAKE_SIZE }, (_, idx) => {
            const x = idx % SNAKE_SIZE;
            const y = Math.floor(idx / SNAKE_SIZE);
            const key = `${x},${y}`;
            const isHead = key === headKey;
            const isBody = snakeSet.has(key);
            const isFood = x === food.x && y === food.y;
            return (
              <span
                key={key}
                className={`pos-snake-cell ${isHead ? 'is-head' : isBody ? 'is-body' : ''} ${
                  isFood ? 'is-food' : ''
                }`}
              />
            );
          })}
        </div>

        {/* Touch D-Pad for phone & tablet play */}
        <div className="pos-dpad" aria-label="Directional controls">
          <button type="button" className="pos-dpad-btn is-up" onClick={() => setDir(0, -1)} aria-label="Up">
            ▲
          </button>
          <button type="button" className="pos-dpad-btn is-left" onClick={() => setDir(-1, 0)} aria-label="Left">
            ◀
          </button>
          <button type="button" className="pos-dpad-btn is-right" onClick={() => setDir(1, 0)} aria-label="Right">
            ▶
          </button>
          <button type="button" className="pos-dpad-btn is-down" onClick={() => setDir(0, 1)} aria-label="Down">
            ▼
          </button>
        </div>
      </div>
    </div>
  );
}

export default function GamesApp({ sound, t }) {
  const [game, setGame] = useState('minesweeper');

  return (
    <div className="pos-app pos-games">
      <div className="pos-games-tabs" role="tablist" aria-label="Choose game">
        <button
          type="button"
          role="tab"
          aria-selected={game === 'minesweeper'}
          className={`pos-win-tab ${game === 'minesweeper' ? 'is-active' : ''}`}
          onClick={() => {
            sound.tap();
            setGame('minesweeper');
          }}
        >
          {t.win.games.minesweeper}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={game === 'snake'}
          className={`pos-win-tab ${game === 'snake' ? 'is-active' : ''}`}
          onClick={() => {
            sound.tap();
            setGame('snake');
          }}
        >
          {t.win.games.snake}
        </button>
      </div>

      {game === 'minesweeper' ? (
        <Minesweeper sound={sound} t={t} />
      ) : (
        <SnakeGame sound={sound} t={t} />
      )}
    </div>
  );
}
