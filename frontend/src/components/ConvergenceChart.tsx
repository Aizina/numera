import type { Iteration } from "@/services/optimization";

interface Props {
  history: Pick<Iteration, "iteration" | "loss">[];
}

export default function ConvergenceChart({ history }: Props) {
  if (history.length === 0) {
    return null;
  }

  const width = 720;
  const height = 300;

  const left = 85;
  const right = 25;
  const top = 20;
  const bottom = 45;

  const chartWidth = width - left - right;
  const chartHeight = height - top - bottom;

  const maxLoss = Math.max(
    ...history.map((point) => point.loss)
  );

  const yMax = maxLoss > 0 ? maxLoss : 1;

  const lastIteration =
    history[history.length - 1].iteration;

  const xMax = Math.max(lastIteration, 1);

  const getX = (iteration: number) =>
    left + (iteration / xMax) * chartWidth;

  const getY = (loss: number) =>
    top + chartHeight - (loss / yMax) * chartHeight;

  const path = history
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"} ` +
        `${getX(point.iteration)} ${getY(point.loss)}`
    )
    .join(" ");

  const lastPoint = history[history.length - 1];

  const xTicks = Array.from(
    new Set(
      Array.from(
        { length: 6 },
        (_, index) => Math.round((xMax * index) / 5)
      )
    )
  );

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full"
        role="img"
        aria-label="Objective function value by iteration"
      >
        {Array.from({ length: 5 }, (_, index) => {
          const value = (yMax * index) / 4;
          const y = getY(value);

          return (
            <g key={index}>
              <line
                x1={left}
                x2={width - right}
                y1={y}
                y2={y}
                stroke="#334155"
                strokeDasharray="4 4"
              />

              <text
                x={left - 10}
                y={y + 4}
                textAnchor="end"
                fill="#94a3b8"
                fontSize="11"
              >
                {value.toExponential(1)}
              </text>
            </g>
          );
        })}

        {xTicks.map((iteration) => (
          <text
            key={iteration}
            x={getX(iteration)}
            y={height - bottom + 20}
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="11"
          >
            {iteration}
          </text>
        ))}

        <line
          x1={left}
          y1={top}
          x2={left}
          y2={height - bottom}
          stroke="#64748b"
        />

        <line
          x1={left}
          y1={height - bottom}
          x2={width - right}
          y2={height - bottom}
          stroke="#64748b"
        />

        <path
          d={path}
          fill="none"
          stroke="#60a5fa"
          strokeWidth="3"
          strokeLinejoin="round"
        />

        <circle
          cx={getX(lastPoint.iteration)}
          cy={getY(lastPoint.loss)}
          r="5"
          fill="#34d399"
        />

        <text
          x={left + chartWidth / 2}
          y={height - 5}
          textAnchor="middle"
          fontSize="12"
          fill="#94a3b8"
        >
          Iteration
        </text>
      </svg>
    </div>
  );
}
