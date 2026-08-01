# Z80 nSBC ToPd engineering handbook

This public repository is a documentation-only snapshot exported from the
private engineering repository. It contains architectural descriptions,
interface contracts, and diagrams, but no RTL, firmware, PCB sources,
programming images, HIL access configuration, or raw evidence artifacts.

This handbook explains the ToPd design from the system boundary down to the
current FPGA RTL and its firmware contracts. It is written for the person who
must understand, diagnose, or change the machine after the original design
context has faded.

The canonical configuration is **Stage 2 with fixed-921600 UART DMA**, proven
in FPGA configuration SRAM, programmed into EPC2, and accepted again after a
cold power cycle on 2026-07-30. Start with the [system context](architecture/system-context.md),
then descend into the [FPGA overview](architecture/fpga/index.md).

## Three kinds of truth

Every configuration and verification claim is separated into three views:

- **As-designed** describes the checked-in QSF, RTL, monitor, debugger, and
  Stage 2 firmware contracts.
- **As-built** identifies the populated devices and exact immutable SOF, POF,
  and debugger artifacts.
- **As-validated** links the tests, timing reports, HIL records, and electrical
  evidence that were actually observed.

This distinction is deliberate. Source code can move ahead of installed
hardware, and a successfully built image is not necessarily one that has been
tested or made persistent.

## Handbook map

| Question | Best starting point |
| --- | --- |
| What is connected to the FPGA? | [System context](architecture/system-context.md) |
| What lives inside the FPGA? | [FPGA overview](architecture/fpga/index.md) |
| How does a Z80 address reach a memory device? | [Clock, reset, and memory](architecture/fpga/clock-reset-memory.md) |
| How do MMU registers and IM0 interrupts work? | [MMU and interrupts](architecture/fpga/mmu-interrupts.md) |
| How can a breakpoint avoid patching application memory? | [Breakpoint debugger](architecture/fpga/debugger.md) |
| How does the FPGA move UART data safely? | [UART DMA](architecture/fpga/uart-dma.md) |
| What does firmware rely on? | [Firmware contracts](architecture/fpga/firmware-contracts.md) |
| Which claims were actually tested? | [Verification matrix](architecture/fpga/verification.md) |
| What are the exact current values? | [Generated FPGA contract](reference/fpga-contract.md) |

## Scope

The FPGA pilot covers the current hardware-visible monitor and Stage 2
contracts, but it does not explain generic Z80 or CP/M operation. The same
method can later extend upward to a complete three-PCBA description and
downward into selected software where ToPd-specific behavior matters.

## Documentation contract

The machine-readable
[`fpga-contract.yaml`](architecture/fpga-contract.yaml)
is checked against QSF assignments, RTL hierarchy and constants, assembly
`EQU` definitions, immutable hashes, and evidence paths. Reference tables are
exported from that checked contract. Human-authored diagrams explain intent
and information flow; they are not automatic netlist drawings.

See [Maintaining this handbook](contributing.md) before changing an interface,
map, overlay, state machine, or firmware ABI.
