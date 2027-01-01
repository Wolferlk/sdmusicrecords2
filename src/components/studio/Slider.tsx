type Props = {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  show: (n: number) => string;
  onChange: (n: number) => void;
  disabled?: boolean;
};

export default function Slider({ label, value, min, max, step, show, onChange, disabled }: Props) {
  return (
    <label className="slider">
      <span>
        {label} <output>{show(value)}</output>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-valuetext={show(value)}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}

export const percent = (n: number) => `${Math.round(n * 100)}%`;
export const seconds = (n: number) => `${n.toFixed(1)} s`;
export const decibels = (n: number) => `${n > 0 ? '+' : ''}${n} dB`;
export const sides = (n: number) => (Math.abs(n) < 0.01 ? 'Centre' : `${Math.round(Math.abs(n) * 100)}% ${n < 0 ? 'left' : 'right'}`);
