# Architecture decisions

These records capture decisions whose rationale crosses RTL, hardware, and
firmware boundaries. They are retrospective reconstructions from the current
source, tests, and bring-up evidence; they were not necessarily written at the
time the original choice was made.

| ADR | Decision | Status |
| --- | --- | --- |
| [0001](0001-paged-mmu.md) | Use sixteen 4 KiB logical segments and 16-bit physical pages | accepted, reconstructed |
| [0002](0002-interrupt-overlay.md) | Supply IM0 vectors and overlay resident page `0187` during service | accepted, reconstructed |
| [0003](0003-breakpoint-injection.md) | Implement breakpoints by fetch substitution and overlays | accepted, reconstructed |
| [0004](0004-uart-dma-ownership.md) | Use FPGA bus-master DMA with split ring ownership | accepted, reconstructed |
| [0005](0005-guarded-ata-controls.md) | Guard ATA reset and chip selects with PC16550 outputs | accepted, reconstructed |

New cross-boundary decisions should add a new record rather than rewriting the
rationale of an accepted historical decision. A superseding ADR should link
both directions.
