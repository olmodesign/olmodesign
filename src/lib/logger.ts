import pino from 'pino'

// Configuracion de Pino para OlmoDesign
// En desarrollo: formato pretty para legibilidad
// En produccion: JSON estructurado para agregadores de logs

const isDevelopment = process.env.NODE_ENV === 'development'

export const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  ...(isDevelopment && {
    transport: {
      target: 'pino-pretty',
      options: {
        colorize: true,
        translateTime: 'SYS:standard',
        ignore: 'pid,hostname',
      },
    },
  }),
})

// Helpers tipados para contexto de log consistente
export const createLogger = (context: string) => {
  return logger.child({ context })
}
