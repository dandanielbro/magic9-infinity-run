#!/bin/bash
# 同時跑全部測試：bash tools/test-all.sh
cd "$(dirname "$0")/.."; T=$(mktemp -d); pids=()
node tools/test-backend.js >"$T/0-unit" 2>&1 & pids+=($!)
for p in flow layout demo; do node tools/test-e2e.js $p >"$T/$p" 2>&1 & pids+=($!); done
rc=0; for p in "${pids[@]}"; do wait $p || rc=1; done
cat "$T"/*; rm -r "$T"; [ $rc = 0 ] && echo "全部通過" || echo "有測試失敗"; exit $rc
