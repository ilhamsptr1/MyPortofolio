import { useCallback, useEffect, useState } from 'react';

function compute(a, op, b) {
  if (op === '+') return a + b;
  if (op === '-') return a - b;
  if (op === '×') return a * b;
  if (op === '÷') return b === 0 ? NaN : a / b;
  return b;
}

function formatNumber(n) {
  if (!Number.isFinite(n)) return 'Error';
  const rounded = Math.round(n * 1e10) / 1e10;
  return String(rounded);
}

const INITIAL_CALC = { display: '0', stored: null, op: null, fresh: true, tape: [] };

export default function CalculatorApp({ sound, t }) {
  const [state, setState] = useState(INITIAL_CALC);

  const inputDigit = useCallback(
    (d) => {
      sound.tap();
      setState((prev) => {
        const nextDisplay =
          prev.fresh || prev.display === '0' || prev.display === 'Error'
            ? d
            : prev.display.length >= 14
              ? prev.display
              : prev.display + d;
        return { ...prev, display: nextDisplay, fresh: false };
      });
    },
    [sound]
  );

  const inputDot = useCallback(() => {
    sound.tap();
    setState((prev) => {
      const nextDisplay =
        prev.fresh || prev.display === 'Error'
          ? '0.'
          : prev.display.includes('.')
            ? prev.display
            : `${prev.display}.`;
      return { ...prev, display: nextDisplay, fresh: false };
    });
  }, [sound]);

  const clearAll = useCallback(() => {
    sound.back();
    setState((prev) => ({ ...INITIAL_CALC, tape: prev.tape }));
  }, [sound]);

  const backspace = useCallback(() => {
    sound.tap();
    setState((prev) => ({
      ...prev,
      display:
        prev.fresh || prev.display === 'Error' || prev.display.length <= 1
          ? '0'
          : prev.display.slice(0, -1),
    }));
  }, [sound]);

  const toggleSign = useCallback(() => {
    sound.tap();
    setState((prev) => {
      if (prev.display === '0' || prev.display === 'Error') return prev;
      return {
        ...prev,
        display: prev.display.startsWith('-') ? prev.display.slice(1) : `-${prev.display}`,
      };
    });
  }, [sound]);

  const percent = useCallback(() => {
    sound.tap();
    setState((prev) => {
      const val = parseFloat(prev.display);
      if (!Number.isFinite(val)) return prev;
      return { ...prev, display: formatNumber(val / 100), fresh: true };
    });
  }, [sound]);

  const chooseOp = useCallback(
    (nextOp) => {
      sound.tap();
      setState((prev) => {
        const current = parseFloat(prev.display);
        if (!Number.isFinite(current)) return prev;
        if (prev.stored !== null && prev.op && !prev.fresh) {
          const res = compute(prev.stored, prev.op, current);
          const formatted = formatNumber(res);
          return {
            display: formatted,
            stored: Number.isFinite(res) ? res : null,
            op: nextOp,
            fresh: true,
            tape: [`${prev.stored} ${prev.op} ${current} = ${formatted}`, ...prev.tape.slice(0, 19)],
          };
        }
        return { ...prev, stored: current, op: nextOp, fresh: true };
      });
    },
    [sound]
  );

  const evaluate = useCallback(() => {
    sound.select(true);
    setState((prev) => {
      if (prev.stored === null || !prev.op) return prev;
      const current = parseFloat(prev.display);
      const res = compute(prev.stored, prev.op, current);
      const formatted = formatNumber(res);
      return {
        display: formatted,
        stored: null,
        op: null,
        fresh: true,
        tape: [`${prev.stored} ${prev.op} ${current} = ${formatted}`, ...prev.tape.slice(0, 19)],
      };
    });
  }, [sound]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key >= '0' && e.key <= '9') inputDigit(e.key);
      else if (e.key === '.') inputDot();
      else if (e.key === '+') chooseOp('+');
      else if (e.key === '-') chooseOp('-');
      else if (e.key === '*') chooseOp('×');
      else if (e.key === '/') {
        e.preventDefault();
        chooseOp('÷');
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        evaluate();
      } else if (e.key === 'Backspace') backspace();
      else if (e.key === 'Delete') clearAll();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [backspace, chooseOp, clearAll, evaluate, inputDigit, inputDot]);

  const keys = [
    { label: 'C', action: clearAll, kind: 'fn' },
    { label: '⌫', action: backspace, kind: 'fn' },
    { label: '%', action: percent, kind: 'fn' },
    { label: '÷', action: () => chooseOp('÷'), kind: 'op' },
    { label: '7', action: () => inputDigit('7') },
    { label: '8', action: () => inputDigit('8') },
    { label: '9', action: () => inputDigit('9') },
    { label: '×', action: () => chooseOp('×'), kind: 'op' },
    { label: '4', action: () => inputDigit('4') },
    { label: '5', action: () => inputDigit('5') },
    { label: '6', action: () => inputDigit('6') },
    { label: '-', action: () => chooseOp('-'), kind: 'op' },
    { label: '1', action: () => inputDigit('1') },
    { label: '2', action: () => inputDigit('2') },
    { label: '3', action: () => inputDigit('3') },
    { label: '+', action: () => chooseOp('+'), kind: 'op' },
    { label: '±', action: toggleSign, kind: 'fn' },
    { label: '0', action: () => inputDigit('0') },
    { label: '.', action: inputDot },
    { label: '=', action: evaluate, kind: 'eq' },
  ];

  return (
    <div className="pos-app pos-calc">
      <div className="pos-calc-main">
        <div className="pos-calc-screen" aria-live="polite">
          <div className="pos-calc-expr">
            {state.stored !== null && state.op ? `${state.stored} ${state.op}` : '\u00a0'}
          </div>
          <div className="pos-calc-val">{state.display}</div>
        </div>

        <div className="pos-calc-grid">
          {keys.map((k) => (
            <button
              key={k.label}
              type="button"
              className={`pos-calc-key ${k.kind ? `is-${k.kind}` : ''} ${state.op === k.label ? 'is-active-op' : ''}`}
              onClick={k.action}
            >
              {k.label}
            </button>
          ))}
        </div>
      </div>

      <aside className="pos-calc-tape" aria-label={t.win.calc.tape}>
        <div className="pos-calc-tape-head">
          <span>{t.win.calc.tape}</span>
          {state.tape.length > 0 && (
            <button
              type="button"
              className="pos-clear-btn"
              onClick={() => {
                sound.back();
                setState((prev) => ({ ...prev, tape: [] }));
              }}
            >
              {t.win.calc.clearTape}
            </button>
          )}
        </div>
        <div className="pos-calc-tape-list">
          {state.tape.length === 0 ? (
            <p className="pos-calc-tape-empty">{t.win.calc.emptyTape}</p>
          ) : (
            state.tape.map((entry, idx) => {
              const result = entry.split('=').pop()?.trim();
              return (
                <button
                  key={`${entry}-${idx}`}
                  type="button"
                  className="pos-calc-tape-row"
                  onClick={() => {
                    if (result && result !== 'Error') {
                      sound.tap();
                      setState((prev) => ({ ...prev, display: result, fresh: true }));
                    }
                  }}
                >
                  {entry}
                </button>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
}
