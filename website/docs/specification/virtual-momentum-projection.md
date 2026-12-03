---
id: virtual-momentum-projection
title: "Layer 3: Virtual Momentum Projection & Wire Schemas"
sidebar_label: "L3: Virtual Momentums & Schemas"
---

# Layer 3: Deterministic Virtual Momentum Projection & Wire Schemas

**Specification ID:** `ZNN-SPEC-CONSENSUS-v4 §7`

Rather than breaking Zenon's `MomentumStore`, `DynamicPlasma`, 12 embedded contracts, or 78 JSON-RPC methods, **every committed DAG anchor projects deterministically into a canonical `Momentum`** (`SubDagSynthesizer` in `go-zenon-v1/internal/consensus/engine/seam.go`).

---

## 1. Algorithm 1: `ProjectVirtualMomentum` (With Kahn Causal Topo-Sort)

Whenever contiguous slots `S_a .. S_b` transition from `UNDECIDED` to decided (`COMMIT` or `SKIP`) ending at `COMMIT(v_anchor)`, **every node locally and deterministically executes `ProjectVirtualMomentum` with zero extra consensus messages**:

```text
ALGORITHM 1: ProjectVirtualMomentum(parentStore, v_anchor, DAG G_E) -> DetailedMomentum (v4)
--------------------------------------------------------------------------------------------
1. EXTRACT UNCOMMITTED CAUSAL SUB-DAG:
   SubDAG = CausalAncestors(v_anchor) \ AlreadyCommittedVertices
   Mark all u in SubDAG as AlreadyCommittedVertices.
   Sort SubDAG canonically by (u.round ASC, u.author[0..20] ASC).

2. DEDUPLICATE CANDIDATE ACCOUNT BLOCKS:
   candidates = []
   seenHash = set()
   seenAccountSlot = map[(Address, uint64)] -> Hash   // Enforces height uniqueness
   For each vertex u in SubDAG:
     For each cert in u.batches:
       batch = FetchVerifiedWorkerBatch(cert.batch_digest)
       For each block b in batch.blocks:
         If b.Hash in seenHash or parentStore.IsBlockConfirmed(b.Hash): continue
         If (b.Address, b.Height) in seenAccountSlot: continue  // Drop equivocating loser
         seenHash.add(b.Hash)
         seenAccountSlot[(b.Address, b.Height)] = b.Hash
         candidates.append(b)

3. FILTER CONTIGUITY & RECENCY:
   Keep per-Address prefix starting strictly at parentStore.AccountFrontier(Address).Height + 1
   where each user block satisfies AcknowledgementRequirement (recency window W_ack = 3,600
   Virtual Momentums, and spork mask equality at acknowledged momentum).

4. KAHN'S DETERMINISTIC CAUSAL TOPOLOGICAL SORT (CRITICAL FOR SAME-WAVE SEND -> RECEIVE):
   Construct directed dependency graph D = (V_cand, E_dep):
     - Intra-account edge: b_prev -> b  iff b_prev.Address == b.Address and b_prev.Height + 1 == b.Height
     - Cross-account edge: b_send -> b  iff b.IsReceiveBlock() and b_send.Hash == b.FromBlockHash
   (Acyclicity Theorem: Every edge commits to the predecessor's SHA3-256 hash inside ComputeHash();
    a cycle in D implies a SHA3-256 preimage cycle.)

   Initialize min-heap ReadyQueue (ordered by 60-byte AccountHeader.Bytes() = Address || Height || Hash)
   with all b in V_cand having inDegree(b) == 0.
   stagedOverlay = NewFlatOverlay(parentStore)
   committedUserBlocks = []

   While ReadyQueue is not empty:
     b = ReadyQueue.PopMin()
     If VerifyAndApplyUserBlock(stagedOverlay, b, parentMomentum, nextHeight) == OK:
       committedUserBlocks.append(b)
       For each dependent d of b in E_dep:
         inDegree(d) -= 1
         If inDegree(d) == 0: ReadyQueue.Push(d)
     Else:
       // Invalid block (e.g., overspend or bad plasma): transitive dependents keep inDegree > 0
       // and are deterministically excluded on all honest nodes!

5. INLINE DETERMINISTIC EMBEDDED CONTRACT EXECUTION (ELIMINATES LEGACY H+1 DELAY):
   committedContractBlocks = []
   For each contractAddr in CanonicalEmbeddedAddresses[0..12]: // Includes SettlementContract
     While stagedOverlay.MailboxHasPending(contractAddr) and count < MaxContractBlocksPerMomentum:
       tx = Supervisor.ExecuteDeterministicAutoReceive(stagedOverlay, contractAddr, v_anchor.timestamp_unix_ms)
       committedContractBlocks.append(tx.Block) // Carries spawned ContractSend DescendantBlocks

6. ASSEMBLE CANONICAL MOMENTUM (Version = 4):
   allBlocks = committedUserBlocks + committedContractBlocks
   content   = nom.NewMomentumContent(allBlocks) // Sorted by 60B AccountHeader.Bytes() for wire parity!
   nextFusionPrice, nextWorkPrice = DynamicPlasma.NextPrices(parentMomentum, committedUserBlocks)
   changesHash = stagedOverlay.ChangesHash()     // Canonical sorted Patch.Dump() SHA3-256
   stateRoot   = SparseMerkleTree.FoldPatch(parentMomentum.StateRoot, stagedOverlay.Patch())
   authorBits  = BitsetOf({ u.author | u in SubDAG and !EquivocatedInWave(u.author) })

   Emit DetailedMomentum{ Momentum: m_v4, AccountBlocks: allBlocks }
   Broadcast async BLS12-381 + (checkpoint) FROST signature shares over SealDigest(m_v4).
```

