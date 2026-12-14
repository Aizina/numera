import numpy as np

from algorithms.objectives import value


GRID_SIZE = 61


def axis_bounds(start, minimum, trajectory, range_mode):
    values = [
        -2.0,
        2.0,
        float(start),
        float(minimum),
    ]

    if range_mode == "trajectory":
        values.extend(
            float(item) for item in trajectory
        )

    lower = min(values)
    upper = max(values)

    padding = max(
        (upper - lower) * 0.1,
        0.5,
    )

    return lower - padding, upper + padding


def build_landscape(
    function: str,
    initial_x: list[float],
    history: list[dict],
    axis_x: int = 0,
    axis_y: int = 1,
    range_mode: str = "focus",
) -> dict:
    dimension = len(initial_x)

    if (
        axis_x == axis_y
        or not 0 <= axis_x < dimension
        or not 0 <= axis_y < dimension
    ):
        raise ValueError(
            "Select two different valid coordinates"
        )

    if range_mode not in ("focus", "trajectory"):
        raise ValueError("Invalid range mode")

    anchor = np.array(
        initial_x,
        dtype=float,
    )

    minimum_coordinate = (
        1.0 if function == "rosenbrock" else 0.0
    )

    trajectory = np.array(
        [point["x"] for point in history],
        dtype=float,
    )

    x_min, x_max = axis_bounds(
        anchor[axis_x],
        minimum_coordinate,
        trajectory[:, axis_x],
        range_mode,
    )

    y_min, y_max = axis_bounds(
        anchor[axis_y],
        minimum_coordinate,
        trajectory[:, axis_y],
        range_mode,
    )

    x_values = np.linspace(
        x_min,
        x_max,
        GRID_SIZE,
    )

    y_values = np.linspace(
        y_min,
        y_max,
        GRID_SIZE,
    )

    def slice_value(x, y):
        point = anchor.copy()

        point[axis_x] = x
        point[axis_y] = y

        return value(function, point)

    z_values = [
        [
            slice_value(x, y)
            for x in x_values
        ]
        for y in y_values
    ]

    segments = []
    current_segment = []
    visible_count = 0

    for index, point in enumerate(trajectory):
        x = float(point[axis_x])
        y = float(point[axis_y])

        if (
            x_min <= x <= x_max
            and y_min <= y <= y_max
        ):
            current_segment.append({
                "iteration": history[index]["iteration"],
                "x": x,
                "y": y,
                "z": slice_value(x, y),
            })

            visible_count += 1

        elif current_segment:
            segments.append(current_segment)
            current_segment = []

    if current_segment:
        segments.append(current_segment)

    return {
        "function": function,
        "dimension": dimension,
        "axis_x": axis_x,
        "axis_y": axis_y,
        "anchor": anchor.tolist(),
        "range_mode": range_mode,
        "x": x_values.tolist(),
        "y": y_values.tolist(),
        "z": z_values,
        "segments": segments,
        "visible_points": visible_count,
        "total_points": len(history),
    }