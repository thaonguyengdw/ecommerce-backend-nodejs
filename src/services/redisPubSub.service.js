'use strict'
const Redis = require('redis')

class RedisPubSubService {
    constructor() {
        // redis v4: client ở chế độ subscribe không chạy được lệnh khác
        // => publisher và subscriber phải là 2 connection riêng
        this.publisher = Redis.createClient()
        this.subscriber = this.publisher.duplicate()

        this.publisher.on('error', (err) => console.error('Redis Publisher Error:', err))
        this.subscriber.on('error', (err) => console.error('Redis Subscriber Error:', err))

        // redis v4 bắt buộc connect() trước khi dùng; chỉ connect 1 lần
        this.ready = Promise.all([this.publisher.connect(), this.subscriber.connect()])
    }

    // redis v4: publish trả về Promise sẵn, không cần callback/promisify
    async publish(channel, message) {
        await this.ready
        return this.publisher.publish(channel, message)
    }

    // redis v4: callback được gọi với (message, channel) — message đứng trước
    async subscribe(channel, callback) {
        await this.ready
        await this.subscriber.subscribe(channel, callback)
    }
}

module.exports = new RedisPubSubService()
