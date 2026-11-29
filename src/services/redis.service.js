/* const redis = require('redis');
// const { promisify } = require('util');
const { reservationInventory } = require('../models/repositories/inventory.repo');
// const redisClient = redis.createClient();

// Promisify Redis commands
// const getAsync = promisify(redisClient.get).bind(redisClient);

// redis v4: tất cả method đều trả về Promise sẵn, KHÔNG cần promisify
const redisClient = redis.createClient({
    socket: {
        host: '127.0.0.1', // đổi thành đúng host nếu Redis chạy nơi khác (vd trong docker-compose network thì dùng tên service, vd 'redis')
        port: 6379,
    },
});

redisClient.on('error', (err) => {
    console.error('Redis Client Error:', err);
})

//Kết nối 1 lần khi app khởi động
async function connectToRedis() {
    if(!redisClient.isOpen){
        await redisClient.connect();
        console.log('Connected to Redis');
    }
}

async function performRedisOperation() {
    try {
        await connectToRedis();
        const result = await redisClient.get('someKey');
        console.log('Result from Redis:', result)
    } catch (error) {
        console.error('Error:', error.message);
    }
}


// Gọi 1 lần lúc khởi tạo module (nên gọi ở app.js/server.js thay vì đây để dễ kiểm soát thứ tự khởi động)
connectToRedis().then(performRedisOperation).catch(console.error)

const acquireLock = async (productId, quantity, cartId) => {
    const key = `lock_v2023_${productId}`;
    const retryTime = 10; // số lần thử lại
    const expireTime = 3000; //3s tạm lock

    for (let i= 0; i < retryTime; i ++) {
        // tạo 1 key, thằng nào nắm giữ được key thì được vào
        // setNX trả về boolean ở redis v4 ( true = tạo mới thành công)
        const result = await redisClient.setNX(key, expireTime);

        if(result) {
            //thao tác với inventory (kho)
            const isReservation = await reservationInventory({
                productId,
                quantity,
                cartId
            });

            if (isReservation.modifiedCount) {
                await redisClient.pExpire(key, expireTime);
                return key;
            }
            return null;
        } else {
            await new Promise((resolve) => setTimeout(resolve, 50))
        }
    }

    return null; // hết retry vẫn không lấy được lock
}

const releaseLock = async (keyLock) => {
    return await redisClient.del(keyLock);
}

module.exports = {
    acquireLock,
    releaseLock
}
 */
/* 'use strict'

const redis = require('redis')
const { promisify } = require('util')
const { reservationInventory } = require('../models/repositories/inventory.repo')

const redisClient = redis.createClient()

//PEXPIRE của Redis: đặt thời gian hết hạn (TTL) cho một key, tính bằng mili giây.
const pexpire = promisify(redisClient.pExpire).bind(redisClient)

const setnxAsync = promisify(redisClient.setNX).bind(redisClient)

//Đây là distributed lock (khoá phân tán) bằng Redis, dùng khi checkout. Khi nhiều người cùng đặt một sản phẩm,
// chỉ một request được trừ kho tại một thời điểm, để tránh bán vượt số lượng tồn (oversell).
const acquireLock = async (productId, quantity, cartId) => {
    const key = `lock_v2023_${productId}`
    const retryTimes = 10
    const expireTime = 3000 //3 seconds tam lock

    for (let i = 0; i < retryTimes; i++) {
        //Tạo 1 key lock, thằng nào giữ được vào thanh toán
        const result = await setnxAsync(key, expireTime)
        console.log(`result::`, result)
        if (result === 1) {
            //Thao tác vs inventory
            const isReservation = await reservationInventory({ productId, quantity, cartId })
            if (isReservation.modifiedCount) {
                //Giải phóng key trong vòng 3s
                await pexpire(key, expireTime)
                return key
            }
            return null
        } else {
            await new Promise((resolve) => setTimeout(resolve, 50))
        }
    }
}

//xoá key lock, nhưng chỉ khi lock đó vẫn do chính request này đang giữ
const releaseLock = async (keyLock) => {
    const delAsyncKey = promisify(redisClient.del).bind(redisClient)
    return await delAsyncKey(keyLock)
} */
'use strict'
const redis = require('redis')
const { randomUUID } = require('crypto')
const { reservationInventory } = require('../models/repositories/inventory.repo')

const redisClient = redis.createClient()
redisClient.options('error', (err) => console.error('Redis Client Error:', err))
redisClient.connect().catch(console.error)

//Đây là distributed lock (khóa phân tán) bằng Redis, dùng khi checkout.
//Khi nhiều người cùng đặt 1 sản phẩm, chỉ 1 request được trừ kho tại một thời điểm, để tránh bán vượt số lượng tồn (oversell)

const acquireLock = async (productId, quantity, cartId) => {
    const key = `lock_v2026_${productId}`
    const token = randomUUID()
    const retryTime = 10
    const expireTime = 3000

    for (let i = 0; i < retryTime; i++) {
        //SET NX PX: Tạo key + TTL trong 1 lệnh atomic
        const result = await redisClient.set(key, token, { NX: true, PX: expireTime })
        if (result === 'OK') {
            try {
                const isReservation = await reservationInventory({ productId, quantity, cartId })
                return isReservation.modifiedCount ? { key, token } : null
            } finally {
                //Luôn trả lock ngay khi xong, không đợi hết TTL
                await releaseLock({ key, token })
            }
        }
        await new Promise((resolve) => setTimeout(resolve, 50))
    }
    return null
}

//Chỉ xóa nếu lock vẫn thuộc về request của mình
const releaseLock = async ({ key, token }) => {
    return redisClient.eval(
        `if redis.call('get', KEYS[1]) == ARGV[1] then
            return redis.call('del', KEYS[1])
        else 
            return 0 
        end`,
        { keys: [key], arguments: [token] }
    )
}
module.exports = {
    acquireLock,
    releaseLock,
}
