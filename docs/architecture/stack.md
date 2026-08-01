# Three-board physical stack

## Purpose

This page records why the current system is treated as three cooperating
PCBAs and groups the J1/J2 interconnect by meaning rather than reproducing 234
connector positions as a schematic substitute.

<div class="diagram-scroll" markdown>
```mermaid
--8<-- "docs/architecture/diagrams/topd-stack.mmd"
```
</div>

## Responsibilities and boundaries

| PCBA | Major devices | Responsibility |
| --- | --- | --- |
| Z80/memory/peripheral | Z80, PC16550, 8255, U4/U5/U6 memory sockets | execution, storage, console and ATA electrical endpoints |
| FPGA/configuration | EPF10K70, EPC2, two oscillators | system control, mapping, overlays, bus arbitration and persistent logic configuration |
| Power converter | three isolated DC/DC modules and local control/filtering | derive and distribute stack rails from 9–36 VDC |

The historical repository also contains an EPM7256 PCBA. It is not populated
in the photographed or currently validated three-board stack and is therefore
design history, not a fourth current subsystem.

## Information paths

<div class="diagram-scroll" markdown>
```mermaid
--8<-- "docs/architecture/diagrams/stack-information-flow.mmd"
```
</div>

J1/J2 signal groups are:

- shared low address `A0`–`A11` and data `D0`–`D7`;
- logical segment inputs `MA12`–`MA15` and FPGA-generated physical address;
- Z80 cycle controls and clock/reset/interrupt/arbitration handshakes;
- external memory read/write and mutually exclusive chip enables;
- PC16550/8255 decode, UART interrupt, and RX/TX DMA-ready handshakes;
- +5 V, +12 V, −12 V, +60 V positions, and ground.

The shared low-address/data group is a genuine multi-drop bus, not a path
routed through the FPGA. In ordinary CPU cycles the Z80 drives `A0`-`A11` and
write data, while the selected memory/peripheral or FPGA register source drives
read data. The FPGA observes those cycles, supplies translation and decode, and
only takes mastership of the bus after DMA arbitration completes.

The generated [system contract](../reference/system-contract.md#stack-connectors)
machine-checks the high-value signal positions against both PCB netlists. The
full netlists remain authoritative for unlisted positions.

## State, reset, and failure behavior

J1/J2 are passive interconnects and have no state. Safety comes from endpoint
ownership: CPU outputs become inputs to the FPGA, decode/address extensions
return from the FPGA, and the data bus is enabled from only one source. FPGA
configuration and reset gating keep strobes inactive until semantics are valid.

An unused or unassigned stack position is not automatically a safe expansion
pin. Some positions are power or FPGA dedicated-configuration pins. Confirm
the current netlist, wrapper, QSF, direction, and electrical level before use.

## Implementation and evidence

The original board netlists and the connector master list establish wiring.
The current QSF/wrapper establishes which FPGA pins implement the semantic
signals. Board photos establish the physical three-board partition. Functional
memory, console, DMA, IDE, and cold-boot tests establish end-to-end behavior.
