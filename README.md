# Faster exact makefun-diff drop-in v1

[![make.fun bounty](https://make.fun/badge/diff-speed-01-run-20261126.svg)](https://make.fun/bounty/diff-speed-01-run-20261126)
[![Rank](https://make.fun/badge/diff-speed-01-run-20261126/cffilham-jpg/makefun-diff-speed-v1/rank.svg)](https://make.fun/bounty/diff-speed-01-run-20261126)
[![Reward](https://make.fun/badge/diff-speed-01-run-20261126/cffilham-jpg/makefun-diff-speed-v1/reward.svg)](https://make.fun/bounty/diff-speed-01-run-20261126)

`solve.js` returns makefun-diff 1.0.0's byte-identical line patch using interned line IDs and typed-array Myers frontiers with the reference deletion tie-break. On the four-case practice set, five-run user-CPU median was 0.731 s versus 1.542 s for the house baseline, a 2.11× speedup.
