# Maintaining this handbook

## Source of truth

Architectural intent lives in the handbook and ADRs. Exact shared values live
in `docs/architecture/system-contract.yaml` and
`docs/architecture/fpga-contract.yaml`; their reference tables are exported
snapshots and must not be edited independently. PCB sources, RTL, firmware,
contract checks, and primary verification evidence remain in the private
engineering repository.

Every configuration must say which source and artifact it describes and must
separate as-designed, as-built, and as-validated claims.

## Change triggers

Update the contract and affected pages in the same change whenever any of these
move:

- module boundaries or board/semantic interfaces;
- PCB population, socket straps, stack connectors, external cables, or power
  boundaries;
- clocks, reset sequencing, or asynchronous-domain handling;
- physical memory ranges, reset map, overlays, or data-bus priority;
- public or private I/O registers and firmware-visible constants;
- interrupt sources, priorities, opcodes, vectors, or release sequence;
- debugger match, injection, image protection, aperture, or resume behavior;
- DMA ownership, bus timing, rings, metadata, thresholds, or failure behavior.
- boot-layer ownership, protected persistent pages, or ToPd BIOS/host ABI.

If the reason for a cross-boundary choice changes, add a superseding ADR. Do
not rewrite a reconstructed historical decision as though it never existed.

## Diagram conventions

- Physical devices use their reference designator and part/function.
- RTL nodes use exact module names in monospace-capable text.
- Firmware nodes are labelled by role rather than individual routine.
- Every arrow is directional and labelled with the bus, event, or information
  carried; a double arrow means both sides can drive or exchange data.
- Active-low signals retain the source spelling (`nINT`, `nBUSRQ`, `nCE`) and
  are called active-low in surrounding text.
- Overview diagrams stay semantic. Microstates appear only where a maintainer
  needs them to change or diagnose stateful behavior.
- Mermaid sources live as standalone `.mmd` files and are included into pages,
  allowing the CLI to syntax-check exactly what the site renders.

## Local checks

Install the documentation dependencies, then run:

```powershell
python -m pip install -r requirements-docs.txt
mkdocs build --strict
pnpm install --frozen-lockfile
pnpm docs:diagrams
```

`mkdocs build --strict` treats broken links and other documentation warnings as
failures. The Mermaid check renders each standalone source into a temporary
directory and retains no generated SVGs. Contract-value changes must originate
in the private engineering repository and be exported together.

## Evidence and promotion

Link curated, tracked results rather than an entire local artifact directory.
Do not replace the canonical persistent configuration merely because a source
build, simulation, or volatile SOF passes. Promotion requires the applicable
software/RTL tests, Quartus fit and timing, HIL, electrical evidence for changed
interfaces, explicit EPC2 program/verify, and cold-power-cycle acceptance.

The power-board status is intentionally incomplete. Do not convert a
photographic inference into architectural truth; a reviewed as-built
schematic/continuity record and electrical measurements are required first.
