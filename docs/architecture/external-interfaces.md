# External interfaces

## Purpose

This page collects system connectors that a maintainer, host, or peripheral
touches directly. It does not duplicate the complete FPGA register map.

## Interface summary

| Interface | Electrical/protocol contract | Principal hazards |
| --- | --- | --- |
| power input | marked 9–36 VDC, polarity-sensitive | wrong polarity/limit; undocumented protection |
| Z80 J3 console | 5 V TTL, 921600 baud, 8N1, RTS/CTS | not ±RS-232; flow-control wiring required at sustained rate |
| Z80 J7 / ATA | reviewed custom cable, 16-bit PIO | J7 has +60 V and ±12 V positions; not a standard ATA pinout |
| FPGA J4 JTAG | Altera JTAG chain containing EPC2 and EPF10K70 | persistent EPC2 operation is destructive to prior image |
| FPGA J3 debug | active-low LEDs/buttons and spare I/O | several lines also reach stack positions; direction is design-specific |

## Console flow

The PC16550 supplies TX/RX and hardware FIFO state. Its RTS output asks the host
to pause when the FPGA-managed RX ring reaches 192 bytes and resumes at 128.
Host CTS gates target transmission. The FPGA services RXRDY/TXRDY by DMA while
Stage 2 is running; the recovery monitor uses a paced polled protocol because
compact unacknowledged writes are not reliable at this rate.

## ATA flow

<div class="diagram-scroll" markdown>
```mermaid
--8<-- "docs/architecture/diagrams/ide-interface.mmd"
```
</div>

The 8255 provides the ATA data bus, task-file address, `nDIOR`, and `nDIOW`.
The revised cable moves ATA `nRESET`, command select, and control select to
PC16550 `nDTR`, `nOUT1`, and `nOUT2`. This contains the 8255 behavior that
clears Port C latches during mode-set: strobe glitches cannot form an ATA cycle
while both UART-owned selects are high.

Required MCR states are:

| State | MCR | nRESET | command nCS | control nCS |
| --- | --- | --- | --- | --- |
| idle | `02` | high | high | high |
| reset asserted | `03` | low | high | high |
| command block | `06` | high | low | high |
| control block | `0A` | high | high | low |

An MCR shadow must preserve RTS, never enable loopback in this use, and return
to idle before any 8255 direction change.

## State, reset, and failure behavior

PC16550 reset drives the three ATA control outputs inactive high. Firmware then
issues a deliberate ATA reset and polls readiness. Timeouts must leave both
selects high and restore the MCR idle value. Console/DMA faults are contained
by the FPGA DMA timeout and ring metadata; recovery remains available through
reset and the internal monitor.

## Implementation and evidence

The complete cable pin table and electrical warning live in
`hardware/J7-to-IDE-cable.md`; this architecture page is the stable behavioral
summary. IDENTIFY, sector-read, revised-control levels, UART flow control, and
DMA behavior are traced in the [system verification matrix](system-verification.md).
