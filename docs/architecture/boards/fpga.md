# FPGA and configuration board

## Purpose

This board turns a largely passive Z80/memory assembly into the ToPd system. It
supplies both clocks, loads persistent logic from EPC2, observes and drives the
stack, and provides local JTAG/debug access.

<div class="diagram-scroll" markdown>
```mermaid
--8<-- "docs/architecture/diagrams/fpga-board-physical.mmd"
```
</div>

## Responsibilities and boundaries

U1 is the fitted `EPF10K70RC240-3`; the original netlist value `-2` is a CAD
default superseded by the physical device and Quartus target. U4 is EPC2. U2
is the current 16.384 MHz system oscillator and U3 is the current 14.7456 MHz
PC16550 reference oscillator. Their legacy net names and original schematic
values are retained for compatibility and must not be interpreted as current
frequencies.

J1/J2 are the raw stack-pin boundary. J4 is JTAG. J3 exposes active-low LEDs,
buttons, and spare debug I/O. The physical board has no external memory or
peripheral LSI; those devices reside on the Z80 board.

## Normal flow

EPC2 configures the FPGA at power-up. The wrapper maps `IO1_xx`/`IO2_xx` pins
to semantic signals and passes them to `topd_core`. Runtime behavior then
qualifies CPU cycles, selects internal or external targets, and arbitrates DMA
ownership. U3's oscillator passes through the FPGA to the PC16550 clock pin.

## State and reset behavior

Configuration must complete before application I/O is meaningful. Reset leaves
external strobes inactive, clears overlay/DMA/debug state, restores the MMU
recovery map, and releases the Z80 into internal monitor ROM while its clock
continues.

## Invariants and failure handling

- `DEV_OE`, `DEV_CLRn`, `INIT_DONE`, and other configuration pins are not
  ordinary spare GPIO.
- The oscillator markings/current measurements override legacy net names.
- JTAG SOF loading is volatile; persistent change requires an explicit EPC2
  erase/program/verify operation followed by cold acceptance.
- Raw pin direction and output-enable logic remain confined to
  `topd_fpga_board`.

## Decomposition and evidence

Continue at the [FPGA logical architecture](../fpga/index.md). The
[clock/reset/memory](../fpga/clock-reset-memory.md), [interrupt/debugger](../fpga/mmu-interrupts.md),
and [UART DMA](../fpga/uart-dma.md) pages describe the internal subsystems. The
generated [FPGA contract](../../reference/fpga-contract.md) checks RTL, QSF,
firmware ABI, artifact hashes, and evidence.
