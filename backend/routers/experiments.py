import csv
import io
from typing import Annotated, Literal
from algorithms.optimizer import (
    solve,
    ADVANCED_VERSION,
)

from schemas.optimization import AdvancedParameters
from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Path,
    Query,
    Response,
    status,
)

from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, defer

from algorithms.gradient_descent import gradient_descent
from database import get_db
from models import Experiment, User
from routers.auth import get_current_user

from algorithms.visualization import build_landscape

from schemas.experiment import (
    ExperimentCreate,
    ExperimentUpdate,
    ExperimentParameters,
    ExperimentResponse,
    ExperimentListResponse,
    ExperimentStatus,
)


router = APIRouter(
    prefix="/api/experiments",
    tags=["Experiments"],
)

ALGORITHM = "gradient_descent"
ALGORITHM_VERSION = "1.0.0"

DatabaseSession = Annotated[
    Session,
    Depends(get_db),
]

CurrentUser = Annotated[
    User,
    Depends(get_current_user),
]

ExperimentId = Annotated[
    int,
    Path(ge=1, le=2147483647),
]

SortOrder = Literal[
    "newest",
    "oldest",
    "name",
    "loss",
]


def get_owned_experiment(
    experiment_id: int,
    user_id: int,
    db: Session,
) -> Experiment:
    statement = select(Experiment).where(
        Experiment.id == experiment_id,
        Experiment.user_id == user_id,
    )

    experiment = db.scalar(statement)

    if experiment is None:
        raise HTTPException(
            status_code=404,
            detail="Experiment not found",
        )

    return experiment


def create_saved_experiment(
    data: ExperimentCreate,
    user_id: int,
    db: Session,
) -> Experiment:
    parameters = data.parameters.model_dump(
        mode="json"
    )

    if isinstance(
        data.parameters,
        AdvancedParameters,
    ):
        result = solve(
            data.parameters
        ).model_dump(mode="json")

        algorithm = data.parameters.algorithm
        algorithm_version = ADVANCED_VERSION

    else:
        result = gradient_descent(
            **parameters
        )

        algorithm = ALGORITHM
        algorithm_version = ALGORITHM_VERSION

    experiment = Experiment(
        user_id=user_id,
        name=data.name,
        description=data.description,
        algorithm=algorithm,
        algorithm_version=algorithm_version,
        parameters=parameters,
        result=result,
        status=result["status"],
        final_loss=result["final_loss"],
    )

    db.add(experiment)
    db.commit()
    db.refresh(experiment)

    return experiment


