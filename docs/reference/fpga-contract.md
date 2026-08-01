# FPGA architecture contract

<!-- Exported from the private architecture checker. Do not edit by hand. -->

This reference is exported from `docs/architecture/fpga-contract.yaml`. Before publication it is checked against the private QSF, RTL, firmware constants, artifact hashes, and evidence paths.

## Configuration identity

| Field | Value |
| --- | --- |
| ID | `stage2-uart-dma-2026-07-30` |
| Name | Stage 2 with fixed-921600 UART DMA |
| Status | persistent-and-validated |
| Target | EPF10K70RC240-3 |
| Validation date | 2026-07-30 |

## Clocks

| Clock | Frequency | Boundary | Use |
| --- | --- | --- | --- |
| system | 16.384 MHz | CLK65M536 | FPGA state machines and MMU/interrupt/debug/DMA logic |
| z80 | 8.192 MHz | z80_clk_out | Z80 CPU clock; continues during reset |
| uart_reference | 14.7456 MHz | CLK7M3728 | PC16550 reference; legacy net name retained |

## Derived timing and internal ROM resource

| Contract | Value | Meaning |
| --- | --- | --- |
| System tick | 32,768 system clocks / 2 ms | TICK0-TICK3 are legacy register symbols; the count is not milliseconds |
| ROM primitive | 2,048 bytes / 11 address bits | 1,984 ROM bytes visible at `0000-07BF`; `07C0-07FF` is monitor scratch RAM |

## RTL hierarchy

| Parent | Direct project children |
| --- | --- |
| `topd_fpga_board` | `topd_core` |
| `topd_core` | `topd_memory_map_regs`, `topd_breakpoint_debug`, `topd_uart_dma` |
| `topd_memory_map_regs` | — |
| `topd_breakpoint_debug` | — |
| `topd_uart_dma` | — |

## Reset MMU map

| Logical segment | Physical page | Reset use |
| --- | --- | --- |
| `0` | `0000` | FPGA monitor and scratch |
| `1` | `0101` | U6 SRAM |
| `2` | `0102` | U6 SRAM |
| `3` | `0103` | U6 SRAM |
| `4` | `0104` | U6 SRAM |
| `5` | `0105` | U6 SRAM |
| `6` | `0106` | U6 SRAM |
| `7` | `0107` | U6 SRAM |
| `8` | `0201` | persistent Stage 2 loader |
| `9` | `0180` | U5 SRAM |
| `A` | `0181` | U5 SRAM |
| `B` | `0182` | U5 SRAM |
| `C` | `0183` | U5 SRAM |
| `D` | `0184` | U5 SRAM |
| `E` | `0185` | U5 SRAM |
| `F` | `0186` | U5 SRAM |

## Physical memory regions

| Pages | Device |
| --- | --- |
| `0100-0107` | U6 GM76C256AL SRAM |
| `0180-0187` | U5 GM76C256AL SRAM |
| `0200-03FF` | U4 DS1270AB NVRAM |

## Overlay priority

| Priority | Owner | Activation | Mapping |
| --- | --- | --- | --- |
| 1 | DMA | `dma_bus_owned` | all driven address cycles use physical page 0187 |
| 2 | interrupt service | `irq_service_active` | logical segment 0 uses physical page 0187 |
| 3 | debugger | `debug_active` | segment 0=0200, segment 1=0187, segment E=aperture page |
| 4 | application | `otherwise` | sixteen programmed MMU registers |

## I/O map

| Address | Access | Function |
| --- | --- | --- |
| `00` | R/W | status / diagnostic stage |
| `01` | R | interrupt pending flags |
| `02` | R/W | interrupt enable mask |
| `03` | W | interrupt pending clear |
| `04-07` | R/W | 8255 PPI |
| `08-0F` | R/W | PC16550 UART |
| `10-13` | R | 32-bit 2 ms system-tick count |
| `14` | R/W | interrupt service overlay status/release |
| `15` | R/W | UART DMA control/status |
| `16` | W | UART DMA command |
| `17-1C` | R | UART DMA grant/timeout metrics |
| `E0-FF` | R/W | sixteen 16-bit MMU registers |

## IM0 vectors

| Priority | Source | Flag | Opcode | Vector | Present |
| --- | --- | --- | --- | --- | --- |
| 1 | UART0 | 1 | `CF` | `0008` | yes |
| 2 | UART1 | 2 | `D7` | `0010` | reserved |
| 3 | UART2 | 3 | `DF` | `0018` | reserved |
| 4 | Centronics | 4 | `E7` | `0020` | reserved |
| 5 | 2 ms system tick | 0 | `EF` | `0028` | yes |
| 6 | spare | 5 | `F7` | `0030` | reserved |
| 7 | spurious | — | `FF` | `0038` | yes |

## Debugger private I/O

| Address | Access | Function |
| --- | --- | --- |
| `DBD0` | R/W | indexed-register selector |
| `DBD1` | R/W | indexed data |
| `DBD2` | W | command |
| `DBD3` | R | status |
| `DBD4` | R/W | image lock/unlock key |

## UART DMA rings

| Region | Offset in page 0187 | Allocated | Usable |
| --- | --- | --- | --- |
| UART0 RX | `0400` | 256 | 255 |
| UART0 TX | `0500` | 256 | 255 |
| UART1 RX reserved | `0600` | 256 | 255 |
| UART1 TX reserved | `0700` | 256 | 255 |
| UART2 RX reserved | `0800` | 256 | 255 |
| UART2 TX reserved | `0900` | 256 | 255 |

## UART DMA metadata

| Field | Offset in page 0187 |
| --- | --- |
| flags | `0381` |
| MCR shadow | `0382` |
| RX head | `0384` |
| RX tail | `0385` |
| TX head | `0386` |
| TX tail | `0387` |
| RX high-water mark | `0388` |
| TX high-water mark | `0389` |
| last LSR | `038A` |
| last MSR | `038B` |

## Immutable artifacts

| Kind | Path | SHA-256 |
| --- | --- | --- |
| SOF | `fpga/topd_monitor/topd_monitor.sof` | `4b28f593f6760298b0804d00c27c111d7c6a771eef220f3f31d7811203014ab0` |
| POF | `fpga/topd_monitor/topd_monitor.pof` | `acb4302de93faf16f598c6acf41241e61cf058a97de240f55e36c78a6d6098d9` |
| debugger | `fpga/topd_monitor/debugger/debugger.bin` | `63e1548a011819670b3d30ba733c5b6f90f4c51cdc34929eeadd28325aa82326` |

## Validation evidence

ModelSim, host/firmware tests, Quartus fitting and timing, volatile HIL, oscilloscope checks, EPC2 programming, and cold-power-cycle acceptance passed.

The primary evidence remains private. These stable identifiers allow a maintainer with source access to locate it:

- `artifacts/hil/20260729-uart-dma/RESULT.md`
- `fpga/topd_monitor/topd_monitor.fit.summary`
- `fpga/topd_monitor/topd_monitor.tan.summary`
- `fpga/topd_monitor/sim/topd_uart_dma_tb.v`
- `fpga/topd_monitor/sim/topd_core_irq_tb.v`
- `fpga/topd_monitor/sim/topd_breakpoint_debug_tb.v`
- `fpga/topd_monitor/sim/topd_core_breakpoint_tb.v`
- `artifacts/oscilloscope/20260729-uart-dma-clock/acceptance/clock.bmp`
- `artifacts/oscilloscope/20260729-uart-dma-all-signals/rx-service-lossless-1/waveforms.json`
- `artifacts/oscilloscope/20260729-uart-dma-rts/rts-192-128-pass.bmp`
