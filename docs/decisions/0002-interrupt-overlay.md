# ADR 0002 — IM0 vector injection and resident-page overlay

**Status:** accepted, reconstructed<br>
**Applies to:** Stage 2 FPGA and resident interrupt firmware

## Context

Stage 2 needs multiple prioritized sources and fixed resident vectors even when
application segment 0 maps ordinary RAM. Rewriting MMU registers during
acknowledge would create timing, nesting, and recovery hazards.

## Decision

Use Z80 interrupt mode 0. During acknowledge, the FPGA supplies a prioritized
`RST` opcode, latches the source, and overlays physical SRAM page `0187` on
logical segment 0. Firmware releases the overlay explicitly at port `14` and
finishes from a fixed segment-E epilogue.

## Consequences

- Application MMU state is preserved through interrupt service.
- Source priority and vector opcodes become a hardware/firmware ABI.
- Nested interrupts are inhibited while the overlay is active.
- Firmware must release the overlay before `RETI`, but cannot execute the
  release continuation from segment 0.
- Reset must always clear a stranded service latch.
