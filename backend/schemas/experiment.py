from datetime import datetime
from typing import Annotated, Literal
from schemas.optimization import (
    AdvancedParameters,
    AdvancedResult,
)
from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    StringConstraints,
)


ExperimentStatus = Literal[
    "converged",
    "diverged",
    "max_iterations",
    "stalled",
]

ExperimentName = Annotated[
    str,
    StringConstraints(
        strip_whitespace=True,
        min_length=2,
        max_length=120,
    ),
]

ExperimentDescription = Annotated[
    str,
    StringConstraints(
        strip_whitespace=True,
        max_length=2000,
    ),
]


class ExperimentParameters(BaseModel):
    model_config = ConfigDict(extra="forbid")

    initial_x: float = Field(
        default=4.0,
        ge=-10,
        le=10,
        allow_inf_nan=False,
    )

    learning_rate: float = Field(
        default=0.15,
        gt=0,
        le=1.5,
        allow_inf_nan=False,
    )

    max_iterations: int = Field(
        default=100,
        ge=1,
        le=1000,
    )

    tolerance: float = Field(
        default=1e-6,
        ge=1e-12,
        le=1e-2,
        allow_inf_nan=False,
    )


class ExperimentCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: ExperimentName
    description: ExperimentDescription = ""

    parameters: (
        ExperimentParameters | AdvancedParameters
    )


class ExperimentUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: ExperimentName
    description: ExperimentDescription


class IterationResponse(BaseModel):
    iteration: int
    x: float
    loss: float
    gradient: float


class OptimizationResult(BaseModel):
    algorithm: str
    function: str
    initial_x: float
    learning_rate: float
    final_x: float
    final_loss: float
    iterations: int
    status: ExperimentStatus
    history: list[IterationResponse]


class ExperimentSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    description: str
    algorithm: str
    algorithm_version: str
    status: ExperimentStatus
    final_loss: float
    created_at: datetime
    updated_at: datetime


class ExperimentResponse(ExperimentSummary):
    parameters: (
        ExperimentParameters | AdvancedParameters
    )

    result: (
        OptimizationResult | AdvancedResult
    )


class ExperimentListResponse(BaseModel):
    items: list[ExperimentSummary]
    total: int
    limit: int
    offset: int