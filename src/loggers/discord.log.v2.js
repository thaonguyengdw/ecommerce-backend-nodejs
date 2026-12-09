'use strict'

const { Client, GatewayIntentBits } = require('discord.js')
const { CHANNELID_DISCORD, TOKEN_DISCORD } = process.env

class LoggerService {
    constructor() {
        this.client = new Client({
            intents: [
                GatewayIntentBits.DirectMessages,
                GatewayIntentBits.Guilds,
                GatewayIntentBits.GuildMessages,
                GatewayIntentBits.MessageContent,
            ],
        })

        //add ChannelId
        this.channelId = CHANNELID_DISCORD

        this.client.once('clientReady', () => {
            console.log(`Logged in as ${this.client.user.tag}`)
        })
        this.client
            .login(TOKEN_DISCORD)
            .catch((e) => console.error(`Discord login failed: ${e.message}`))
    }

    sendToFormatCode(logData) {
        const {
            code,
            message = 'This is some additional information about the code.',
            title = 'Code Example',
        } = logData
        //Discord giới hạn des của embed tối đa 4096 kí tự
        let json = JSON.stringify(code, null, 2)
        if (json && json.length > 4000) {
            json = json.slice(0, 4000) + '\n...(truncated)'
        }
        const codeMessage = {
            content: message,
            embeds: [
                {
                    color: parseInt('00ff00', 16), // convert heximal color to integer
                    title,
                    description: '```json\n' + json + '\n```',
                },
            ],
        }
        this.sendToMessage(codeMessage)
    }

    async sendToMessage(message = 'message') {
        try {
            // cache chỉ có dữ liệu sau khi bot đăng nhập xong -> nếu chưa có thì gọi API lấy kênh
            const channel =
                this.client.channels.cache.get(this.channelId) ??
                (await this.client.channels.fetch(this.channelId))
            await channel.send(message)
        } catch (e) {
            console.error(`Discord send failed: ${e.message}`)
        }
    }
}

module.exports = new LoggerService()
