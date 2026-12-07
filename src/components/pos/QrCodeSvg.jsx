const QR_MATRIX = [
  '111111101011011111111',
  '100000100110010000001',
  '101110101011010111101',
  '101110100101010111101',
  '101110101110010111101',
  '100000100011010000001',
  '111111101010111111111',
  '000000001101000000000',
  '101101110110101101010',
  '010010001001110010101',
  '110110111011001110011',
  '001001000100110101100',
  '101110111010101011011',
  '000000001011010100101',
  '111111100101101110110',
  '100000101010010011001',
  '101110101101101100110',
  '101110100110110111001',
  '101110101001001001110',
  '100000101110110110011',
  '111111100101101011101',
];

const QR_SIZE = QR_MATRIX.length;

// Combine all dark QR modules into a single SVG path (replaces 243 <rect> nodes with 1 <path>)
const QR_PATH = (() => {
  let d = '';
  for (let y = 0; y < QR_SIZE; y++) {
    const row = QR_MATRIX[y];
    let x = 0;
    while (x < row.length) {
      if (row[x] === '1') {
        const start = x;
        while (x < row.length && row[x] === '1') x++;
        const w = x - start;
        d += `M${start} ${y}h${w}v1h-${w}z`;
      } else {
        x++;
      }
    }
  }
  return d;
})();

export default function QrCodeSvg({
  size = 56,
  fg = '#141414',
  bg = 'transparent',
  label = 'QR code for ilhammsptr.web.id',
}) {
  const isDecorative = !label || !label.trim();
  return (
    <svg
      viewBox={`0 0 ${QR_SIZE} ${QR_SIZE}`}
      width={size}
      height={size}
      {...(isDecorative ? { 'aria-hidden': 'true' } : { role: 'img', 'aria-label': label })}
      shapeRendering="crispEdges"
      style={{ display: 'block' }}
    >
      {bg !== 'transparent' && <rect x="0" y="0" width={QR_SIZE} height={QR_SIZE} fill={bg} />}
      <path d={QR_PATH} fill={fg} />
    </svg>
  );
}
