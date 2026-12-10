# Mathematical Engine

## Overview

Numera provides implementations of numerical optimization
algorithms for multidimensional unconstrained optimization.

The current engine supports problems with dimensions
between 2 and 10.

## Implemented algorithms

- Gradient Descent
- Momentum
- Damped Newton's Method
- BFGS
- Linear Conjugate Gradient

## Benchmark functions

- Sphere
- Rosenbrock
- Ill-conditioned positive definite quadratic

## Stopping criterion

An experiment is considered converged when the Euclidean
norm of the gradient is less than or equal to the specified
tolerance.

Other termination conditions include:

- Maximum iteration count
- Numerical divergence limits
- Numerical stagnation or unsuccessful line search

## Mathematical validation

The objective functions, gradients, and Hessians
are validated against SciPy reference implementations
and finite difference approximations.

Numerical algorithms are tested against known analytical
solutions and selected SciPy optimization routines.

## Reproducibility

Each saved experiment includes:

- Algorithm name and version
- Objective function
- Initial point
- Optimization parameters
- Complete iteration history
- Final objective value
- Termination status and stopping reason

Legacy one-dimensional experiments use version 1.0.0.
The multidimensional optimization engine uses version 2.0.0.

## Limitations

Linear conjugate gradient is restricted to symmetric
positive definite quadratic problems.

The convergence criterion does not independently prove
that a stationary point is a global minimum.

Iteration counts alone are insufficient for measuring
computational efficiency.

Numerical results may vary slightly across software
versions and computing environments.

## AI assistance

OpenAI ChatGPT was used to draft the implementation,
mathematical documentation, and automated tests.