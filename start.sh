#!/bin/bash
# ─────────────────────────────────────────────────────────────────────────────
# InfraGraph AI — One-command start + public URL
#
# Usage:
#   bash start.sh          ← ngrok static domain (default, persistent)
#   bash start.sh cf       ← Cloudflare quick tunnel (random but stable per session)
#   bash start.sh cf-named ← Cloudflare named tunnel (persistent)
#   bash start.sh lt       ← localtunnel (random URL, zero install)
#
# ngrok setup (one-time):
#   1. Set NGROK_TOKEN and NGROK_DOMAIN below
#   2. Get them from dashboard.ngrok.com → Authtokens / Domains
#
# Prerequisite:
#   - Docker Desktop running
#   - Ollama running on host:  ollama pull llama3.2
# ─────────────────────────────────────────────────────────────────────────────
set -e

MODE="${1:-ngrok}"
TUNNEL_NAME="${TUNNEL_NAME:-infragraph}"

# ── ngrok config (fill these in) ──────────────────────────────────────────────
NGROK_TOKEN="${NGROK_TOKEN:-}"          # from dashboard.ngrok.com/authtokens
NGROK_DOMAIN="${NGROK_DOMAIN:-}"        # your free static domain e.g. xyz.ngrok-free.app
# ──────────────────────────────────────────────────────────────────────────────

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  InfraGraph AI — starting"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

docker compose up -d

echo "Waiting for frontend on :3000..."
until curl -sf http://localhost:3000 > /dev/null 2>&1; do sleep 2; done
echo "✓ http://localhost:3000 is live"
echo ""

case "$MODE" in
  ngrok|*)
    if [[ -z "$NGROK_TOKEN" || -z "$NGROK_DOMAIN" ]]; then
      echo "ERROR: Set NGROK_TOKEN and NGROK_DOMAIN at the top of start.sh"
      echo "  Token:  dashboard.ngrok.com → Authtokens"
      echo "  Domain: dashboard.ngrok.com → Domains → New Domain"
      exit 1
    fi
    echo "Starting ngrok → https://$NGROK_DOMAIN"
    ngrok http 3000 --authtoken "$NGROK_TOKEN" --domain "$NGROK_DOMAIN"
    ;;
  cf-named)
    echo "Starting Cloudflare named tunnel: $TUNNEL_NAME"
    cloudflared tunnel --url http://localhost:3000 run "$TUNNEL_NAME"
    ;;
  cf)
    echo "Starting Cloudflare quick tunnel..."
    cloudflared tunnel --url http://localhost:3000
    ;;
  lt)
    echo "Starting localtunnel (random URL)..."
    echo "Password = your public IP: https://loca.lt/mytunnelpassword"
    npx localtunnel --port 3000
    ;;
esac
