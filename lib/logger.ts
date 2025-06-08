type LogLevel = "debug" | "info" | "warn" | "error"

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
}

// Determinar o nível mínimo de log com base no ambiente
const MIN_LOG_LEVEL: LogLevel = process.env.NODE_ENV === "production" ? "info" : "debug"

export const logger = {
  debug: (message: string, ...args: any[]) => {
    if (LOG_LEVELS[MIN_LOG_LEVEL] <= LOG_LEVELS.debug) {
      console.debug(`[DEBUG] ${message}`, ...args)
    }
  },

  info: (message: string, ...args: any[]) => {
    if (LOG_LEVELS[MIN_LOG_LEVEL] <= LOG_LEVELS.info) {
      console.info(`[INFO] ${message}`, ...args)
    }
  },

  warn: (message: string, ...args: any[]) => {
    if (LOG_LEVELS[MIN_LOG_LEVEL] <= LOG_LEVELS.warn) {
      console.warn(`[WARN] ${message}`, ...args)
    }
  },

  error: (message: string, ...args: any[]) => {
    if (LOG_LEVELS[MIN_LOG_LEVEL] <= LOG_LEVELS.error) {
      console.error(`[ERROR] ${message}`, ...args)
    }
  },
}
