# @platforma-open/milaboratories.sort-seq-analysis.block

## 2.1.0

### Patch Changes

- f09be44: The block declares `applyParams`, the inverse of `templateParams`: params set the dataset, the metadata columns, the gate ladder and the run recipe, and keep the subtitle, the table states and the charts of a configured block.
- 8179c81: Update SDK to 1.97.

## 2.0.1

## 2.0.0

### Major Changes

- 04203fc: Columns are stored by their result-pool column ids: the dataset and the condition, gate and sort-fraction columns. The gates of the gate order, the unsorted input and the excluded conditions are stored as column value references of the gate and condition columns, so the block that produced the metadata knows which of its values this block uses; the ranks the workflow receives are keyed by the same references. The model finds columns and builds the options of every column picker through the column collection API instead of the deprecated result pool API, and the workflow takes every column through a column bundle. The model gives the value options of each metadata column on offer, and the settings panel reads the values through them, so a column of any storage format can be picked from; a picked column whose values cannot be read, or that its block no longer produces, says so under its picker. The run statistics take the sample names from the model. The snapshots of the gate and condition columns' values, written when a column is picked, are stored as column value references of that column too.
  Opening a project created before this change keeps its dataset, and clears its condition, gate and sort-fraction columns, the gate order, the unsorted input, the excluded conditions and the value snapshots, since they were stored by ids anchored to the dataset and as plain values, which name no producing block. The condition and gate columns have to be picked again before the block runs; picking the gate column seeds the gate order with every value of that column, so gates removed from the order before have to be removed again. The sort-fraction column, the unsorted input and the excluded conditions are optional, so the block runs without them: until they are picked again, the scores are not corrected for sort yield, no enrichment against the input is computed and every condition is scored. The initialization params of the kind carry the same ids and references, the value snapshots included, so templates made for an earlier version of the kind cannot be applied.
  Gates, the input and excluded conditions that are no longer among the values of their column stay selected and are marked as not available instead of being removed silently, with a tooltip naming the block that was to provide them, as a link to it, and what went wrong. Picking another gate or condition column still resets the values picked in it and rewrites its snapshot. No check that disables the run is removed: a gate column with no values, a gate or an input the gate column does not carry, and every condition excluded still disable it.

### Minor Changes

- e12cd79: Update the SDK and accept a subset filter (e.g. a Repertoire Labeling label) with the input dataset. The dataset list is built with buildDatasetOptions (requireEnrichments: false). The subset restricts the reads before the analysis, so gate frequencies, enrichments and mean bins are computed within the subset and differ from a full-data run; if the parent variant is outside the subset, Mean bin vs parent and the wild-type baseline are not produced. Outputs of a subset run carry pl7.app/inputSubset in their domain and a trace rooted in the subset, so their labels name it. Unfiltered runs are unchanged.

## 1.2.3

### Patch Changes

- 57a9b1d: Release every package through npm trusted publishing (OIDC) so each package's trusted publisher is used before it expires.

## 1.2.2

### Patch Changes

- 1f68a5d: Fix column traces

## 1.2.1

### Patch Changes

- 77cb003: Tell nucleotide and protein-level columns apart in their trace, so derived labels read "NT Variants" and "AA Variants" instead of "NT Variants" twice

## 1.2.0

### Minor Changes

- 99d1d72: Per-position baseline: a reference value for the parent residue

  A **Per-position baseline** checkbox in the settings drawer, and the columns it produces. The
  baseline is measured from the parent's synonymous variants — same protein, different DNA — so each
  position gets its own value, and the Mutation Explorer draws it in the parent row of the mutation
  map as the reference every other cell is read against.

  The checkbox appears on a nucleotide-level dataset when the run names an unsorted input.

  What a run with it on produces:

  - **Baseline** per gate per position on `[parentId, position]`, keyed on the profiler's own
    position labels, so the Mutation Explorer draws it directly.
  - **Baseline** per gate on `[parentId]` — the same measurement pooled over the whole sequence.
  - The per-gate level also rides as an annotation on each enrichment column, so a consumer reads it
    without a second query.

  Each baseline is a level — the median of the set — and the count of variants behind it.

## 1.1.2

### Patch Changes

- 5fd1d4a: Update SDK: PlAgDataTable no longer recreates its grid in an endless loop

## 1.1.1

### Patch Changes

- ea684c4: Republish the software package off version 1.1.0

  The binary registry already held `software/.../main/1.1.0.tgz`, uploaded on 13 August from a much
  older source tree. The 1.1.0 release did not replace it, so the block paired its new workflow with
  that old Python and every run failed with `unrecognized arguments: --positions --parents`.

  No behaviour changes. This moves every package to 1.1.1, which is free on both registries.

  Column labels are also put in title case, so "Mean bin vs parent" now reads "Mean Bin vs Parent".
  Only the display labels change; column names, domains and values are untouched.

## 1.1.0

### Minor Changes

