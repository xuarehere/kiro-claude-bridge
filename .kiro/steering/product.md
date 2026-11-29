# Product Steering — Kiro-Claude-Bridge

- **Identity**: Zero-dependency standalone local bridge connecting signed-in Kiro IDE AI subscriptions to Anthropic Claude Desktop, Claude Code CLI, and OpenAI-compatible SDKs.
- **Language Policy**: English (`en`) is the default language across the Web Dashboard, API responses, Claude Desktop synced display labels, documentation, and Devpost assets, paired with an explicit `EN` / `中文` UI switcher and full `README.zh-CN.md` / `docs/kiro.md` Chinese companions.
- **Core UX Invariants**:
  1. Model lists are always sorted strictly A–Z by display name (`Claude Haiku 5.5`, `Claude Opus 5.5`, `Claude Sonnet 5.5`, etc.).
  2. Never silently fabricate unsupported model families; reflect Kiro's live control-plane catalog dynamically and map desktop/legacy IDs transparently via `COMPLIANT_NAME_MAP` + `resolveEffectiveModel()`.
  3. Zero OS auto-start — the bridge launches and exits strictly on explicit user command.
  4. Reversibility — every Claude Desktop / Code / CC-Switch configuration edit writes an atomic snapshot under `.backups/` and is reversible with `npm run restore`.
