// Connector Registry: Decouples the diagnostic engines from the underlying data source.
import { validateConnectorBundle } from './interfaces.js?v=auto'
import { createMockProvider } from './mock-provider.js?v=auto'
import { createLocalFileProvider } from './local-file-provider.js?v=auto'
import { createExternalApiProvider, loadExternalApiSettings } from './external-api-provider.js?v=auto'

/**
 * Resolve a validated DataConnectorBundle by mode.
 * @param {'mock'|'local-file'|'external-api'} mode
 * @param {{ localData?: any, apiSettings?: any, fetchImpl?: typeof fetch }} [options]
 * @returns {import('./interfaces.js').DataConnectorBundle}
 */
export function resolveConnector(mode = 'mock', options = {}) {
  let bundle
  if (mode === 'local-file') {
    bundle = createLocalFileProvider(options.localData || {})
  } else if (mode === 'external-api') {
    bundle = createExternalApiProvider(options.apiSettings || loadExternalApiSettings(), {
      fetchImpl: options.fetchImpl,
    })
  } else {
    bundle = createMockProvider()
  }
  const check = validateConnectorBundle(bundle)
  if (!check.valid) {
    throw new Error(`Invalid DataConnectorBundle (${mode}): ${check.errors.join('; ')}`)
  }
  return bundle
}
