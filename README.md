# Numera

Computational Mathematics & Data Science Laboratory.

## Project overview

Numera is a web-based scientific computing platform for
numerical optimization, mathematical modeling, data analysis,
and reproducible computational experiments.

The project is being developed as part of the University of
Helsinki Full Stack Web Development Project, targeting 10 ECTS.

## Technologies

- Next.js
- React
- TypeScript
- Tailwind CSS
- Python
- FastAPI
- Pytest
- PostgreSQL
- SQLAlchemy
- Alembic
- Docker Compose
- Argon2 password hashing
- Database-backed session authentication
- NumPy
- SciPy
- Plotly.js
- WebGL-based scientific visualization

## Current functionality

### Numerical Optimization

- Gradient descent implementation
- Configurable optimization parameters
- Convergence visualization
- Detailed iteration history

### Authentication

- User registration
- Email and password authentication
- Argon2 password hashing
- Database-backed sessions
- Secure HttpOnly cookies
- Protected user dashboard
- Session invalidation on logout

### Infrastructure

- PostgreSQL database
- SQLAlchemy ORM
- Alembic database migrations
- Docker Compose development environment
- Automated backend tests

### Experiment Management

- Persistent storage of mathematical experiments in PostgreSQL.
- Full CRUD functionality for saved experiments.
- User-specific research workspaces.
- Experiment search, filtering, sorting, and pagination.
- Server-side numerical computation and input validation.
- Preservation of algorithm parameters and iteration history.
- Algorithm version tracking.
- Re-execution of saved experiments without overwriting results.
- CSV export of computational results.
- Interactive convergence visualization.
- Ownership-based access control.
- Automated tests for experiment management and authorization.

### Advanced Mathematical Engine

- Multidimensional numerical optimization (2–10 dimensions).
- Gradient Descent and Momentum.
- Damped Newton's Method.
- BFGS quasi-Newton optimization.
- Linear Conjugate Gradient.
- Sphere, Rosenbrock and ill-conditioned quadratic benchmarks.
- Analytical gradient and Hessian computation.
- Armijo backtracking line search.
- Gradient norm-based stopping criterion.
- Numerical validation against SciPy.
- Finite difference derivative verification.
- Persistent multidimensional experiments.
- Reproducible experiment parameters and CSV export.

[Mathematical engine documentation](docs/mathematical-engine.md)

### Advanced Scientific Visualization

- Interactive 3D objective function surfaces.
- Contour plots with optimization trajectories.
- Coordinate selection for multidimensional problems.
- Fixed-coordinate mathematical slices.
- Linear and logarithmic convergence plots.
- Gradient norm visualization.
- Comparison of up to five saved experiments.
- Numerical result comparison tables.
- Experimental parameter comparison.
- PNG chart export.
- Protected visualization endpoints.

[Visualization documentation](docs/visualization.md)
· [Nine runs on Rosenbrock and an ill-conditioned quadratic](docs/visualization.md#reference-experiments)

## Experiment API

All experiment endpoints require authentication.

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/experiments | Create an experiment |
| GET | /api/experiments | List experiments |
| GET | /api/experiments/{id} | Get experiment details |
| GET | /api/experiments/{id}/landscape | Get a 2D slice and projected trajectory |
| PUT | /api/experiments/{id} | Update metadata |
| DELETE | /api/experiments/{id} | Delete experiment |
| POST | /api/experiments/{id}/rerun | Reproduce an experiment |
| GET | /api/experiments/{id}/export | Export results as CSV |

## Development status

Work in progress.

## Work hours

[Time tracking](docs/time-tracking.md)

## Use of generative AI

OpenAI ChatGPT (GPT-6.2) is used for project planning,
architecture suggestions, explanations,
debugging assistance, and documentation drafting.


Tests were mostly written by openAI ChatGPT and they are written so in their comments. 

## Deployment

Not yet deployed.
