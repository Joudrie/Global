// Lets Node import the app's TypeScript data files, which use extensionless
// relative imports ("./codex") the way Vite expects. Retries such imports
// with ".ts" appended, and a folder ("../i18n") as its index.ts. As in Vite,
// a file wins over a folder of the same name ("./de" is de.ts, beside de/).
import { registerHooks } from 'node:module'

registerHooks({
  resolve(specifier, context, next) {
    try {
      return next(specifier, context)
    } catch (err) {
      if (err?.code === 'ERR_MODULE_NOT_FOUND' && /^\.\.?\//.test(specifier) && !/\.\w+$/.test(specifier)) {
        return next(specifier + '.ts', context)
      }
      if (err?.code === 'ERR_UNSUPPORTED_DIR_IMPORT' && /^\.\.?\//.test(specifier)) {
        const bare = specifier.replace(/\/$/, '')
        if (!specifier.endsWith('/')) {
          try { return next(bare + '.ts', context) } catch (e) { if (e?.code !== 'ERR_MODULE_NOT_FOUND') throw e }
        }
        return next(bare + '/index.ts', context)
      }
      throw err
    }
  },
})
