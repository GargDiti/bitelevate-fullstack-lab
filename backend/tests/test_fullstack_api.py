import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"

def test_workspace_project_task_flow():
    # 1. Create Workspace
    ws_res = client.post("/api/v1/workspaces", json={"name": "Acme SaaS", "slug": "acme-saas"})
    assert ws_res.status_code == 200
    ws_id = ws_res.json()["id"]

    # 2. Create Project
    proj_res = client.post("/api/v1/projects", json={
        "name": "Mobile Redesign",
        "description": "Redesign iOS/Android apps",
        "workspace_id": ws_id
    })
    assert proj_res.status_code == 200
    proj_id = proj_res.json()["id"]

    # 3. Create Task
    task_res = client.post("/api/v1/tasks", json={
        "title": "Setup OAuth2 Flow",
        "status": "TODO",
        "project_id": proj_id
    })
    assert task_res.status_code == 200
    task_id = task_res.json()["id"]

    # 4. Update Task Status
    up_res = client.patch(f"/api/v1/tasks/{task_id}", json={"status": "IN_PROGRESS"})
    assert up_res.status_code == 200
    assert up_res.json()["status"] == "IN_PROGRESS"

def test_create_project_with_project_and_client_names():
    response = client.post("/api/v1/projects", json={
        "project_name": "Test Project 2026",
        "client_name": "ABC Technologies"
    })

    assert response.status_code == 200
    project = response.json()
    assert project["id"]
    assert project["name"] == "Test Project 2026"
    assert project["client_name"] == "ABC Technologies"

    project_list = client.get("/api/v1/projects").json()
    assert any(saved_project["id"] == project["id"] for saved_project in project_list)
