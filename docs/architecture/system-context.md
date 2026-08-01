# ToPd system context

## Purpose

This view establishes the FPGA boundary within the three-board ToPd stack. It
is intentionally one level above RTL: blocks are physical devices or external
interfaces, and arrows identify information or control flow rather than every
individual net.

<div class="diagram-scroll" markdown>
```mermaid
--8<-- "docs/architecture/diagrams/system-context.mmd"
```
</div>

## Responsibilities and boundaries

The Z80 supplies the logical address, data, and bus-cycle controls. The FPGA
turns those cycles into a physical memory page and mutually exclusive device
selects, or responds internally. It also supplies the CPU clock, reset, wait,
interrupt, NMI, and bus-request signals.

The PC16550 and 8255 remain external LSI devices. The FPGA decodes their I/O
windows; for the UART it additionally consumes interrupt and DMA-ready inputs
and can become bus master after the Z80 grants ownership. U6, U5, and U4 share
the memory bus but occupy non-overlapping physical-page ranges.

EPC2 is not part of the runtime data path. It configures the EPF10K70 after
power-up; JTAG can instead load volatile FPGA configuration SRAM or explicitly
replace the persistent EPC2 image.

## Interfaces

| Interface | Direction at FPGA | Information carried |
| --- | --- | --- |
| Z80 address/data/control | bidirectional | CPU memory and I/O cycles; DMA-owned cycles |
| Memory address extensions and selects | output | physical page A12–A23, chip select, read/write |
| PC16550 | bidirectional | register data, I/O strobes, IRQ, RXRDY, TXRDY, reference clock |
| 8255 | bidirectional | four-register I/O window and read/write strobes |
| EPC2/JTAG | configuration | volatile or persistent FPGA bitstream |
| Console | external to stack | 921600-baud 8N1 serial stream with RTS/CTS in Stage 2 |
| Buttons/LEDs | mixed | reset/bring-up input and diagnostic stage indication |

Raw stack-connector and FPGA pin names are confined to the private-source
module `topd_fpga_board.v`.
The [FPGA overview](fpga/index.md) continues at the semantic-signal boundary.

## Invariants and failure containment

- At most one external memory device is selected for a CPU cycle.
- DMA drives shared address, data, or strobes only after synchronized BUSACK.
- Reset disables all decoded strobes while the Z80 clock continues.
- Persistent configuration is changed only by an explicit EPC2 operation;
  ordinary HIL development uses volatile FPGA configuration SRAM.

## Verification

The current device population and artifact hashes are in the
[canonical configuration](../configurations/current.md). Bus ownership,
chip-select exclusivity, UART timing, clock frequency, and persistent boot are
mapped to evidence in the [verification matrix](fpga/verification.md).
