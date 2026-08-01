# ADR 0003 — Non-invasive breakpoint injection

**Status:** accepted, reconstructed<br>
**Applies to:** breakpoint debugger V1

## Context

Patching a breakpoint opcode into application memory is unsafe for EEPROM,
persistent data, self-checking code, and physical-page debugging. The debugger
also needs working memory and a physical aperture without replacing the
application map.

## Decision

Match a logical or translated physical opcode fetch, suppress the underlying
read, and inject `JP 0000`. Overlay debugger image page `0200`, workspace page
`0187`, and a selectable segment-E aperture. Resume through fixed stub `0E00`,
inject `JP <resume-PC>`, remove overlays, and bypass exactly one complete
application opcode fetch before rearming.

## Consequences

- Breakpoints do not modify application bytes or MMU registers.
- Entry/exit timing depends on correctly recognizing full Z80 fetch cycles.
- Interrupts must be gated across the entire transition and stopped state.
- Page `0200` requires a hardware write lock and validated installer path.
- V1 supports only one breakpoint and intentionally defers nested/NMI/HALT
  semantics.
