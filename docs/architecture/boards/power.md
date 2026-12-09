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

The 30 November 2026 records include a partial reset-supervisor schematic and a
marked list of stack-pin resistors. The converter-to-rail wiring, converter
enable connections and rail sequencing still lack a complete schematic or
electrical measurements.

## Stack-pin pulls

The first three pull-ups are on the power board. With +5 V present, they hold
the reset and HALT lines high whenever all drivers release them. The clock
pull-up is on the Z80 CPU board. The builder reported the `nRESET`, `nHALT`
and `nCLK` changes on 9 December 2026.

| Stack pin | Signal | Fitted pull-up | Effect |
| --- | --- | --- | --- |
| J1-63 | `nRESET` | Pull-up to +5 V replaced the pull-down. Resistance unrecorded. | High, so Z80 reset is inactive. |
| J1-59 | `nHALT` | 10 kΩ to +5 V, previously missing. | High. The Z80 drives this status line low to report HALT. |
| J1-98 | `RESET` | 10 kΩ to +5 V. | High, holding the 8255 and UART in reset. |
| J1-57 | `nCLK` | 220 Ω at Z80 U3 pin 6 (`CLK`). | The pull-up modestly improved the observed clock high level. A clock buffer is planned. |

## Reset supervisor

The power-board `MAX6301CPA` supervisor requests FPGA reconfiguration through
`nCONFIG`, wired to J2-9 (`DEV_CLRn`). `DEV_OE` is separate. During
configuration the FPGA user pins are high-impedance and the reset lines take
the levels shown above. Once the monitor bitstream enters user mode, the FPGA
drives J1-63 low while the CPU clock runs. It releases both resets by driving
J1-63 high and J1-98 low at the end of the reset interval.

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
