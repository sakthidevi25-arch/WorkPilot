import uuid


def test_report_generation_from_conversation(client):
    workspace = f"report-{uuid.uuid4()}"
    chat = client.post(
        "/api/chat",
        json={
            "message": (
                "We see HTTP 503 from GET /api/inventory with connection refused. "
                "Draft an engineering report."
            ),
            "task_mode": "incident",
            "workspace": workspace,
        },
    )
    assert chat.status_code == 200
    conversation_id = chat.json()["conversation_id"]

    report = client.post(
        "/api/reports/generate",
        json={"conversation_id": conversation_id, "title": "Inventory outage"},
    )
    assert report.status_code == 200, report.text
    data = report.json()
    assert data["demo_mode"] is True
    assert data["filename"] == "inventory-outage.md"
    assert data["markdown"].startswith("# Inventory outage")
    assert "Inventory outage" in data["title"]

    detail = client.get(f"/api/conversations/{conversation_id}").json()
    assert detail["messages"][-1]["metadata"]["report"] is True
    assert detail["messages"][-1]["task_mode"] == "reports"


def test_report_for_missing_conversation_returns_404(client):
    response = client.post(
        "/api/reports/generate", json={"conversation_id": "missing-conversation"}
    )
    assert response.status_code == 404
    assert response.json()["error"]["code"] == "not_found"
