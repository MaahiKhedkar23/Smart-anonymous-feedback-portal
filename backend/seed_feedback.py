"""Seed a dedicated local demo database with representative feedback records."""

import argparse
import os
import re
from datetime import datetime, timedelta, timezone
from urllib.parse import urlparse

from pymongo import MongoClient


def validate_local_target(mongo_url: str, db_name: str) -> None:
    parsed_url = urlparse(mongo_url)
    if parsed_url.scheme != "mongodb" or parsed_url.hostname not in {
        "localhost",
        "127.0.0.1",
        "::1",
    }:
        raise ValueError("The seed script only connects to a local MongoDB server.")
    if not re.fullmatch(r"[A-Za-z0-9_-]+_demo", db_name, flags=re.IGNORECASE):
        raise ValueError("The seed database name must end with '_demo'.")


def sample_feedback() -> list[dict]:
    now = datetime.now(timezone.utc)
    examples = [
        ("The support team listened carefully and resolved my issue on the first call.", 5, "Positive", ["support", "customer service"], False, "resolved", "Thank you for sharing your experience."),
        ("I was charged twice and the refund process is still unclear.", 2, "Constructive", ["billing", "refunds"], False, "reviewing", None),
        ("The package arrived on the date shown in the tracking page.", 3, "Neutral", ["delivery", "tracking"], False, "received", None),
        ("Urgent: the exposed cable near the entrance is unsafe and needs attention today.", 1, "Urgent", ["safety", "facilities"], False, "reviewing", "The area has been secured and facilities has been notified."),
        ("The new dashboard loads quickly and the navigation is easy to understand.", 5, "Positive", ["performance", "usability"], False, "resolved", None),
        ("The instructions are confusing, especially for keyboard-only navigation.", 2, "Constructive", ["accessibility", "usability"], False, "received", None),
        ("Buy now! Click here for free money and a limited time offer.", None, "Neutral", ["spam"], True, "received", None),
        ("You are stupid and worthless; nobody should listen to you.", None, "Constructive", ["abusive language"], True, "received", None),
        ("The course materials are useful, though a few examples could use more detail.", 4, "Positive", ["learning", "course materials"], False, "resolved", "We will add more worked examples to the next revision."),
        ("The waiting area was clean and staff were polite.", 4, "Positive", ["facilities", "staff"], False, "received", None),
        ("The monthly price is higher than expected for the features included.", 2, "Constructive", ["pricing", "product"], False, "reviewing", None),
        ("The new schedule works well for our team.", None, "Neutral", ["workplace", "scheduling"], False, "received", None),
    ]

    return [
        {
            "id": f"demo-feedback-{index:03d}",
            "receipt_code": f"demo-receipt-{index:03d}",
            "text": text,
            "rating": rating,
            "sentiment": sentiment,
            "ai_tags": tags,
            "is_flagged": is_flagged,
            "status": status,
            "admin_response": admin_response,
            "created_at": (now - timedelta(days=index - 1)).isoformat(),
        }
        for index, (text, rating, sentiment, tags, is_flagged, status, admin_response)
        in enumerate(examples, start=1)
    ]


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Seed feedback into a local MongoDB database ending in '_demo'."
    )
    parser.add_argument(
        "--mongo-url",
        default=os.environ.get("SEED_MONGO_URL", "mongodb://127.0.0.1:27017"),
        help="Local MongoDB URI (default: mongodb://127.0.0.1:27017).",
    )
    parser.add_argument(
        "--db-name",
        default=os.environ.get("SEED_DB_NAME", "feedbackai_demo"),
        help="Dedicated demo database name ending in '_demo'.",
    )
    args = parser.parse_args()

    try:
        validate_local_target(args.mongo_url, args.db_name)
    except ValueError as error:
        parser.error(str(error))

    records = sample_feedback()
    inserted = 0
    with MongoClient(args.mongo_url, serverSelectionTimeoutMS=5000) as client:
        client.admin.command("ping")
        collection = client[args.db_name]["feedback"]
        for record in records:
            result = collection.update_one(
                {"id": record["id"]},
                {"$setOnInsert": record},
                upsert=True,
            )
            inserted += int(result.upserted_id is not None)

    print(
        f"Seeded {inserted} new feedback records in '{args.db_name}'; "
        f"{len(records) - inserted} demo records already existed."
    )


if __name__ == "__main__":
    main()
