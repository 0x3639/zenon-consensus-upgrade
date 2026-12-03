---
id: go-zenon-v1-blueprint
title: go-zenon-v1 Implementation Blueprint
sidebar_label: go-zenon-v1 Blueprint
---

# `0x3639/go-zenon-v1` Implementation Blueprint

This chapter maps **Momentum-Mahi** (`Phase A → Phase B → Phase C`) directly onto the exact architecture, acyclic package DAG (`L0`–`L9`), lock hierarchy (`OWNERSHIP.tsv`), pure-Go `CGO_ENABLED=0` cryptography boundary, and `ConsensusSwitcher` seam already built into [`0x3639/go-zenon-v1`](https://github.com/0x3639/go-zenon-v1) `[R20]`.

---

## 1. Preserving `go-zenon-v1`'s Non-Negotiable Invariants

Every component introduced by Momentum-Mahi **MUST** obey `go-zenon-v1`'s core engineering rules (`spec/02-ARCHITECTURE-AND-SECURITY.md`):

1. **Strictly Acyclic `L0`–`L9` Package Graph (`go test ./test/dag/...`):**
   Zero circular imports in production or `_test.go` files; packages at Layer `k` import only Layers `< k`.
2. **Zero Mutable Process-Global State (`ProtocolParamsConfig`):**
   All new spork IDs (`FastFinalitySporkID`, `EquiXSporkID`, `MomentumMahiSporkID`, `SentinelWorkersSporkID`), wave timing (`OptimisticGraceMs = 75`, `MinIdleRoundMs = 100`), and plasma/DKG bounds are pure value fields on `internal/common.ProtocolParamsConfig` (`internal/common/params.go:29`).
3. **Pure-Go, Zero-CGo Consensus Cryptography (`internal/crypto` at `L0`):**
   Keep `go.mod` at **4 direct dependencies** (`pebble/v2`, `go-libp2p`, `go-libp2p-kad-dht`, `go-multiaddr`):
   * `FROST` (`RFC 9591` `[R9]`) builds in **~450 lines of pure Go** directly atop existing `internal/crypto/secp256k1` + `internal/crypto/bip340` (`L0`).
   * `BLS12-381` (`internal/crypto/bls12381`, ~1,100 lines of pure Go `[6]uint64` Montgomery `F_p / F_p2 / F_p12` optimal Ate pairing + `RFC 9380` hash-to-curve `SSWU` + subgroup checks) compiles cleanly under `CGO_ENABLED=0`.
   * `Equi-X` (`internal/pow/equix`, ~600 lines of pure Go register-program `HashX` interpreter + `Equihash(60,3)` solver/verifier `[R7]`) requires zero assembly or CGo.
4. **Historical Alphanet Parity (`1 → H_cutover`):**
   `LegacyDposV1` remains 100% untouched below `FastFinalitySpork` / `MomentumMahiSpork` enforcement heights, preserving `0` hash diffs across all `14.77M+` historical Alphanet momentums against `zenon-network/go-zenon` and `0x3639/zenon-rs`.

---

## 2. Updated `L0`–`L9` Acyclic Package Map

```text
Layer 0:  internal/common          (+ 4 new SporkIDs & DAG params in ProtocolParamsConfig)
          internal/crypto          (+ bls12381.go, frost_bip340.go; stdlib-only!)
Layer 1:  internal/types           (+ DagVertexRef, BatchDigest, QCBitset)
          internal/trie/smtcore    (NEW: Frozen path-based depth-256 SHA3-256 SMT core)
          internal/storage         (Pebble v2 VersionedStore + 256-way StripedOverlay)
Layer 2:  internal/codec           (Iterative Protobuf/RLP/ABI codecs for v3/v4 schemas)
          internal/nom             (Momentum v3/v4 StateRoot + MomentumQC; AccountBlock v2 24B Nonce)
          internal/wallet          (+ BLS12-381 & FROST key derivation from SLIP-0010 / BIP-39)
          internal/p2p             (+ /znn/dag/vertex/1, /znn/dag/batch/1, /znn/dag/sync/1 streams)
Layer 3:  internal/pow             (+ equix.go: CheckEquiXPoW & SolveEquiXPoW)
Layer 4:  internal/chain           (256-striped AccountPool, FastPathIndex, L1 StateTree adapter)
Layer 5:  internal/consensus       (engine/switcher.go -> engine/mahi/: DagStore, FastPath, Decider, Synth)
Layer 6:  internal/vm              (Verifier FastPath fromHash + Kahn replay; contracts/{dkg,settlement})
Layer 7:  internal/protocol        (DAG vertex/batch gossip handlers, bounded missing-parent fetcher)
Layer 8:  internal/pillar          (Clockless DAG Round Worker, Colocated Batch Builder, QC Signer)
          internal/rpc             (+ ledger.getFastPathStatus, ledger.getStateProof, embedded.settlement.*)
Layer 9:  internal/node, cmd/*     (znnd, znnd state-tree prebuild, mixed-testnet-fuzzer Phase 11–14)
```

---

## 3. Upgrading `internal/consensus/engine/seam.go` & `switcher.go`

`go-zenon-v1` **already implements** `ConsensusSwitcher` (`internal/consensus/engine/switcher.go`), which dynamically routes `VerifySeal`, `MaxReorgDepth`, `FinalizedHeightFor`, `GetPillarWeights`, `EpochStats`, and `GetPillarDelegationsByEpoch` by momentum height!

Currently, `internal/consensus/engine/seam.go:189-236` contains placeholder Narwhal & Tusk structs (`VertexHeader`, certified `Certificate`, `OrderedSubDag`). We upgrade Seam 2 & Seam 3 in `seam.go` from certified Narwhal/Tusk to uncertified **Momentum-Mahi**:

```go
package engine

import (
	"context"

	"github.com/0x3639/go-zenon-v1/internal/chain"
	"github.com/0x3639/go-zenon-v1/internal/nom"
	"github.com/0x3639/go-zenon-v1/internal/types"
)

// Updated libp2p protocol IDs replacing placeholder /znn/narwhal/* IDs.
const (
	MomentumVersionFastFinality uint64 = 3 // Phase A: 2s Linear + BLS/FROST QC + StateRoot
	MomentumVersionMahiDAG      uint64 = 4 // Phase B/C: Uncertified Meta-DAG Projection

	DagVertexProtocolID = "/znn/dag/vertex/1"
	DagBatchProtocolID  = "/znn/dag/batch/1"
	DagSyncProtocolID   = "/znn/dag/sync/1"
)

// UncertifiedVertex replaces certified Narwhal Certificate (1 author Ed25519 sig, 1Δ/round).
type UncertifiedVertex struct {
	Version          uint32
	ChainIdentifier  uint64
	Epoch            uint64
	Round            uint64
	Author           types.Address
	Parents          []VertexRef
	Batches          []BatchCertificate
	TimestampUnixMs  uint64
	CoinShareBlsSig  []byte // 96B populated iff (Round % 5 == 0)
	Hash             types.Hash
	Ed25519Signature [64]byte
}

// FastPathObserver queries 2Δ Block-Lattice FastPath finality for pipelined UserReceive admission.
type FastPathObserver interface {
	IsFastPathCertified(addr types.Address, height uint64, blockHash types.Hash) bool
	GetFastPathSend(blockHash types.Hash) (*nom.AccountBlock, bool)
}

// CommittedWave represents a decided anchor vertex and its deterministic uncommitted causal past.
type CommittedWave struct {
	Epoch           uint64
	Anchor          *UncertifiedVertex
	CausalSubDag    []*UncertifiedVertex // Sorted (Round ASC, Author ASC)
	AuthorBitset    []byte               // Non-equivocating participating Pillars
}

// VirtualMomentumSynthesizer implements Algorithm 1 (Kahn causal topo-sort + inline ContractReceive).
type VirtualMomentumSynthesizer interface {
	SynthesizeVirtualMomentum(
		ctx context.Context,
		parent *chain.MomentumStore,
		wave *CommittedWave,
	) (*nom.DetailedMomentum, error)
}
```

### Wiring Into `ConsensusSwitcher`
In `internal/node/node.go`, register the upgraded engines cleanly:
* When `FastFinalitySpork` activates (`Phase A`), `FastFinalityDposV2` verifies `Momentum.Version == 3`, `StateRoot`, and `ParentQC` (`BLS12-381` aggregate signature `>= ζ_E`), reporting `MaxReorgDepth == 0` and `FinalizedHeightFor(h) == h`.
* When `MomentumMahiSpork` activates (`Phase B`), `MomentumMahiEngine` takes over via `ConsensusSwitcher`, validating `AnchorVertexHash`, deterministic `ProjectVirtualMomentum` equivalence, and `AuthorBitmap` → `EpochStats` mapping!

---

## 4. Concurrency & Lock Hierarchy (`OWNERSHIP.tsv` Compliance)

`go-zenon-v1/OWNERSHIP.tsv` defines strict lock ranks (`L0 lifecycleMu` → `L1 chainInsertMu` → `L2 p2pMu / rpcSubMu` → `L3 peerSetMu` → `L4 apMu` → `L5 consensusMu / storeCommitMu` → `L6 leaf caches` → `L7 RingLogger`).

To unlock **250,000–400,000 raw L1 `AccountBlock`s/sec** across all CPU cores without deadlocks or cross-lock races:

1. **Replace Monolithic `apMu` (`L4`) With 256-Way Striped `AccountPool`:**
   ```go
   type StripedAccountPool struct {
       // commitGate is RLocked by concurrent user-block admissions and
       // exclusively Locked ONLY during VirtualMomentum Pebble batch commit.
       commitGate sync.RWMutex               // Rank L4a
       stripes    [256]accountStripe         // Rank L4b (indexed by addr[19])
       fastPath   atomic.Pointer[FastPathMap]// Lock-free copy-on-write / sharded map
   }
   ```
   * Admitting a user `AccountBlock` (`UserSend` or FastPath `UserReceive`) runs stateless `ComputeHash` + `Ed25519` + `Equi-X` verification **completely lock-free**, then acquires `commitGate.RLock()` + `stripes[addr[19]].mu.Lock()` to apply its `FlatOverlay` delta—allowing **up to 256 concurrent goroutines** to execute independent account-chains in parallel!
2. **Lock-Free Offline & Incremental `StateRoot` Maintenance (`MERKLE_STATE_ASYNC_BUILD.md` `[R16]`):**
   * Pre-spork state migration uses `znnd state-tree prebuild --data ~/.znn-v1` against a frozen Pebble checkpoint while the live node continues running, catching up the remaining delta synchronously inside `Node.Start()` before `P2P`/`RPC` start.
   * Once `FastFinalitySpork` sets `MaxReorgDepth = 0`, `VersionedStore.Pop()` is never invoked on finalized Momentums, permanently eliminating the background reorg patch-deletion race documented in `MERKLE_STATE_ASYNC_BUILD.md`.

---

## 5. File-by-File Implementation Matrix (`0x3639/go-zenon-v1`)

| Layer | Package / File Path | Phase | Action | Summary of Engineering Changes |
| :---: | :--- | :---: | :---: | :--- |
| **L0** | `internal/common/params.go` | A, B, C | Modify | Add `FastFinalitySporkID`, `EquiXSporkID`, `MomentumMahiSporkID`, `SentinelWorkersSporkID`, `OptimisticGraceMs`, `MaxWaveLookahead`. |
| **L0** | `internal/crypto/bls12381.go` | A | **New** | Pure-Go `BLS12-381` G1/G2 arithmetic, `SSWU` hash-to-curve, PoP verify, aggregate verify, Lagrange threshold coin recover. |
| **L0** | `internal/crypto/frost_bip340.go` | A | **New** | Pure-Go `RFC 9591` `FROST` keygen/signing/identifiable-abort atop `secp256k1` + `bip340`. |
| **L1** | `internal/trie/smtcore/` | A | **New** | Full-depth-256 `SHA3-256` Sparse Merkle Tree (`RootOfLeaves`, `VerifyProofByPath`, 256-bit sibling bitmap codec, parallel subtree fold). |
| **L2** | `internal/nom/momentum.go` & `account_block.go` | A, B | Modify | Add `Momentum` v3 (`StateRoot`, `ParentQC`) & v4 (`TimestampMs`, `DagEpoch`, `AnchorRound`, `AnchorVertexHash`, `AuthorBitmap`); `AccountBlock` v2 `24B` `Nonce`. |
| **L2** | `internal/p2p/libp2p/` | B, C | Modify | Register bounded stream handlers for `/znn/dag/vertex/1`, `/znn/dag/batch/1`, `/znn/dag/sync/1`. |
| **L3** | `internal/pow/equix.go` | A | **New** | Pure-Go `Equi-X` (`HashX` + `Equihash(60,3)`) solver and ~50 µs verifier. |
| **L4** | `internal/chain/account_pool.go` & `statetree.go` | A, B | Modify / **New** | 256-way striped `AccountPool` (`commitGate` + `stripes[256]`), `FastPathIndex`, L1 `StateTree` Pebble adapter. |
| **L5** | `internal/consensus/engine/mahi/` | B, C | **New** | `dag_store.go`, `fastpath.go` (`2Δ`), `decider.go` (`3Δ` Mysticeti-C + `5Δ` Mahi-Mahi coin), `synthesizer.go` (Algorithm 1 Kahn topo-sort), `home_router.go`. |
| **L6** | `internal/vm/verifier/` & `supervisor/` | A, B | Modify | `fromHash()` `FastPathObserver` & Kahn causal replay; inline deterministic `ExecuteDeterministicAutoReceive` during Virtual Momentum synthesis. |
| **L6** | `internal/vm/contracts/{pillar,dkg,settlement}/` | A, C | Modify / **New** | `RegisterConsensusKeys` (with BLS PoP), `ConsensusDKG` contract, Project Zeno `Settlement` contract + Groth16/Plonk batch verifier + `L1_RELAYED` BTC SPV. |
| **L8** | `internal/pillar/` & `internal/rpc/` | A, B, C | Modify | Clockless DAG proposer, colocated batch streamer, QC share signer, `ledger.getFastPathStatus` & `ledger.getStateProof` RPCs. |
