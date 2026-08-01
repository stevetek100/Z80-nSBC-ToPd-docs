# ADR 0001 — Sixteen-segment, 4 KiB paged MMU

**Status:** accepted, reconstructed<br>
**Applies to:** current FPGA and monitor/Stage 2 firmware

## Context

The Z80 exposes a 16-bit, 64 KiB logical address space while the ToPd memory
population can exceed it. Recovery firmware also needs deterministic access to
internal FPGA ROM and selected external pages.

## Decision

Split the logical address into a 4-bit segment and 12-bit offset. Maintain
sixteen 16-bit physical-page registers, programmed through paired ports
`E0`–`FF`. Preserve the offset and use the selected page to drive extended
address lines and device-range decode.

## Consequences

- Any 4 KiB physical page can be mapped into any logical segment.
- A complete map requires only sixteen register values and can be changed
  segment by segment.
- Firmware must use the special even-port `(C)` write convention to update both
  bytes atomically.
- Device selection must reject every physical page outside an installed range.
- Interrupt and debugger overlays can replace an effective page without
  destroying application register state.
