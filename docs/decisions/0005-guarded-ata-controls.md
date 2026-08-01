# ADR 0005 — Guard ATA reset and selects with PC16550 outputs

**Status:** accepted, reconstructed retrospectively  
**Decision date:** reconstructed from 2026-07-23 diagnosis and validation

## Context

The original J7 cable placed ATA `nRESET` and both chip selects on 8255 Port C.
Writing an 8255 mode word clears its output latches. Oscilloscope evidence
showed 2.15 µs low pulses on `nDIOW` and `nRESET`; the drive re-entered busy at
every output-to-input turnaround, cancelling commands before they could be read.

## Decision

Keep ATA data, address, `nDIOR`, and `nDIOW` on the 8255, but move ATA
`nRESET`, command select, and control select to PC16550 `nDTR`, `nOUT1`, and
`nOUT2`. Firmware maintains an MCR shadow, preserves RTS, leaves both selects
high before any 8255 mode change, and explicitly pulses reset during ATA
initialization.

## Consequences

Mode-set strobe glitches may still occur, but cannot form a selected ATA bus
cycle. UART and ATA firmware now share MCR ownership, so unrelated direct MCR
writes are forbidden. Reset powers up inactive rather than continuously
asserted; a future requirement for power-on-held ATA reset needs external
hardware. The revised interface passed independent level checks, IDENTIFY, and
sector transfer.