:::warning Why Step 4 (Kahn's Topological Sort) Prevents Subtle Consensus Bugs
In legacy `go-zenon`, `NewMomentumContent` sorts headers purely by `Address[20] || Height[8] || Hash[32]`. Once `2Δ` FastPath lets Alice (`z1zzz...`) send to Bob (`z1aaa...`) and Bob `UserReceive` + re-spend (`Height 5 Receive → Height 6 Send`) within the **same** Virtual Momentum:
* Executing in `Address` order would run Bob's `Receive` *before* Alice's `Send` (`ErrABFromBlockMissing`)!
* Executing all `Send`s before all `Receive`s would run Bob's `Height 6 Send` *before* his `Height 5 Receive` (`ErrABPreviousMissing`)!
**Kahn's topological sort with `AccountHeader.Bytes()` min-heap tie-breaking** satisfies *both* intra-account height order and cross-account `Send → Receive` causality on 100% of inputs, while still storing `Momentum.Content` in Zenon's canonical sorted 60-byte header format!
:::

---

## 2. Wire Format Upgrades (`Momentum` v3/v4 & `AccountBlock` v2)

### 2.1 `MomentumProto` Extensions (`internal/nom/momentum.go`)

```protobuf
message MomentumQCProto {
  uint64 epoch = 1;
  bytes signer_bitmap = 2;          // Bitset over active epoch committee P_E (<= 32 B for 256 Pillars)
  bytes agg_bls_signature = 3;      // 96-byte aggregated BLS12-381 G2 signature (>= ζ_E stake)
  bytes frost_schnorr_sig = 4;      // Optional 64-byte BIP-340 Schnorr threshold sig (checkpoint heights)
}

message MomentumProto {
  uint64 version = 1;               // 1=Legacy, 2=DynamicPlasma, 3=FastFinality, 4=MomentumMahi
  uint64 chain_identifier = 2;
  bytes hash = 3;                   // 32B SHA3-256
  bytes previous_hash = 4;          // 32B SHA3-256
  uint64 height = 5;
  uint64 timestamp = 6;             // Seconds (TimestampUnixMs / 1000 in v4)
  bytes data = 7;
  repeated AccountHeaderProto content = 8;
  bytes changes_hash = 9;           // 32B canonical Patch.Dump() SHA3-256
  bytes public_key = 10;            // 32B Ed25519 in v1..v3; empty in v4
  bytes signature = 11;             // 64B Ed25519 in v1..v3; empty in v4
  uint64 next_fusion_price = 12;    // v2+
  uint64 next_work_price = 13;      // v2+

  // Added in Version = 3 (Phase A — FastFinalitySpork):
  bytes state_root = 14;            // 32B full-depth-256 SHA3-256 Sparse Merkle Tree root
  MomentumQCProto parent_qc = 15;   // BFT Quorum Certificate finalizing (height - 1)

  // Added in Version = 4 (Phase B — MomentumMahiSpork):
  uint64 timestamp_ms = 16;         // Strictly monotonic millisecond timestamp
  uint64 dag_epoch = 17;
  uint64 anchor_round = 18;
  bytes anchor_vertex_hash = 19;    // 32B committed DagVertex hash
  bytes author_bitmap = 20;         // Participating Pillars for EpochStats rewards
}
```

#### Stack-Allocated `Momentum.ComputeHash()` Preimage (`v3` & `v4`)
Extending `go-zenon-v1/internal/nom/momentum.go:132` (`160 B` in v1, `176 B` in v2):
* **Version `3` (`208 bytes`):** Appends `StateRoot[32]` at bytes `[176:208]`. (`parent_qc` is seal data, excluded from `ComputeHash` just as `PublicKey`/`Signature` are excluded in v1/v2, and verified by `SealVerifier.VerifySeal`.)
* **Version `4` (`264 bytes` + `SHA3(author_bitmap)` = `296 bytes`):** Appends `be_u64(TimestampMs)`, `be_u64(DagEpoch)`, `be_u64(AnchorRound)`, `AnchorVertexHash[32]`, and `SHA3-256(AuthorBitmap)[32]`—retaining `go-zenon-v1`'s **zero-heap-allocation** `KeccakSponge` stack hash!

---

## 3. `AccountBlock` v2 & `Equi-X` Client PoW (`internal/pow`)

In `LegacyDposV1`, `AccountBlock.Nonce` is fixed at `8 bytes` (`SHA3-256(Nonce[8] || SHA3(Address || PreviousHash))`). Notice in `protobuf.proto` tag 18 (`bytes nonce = 18`), the wire type is **already variable-length `bytes`**!

Under `EquiXSpork` (`AccountBlock.Version == 2`):
1. **Nonce Layout (`24 bytes` when `Difficulty > 0`; `0` or `8` zero bytes when `Difficulty == 0`):**
   * `Nonce[0..8]`: 8-byte client salt (`le_u64` counter).
   * `Nonce[8..24]`: 16-byte **`Equi-X` solution** (`8 × uint16` little-endian indices of `Equihash(60, 3)` over `HashX` `[R7, R8]`).
2. **Challenge & Target Verification (`CheckEquiXPoW`):**
   ```text
   challengeSeed = SHA3-256("ZNN_EQUIX_V1" || be_u64(ChainIdentifier) || Address[20] || PreviousHash[32] || Nonce[0..8])
   1. Synthesize deterministic register-only HashX function F_seed from challengeSeed (~2 MiB scratchpad; ~25 µs).
   2. Verify the 8 Equi-X indices in Nonce[8..24] satisfy canonical tree-ordering and XOR-sum zero constraints (~15 µs).
   3. Compute proofDigest = SHA3-256(challengeSeed || Nonce[8..24]) and check le_u64(proofDigest[0..8]) >= GetTargetByDifficulty(Difficulty).
   ```
3. **Why This Matters:** Verification takes **~50 µs** (300× faster and 128× less RAM than RandomX `[R7]`), enabling Sentinels and Pillars to verify **20,000+ feeless PoW blocks/sec per core** while keeping CPU/GPU/ASIC asymmetry low for mobile and browser `Syrius` wallets.
