/** A mixing desk drawn from a seed, used where a studio has no photos yet. */
export default function Mixer({ seed = 1 }: { seed?: number }) {
  const rnd = (i: number) => {
    const x = Math.sin(seed * 91.7 + i * 47.3) * 43758.5453;
    return x - Math.floor(x);
  };
  return (
    <svg className="mixer" viewBox="0 0 960 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="960" height="560" fill="#1b1516" />
      {Array.from({ length: 12 }, (_, i) => {
        const level = 3 + Math.round(rnd(i) * 7);
        const y = 330 + Math.round(rnd(i + 20) * 150);
        return (
          <g key={i} transform={`translate(${i * 80} 0)`}>
            <rect x="3" width="74" height="560" fill={i % 2 ? '#262021' : '#2c2526'} />
            {Array.from({ length: 10 }, (_, s) => (
              <rect
                key={s}
                x="26"
                y={124 - s * 11}
                width="28"
                height="7"
                fill={s < level ? (s > 7 ? '#fff' : '#d8232a') : '#3a3132'}
              />
            ))}
            {[0, 1].map((k) => (
              <g key={k} transform={`translate(40 ${178 + k * 62})`}>
                <circle r="23" cy="3" fill="#120d0e" />
                <circle r="21" fill={k ? '#b9bdbf' : '#e9ebec'} />
                <path
                  d="M0 -5V-19"
                  stroke="#b3141a"
                  strokeWidth="4"
                  transform={`rotate(${Math.round(rnd(i * 3 + k + 50) * 260 - 130)})`}
                />
              </g>
            ))}
            <rect x="37" y="310" width="6" height="210" rx="3" fill="#0d090a" />
            {[0, 1, 2, 3, 4, 5].map((m) => (
              <path key={m} d={`M14 ${318 + m * 38}h12M54 ${318 + m * 38}h12`} stroke="#5b5052" strokeWidth="2" />
            ))}
            <rect x="17" y={y + 4} width="46" height="28" rx="3" fill="#0d090a" />
            <rect x="17" y={y} width="46" height="28" rx="3" fill={i % 4 === 1 ? '#d8232a' : '#e9ebec'} />
            <path d={`M17 ${y + 14}h46`} stroke="#1b1516" strokeWidth="3" />
          </g>
        );
      })}
    </svg>
  );
}
