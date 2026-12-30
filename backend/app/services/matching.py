import re

STOP = {"the", "and", "with", "near", "lost", "found", "for", "was", "have", "from", "this"}


def words(text: str) -> set[str]:
    return {w for w in re.findall(r"\w+", text.lower()) if len(w) > 2 and w not in STOP}


def overlap(a: str, b: str) -> float:
    x, y = words(a), words(b)
    return len(x & y) / len(x | y) if x and y else 0.0


def score(a, b) -> tuple[int, dict[str, int]]:
    days = abs((a.event_date - b.event_date).days)
    reasons = {
        "category": 40 if a.category_id == b.category_id else 0,
        "keywords": round(30 * overlap(f"{a.title} {a.description}", f"{b.title} {b.description}")),
        "date": round(15 * max(0, 1 - days / 14)),
        "location": round(15 * overlap(a.location_text, b.location_text)),
    }
    return sum(reasons.values()), reasons


def find_matches(report, candidates, minimum=45, limit=10):
    results = []
    for other in candidates:
        total, reasons = score(report, other)
        if total >= minimum:
            results.append({"report": other, "score": total, "reasons": reasons})
    return sorted(results, key=lambda r: r["score"], reverse=True)[:limit]
