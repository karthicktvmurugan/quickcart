---
name: openspec-propose
description: Propose a new change with a gated step-by-step workflow. Use when the user wants to plan a change step by step with a review gate after every artifact.
allowed-tools: Bash(openspec:*)
license: MIT
compatibility: Requires openspec CLI.
metadata:
  author: openspec
  version: "1.0"
  generatedBy: "1.12.0"
---

Propose a new change - create the change and draft artifacts one at a time (proposal → specs → design → story-map → stories → tasks), each reviewed and confirmed by the user before the next.

**Planning boundary**: This workflow creates planning artifacts only. The user request that selected or triggered this workflow authorizes planning only, even if it asks to build or fix something. Do not edit project code. After the planning artifacts are complete, stop. Do not start implementation in the same response, even if the initial request asks for it. Wait for a new user request after the artifacts are presented; then start the apply workflow.

I'll create a change with the artifacts your schema defines. With the default spec-driven schema that is:
- proposal.md (what & why)
- `specs/<capability-path>/spec.md` (what the system must do - a delta, not the main spec)
- design.md (how)
- tasks.md (implementation steps)

`<capability-path>` is the spec directory relative to `specs/` (for example, `user-auth` or `identity/user-auth`). Preserve an existing capability's full path and follow the project's established organization for new capabilities.

When the user is ready to implement, they must start the apply workflow explicitly.

---

**Store selection:** If the user names a store (a store is a standalone OpenSpec repo registered on this machine) or the work lives in one, run `openspec store list --json` to discover registered store ids, then pass `--store <id>` on the commands that read or write specs and changes (`new change`, `status`, `instructions`, `list`, `show`, `validate`, `archive`, `doctor`, `context`, `schemas`, `view`). Once selected, treat `--store <id>` as sticky for the rest of the workflow. Every unscoped example of those commands below is shorthand: before running it, append the flag. For example, run `openspec status --change "<name>" --json --store "<id>"`, not the unscoped form shown below. Other commands do not take the flag. Hints printed by commands already carry the flag; keep it on follow-ups. Without a store, commands act on the nearest local `openspec/` root.

**Input**: The user's request should include a change name (kebab-case) OR a description of what they want to build.

**Steps**

1. **Understand the request and clarify material ambiguity**

   If no clear input is provided, ask the user (open-ended, no preset options):
   > "What change do you want to work on? Describe what you want to build or fix."

   From their description, derive a kebab-case name (e.g., "add user authentication" → `add-user-auth`).

   **IMPORTANT**: Do NOT proceed without understanding what the user wants to build.

   If the request contains ambiguity that would materially affect scope, externally observable behavior, compatibility, or acceptance criteria, ask the user before creating the change. For minor details, make a reasonable assumption and record it in the planning artifacts.

2. **Determine the workflow schema**

   Use the configured default schema unless the user explicitly requests a different workflow.

   **Use a different schema only if the user:**
   - Explicitly requests a specific schema by name → use `--schema <schema-name>`
   - Asks to "show workflows" or asks "what workflows" exist → resolve the authoritative root by running `openspec context --json` from the current working directory. If the user explicitly selected a registered store, use `openspec context --json --store "<store-id>"`. Then run `openspec schemas --json` with its working directory set to the returned `root.path` and let them choose. This preserves roots selected by a local `store:` pointer or the global `defaultStore`; when a registered store was explicitly selected, append `--store "<store-id>"` to `openspec schemas --json` as well. If context reports only `no_openspec_root`, run `openspec schemas --json` from the current working directory instead. Do not use this fallback for invalid or unavailable stores.

   Otherwise, omit `--schema` to preserve the configured default.

3. **Create the change directory**

   Choose one schema form below. If a registered store is selected, append `--store "<store-id>"` to that command and each later OpenSpec command shown below that accepts `--store`.

   Using the configured default:
   ```bash
   openspec new change "<name>"
   ```

   Using an explicitly requested schema:
   ```bash
   openspec new change "<name>" --schema "<schema-name>"
   ```
   This creates a scaffolded change in the planning home resolved by the CLI with `.openspec.yaml`.

4. **Get the artifact build order**
   ```bash
   openspec status --change "<name>" --json
   ```
   Parse the JSON to get:
   - `applyRequires`: array of artifact IDs needed before implementation (e.g., `["tasks"]`)
   - `artifacts`: list of all artifacts, each with its `status` and its `requires` edges (the artifact IDs it directly depends on)
   - `planningHome`, `changeRoot`, `artifactPaths`, and `actionContext`: path and scope context. Use these instead of assuming repo-local paths.

