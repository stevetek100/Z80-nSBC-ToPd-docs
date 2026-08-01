# Breakpoint debugger

## Purpose

The breakpoint controller provides one execution breakpoint without changing
application memory. It can match a logical opcode-fetch address or a translated
physical page/offset, substitute a jump into an external debugger image, and
later resume the original instruction.

## Boundaries and interfaces

`topd_breakpoint_debug` observes qualified memory/I/O cycles, the full logical
address, the currently selected MMU page, `nM1`, and `nRFSH`. It can:

- override a memory-read byte during an injected jump;
- request debugger overlays and an aperture page;
- gate CPU interrupts;
- block writes to the debugger image unless unlocked;
- answer its private full-address I/O bank `DBD0`–`DBDF`.

The private ABI requires Z80 `(C)` I/O forms because the high address byte is
significant. The exact port, indexed-register, command, and status definitions
are in the [generated contract](../../reference/fpga-contract.md#debugger-private-io)
and the implementation's detailed debugger notes.

## Matching and entry

An opcode fetch is a qualified memory read with `nM1=0` and `nRFSH=1`. A match
requires the breakpoint to be configured and armed, the debugger to be
inactive, no resume bypass, and the injection sequencer to be idle. Logical
mode compares all 16 address bits; physical mode compares the selected 16-bit
page and 12-bit offset.

The matching read is suppressed at the external memory controls. The FPGA
instead supplies `C3 00 00`, a three-byte `JP 0000`, across the opcode and two
operand fetches. Interrupts are gated from the initial comparator match, not
merely after `debug_active` becomes visible.

<div class="diagram-scroll" markdown>
```mermaid
--8<-- "docs/architecture/diagrams/debugger-injection-state.mmd"
```
</div>

The wait states in this diagram are logical sequencer states waiting for the
next Z80 read edge; they are not inserted Z80 wait cycles.

## Debugger mappings

<div class="diagram-scroll" markdown>
```mermaid
--8<-- "docs/architecture/diagrams/debugger-overlays.mmd"
```
</div>

When entry injection completes, `debug_active` selects page `0200` for segment
0, page `0187` for segment 1, and a debugger-programmable page for segment E.
All other segments retain their application mappings. Page `0200` contains the
4 KiB debugger image; page `0187` offset `0E00`–`0FFF` contains context,
line-buffer, and guarded-stack space.

## Resume sequence

<div class="diagram-scroll" markdown>
```mermaid
--8<-- "docs/architecture/diagrams/debugger-sequence.mmd"
```
</div>

Continue writes the chosen resume PC, restores context, arms debugger exit,
and executes the fixed stub at logical `0E00`. The FPGA injects
`JP <resume-PC>`. After the high operand cycle it removes the overlays but
keeps a one-opcode bypass. That bypass is consumed only after a complete
application opcode-fetch cycle has begun and ended, so idle clocks cannot
prematurely rearm the comparator.

## Image protection

CPU writes whose effective page is `0200` are blocked by default. Writing
`A5`, then `5A`, to `DBD4` opens a temporary unlock. It expires after roughly
16 seconds without an image write and is immediately cleared by reset, trap
entry, arm, explicit lock, or an invalid key sequence. Monitor firmware checks
the image magic, format, length, entry point, and sum16 before accepting a
breakpoint configuration.

## Reset, invariants, and failures

Reset clears configuration, arm, active/exit state, injection, bypass,
aperture, and unlock state. The application MMU is never rewritten.

- Underlying memory never sees an injected breakpoint read.
- Interrupts remain gated across entry, stop, exit injection, and transition.
- The first resumed opcode is allowed to complete even if it still matches.
- Image-page writes fail closed while the lock is active.
- Invalid commands and unmatched cycles do not alter injection state.

V1 deliberately excludes nested traps, NMI capture, exact interrupt flip-flop
state, and HALT-specific handling. Register `R` is best effort because debugger
and exit fetches increment it.

## Implementation and verification

Primary sources are the private `topd_breakpoint_debug.v` RTL, the external
debugger assembly, and the monitor's breakpoint commands. The
controller and full-core simulations cover matching, injection, suppression,
overlays, aperture, image lock, resume, complete-cycle bypass, rearm, and BOOT
recovery. Live repeated trap/resume and repaired-image evidence is summarized
in the [verification matrix](verification.md).
