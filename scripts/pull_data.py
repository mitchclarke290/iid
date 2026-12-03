import json
import os
import sys
from datetime import datetime
from pathlib import Path

# Use ads-janitor venv / gads_common
sys.path.insert(0, "/Users/mitchellclarke/.openclaw/workspaces/ads-janitor/scripts")
from gads_common import build_client, gaql

CID = "3442012546"  # Auto Image
client = build_client()

print("--- 1. Account Summary & Conversion Actions ---")
ca_rows = gaql(client, """
    SELECT conversion_action.id, conversion_action.name, conversion_action.type,
           conversion_action.status, conversion_action.primary_for_goal,
           conversion_action.counting_type, conversion_action.category
    FROM conversion_action
""", customer_id=CID)
for r in ca_rows:
    ca = r.conversion_action
    print(f"CA: {ca.id} | {ca.name} | type={ca.type_.name} | status={ca.status.name} | primary={ca.primary_for_goal} | counting={ca.counting_type.name} | cat={ca.category.name}")

print("\n--- 2. Daily Metrics (Oct 10 - Nov 18, 2026) ---")
daily_rows = gaql(client, """
    SELECT segments.date, metrics.cost_micros, metrics.impressions,
           metrics.clicks, metrics.conversions, metrics.conversions_value
    FROM customer
    WHERE segments.date BETWEEN '2026-10-10' AND '2026-11-17'
    ORDER BY segments.date
""", customer_id=CID)

daily_data = []
for r in daily_rows:
    cost = r.metrics.cost_micros / 1_000_000.0
    impr = r.metrics.impressions
    clicks = r.metrics.clicks
    conv = r.metrics.conversions
    cpa = (cost / conv) if conv > 0 else 0
    ctr = (clicks / impr * 100) if impr > 0 else 0
    cpc = (cost / clicks) if clicks > 0 else 0
    daily_data.append({
        "date": str(r.segments.date),
        "cost": round(cost, 2),
        "impressions": impr,
        "clicks": clicks,
        "conversions": round(conv, 2),
        "cpa": round(cpa, 2),
        "ctr": round(ctr, 2),
        "cpc": round(cpc, 2)
    })
    print(f"{r.segments.date} | Cost: ${cost:7.2f} | Impr: {impr:5d} | Clicks: {clicks:4d} | Conv: {conv:5.1f} | CPA: ${cpa:6.2f} | CPC: ${cpc:5.2f}")

print("\n--- 3. Campaign Bidding Strategies ---")
camp_rows = gaql(client, """
    SELECT campaign.id, campaign.name, campaign.status, campaign.bidding_strategy_type,
           campaign.target_cpa.target_cpa_micros, campaign.maximize_conversions.target_cpa_micros
    FROM campaign
    WHERE campaign.status = 'ENABLED'
""", customer_id=CID)
bidding_counts = {}
for r in camp_rows:
    btype = r.campaign.bidding_strategy_type.name
    bidding_counts[btype] = bidding_counts.get(btype, 0) + 1
print("Bidding Strategy Distribution:", bidding_counts)

print("\n--- 4. Conversion Action Breakdown Daily Around Oct 25 - Nov 10 ---")
ca_daily = gaql(client, """
    SELECT segments.date, segments.conversion_action_name, metrics.conversions
    FROM customer
    WHERE segments.date BETWEEN '2026-10-25' AND '2026-11-06'
    ORDER BY segments.date
""", customer_id=CID)
by_date_ca = {}
for r in ca_daily:
    d = str(r.segments.date)
    cname = str(r.segments.conversion_action_name)
    val = r.metrics.conversions
    by_date_ca.setdefault(d, {})[cname] = val
for d in sorted(by_date_ca.keys()):
    print(f"{d}: {by_date_ca[d]}")

out_path = Path("/Users/mitchellclarke/.openclaw/workspaces/iid/runs/auto-image-oct30-data.json")
out_path.write_text(json.dumps({
    "daily": daily_data,
    "bidding_strategies": bidding_counts,
    "conversions_breakdown": by_date_ca
}, indent=2))
print(f"\nWrote full data to {out_path}")
