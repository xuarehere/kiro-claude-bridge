#!/usr/bin/env node
/**
 * scripts/kiro-diag.js - Read-only diagnostic CLI for Kiro-Claude-Bridge & Kiro custom agent.
 * Usage:
 *   node scripts/kiro-diag.js status [--demo]
 *   node scripts/kiro-diag.js catalog [--demo]
 *   node scripts/kiro-diag.js route <model> [--demo]
 * Never prints access tokens or modifies host configuration files.
 */

import { enableDemoMode, isDemoMode } from '../src/kiro/demo-mode.js';
import { getAuthStatus } from '../src/kiro/auth.js';
import { getNormalizedModelList } from '../src/kiro/catalog.js';
import { resolveEffectiveModel, resolveCatalogModelMeta, COMPLIANT_NAME_MAP } from '../src/proxy/model-router.js';
import { loadBridgeConfig } from '../src/config/runtime-config.js';
import { checkLegacyAutoStart, isPortFree } from '../src/proxy/port-manager.js';

const rawArgs = process.argv.slice(2);
if (rawArgs.includes('--demo')) {
  enableDemoMode();
}

const args = rawArgs.filter((arg) => arg !== '--demo');
const subcommand = args[0] || 'status';

async function main() {
  if (subcommand === 'status') {
    const auth = getAuthStatus();
    const bridgeCfg = loadBridgeConfig();
    const proxyBusy = !(await isPortFree(bridgeCfg.proxyPort));
    const webBusy = !(await isPortFree(bridgeCfg.webPort));
    const legacyAutoStart = checkLegacyAutoStart();

    const report = {
      demoMode: isDemoMode(),
      ports: {
        proxyPort: bridgeCfg.proxyPort,
        proxyInUse: Boolean(proxyBusy),
        webPort: bridgeCfg.webPort,
        webInUse: Boolean(webBusy),
      },
      auth: {
        authenticated: Boolean(auth?.authenticated),
        expired: Boolean(auth?.expired),
        provider: auth?.provider || 'unknown',
        expiresAt: auth?.expiresAt || null,
        tokenRedacted: true,
      },
      autoStart: {
        enabled: false,
        legacyArtifactDetected: Boolean(legacyAutoStart?.exists),
      },
    };
    console.log(JSON.stringify(report, null, 2));
    return;
  }

  if (subcommand === 'catalog') {
    const catalog = await getNormalizedModelList(false);
    const summary = {
      demoMode: isDemoMode(),
      isLive: Boolean(catalog.isLive),
      defaultModelId: catalog.defaultModelId,
      totalModels: catalog.models.length,
      models: catalog.models.map((m) => ({
        id: m.id,
        name: m.name,
        vendor: m.vendor || 'kiro',
        cached: Boolean(m.cached),
        effortLevels: m.effortLevels || null,
        defaultEffortLevel: m.defaultEffortLevel || null,
      })),
    };
    console.log(JSON.stringify(summary, null, 2));
    return;
  }

  if (subcommand === 'route') {
    const requestedModel = args[1] || 'claude-opus-5.5';
    const catalog = await getNormalizedModelList(false);
    const effectiveModel = resolveEffectiveModel(requestedModel, catalog);
    const meta = resolveCatalogModelMeta(catalog.models, requestedModel, effectiveModel);
    const compliantId = COMPLIANT_NAME_MAP[requestedModel.toLowerCase()] || null;

    console.log(
      JSON.stringify(
        {
          demoMode: isDemoMode(),
          requestedModel,
          compliantDesktopId: compliantId,
          effectiveWireModel: effectiveModel,
          catalogIsLive: Boolean(catalog.isLive),
          metadata: meta
            ? {
                id: meta.id,
                name: meta.name,
                effortLevels: meta.effortLevels || null,
                defaultEffortLevel: meta.defaultEffortLevel || null,
              }
            : null,
        },
        null,
        2
      )
    );
    return;
  }

  console.error(`Unknown subcommand "${subcommand}". Valid subcommands: status, catalog, route <model>`);
  process.exitCode = 1;
}

main().catch((err) => {
  console.error('[kiro-diag] Error:', err.message);
  process.exitCode = 1;
});
