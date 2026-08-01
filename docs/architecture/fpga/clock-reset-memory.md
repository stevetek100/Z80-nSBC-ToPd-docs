# Clock, reset, and memory data flow

## Purpose

This subsystem converts board clocks and Z80 bus signals into safe internal
cycles, then translates each logical memory address to an internal resource or
one physical memory device.

<div class="diagram-scroll" markdown>
```mermaid
--8<-- "docs/architecture/diagrams/memory-data-flow.mmd"
```
</div>

## Clocks and asynchronous boundaries

| Signal/domain | Frequency | Use |
| --- | ---: | --- |
| `CLK65M536` / `clk_sys` | 16.384 MHz | All FPGA sequential logic and bus timing |
| `z80_clk_out` | 8.192 MHz | Divide-by-two CPU clock |
| `CLK7M3728` / `uart_clk_out` | 14.7456 MHz | Direct PC16550 reference clock; legacy net name |

`uart_irq`, active-low UART RX/TX ready signals, and Z80 BUSACK are asynchronous
to `clk_sys` and each enters the DMA/interrupt logic through two flip-flops.
The synchronizers trade a small, bounded response delay for metastability
containment.

## Reset sequence

<div class="diagram-scroll" markdown>
```mermaid
--8<-- "docs/architecture/diagrams/reset-boot-sequence.mmd"
```
</div>

BOOT assertion or FPGA reconfiguration restarts a 19-bit power-on-reset
counter. `reset_active` remains asserted until the counter's top bit is set.
The 8.192 MHz Z80 clock continues throughout reset because a physical Z80 must
observe active reset for multiple clock edges; holding the clock low can leave
it partly initialized after warm FPGA reconfiguration.

While reset is active, memory, ordinary I/O, and interrupt-acknowledge cycles
are all suppressed. This prevents stale CPU pins from generating chip-select
or write-strobe glitches while the FPGA itself is recovering.

## Address translation

The logical Z80 address is treated as `segment[3:0]:offset[11:0]`. The selected
MMU register supplies a 16-bit physical page, making each segment and page
4 KiB. Overlay logic produces an effective page without altering the stored
register:

1. An interrupt service replaces segment 0 with page `0187`.
2. Otherwise an active debugger replaces segments 0, 1, and E.
3. Otherwise the selected application MMU value is used.
4. If DMA owns the bus, physical page pins are forced to `0187` independently
   of the CPU effective-page path.

The DMA rule is electrically highest priority because the CPU is no longer bus
master. The numbered order in the generated contract reflects that physical
ownership before the CPU-only effective-page choices.

## Internal and external memory

Effective page `0000` is internal:

- `0000`–`07BF`: asynchronous-output, EAB-backed monitor ROM;
- `07C0`–`07FF`: 64-byte scratch RAM used for monitor stack and line buffer;
- `0800`–`0FFF`: reads return `FF`; writes do nothing.

The `lpm_rom` primitive has an 11-bit address and a 2,048-byte EAB allocation.
Only its first 1,984 bytes are architecturally visible: the scratch select has
priority over ROM for the allocation's final 64 addresses. “2 KiB ROM
primitive” therefore describes FPGA resource allocation, not the visible ROM
address range.

The scratch write path captures the latest stable address/data while the Z80
write pulse is active and commits once after the cycle ends. External page
ranges are exclusive:

| Physical pages | Device |
| --- | --- |
| `0100`–`0107` | U6 32 KiB SRAM |
| `0180`–`0187` | U5 32 KiB SRAM |
| `0200`–`03FF` | U4 2 MiB DS1270AB NVRAM |

Any other page selects no memory device. CPU writes to debugger image page
`0200` are additionally blocked unless the short-lived hardware unlock is
active.

## Data-bus priority

When the FPGA must drive the Z80 data bus, the CPU-side priority is interrupt
opcode, injected breakpoint byte, debugger private I/O, MMU read, system read,
then internal memory. DMA data drive takes final priority over that CPU-side
mux, but it can only be active with synchronized bus ownership.

## Invariants and failure handling

- External selects are derived from non-overlapping physical-page ranges.
- Reset and DMA ownership suppress CPU cycle qualification.
- Internal page zero never also selects external memory.
- A breakpoint-injected fetch suppresses the underlying external read.
- Invalid pages and unused internal offsets fail closed without a write.

The memory-map tests, full-core debugger tests, timing closure, and live memory
acceptance are linked from the [verification matrix](verification.md).
