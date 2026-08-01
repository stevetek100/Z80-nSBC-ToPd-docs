# Power, clocks, and reset

## Purpose

This page connects energy availability, FPGA configuration, clock generation,
reset release, monitor entry, and the explicit Stage 2 transition into one
system startup contract.

<div class="diagram-scroll" markdown>
```mermaid
--8<-- "docs/architecture/diagrams/system-boot-sequence.mmd"
```
</div>

## Responsibilities and boundaries

| Function | Source | Destination / use |
| --- | --- | --- |
| stack power | converter board | EPC2, FPGA, Z80 board and selected external positions |
| 16.384 MHz | FPGA board U2 | all synchronous FPGA logic |
| 8.192 MHz | FPGA divide-by-two | Z80 `CLK`; continues while reset is asserted |
| 14.7456 MHz | FPGA board U3 through FPGA | PC16550 XIN for 921600 baud at divisor 1 |
| persistent configuration | EPC2 | EPF10K70 configuration SRAM |
| `nRESET` / `RESET` | FPGA | Z80 / PC16550 and 8255 respectively |

Oscillator names `CLK65M536` and `CLK7M3728` are legacy PCB net names. The
numbers do not describe the current installed frequencies.

## Normal sequence

After rails become usable, EPC2 configures the FPGA. The FPGA gates decoded
strobes, starts the divided CPU clock, establishes reset state and mapping, and
then releases the Z80 into logical page zero. The monitor offers recovery and
inspection. `B` deliberately maps the persistent Stage 2 loader and transfers
control; Stage 2 installs the runtime map, resident interrupt/UART ABI, and
CP/M image.

Warm boot restores the ToPd CP/M CCP/BDOS image from its protected package.
Hardware reset does not warm boot: it returns to the FPGA monitor.

## State, invariants, and failure handling

- No external memory/peripheral strobe is considered valid before FPGA
  configuration and reset qualification.
- Recovery remains available independently of external-memory contents because
  the first monitor page is internal to the FPGA.
- Loss or replacement of the UART oscillator breaks the console even if the
  CPU/system clock remains healthy.
- A volatile SOF test does not prove the EPC2 image; persistent acceptance
  includes program/verify and a cold power cycle without JTAG reload.
- Converter sequencing, rail rise/fall, and reset thresholds are not yet
  captured as electrical evidence and remain a documented gap.

## Implementation and evidence

The detailed reset/MMU behavior is in [FPGA clock, reset, and memory](fpga/clock-reset-memory.md).
Oscilloscope evidence establishes the current clock frequencies; the canonical
HIL result establishes EPC2 programming and autonomous cold boot. Exact values
are machine-checked in both generated contracts.