@router.post(
    "",
    response_model=ExperimentResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_experiment(
    data: ExperimentCreate,
    db: DatabaseSession,
    user: CurrentUser,
):
    return create_saved_experiment(
        data,
        user.id,
        db,
    )


@router.get(
    "",
    response_model=ExperimentListResponse,
)
def list_experiments(
    db: DatabaseSession,
    user: CurrentUser,
    q: str = Query(default="", max_length=120),
    status_filter: ExperimentStatus | None = Query(
        default=None,
        alias="status",
    ),
    sort: SortOrder = "newest",
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
):
    conditions = [
        Experiment.user_id == user.id
    ]

    search = q.strip()

    if search:
        conditions.append(
            or_(
                Experiment.name.icontains(
                    search,
                    autoescape=True,
                ),
                Experiment.description.icontains(
                    search,
                    autoescape=True,
                ),
            )
        )

    if status_filter is not None:
        conditions.append(
            Experiment.status == status_filter
        )

    total_statement = (
        select(func.count())
        .select_from(Experiment)
        .where(*conditions)
    )

    total = db.scalar(total_statement) or 0

    statement = (
        select(Experiment)
        .options(defer(Experiment.result))
        .where(*conditions)
    )

    if sort == "oldest":
        statement = statement.order_by(
            Experiment.created_at.asc(),
            Experiment.id.asc(),
        )

    elif sort == "name":
        statement = statement.order_by(
            func.lower(Experiment.name).asc(),
            Experiment.id.asc(),
        )

    elif sort == "loss":
        statement = statement.order_by(
            Experiment.final_loss.asc(),
            Experiment.id.asc(),
        )

    else:
        statement = statement.order_by(
            Experiment.created_at.desc(),
            Experiment.id.desc(),
        )

    statement = statement.limit(limit).offset(offset)

    experiments = db.scalars(statement).all()

    return {
        "items": experiments,
        "total": total,
        "limit": limit,
        "offset": offset,
    }


@router.get(
    "/{experiment_id}",
    response_model=ExperimentResponse,
)
def get_experiment(
    experiment_id: ExperimentId,
    db: DatabaseSession,
    user: CurrentUser,
):
    return get_owned_experiment(
        experiment_id,
        user.id,
        db,
    )


@router.put(
    "/{experiment_id}",
    response_model=ExperimentResponse,
)
def update_experiment(
    experiment_id: ExperimentId,
    data: ExperimentUpdate,
    db: DatabaseSession,
    user: CurrentUser,
):
    experiment = get_owned_experiment(
        experiment_id,
        user.id,
        db,
    )

    experiment.name = data.name
    experiment.description = data.description

    db.commit()
    db.refresh(experiment)

    return experiment


@router.delete(
    "/{experiment_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    response_class=Response,
)
def delete_experiment(
    experiment_id: ExperimentId,
    db: DatabaseSession,
    user: CurrentUser,
):
    experiment = get_owned_experiment(
        experiment_id,
        user.id,
        db,
    )

    db.delete(experiment)
    db.commit()

    return Response(
        status_code=status.HTTP_204_NO_CONTENT
    )


@router.post(
    "/{experiment_id}/rerun",
    response_model=ExperimentResponse,
    status_code=status.HTTP_201_CREATED,
)
def rerun_experiment(
    experiment_id: ExperimentId,
    db: DatabaseSession,
    user: CurrentUser,
):
    original = get_owned_experiment(
        experiment_id,
        user.id,
        db,
    )

    if "function" in original.parameters:
        if original.algorithm_version != ADVANCED_VERSION:
            raise HTTPException(
                status_code=409,
                detail="Original algorithm version is unavailable",
            )

        parameters = AdvancedParameters.model_validate(
            original.parameters
        )

        if parameters.algorithm != original.algorithm:
            raise HTTPException(
                status_code=409,
                detail="Algorithm metadata mismatch",
            )

    else:
        if (
            original.algorithm != ALGORITHM
            or original.algorithm_version != ALGORITHM_VERSION
        ):
            raise HTTPException(
                status_code=409,
                detail="Original algorithm version is unavailable",
            )

        parameters = ExperimentParameters.model_validate(
            original.parameters
        )

    data = ExperimentCreate(
        name=f"{original.name[:112]} (rerun)",
        description=original.description,
        parameters=parameters,
    )

    return create_saved_experiment(
        data,
        user.id,
        db,
    )


@router.get("/{experiment_id}/export")
def export_experiment(
    experiment_id: ExperimentId,
    db: DatabaseSession,
    user: CurrentUser,
):
    experiment = get_owned_experiment(
        experiment_id,
        user.id,
        db,
    )

    output = io.StringIO(newline="")
    writer = csv.writer(output)

    parameters = experiment.parameters

    if "function" in parameters:
        dimension = len(
            parameters["initial_x"]
        )

        writer.writerow([
            "iteration",
            *[
                f"x_{i + 1}"
                for i in range(dimension)
            ],
            "loss",
            *[
                f"gradient_{i + 1}"
                for i in range(dimension)
            ],
            "gradient_norm",
            "algorithm",
            "algorithm_version",
            "function",
            *[
                f"initial_x_{i + 1}"
                for i in range(dimension)
            ],
            "learning_rate",
            "momentum",
            "max_iterations",
            "tolerance",
            "stop_reason",
        ])

        for point in experiment.result["history"]:
            writer.writerow([
                point["iteration"],
                *point["x"],
                point["loss"],
                *point["gradient"],
                point["gradient_norm"],
                experiment.algorithm,
                experiment.algorithm_version,
                parameters["function"],
                *parameters["initial_x"],
                parameters.get("learning_rate"),
                parameters.get("momentum"),
                parameters["max_iterations"],
                parameters["tolerance"],
                experiment.result["stop_reason"],
            ])

    else:
        writer.writerow([
            "iteration",
            "x",
            "loss",
            "gradient",
            "algorithm",
            "algorithm_version",
            "initial_x",
            "learning_rate",
            "max_iterations",
            "tolerance",
        ])

        for point in experiment.result["history"]:
            writer.writerow([
                point["iteration"],
                point["x"],
                point["loss"],
                point["gradient"],
                experiment.algorithm,
                experiment.algorithm_version,
                parameters["initial_x"],
                parameters["learning_rate"],
                parameters["max_iterations"],
                parameters["tolerance"],
            ])

    return Response(
        content=output.getvalue(),
        media_type="text/csv",
        headers={
            "Content-Disposition":
                f'attachment; filename="experiment-{experiment.id}.csv"',
            "Cache-Control": "private, no-store",
        },
    )


@router.get("/{experiment_id}/landscape")
def get_experiment_landscape(
    experiment_id: ExperimentId,
    db: DatabaseSession,
    user: CurrentUser,
    axis_x: int = Query(default=0, ge=0, le=9),
    axis_y: int = Query(default=1, ge=0, le=9),
    range_mode: Literal[
        "focus", "trajectory"
    ] = "focus",
):
    experiment = get_owned_experiment(
        experiment_id,
        user.id,
        db,
    )

    parameters = experiment.parameters

    if "function" not in parameters:
        raise HTTPException(
            status_code=422,
            detail=(
                "Landscape visualization requires "
                "a multidimensional experiment"
            ),
        )

    try:
        return build_landscape(
            function=parameters["function"],
            initial_x=parameters["initial_x"],
            history=experiment.result["history"],
            axis_x=axis_x,
            axis_y=axis_y,
            range_mode=range_mode,
        )

    except ValueError as error:
        raise HTTPException(
            status_code=422,
            detail=str(error),
        ) from error