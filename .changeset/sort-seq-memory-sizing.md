---
"@platforma-open/milaboratories.sort-seq-analysis.block": patch
"@platforma-open/milaboratories.sort-seq-analysis.workflow": patch
"@platforma-open/milaboratories.sort-seq-analysis.kind": patch
---

Scoring requests memory based on the sizes of the reads and optional annotation tables. The minimum is 16 GiB when an input gate is set and more than eight gates are ranked, and 4 GiB otherwise. The SDK sizes reads, variant and parent exports and per-variant result imports from their inputs. Backends without input sizing keep the previous reservations. On supported queues, scoring and automatically sized steps retry up to twice after running out of memory, doubling the request each time.
