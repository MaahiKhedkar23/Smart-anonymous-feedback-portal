import pytest

from backend.seed_feedback import sample_feedback, validate_local_target


def test_seed_data_covers_feedback_triage_variants_with_stable_ids():
    records = sample_feedback()

    assert len(records) >= 10
    assert len({record["id"] for record in records}) == len(records)
    assert {record["sentiment"] for record in records} == {
        "Positive",
        "Constructive",
        "Neutral",
        "Urgent",
    }
    assert any(record["rating"] is None for record in records)
    assert any(record["is_flagged"] for record in records)
    assert any(record["sentiment"] == "Urgent" for record in records)
    assert len({tag for record in records for tag in record["ai_tags"]}) >= 8


def test_seed_target_requires_local_host_and_demo_database():
    validate_local_target("mongodb://localhost:27017", "feedbackai_demo")

    with pytest.raises(ValueError, match="local MongoDB"):
        validate_local_target("mongodb+srv://cluster.example.net", "feedbackai_demo")
    with pytest.raises(ValueError, match="end with '_demo'"):
        validate_local_target("mongodb://127.0.0.1:27017", "production")
