# Z80, memory, and peripheral board

## Purpose

This board is the execution and storage plane. It carries the Z80, the three
configurable memory sockets, the PC16550 console UART, the 8255 parallel
interface, the J3 console header, and the mixed-use J7 external connector.

<div class="diagram-scroll" markdown>
```mermaid
--8<-- "docs/architecture/diagrams/z80-board.mmd"
```
</div>

## Responsibilities and boundaries

| Ref | Current fitted function | Boundary |
| --- | --- | --- |
| U3 | Z80 CPU | logical bus master except during acknowledged FPGA DMA |
| U6 | GM76C256AL 32 KiB SRAM | `nMEM_CE0`, physical pages `0100`–`0107` |
| U5 | GM76C256AL 32 KiB SRAM | `nMEM_CE1`, physical pages `0180`–`0187` |
| U4 | DS1270AB 2 MiB NVRAM | `nMEM_CE2`, physical pages `0200`–`03FF` |
| U2 | PC16550 | console registers, FIFO, IRQ/DMA-ready, flow and ATA guarded controls |
| U1 | 8255 | 16-bit ATA data and PIO task-file strobes/address |

The CAD netlist names older intended U6/U5 devices. The socket wiring remains
useful, but the current fitted population and straps above supersede those
component-value fields. `J4` configures U6, `J5` configures U5, and `J6`
configures U4; an older prose cookbook reversed J4/J6 and is not authoritative.

## Inputs and outputs

J1/J2 carry the Z80 bus, FPGA-generated clock/reset/address/selects, and UART
handshakes. J3 exposes the PC16550 as 5 V TTL serial. J7 carries 8255 ports,
UART modem-control/status lines, +5 V, ±12 V, +60 V, and ground. Its revised
ATA cable uses only reviewed positions.

## Normal flow

For a normal cycle the Z80 drives `A0`–`A11`, `MA12`–`MA15`, data as needed,
and active-low cycle controls. The FPGA returns translated upper address and a
target select. Memory reads then drive the shared data bus; I/O reads use the
PC16550 or 8255. During DMA the Z80 first relinquishes the bus and the FPGA
performs equivalent PC16550/U5 cycles.

## State and reset behavior

FPGA `RESET` resets the PC16550 and 8255; active-low `nRESET` resets the Z80.
The master-reset PC16550 state leaves `nDTR`, `nOUT1`, and `nOUT2` high, so the
revised ATA cable powers up with reset and both selects inactive. SRAM contents
are volatile; DS1270 contents persist. MMU selection state lives in the FPGA,
not on this board.

## Invariants and failure handling

- Memory straps must match the installed device before power is applied.
- U4/U5/U6 share data/address/strobes, but only one chip enable may assert.
- Both ATA chip selects remain high before an 8255 direction/mode change.
- UART MCR bit 1 (RTS) is shared with console flow control and must be preserved
  by ATA routines.
- J7 power pins are kept physically out of the ATA cable.

## Implementation links and evidence

Exact memory fitting is recorded in `hardware/CPM-STAGE2-STRAPS.md`; the
[generated contract](../../reference/system-contract.md#current-fitted-population)
checks it against the FPGA architecture population. The [external interface
page](../external-interfaces.md) explains J3/J7 behavior. Live memory/CP/M and
ATA results are linked from the [system verification matrix](../system-verification.md).
