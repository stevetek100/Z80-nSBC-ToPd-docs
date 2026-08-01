# FPGA architecture overview

## Purpose

The FPGA is the ToPd's glue logic, memory-management unit, interrupt source
selector, non-invasive breakpoint mechanism, and UART DMA controller. The
design keeps physical pin naming out of functional RTL and concentrates shared
bus priority in one integration module.

<div class="diagram-scroll" markdown>
```mermaid
--8<-- "docs/architecture/diagrams/fpga-hierarchy.mmd"
```
</div>

## Responsibilities

`topd_fpga_board` is a structural boundary. It maps `IO1_xx`/`IO2_xx` pins to
semantic buses and controls bidirectional output enables. It instantiates only
`topd_core`.

`topd_core` owns behavior that crosses subsystems:

- reset generation and the divided Z80 clock;
- CPU memory/I/O cycle qualification;
- logical-to-physical page selection and overlays;
- internal ROM and scratch RAM;
- external memory/peripheral selects and shared-bus muxing;
- interrupt priority, vector drive, and service overlay;
- integration of the breakpoint controller and UART DMA engine;
- diagnostic status and LEDs.

The three project child modules have deliberately narrow responsibilities:

| Module | Responsibility |
| --- | --- |
| `topd_memory_map_regs` | Sixteen resettable 16-bit page registers and the `E0`–`FF` programming interface |
| `topd_breakpoint_debug` | Fetch matching, injected entry/exit jumps, debugger state, private I/O, image lock |
| `topd_uart_dma` | Asynchronous-input synchronization, bus arbitration, UART/ring service, flow control, metrics |

The vendor `lpm_rom` primitive allocates 2 KiB (2,048 bytes). The
architecturally visible monitor ROM is 1,984 bytes at `0000`-`07BF`; the final
64 primitive addresses are hidden because `07C0`-`07FF` selects the separate
scratch RAM instead.

## Information flow

A normal CPU access is qualified from active-low Z80 control inputs. Memory
cycles select one MMU register by logical segment; overlay logic may replace
that page for an interrupt service or debugger stop. Page zero is answered
internally. Other valid page ranges become mutually exclusive external memory
chip selects.

I/O cycles select the FPGA system registers, debugger private bank, MMU,
PC16550, or 8255. During interrupt acknowledge, the FPGA instead drives a
prioritized `RST` opcode. During DMA ownership, the UART DMA engine replaces
CPU address, data, peripheral-select, and U5-memory strobes at the final shared
bus mux.

## Reset state

Reset clears interrupt service, debugger configuration/activity, DMA enable,
pending scratch writes, counters, flow state, and diagnostic stage. It restores
the Stage 2 recovery MMU map. The monitor ROM is therefore reachable at logical
zero regardless of external-memory contents.

## Key invariants

- Only the wrapper knows raw FPGA pin names.
- MMU registers are never rewritten merely to enter an interrupt or debugger.
- Overlay priority is explicit and finite: DMA physical ownership, interrupt
  service, debugger, then ordinary mapping.
- One data-bus source is selected by a fixed priority; every inactive source is
  high impedance at the board boundary.
- DMA cannot overlap a CPU cycle because CPU cycle qualification is disabled
  while `dma_bus_owned` is true.

## Failure handling

Unmapped internal-page reads return `FF`; out-of-range external pages select no
device. Debugger image writes are blocked while locked. A DMA BUSACK timeout
releases every shared pin, disables DMA, records the fault, and raises one
diagnostic event.

## Implementation and verification

The checked hierarchy is listed in the [generated contract](../../reference/fpga-contract.md#rtl-hierarchy).
See the [clock/reset/memory](clock-reset-memory.md), [MMU/interrupt](mmu-interrupts.md),
[debugger](debugger.md), and [UART DMA](uart-dma.md) pages for behavioral detail.
