'use strict'
const { Client, GatewayIntentBits } = require('discord.js')
//GatewayIntentBits chứa các intent tức những loại sự kiện bot đăng ký nhận từ discord
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
    ],
})

client.once('clientReady', () => {
    console.log(`Logged in as ${client.user.tag}!`)
})

client.on('messageCreate', (msg) => {
    if (msg.author.bot) return
    if (msg.content.toLowerCase() === 'hello') {
        msg.reply('Hello! How can I assist you today?').catch(console.error)
    }
})

client.login(process.env.TOKEN_DISCORD).catch((e) => console.error(e.message))
