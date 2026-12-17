import { Minus, Plus } from "lucide-react";

type Props = {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
};

export function ZoomControl({
  label,
  value,
  onChange,
  min = 80,
  max = 160,
  step = 10,
}: Props) {
  const update = (nextValue: number) => {
    onChange(Math.min(max, Math.max(min, nextValue)));
  };

  return (
    <div className="zoom-control" aria-label={label}>
      <button
        type="button"
        aria-label={`${label}: zoom out`}
        title="Zoom out"
        disabled={value <= min}
        onClick={() => update(value - step)}
      >
        <Minus size={14} strokeWidth={1.8} aria-hidden="true" />
      </button>
      <button
        className="zoom-value"
        type="button"
        aria-label={`${label}: reset zoom to 100%`}
        title="Reset to 100%"
        onClick={() => update(100)}
      >
        {value}%
      </button>
      <button
        type="button"
        aria-label={`${label}: zoom in`}
        title="Zoom in"
        disabled={value >= max}
        onClick={() => update(value + step)}
      >
        <Plus size={14} strokeWidth={1.8} aria-hidden="true" />
      </button>
    </div>
  );
}
