'use strict'
const redis = require('redis')
const { randomUUID } = require('crypto')
const { reservationInventory } = require('../models/repositories/inventory.repo')

const redisClient = redis.createClient()
redisClient.on('error', (err) => console.error('Redis Client Error:', err))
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
