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

## Experiment API

All experiment endpoints require authentication.

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/experiments | Create an experiment |
| GET | /api/experiments | List experiments |
| GET | /api/experiments/{id} | Get experiment details |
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