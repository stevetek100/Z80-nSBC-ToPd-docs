# ToPd system context

## Purpose

This is the highest-level view of the current ToPd: its three physical PCBAs,
the energy and information crossing the system boundary, and the interfaces a
maintainer can safely treat as public contracts.

<div class="diagram-scroll" markdown>
```mermaid
--8<-- "docs/architecture/diagrams/topd-system-context.mmd"
```
</div>

## Responsibilities and boundaries

The power board supplies the stack rails but participates in no digital
protocol. The FPGA board owns clock/reset, bus interpretation, memory mapping,
decode, interrupt/debug overlays, and UART DMA arbitration. The Z80 board owns
instruction execution, external memory, the PC16550, the 8255, and the physical
console/ATA connectors.

| Boundary | What crosses it | Primary owner |
| --- | --- | --- |
| DC input | 9–36 VDC | power board |
| J1/J2 stack | power, CPU bus, translated address, selects, interrupt and DMA handshakes | shared; direction is signal-specific |
| J3 console | 5 V TTL TX/RX and RTS/CTS | PC16550 and host |
| Revised J7 cable | 16-bit ATA PIO and three guarded control outputs | 8255, PC16550 MCR, ATA firmware |
| FPGA JTAG | volatile SOF, boundary scan, or explicit EPC2 programming | configuration tooling |

The exact checked board list, population, clocks, rails, representative stack
signals, photo hashes, and evidence links are in the [generated system
contract](../reference/system-contract.md).

## Normal information flow

A CPU memory or I/O cycle originates on the Z80 board. `A0`-`A11` and
`D0`-`D7` are common nets shared directly by the Z80, memories, peripherals,
and FPGA through J1/J2; the FPGA is not electrically in series with that path.
The Z80 separately presents logical `MA12`-`MA15` and cycle controls to the
FPGA. The FPGA qualifies the cycle, applies mapping/overlay rules, and either
responds internally or returns translated `A12`-`A23`, strobes, and one target
select. A PC16550 DMA request makes the FPGA the bus master only after
`nBUSRQ`/`nBUSACK`; it then drives the same shared low-address/data nets for
FPGA-generated UART and SRAM cycles.

Console bytes pass through the PC16550. ATA data and ordinary strobes pass
through the 8255, while ATA reset and chip selects use PC16550 modem-control
outputs so an 8255 mode change cannot accidentally reset or select the drive.

## State and reset behavior

Power-up loads the persistent POF from EPC2. The FPGA keeps decoded strobes
inactive during reset, supplies the Z80 clock, restores the recovery MMU map,
and releases the CPU into internal monitor ROM. The operator explicitly enters
Stage 2 with `B`; a hardware reset always returns to the monitor.

## Invariants and failure handling

- The console connector is 5 V TTL, not ±RS-232.
- `MA12`–`MA15` are logical segment inputs; translated `A12` and above are
  different nets driven by the FPGA.
- Only one memory or peripheral select may be active for a qualified cycle.
- Shared-bus DMA drive begins only after synchronized `nBUSACK`.
- J7 contains +60 V, +12 V, and −12 V positions; a cable must never be built by
  treating it as a conventional 40-pin ATA header.
- Source, fitted hardware, and validation evidence are separate claims. The
  2026-07-19 photos show the recovery population, not the later Stage 2 memory
  and UART-oscillator substitutions.

## Decomposition and evidence

Continue with the [three-board stack](stack.md), then the
[Z80/memory board](boards/z80-memory.md), [FPGA board](boards/fpga.md), and
[power board](boards/power.md). The [system verification matrix](system-verification.md)
states what has and has not yet been demonstrated.
