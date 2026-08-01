# ADR 0004 — FPGA UART DMA with split ring ownership

**Status:** accepted, reconstructed<br>
**Applies to:** fixed-921600 Stage 2 console

## Context

At 921600 baud an 8.192 MHz Z80 cannot reliably service every PC16550 byte in a
traditional interrupt byte mover while also running applications. Direct FPGA
bus mastering introduces shared-pin and stale-BUSACK hazards.

## Decision

Let the FPGA request and synchronously confirm Z80 bus ownership, then transfer
UART bytes to/from fixed rings in physical SRAM page `0187`. DMA owns RX head
and TX tail; foreground owns RX tail and TX head. Use bounded bursts,
coalesced wake events, explicit init/resume/disable commands, RTS hysteresis,
CTS-aware TX, and a timeout that releases all pins and disables DMA.

## Consequences

- Normal console traffic no longer requires one CPU interrupt per byte.
- The page-`0187` layout and index ownership are a hardware/firmware ABI.
- Every asynchronous ready/grant input requires synchronization.
- UART/SRAM cycles need an explicit setup-active-recover timing engine.
- Warm boot can preserve rings and counters, while cold init must clear them.
- Failure is diagnosable through latched status and counters rather than an
  indefinitely held shared bus.
