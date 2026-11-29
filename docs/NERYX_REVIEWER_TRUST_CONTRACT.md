# NERYX reviewer trust contract

Status: proposed; not an enforced merge policy. This document does not grant approval.

## Trust boundaries
- The static reviewer must check out the immutable pull-request base SHA, with persistent credentials disabled. PR files are data fetched through the read-only GitHub API.
- The static job must have only contents: read and pull-requests: read, no external AI key, and no execution of analyzed source. Retain the 30-file and diff-size limits.
- The manual Gemini job remains separate and restricted to workflow_dispatch on main.
- A pull_request workflow definition itself can be changed by a PR. Base checkout does not establish trust in that definition. Candidate CI success is not proof of independent enforcement.
- The existing base-owned trusted candidate path gate protects automatic candidate branches, not all ordinary PRs.

## Release checklist
1. Independently inspect the exact base and head SHA and complete diff, including renamed/deleted paths.
2. For changes to workflows, reviewer scripts/tests, CODEOWNERS or repository security policy, obtain review outside the candidate-controlled workflow. Do not treat a self-authored approval or green candidate job as independent review.
3. Verify read-only permissions, pinned checkout action, exact base SHA checkout, disabled persistent credentials, bounded API inputs, and separation of the manual secret-bearing job.
4. Verify the current head's CI results. Repeat review when the head or relevant base changes.
5. Keep draft status until review and acceptance are complete. No automatic merge.
6. Repository administrator: independently evaluate a required trusted workflow or required independent approval with stale-review dismissal. Check that a second eligible reviewer is actually available before enabling an approval requirement. Do not weaken existing required checks or add bypass actors.

## Known limitations
The active default-branch ruleset observed on 2026-11-28 requires pull requests and five checks but zero approving reviews. The connector does not expose ruleset writes. Therefore this contract is documentation, not technical enforcement. PR #98's base checkout change only becomes active on main after a reviewed merge. Ordinary PR integration tests intentionally execute candidate application/test code in unprivileged jobs; these are not the static reviewer.

## Phase 10.7.2: sensitive inventory expansion
Ordinary PR inventory now classifies workflows, API, eval, modules, evolution, tests, NERYX policy documents, root JS/Python source and deployment entrypoints, and common package manifests/lockfiles, CODEOWNERS and SECURITY.md at any depth as sensitive. This is a conservative warning classification, not exhaustive dependency analysis or authorization. Rename/copy origins remain included. Automatic candidate allowlist is unchanged. The candidate CI mock tests exercise the proposed policy; the trusted base workflow remains unchanged until a separately authorized merge. No independent approval or check provenance enforcement is claimed.

## Phase 10.7.4: offline authorization binding prototype
`eval/neryx_authorization.py` compares expected repository, PR number, exact head/base, environment, workflow and reviewer IDs against a normalized observation with run/deployment IDs, approval decision and successful conclusion. Both inputs must come from independently authenticated trusted readers; the validator does not authenticate either input, verify signatures, correlate run/deployment IDs with GitHub, establish freshness or enforce merging. Candidate-provided records must never be accepted as proof. The isolated lab demonstrated five baseline scenarios only; deployment provenance and base-change invalidation on GitHub remain release blockers. No production integration or settings changes are authorized by this prototype.

## Phase 10.7.4: read-only run metadata provenance
`eval/neryx_run_provenance.py` fetches a single run over HTTPS from the fixed api.github.com host, using a caller-supplied read-only credential, a 15-second network timeout, a 2 MiB response bound and no HTTP redirects. It compares trusted expected repository/head repository, run/workflow IDs, path, event, head SHA, branch and attempt, and requires completed/success. Its positive result establishes metadata matching only, not human approval, trusted workflow contents, deployment provenance, base binding, freshness or merge enforcement. The expected identity and caller must be trusted; candidate code cannot be used as the trusted reader. Mock tests in candidate CI use synthetic credentials and no live network. Production integration is not authorized.

## Phase 10.7.4: offline freshness constraints
`eval/neryx_evidence_freshness.py` checks trusted UTC timestamps in request <= approval <= completion <= current time order. A proposed maximum total age of 900 seconds (15 minutes, configurable downward) is measured from request, not completion. This is an offline policy prototype, not a production timeout decision. It does not authenticate timestamps, detect replay within the window, correlate events, establish current PR identity or enforce merging. Candidate timestamps are not trusted evidence. CI exercises synthetic timestamps only. No production rollout authorized.

## Phase 10.7.5: combined diagnostic checks
`eval/neryx_authorization_diagnostics.py` composes binding, cross-binding, freshness and read-only run metadata checks. It always returns `authorized: false`, even when all checks match. It reports fixed blocker identifiers for human approval provenance, deployment association, current PR identity, replay protection and independent enforcement. It stops at the first failure and does not return supplied evidence, credentials or exception messages. No merge operation or authorization is implemented. Synthetic integration tests use mocked run verification. Do not confuse diagnostic success with a release decision.

## Phase 10.7.5: human approval history diagnostics
`eval/neryx_human_approval.py` performs bounded read-only GET requests for workflow run approval history and pending deployments. It requires one unambiguous approved record for the trusted expected numeric reviewer and environment IDs and environment name, no pending deployments, and matching successful run metadata before and after inspection. Reruns are conservatively rejected because the approval history does not identify the attempt. This is a diagnostic match, not authorization: approval timestamp, deployment association, base binding, reviewer independence and enforcement remain unresolved. Tests use synthetic API responses and no real credentials. No production integration or merge authorized.

## Phase 10.7.5: current PR identity diagnostics
`eval/neryx_pr_identity.py` reads the exact PR endpoint over HTTPS, with bounded response size, network timeout and no redirects. It compares the trusted expected PR number, head/base repository names, exact head/base SHAs and refs, and requires open/unmerged state. A positive result is a point-in-time metadata match only. The caller must independently establish trusted expected values and recheck before and after evidence inspection. This does not eliminate races, prove historical base binding, authenticate approvals or enforce merging. Mock regression tests require no real credentials. No production rollout authorized.

## Phase 10.7.5: bracketed live diagnostics
`inspect_live_evidence` cross-binds PR and run identity, checks the PR before and after successful evidence and approval-history diagnostics, and always denies authorization. The existing offline diagnostics interface remains unchanged. Six synthetic integration methods exercise matching evidence, mismatches and short-circuit behavior. These reads do not establish historical base binding, exact approval timestamps, reviewer independence, deployment association, replay protection or atomic merge enforcement. No production integration authorized.

## Phase 10.7.5: isolated replay ledger prototype
`eval/neryx_replay_ledger.py` implements explicit initialization of a dedicated SQLite ledger and transactional reservation of repository-scoped run and deployment IDs, each independently unique. Repository names are case-normalized. Missing/corrupt state and duplicate reservations are rejected; no automatic deletion or recreation. This is an isolated prototype, not an authorization or merge operation. It requires a trusted persistent local directory, trusted authenticated identities, filesystem protection and durable lifecycle management. It does not defend against privileged database replacement, rollback, multiple independent ledgers or ephemeral CI runners; repository names are not immutable repository IDs. Do not connect it to production authorization until these boundaries and deployment provenance are resolved. Tests use temporary databases only, including concurrent reservations. No production rollout authorized.
