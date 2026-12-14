---
"@platforma-open/milaboratories.sort-seq-analysis.block": patch
"@platforma-open/milaboratories.sort-seq-analysis.workflow": patch
"@platforma-open/milaboratories.sort-seq-analysis.kind": patch
---

The scoring step requests memory from the size of the reads table instead of a fixed 16 GiB, so large experiments get the memory they need while small ones keep a 4 GiB minimum. The variant and parent tables and the result imports are sized from their input by the SDK instead of a fixed 8 GiB. A step that runs out of memory now retries up to twice, each time with double the memory.
