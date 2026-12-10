'use strict'
const Redis = require('redis')

class RedisPubSubService {
    constructor() {
        /*
        Vì sao phải tách hai kết nối? Khi một kết nối đã gửi SUBSCRIBE,
         Redis chuyển nó sang chế độ subscribe. Ở chế độ này kết nối chỉ được chạy các lệnh liên quan 
         tới subscribe (SUBSCRIBE, UNSUBSCRIBE, PSUBSCRIBE, PING...), còn PUBLISH, GET, SET đều bị từ chối.
         Vì vậy nếu chỉ có một kết nối, sau khi subscribe sẽ không publish được nữa.
        */
        // redis v4: client ở chế độ subscribe không chạy được lệnh khác
        // => publisher và subscriber phải là 2 connection riêng
        // publisher: dùng để gửi lệnh PUBLISH.
        // subscriber: dùng để gửi lệnh SUBSCRIBE rồi ngồi chờ Redis đẩy message về.
        // REDIS_URL không đặt thì redis v4 dùng mặc định redis://localhost:6379
        this.publisher = Redis.createClient({ url: process.env.REDIS_URL })

        //duplicate() tạo một client mới cùng cấu hình (cùng URL) với publisher,
        // nhưng có socket riêng. Đây không phải cùng một kết nối dùng chung.
        this.subscriber = this.publisher.duplicate()

        this.publisher.on('error', (err) => console.error('Redis Publisher Error:', err))
        this.subscriber.on('error', (err) => console.error('Redis Subscriber Error:', err))

        // redis v4 bắt buộc connect() trước khi dùng; chỉ connect 1 lần

        //connect() của redis v4 trả về một promise và chỉ resolve khi kết nối đã mở xong.
        //-> this.ready resolve khi 2 kết nối đã mở xong
        // Promise.all([...]) gộp hai promise đó lại
        this.ready = Promise.all([this.publisher.connect(), this.subscriber.connect()])
    }

    // redis v4: publish trả về Promise sẵn, không cần callback/promisify
    async publish(channel, message) {
        await this.ready
        return this.publisher.publish(channel, message)
    }

    // redis v4: callback được gọi với (message, channel) — message đứng trước
    async subscribe(channel, callback) {
        //await this.ready nghĩa là "chờ đến khi cả hai kết nối đều sẵn sàng"
        await this.ready
        //đợi Redis xác nhận SUBCRIBE
        await this.subscriber.subscribe(channel, callback)
        return channel
    }

    // đóng cả 2 kết nối khi tắt server
    async close() {
        await Promise.allSettled([this.publisher.quit(), this.subscriber.quit()])
    }
}

module.exports = new RedisPubSubService()
