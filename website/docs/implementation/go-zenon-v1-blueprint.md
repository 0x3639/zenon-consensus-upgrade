---
id: go-zenon-v1-blueprint
title: go-zenon-v1 Implementation Blueprint (v5)
sidebar_label: go-zenon-v1 Blueprint
---

# `0x3639/go-zenon-v1` Implementation Blueprint (`v5`)

This chapter maps **Momentum-Mahi v5** (`Stage 0 → Stage 1 → Stage 2 → Stage 3`) directly onto the acyclic package DAG (`L0`–`L9`), `OWNERSHIP.tsv` lock hierarchy, `RFC-03` bandwidth/memory shaper, and `ConsensusSwitcher` seam in [`0x3639/go-zenon-v1`](https://github.com/0x3639/go-zenon-v1) `[R20]`, addressing Hostile Review Findings `H05`, `H08`, `H12`, and `H17` (`[R29, R30]`).

---

## 1. Core `go-zenon-v1` Engineering Rules (`v5` Updated)

1. **Strictly Acyclic `L0`–`L9` Package Graph (`go test ./test/dag/...`):** Zero circular imports; Layer `k` imports only Layers `< k`.
2. **Zero Mutable Process-Global State (`ProtocolParamsConfig`):** All spork IDs (`StateRootSporkID`, `EquiXSporkID`, `MetaDagSporkID`, `OffchainExecutionSporkID`), resource caps (`ResourceManifest`), and `Steelhead` interval bounds live on `internal/common.ProtocolParamsConfig`.
3. **Audited Consensus Cryptography (`H05` Fix):**
   * Retain `go-zenon-v1/internal/crypto` (`Ed25519`, `secp256k1`, `BIP-340`, `Keccak`/`SHA3-256`) verified against differential test vectors.
   * For `BLS12-381` (`RFC 9380` `SSWU` + `POP` + quantized virtual-share ADKG) and optional `SettlementContract` `Groth16` SNARK verification, integrate the **independently audited pure-Go `consensys/gnark-crypto` (`CGO_ENABLED=0`)** library `[R39]` (plus RFC 9591 `FROST` test vectors)—never sacrificing cryptographic assurance for line-count minimalism (`H05`).
4. **Sovereign Raspberry Pi 5 Compliance (`H08` & `H12` Fix):**
   * Upgrade `internal/protocol/budget.go` from per-peer `16 MiB/s` (`134 Mbps`) post-allocation accounting (`C-05/C-11`) to a **node-wide root sliding-window shaper (`25 Mbps` TX / `100 Mbps` RX, `<= 15 Mbps` control, `Class 0` `2+2 Mbps` protected recovery floor)** reserving worst-case wire & RAM bytes *before* response construction (`[R30 §3.1]`).
5. **100% Historical Replay Parity (`1 → H_cutover - 1`):** `LegacyDposV1` (`Momentum v1/v2`) remains bit-for-bit untouched below activation heights.

---

## 2. Updated `L0`–`L9` Acyclic Package Map

```text
Layer 0:  internal/common          (+ SporkIDs, ResourceManifest, CommitteeManifest in params.go)
          internal/crypto          (Ed25519, secp256k1, BIP-340 + audited gnark-crypto BLS12-381 & FROST)
Layer 1:  internal/types           (+ SettlementContract #13 z1qxemdeddedxsettlementxxxxxxxxxxqtmqrx9)
          internal/trie/smtcore    (NEW: Frozen Zeno-L2 smt-v1 depth-256 SHA3-256 core)
          internal/storage         (Pebble v2 VersionedStore + atomic 3-horizon batch commits)
Layer 2:  internal/codec           (Protobuf/ABI codecs preserving nested HashProto + iz/1 envelopes)
          internal/nom             (Momentum v3 StateRoot [Zeno parity] + v4 MetaDag; AccountBlock v2)
          internal/wallet          (+ BLS12-381 PoP & FROST key derivation)
          internal/p2p             (Canonical /znn/dag/{vertex,map,batch}/v1 + /znn/archive/manifest/v1)
Layer 3:  internal/pow             (+ equix.go: CheckEquiXPoW & SolveEquiXPoW ~50 µs verifier)
Layer 4:  internal/chain           (Serial Oracle F0 + 256-striped AccountPool F1 + L1 StateTree adapter)
Layer 5:  internal/consensus       (ZDC-MM-ER-01 Adapter + Steelhead [Profile B] + Mahi-Mahi [Profile C-AS])
Layer 6:  internal/vm              (Kahn replay; contracts/{pillar,dkg,settlement} — Zeno-L2 optional #13)
Layer 7:  internal/protocol        (25 Mbps sliding-window root shaper, Class-0 MAP_REPLY, D1 sidecar IPC)
Layer 8:  internal/pillar          (Clockless DAG worker, 50B bitmap encoder, quantized BLS coin signer)
          internal/rpc             (+ ledger.getProof, ledger.getStateRoot, embedded.settlement.*)
Layer 9:  internal/node, cmd/*     (znnd, znnd-sentinel-d1, znnd state-tree prebuild, fuzzer Phases 11–15)
```

---

## 3. Upgrading `internal/consensus/engine/seam.go` (`ZDC-MM-ER-01 §3` Adapter)

Replacing the placeholder Narwhal/Tusk structs in `internal/consensus/engine/seam.go:189-236` with the **3-round-audited `ZDC-MM-ER-01` Engine-Neutral Adapter Contract**:

```go
package engine

import (
	"context"

	"github.com/0x3639/go-zenon-v1/internal/chain"
	"github.com/0x3639/go-zenon-v1/internal/nom"
	"github.com/0x3639/go-zenon-v1/internal/types"
)

const (
	MomentumVersionStateRoot uint64 = 3 // Stage 1: Zeno-L2 compatible StateRootSpork (10s DPoS)
	MomentumVersionMetaDAG   uint64 = 4 // Stage 2: Momentum-Mahi v5 (1.0s PublicCut, 0 reorgs)

	DagVertexProtocolID   = "/znn/dag/vertex/v1"
	DagMapProtocolID      = "/znn/dag/map/v1"
	DagBatchProtocolID    = "/znn/dag/batch/v1"
	ArchiveManifestProtoID = "/znn/archive/manifest/v1"
)

type ReadingDomain uint8

const (
	DomainLedger  ReadingDomain = 1 // Authorizes canonical output units
	DomainControl ReadingDomain = 2 // Steelhead CONTROL(scan_id) adaptation only; NEVER emits txs!
)

// CanonicalOutputUnit excludes non-unique witness bytes from SemanticDigest (HR-12).
type CanonicalOutputUnit struct {
	Namespace         [16]byte
	Epoch             uint64
	Ordinal           uint64
	PrevSemanticHash  types.Hash
	OrderedVertexIDs  []types.Hash
	BatchDigests      []types.Hash
	MedianTimestampMs uint64
	SemanticDigest    types.Hash // Hashed WITHOUT WitnessEnvelope!
	WitnessEnvelope   []byte     // Authenticated quorum/coin proof carried alongside
}

// SourceNativeOrderEngine implements ZDC-MM-ER-01 §3.2–3.8 for Profile B (Steelhead),
// Profile C-AS (Mahi-Mahi), and Stage 0 qualification controls (Mysticeti-C / Bluestreak).
type SourceNativeOrderEngine interface {
	Ingest(ctx context.Context, nativeBytes []byte) error
	DeriveNext(cursor uint64) (*CanonicalOutputUnit, bool, error) // bool == false => PENDING
	DrainPrefix(afterDurableOrdinal uint64) ([]*CanonicalOutputUnit, error)
	AckPersisted(durableOrdinal uint64, semanticDigest types.Hash) error
	Recover(cp LocalCheckpoint, wal WALReader, archive ArchiveReader) error
}

// PublicMomentumProjector coalesces committed LEDGER units into 1.0s Momentum v4 blocks
// verified byte-for-byte against Serial Reference Executor F0 (H02, H03, H16).
type PublicMomentumProjector interface {
	ProjectOneSecondMomentum(
		ctx context.Context,
		parent *chain.MomentumStore,
		units []*CanonicalOutputUnit,
	) (*nom.DetailedMomentum, error)
}
```

---

## 4. Concurrency, Lock Hierarchy & Crash-Safe Persistence

1. **Serial Reference Executor (`F0`) Gates 256-Striped `AccountPool` (`F1`) (`H02` Fix):**
   * `internal/chain/serial_oracle.go` (`F0`) defines the normative single-threaded execution state transition over Kahn-sorted `AccountBlock`s + deterministic embedded auto-receives.
   * `StripedAccountPool` (`F1`, `Rank L4a commitGate` + `Rank L4b stripes[256]`) parallelizes stateless signature/`Equi-X` checks and disjoint account overlays, and in CI/fuzzing (`-tags verify_serial`) asserts `F1.StateRoot == F0.StateRoot && F1.ChangesHash == F0.ChangesHash` on every Momentum!
2. **Atomic Three-Horizon Pebble Commit (`H03` & `HR-01` Fix):**
   * Consensus intake journals signed vertices and coin shares to WAL *before* sending votes/shares.
   * `ChainBridge` commits `(Momentum v4 + AccountBlocks + StatePatch + smt-v1 NodeTree + durable_executed_ordinal)` inside **one `pebble.Batch` with `Sync: true`** *before* invoking `engine.AckPersisted()`. If killed mid-flight, restart replays unacknowledged `CanonicalOutputUnit`s with zero skipped or double-applied blocks.

---

## 5. File-by-File Implementation Matrix (`0x3639/go-zenon-v1`)

| Layer | Package / File Path | Stage | Action | Summary of Engineering Changes |
| :---: | :--- | :---: | :---: | :--- |
| **L0** | `internal/common/params.go` | 0–3 | Modify | Add `StateRootSporkID`, `EquiXSporkID`, `MetaDagSporkID`, `OffchainExecutionSporkID`, `ResourceManifest`. |
| **L0** | `internal/crypto/{bls_gnark,frost}.go` | 2, 3 | **New** | Audited `gnark-crypto` `BLS12-381` (`RFC 9380` + PoP + quantized virtual shares) & `RFC 9591` `FROST` (`H05`). |
| **L1** | `internal/trie/smtcore/` | 1 | **New** | Frozen `Zeno-L2` `smt-v1` depth-256 `SHA3-256` SMT (`smt-v1-test-vectors.json` byte-for-byte parity). |
| **L2** | `internal/nom/momentum.go` | 1, 2 | Modify | `Momentum v3` (`StateRoot`, exact `Zeno-L2` hash parity) + `Momentum v4` (`1s` `PublicCut`, `MomentumQC`). |
| **L3** | `internal/pow/equix.go` | 2 | **New** | Pure-Go `Equi-X` (`HashX` + `Equihash(60,3)`) solver and ~50 µs feeless PoW verifier. |
| **L4** | `internal/chain/{serial_oracle,statetree}.go` | 1, 2 | **New** | Normative Serial Reference Executor `F0`, 256-striped `F1`, and L1 `NodeTree` `0x03/0x04` whitelist adapter. |
| **L5** | `internal/consensus/engine/{adapter,steelhead,mahi}/` | 0, 2 | **New** | `ZDC-MM-ER-01` 3-horizon adapter, `Profile B` (`Steelhead` `LEDGER`/`CONTROL`), `Profile C-AS` (`Mahi-Mahi`), `50B` bitmap codec. |
| **L6** | `internal/vm/contracts/{dkg,settlement}/` | 2, 3 | **New** | Quantized `ConsensusADKG` (with Joint-Epoch Freeze `C08`) + optional `Zeno-L2` `SettlementContract` (`#13`). |
| **L7** | `internal/protocol/budget.go` & `cmd/znnd-sentinel-d1` | 0 | Modify / **New** | `25/100 Mbps` sliding-window root shaper (`Class 0` recovery floor) + `Q1` untrusted Sentinel transport sidecar. |
