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