5. **Run the gated workflow: one artifact at a time**

   The artifact order is: proposal → specs → design → story-map → stories → tasks.

   **Review state** is kept in `review-status.yaml` in the change folder (NOT in `.openspec.yaml`, whose unknown keys the CLI may drop). Create it on first use:
   ```yaml
   artifacts:
     proposal:  { status: draft }   # draft | in-review | confirmed
     specs:     { status: draft }
     design:    { status: draft }
     story-map: { status: draft }
     stories:   { status: draft, items: {} }   # items: { story-1: draft, ... }
     tasks:     { status: draft, items: {} }   # items: { task-1: draft, ... }
   ```
   For `stories` and `tasks`, each file has its own status under `items`; the artifact is `confirmed` only when all its items are.
   Each artifact file also carries a `> **Review status:** Draft | In review | Confirmed on YYYY-MM-DD` line at the top. The yaml is the source of truth; keep both in sync.

   a. **Resume or start**: if `review-status.yaml` exists, tell the user where the workflow stopped and continue from the first artifact whose status is not `confirmed`. If the user gives changed context or additional details, apply the schema's `resume_strategy` rules:
      - Determine the change level (proposal/spec vs. design only)
      - Reset the restart artifact and later artifacts to `draft`, EXCEPT story-map/story-N/task-N
      - For story-map, story-N, task-N: PROPOSE which are affected/unaffected (with reasons)
      - Wait for user to review and confirm or correct (change no status before that)
      - Apply the `affected_unaffected_assessment` rules (see schema resume_strategy section):
        - If story-N fully implemented: exclude and keep confirmed
        - If change would modify already-implemented story: propose new story instead
        - Otherwise: reset confirmed-affected to draft, leave confirmed-unaffected confirmed
      - If change calls for new story (vertical slice, INVEST): propose it, take full journey if agreed
      - Never decide by assumption

   b. **Gate**: only draft an artifact when every artifact it requires (per `openspec status --change "<name>" --json`) is `confirmed`. Never draft two artifacts in one turn.

   c. **Draft the current artifact**:
      - Run `openspec instructions <artifact-id> --change "<name>" --json` and follow `instruction`, `template`, `rules` and `context` (constraints for you, never copied into the file).
      - Re-read every completed dependency from disk. Inspect the relevant project read-only before drafting.
      - **No gap filling**: never interpret or assume behaviour to fill a gap. Ask the user each question and record the confirmed answer. Ask before writing when a gap blocks the artifact; otherwise record it in the artifact's final "Open Questions & Unknowns" section and ask at review.
      - Write the artifact to `resolvedOutputPath` (for `specs`, `stories` and `tasks`, follow `instruction` for the concrete paths).
      - Document all unknowns and open questions in the artifact's final "Open Questions & Unknowns" section. `stories` must have none.

   d. **Review and confirm**: set the artifact to `in-review` in `review-status.yaml`, present a summary, list any open questions, and STOP. Ask the user to review and confirm. Do not continue until the user explicitly confirms.

   e. **On confirmation**: set status to `confirmed` with `confirmed_on: YYYY-MM-DD`, update the "Review status" line in the artifact file(s), then ask whether to continue to the next artifact. Start the next artifact only after the user says to continue. If the user requests changes, revise, keep `in-review`, and ask again.

   f. Run `openspec validate "<name>" --strict` after `specs` is drafted and again at the end.

6. **Show final status**
   ```bash
   openspec status --change "<name>"
   ```

**Output**

After each artifact: what was drafted, open questions, and a request to review and confirm. After `tasks` is confirmed, summarize the change location, the artifacts, and prompt: "All artifacts are confirmed. Run apply to implement one story at a time."

**Artifact Creation Guidelines**

- Follow the `instruction` field from `openspec instructions` for each artifact type - it is the authoritative guidance, even for familiar artifact names
- If the `instruction` field directs you to use a specific skill or command to create the artifact, invoke it instead of writing the artifact directly
- The schema defines what each artifact should contain - follow it
- Read dependency artifacts for context before creating new ones
- Use `template` as the structure for your output file - fill in its sections
- **IMPORTANT**: `context` and `rules` are constraints for YOU, not content for the file
  - Do NOT copy `<context>`, `<rules>`, `<project_context>` blocks into the artifact
  - These guide what you write, but should never appear in the output

**Guardrails**
- The request that invoked this workflow authorizes planning only. Do NOT implement, start apply, or edit project code
- One artifact per turn; never proceed past an artifact the user has not confirmed
- Never interpret or fill gaps; ask the user and record the answer
- Always re-read dependency artifacts from disk before drafting
- If a change with that name already exists, resume it from `review-status.yaml` (ask only if the user may want a new change instead)
- Verify each artifact file exists after writing
