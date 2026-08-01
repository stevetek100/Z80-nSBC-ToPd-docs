# UART DMA

## Purpose

The UART DMA engine moves bytes between the PC16550 and fixed rings in physical
SRAM page `0187`. It prevents an 8.192 MHz Z80 from servicing each 921600-baud
byte in firmware while retaining explicit ring ownership, RTS/CTS flow
control, bounded bus grants, and diagnosable failure state.

<div class="diagram-scroll" markdown>
```mermaid
--8<-- "docs/architecture/diagrams/dma-data-flow.mmd"
```
</div>

## Ownership model

The CPU remains bus master until DMA asserts active-low BUSRQ and observes
synchronized BUSACK low. Only then does `dma_bus_owned` become true and enable
the DMA address/data output enables and external strobes. CPU memory and I/O
cycle qualification is disabled for the entire ownership interval.

DMA always addresses physical U5 page `0187`; it does not use or modify the
application MMU. Ownership of ring indices is split to avoid locks:

| Structure | DMA owns | Foreground owns |
| --- | --- | --- |
| RX ring | head | tail |
| TX ring | tail | head |

Each 256-byte ring deliberately has 255 usable entries, keeping empty and full
states distinguishable with one-byte modulo arithmetic.

## Service and arbitration states

<div class="diagram-scroll" markdown>
```mermaid
--8<-- "docs/architecture/diagrams/dma-service-state.mmd"
```
</div>

DMA resets disabled. Writing `A5` to port `15` initializes rings, counters,
flow state, and claims DMA-style interrupt selection. Writing `5A` resumes
without clearing preserved ring state; writing `00` requests a clean disable.

The high-level scheduler requests the bus only for receive, transmit, modem,
or metadata work. After service it writes changed metadata while the same
grant remains active, deasserts BUSRQ, releases every driven signal, and waits
for BUSACK to return high before another request. This prevents a stale grant
from being reused.

If BUSACK does not arrive in 128 `clk_sys` cycles, the engine releases all pins,
disables itself, increments the timeout counter, latches a fault, and raises
one coalesced diagnostic interrupt.

## Timed external cycles

<div class="diagram-scroll" markdown>
```mermaid
--8<-- "docs/architecture/diagrams/dma-bus-cycle-state.mmd"
```
</div>

The low-level engine is independent of the service scheduler. A setup clock
establishes address and write data. UART strobes remain active for five system
clocks (about 305.2 ns); SRAM strobes remain active for three (about 183.1 ns).
A recovery state deasserts strobes before address and data are released. Reads
sample data at the end of the active phase.

## Receive path

<div class="diagram-scroll" markdown>
```mermaid
--8<-- "docs/architecture/diagrams/dma-rx-sequence.mmd"
```
</div>

Every RBR read is preceded by an LSR read so overrun, parity, framing, and break
status can be attributed and retained. DMA drains at most 16 bytes per grant.
It reads the foreground-owned tail before committing a byte, advances its head,
and records occupancy/high-water state.

With flow enabled, RTS is deasserted at 192 queued RX bytes and reasserted only
after occupancy falls to 128. The hysteresis avoids chatter and leaves space
for bytes already in the UART/host path. RX wakes the CPU only on an
empty-to-nonempty transition; firmware drains the ring rather than moving a
single interrupting byte.

## Transmit path

<div class="diagram-scroll" markdown>
```mermaid
--8<-- "docs/architecture/diagrams/dma-tx-sequence.mmd"
```
</div>

Foreground writes a byte and advances TX head, then kicks port `16`. DMA reads
the head and queued data, but writes THR only when the UART is ready and CTS is
asserted. A modem-status service observes CTS changes and restarts a blocked
transmitter. The MCR shadow preserves DTR, OUT1, and OUT2 because those outputs
also operate the current IDE cable.

TX wakes foreground only when a previously full ring gains space. Repeated
ready or modem interrupts therefore do not create one CPU interrupt per byte.

## Metadata, registers, and warm boot

The generated reference defines [ring locations](../../reference/fpga-contract.md#uart-dma-rings),
[metadata offsets](../../reference/fpga-contract.md#uart-dma-metadata), and the
[I/O map](../../reference/fpga-contract.md#io-map). Counters include transferred
bytes, software drops, PC16550 errors, CTS stalls, modem changes, grants,
timeouts, and longest grant.

Cold initialization clears FIFOs, rings, counters, and flow state. A normal
CP/M warm boot reinstalls only resident code/vector bytes through offset `037F`
and resumes DMA with `5A`; metadata, rings, counters, flow mode, and pending
data survive.

## Debugger interaction and invariants

Breakpoint entry is inhibited while an interrupt-service overlay is active.
When the debugger becomes active, DMA completes or releases ownership and the
debugger explicitly quiesces it before using a FIFO-preserving polled UART
path. Continue resumes DMA without discarding preserved ring state.

- No shared pin is driven before synchronized BUSACK.
- UART and SRAM selects cannot overlap.
- DMA uses only U5 page `0187`; U6 and NVRAM selects remain inactive.
- A grant is not reused until BUSACK returns high.
- A timeout fails closed and remains visible to firmware.
- DMA and foreground never own the same ring index.

## Implementation and verification

Primary RTL is the private-source module `topd_uart_dma.v`.
The ModelSim testbench asserts functional behavior, ownership, no pre-BUSACK
drive, owner/BUSACK consistency, and select exclusivity. Live sustained
full-duplex, forced CTS stalls, 192/128 RTS hysteresis, debugger coexistence,
oscilloscope timing, EPC2 installation, and cold boot are linked from the
[verification matrix](verification.md).
