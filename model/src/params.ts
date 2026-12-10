import type { BlockParams } from "@platforma-open/milaboratories.sort-seq-analysis.kind";
import type { BlockData } from "./types";

/**
 * The params a project exported as a template hands the block it seeds — the inverse of
 * {@link applyParams}, field for field: everything the user sets in the drawer, the value
 * snapshots included. Without the snapshots a templated gate ladder arrives unrunnable, and
 * making it runnable destroys the ladder.
 */
export function templateParams(data: BlockData): BlockParams {
  return {
    abundanceRef: data.abundanceRef,
    filterRef: data.filterRef,
    conditionColumnRef: data.conditionColumnRef,
    gateColumnRef: data.gateColumnRef,
    sortFractionColumnRef: data.sortFractionColumnRef,
    gateOrder: data.gateOrder,
    gateValues: data.gateValues,
    gateColumnLabel: data.gateColumnLabel,
    conditionValues: data.conditionValues,
    excludedConditions: data.excludedConditions,
    readFloor: data.readFloor,
    gatesOrdered: data.gatesOrdered,
    inputGate: data.inputGate,
    baseline: data.baseline,
    baselineSequence: data.baselineSequence,
  };
}

/**
 * Puts params onto block data — the inverse of {@link templateParams}. A block created from
 * params gets them on top of its defaults; a block reconfigured by them gets them on top of its
 * current data.
 *
 * Every field the params carry is one `templateParams` emits, so each is written from the params
 * and a field they leave out takes its default: no column, no value, an empty list. The fields
 * hold column ids and column value ids, with nothing per item to keep, so lists are taken whole.
 * The subtitle override, the table states and the chart states are not params and are kept.
 */
export function applyParams(data: BlockData, params: BlockParams): BlockData {
  return {
    ...data,
    abundanceRef: params.abundanceRef,
    filterRef: params.filterRef,
    conditionColumnRef: params.conditionColumnRef,
    gateColumnRef: params.gateColumnRef,
    sortFractionColumnRef: params.sortFractionColumnRef,
    gateOrder: params.gateOrder ?? [],
    gateValues: params.gateValues ?? [],
    gateColumnLabel: params.gateColumnLabel,
    conditionValues: params.conditionValues ?? [],
    excludedConditions: params.excludedConditions ?? [],
    // Absent rather than defaulted: no floor, ordered gates, no input, no baseline.
    readFloor: params.readFloor,
    gatesOrdered: params.gatesOrdered,
    inputGate: params.inputGate,
    baseline: params.baseline,
    baselineSequence: params.baselineSequence,
  };
}
