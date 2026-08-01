# Z80 nSBC ToPd engineering handbook

This handbook explains the complete current ToPd from its external power,
console, ATA, and JTAG boundaries through the three physical PCBAs, FPGA RTL,
and ToPd-owned firmware/software contracts. It is written for the person who
must understand, diagnose, or change the machine after the original design
context has faded.

The canonical configuration is **Stage 2 with fixed-921600 UART DMA**, proven
in FPGA configuration SRAM, programmed into EPC2, and accepted after a cold
power cycle on 2026-07-30. Begin at the [system context](architecture/system-context.md)
and follow only the branch needed for the question at hand.

## Three kinds of truth

Every configuration and verification claim is separated into three views:

- **As-designed** describes schematics/netlists, checked-in FPGA/firmware
  sources, and intended contracts.
- **As-built** identifies actual fitted devices, straps, cable revisions, and
  immutable programmed artifacts.
- **As-validated** links simulations, timing, HIL, filesystem/ATA tests,
  oscilloscope evidence, and cold-power acceptance actually observed.

This is essential for ToPd. The CAD values describe older memory devices and
oscillator frequencies, while the 2026-07-19 photos predate the current Stage 2
population.

## Handbook map

| Question | Best starting point |
| --- | --- |
| What is the complete ToPd boundary? | [System context](architecture/system-context.md) |
| Which responsibilities belong to each PCBA? | [Three-board stack](architecture/stack.md) |
| What is fitted on the CPU/memory board? | [Z80, memory, and peripheral board](architecture/boards/z80-memory.md) |
| What is physically on the FPGA board? | [FPGA and configuration board](architecture/boards/fpga.md) |
| What is known—and not known—about power? | [Power-converter board](architecture/boards/power.md) |
| How does power-up reach the monitor and Stage 2? | [Power, clocks, and reset](architecture/power-clock-reset.md) |
| How do console, ATA, JTAG and debug connectors behave? | [External interfaces](architecture/external-interfaces.md) |
| What firmware/software did this project create? | [ToPd-owned software stack](architecture/software-stack.md) |
| What lives inside the FPGA? | [FPGA logical architecture](architecture/fpga/index.md) |
| Which full-system claims were actually tested? | [System verification matrix](architecture/system-verification.md) |
| What are the exact board-level values? | [Generated system contract](reference/system-contract.md) |
| What are the exact FPGA/ABI values? | [Generated FPGA contract](reference/fpga-contract.md) |

## Scope

The handbook documents the hardware, RTL, firmware, boot chain, host/HIL
boundary, and peripheral adaptations created for ToPd. It does not duplicate
generic Z80, PC16550, 8255, ATA, or CP/M manuals, and it does not explain CP/M
routine by routine. Generic behavior appears only where ToPd wiring, mapping,
ownership, recovery, or ABI decisions depend on it.

## Documentation contracts

Two exported machine-readable contract snapshots support the hierarchy:

- `system-contract.yaml` records physical board identity, design component
  lists, current population, clocks, high-value J1/J2 positions, photo hashes,
  and system evidence.
- `fpga-contract.yaml` records QSF/RTL hierarchy and constants, MMU/interrupt/
  debugger/UART-DMA ABI, artifact hashes, and FPGA evidence.

The private engineering repository checks these values against PCB, RTL,
firmware, artifacts, and evidence before exporting the committed reference
tables. Human-authored diagrams
explain intent and information flow; they are not generated netlist drawings.
See [Maintaining this handbook](contributing.md) before changing a board,
connector, map, state machine, cable, or firmware ABI.
