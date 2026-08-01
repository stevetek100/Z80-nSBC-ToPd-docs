# FPGA verification matrix

## Evidence model

Verification is attached to architectural claims, not used as a general claim
that the whole design is correct. The canonical configuration passed static
tests, FPGA implementation, volatile hardware tests, explicit EPC2 programming,
and a cold-power-cycle acceptance. Exact artifact identifiers are in the
[current configuration](../../configurations/current.md).

| Architectural claim | RTL / software evidence | Implementation evidence | Hardware evidence |
| --- | --- | --- | --- |
| Reset map and page-range decode are correct and exclusive | Core breakpoint/MMU simulations; architecture-contract checks | Quartus full compile | Stage 2 live memory tests and post-reset map inspection |
| Z80 clock/reset recover safely after reconfiguration | Core RTL review and monitor tests | 16.384 MHz constraint; zero failed timing paths | Repeated volatile recovery and cold EPC2 boot |
| IM0 opcode, priority, and segment-0 overlay remain stable for acknowledge | `topd_core_irq_tb.v`; firmware/contract checks | Integrated fit and timing | Cold/warm Stage 2 interrupt operation |
| Breakpoint entry suppresses memory and injects `JP 0000` | Controller and full-core debugger simulations | Integrated fit and timing | Repeated live trap, register display, continue, rearm |
| Resume bypass covers the complete first opcode fetch | Full-core debugger simulation | Integrated fit and timing | Live continue at `D400` and subsequent re-trap |
| Locked page `0200` cannot be written accidentally | Controller/core simulations and installer tests | Integrated fit | Semantic unlock/write/readback/relock and checksum-gated debugger |
| DMA drives no shared signal before BUSACK | UART DMA ownership assertions | Integrated timing | RX-grant oscilloscope capture shows select after BUSACK |
| UART and SRAM strobes are exclusive and sufficiently long | DMA bus-cycle testbench | Five-clock UART and three-clock SRAM engine; zero timing failures | Approximately 0.29 µs UART strobes in RX capture |
| RX/TX ring ownership and wrap boundaries are correct | DMA simulation; `UARTDIAG` and Python tests | Contract checks compare RTL/firmware offsets | 255-byte boundaries, wraps, canaries, loopback passed |
| RTS stops at 192 and resumes at 128 without chatter | Firmware/RTL constant checks and host regression | Integrated design | Scope capture and `RTSHIL PASS 192/128` evidence |
| CTS blocks and later restarts queued TX | DMA simulation and `UARTDIAG` | Integrated design | Corrected direct-COM run: 71,550 exact bytes and 822 deliberate stalls |
| DMA timeout fails closed | Ownership and timeout assertions | Integrated design | Diagnostic status path retained; accepted run recorded zero timeouts |
| DMA and debugger coexist without losing preserved data | Firmware tests and full-core simulations | Integrated fit | Debugger `R`/`C`, rearm, DMA resume, and post-debugger `UARTDIAG` passed |
| Persistent image matches the validated candidate | Reproducible build hashes | SOF/POF hashes and EPC2 verify | Cold boot without volatile reload; monitor, CP/M, warm boot, disk, debugger passed |

## Canonical evidence

- The curated UART-DMA HIL result records 58 pytest tests, zero-error ModelSim
  suites, reproducible build artifacts, sustained transfers, flow-control
  diagnosis, debugger repair/coexistence, EPC2 verification, and cold boot.
- `topd_monitor.fit.summary` reports 3,656 of 3,744 logic elements and 16,384
  of 18,432 memory bits.
- `topd_monitor.tan.summary` reports 18.25 MHz Fmax against the 16.384 MHz
  requirement, 6.235 ns setup slack, 0.300 ns hold slack, and zero failed paths.
- Tracked oscilloscope artifacts include the 14.7456 MHz UART clock, a complete
  RX grant with BUSACK/select ordering, and RTS hysteresis.

Evidence identifiers and immutable hashes are exported in the
[FPGA architecture contract](../../reference/fpga-contract.md#validation-evidence).

## Known limits

- The EPF10K70 is 98% full, so apparently small RTL changes can disturb fit or
  timing and require a complete Quartus run.
- Asynchronous board inputs have no meaningful unconstrained pin-to-pin timing
  guarantee; protocol interlocks and physical captures matter more than a
  standalone path number.
- Debugger V1 does not cover nested traps, NMI capture, exact interrupt
  flip-flop state, or HALT-specific behavior.
- A passing volatile image is not evidence of persistent installation. EPC2
  programming and cold boot remain separate acceptance gates.
- Electrical captures validate representative behavior, not every possible
  board, voltage, temperature, or cable condition.

## Required regression gates

Any change affecting FPGA behavior must run the relevant ModelSim suite,
architecture-contract checker, firmware/host tests, and Quartus compile/timing.
Changes to clocks, resets, shared-bus ownership, peripheral strobes, or
flow-control thresholds also require targeted HIL and oscilloscope evidence
before replacing the persistent baseline.
