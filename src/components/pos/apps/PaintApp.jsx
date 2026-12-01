import { useEffect, useRef, useState } from 'react';

const PALETTE = [
  '#141414',
  '#c82000',
  '#0c52ff',
  '#15803d',
  '#eab308',
  '#ea580c',
  '#7c3aed',
  '#78350f',
  '#6b7280',
  '#ffffff',
];

const SIZES = [3, 6, 12, 20];

export default function PaintApp({ sound, t }) {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const drawingRef = useRef(false);
  const lastPtRef = useRef(null);
  const snapshotsRef = useRef([]);

  const [tool, setTool] = useState('brush');
  const [color, setColor] = useState('#141414');
  const [size, setSize] = useState(6);
  const [canUndo, setCanUndo] = useState(false);

  const fillWhite = (ctx, w, h) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const initCanvas = () => {
      const rect = wrap.getBoundingClientRect();
      const w = Math.max(260, Math.floor(rect.width));
      const h = Math.max(220, Math.floor(rect.height));
      if (canvas.width === w && canvas.height === h) return;

      const prev = document.createElement('canvas');
      prev.width = canvas.width;
      prev.height = canvas.height;
      const prevCtx = prev.getContext('2d');
      const hadContent = canvas.width > 0 && canvas.height > 0;
      if (hadContent && prevCtx) prevCtx.drawImage(canvas, 0, 0);

      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      fillWhite(ctx, w, h);
      if (hadContent) {
        ctx.drawImage(prev, 0, 0);
      }
    };

    initCanvas();
    const ro = new ResizeObserver(initCanvas);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  const pushSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    try {
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
      snapshotsRef.current = [...snapshotsRef.current.slice(-14), data];
      setCanUndo(true);
    } catch {
      // Ignore snapshot failures
    }
  };

  const getPoint = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const onPointerDown = (e) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    pushSnapshot();
    drawingRef.current = true;
    const pt = getPoint(e);
    lastPtRef.current = pt;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, (tool === 'eraser' ? size * 1.8 : size) / 2, 0, Math.PI * 2);
    ctx.fillStyle = tool === 'eraser' ? '#ffffff' : color;
    ctx.fill();
  };

  const onPointerMove = (e) => {
    if (!drawingRef.current) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !lastPtRef.current) return;

    const pt = getPoint(e);
    ctx.beginPath();
    ctx.moveTo(lastPtRef.current.x, lastPtRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
    ctx.lineWidth = tool === 'eraser' ? size * 1.8 : size;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    lastPtRef.current = pt;
  };

  const onPointerUp = () => {
    drawingRef.current = false;
    lastPtRef.current = null;
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const prev = snapshotsRef.current.pop();
    if (ctx && prev) {
      sound.back();
      ctx.putImageData(prev, 0, 0);
      setCanUndo(snapshotsRef.current.length > 0);
    }
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !canvas) return;
    sound.back();
    pushSnapshot();
    fillWhite(ctx, canvas.width, canvas.height);
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    sound.print();
    const link = document.createElement('a');
    link.download = 'ilham-pos-paint.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="pos-app pos-paint">
      <div className="pos-paint-toolbar" role="toolbar" aria-label="Paint tools">
        <div className="pos-paint-group">
          <button
            type="button"
            className={`pos-win-btn ${tool === 'brush' ? 'is-active' : ''}`}
            onClick={() => {
              sound.tap();
              setTool('brush');
            }}
          >
            {t.win.paint.brush}
          </button>
          <button
            type="button"
            className={`pos-win-btn ${tool === 'eraser' ? 'is-active' : ''}`}
            onClick={() => {
              sound.tap();
              setTool('eraser');
            }}
          >
            {t.win.paint.eraser}
          </button>
        </div>

        <div className="pos-paint-group" aria-label={t.win.paint.size}>
          {SIZES.map((s) => (
            <button
              key={s}
              type="button"
              className={`pos-paint-size ${size === s ? 'is-active' : ''}`}
              onClick={() => {
                sound.tap();
                setSize(s);
              }}
              aria-label={`${t.win.paint.size} ${s}px`}
              aria-pressed={size === s}
            >
              <span style={{ width: Math.min(16, s + 2), height: Math.min(16, s + 2) }} />
            </button>
          ))}
        </div>

        <div className="pos-paint-colors" role="group" aria-label="Color palette">
          {PALETTE.map((swatch) => (
            <button
              key={swatch}
              type="button"
              className={`pos-paint-swatch ${color === swatch && tool === 'brush' ? 'is-active' : ''}`}
              style={{ background: swatch }}
              onClick={() => {
                sound.tap();
                setColor(swatch);
                setTool('brush');
              }}
              aria-label={`Select color ${swatch}`}
              aria-pressed={color === swatch && tool === 'brush'}
            />
          ))}
        </div>

        <div className="pos-paint-group pos-paint-actions">
          <button
            type="button"
            className="pos-win-btn"
            disabled={!canUndo}
            onClick={handleUndo}
          >
            {t.win.paint.undo}
          </button>
          <button type="button" className="pos-win-btn" onClick={handleClear}>
            {t.win.paint.clear}
          </button>
          <button type="button" className="pos-win-btn is-primary" onClick={handleSave}>
            {t.win.paint.save}
          </button>
        </div>
      </div>

      <div className="pos-paint-canvas-wrap" ref={wrapRef}>
        <canvas
          ref={canvasRef}
          className="pos-paint-canvas"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        />
      </div>
    </div>
  );
}
