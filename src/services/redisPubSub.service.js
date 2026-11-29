/* const Redis =require("redis")

class RedisPubSubService {
    constructor(){
        this.subscriber = Redis.createClient()
        this.publisher = Redis.createClient()

    }
    publish(channel,message){
        this.publisher.connect();
        return new Promise( (resovel,reject)=>{
            this.publisher.publish(channel,message,(err,reply)=>{
                if(err){
                    reject(err)
                }else{
                    resovel(reply)
                }
            })
        })
    }
    subscribe(channel,callback){
        this.subscriber.connect();
        this.subscriber.subscribe(channel)
        this.subscriber.on('message',(subscribeChannel,message)=>{
            if(channel===subscribeChannel)
            {
                callback(channel,message)
            }
        })
    }
}

module.exports = new RedisPubSubService() */

const Redis = require("redis");
const { subscribe } = require("../routes");

class RedisPubSubService {
    constructor() {
        // Tạo client publisher - dùng để gửi publish message vào channel.
        // connectTimeout: 100000 nghĩa là cho phép tối đa 10 giây để thiết lập kết nối TCP tới Redis, thay vì dùng timeout mặc định (thường ngắn hơn) - tăng lên để tránh bị timeout sớm nếu Redis phản hồi chậm.
        this.publisher = Redis.createClient({
            socket: { connectTimeout: 10000 }
        })
        // Vì node-redis bắt buộc phải dùng 2 client TCP riêng biệt cho publish và subscribe (không thể dùng chung 1 kết nối để vừa gửi vừa nghe) 
        // => Tạo client subcriber bằng cách duplicate() từ publisher. thay vì gọi Redis.createClient() riêng lần nữa, kế thừa toàn bộ config (host, port, connectTimeout...) từ client gốc
        this.subscriber = this.publisher.duplicate();
        
        //Theo cơ chế của Node.js: nếu 1 EventEmitter bắn event 'error' mà không có ai .on('error', ...) lắng nghe, Node sẽ tự động throw exception và crash toàn bộ process.
        //Đây là phần quan trọng nhất để fix lỗi crash, mỗi client Redis là 1 EventEmitter - khi có sự cố (mất kết nối, timeout, server đóng ...), nó tự động bắn ra event 'error'
        this.publisher.on('error', (err) => console.error('Redis Publisher Error:', err));
        this.subscriber.on('error', (err) => console.error("Redis Subcriber Error:", err))

        //Biến cờ để theo dõi trạng thái đã kết nối hay chưa
        this.isConnected = false;
    }

    async connect() {
        /* chỉ kết nối nếu chưa từng kết nối — tránh lỗi Socket already opened nếu publish()/subscribe() được gọi nhiều lần (client v4 sẽ throw lỗi nếu gọi .connect() khi đã connect rồi). 
         */
        if(!this.isConnected) {
            // Promise.all([...]): kết nối publisher và subscriber song song (cùng lúc) thay vì tuần tự, giúp nhanh hơn.
            // await: đảm bảo hàm connect() chỉ trả về resolve khi cả 2 client(pub/sub) đã kết nối thành công. Nếu 1 trong 2 bị lỗi/timeout, Promise.all sẽ reject, và vì là hàm async, lỗi đó sẽ tự động trở thành rejected Promise 
            // trả về từ hàm connect -> nghĩa là ai gọi connect() đều có thể .catch() được, không còn "rơi tự do" ra ngoài gây crash nữa.
            await Promise.all([
                this.publisher.connect(),
                this.subscriber.connect(),
            ])
            // Đánh dấu đã kết nối xong
            this.isConnected = true;
        }
    }

    async publish(channel, message) {
        //Gọi connect để đảm bảo kết nối đã sẵn sàng trước khi publish (nếu chưa connect thì tự connect; nếu đã connect thì bỏ qua nhờ cờ isConnected).
        await this.connect();

        //Ở node-redis v4, hàm publish() tự trả về Promise sẵn, không cần callback (err, reply) như code cũ (dùng call kiểu v3 nên KHÔNG BAO GIỜ CHẠY - đây cũng là 1 lỗi ẩn khác trong bản gốc, khiến publish() bị treo vĩnh viễn dù không crash).
        //Trả kết quả - số lượng subcriber đã nhận được message về cho nơi gọi publish().
        return await this.publisher.publish(channel, message)
    }

    async subscribe(channel, callback) {
        await this.connect;
        //Ở v4, listener(callback) được truyền làm tham số thứ 2 của subcribe(), khác hoàn toàn với v3 - dùng subcriber.subcribe(channel) rồi lắng nghe qua 'message' riêng - cú pháp này không hoạt động ở v4, callback sẽ không bao giờ được gọi
        await this.subscriber.subscribe(channel, (message, subscribeChannel) => {
            callback(subscribeChannel, message);
        })
    }
}

module.exports = new RedisPubSubService();