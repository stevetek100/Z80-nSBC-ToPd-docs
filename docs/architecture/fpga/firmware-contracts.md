# Firmware-facing contracts

## Purpose

This page records the ToPd-specific boundary between FPGA logic and firmware.
It explains boot, monitor, interrupt, DMA, and debugger hand-offs without
describing CP/M itself or enumerating assembly routines.

## Recovery monitor

Reset maps the internal FPGA page at logical `0000` and starts the monitor ROM.
The monitor uses internal scratch RAM for its stack and line buffer, so first
contact does not depend on external SRAM. It initializes the PC16550 at divisor
1 for fixed 921600-baud 8N1 operation, disables FPGA interrupt sources, prints
help, and accepts polled commands.

The command surface is:

| Commands | Contract |
| --- | --- |
| `?`, `H`, `I`, `T`, `M` | help, status, tick, and MMU inspection |
| `S`, `D`, `W`, `F`, `C`, `K` | map, read, write, fill, checksum, and copy memory |
| `O`, `X` | direct 8-bit I/O read/write |
| `J`, `B` | jump to an address or the Stage 2 loader at `8000` |
| `P` forms | configure, clear, unlock, or lock the FPGA breakpoint facility |

Monitor uploads deliberately use one data byte per acknowledged `W` command at
921600 baud. Bulk recovery receivers use paced 32-byte bursts within their
256-byte CRC/acknowledgement frames. These limits are firmware-service-rate
contracts, not serial-line limitations.

## Stage 2 transition

The reset map exposes persistent loader page `0201` at logical segment 8, so
monitor command `B` jumps to it at `8000`. The loader installs the resident
interrupt/DMA page in SRAM `0187`, loads the final 60 KiB mapping, and enters
CBIOS cold boot. Automatic boot is intentionally not enabled; reset always
returns to the recovery monitor.

The final application mapping is separate from the FPGA reset map. Interrupt
and debugger overlays preserve both sets of MMU register values.

## Interrupt ABI

Stage 2 uses Z80 IM0. The FPGA supplies prioritized `RST` opcodes and overlays
physical page `0187` on logical segment 0 during service. The resident vectors
acknowledge DMA wake/fault bits or the system tick; they no longer move UART
bytes. The legacy tick symbols count 2 ms intervals in the current fitted
design. Firmware writes `A5` to port `14`, then executes `EI`/`RETI` from
the fixed `EFE0` epilogue.

The source/opcode/vector allocation is a public hardware/firmware contract and
is checked in the [generated reference](../../reference/fpga-contract.md#im0-vectors).

## UART DMA ABI

Port `15` controls initialization, quiesce, and resume and returns current DMA
status. Port `16` kicks TX, acknowledges coalesced wakes, clears faults,
changes flow mode, and clears counters. Ports `17`–`1C` expose grant diagnostics.

Physical page `0187` contains vectors/resident code, metadata, software rings,
reserved expansion rings, and debugger workspace. Firmware and RTL constants
for this layout are compared automatically. The foreground owns RX tail and TX
head; writing the DMA-owned indices is an ABI violation.

CBIOS exposes a small ToPd extension for querying the ABI, changing flow mode,
copying a coherent 24-byte status snapshot, and clearing counters. It quiesces
DMA around coherent snapshot/configuration operations.

## Debugger ABI

The monitor validates the 4 KiB page-`0200` debugger image before arming a
breakpoint. Configuration and context exchange use full 16-bit I/O addresses
`DBD0`–`DBDF`; callers must use `(C)` I/O forms. The debugger writes resume PC,
arms exit, and runs the fixed stub at `0E00` to trigger exit injection.

The page-`0200` image is write-protected. Installers alone use the `A5`, `5A`
unlock sequence, verify exact content/checksum, and relock. Normal debugger
commands do not open the image.

## Reset and failure contracts

- Reset clears every interrupt overlay, breakpoint, aperture, unlock, resume,
  DMA enable/fault, and bus-ownership state.
- Monitor operation remains possible with DMA disabled or incompatible Stage 2
  firmware.
- A DMA timeout disables DMA rather than allowing uncertain bus ownership.
- Debugger image validation failure prevents arming.
- Warm boot preserves DMA rings and metadata; cold initialization clears them.
- Persistent EPC2 programming is never an implicit consequence of building,
  loading, booting, or recovering firmware.

The low-level register meanings remain in the
[generated contract](../../reference/fpga-contract.md). Private firmware and
test sources are represented by the identifiers in that contract and the
[verification matrix](verification.md).
