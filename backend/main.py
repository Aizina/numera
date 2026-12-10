from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from routers.optimization import router as optimization_router
from algorithms.gradient_descent import gradient_descent
from routers.auth import router as auth_router
from routers.experiments import router as experiments_router


app = FastAPI(
    title="Numera API",
    description="Computational Mathematics and Data Science API",
    version="0.4.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_methods=[
        "GET",
        "POST",
        "PUT",
        "DELETE",
    ],
    allow_headers=[
        "Content-Type",
        "Authorization",
    ],
)

app.include_router(auth_router)
app.include_router(experiments_router)
app.include_router(optimization_router)


class GradientDescentRequest(BaseModel):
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
        default=30,
        ge=1,
        le=1000,
    )


@app.get("/")
def root():
    return {
        "name": "Numera API",
        "version": "0.4.0",
        "status": "running",
    }


@app.get("/api/health")
def health_check():
    return {"status": "ok"}


@app.post("/api/optimization/gradient-descent")
def run_gradient_descent(
    request: GradientDescentRequest,
):
    return gradient_descent(
        initial_x=request.initial_x,
        learning_rate=request.learning_rate,
        max_iterations=request.max_iterations,
    )