
from typing import Annotated, Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    model_validator,
)


Algorithm = Literal[
    "gradient_descent",
    "momentum",
    "newton",
    "bfgs",
    "conjugate_gradient",
]

Objective = Literal[
    "sphere",
    "rosenbrock",
    "ill_conditioned",
]

Status = Literal[
    "converged",
    "diverged",
    "max_iterations",
    "stalled",
]

Coordinate = Annotated[
    float,
    Field(
        ge=-10,
        le=10,
        allow_inf_nan=False,
    ),
]


class AdvancedParameters(BaseModel):
    model_config = ConfigDict(extra="forbid")

    algorithm: Algorithm
    function: Objective

    initial_x: list[Coordinate] = Field(
        min_length=2,
        max_length=10,
    )

    learning_rate: float | None = Field(
        default=None,
        gt=0,
        le=1.5,
        allow_inf_nan=False,
    )

    momentum: float | None = Field(
        default=None,
        ge=0,
        lt=1,
        allow_inf_nan=False,
    )

    max_iterations: int = Field(
        default=1000,
        ge=1,
        le=5000,
    )

    tolerance: float = Field(
        default=1e-6,
        ge=1e-12,
        le=1e-2,
        allow_inf_nan=False,
    )

    @model_validator(mode="after")
    def check_algorithm(self):
        if self.algorithm in (
            "gradient_descent",
            "momentum",
        ):
            if self.learning_rate is None:
                self.learning_rate = 0.001

        elif self.learning_rate is not None:
            raise ValueError(
                "Learning rate is only used by "
                "gradient descent and momentum"
            )

        if self.algorithm == "momentum":
            if self.momentum is None:
                self.momentum = 0.9

        elif self.momentum is not None:
            raise ValueError(
                "Momentum coefficient is only "
                "used by momentum"
            )

        if (
            self.algorithm == "conjugate_gradient"
            and self.function == "rosenbrock"
        ):
            raise ValueError(
                "Linear CG requires a positive "
                "definite quadratic objective"
            )

        return self


class AdvancedIteration(BaseModel):
    iteration: int
    x: list[float]
    loss: float
    gradient: list[float]
    gradient_norm: float


class AdvancedResult(BaseModel):
    algorithm: Algorithm
    function: Objective
    initial_x: list[float]
    learning_rate: float | None
    final_x: list[float]
    final_loss: float
    iterations: int
    status: Status
    stop_reason: str
    history: list[AdvancedIteration]
