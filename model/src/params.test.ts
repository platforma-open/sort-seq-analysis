import type { BlockParams } from "@platforma-open/milaboratories.sort-seq-analysis.kind";
import {
  createColumnValueId,
  createGlobalPObjectId,
  createPlDataTableStateV2,
} from "@platforma-sdk/model";
import { describe, expect, test } from "vitest";
import { blockDataModel, defaultDistributionGraphState } from "./dataModel";
import { applyParams, templateParams } from "./params";
import type { BlockData } from "./types";

const dataset = createGlobalPObjectId("clonotyping", "abundance");
const subset = createGlobalPObjectId("labeling", "lead");
const condition = createGlobalPObjectId("samples", "metadata.condition");
const gate = createGlobalPObjectId("samples", "metadata.gate");
const fraction = createGlobalPObjectId("samples", "metadata.fraction");
const otherGate = createGlobalPObjectId("samples", "metadata.bin");

const gateValue = (value: string) => createColumnValueId({ column: gate, value });
const conditionValue = (value: string) => createColumnValueId({ column: condition, value });

const defaults = (): BlockData => blockDataModel.getDefaultData().data;

/** Params as the block receives them: they cross a JSON boundary, which drops undefined keys. */
const viaJson = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

/** Every field the kind describes, set. */
function fullParams(): BlockParams {
  return {
    abundanceRef: dataset,
    filterRef: subset,
    conditionColumnRef: condition,
    gateColumnRef: gate,
    sortFractionColumnRef: fraction,
    gateOrder: [gateValue("NEG"), gateValue("LOW"), gateValue("HIGH")],
    gateValues: [gateValue("HIGH"), gateValue("INPUT"), gateValue("LOW"), gateValue("NEG")],
    gateColumnLabel: "Gate",
    conditionValues: [conditionValue("A"), conditionValue("B")],
    excludedConditions: [conditionValue("B")],
    readFloor: 10,
    gatesOrdered: false,
    inputGate: gateValue("INPUT"),
    baseline: "sequence",
    baselineSequence: "WT",
  };
}

/** A configured block the user has also worked in: a subtitle, sorted tables, charts. */
function edited(): BlockData {
  return {
    ...defaults(),
    ...fullParams(),
    customBlockLabel: "Library 3 sort",
    resultsTableState: createPlDataTableStateV2(),
    ntResultsTableState: createPlDataTableStateV2(),
    distributionGraphStates: { A: defaultDistributionGraphState("Variant Frequency Top 20 — A") },
  };
}

/** Params naming another gate column and a smaller recipe than {@link fullParams}. */
function otherParams(): BlockParams {
  const bin = (value: string) => createColumnValueId({ column: otherGate, value });
  return {
    abundanceRef: dataset,
    conditionColumnRef: condition,
    gateColumnRef: otherGate,
    gateOrder: [bin("1"), bin("2")],
    gateValues: [bin("1"), bin("2"), bin("3")],
    gateColumnLabel: "Bin",
    conditionValues: [conditionValue("A"), conditionValue("B")],
  };
}

describe("data from params", () => {
  test("is what init(params) built before the block declared applyParams", () => {
    const params = fullParams();
    expect(applyParams(defaults(), viaJson(params))).toEqual({
      ...params,
      customBlockLabel: "",
      resultsTableState: createPlDataTableStateV2(),
      ntResultsTableState: createPlDataTableStateV2(),
      distributionGraphStates: {},
    });
  });

  test("with no params is the defaults", () => {
    expect(applyParams(defaults(), {})).toEqual(defaults());
  });
});

describe("templateParams(applyParams(d, p)) does not depend on d", () => {
  const cases: [string, BlockParams][] = [
    ["full params", fullParams()],
    ["other params", otherParams()],
    ["empty params", {}],
  ];
  const datas: [string, () => BlockData][] = [
    ["defaults", defaults],
    ["edited data", edited],
  ];

  for (const [paramsName, params] of cases) {
    for (const [dataName, data] of datas) {
      test(`${paramsName} onto ${dataName}`, () => {
        const p = viaJson(params);
        expect(viaJson(templateParams(applyParams(data(), p)))).toEqual(
          viaJson(templateParams(applyParams(defaults(), p))),
        );
      });
    }
  }
});

describe("applyParams(d, templateParams(d)) is d", () => {
  test("on the defaults", () => {
    const data = defaults();
    expect(applyParams(data, viaJson(templateParams(data)))).toEqual(data);
  });

  test("on edited data", () => {
    const data = edited();
    expect(applyParams(data, viaJson(templateParams(data)))).toEqual(data);
  });

  test("on data with only the dataset picked", () => {
    const data = { ...defaults(), abundanceRef: dataset };
    expect(applyParams(data, viaJson(templateParams(data)))).toEqual(data);
  });
});

describe("what the params set and what they keep", () => {
  test("the subtitle override, the table states and the chart states are kept", () => {
    const data = edited();
    const applied = applyParams(data, viaJson(otherParams()));
    expect(applied.customBlockLabel).toBe(data.customBlockLabel);
    expect(applied.resultsTableState).toBe(data.resultsTableState);
    expect(applied.ntResultsTableState).toBe(data.ntResultsTableState);
    expect(applied.distributionGraphStates).toBe(data.distributionGraphStates);
  });

  test("a field the params leave out takes its default, not the data's value", () => {
    const applied = applyParams(edited(), viaJson(otherParams()));
    expect(applied.filterRef).toBeUndefined();
    expect(applied.sortFractionColumnRef).toBeUndefined();
    expect(applied.excludedConditions).toEqual([]);
    expect(applied.readFloor).toBeUndefined();
    expect(applied.gatesOrdered).toBeUndefined();
    expect(applied.inputGate).toBeUndefined();
    expect(applied.baseline).toBeUndefined();
    expect(applied.baselineSequence).toBeUndefined();
  });

  test("the gate ladder and its snapshot are the params' own", () => {
    const params = otherParams();
    const applied = applyParams(edited(), viaJson(params));
    expect(applied.gateColumnRef).toBe(otherGate);
    expect(applied.gateOrder).toEqual(params.gateOrder);
    expect(applied.gateValues).toEqual(params.gateValues);
    expect(applied.gateColumnLabel).toBe("Bin");
  });
});
