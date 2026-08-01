# Full-system verification matrix

## Purpose

This matrix prevents evidence from one layer being used to imply an unrelated
claim. “Passed” means the linked artifact directly supports the statement;
“gap” means the handbook deliberately does not claim validation.

| Architectural claim | As-designed source | As-built evidence | As-validated evidence | Status |
| --- | --- | --- | --- | --- |
| Current system is a power, FPGA, and Z80/memory three-PCBA stack | two PCB netlists and connector master | 2026-07-19 overview/photo hashes | complete stack cold boot | passed |
| U6/U5 are 32 KiB SRAM and U4 is 2 MiB DS1270 with reviewed straps | socket netlist/workbook review | `hardware/CPM-STAGE2-STRAPS.md` | Stage 2 walking/address/persistence and live CP/M results | passed |
| J1/J2 carry the documented CPU, translated-memory, decode, interrupt and DMA groups | both PCB netlists, wrapper/QSF | physical assembled stack | RTL assertions plus live memory/UART/DMA operation | passed for contract-listed signals |
| U2 is 16.384 MHz, Z80 is 8.192 MHz, and U3/PC16550 are about 14.7456 MHz | FPGA contract and RTL divider/pass-through | fitted oscillator/HIL profile | oscilloscope clock captures and UART acceptance | passed |
| EPC2 autonomously loads the pinned POF | configuration design and HIL profile | POF hash and programmed EPC2 | program/verify followed by cold boot without SOF reload | passed |
| Reset enters the internal monitor and `B` enters Stage 2 | RTL/monitor/loader sources | installed monitor and NVRAM package | reset recovery, explicit boot, warm boot, filesystem passes | passed |
| Console sustains 921600 8N1 with RTS/CTS | PC16550, FPGA DMA and resident ABI | current U3 and cable | randomized full-duplex, CTS stalls, RTS 192/128 evidence | passed |
| FPGA owns the bus only after `nBUSACK` and releases it on timeout | RTL ownership FSM | assembled stack | ModelSim ownership assertions and complete grant captures | passed |
| Revised J7 cable prevents 8255 mode-set glitches forming selected ATA cycles | board netlist and cable contract | revised three-wire cable | independent control levels, IDENTIFY and sector-zero read | passed |
| Power board produces the stated rails with documented protection, ripple, transient and sequence margins | no tracked schematic/netlist | module markings and photographs only | no curated rail captures/report | **gap** |
| 2026-07-19 close-up depicts the current Stage 2 memory/UART oscillator population | later substitutions documented separately | photo depicts older AT28C64/bq4011/1.8432 MHz population | not applicable | **intentionally false** |

## Evidence index

- FPGA/DMA/debugger/EPC2/cold-boot acceptance:
  `artifacts/hil/20260729-uart-dma/RESULT.md`
- Stage 2 installation and live memory/CP/M validation:
  `cpm/STAGE2-BRINGUP.md` and `cpm/STAGE2-LIVE-RESULTS.md`
- ATA diagnosis, revised cable, IDENTIFY, and sector read:
  `artifacts/ide/2026-07-23/RESULTS.md`
- Physical baseline and immutable photo hashes: `Board Photos/README.md`
- FPGA claim-level simulations/timing/electrical evidence:
  [FPGA verification matrix](fpga/verification.md)

## Closing the power gap

A future validation should first reverse-engineer and continuity-check the
module-to-rail wiring, control/enable network, grounding, fusing/protection,
and stack injection points. It should then record current-limited startup,
steady-state voltage/ripple under representative load, reset release relative
to +5 V, rail fall on power removal, and any ±12 V consumers. Until then, cold
boot is evidence of functional supply adequacy only.
