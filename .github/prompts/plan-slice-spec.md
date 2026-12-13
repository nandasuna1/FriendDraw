---
mode: agent
description: Turn one item from the spec's Build order into a slice prompt
---
Plan one slice. Do not build anything.

Inputs:
- specs/PLAN.md (Build order, Behaviors, Data, Rules)
- copilot-instructions.md (stack and structure)
- Existing files in .github/prompts/slice-*.prompt.md (what is already planned)
- The slice number I give. If none, take the first Build order item
  not marked [x].

Output: .github/prompts/slice-<N>.prompt.md, using the template below.

Rules:
- Cover only the behaviors that belong to this slice. Name them (B1, B2...).
- Max 6 steps. Each step is small enough to finish and review in one go.
- Order steps so the app always runs: data, then server, then client, then test.
- Every step ends with: run the checks, fix failures, one-line summary, STOP.
- Every behavior gets one Playwright test, named "<B#>: <behavior name>".
- List the log events the slice must write.
- Add an "Out of scope" list: things from later slices that must not be built.
- Use only what is in the spec. Do not invent behavior or fields.
- If the spec has a gap that blocks the slice, ask me one question
  before writing the file. Do not edit docs/spec.md.
- Don't touch any code. Stop after writing the file and tell me
  which behaviors the slice covers.

Template:

---
agent: agent
description: Slice <N>, <name>
---
<One sentence: what the user can do after this slice.>
Follow the stack and structure in copilot-instructions.md.
Read docs/spec.md, behaviors <B#, B#>.

Work in the steps below. After each step: run the checks, fix failures,
give a one-line summary, and STOP. Wait for me to say "next".

Step 1: <name>
- <concrete tasks>

Step 2: ...

Done when:
- <behavior> works in the browser (check with Playwright MCP)
- Playwright tests pass: <B# names>
- Log events present in logs/app.log: <events>
- lint, typecheck, test and e2e all pass
- Mark this slice [x] in docs/spec.md "Build order"

Out of scope:
- <later items>

Rules for this slice:
- Only add dependencies that the steps need.
- Don't create README or extra docs.