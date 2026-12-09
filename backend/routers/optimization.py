from fastapi import APIRouter

from algorithms.optimizer import solve

from schemas.optimization import (
    AdvancedParameters,
    AdvancedResult,
)


router = APIRouter(
    prefix="/api/optimization",
    tags=["Optimization"],
)


@router.post(
    "/solve",
    response_model=AdvancedResult,
)
def solve_optimization(
    parameters: AdvancedParameters,
):
    return solve(parameters)