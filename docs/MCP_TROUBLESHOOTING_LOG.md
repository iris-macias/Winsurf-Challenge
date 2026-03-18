# Playwright MCP — Troubleshooting Log

**Date:** 2026-03-09  
**Environment:** Windows 10 x64 (26100), Windsurf 1.9552.25, Node.js 22.21.1  
**Goal:** Activate Playwright MCP in Windsurf to enable live browser control during AI sessions

---

## Error 1 — "Windsurf: Open MCP Config" not found in command palette

### Problem
When pressing `Ctrl+Shift+P` and searching for "MCP", the option **"Windsurf: Open MCP Config"** did not appear in the list.

### Cause
Windsurf **1.9552.25** has a built-in **MCP Marketplace** UI and does not expose a manual "Open MCP Config" command in the palette. That command only exists in older or different Windsurf builds.

### Solution
Use the MCP Marketplace instead:
- Open the Cascade panel → click the `...` menu (top-right) → scroll to the bottom → **MCP Marketplace**

---

## Error 2 — MCP tools icon not appearing after editing `mcp_config.json`

### Problem
After creating `C:\Users\imacias\.codeium\windsurf\mcp_config.json` with the Playwright server config, restarting Windsurf did not show any MCP tools icon or active server.

### Cause — Attempt 1: Plain `npx` command
```json
{ "command": "npx", "args": ["@playwright/mcp@latest"] }
```
**Root cause:** Windows cannot resolve bare `npx` when a child process is spawned by Windsurf because it is a PowerShell script (`npx.ps1`), not a standalone executable. Windsurf's process spawner does not go through the PowerShell PATH.

### Solution attempted
Changed to `npx.cmd`:
```json
{ "command": "npx.cmd", "args": ["@playwright/mcp@latest"] }
```
Still failed — Windsurf couldn't find `npx.cmd` without a full absolute path.

---

## Error 3 — JSON invalid due to unescaped backslashes

### Problem
After switching to the full absolute path `C:\Program Files\nodejs\npx.cmd`, the JSON file was invalid because PowerShell wrote the backslashes as single `\` instead of the required JSON escape `\\`.

### Example of invalid JSON written to file
```json
{ "command": "C:\Program Files\nodejs\npx.cmd" }
```

### Correct JSON (backslashes escaped)
```json
{ "command": "C:\\Program Files\\nodejs\\npx.cmd" }
```

### Cause
PowerShell's string interpolation inside `Set-Content` did not escape backslashes for JSON format. Using `ConvertTo-Json` via `[PSCustomObject]` solved the escaping, but introduced another issue (see Error 4).

### Solution
Used .NET `[System.IO.File]::WriteAllLines()` with `UTF8Encoding($false)` to write without BOM and with proper encoding.

---

## Error 4 — PowerShell `ConvertTo-Json` produces wide-spaced JSON

### Problem
`ConvertTo-Json` in PowerShell generates JSON with double spaces after colons:
```json
{
    "mcpServers":  {
                       "playwright":  {
```
Some strict JSON parsers reject this format.

### Cause
PowerShell's `ConvertTo-Json` default formatting uses extra indentation that is technically valid JSON but visually unusual and rejected by certain strict parsers.

### Solution
Wrote the JSON as a raw string literal or used `[System.IO.File]::WriteAllLines()` for clean output.

---

## Error 5 — `windsurf.mcpServers` in `settings.json` caused conflict

### Problem
Added `windsurf.mcpServers` key to `C:\Users\imacias\AppData\Roaming\Windsurf\User\settings.json` as an alternative approach. This caused the MCP Marketplace to show **"Error: Invalid JSON in MCP config file"** when trying to install Playwright.

### Cause
Windsurf's Marketplace reads and writes to `mcp_config.json`. Having a conflicting `windsurf.mcpServers` key in `settings.json` created a conflict that prevented the Marketplace from writing to the config file.

### Solution
Removed `windsurf.mcpServers` from `settings.json`, restoring it to only the original IDE preferences.

---

## Error 6 — "Invalid JSON in MCP config file" in MCP Marketplace

### Problem
When clicking **Save** to install Playwright from the MCP Marketplace, the error appeared:
> `Error: Invalid JSON in MCP config file. Please fix the file and try again.`

### Cause
The `mcp_config.json` file contained invalid JSON from previous failed attempts (unescaped backslashes, double-spaced PowerShell output, or the `windsurf.mcpServers` conflict in `settings.json`).

### Solution
1. Restored `mcp_config.json` to minimal valid JSON: `{ "mcpServers": {} }`
2. Cleaned `settings.json` by removing the `windsurf.mcpServers` key
3. Both files written with `[System.IO.File]::WriteAllLines()` using UTF-8 without BOM
4. User manually confirmed file content in IDE was exactly `{ "mcpServers": {} }`
5. Tried Marketplace install again → **succeeded**

---

## Final Working Solution

### What actually worked
Installing Playwright MCP **directly from the Windsurf MCP Marketplace UI**:

1. Open Cascade panel → `...` menu → bottom of list → **"1 MCP"** section
2. Click **MCP Marketplace**
3. Find **Playwright ● Official** under "Available MCPs"
4. Click it → click **Save**
5. The Marketplace writes the correct config to `mcp_config.json` automatically

### Result
```
● mcp-playwright  22 tools  ✅ Enabled
```

22 browser automation tools became available including:
`browser_navigate`, `browser_click`, `browser_snapshot`, `browser_type`, `browser_screenshot`, `browser_fill_form`, and more.

---

## Key Learnings

| # | Learning |
|---|---|
| 1 | **Windsurf 1.9552.25 uses the MCP Marketplace** — manual `mcp_config.json` editing is unnecessary and error-prone |
| 2 | **Windows requires `npx.cmd`** not `npx` when spawning child processes from non-shell environments |
| 3 | **JSON backslashes must be double-escaped** (`\\`) — PowerShell string interpolation doesn't do this automatically |
| 4 | **`settings.json` and `mcp_config.json` must not conflict** — adding MCP config to `settings.json` blocks the Marketplace |
| 5 | **Always restart Windsurf** after any config file change for it to take effect |
| 6 | **The MCP indicator** in Windsurf is in the Cascade `...` menu at the bottom, not a visible icon on the toolbar |
