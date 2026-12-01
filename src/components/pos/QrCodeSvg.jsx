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

export default function QrCodeSvg({
  size = 56,
  fg = '#141414',
  bg = 'transparent',
  label = 'QR code for ilhammsptr.web.id',
}) {
  const n = QR_MATRIX.length;
  return (
    <svg
      viewBox={`0 0 ${n} ${n}`}
      width={size}
      height={size}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
      style={{ display: 'block' }}
    >
      {bg !== 'transparent' && <rect x="0" y="0" width={n} height={n} fill={bg} />}
      {QR_MATRIX.map((row, y) =>
        row.split('').map((cell, x) =>
          cell === '1' ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={fg} /> : null
        )
      )}
    </svg>
  );
}
