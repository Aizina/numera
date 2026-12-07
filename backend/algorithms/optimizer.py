
import numpy as np

from algorithms.objectives import (
    value,
    gradient,
    hessian,
)

from schemas.optimization import (
    AdvancedParameters,
    AdvancedResult,
)


ADVANCED_VERSION = "2.0.0"


def armijo(function, x, g, direction):
    slope = float(g @ direction)

    if not np.isfinite(slope) or slope >= 0:
        return None

    current = value(function, x)

    step = 1.0

    for _ in range(60):
        candidate = x + step * direction

        if (
            np.all(np.isfinite(candidate))
            and np.max(np.abs(candidate)) <= 1e6
        ):
            if np.array_equal(candidate, x):
                return None

            if value(function, candidate) <= (
                current + 1e-4 * step * slope
            ):
                return candidate

        step *= 0.5

    return None


def solve(
    params: AdvancedParameters,
) -> AdvancedResult:

    x = np.array(
        params.initial_x,
        dtype=float,
    )

    function = params.function
    method = params.algorithm

    history = []

    velocity = np.zeros_like(x)
    inverse = np.eye(len(x))
    direction = -gradient(function, x)

    status = "max_iterations"
    reason = "Iteration limit reached"

    for iteration in range(
        params.max_iterations + 1
    ):
        g = gradient(function, x)
        loss = value(function, x)

        norm = float(
            np.linalg.norm(g)
        )

        history.append({
            "iteration": iteration,
            "x": x.tolist(),
            "loss": loss,
            "gradient": g.tolist(),
            "gradient_norm": norm,
        })

        # Stopping criterion
        if norm <= params.tolerance:
            status = "converged"
            reason = "Gradient norm is below tolerance"
            break

        if np.max(np.abs(x)) > 1e6:
            status = "diverged"
            reason = "Iterate exceeded safety limit"
            break

        if iteration == params.max_iterations:
            break

        # Gradient Descent
        if method == "gradient_descent":
            candidate = (
                x - params.learning_rate * g
            )

        # Momentum
        elif method == "momentum":
            velocity = (
                params.momentum * velocity
                - params.learning_rate * g
            )

            candidate = x + velocity

        # Damped Newton
        elif method == "newton":
            H = hessian(function, x)

            try:
                np.linalg.cholesky(H)

                p = np.linalg.solve(H, -g)

            except np.linalg.LinAlgError:
                p = -g

            if (
                not np.all(np.isfinite(p))
                or float(g @ p) >= 0
            ):
                p = -g

            candidate = armijo(
                function,
                x,
                g,
                p,
            )

        # BFGS
        elif method == "bfgs":
            p = -inverse @ g

            if (
                not np.all(np.isfinite(p))
                or float(g @ p) >= 0
            ):
                inverse = np.eye(len(x))
                p = -g

            candidate = armijo(
                function,
                x,
                g,
                p,
            )

            if candidate is not None:
                s = candidate - x

                y = (
                    gradient(function, candidate)
                    - g
                )

                curvature = float(y @ s)

                threshold = (
                    1e-12
                    * np.linalg.norm(s)
                    * np.linalg.norm(y)
                )

                if (
                    curvature > threshold
                    and curvature > 0
                ):
                    rho = 1.0 / curvature

                    V = (
                        np.eye(len(x))
                        - rho * np.outer(s, y)
                    )

                    inverse = (
                        V @ inverse @ V.T
                        + rho * np.outer(s, s)
                    )

        # Linear Conjugate Gradient
        else:
            A = hessian(function, x)

            denominator = float(
                direction @ A @ direction
            )

            if (
                denominator <= 0
                or not np.isfinite(denominator)
            ):
                status = "stalled"
                reason = "Invalid CG search direction"
                break

            squared_norm = float(g @ g)

            candidate = (
                x
                + (squared_norm / denominator)
                * direction
            )

            next_g = gradient(
                function,
                candidate,
            )

            beta = (
                float(next_g @ next_g)
                / squared_norm
            )

            direction = (
                -next_g + beta * direction
            )

        if (
            candidate is None
            or np.array_equal(candidate, x)
        ):
            status = "stalled"
            reason = "No numerically useful step found"
            break

        if (
            not np.all(np.isfinite(candidate))
            or np.max(np.abs(candidate)) > 1e12
        ):
            status = "diverged"
            reason = (
                "Next iterate exceeded "
                "numerical safety limit"
            )
            break

        x = candidate

    return AdvancedResult(
        algorithm=method,
        function=function,
        initial_x=params.initial_x,
        learning_rate=params.learning_rate,
        final_x=x.tolist(),
        final_loss=value(function, x),
        iterations=len(history) - 1,
        status=status,
        stop_reason=reason,
        history=history,
    )
