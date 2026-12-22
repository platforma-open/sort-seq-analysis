import { awaitStableState, tplTest } from "@platforma-sdk/test";
import { deepStrictEqual } from "node:assert";
import { resolve } from "node:path";

// Build the workflow first. Rendering a plan requires a backend, but runs no jobs.
tplTest.skipIf(!process.env.PL_ADDRESS)(
  "Scoring keeps four CPUs and doubles reads and annotation requests",
  async ({ helper }) => {
    const result = await helper.renderTemplate(
      false,
      {
        type: "from-file",
        path: resolve(
          import.meta.dirname,
          "../../workflow/dist/tengo/tpl/test.requests.test.plj.gz",
        ),
      },
      ["attempts"],
      () => ({}),
    );
    const attempts = await awaitStableState(
      result.computeOutput("attempts", (a) => a?.getDataAsJson()),
      30000,
    );
    const GiB = 2 ** 30;
    deepStrictEqual(attempts, [
      { cpu: 4, small: 4 * GiB, large: 60 * GiB },
      { cpu: 4, small: 8 * GiB, large: 120 * GiB },
      { cpu: 4, small: 16 * GiB, large: 240 * GiB },
    ]);
  },
);
