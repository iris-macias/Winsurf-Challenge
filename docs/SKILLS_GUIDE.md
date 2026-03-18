# Skills Guide — What Are Skills and How Were They Implemented?

This document explains the concept behind `docs/SKILLS.md`, why it was created, what problem it solves, and how each skill was designed and structured. It is written for someone who is new to this framework and to AI-assisted development.

---

## Table of Contents

1. [What is a "Skill" in this context?](#1-what-is-a-skill-in-this-context)
2. [Why were Skills created for this framework?](#2-why-were-skills-created-for-this-framework)
3. [What tool do the Skills work with?](#3-what-tool-do-the-skills-work-with)
4. [How is each Skill structured?](#4-how-is-each-skill-structured)
5. [How were the Skills designed?](#5-how-were-the-skills-designed)
6. [Walkthrough of each Skill](#6-walkthrough-of-each-skill)
7. [How to use a Skill step by step](#7-how-to-use-a-skill-step-by-step)
8. [What makes a Skill good?](#8-what-makes-a-skill-good)
9. [When should you create a new Skill?](#9-when-should-you-create-a-new-skill)

---

## 1. What is a "Skill" in this context?

A **Skill** is a documented, reusable template for a specific task that can be delegated to an AI assistant.

Think of it like a recipe. A recipe doesn't cook the food for you — it gives you the exact steps, ingredients, and expected result so that you can reproduce the same dish every time. A Skill works the same way: it gives the AI assistant (Windsurf / Cascade) the exact context, rules, and expected output so it can produce consistent, framework-compliant code every time you use it.

**In plain terms:**
> A Skill = a structured prompt + the rules the output must follow + an example of what the result looks like.

Skills are not magic — they are precision instructions. The better the instruction, the better the output.

---

## 2. Why were Skills created for this framework?

Without documented Skills, two problems happen:

**Problem 1 — Inconsistency.**
When different team members ask an AI to "create a Page Object" or "write an API test", each person gets a different result because each person gives a different prompt. Some results will follow the framework patterns, others won't. Over time, the codebase becomes inconsistent and hard to maintain.

**Problem 2 — Knowledge loss.**
If the person who built the framework leaves the team, no one knows *how* to extend it correctly. The patterns exist in the code but are not explained anywhere. New team members have to guess.

Skills solve both problems:
- They encode the "right way" to do recurring tasks into a reusable document
- They make the patterns explicit and teachable, not hidden in the code
- They reduce the time it takes to produce correct, consistent output

For a **Manual QA transitioning into automation**, Skills are especially valuable because they lower the barrier to entry. You do not need to memorise the framework conventions — the Skill prompt carries them for you.

---

## 3. What tool do the Skills work with?

The Skills in `docs/SKILLS.md` are designed for use with **Windsurf** and its built-in AI assistant, **Cascade**.

**Windsurf** is an AI-powered IDE (code editor) that understands your codebase. When you give it a prompt, it reads the existing files in the project and generates code that fits the context.

**Why this matters:**
The Skills are not generic prompts that work anywhere. They reference specific files in *this* framework (`src/pages/cart.page.ts`, `tests/api/known-bugs/books.api.known-bugs.spec.ts`, etc.) so that Windsurf can read those files as examples and produce output that matches them exactly.

If you use the Skills with a different AI tool that cannot access your codebase, the output will be less accurate because the AI won't have the example files to reference.

---

## 4. How is each Skill structured?

Every Skill in `docs/SKILLS.md` has six sections. Here is what each one means:

| Section | What it contains | Why it matters |
|---|---|---|
| **Objective** | One sentence describing what the Skill produces | Tells you immediately if this is the right Skill for your task |
| **When to use it** | The conditions that trigger this Skill | Prevents misuse — some Skills are for creation, others for refactoring |
| **Required inputs** | A table of information you must gather before using the prompt | Ensures the AI has everything it needs to produce correct output |
| **Expected output** | What the generated code should look like | Lets you verify the AI did the right thing |
| **Prompt template** | The ready-to-use text block to paste into Windsurf | The core of the Skill — fill in the placeholders and send |
| **Example** | A real scenario from this project, with input values and output code | Shows a concrete, working result so you know what to expect |

---

## 5. How were the Skills designed?

Each Skill was designed by answering three questions about the task it covers:

### Question 1 — What pattern does this task repeat?

Every Skill covers a task that is done more than once. The pattern is identified by looking at what already exists in the framework:
- Creating Page Objects follows the same structure every time → `HomePage`, `BookDetailPage`, `CartPage` all look the same
- Creating API tests always uses `BookstoreApi`, never calls `request.get()` directly
- Documenting bugs always uses `test.fail()` with a `BUG-XXX:` prefix

These existing patterns became the rules that each Skill enforces.

### Question 2 — What information does the AI need?

For each task, the following was identified:
- What varies between uses (e.g. the page name, the URL, the elements)
- What stays the same every time (e.g. file location, class structure, import statements)

The "what varies" becomes the **Required inputs**. The "what stays the same" becomes part of the **Prompt template** instructions.

### Question 3 — How do you know if the output is correct?

For each Skill, the expected output was defined by looking at the best existing example in the codebase. For example:
- The "Create a Page Object" Skill uses `CartPage` as the reference because it is the most complete existing Page Object
- The "Create an API Smoke Test" Skill uses `books.api.smoke.spec.ts` as the reference because it is the simplest, cleanest example

The prompt template explicitly tells the AI to use those reference files, so the output inherits the same structure.

---

## 6. Walkthrough of each Skill

Here is a plain-language explanation of each Skill — what it produces, what triggers it, and which part of the framework it targets.

---

### Skill 1 — Create a Page Object

**What it produces:**
A new TypeScript class in `src/pages/` that models a single page of the UI. The class defines locators (how to find elements) and methods (what to do with them).

**What triggers it:**
You are about to write a UI test for a page that doesn't have a Page Object yet.

**Which part of the framework it targets:**
`src/pages/` — the Page Object layer.

**Key rule it enforces:**
No `expect()` assertions inside the Page Object class. Assertions belong in the test file, not the page model.

**Why this rule exists:**
Page Objects are reusable across many tests. If you put assertions inside them, every test that uses the Page Object inherits those assertions — even tests where that assertion doesn't make sense. Keeping assertions in the test keeps each test self-contained and clear.

---

### Skill 2 — Create a UI Smoke Test

**What it produces:**
A minimal Playwright test file in `tests/ui/` that navigates to a page, waits for it to load, and asserts that the primary elements are visible.

**What triggers it:**
A new page or UI feature exists and you need basic automated coverage that it renders correctly.

**Which part of the framework it targets:**
`tests/ui/` — the UI test layer.

**Key rule it enforces:**
The test only uses Page Object methods and locators. It never calls `page.locator()` directly inside the spec file.

**Why this rule exists:**
If locators are defined directly in tests, they get duplicated across many test files. When the application changes a selector, you'd have to update every test individually. With Page Objects, you update the locator in one place and all tests that use it are fixed automatically.

---

### Skill 3 — Create an API Smoke Test

**What it produces:**
A minimal Playwright test that calls one API endpoint via `BookstoreApi` and asserts only the HTTP status code.

**What triggers it:**
A new API endpoint exists (or you want to verify an existing one is still reachable).

**Which part of the framework it targets:**
`tests/api/` — specifically the root-level smoke files.

**Key rules it enforces:**
1. Always use `BookstoreApi` — never call `request.get()` directly in a spec
2. Smoke tests assert only the status code, not the response body

**Why these rules exist:**
1. `BookstoreApi` is the single place where endpoint paths are defined. If a path changes, you fix it in one method, and all tests that call that method are fixed. Direct calls scatter paths across the test suite.
2. Smoke tests are meant to be fast and stable. Body assertions create false failures when test data changes, making smoke tests noisy and unreliable.

---

### Skill 4 — Convert a Bug Description into an Automated Test

**What it produces:**
A `test.fail()` test in `tests/api/known-bugs/` (or a UI equivalent) with a `BUG-XXX:` identifier, documenting a confirmed application bug.

**What triggers it:**
You found a real bug — confirmed manually or through a failing test — and want to register it as an automated test so it is tracked and cannot be silently forgotten.

**Which part of the framework it targets:**
`tests/api/known-bugs/books.api.known-bugs.spec.ts`

**Key rules it enforces:**
1. Use `test.fail()`, never `test.skip()`
2. Test name must start with `"BUG-XXX: <description>"`
3. The assertion inside the test reflects the **correct** expected behaviour, not the bug

**Why these rules exist:**
1. `test.skip()` means the test never runs. `test.fail()` runs the test every time and signals "this is still broken". When the bug is fixed, `test.fail()` will unexpectedly pass, alerting the team that it's time to graduate the test to regression.
2. The `BUG-XXX:` prefix makes bugs searchable and traceable across the codebase and any issue tracker.
3. Writing the assertion for the correct behaviour means the test already documents what the fix should look like. When the bug is resolved, you just remove `test.fail()` and the test passes normally — no changes to the assertion needed.

---

### Skill 5 — Refactor Duplicated Framework Logic

**What it produces:**
A shared helper function or data utility extracted from duplicated test code, placed in `src/data/` or `src/fixtures/`, with the affected spec files updated to use the new shared code.

**What triggers it:**
You find the same code block (setup, data fetch, navigation) copy-pasted in three or more test files.

**Which part of the framework it targets:**
`src/data/` and `src/fixtures/` — the shared infrastructure layer.

**Key rule it enforces:**
`expect()` assertions never move out of spec files, even during refactoring. Only setup and data logic is extracted.

**Why this rule exists:**
If assertions are hidden inside shared helpers, it becomes very hard to understand what a test is actually verifying. Someone reading a test should be able to see all assertions in the test itself, without having to trace through helper files.

---

## 7. How to use a Skill step by step

Here is the exact process for using any Skill from `docs/SKILLS.md`:

**Step 1 — Identify your task.**
Ask yourself: "What am I trying to create or change?" Then find the matching Skill in `docs/SKILLS.md`.

**Step 2 — Gather the required inputs.**
Look at the **Required inputs** table for that Skill. Collect all the information listed before opening Windsurf. For example, for "Create a Page Object" you need the page name, URL, element list, and action list.

**Step 3 — Copy the prompt template.**
Find the **Prompt template** block under the Skill. Copy the entire block.

**Step 4 — Fill in the placeholders.**
Replace every `[PLACEHOLDER]` with the real values you gathered in Step 2. Do not skip any placeholder — missing information leads to incomplete or generic output.

**Step 5 — Paste into Windsurf's chat and send.**
Windsurf will read the prompt, reference the files mentioned (e.g. `src/pages/cart.page.ts`), and generate code that matches the framework.

**Step 6 — Review the output.**
Compare the generated code against the **Expected output** section of the Skill. Check that:
- The file is in the right location
- The class or test follows the same structure as the reference examples
- No rules are violated (no `expect()` in Page Objects, no direct `request.get()` in specs, etc.)

**Step 7 — Save and run the tests.**
Save the generated file, then run the relevant test suite to confirm everything works:
```bash
npx playwright test --project=ui   # for UI tests or Page Objects
npx playwright test --project=api  # for API tests
```

---

## 8. What makes a Skill good?

A well-designed Skill has four properties:

| Property | Description |
|---|---|
| **Specific** | It targets one task, not multiple. "Create a Page Object" is a good Skill. "Create a test" is too vague. |
| **Grounded** | It references real files from the codebase as examples, not invented ones. |
| **Opinionated** | It enforces the framework's rules explicitly in the prompt. The AI cannot accidentally break the rules if they are stated clearly. |
| **Verifiable** | It includes an expected output so you can confirm the AI did the right thing. |

---

## 9. When should you create a new Skill?

Create a new Skill when:

1. You find yourself explaining the same task to Windsurf more than twice
2. A new pattern is established in the framework that should be followed consistently (e.g. a new type of fixture, a new test category)
3. A team member asks "how do I add X?" and the answer is more than two sentences

To create a new Skill, follow this template in `docs/SKILLS.md`:

```markdown
## N. Skill Name

### Objective
One sentence.

### When to use it
Bullet list of conditions.

### Required inputs
Table: Input | Description | Example

### Expected output
Bullet list of what the file/code should contain.

### Prompt template
Code block with [PLACEHOLDERS].

### Example — this project
Input values + expected output code snippet.
```

---

*Last updated: March 2026*
