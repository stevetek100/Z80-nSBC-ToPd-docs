# ToPd-owned software stack

## Purpose

This page documents the software and firmware created for ToPd and the
contracts between them. It deliberately stops at the CP/M boundary rather than
re-explaining generic CP/M operation or individual assembly routines.

<div class="diagram-scroll" markdown>
```mermaid
--8<-- "docs/architecture/diagrams/software-stack.mmd"
```
</div>

## Responsibilities and boundaries

| Layer | ToPd-specific responsibility |
| --- | --- |
| FPGA monitor ROM | reset recovery, memory/I/O inspection, checked writes/copies, explicit Stage 2 entry, debugger control |
| Stage 2 loader/package | establish the 60 KiB memory layout, restore boot image, install resident services, enter CP/M |
| page `0187` resident code/data | IM0 vectors, UART ring ABI, flow state, debugger/DMA shared layout |
| ToPd BIOS boundary | console/list/reader/punch behavior, disk/memory integration, warm boot |
| host/HIL tools | assemble/build, safe load/run, monitor framing, recovery, evidence capture |
| ATA utilities | safe 8255 direction changes, guarded PC16550 MCR controls, drive identify/access |

## Normal flow

Reset executes the internal monitor. Its `B` command enters the loader at
logical `8000` backed by NVRAM page `0201`. The loader uses package pages
`0202`–`0203`, establishes resident page `0187`, and presents the CP/M console.
Cold filesystem content occupies DS1270 pages `0204`–`03FF`. A warm boot
restores pristine CCP/BDOS content because transient programs may overwrite or
modify their resident areas.

## State and reset behavior

The monitor owns reset state and does not automatically boot CP/M. Stage 2 owns
the runtime MMU/DMA/interrupt installation. The debugger temporarily overlays
selected pages without rewriting the application map; its image and workspace
have separate protection/ownership contracts. Hardware reset abandons runtime
state and returns to the monitor; protected NVRAM artifacts remain.

## Invariants and failure handling

- Firmware-visible ports, vectors, pages, ring offsets, and MCR ownership are
  ABI, not implementation trivia.
- Protected NVRAM writes use explicit unlock, exact readback/checksum, and
  relock steps.
- The recovery receiver cannot address CP/M disk pages outside its allowed
  installation range.
- UART DMA can be disabled/quiesced for the debugger and resumed without ring
  corruption.
- Generic CCP/BDOS algorithms and application internals are out of scope unless
  ToPd changes their interface or placement.

## Implementation and evidence

The detailed monitor/Stage 2/debugger contracts are in [FPGA firmware
contracts](fpga/firmware-contracts.md). Current deployment identity is in the
[canonical configuration](../configurations/current.md); build commands remain
in component READMEs. HIL acceptance and reproducible artifact manifests are
linked from the verification pages.
