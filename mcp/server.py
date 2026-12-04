from __future__ import annotations

import json
import os
import re
from pathlib import Path
from typing import Any

import httpx
from dotenv import load_dotenv
from mcp.server.mcpserver import MCPServer

ROOT = Path(__file__).resolve().parents[1]
load_dotenv(ROOT / ".env", override=False)
external_env = os.getenv("VELORA_META_ENV_FILE", "/home/pak-hakim/tools/velora-ads-mcp/.env")
load_dotenv(external_env, override=False)

BASE_URL = f"https://graph.facebook.com/{os.getenv('META_API_VERSION', 'v21.0')}"
DEFAULT_ACCOUNT = os.getenv("META_DEFAULT_AD_ACCOUNT_ID", "").strip()
ACCESS_TOKEN = os.getenv("META_ACCESS_TOKEN", "").strip()
STORE_URL = os.getenv("VELORA_STORE_URL", "https://store.ve-lora.my.id").rstrip("/")
PIXEL_ID = os.getenv("VELORA_META_PIXEL_ID", "1151176297730865").strip()

mcp = MCPServer("velora-store")


def _json(value: Any) -> str:
    return json.dumps(value, ensure_ascii=False, indent=2)


def _account_id(value: str = "") -> str:
    account = value.strip() or DEFAULT_ACCOUNT
    if not account:
        raise ValueError("META_DEFAULT_AD_ACCOUNT_ID or ad_account_id is required")
    return account if account.startswith("act_") else f"act_{account}"


def _products() -> list[dict[str, Any]]:
    source = (ROOT / "src/lib/products.ts").read_text(encoding="utf-8")
    pattern = re.compile(
        r"\{ id: '([^']+)', name: '([^']+)', eyebrow: '([^']+)', "
        r"price: (\d+), originalPrice: (\d+), type: '([^']+)', "
        r"accent: '([^']+)', mark: '([^']+)', checkoutUrl: '([^']+)' \}"
    )
    return [
        {
            "id": match.group(1),
            "name": match.group(2),
            "eyebrow": match.group(3),
            "price": int(match.group(4)),
            "originalPrice": int(match.group(5)),
            "type": match.group(6),
            "accent": match.group(7),
            "mark": match.group(8),
            "checkoutUrl": match.group(9),
            "productUrl": f"{STORE_URL}/produk/{match.group(1)}",
        }
        for match in pattern.finditer(source)
    ]


async def _meta(method: str, endpoint: str, data: dict[str, Any] | None = None) -> dict[str, Any]:
    if not ACCESS_TOKEN:
        return {"error": "META_ACCESS_TOKEN is not configured"}
    payload = {key: value for key, value in (data or {}).items() if value not in (None, "")}
    payload["access_token"] = ACCESS_TOKEN
    async with httpx.AsyncClient(timeout=30) as client:
        request_kwargs = {"params": payload} if method.upper() == "GET" else {"data": payload}
        response = await client.request(method, f"{BASE_URL}/{endpoint.lstrip('/')}", **request_kwargs)
    try:
        body = response.json()
    except ValueError:
        body = {"raw": response.text}
    return body if response.is_success else {"error": True, "status": response.status_code, "details": body}


@mcp.tool()
async def list_store_products() -> str:
    """List Velora products with product pages, checkout URLs, and prices."""
    return _json({"store": STORE_URL, "products": _products()})


@mcp.tool()
async def get_product_ad_context(product_id: str) -> str:
    """Return the product context an AI agent needs to plan a Meta ad."""
    product = next((item for item in _products() if item["id"] == product_id.strip()), None)
    if not product:
        return _json({"error": "product not found", "available_ids": [item["id"] for item in _products()]})
    return _json({"product": product, "pixel_id": PIXEL_ID, "ad_account_id": DEFAULT_ACCOUNT})


@mcp.tool()
async def create_campaign_for_product(
    product_id: str,
    campaign_name: str = "",
    objective: str = "OUTCOME_SALES",
    daily_budget: int = 0,
    ad_account_id: str = "",
) -> str:
    """Create a PAUSED Meta campaign for a Velora product; never activates it automatically."""
    product = next((item for item in _products() if item["id"] == product_id.strip()), None)
    if not product:
        return _json({"error": "product not found"})
    name = campaign_name.strip() or f"Velora | {product['name']} | Sales"
    data: dict[str, Any] = {
        "name": name,
        "objective": objective.strip() or "OUTCOME_SALES",
        "status": "PAUSED",
        "special_ad_categories": "[]",
    }
    if daily_budget > 0:
        data["daily_budget"] = str(daily_budget)
    result = await _meta("POST", f"{_account_id(ad_account_id)}/campaigns", data)
    return _json({"product": product, "campaign": result})


@mcp.tool()
async def get_meta_campaign_context(ad_account_id: str = "") -> str:
    """List campaign context for the configured Velora Meta ad account."""
    fields = "id,name,status,effective_status,objective,daily_budget,lifetime_budget,created_time,updated_time"
    result = await _meta("GET", f"{_account_id(ad_account_id)}/campaigns", {"fields": fields, "limit": 50})
    return _json(result)


if __name__ == "__main__":
    mcp.run(transport="stdio")
