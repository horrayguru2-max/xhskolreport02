# GTM MCP Server Design

**Date:** 2026-06-04  
**Location:** `C:\Users\ginng\.claude\plugins\mcp-for-gtm`  
**Status:** Approved

---

## Overview

A full-featured Google Tag Manager MCP server built with FastMCP (Python) and Google Tag Manager API v2. Enables Claude to manage GTM across multiple accounts and containers — covering daily maintenance, CI/CD automation, analysis, and direct execution of changes.

---

## Architecture

```
mcp-for-gtm/
├── mcp_server.py          # FastMCP entry point, registers all tools
├── auth.py                # OAuth2 installed app flow + token persistence
├── gtm_client.py          # GTM API v2 singleton wrapper
├── tools/
│   ├── accounts.py        # Account tools
│   ├── containers.py      # Container tools
│   ├── workspaces.py      # Workspace tools
│   ├── tags.py            # Tag tools
│   ├── triggers.py        # Trigger tools
│   ├── variables.py       # Variable tools
│   ├── versions.py        # Version tools
│   └── environments.py    # Environment tools
├── pyproject.toml         # uv dependency config
└── token.json             # OAuth token (local only, not committed)
```

**Dependencies:** `fastmcp`, `google-api-python-client`, `google-auth-oauthlib`

**Data flow:** Claude → MCP server → `gtm_client.py` → GTM API v2 → structured result returned

---

## Authentication

- **Type:** OAuth2 installed app (desktop) using existing `client_secret_*.json`
- **First run:** Auto-opens browser for Google OAuth2 consent
- **Subsequent runs:** Loads from `token.json`, auto-refreshes silently
- **Token failure:** Prompts user to re-authorize if refresh fails

**OAuth scopes:**
- `tagmanager.manage.accounts` — read accounts
- `tagmanager.edit.containers` — read/write containers, tags, triggers, variables
- `tagmanager.publish` — publish versions
- `tagmanager.manage.users` — manage environments

---

## Tool Inventory (26 tools)

### Accounts
- `list_accounts` — list all accessible GTM accounts

### Containers
- `list_containers(account_id)` — list containers in an account

### Workspaces
- `list_workspaces(account_id, container_id)`
- `create_workspace(account_id, container_id, name, description)`
- `delete_workspace(account_id, container_id, workspace_id)`
- `get_workspace_changes(account_id, container_id, workspace_id)` — diff of pending changes
- `revert_workspace(account_id, container_id, workspace_id)` — revert all changes

### Tags
- `list_tags(account_id, container_id, workspace_id)`
- `get_tag(account_id, container_id, workspace_id, tag_id)`
- `create_tag(account_id, container_id, workspace_id, tag_body)`
- `update_tag(account_id, container_id, workspace_id, tag_id, tag_body)`
- `delete_tag(account_id, container_id, workspace_id, tag_id)` ⚠️ confirms before executing

### Triggers
- `list_triggers(account_id, container_id, workspace_id)`
- `get_trigger(account_id, container_id, workspace_id, trigger_id)`
- `create_trigger(account_id, container_id, workspace_id, trigger_body)`
- `update_trigger(account_id, container_id, workspace_id, trigger_id, trigger_body)`
- `delete_trigger(account_id, container_id, workspace_id, trigger_id)` ⚠️ confirms before executing

### Variables
- `list_variables(account_id, container_id, workspace_id)`
- `get_variable(account_id, container_id, workspace_id, variable_id)`
- `create_variable(account_id, container_id, workspace_id, variable_body)`
- `update_variable(account_id, container_id, workspace_id, variable_id, variable_body)`
- `delete_variable(account_id, container_id, workspace_id, variable_id)` ⚠️ confirms before executing

### Versions
- `list_versions(account_id, container_id)`
- `get_version(account_id, container_id, version_id)`
- `create_version(account_id, container_id, workspace_id, name, notes)`
- `publish_version(account_id, container_id, version_id)` ⚠️ confirms before executing

### Environments
- `list_environments(account_id, container_id)`
- `create_environment(account_id, container_id, name, url)`
- `update_environment(account_id, container_id, environment_id, body)`

---

## Error Handling

- **API errors:** Catch `googleapiclient.errors.HttpError`, return descriptive message (e.g., "Container not found", "Insufficient permissions")
- **Token expiry:** Auto-refresh; if refresh fails, prompt user to re-authorize
- **Publish conflicts:** Return conflict details instead of raw error
- **Dangerous operations:** `delete_*`, `publish_version`, `revert_workspace` return a confirmation summary before executing — Claude presents this to the user before proceeding

---

## Success Criteria

- All 26 tools callable from Claude with correct parameters
- OAuth token persists across sessions without re-authorization
- Multi-account / multi-container navigation works seamlessly
- Write/publish operations return clear summaries of what changed
- Error messages are actionable, not raw API stack traces
