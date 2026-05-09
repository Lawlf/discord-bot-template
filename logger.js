const { createLogger, format, transports } = require('winston');

function formatError(err) {
    const name = err.name || 'Error';
    const message = err.message || 'Unknown error';
    const stack = err.stack || '';
    const match = stack.match(/at (.*):(\d+):\d+/);
    const location = match ? `Local: ${match[1]}:${match[2]}` : 'Local: Unknown';
    return `[ANTI-CRASH] Reject: ${message} Font: ${name}, ${location}`;
}

const createCustomLogger = (filename) => {
    return createLogger({
        level: 'info',
        format: format.combine(
            format.timestamp({ format: 'DD/MM/YYYY HH:mm:ss' }),
            format.printf(info => {
                if (info.message instanceof Error) info.message = formatError(info.message);
                return `${info.timestamp} ${info.level}: ${info.message}`;
            })
        ),
        transports: [
            new transports.Console(),
            new transports.File({ filename: `serverLogger/${filename}` })
        ]
    });
};

module.exports = {
    botStatusLogger: createCustomLogger('botStatusLogger.log'),
    commandsLogger: createCustomLogger('commandsLogger.log'),
    databaseLogger: createCustomLogger('databaseLogger.log'),
    errorLogger: createCustomLogger('errorLogger.log'),
    interactionLogger: createCustomLogger('interactionLogger.log'),
    rssLogger: createCustomLogger('rssLogger.log'),
};
