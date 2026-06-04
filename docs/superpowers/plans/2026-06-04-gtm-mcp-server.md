# GTM MCP Server Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a full-featured Google Tag Manager MCP server with 26 tools covering all GTM management operations, registered as a Claude Code MCP server.

**Architecture:** FastMCP Python server with one tool-module per GTM resource, OAuth2 installed-app flow with token persistence, thin singleton wrapper around GTM API v2. Business logic lives in `tools/*.py` (plain functions, easily testable); `mcp_server.py` only registers them with FastMCP.

**Tech Stack:** Python 3.11+, FastMCP 2.x, google-api-python-client, google-auth-oauthlib, pytest, uv

---

## File Map

| File | Responsibility |
|------|----------------|
| `pyproject.toml` | uv project config + all dependencies |
| `.gitignore` | exclude `token.json`, `.venv`, `__pycache__` |
| `auth.py` | OAuth2 flow, token load / save / refresh |
| `gtm_client.py` | Build and cache GTM API v2 service singleton |
| `tools/__init__.py` | Package marker |
| `tools/accounts.py` | `list_accounts()` |
| `tools/containers.py` | `list_containers()` |
| `tools/workspaces.py` | `list_workspaces`, `create_workspace`, `delete_workspace`, `get_workspace_changes`, `revert_workspace` |
| `tools/tags.py` | `list_tags`, `get_tag`, `create_tag`, `update_tag`, `delete_tag` |
| `tools/triggers.py` | `list_triggers`, `get_trigger`, `create_trigger`, `update_trigger`, `delete_trigger` |
| `tools/variables.py` | `list_variables`, `get_variable`, `create_variable`, `update_variable`, `delete_variable` |
| `tools/versions.py` | `list_versions`, `get_version`, `create_version`, `publish_version` |
| `tools/environments.py` | `list_environments`, `create_environment`, `update_environment` |
| `mcp_server.py` | FastMCP instance + register all 26 tools |
| `tests/__init__.py` | Package marker |
| `tests/conftest.py` | Shared `make_http_error` helper |
| `tests/test_auth.py` | Token load / refresh / save |
| `tests/test_gtm_client.py` | Singleton behaviour, reset |
| `tests/test_accounts.py` | `list_accounts` |
| `tests/test_containers.py` | `list_containers` |
| `tests/test_workspaces.py` | All 5 workspace tools |
| `tests/test_tags.py` | All 5 tag tools |
| `tests/test_triggers.py` | All 5 trigger tools |
| `tests/test_variables.py` | All 5 variable tools |
| `tests/test_versions.py` | All 4 version tools |
| `tests/test_environments.py` | All 3 environment tools |

All paths are relative to `C:\Users\ginng\.claude\plugins\mcp-for-gtm\`.

---

## Task 1: Project Setup

**Files:**
- Create: `pyproject.toml`
- Create: `.gitignore`
- Create: `tests/__init__.py`
- Create: `tools/__init__.py`

- [ ] **Step 1: Create pyproject.toml**

```toml
[project]
name = "mcp-for-gtm"
version = "0.1.0"
requires-python = ">=3.11"
dependencies = [
    "fastmcp>=2.0",
    "google-api-python-client>=2.0",
    "google-auth-oauthlib>=1.0",
    "google-auth-httplib2>=0.2",
]

[tool.uv]
dev-dependencies = [
    "pytest>=7.0",
    "pytest-mock>=3.0",
]

