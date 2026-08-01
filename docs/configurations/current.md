# Current canonical configuration

## Identity

**Configuration:** `stage2-uart-dma-2026-07-30`

**Status:** persistent and validated

**Validation date:** 2026-07-30 (Australia/Sydney)

This is the default configuration described by the handbook. It combines the
FPGA recovery monitor, Stage 2 memory population and loader, external-memory
breakpoint debugger, Z80 IM0 interrupt overlay, and fixed-921600 PC16550 UART
DMA engine.

At the system level it is the current three-PCBA stack: the Z80/memory/
peripheral board, EPF10K70/EPC2 board, and hand-built power-converter board.

## As-designed

- Quartus target: `EPF10K70RC240-3`, top-level entity `topd_fpga_board`.
- System clock: 16.384 MHz; divided Z80 clock: 8.192 MHz.
- UART reference: 14.7456 MHz; fixed divisor 1 for 921600 baud.
- Memory: U6 and U5 32 KiB SRAMs, U4 2 MiB DS1270AB NVRAM.
- External console: Z80-board J3, 5 V TTL, 921600 baud 8N1 with RTS/CTS.
- ATA: Z80-board J7 through the verified revised cable; 8255 data/strobes and
  PC16550 MCR-owned reset/selects.
- Power boundary: marked 9–36 VDC input and stack +5 V/+12 V/−12 V rails. The
  power-board internal wiring/protection remains photographic, not schematic,
  provenance.
- Reset enters the internal monitor. `B` explicitly transfers to the Stage 2
  loader; automatic CP/M boot is disabled.
- UART DMA and resident interrupt firmware share physical U5 page `0187`.

## As-built

| Artifact | SHA-256 |
| --- | --- |
| `fpga/topd_monitor/topd_monitor.sof` | `4b28f593f6760298b0804d00c27c111d7c6a771eef220f3f31d7811203014ab0` |
| `fpga/topd_monitor/topd_monitor.pof` | `acb4302de93faf16f598c6acf41241e61cf058a97de240f55e36c78a6d6098d9` |
| `fpga/topd_monitor/debugger/debugger.bin` | `63e1548a011819670b3d30ba733c5b6f90f4c51cdc34929eeadd28325aa82326` |

The POF was programmed and verified in EPC2 once. The debugger image and Stage
2 loader/package pages were separately installed, read back, checksum-verified,
and protected. CP/M disk pages were preserved.

The current memory parts/straps and revised ATA cable are documented as-built
overrides to the original board netlist. The 2026-07-19 photographs show the
earlier recovery memory/UART-oscillator population and must not be used as a
current-population photograph.

## As-validated

- 58 Python tests and all relevant ModelSim regressions passed.
- Quartus fit used 3,656/3,744 logic elements (98%) and 16,384/18,432 memory
  bits (89%).
- Slow-model timing closed at 18.25 MHz Fmax with 6.235 ns setup slack,
  0.300 ns hold slack, and zero failed paths.
- Live memory, monitor, Stage 2 boot, filesystem, sustained full-duplex UART,
  RTS/CTS, debugger, recovery, and warm-boot gates passed.
- EPC2 program/verify and a subsequent cold power cycle passed without a
  volatile JTAG reload.
- The revised ATA interface independently asserted reset/select levels and
  completed IDENTIFY plus a 512-byte sector-zero read.

The [system verification matrix](../architecture/system-verification.md) and
[FPGA verification matrix](../architecture/fpga/verification.md) map individual
claims to evidence. The generated [system](../reference/system-contract.md) and
[FPGA](../reference/fpga-contract.md) contracts check these identifiers and
hardware/firmware values against source.

## Promotion rule

A later design becomes canonical only after its source and artifacts are
identified, all affected regression gates pass, any required electrical checks
are captured, the POF is explicitly programmed and verified, and cold boot
acceptance succeeds. A source commit or volatile SOF alone is not a promotion.
