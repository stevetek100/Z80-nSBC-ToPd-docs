# Power-converter board

## Purpose

The hand-built power PCBA accepts the external DC source and supplies the rails
used by the two digital boards and exposed on selected stack/J7 positions.

<div class="diagram-scroll" markdown>
```mermaid
--8<-- "docs/architecture/diagrams/power-board.mmd"
```
</div>

## Responsibilities and boundaries

The input terminal is physically marked for 9–36 VDC and polarity. The board
visibly contains `URB2405LD-30WR3`, `URB2412LD-50WR3`, and
`URB2412YMD-20WR3` converter modules plus local passives/control circuitry. The
digital-board netlists establish stack rails of +5 V, +12 V, −12 V, +60 V,
and ground.

There is no tracked power-board schematic, netlist, or bill of materials. The
photographs do not prove which 12 V converter is wired to which polarity, how
enable/control pins are used, or what protection and sequencing exist. Those
facts are intentionally not inferred here.

## Inputs and outputs

Input is one 9–36 VDC feed. Documented outputs at the system boundary are +5 V,
+12 V, and −12 V. The stack also contains a +60 V net and J7 position, but the
current photographed converter set does not establish a +60 V source; treat
the position as hazardous/reserved until measured and traced.

## Normal flow and state

The board has no software-visible state. Once input is applied and converters
settle, the FPGA/EPC2 and Z80 board receive their rails. The subsequent digital
boot sequence is covered in [power, clocks, and reset](../power-clock-reset.md).

## Invariants and failure handling

- Verify polarity, current limiting, and common measurement reference before
  energizing or probing.
- Do not connect J7 by pin-count resemblance; it carries non-ATA voltages.
- A successful digital cold boot proves adequate power for that test, not rail
  ripple, transient margin, sequencing, overload protection, or absolute
  converter-to-rail wiring.
- Any future reverse-engineered schematic should be labelled as-built and
  continuity-checked before becoming authoritative.

## Implementation and verification evidence

The 2026-07-19 close-up and its SHA-256 are in the [generated system
contract](../../reference/system-contract.md#photographic-records). The lack of
electrical rail captures is an explicit item in the [system verification
matrix](../system-verification.md), not a silently assumed pass.
