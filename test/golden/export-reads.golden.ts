// After building workflow, with PL_ADDRESS set to a local Platforma backend:
// pnpm --dir test exec vitest run --config golden/vitest.config.mts
// The same headers and rows were verified against both export builders in 0573af5.
import { ML, awaitStableState, tplTest } from "@platforma-sdk/test";
import { deepStrictEqual, strictEqual } from "node:assert";

const sample = { name: "pl7.app/sampleId", type: "String" };
const key = { name: "pl7.app/vdj/clonotypeKey", type: "String" };
const specs = {
  residue: {
    kind: "PColumn",
    name: "pl7.app/repertoire/parentResidue",
    valueType: "String",
    axesSpec: [
      { name: "pl7.app/repertoire/parentId", type: "String" },
      { name: "pl7.app/repertoire/position", type: "String" },
    ],
  },
  abundance: {
    kind: "PColumn",
    name: "pl7.app/vdj/readCount",
    valueType: "Int",
    axesSpec: [sample, key],
  },
  first: { kind: "PColumn", name: "test/condition", valueType: "String", axesSpec: [sample] },
  second: { kind: "PColumn", name: "test/gate", valueType: "String", axesSpec: [sample] },
  fraction: { kind: "PColumn", name: "test/fraction", valueType: "Double", axesSpec: [sample] },
  subset: {
    kind: "PColumn",
    name: "pl7.app/tag",
    valueType: "Int",
    axesSpec: [key],
    annotations: { "pl7.app/isSubset": "true" },
  },
};

// Compare the actual TSV before processing. A shared key must survive in both samples.
tplTest(
  "export-reads with and without a subset",
  { timeout: 360000 },
  async ({ helper, driverKit }) => {
    const result = await helper.renderTemplate(
      false,
      { type: "from-file", path: "../workflow/dist/tengo/tpl/test.export-reads.test.plj.gz" },
      ["plain", "filtered", "positions"],
      (tx) => {
        const column = (keyLength: number, data: Record<string, number | string>) => {
          const ref = tx.createStruct(
            { name: "PColumnData/Json", version: "1" },
            JSON.stringify({ keyLength, data }),
          );
          tx.lockInputs(ref);
          return ref;
        };
        return {
          specs: tx.createValue(ML.Pl.JsonObject, JSON.stringify(specs)),
          residue: column(2, { '["p1","2"]': "A", '["p2","1"]': "Q" }),
          abundance: column(2, {
            '["s1","k1"]': 10,
            '["s1","k2"]': 5,
            '["s2","k2"]': 3,
            '["s2","k3"]': 7,
          }),
          first: column(1, { '["s1"]': "c1", '["s2"]': "c2" }),
          second: column(1, { '["s1"]': "g1" }),
          fraction: column(1, { '["s1"]': 0.25, '["s2"]': 0.75 }),
          subset: column(1, { '["k2"]': 1, '["k3"]': 1, '["k4"]': 1 }),
        };
      },
    );

    const checkRows = async (
      output: "plain" | "filtered" | "positions",
      expectedHeader: string,
      expected: string[],
    ) => {
      const handle = await awaitStableState(
        result.computeOutput(output, (acc, ctx) =>
          acc ? driverKit.blobDriver.getOnDemandBlob(acc.persist(), ctx).handle : undefined,
        ),
        300000,
      );
      const [header, ...data] = (await driverKit.blobDriver.getContent(handle!))
        .toString()
        .replace(/\r?\n$/, "")
        .split("\n");
      strictEqual(header, expectedHeader);
      deepStrictEqual(data.sort(), expected);
    };

    await checkRows("positions", "parentId\tposition\tresidue", ["p1\t2\tA", "p2\t1\tQ"]);
    await checkRows("plain", "sampleId\tvariantKey\treads\tcondition\tgate", [
      "s1\tk1\t10\tc1\tg1",
      "s1\tk2\t5\tc1\tg1",
      's2\tk2\t3\tc2\t""',
      's2\tk3\t7\tc2\t""',
    ]);
    await checkRows("filtered", "sampleId\tvariantKey\treads\tcondition\tgate\tsortFraction", [
      "s1\tk2\t5\tc1\tg1\t0.25",
      "s2\tk2\t3\tc2\t\t0.75",
      "s2\tk3\t7\tc2\t\t0.75",
    ]);
  },
);
