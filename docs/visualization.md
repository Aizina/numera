# Scientific Visualization

## Overview

Numera provides interactive scientific visualizations
for numerical optimization experiments.

Visualizations are implemented using Plotly.js.

## Supported charts

- Objective function convergence
- Gradient norm convergence
- Linear and logarithmic scales
- Two-dimensional contour plots
- Interactive three-dimensional surfaces
- Optimization trajectories
- Multi-experiment comparison

## Mathematical landscapes

Objective function values are calculated by the Python
mathematical engine on a 61 x 61 coordinate grid.

For problems with more than two dimensions, two coordinates
are selected for visualization. All remaining coordinates
are fixed at their initial values.

The optimization trajectory is projected onto the selected
coordinate plane.

For example, request `GET /api/experiments/12/landscape?axis_x=2&axis_y=0&range_mode=trajectory`
to plot x₃ horizontally and x₁ vertically. Axis indices start at zero and
must be distinct. The grid entry `z[row][col]` corresponds to `x[col]`
and `y[row]`. The default `focus` range separates visible path segments
where the trajectory leaves the frame. Use `trajectory` to see every step.

Hover over a projected point to compare its slice height (`z`) with
the recorded objective (`loss`). For example, on Sphere with initial
point (4, −3, 2), fixing x₁ at 4 gives a slice height of 16 at the
projected origin, even when the optimizer reaches zero loss.

## Logarithmic visualization

Values below 1e-30 are displayed at 1e-30 when using
a logarithmic convergence scale.

The original numerical values remain unchanged.

Surface values can also be displayed using the transformation:

log10(1 + f(x))

## Experiment comparison

Users can compare between two and five saved experiments.

The comparison includes:

- Objective function values
- Gradient norms
- Final numerical accuracy
- Iteration counts
- Termination status
- Experimental parameters

## Reference experiments

These runs used engine 2.0.0, a limit of 5,000 iterations and a stopping
threshold of 1e-6 for the Euclidean gradient norm. To reproduce them,
save each row in Optimization, then select the runs for one objective
in Compare. GD denotes gradient descent. The numbers in parentheses
give the learning rate. Momentum used a coefficient of 0.9.

### Rosenbrock from (−1.2, 1)

| Method | Iterations | Final objective | Gradient norm | Stop |
| --- | ---: | ---: | ---: | --- |
| GD (0.001) | 5000 | 3.761e-3 | 5.761e-2 | Limit |
| Momentum (0.001) | 3020 | 1.248e-12 | 9.985e-7 | Converged |
| Newton | 21 | 3.744e-21 | 4.473e-10 | Converged |
| BFGS | 34 | 2.746e-17 | 8.835e-8 | Converged |

The linear scale emphasizes the initial drop from 24.2. Switch to
logarithmic gradient norm to see how far GD remains above the threshold.
Zoom to the first 40 iterations to compare Newton and BFGS.

![Rosenbrock gradient norms](figures/rosenbrock-gradient_norm-log.png)

### Ill-conditioned quadratic from (3, 1)

| Method | Iterations | Final objective | Gradient norm | Stop |
| --- | ---: | ---: | ---: | --- |
| GD (0.005) | 2976 | 4.968e-13 | 9.968e-7 | Converged |
| GD (0.015) | 987 | 4.970e-13 | 9.970e-7 | Converged |
| Newton | 1 | 0 | 0 | Converged |
| BFGS | 4 | 6.705e-21 | 1.158e-9 | Converged |
| Conjugate gradient | 2 | 1.806e-27 | 6.010e-13 | Converged |

For f(x, y) = (x² + 100y²)/2, the two GD step sizes multiply y by
0.5 and −0.5 respectively. Only the second crosses the valley on each
step. The contour plot reveals these sign changes, which disappear
when y is squared. The larger step also shrinks x faster.
Newton solved the quadratic in one step and linear conjugate gradient
in two, as predicted for this positive definite two-dimensional problem.
Newton's zero appears at the display floor on the log plot.

![Quadratic objective values](figures/quadratic-loss-log.png)

## Export

All interactive charts can be exported as PNG images.

The original numerical iteration history can be exported
as CSV through the experiment details page.

## Security

Visualization endpoints require authentication.

Users can only access visualizations and results belonging
to their own experiments.

## Limitations

Multidimensional slices do not represent the complete
objective function landscape.

Projected trajectory heights may differ from actual
objective function values for problems above two dimensions.

The focus range may exclude iterations outside the
displayed region.

Iteration counts alone do not measure computational
efficiency.

## AI assistance

OpenAI ChatGPT was used in helping to draft visualization code,
documentation and automated tests.
