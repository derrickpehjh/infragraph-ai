from __future__ import annotations

import httpx


class OllamaClient:
    def __init__(self, base_url: str, model: str = "llama3.1:8b") -> None:
        self.base_url = base_url.rstrip("/")
        self.model = model
        self._http = httpx.AsyncClient(timeout=120.0)

    async def generate(
        self, prompt: str, system: str = "", json_mode: bool = False
    ) -> str:
        payload: dict = {
            "model": self.model,
            "prompt": prompt,
            "stream": False,
        }
        if system:
            payload["system"] = system
        if json_mode:
            payload["format"] = "json"

        resp = await self._http.post(
            f"{self.base_url}/api/generate", json=payload
        )
        resp.raise_for_status()
        return resp.json().get("response", "")

    async def pull_model(self, model: str) -> None:
        async with self._http.stream(
            "POST",
            f"{self.base_url}/api/pull",
            json={"name": model},
        ) as resp:
            resp.raise_for_status()
            async for _ in resp.aiter_lines():
                pass  # consume stream until done

    async def is_healthy(self) -> bool:
        try:
            resp = await self._http.get(f"{self.base_url}/api/tags", timeout=5.0)
            return resp.status_code == 200
        except Exception:
            return False

    async def list_models(self) -> list[str]:
        resp = await self._http.get(f"{self.base_url}/api/tags")
        resp.raise_for_status()
        return [m["name"] for m in resp.json().get("models", [])]