- 6d40a83: Optional per-gate enrichment, nucleotide-level scores, renamed score columns

  - **Per-gate enrichment**. Name the gate value holding your unsorted library and
    the run emits one enrichment per condition and gate. Ordering the gates and naming an input are
    independent, so a run can produce either set of scores or both. A variant missing from a gate
    scores 0, and for the enrichment the read-count floor counts the variant's input reads.
  - **Nucleotide datasets** are scored per nucleotide variant and rolled up per protein by pooling
    their reads. Each protein enrichment carries an **error** in the same units: the larger of the
    read-count error and the disagreement between the protein's nucleotide variants.
  - The two score columns are renamed to the words the field uses: **Mean bin** and **Mean bin vs
    parent**. Column names and values are unchanged.
  - **Breaking for downstream picks:** both score columns now carry a `pl7.app/alphabet` domain
    (`aminoacid` or `nucleotide`), so the protein and nucleotide levels of one run can be told
    apart. A block that picked one of them before the upgrade, such as the Mutation Explorer's
    score list, must pick it again after this block re-runs.

## 1.0.6

### Patch Changes

- 1958a6c: Re-enable the CI test phase and raise the SDK catalog to latest.

## 1.0.5

### Patch Changes

- 4945fef: Pool replicate samples instead of refusing the run

  A condition-and-gate group holding more than one sample used to fail the run. Its reads are
  now summed, matching what `titeseq-analysis` and `clonotype-enrichment` already do.

  The pooling is reported rather than silent, which is the objection the original refusal was
  raised against: the manifest gains a `pooledGroups` list, the run log names every merged
  group and its samples, and the Run statistics dialog shows a warning listing them. The dialog
  resolves sample ids to sample labels through the sample axis's label column, so the alert
  names samples the way the user does. Only retained conditions are reported — an excluded
  condition is not part of the run. Where replicates supplied different sort fractions, the
  non-null values are averaged and that is flagged separately.

  Two things broke quietly on replicate samples and are fixed at the source, by pooling before
  anything reads the table: the read-distribution file emitted duplicate `(variantKey, gate)`
  keys, and the sort-fraction check counted a twice-collected gate's fraction twice and refused
  runs that were entirely valid.

  This is temporary. It does not decide whether replicates should be pooled at all rather than
  scored separately, nor what to do when they disagree on the sort fraction.

## 1.0.4

### Patch Changes

- d3a1dba: Migrate to the latest block template and declare the block kind.

  Adds the mandatory `kind/` package with the block's init-params contract: the condition, gate
  and sort-fraction column refs, the gate ladder, and the value snapshots a template needs to
  arrive runnable. The model is built with the kind and projects the same fields back out
  through `templateParams`.

  Also takes the block through the canonical SDK upgrade — model/ui-vue 1.83.x, workflow-tengo
  6.8.3, tengo-builder 4.0.23, block-tools 2.14.3.

## 1.0.3

### Patch Changes

- 97db2d1: Gate order is a selection, not a ranking of every value the gate column carries

  The block no longer refuses to run until every distinct value of the gate column has been
  given an order position. The gate column of a real sort-seq run routinely carries values
  that are not rungs on the binding ladder — an unsorted input, a specificity arm, a
  stability arm — and demanding a rank for each refused configurations the computation runs
  perfectly well.

  The ordered list is now the run's gate scope: the gates it holds, in the order it holds
  them, are the ladder, and removing a value takes it and its samples out of the run. Ranks
  stay contiguous from 1 over the gates that remain, so a removal leaves no gap that would
  shift every score.

  - **Model** — the coverage check is gone; what remains is that the list is non-empty and
    names nothing the column does not carry.
  - **Computation** — rows outside the declared ladder are dropped before the depths are
    taken, so an unselected gate contributes to neither sum of the weighted mean. Its
    samples are likewise outside the one-sample-per-group and sort-fraction refusals, and
    its fraction is not part of a condition's sum.
  - **A condition whose every sample sits in an unselected gate** is dropped from the run,
    exactly as an excluded condition is, rather than scored to an empty file.

## 1.0.2

### Patch Changes

- bd2c759: Release fix

## 1.0.1

### Patch Changes

- 2efd95b: Sort-Seq Analysis — first implementation.

  Scores protein variants from a sort-seq (FACS bin) experiment. Per condition the block emits the
  read-weighted mean of the gate ranks each variant sorted into (`pl7.app/facsBin/gateRankMean`) and that
  value minus the parent's (`pl7.app/facsBin/binScore`), both keyed on the profiler's variant axis and
  carrying the condition — and, on the bin score, the reference mode — as matchable domain keys.

  - **software** — the score computation as a Python package on the scientific-slim runenv, with its own
    pytest suite pinning the arithmetic clause by clause against hand-computed numbers.
  - **workflow** — resolves the inputs against the abundance anchor, exports the reads and variants tables,
    invokes the entrypoint once, and constructs one PColumn per file the manifest names.
  - **model** — the seven-argument surface with every configuration rule validated before the run, the four
    option lists, and the outputs the three views read.
  - **ui** — one settings drawer plus Results, Read distribution and Run summary.

  Integration tests against the real upstream chain are not in this change.
