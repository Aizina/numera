import numpy as np


def quadratic_matrix(function: str, dimension: int):
    if function == "sphere":
        return 2.0 * np.eye(dimension)

    if function == "ill_conditioned":
        return np.diag(
            np.geomspace(1.0, 100.0, dimension)
        )

    raise ValueError("Not a quadratic objective")


def values(function: str, x: np.ndarray):
    """Evaluate one point or a batch with coordinates on the last axis."""
    if function == "rosenbrock":
        return np.sum(
            100 * (x[..., 1:] - x[..., :-1] ** 2) ** 2
            + (1 - x[..., :-1]) ** 2,
            axis=-1,
        )

    A = quadratic_matrix(function, x.shape[-1])
    if x.ndim == 1:
        return 0.5 * x @ A @ x
    return np.sum((0.5 * x @ A) * x, axis=-1)


def value(function: str, x):
    return float(values(function, np.asarray(x)))


def gradient(function: str, x):
    if function != "rosenbrock":
        return quadratic_matrix(
            function, len(x)
        ) @ x

    g = np.zeros_like(x, dtype=float)

    g[:-1] += (
        -400 * x[:-1]
        * (x[1:] - x[:-1] ** 2)
        + 2 * (x[:-1] - 1)
    )

    g[1:] += (
        200 * (x[1:] - x[:-1] ** 2)
    )

    return g


def hessian(function: str, x):
    if function != "rosenbrock":
        return quadratic_matrix(
            function, len(x)
        )

    H = np.zeros(
        (len(x), len(x)),
        dtype=float,
    )

    for i in range(len(x) - 1):
        H[i, i] += (
            1200 * x[i] ** 2
            - 400 * x[i + 1]
            + 2
        )

        H[i + 1, i + 1] += 200

        H[i, i + 1] = -400 * x[i]
        H[i + 1, i] = -400 * x[i]

    return H