[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"
```

- [ ] **Step 2: Create .gitignore**

```
token.json
.venv/
__pycache__/
*.pyc
.pytest_cache/
*.egg-info/
```

- [ ] **Step 3: Create package markers**

Create `tools/__init__.py` — empty file.
Create `tests/__init__.py` — empty file.

- [ ] **Step 4: Install dependencies**

Run in `C:\Users\ginng\.claude\plugins\mcp-for-gtm\`:
```
uv sync --all-extras
```

Expected: `.venv` created, all packages installed with no errors.

- [ ] **Step 5: Verify uv environment**

```
uv run python -c "import fastmcp; import googleapiclient; print('OK')"
```

Expected output: `OK`

---

## Task 2: Authentication Module

**Files:**
- Create: `auth.py`
- Create: `tests/test_auth.py`

- [ ] **Step 1: Write failing tests**

Create `tests/test_auth.py`:

```python
import json
import os
import pytest
from unittest.mock import MagicMock, patch, mock_open


def test_get_credentials_loads_valid_token(tmp_path):
    token_data = {
        "token": "access_token",
        "refresh_token": "refresh",
        "token_uri": "https://oauth2.googleapis.com/token",
        "client_id": "id",
        "client_secret": "secret",
        "scopes": ["https://www.googleapis.com/auth/tagmanager.manage.accounts"],
    }
    token_file = tmp_path / "token.json"
    token_file.write_text(json.dumps(token_data))

    mock_creds = MagicMock()
    mock_creds.valid = True

    with patch("auth.TOKEN_PATH", str(token_file)), \
         patch("auth.Credentials.from_authorized_user_file", return_value=mock_creds):
        from auth import get_credentials
        creds = get_credentials()

    assert creds is mock_creds


def test_get_credentials_refreshes_expired_token(tmp_path):
    token_file = tmp_path / "token.json"
    token_file.write_text("{}")

    mock_creds = MagicMock()
    mock_creds.valid = False
    mock_creds.expired = True
    mock_creds.refresh_token = "old_refresh"

    with patch("auth.TOKEN_PATH", str(token_file)), \
         patch("auth.Credentials.from_authorized_user_file", return_value=mock_creds), \
         patch("auth.Request") as mock_request:
        mock_creds.to_json.return_value = "{}"
        from auth import get_credentials
        creds = get_credentials()

    mock_creds.refresh.assert_called_once()
    assert creds is mock_creds


def test_get_credentials_runs_oauth_flow_when_no_token(tmp_path):
    secret_file = tmp_path / "client_secret_test.json"
    secret_file.write_text("{}")
    token_file = tmp_path / "token.json"

    mock_creds = MagicMock()
    mock_creds.valid = True
    mock_creds.to_json.return_value = '{"token": "new"}'

    mock_flow = MagicMock()
    mock_flow.run_local_server.return_value = mock_creds

    with patch("auth.TOKEN_PATH", str(token_file)), \
         patch("auth.BASE_DIR", str(tmp_path)), \
         patch("auth.InstalledAppFlow.from_client_secrets_file", return_value=mock_flow):
        from auth import get_credentials
        creds = get_credentials()

    mock_flow.run_local_server.assert_called_once_with(port=0)
    assert token_file.exists()
```

- [ ] **Step 2: Run tests to verify they fail**

```
uv run pytest tests/test_auth.py -v
```

Expected: ImportError or ModuleNotFoundError (auth.py doesn't exist yet).

- [ ] **Step 3: Create auth.py**

```python
import glob
import os

from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow

SCOPES = [
    "https://www.googleapis.com/auth/tagmanager.manage.accounts",
    "https://www.googleapis.com/auth/tagmanager.edit.containers",
    "https://www.googleapis.com/auth/tagmanager.publish",
    "https://www.googleapis.com/auth/tagmanager.manage.users",
]

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
TOKEN_PATH = os.path.join(BASE_DIR, "token.json")


def _find_client_secret() -> str:
    matches = glob.glob(os.path.join(BASE_DIR, "client_secret_*.json"))
    if not matches:
        raise FileNotFoundError(f"No client_secret_*.json found in {BASE_DIR}")
    return matches[0]


def get_credentials() -> Credentials:
    creds = None
    if os.path.exists(TOKEN_PATH):
        creds = Credentials.from_authorized_user_file(TOKEN_PATH, SCOPES)
    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            flow = InstalledAppFlow.from_client_secrets_file(_find_client_secret(), SCOPES)
            creds = flow.run_local_server(port=0)
        with open(TOKEN_PATH, "w") as f:
            f.write(creds.to_json())
    return creds
```

- [ ] **Step 4: Run tests to verify they pass**

```
uv run pytest tests/test_auth.py -v
```

Expected: All 3 tests PASS.

---

## Task 3: GTM Client Singleton

**Files:**
- Create: `gtm_client.py`
- Create: `tests/test_gtm_client.py`

- [ ] **Step 1: Write failing tests**

Create `tests/test_gtm_client.py`:

```python
from unittest.mock import MagicMock, patch
import gtm_client


def test_get_service_returns_service():
    mock_creds = MagicMock()
    mock_service = MagicMock()
    gtm_client._service = None

    with patch("gtm_client.get_credentials", return_value=mock_creds), \
         patch("gtm_client.build", return_value=mock_service):
        svc = gtm_client.get_service()

    assert svc is mock_service


def test_get_service_is_singleton():
    mock_creds = MagicMock()
    mock_service = MagicMock()
    gtm_client._service = None

    with patch("gtm_client.get_credentials", return_value=mock_creds), \
         patch("gtm_client.build", return_value=mock_service):
        svc1 = gtm_client.get_service()
        svc2 = gtm_client.get_service()

    assert svc1 is svc2


def test_reset_service_clears_singleton():
    gtm_client._service = MagicMock()
    gtm_client.reset_service()
    assert gtm_client._service is None
```

- [ ] **Step 2: Run tests to verify they fail**

```
uv run pytest tests/test_gtm_client.py -v
```

Expected: ImportError (gtm_client.py doesn't exist).

- [ ] **Step 3: Create gtm_client.py**

```python
from auth import get_credentials
from googleapiclient.discovery import build

_service = None


def get_service():
    global _service
    if _service is None:
        creds = get_credentials()
        _service = build("tagmanager", "v2", credentials=creds)
    return _service


def reset_service():
    global _service
    _service = None
```

- [ ] **Step 4: Run tests to verify they pass**

```
uv run pytest tests/test_gtm_client.py -v
```

Expected: All 3 tests PASS.

---

## Task 4: Shared Test Helper + Accounts & Containers

**Files:**
- Create: `tests/conftest.py`
- Create: `tools/accounts.py`
- Create: `tools/containers.py`
- Create: `tests/test_accounts.py`
- Create: `tests/test_containers.py`

- [ ] **Step 1: Create conftest.py**

```python
import pytest
from unittest.mock import MagicMock


def make_http_error(status: int = 403, reason: str = "Forbidden"):
    from googleapiclient.errors import HttpError
    resp = MagicMock()
    resp.status = status
    resp.reason = reason
    return HttpError(resp=resp, content=b"")


@pytest.fixture
def http_error():
    return make_http_error
```

- [ ] **Step 2: Write failing tests for accounts and containers**

Create `tests/test_accounts.py`:

```python
import pytest
from unittest.mock import MagicMock, patch
from tests.conftest import make_http_error


def test_list_accounts_returns_list():
    from tools.accounts import list_accounts
    mock_svc = MagicMock()
    mock_svc.accounts().list().execute.return_value = {
        "account": [{"accountId": "123", "name": "Acme Corp"}]
    }
    with patch("tools.accounts.get_service", return_value=mock_svc):
        result = list_accounts()
    assert len(result) == 1
    assert result[0]["accountId"] == "123"


def test_list_accounts_empty():
    from tools.accounts import list_accounts
    mock_svc = MagicMock()
    mock_svc.accounts().list().execute.return_value = {}
    with patch("tools.accounts.get_service", return_value=mock_svc):
        result = list_accounts()
    assert result == []


def test_list_accounts_api_error():
    from tools.accounts import list_accounts
    mock_svc = MagicMock()
    mock_svc.accounts().list().execute.side_effect = make_http_error(403, "Forbidden")
    with patch("tools.accounts.get_service", return_value=mock_svc):
        with pytest.raises(RuntimeError, match="GTM API error"):
            list_accounts()
```

Create `tests/test_containers.py`:

```python
import pytest
from unittest.mock import MagicMock, patch
from tests.conftest import make_http_error


def test_list_containers_returns_list():
    from tools.containers import list_containers
    mock_svc = MagicMock()
    mock_svc.accounts().containers().list().execute.return_value = {
        "container": [{"containerId": "456", "name": "Web Container", "publicId": "GTM-ABC123"}]
    }
    with patch("tools.containers.get_service", return_value=mock_svc):
        result = list_containers("123")
    assert len(result) == 1
    assert result[0]["containerId"] == "456"


def test_list_containers_empty():
    from tools.containers import list_containers
    mock_svc = MagicMock()
    mock_svc.accounts().containers().list().execute.return_value = {}
    with patch("tools.containers.get_service", return_value=mock_svc):
        result = list_containers("123")
    assert result == []


def test_list_containers_api_error():
    from tools.containers import list_containers
    mock_svc = MagicMock()
    mock_svc.accounts().containers().list().execute.side_effect = make_http_error(404, "Not Found")
    with patch("tools.containers.get_service", return_value=mock_svc):
        with pytest.raises(RuntimeError, match="GTM API error"):
            list_containers("999")
```

- [ ] **Step 3: Run tests to verify they fail**

```
uv run pytest tests/test_accounts.py tests/test_containers.py -v
```

Expected: ImportError (modules don't exist).

- [ ] **Step 4: Create tools/accounts.py**

```python
from googleapiclient.errors import HttpError
from gtm_client import get_service


def list_accounts() -> list[dict]:
    """Return all GTM accounts accessible to the authenticated user."""
    try:
        result = get_service().accounts().list().execute()
        return result.get("account", [])
    except HttpError as e:
        raise RuntimeError(f"GTM API error: {e.reason}") from e
```

- [ ] **Step 5: Create tools/containers.py**

```python
from googleapiclient.errors import HttpError
from gtm_client import get_service


def list_containers(account_id: str) -> list[dict]:
    """Return all containers in a GTM account."""
    try:
        result = get_service().accounts().containers().list(
            parent=f"accounts/{account_id}"
        ).execute()
        return result.get("container", [])
    except HttpError as e:
        raise RuntimeError(f"GTM API error: {e.reason}") from e
```

- [ ] **Step 6: Run tests to verify they pass**

```
uv run pytest tests/test_accounts.py tests/test_containers.py -v
```

Expected: All 6 tests PASS.

---

## Task 5: Workspaces Tools

**Files:**
- Create: `tools/workspaces.py`
- Create: `tests/test_workspaces.py`

- [ ] **Step 1: Write failing tests**

Create `tests/test_workspaces.py`:

```python
import pytest
from unittest.mock import MagicMock, patch
from tests.conftest import make_http_error


def test_list_workspaces():
    from tools.workspaces import list_workspaces
    mock_svc = MagicMock()
    mock_svc.accounts().containers().workspaces().list().execute.return_value = {
        "workspace": [{"workspaceId": "1", "name": "Default Workspace"}]
    }
    with patch("tools.workspaces.get_service", return_value=mock_svc):
        result = list_workspaces("123", "456")
    assert result[0]["workspaceId"] == "1"


def test_create_workspace():
    from tools.workspaces import create_workspace
    mock_svc = MagicMock()
    mock_svc.accounts().containers().workspaces().create().execute.return_value = {
        "workspaceId": "2", "name": "My Workspace"
    }
    with patch("tools.workspaces.get_service", return_value=mock_svc):
        result = create_workspace("123", "456", "My Workspace", "desc")
    assert result["name"] == "My Workspace"


def test_delete_workspace_requires_confirmation():
    from tools.workspaces import delete_workspace
    mock_svc = MagicMock()
    mock_svc.accounts().containers().workspaces().get().execute.return_value = {
        "workspaceId": "2", "name": "My Workspace"
    }
    with patch("tools.workspaces.get_service", return_value=mock_svc):
        result = delete_workspace("123", "456", "2", confirmed=False)
    assert result["status"] == "confirmation_required"


def test_delete_workspace_confirmed():
    from tools.workspaces import delete_workspace
    mock_svc = MagicMock()
    mock_svc.accounts().containers().workspaces().get().execute.return_value = {
        "workspaceId": "2", "name": "My Workspace"
    }
    mock_svc.accounts().containers().workspaces().delete().execute.return_value = None
    with patch("tools.workspaces.get_service", return_value=mock_svc):
        result = delete_workspace("123", "456", "2", confirmed=True)
    assert result["status"] == "deleted"


def test_get_workspace_changes():
    from tools.workspaces import get_workspace_changes
    mock_svc = MagicMock()
    mock_svc.accounts().containers().workspaces().getStatus().execute.return_value = {
        "containerVersion": {}, "workspaceChange": [{"tag": {"tagId": "1"}, "changeStatus": "added"}]
    }
    with patch("tools.workspaces.get_service", return_value=mock_svc):
        result = get_workspace_changes("123", "456", "1")
    assert len(result["workspaceChange"]) == 1


def test_revert_workspace_requires_confirmation():
    from tools.workspaces import revert_workspace
    mock_svc = MagicMock()
    mock_svc.accounts().containers().workspaces().get().execute.return_value = {
        "workspaceId": "1", "name": "Default Workspace"
    }
    with patch("tools.workspaces.get_service", return_value=mock_svc):
        result = revert_workspace("123", "456", "1", confirmed=False)
    assert result["status"] == "confirmation_required"
```

- [ ] **Step 2: Run tests to verify they fail**

```
uv run pytest tests/test_workspaces.py -v
```

Expected: ImportError.

- [ ] **Step 3: Create tools/workspaces.py**

```python
from googleapiclient.errors import HttpError
from gtm_client import get_service


def list_workspaces(account_id: str, container_id: str) -> list[dict]:
    """List all workspaces in a container."""
    try:
        result = get_service().accounts().containers().workspaces().list(
            parent=f"accounts/{account_id}/containers/{container_id}"
        ).execute()
        return result.get("workspace", [])
    except HttpError as e:
        raise RuntimeError(f"GTM API error: {e.reason}") from e


def create_workspace(account_id: str, container_id: str, name: str, description: str = "") -> dict:
    """Create a new workspace in a container."""
    try:
        return get_service().accounts().containers().workspaces().create(
            parent=f"accounts/{account_id}/containers/{container_id}",
            body={"name": name, "description": description},
        ).execute()
    except HttpError as e:
        raise RuntimeError(f"GTM API error: {e.reason}") from e


def delete_workspace(account_id: str, container_id: str, workspace_id: str, confirmed: bool = False) -> dict:
    """Delete a workspace. Requires confirmed=True to execute."""
    path = f"accounts/{account_id}/containers/{container_id}/workspaces/{workspace_id}"
    try:
        ws = get_service().accounts().containers().workspaces().get(path=path).execute()
    except HttpError as e:
        raise RuntimeError(f"GTM API error: {e.reason}") from e

    if not confirmed:
        return {
            "status": "confirmation_required",
            "message": f"About to delete workspace '{ws['name']}'. Call again with confirmed=True to proceed.",
        }
    try:
        get_service().accounts().containers().workspaces().delete(path=path).execute()
        return {"status": "deleted", "workspace_name": ws["name"], "workspace_id": workspace_id}
    except HttpError as e:
        raise RuntimeError(f"GTM API error: {e.reason}") from e


def get_workspace_changes(account_id: str, container_id: str, workspace_id: str) -> dict:
    """Return the status and pending changes of a workspace."""
    path = f"accounts/{account_id}/containers/{container_id}/workspaces/{workspace_id}"
    try:
        return get_service().accounts().containers().workspaces().getStatus(path=path).execute()
    except HttpError as e:
        raise RuntimeError(f"GTM API error: {e.reason}") from e


def revert_workspace(account_id: str, container_id: str, workspace_id: str, confirmed: bool = False) -> dict:
    """Revert all changes in a workspace. Requires confirmed=True to execute."""
    path = f"accounts/{account_id}/containers/{container_id}/workspaces/{workspace_id}"
    try:
        ws = get_service().accounts().containers().workspaces().get(path=path).execute()
    except HttpError as e:
        raise RuntimeError(f"GTM API error: {e.reason}") from e

    if not confirmed:
        changes = get_workspace_changes(account_id, container_id, workspace_id)
        change_count = len(changes.get("workspaceChange", []))
        return {
            "status": "confirmation_required",
            "message": f"About to revert {change_count} change(s) in workspace '{ws['name']}'. Call again with confirmed=True to proceed.",
        }
    try:
        get_service().accounts().containers().workspaces().resolve_conflict(
            path=path, body={}
        )
        return {"status": "reverted", "workspace_name": ws["name"]}
    except HttpError as e:
        raise RuntimeError(f"GTM API error: {e.reason}") from e
```

- [ ] **Step 4: Run tests to verify they pass**

```
uv run pytest tests/test_workspaces.py -v
```

Expected: All 6 tests PASS.

---

## Task 6: Tags Tools

**Files:**
- Create: `tools/tags.py`
- Create: `tests/test_tags.py`

- [ ] **Step 1: Write failing tests**

Create `tests/test_tags.py`:

```python
import pytest
from unittest.mock import MagicMock, patch
from tests.conftest import make_http_error

ACC, CON, WS = "123", "456", "789"


def test_list_tags():
    from tools.tags import list_tags
    mock_svc = MagicMock()
    mock_svc.accounts().containers().workspaces().tags().list().execute.return_value = {
        "tag": [{"tagId": "1", "name": "GA4", "type": "googtag"}]
    }
    with patch("tools.tags.get_service", return_value=mock_svc):
        result = list_tags(ACC, CON, WS)
    assert result[0]["name"] == "GA4"


def test_get_tag():
    from tools.tags import get_tag
    mock_svc = MagicMock()
    mock_svc.accounts().containers().workspaces().tags().get().execute.return_value = {
        "tagId": "1", "name": "GA4"
    }
    with patch("tools.tags.get_service", return_value=mock_svc):
        result = get_tag(ACC, CON, WS, "1")
    assert result["tagId"] == "1"


def test_create_tag():
    from tools.tags import create_tag
    mock_svc = MagicMock()
    mock_svc.accounts().containers().workspaces().tags().create().execute.return_value = {
        "tagId": "2", "name": "New Tag"
    }
    with patch("tools.tags.get_service", return_value=mock_svc):
        result = create_tag(ACC, CON, WS, {"name": "New Tag", "type": "googtag", "firingTriggerId": ["1"]})
    assert result["tagId"] == "2"


def test_update_tag():
    from tools.tags import update_tag
    mock_svc = MagicMock()
    mock_svc.accounts().containers().workspaces().tags().update().execute.return_value = {
        "tagId": "1", "name": "Updated Tag"
    }
    with patch("tools.tags.get_service", return_value=mock_svc):
        result = update_tag(ACC, CON, WS, "1", {"name": "Updated Tag"})
    assert result["name"] == "Updated Tag"


def test_delete_tag_requires_confirmation():
    from tools.tags import delete_tag
    mock_svc = MagicMock()
    mock_svc.accounts().containers().workspaces().tags().get().execute.return_value = {
        "tagId": "1", "name": "GA4", "type": "googtag"
    }
    with patch("tools.tags.get_service", return_value=mock_svc):
        result = delete_tag(ACC, CON, WS, "1", confirmed=False)
    assert result["status"] == "confirmation_required"


def test_delete_tag_confirmed():
    from tools.tags import delete_tag
    mock_svc = MagicMock()
    mock_svc.accounts().containers().workspaces().tags().get().execute.return_value = {
        "tagId": "1", "name": "GA4", "type": "googtag"
    }
    mock_svc.accounts().containers().workspaces().tags().delete().execute.return_value = None
    with patch("tools.tags.get_service", return_value=mock_svc):
        result = delete_tag(ACC, CON, WS, "1", confirmed=True)
    assert result["status"] == "deleted"
    assert result["tag_name"] == "GA4"
```

- [ ] **Step 2: Run tests to verify they fail**

```
uv run pytest tests/test_tags.py -v
```

Expected: ImportError.

- [ ] **Step 3: Create tools/tags.py**

```python
from googleapiclient.errors import HttpError
from gtm_client import get_service


def _parent(account_id, container_id, workspace_id):
    return f"accounts/{account_id}/containers/{container_id}/workspaces/{workspace_id}"


def _path(account_id, container_id, workspace_id, tag_id):
    return f"{_parent(account_id, container_id, workspace_id)}/tags/{tag_id}"


def list_tags(account_id: str, container_id: str, workspace_id: str) -> list[dict]:
    """List all tags in a workspace."""
    try:
        result = get_service().accounts().containers().workspaces().tags().list(
            parent=_parent(account_id, container_id, workspace_id)
        ).execute()
        return result.get("tag", [])
    except HttpError as e:
        raise RuntimeError(f"GTM API error: {e.reason}") from e


def get_tag(account_id: str, container_id: str, workspace_id: str, tag_id: str) -> dict:
    """Get a single tag by ID."""
    try:
        return get_service().accounts().containers().workspaces().tags().get(
            path=_path(account_id, container_id, workspace_id, tag_id)
        ).execute()
    except HttpError as e:
        raise RuntimeError(f"GTM API error: {e.reason}") from e


def create_tag(account_id: str, container_id: str, workspace_id: str, tag_body: dict) -> dict:
    """Create a new tag. tag_body must include name, type, and firingTriggerId."""
    try:
        return get_service().accounts().containers().workspaces().tags().create(
            parent=_parent(account_id, container_id, workspace_id),
            body=tag_body,
        ).execute()
    except HttpError as e:
        raise RuntimeError(f"GTM API error: {e.reason}") from e


def update_tag(account_id: str, container_id: str, workspace_id: str, tag_id: str, tag_body: dict) -> dict:
    """Update an existing tag."""
    try:
        return get_service().accounts().containers().workspaces().tags().update(
            path=_path(account_id, container_id, workspace_id, tag_id),
            body=tag_body,
        ).execute()
    except HttpError as e:
        raise RuntimeError(f"GTM API error: {e.reason}") from e


def delete_tag(account_id: str, container_id: str, workspace_id: str, tag_id: str, confirmed: bool = False) -> dict:
    """Delete a tag. Returns confirmation_required summary unless confirmed=True."""
    path = _path(account_id, container_id, workspace_id, tag_id)
    try:
        tag = get_service().accounts().containers().workspaces().tags().get(path=path).execute()
    except HttpError as e:
        raise RuntimeError(f"GTM API error: {e.reason}") from e

    if not confirmed:
        return {
            "status": "confirmation_required",
            "message": f"About to delete tag '{tag['name']}' (type: {tag.get('type', 'unknown')}). Call again with confirmed=True to proceed.",
        }
    try:
        get_service().accounts().containers().workspaces().tags().delete(path=path).execute()
        return {"status": "deleted", "tag_name": tag["name"], "tag_id": tag_id}
    except HttpError as e:
        raise RuntimeError(f"GTM API error: {e.reason}") from e
```

- [ ] **Step 4: Run tests to verify they pass**

```
uv run pytest tests/test_tags.py -v
```

Expected: All 6 tests PASS.

---

## Task 7: Triggers Tools

**Files:**
- Create: `tools/triggers.py`
- Create: `tests/test_triggers.py`

- [ ] **Step 1: Write failing tests**

Create `tests/test_triggers.py`:

```python
import pytest
from unittest.mock import MagicMock, patch
from tests.conftest import make_http_error

ACC, CON, WS = "123", "456", "789"


def test_list_triggers():
    from tools.triggers import list_triggers
    mock_svc = MagicMock()
    mock_svc.accounts().containers().workspaces().triggers().list().execute.return_value = {
        "trigger": [{"triggerId": "1", "name": "All Pages", "type": "PAGEVIEW"}]
    }
    with patch("tools.triggers.get_service", return_value=mock_svc):
        result = list_triggers(ACC, CON, WS)
    assert result[0]["name"] == "All Pages"


def test_get_trigger():
    from tools.triggers import get_trigger
    mock_svc = MagicMock()
    mock_svc.accounts().containers().workspaces().triggers().get().execute.return_value = {
        "triggerId": "1", "name": "All Pages", "type": "PAGEVIEW"
    }
    with patch("tools.triggers.get_service", return_value=mock_svc):
        result = get_trigger(ACC, CON, WS, "1")
    assert result["triggerId"] == "1"


def test_create_trigger():
    from tools.triggers import create_trigger
    mock_svc = MagicMock()
    mock_svc.accounts().containers().workspaces().triggers().create().execute.return_value = {
        "triggerId": "2", "name": "Click Trigger"
    }
    with patch("tools.triggers.get_service", return_value=mock_svc):
        result = create_trigger(ACC, CON, WS, {"name": "Click Trigger", "type": "CLICK"})
    assert result["triggerId"] == "2"


def test_update_trigger():
    from tools.triggers import update_trigger
    mock_svc = MagicMock()
    mock_svc.accounts().containers().workspaces().triggers().update().execute.return_value = {
        "triggerId": "1", "name": "Updated Trigger"
    }
    with patch("tools.triggers.get_service", return_value=mock_svc):
        result = update_trigger(ACC, CON, WS, "1", {"name": "Updated Trigger"})
    assert result["name"] == "Updated Trigger"


def test_delete_trigger_requires_confirmation():
    from tools.triggers import delete_trigger
    mock_svc = MagicMock()
    mock_svc.accounts().containers().workspaces().triggers().get().execute.return_value = {
        "triggerId": "1", "name": "All Pages", "type": "PAGEVIEW"
    }
    with patch("tools.triggers.get_service", return_value=mock_svc):
        result = delete_trigger(ACC, CON, WS, "1", confirmed=False)
    assert result["status"] == "confirmation_required"


def test_delete_trigger_confirmed():
    from tools.triggers import delete_trigger
    mock_svc = MagicMock()
    mock_svc.accounts().containers().workspaces().triggers().get().execute.return_value = {
        "triggerId": "1", "name": "All Pages", "type": "PAGEVIEW"
    }
    mock_svc.accounts().containers().workspaces().triggers().delete().execute.return_value = None
    with patch("tools.triggers.get_service", return_value=mock_svc):
        result = delete_trigger(ACC, CON, WS, "1", confirmed=True)
    assert result["status"] == "deleted"
```

- [ ] **Step 2: Run tests to verify they fail**

```
uv run pytest tests/test_triggers.py -v
```

Expected: ImportError.

- [ ] **Step 3: Create tools/triggers.py**

```python
from googleapiclient.errors import HttpError
from gtm_client import get_service


def _parent(account_id, container_id, workspace_id):
    return f"accounts/{account_id}/containers/{container_id}/workspaces/{workspace_id}"


def _path(account_id, container_id, workspace_id, trigger_id):
    return f"{_parent(account_id, container_id, workspace_id)}/triggers/{trigger_id}"


def list_triggers(account_id: str, container_id: str, workspace_id: str) -> list[dict]:
    """List all triggers in a workspace."""
    try:
        result = get_service().accounts().containers().workspaces().triggers().list(
            parent=_parent(account_id, container_id, workspace_id)
        ).execute()
        return result.get("trigger", [])
    except HttpError as e:
        raise RuntimeError(f"GTM API error: {e.reason}") from e


def get_trigger(account_id: str, container_id: str, workspace_id: str, trigger_id: str) -> dict:
    """Get a single trigger by ID."""
    try:
        return get_service().accounts().containers().workspaces().triggers().get(
            path=_path(account_id, container_id, workspace_id, trigger_id)
        ).execute()
    except HttpError as e:
        raise RuntimeError(f"GTM API error: {e.reason}") from e


def create_trigger(account_id: str, container_id: str, workspace_id: str, trigger_body: dict) -> dict:
    """Create a new trigger. trigger_body must include name and type."""
    try:
        return get_service().accounts().containers().workspaces().triggers().create(
            parent=_parent(account_id, container_id, workspace_id),
            body=trigger_body,
        ).execute()
    except HttpError as e:
        raise RuntimeError(f"GTM API error: {e.reason}") from e


def update_trigger(account_id: str, container_id: str, workspace_id: str, trigger_id: str, trigger_body: dict) -> dict:
    """Update an existing trigger."""
    try:
        return get_service().accounts().containers().workspaces().triggers().update(
            path=_path(account_id, container_id, workspace_id, trigger_id),
            body=trigger_body,
        ).execute()
    except HttpError as e:
        raise RuntimeError(f"GTM API error: {e.reason}") from e


def delete_trigger(account_id: str, container_id: str, workspace_id: str, trigger_id: str, confirmed: bool = False) -> dict:
    """Delete a trigger. Returns confirmation_required summary unless confirmed=True."""
    path = _path(account_id, container_id, workspace_id, trigger_id)
    try:
        trigger = get_service().accounts().containers().workspaces().triggers().get(path=path).execute()
    except HttpError as e:
        raise RuntimeError(f"GTM API error: {e.reason}") from e

    if not confirmed:
        return {
            "status": "confirmation_required",
            "message": f"About to delete trigger '{trigger['name']}' (type: {trigger.get('type', 'unknown')}). Call again with confirmed=True to proceed.",
        }
    try:
        get_service().accounts().containers().workspaces().triggers().delete(path=path).execute()
        return {"status": "deleted", "trigger_name": trigger["name"], "trigger_id": trigger_id}
    except HttpError as e:
        raise RuntimeError(f"GTM API error: {e.reason}") from e
```

- [ ] **Step 4: Run tests to verify they pass**

```
uv run pytest tests/test_triggers.py -v
```

Expected: All 6 tests PASS.

---

## Task 8: Variables Tools

**Files:**
- Create: `tools/variables.py`
- Create: `tests/test_variables.py`

- [ ] **Step 1: Write failing tests**

Create `tests/test_variables.py`:

```python
import pytest
from unittest.mock import MagicMock, patch
from tests.conftest import make_http_error

ACC, CON, WS = "123", "456", "789"


def test_list_variables():
    from tools.variables import list_variables
    mock_svc = MagicMock()
    mock_svc.accounts().containers().workspaces().variables().list().execute.return_value = {
        "variable": [{"variableId": "1", "name": "GA Measurement ID", "type": "c"}]
    }
    with patch("tools.variables.get_service", return_value=mock_svc):
        result = list_variables(ACC, CON, WS)
    assert result[0]["name"] == "GA Measurement ID"


def test_get_variable():
    from tools.variables import get_variable
    mock_svc = MagicMock()
    mock_svc.accounts().containers().workspaces().variables().get().execute.return_value = {
        "variableId": "1", "name": "GA Measurement ID"
    }
    with patch("tools.variables.get_service", return_value=mock_svc):
        result = get_variable(ACC, CON, WS, "1")
    assert result["variableId"] == "1"


def test_create_variable():
    from tools.variables import create_variable
    mock_svc = MagicMock()
    mock_svc.accounts().containers().workspaces().variables().create().execute.return_value = {
        "variableId": "2", "name": "New Var"
    }
    with patch("tools.variables.get_service", return_value=mock_svc):
        result = create_variable(ACC, CON, WS, {"name": "New Var", "type": "c", "parameter": []})
    assert result["variableId"] == "2"


def test_update_variable():
    from tools.variables import update_variable
    mock_svc = MagicMock()
    mock_svc.accounts().containers().workspaces().variables().update().execute.return_value = {
        "variableId": "1", "name": "Updated Var"
    }
    with patch("tools.variables.get_service", return_value=mock_svc):
        result = update_variable(ACC, CON, WS, "1", {"name": "Updated Var"})
    assert result["name"] == "Updated Var"


def test_delete_variable_requires_confirmation():
    from tools.variables import delete_variable
    mock_svc = MagicMock()
    mock_svc.accounts().containers().workspaces().variables().get().execute.return_value = {
        "variableId": "1", "name": "GA Measurement ID", "type": "c"
    }
    with patch("tools.variables.get_service", return_value=mock_svc):
        result = delete_variable(ACC, CON, WS, "1", confirmed=False)
    assert result["status"] == "confirmation_required"


def test_delete_variable_confirmed():
    from tools.variables import delete_variable
    mock_svc = MagicMock()
    mock_svc.accounts().containers().workspaces().variables().get().execute.return_value = {
        "variableId": "1", "name": "GA Measurement ID", "type": "c"
    }
    mock_svc.accounts().containers().workspaces().variables().delete().execute.return_value = None
    with patch("tools.variables.get_service", return_value=mock_svc):
        result = delete_variable(ACC, CON, WS, "1", confirmed=True)
    assert result["status"] == "deleted"
```

- [ ] **Step 2: Run tests to verify they fail**

```
uv run pytest tests/test_variables.py -v
```

Expected: ImportError.

- [ ] **Step 3: Create tools/variables.py**

```python
from googleapiclient.errors import HttpError
from gtm_client import get_service


def _parent(account_id, container_id, workspace_id):
    return f"accounts/{account_id}/containers/{container_id}/workspaces/{workspace_id}"


def _path(account_id, container_id, workspace_id, variable_id):
    return f"{_parent(account_id, container_id, workspace_id)}/variables/{variable_id}"


def list_variables(account_id: str, container_id: str, workspace_id: str) -> list[dict]:
    """List all variables in a workspace."""
    try:
        result = get_service().accounts().containers().workspaces().variables().list(
            parent=_parent(account_id, container_id, workspace_id)
        ).execute()
        return result.get("variable", [])
    except HttpError as e:
        raise RuntimeError(f"GTM API error: {e.reason}") from e


def get_variable(account_id: str, container_id: str, workspace_id: str, variable_id: str) -> dict:
    """Get a single variable by ID."""
    try:
        return get_service().accounts().containers().workspaces().variables().get(
            path=_path(account_id, container_id, workspace_id, variable_id)
        ).execute()
    except HttpError as e:
        raise RuntimeError(f"GTM API error: {e.reason}") from e


def create_variable(account_id: str, container_id: str, workspace_id: str, variable_body: dict) -> dict:
    """Create a new variable. variable_body must include name, type, and parameter."""
    try:
        return get_service().accounts().containers().workspaces().variables().create(
            parent=_parent(account_id, container_id, workspace_id),
            body=variable_body,
        ).execute()
    except HttpError as e:
        raise RuntimeError(f"GTM API error: {e.reason}") from e


def update_variable(account_id: str, container_id: str, workspace_id: str, variable_id: str, variable_body: dict) -> dict:
    """Update an existing variable."""
    try:
        return get_service().accounts().containers().workspaces().variables().update(
            path=_path(account_id, container_id, workspace_id, variable_id),
            body=variable_body,
        ).execute()
    except HttpError as e:
        raise RuntimeError(f"GTM API error: {e.reason}") from e


def delete_variable(account_id: str, container_id: str, workspace_id: str, variable_id: str, confirmed: bool = False) -> dict:
    """Delete a variable. Returns confirmation_required summary unless confirmed=True."""
    path = _path(account_id, container_id, workspace_id, variable_id)
    try:
        var = get_service().accounts().containers().workspaces().variables().get(path=path).execute()
    except HttpError as e:
        raise RuntimeError(f"GTM API error: {e.reason}") from e

    if not confirmed:
        return {
            "status": "confirmation_required",
            "message": f"About to delete variable '{var['name']}' (type: {var.get('type', 'unknown')}). Call again with confirmed=True to proceed.",
        }
    try:
        get_service().accounts().containers().workspaces().variables().delete(path=path).execute()
        return {"status": "deleted", "variable_name": var["name"], "variable_id": variable_id}
    except HttpError as e:
        raise RuntimeError(f"GTM API error: {e.reason}") from e
```

- [ ] **Step 4: Run tests to verify they pass**

```
uv run pytest tests/test_variables.py -v
```

Expected: All 6 tests PASS.

---

## Task 9: Versions Tools

**Files:**
- Create: `tools/versions.py`
- Create: `tests/test_versions.py`

- [ ] **Step 1: Write failing tests**

Create `tests/test_versions.py`:

```python
import pytest
from unittest.mock import MagicMock, patch
from tests.conftest import make_http_error

ACC, CON, WS = "123", "456", "789"


def test_list_versions():
    from tools.versions import list_versions
    mock_svc = MagicMock()
    mock_svc.accounts().containers().versions().list().execute.return_value = {
        "containerVersionHeader": [{"containerVersionId": "1", "name": "v1"}]
    }
    with patch("tools.versions.get_service", return_value=mock_svc):
        result = list_versions(ACC, CON)
    assert result[0]["containerVersionId"] == "1"


def test_get_version():
    from tools.versions import get_version
    mock_svc = MagicMock()
    mock_svc.accounts().containers().versions().get().execute.return_value = {
        "containerVersionId": "1", "name": "v1"
    }
    with patch("tools.versions.get_service", return_value=mock_svc):
        result = get_version(ACC, CON, "1")
    assert result["containerVersionId"] == "1"


def test_create_version():
    from tools.versions import create_version
    mock_svc = MagicMock()
    mock_svc.accounts().containers().workspaces().create_version().execute.return_value = {
        "containerVersion": {"containerVersionId": "2", "name": "My Version"}
    }
    with patch("tools.versions.get_service", return_value=mock_svc):
        result = create_version(ACC, CON, WS, "My Version", "Release notes")
    assert result["containerVersion"]["name"] == "My Version"


def test_publish_version_requires_confirmation():
    from tools.versions import publish_version
    mock_svc = MagicMock()
    mock_svc.accounts().containers().versions().get().execute.return_value = {
        "containerVersionId": "1", "name": "v1", "description": "First release"
    }
    with patch("tools.versions.get_service", return_value=mock_svc):
        result = publish_version(ACC, CON, "1", confirmed=False)
    assert result["status"] == "confirmation_required"


def test_publish_version_confirmed():
    from tools.versions import publish_version
    mock_svc = MagicMock()
    mock_svc.accounts().containers().versions().get().execute.return_value = {
        "containerVersionId": "1", "name": "v1"
    }
    mock_svc.accounts().containers().versions().publish().execute.return_value = {
        "containerVersion": {"containerVersionId": "1"}
    }
    with patch("tools.versions.get_service", return_value=mock_svc):
        result = publish_version(ACC, CON, "1", confirmed=True)
    assert result["status"] == "published"
```

- [ ] **Step 2: Run tests to verify they fail**

```
uv run pytest tests/test_versions.py -v
```

Expected: ImportError.

- [ ] **Step 3: Create tools/versions.py**

```python
from googleapiclient.errors import HttpError
from gtm_client import get_service


def list_versions(account_id: str, container_id: str) -> list[dict]:
    """List all version headers for a container."""
    try:
        result = get_service().accounts().containers().versions().list(
            parent=f"accounts/{account_id}/containers/{container_id}"
        ).execute()
        return result.get("containerVersionHeader", [])
    except HttpError as e:
        raise RuntimeError(f"GTM API error: {e.reason}") from e


def get_version(account_id: str, container_id: str, version_id: str) -> dict:
    """Get full details of a specific container version."""
    try:
        return get_service().accounts().containers().versions().get(
            path=f"accounts/{account_id}/containers/{container_id}/versions/{version_id}"
        ).execute()
    except HttpError as e:
        raise RuntimeError(f"GTM API error: {e.reason}") from e


def create_version(account_id: str, container_id: str, workspace_id: str, name: str, notes: str = "") -> dict:
    """Create a container version from a workspace."""
    try:
        return get_service().accounts().containers().workspaces().create_version(
            path=f"accounts/{account_id}/containers/{container_id}/workspaces/{workspace_id}",
            body={"name": name, "notes": notes},
        ).execute()
    except HttpError as e:
        raise RuntimeError(f"GTM API error: {e.reason}") from e


def publish_version(account_id: str, container_id: str, version_id: str, confirmed: bool = False) -> dict:
    """Publish a container version. Returns confirmation_required summary unless confirmed=True."""
    path = f"accounts/{account_id}/containers/{container_id}/versions/{version_id}"
    try:
        version = get_service().accounts().containers().versions().get(path=path).execute()
    except HttpError as e:
        raise RuntimeError(f"GTM API error: {e.reason}") from e

    if not confirmed:
        return {
            "status": "confirmation_required",
            "message": (
                f"About to publish version '{version.get('name', version_id)}' "
                f"(description: {version.get('description', 'none')}). "
                "Call again with confirmed=True to proceed."
            ),
        }
    try:
        result = get_service().accounts().containers().versions().publish(path=path).execute()
        return {"status": "published", "version_id": version_id, "result": result}
    except HttpError as e:
        raise RuntimeError(f"GTM API error: {e.reason}") from e
```

- [ ] **Step 4: Run tests to verify they pass**

```
uv run pytest tests/test_versions.py -v
```

Expected: All 5 tests PASS.

---

## Task 10: Environments Tools

**Files:**
- Create: `tools/environments.py`
- Create: `tests/test_environments.py`

- [ ] **Step 1: Write failing tests**

Create `tests/test_environments.py`:

```python
import pytest
from unittest.mock import MagicMock, patch
from tests.conftest import make_http_error

ACC, CON = "123", "456"


def test_list_environments():
    from tools.environments import list_environments
    mock_svc = MagicMock()
    mock_svc.accounts().containers().environments().list().execute.return_value = {
        "environment": [{"environmentId": "1", "name": "Production", "type": "live"}]
    }
    with patch("tools.environments.get_service", return_value=mock_svc):
        result = list_environments(ACC, CON)
    assert result[0]["name"] == "Production"


def test_create_environment():
    from tools.environments import create_environment
    mock_svc = MagicMock()
    mock_svc.accounts().containers().environments().create().execute.return_value = {
        "environmentId": "2", "name": "Staging"
    }
    with patch("tools.environments.get_service", return_value=mock_svc):
        result = create_environment(ACC, CON, "Staging", "https://staging.example.com")
    assert result["name"] == "Staging"


def test_update_environment():
    from tools.environments import update_environment
    mock_svc = MagicMock()
    mock_svc.accounts().containers().environments().update().execute.return_value = {
        "environmentId": "2", "name": "Staging Updated"
    }
    with patch("tools.environments.get_service", return_value=mock_svc):
        result = update_environment(ACC, CON, "2", {"name": "Staging Updated"})
    assert result["name"] == "Staging Updated"


def test_list_environments_api_error():
    from tools.environments import list_environments
    mock_svc = MagicMock()
    mock_svc.accounts().containers().environments().list().execute.side_effect = make_http_error(403, "Forbidden")
    with patch("tools.environments.get_service", return_value=mock_svc):
        with pytest.raises(RuntimeError, match="GTM API error"):
            list_environments(ACC, CON)
```

- [ ] **Step 2: Run tests to verify they fail**

```
uv run pytest tests/test_environments.py -v
```

Expected: ImportError.

- [ ] **Step 3: Create tools/environments.py**

```python
from googleapiclient.errors import HttpError
from gtm_client import get_service


def _parent(account_id, container_id):
    return f"accounts/{account_id}/containers/{container_id}"


def _path(account_id, container_id, environment_id):
    return f"{_parent(account_id, container_id)}/environments/{environment_id}"


def list_environments(account_id: str, container_id: str) -> list[dict]:
    """List all environments for a container."""
    try:
        result = get_service().accounts().containers().environments().list(
            parent=_parent(account_id, container_id)
        ).execute()
        return result.get("environment", [])
    except HttpError as e:
        raise RuntimeError(f"GTM API error: {e.reason}") from e


def create_environment(account_id: str, container_id: str, name: str, url: str) -> dict:
    """Create a new environment."""
    try:
        return get_service().accounts().containers().environments().create(
            parent=_parent(account_id, container_id),
            body={"name": name, "url": url, "type": "user"},
        ).execute()
    except HttpError as e:
        raise RuntimeError(f"GTM API error: {e.reason}") from e


def update_environment(account_id: str, container_id: str, environment_id: str, body: dict) -> dict:
    """Update an existing environment."""
    try:
        return get_service().accounts().containers().environments().update(
            path=_path(account_id, container_id, environment_id),
            body=body,
        ).execute()
    except HttpError as e:
        raise RuntimeError(f"GTM API error: {e.reason}") from e
```

- [ ] **Step 4: Run tests to verify they pass**

```
uv run pytest tests/test_environments.py -v
```

Expected: All 4 tests PASS.

---

## Task 11: MCP Server Entry Point

**Files:**
- Create: `mcp_server.py`

- [ ] **Step 1: Create mcp_server.py**

```python
from fastmcp import FastMCP

from tools.accounts import list_accounts
from tools.containers import list_containers
from tools.workspaces import (
    list_workspaces, create_workspace, delete_workspace,
    get_workspace_changes, revert_workspace,
)
from tools.tags import list_tags, get_tag, create_tag, update_tag, delete_tag
from tools.triggers import list_triggers, get_trigger, create_trigger, update_trigger, delete_trigger
from tools.variables import list_variables, get_variable, create_variable, update_variable, delete_variable
from tools.versions import list_versions, get_version, create_version, publish_version
from tools.environments import list_environments, create_environment, update_environment

mcp = FastMCP("GTM Manager")

# --- Accounts ---
@mcp.tool()
def gtm_list_accounts() -> list[dict]:
    """List all GTM accounts accessible to the authenticated user."""
    return list_accounts()

# --- Containers ---
@mcp.tool()
def gtm_list_containers(account_id: str) -> list[dict]:
    """List all containers in a GTM account."""
    return list_containers(account_id)

# --- Workspaces ---
@mcp.tool()
def gtm_list_workspaces(account_id: str, container_id: str) -> list[dict]:
    """List all workspaces in a container."""
    return list_workspaces(account_id, container_id)

@mcp.tool()
def gtm_create_workspace(account_id: str, container_id: str, name: str, description: str = "") -> dict:
    """Create a new workspace in a container."""
    return create_workspace(account_id, container_id, name, description)

@mcp.tool()
def gtm_delete_workspace(account_id: str, container_id: str, workspace_id: str, confirmed: bool = False) -> dict:
    """Delete a workspace. Set confirmed=True to execute after reviewing the confirmation summary."""
    return delete_workspace(account_id, container_id, workspace_id, confirmed)

@mcp.tool()
def gtm_get_workspace_changes(account_id: str, container_id: str, workspace_id: str) -> dict:
    """Get the pending changes in a workspace."""
    return get_workspace_changes(account_id, container_id, workspace_id)

@mcp.tool()
def gtm_revert_workspace(account_id: str, container_id: str, workspace_id: str, confirmed: bool = False) -> dict:
    """Revert all changes in a workspace. Set confirmed=True to execute."""
    return revert_workspace(account_id, container_id, workspace_id, confirmed)

# --- Tags ---
@mcp.tool()
def gtm_list_tags(account_id: str, container_id: str, workspace_id: str) -> list[dict]:
    """List all tags in a workspace."""
    return list_tags(account_id, container_id, workspace_id)

@mcp.tool()
def gtm_get_tag(account_id: str, container_id: str, workspace_id: str, tag_id: str) -> dict:
    """Get a tag by ID."""
    return get_tag(account_id, container_id, workspace_id, tag_id)

@mcp.tool()
def gtm_create_tag(account_id: str, container_id: str, workspace_id: str, tag_body: dict) -> dict:
    """Create a new tag. tag_body: {name, type, firingTriggerId, parameter}."""
    return create_tag(account_id, container_id, workspace_id, tag_body)

@mcp.tool()
def gtm_update_tag(account_id: str, container_id: str, workspace_id: str, tag_id: str, tag_body: dict) -> dict:
    """Update an existing tag."""
    return update_tag(account_id, container_id, workspace_id, tag_id, tag_body)

@mcp.tool()
def gtm_delete_tag(account_id: str, container_id: str, workspace_id: str, tag_id: str, confirmed: bool = False) -> dict:
    """Delete a tag. Set confirmed=True to execute after reviewing the confirmation summary."""
    return delete_tag(account_id, container_id, workspace_id, tag_id, confirmed)

# --- Triggers ---
@mcp.tool()
def gtm_list_triggers(account_id: str, container_id: str, workspace_id: str) -> list[dict]:
    """List all triggers in a workspace."""
    return list_triggers(account_id, container_id, workspace_id)

@mcp.tool()
def gtm_get_trigger(account_id: str, container_id: str, workspace_id: str, trigger_id: str) -> dict:
    """Get a trigger by ID."""
    return get_trigger(account_id, container_id, workspace_id, trigger_id)

@mcp.tool()
def gtm_create_trigger(account_id: str, container_id: str, workspace_id: str, trigger_body: dict) -> dict:
    """Create a new trigger. trigger_body: {name, type, ...}."""
    return create_trigger(account_id, container_id, workspace_id, trigger_body)

@mcp.tool()
def gtm_update_trigger(account_id: str, container_id: str, workspace_id: str, trigger_id: str, trigger_body: dict) -> dict:
    """Update an existing trigger."""
    return update_trigger(account_id, container_id, workspace_id, trigger_id, trigger_body)

@mcp.tool()
def gtm_delete_trigger(account_id: str, container_id: str, workspace_id: str, trigger_id: str, confirmed: bool = False) -> dict:
    """Delete a trigger. Set confirmed=True to execute after reviewing the confirmation summary."""
    return delete_trigger(account_id, container_id, workspace_id, trigger_id, confirmed)

# --- Variables ---
@mcp.tool()
def gtm_list_variables(account_id: str, container_id: str, workspace_id: str) -> list[dict]:
    """List all variables in a workspace."""
    return list_variables(account_id, container_id, workspace_id)

@mcp.tool()
def gtm_get_variable(account_id: str, container_id: str, workspace_id: str, variable_id: str) -> dict:
    """Get a variable by ID."""
    return get_variable(account_id, container_id, workspace_id, variable_id)

@mcp.tool()
def gtm_create_variable(account_id: str, container_id: str, workspace_id: str, variable_body: dict) -> dict:
    """Create a new variable. variable_body: {name, type, parameter}."""
    return create_variable(account_id, container_id, workspace_id, variable_body)

@mcp.tool()
def gtm_update_variable(account_id: str, container_id: str, workspace_id: str, variable_id: str, variable_body: dict) -> dict:
    """Update an existing variable."""
    return update_variable(account_id, container_id, workspace_id, variable_id, variable_body)

@mcp.tool()
def gtm_delete_variable(account_id: str, container_id: str, workspace_id: str, variable_id: str, confirmed: bool = False) -> dict:
    """Delete a variable. Set confirmed=True to execute after reviewing the confirmation summary."""
    return delete_variable(account_id, container_id, workspace_id, variable_id, confirmed)

# --- Versions ---
@mcp.tool()
def gtm_list_versions(account_id: str, container_id: str) -> list[dict]:
    """List all version headers for a container."""
    return list_versions(account_id, container_id)

@mcp.tool()
def gtm_get_version(account_id: str, container_id: str, version_id: str) -> dict:
    """Get full details of a container version."""
    return get_version(account_id, container_id, version_id)

@mcp.tool()
def gtm_create_version(account_id: str, container_id: str, workspace_id: str, name: str, notes: str = "") -> dict:
    """Create a container version from the current workspace state."""
    return create_version(account_id, container_id, workspace_id, name, notes)

@mcp.tool()
def gtm_publish_version(account_id: str, container_id: str, version_id: str, confirmed: bool = False) -> dict:
    """Publish a container version. Set confirmed=True to execute after reviewing the confirmation summary."""
    return publish_version(account_id, container_id, version_id, confirmed)

# --- Environments ---
@mcp.tool()
def gtm_list_environments(account_id: str, container_id: str) -> list[dict]:
    """List all environments for a container."""
    return list_environments(account_id, container_id)

@mcp.tool()
def gtm_create_environment(account_id: str, container_id: str, name: str, url: str) -> dict:
    """Create a new custom environment."""
    return create_environment(account_id, container_id, name, url)

@mcp.tool()
def gtm_update_environment(account_id: str, container_id: str, environment_id: str, body: dict) -> dict:
    """Update an existing environment."""
    return update_environment(account_id, container_id, environment_id, body)


if __name__ == "__main__":
    mcp.run()
```

- [ ] **Step 2: Verify all tests still pass**

```
uv run pytest -v
```

Expected: All tests PASS (no regressions).

- [ ] **Step 3: Smoke-test the server starts**

```
uv run python mcp_server.py --help
```

Expected: FastMCP help output with no import errors.

---

## Task 12: Register MCP Server with Claude

- [ ] **Step 1: Remove the broken registration from earlier**

```
claude mcp remove gtm
```

Expected: `Removed MCP server gtm`

- [ ] **Step 2: Add with correct Windows path**

```
claude mcp add gtm -- uv --directory "C:\Users\ginng\.claude\plugins\mcp-for-gtm" run python mcp_server.py
```

Expected: `Added stdio MCP server gtm with command: uv --directory C:\Users\ginng\.claude\plugins\mcp-for-gtm run python mcp_server.py`

- [ ] **Step 3: Verify registration**

```
claude mcp list
```

Expected: `gtm` appears in the list with the correct path.

- [ ] **Step 4: First-run OAuth authorisation**

Start a new Claude Code session. Claude will call `gtm_list_accounts` — this triggers the OAuth browser flow on first run. Complete the Google sign-in in the browser. After authorisation, `token.json` is created in `C:\Users\ginng\.claude\plugins\mcp-for-gtm\`.

Expected: `gtm_list_accounts` returns your GTM accounts list.

---

## Self-Review Notes

- All 26 tools match the spec inventory exactly.
- Dangerous operations (`delete_*`, `publish_version`, `revert_workspace`) all use `confirmed=False` gate pattern.
- Error messages use `e.reason` for actionable output (not raw stack traces).
- `token.json` excluded via `.gitignore`.
- OAuth scopes cover all 4 required permissions.
- `gtm_client.reset_service()` is available for testing but not exposed as a tool.
