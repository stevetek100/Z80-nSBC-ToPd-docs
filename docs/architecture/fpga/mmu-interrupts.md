# MMU and interrupts

## Purpose

The MMU maps sixteen 4 KiB logical segments into a 16-bit physical page space.
The interrupt controller selects an IM0 `RST` opcode and temporarily exposes
resident service code without modifying that mapping.

## MMU programming model

Ports `E0`–`FF` form sixteen low/high byte pairs. `port_addr[4:1]` selects the
segment and bit 0 selects the byte. An odd-port write updates only the high
byte. An even-port write atomically uses Z80 data as the low byte and the high
byte of the full I/O address as the high byte; monitor firmware therefore uses
the `(C)` I/O form with the desired high page byte in `B`.

Reset installs the [generated reset map](../../reference/fpga-contract.md#reset-mmu-map):
segment 0 reaches the monitor, segment 8 reaches the persistent Stage 2 loader,
and the remaining segments expose SRAM without relying on NVRAM content.

## System and interrupt registers

The FPGA's low system ports expose diagnostic stage, pending flags, enable
mask, pending clear, the system tick, interrupt-overlay state, and UART DMA
control/metrics. The complete checked map is in the
[generated I/O table](../../reference/fpga-contract.md#io-map).

The 32-bit tick increments every 32,768 `clk_sys` cycles. At 16.384 MHz this is
exactly 2.000 ms per count, not 1 ms. Ports `10`-`13` and the firmware symbols
`TICK0`-`TICK3` retain their historical names, but software must treat their
unit as 2 ms. The pending bit is level-latched until firmware writes bit 0 to
port `03`.

## IM0 priority and entry

<div class="diagram-scroll" markdown>
```mermaid
--8<-- "docs/architecture/diagrams/interrupt-sequence.mmd"
```
</div>

An enabled pending source asserts active-low `nINT`, unless a debugger state or
an existing interrupt service gates it. During a Z80 interrupt acknowledge
cycle (`nIORQ=0`, `nM1=0`), the FPGA drives the selected `RST` opcode and
latches its source. The opcode remains driven for the entire acknowledge
cycle, including after the service latch changes.

The fixed priority is UART0, reserved UART1, reserved UART2, reserved
Centronics, 2 ms system tick, spare, then spurious. UART0 and tick are the only
populated sources. Opcodes and vectors are machine-checked against RTL in the
[IM0 vector table](../../reference/fpga-contract.md#im0-vectors).

## Service overlay and release

While `irq_service_active` is set, logical segment 0 maps to physical SRAM page
`0187`. The resident vector code therefore appears at `0000`–`0FFF` without an
application MMU write. The latched source and overlay-active bit are readable
at port `14`.

Firmware acknowledges the source-specific event, writes `A5` to port `14` to
remove the overlay, then executes `EI` and `RETI` from the fixed segment-E
epilogue at `EFE0`. Running the epilogue outside segment 0 avoids removing the
memory beneath the executing instruction.

## Reset, invariants, and failures

Reset clears enables, pending tick, latched source, and the service overlay.
The UART path uses a synchronized IRQ input until DMA claims interrupt
selection; afterward coalesced DMA events replace the raw UART interrupt.

- Application MMU registers are unchanged by interrupt entry and exit.
- A new interrupt cannot nest while the service overlay is active.
- Breakpoint entry is gated during interrupt service, and interrupts are gated
  during debugger activity.
- Unallocated or spurious acknowledge falls back to opcode `FF` (`RST 38`).
- A reset always removes a stranded overlay.

Controller behavior is covered by the core IRQ simulation; overlay coexistence
is additionally exercised by debugger and live Stage 2 tests in the
[verification matrix](verification.md).
