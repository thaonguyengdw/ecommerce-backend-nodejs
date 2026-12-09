'use strict'

const Logger = require('../loggers/discord.log.v2')

// các field nhạy cảm không được gửi lên Discord
const SENSITIVE_FIELDS = ['password']

// const removeSensitiveFields = (data = {}) => {
//     const safeData = { ...data }
//     SENSITIVE_FIELDS.forEach((field) => delete safeData[field])
//     return safeData
// }

const pushToLogDiscord = async (req, res, next) => {
    try {
        Logger.sendToFormatCode({
            title: `Method: ${req.method}`,
            code: req.method === 'GET' ? req.query : req.body,
            message: `${req.get('host')}${req.originalUrl}`,
        })
        return next()
    } catch (error) {
        next(error)
    }
}

module.exports = {
    pushToLogDiscord,
}
