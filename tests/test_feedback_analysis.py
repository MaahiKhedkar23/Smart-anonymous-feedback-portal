import asyncio
import os
from types import SimpleNamespace

os.environ.setdefault("MONGO_URL", "mongodb://localhost:27017")
os.environ.setdefault("DB_NAME", "feedbackai-test")

import pytest
from fastapi import HTTPException

from backend import server


def test_fallback_analysis_classifies_positive_and_tags_topics():
    result = server._fallback_analysis("The support team was excellent and helpful", 5)

    assert result.sentiment == "Positive"
    assert "support" in result.ai_tags
    assert result.is_flagged is False


def test_fallback_analysis_prioritizes_urgent_feedback_and_flags_spam():
    result = server._fallback_analysis(
        "Urgent: this is unsafe. Buy now and click here for free money", None
    )

    assert result.sentiment == "Urgent"
    assert result.is_flagged is True
    assert "safety" in result.ai_tags


def test_fallback_analysis_uses_rating_and_constructive_keywords():
    low_rating = server._fallback_analysis("The billing process is fine", 2)
    toxic = server._fallback_analysis("You are worthless", None)

    assert low_rating.sentiment == "Constructive"
    assert "billing" in low_rating.ai_tags
    assert toxic.is_flagged is True


def test_create_feedback_persists_enriched_record_without_ai(monkeypatch):
    class FeedbackCollection:
        def __init__(self):
            self.document = None

        async def insert_one(self, document):
            self.document = document

    collection = FeedbackCollection()
    monkeypatch.setattr(server, "db", SimpleNamespace(feedback=collection))
    monkeypatch.delenv("OPENAI_API_KEY", raising=False)
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)

    record = asyncio.run(
        server.create_feedback(server.FeedbackCreate(text="Great product quality", rating=5))
    )

    assert record.receipt_code
    assert collection.document["sentiment"] == "Positive"
    assert "product quality" in collection.document["ai_tags"]
    assert collection.document["is_flagged"] is False
    assert record.model_dump() == {"receipt_code": collection.document["receipt_code"]}


def test_public_status_response_contains_no_internal_record_fields(monkeypatch):
    class FeedbackCollection:
        async def find_one(self, query, projection):
            assert projection == {"_id": 0, "status": 1, "admin_response": 1}
            return {
                "status": "reviewing",
                "admin_response": "We are looking into this.",
                "id": "internal-id",
                "text": "private text",
            }

    monkeypatch.setattr(server, "db", SimpleNamespace(feedback=FeedbackCollection()))
    result = asyncio.run(server.get_feedback_status("random-receipt"))

    public_result = server.FeedbackStatusResponse.model_validate(result)
    assert public_result.model_dump() == {
        "status": "reviewing",
        "admin_response": "We are looking into this.",
    }


def test_admin_authentication_requires_configured_matching_key(monkeypatch):
    monkeypatch.setenv("ADMIN_API_KEY", "secret-for-test")

    with pytest.raises(HTTPException) as error:
        asyncio.run(server.require_admin(x_admin_api_key=None))
    assert error.value.status_code == 401

    asyncio.run(server.require_admin(x_admin_api_key="secret-for-test"))


def test_admin_authentication_fails_closed_when_not_configured(monkeypatch):
    monkeypatch.delenv("ADMIN_API_KEY", raising=False)

    with pytest.raises(HTTPException) as error:
        asyncio.run(server.require_admin(x_admin_api_key="anything"))
    assert error.value.status_code == 503


def test_admin_feedback_routes_require_admin_dependency():
    protected_routes = {
        (route.path, method)
        for route in server.app.routes
        if route.path in {"/api/feedback", "/api/feedback/{feedback_id}"}
        for method in route.methods
        if any(dependency.call is server.require_admin for dependency in route.dependant.dependencies)
    }

    assert protected_routes == {
        ("/api/feedback", "GET"),
        ("/api/feedback/{feedback_id}", "PUT"),
        ("/api/feedback/{feedback_id}", "DELETE"),
    }


def test_admin_update_rejects_null_status_without_writing(monkeypatch):
    class FeedbackCollection:
        async def update_one(self, *_args):
            pytest.fail("A null status must not be written")

    monkeypatch.setattr(server, "db", SimpleNamespace(feedback=FeedbackCollection()))

    with pytest.raises(HTTPException) as error:
        asyncio.run(server.update_feedback("internal-id", server.FeedbackUpdate(status=None)))

    assert error.value.status_code == 422


def test_create_feedback_rejects_whitespace_only_text():
    with pytest.raises(HTTPException) as error:
        asyncio.run(server.create_feedback(server.FeedbackCreate(text="   ")))

    assert error.value.status_code == 422
