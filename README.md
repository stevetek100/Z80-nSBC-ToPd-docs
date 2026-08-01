# Z80 nSBC ToPd engineering handbook

This repository publishes the architecture handbook for the complete Z80 nSBC
ToPd. It covers the external system boundary, three physical PCBAs, power and
clock/reset flow, console and ATA interfaces, FPGA behavior, ToPd-owned
firmware/software contracts, configuration history, reconstructed architecture
decisions, and verification claims.

It is intentionally documentation-only. The private engineering repository
retains RTL, firmware, PCB sources, programming images, HIL configuration, and
raw verification evidence. Contract snapshots and stable evidence identifiers
are exported here only after private consistency checks pass.

The rendered handbook is published at
<https://stevetek100.github.io/Z80-nSBC-ToPd-docs/>.

## Local build

```powershell
python -m pip install -r requirements-docs.txt
mkdocs build --strict
pnpm install --frozen-lockfile
pnpm docs:diagrams
```

Generated HTML is written to `site/` and is not committed.
