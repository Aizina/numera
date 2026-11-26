
from math import isfinite


def objective_function(x: float) -> float:
    return x ** 2


def derivative(x: float) -> float:
    return 2 * x


def gradient_descent(
    initial_x: float,
    learning_rate: float,
    max_iterations: int,
    tolerance: float = 1e-6,
) -> dict:
    if not isfinite(initial_x) or abs(initial_x) > 10:
        raise ValueError("Initial x must be between -10 and 10")

    if not isfinite(learning_rate) or not 0 < learning_rate <= 1.5:
        raise ValueError("Learning rate must be in (0, 1.5]")

    if not 1 <= max_iterations <= 1000:
        raise ValueError("Iterations must be between 1 and 1000")

    if not isfinite(tolerance) or tolerance <= 0:
        raise ValueError("Tolerance must be positive")

    x = float(initial_x)
    history = []

    for iteration in range(max_iterations + 1):
        gradient = derivative(x)
        loss = objective_function(x)

        history.append({
            "iteration": iteration,
            "x": x,
            "loss": loss,
            "gradient": gradient,
        })

        if abs(gradient) <= tolerance:
            status = "converged"
            break

        if abs(x) > 1e6:
            status = "diverged"
            break

        if iteration == max_iterations:
            status = "max_iterations"
            break

        x = x - learning_rate * gradient

    return {
        "algorithm": "gradient_descent",
        "function": "x_squared",
        "initial_x": initial_x,
        "learning_rate": learning_rate,
        "final_x": x,
        "final_loss": objective_function(x),
        "iterations": len(history) - 1,
        "status": status,
        "history": history,
    }
