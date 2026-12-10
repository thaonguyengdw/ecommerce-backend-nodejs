require('dotenv').config()
const express = require('express')
const morgan = require('morgan')
const { default: helmet } = require('helmet')
const compression = require('compression')
const app = express()

// init middlewares
app.use(morgan('dev'))
//morgan("combined") for product
//morgan("common")
//morgan("short")
//morgan("tiny")
//morgan("dev") for dev
app.use(helmet())
app.use(compression()) // giảm tải
app.use(express.json())
app.use(
    express.urlencoded({
        extended: true,
    })
)
// init db
require('./dbs/init.mongodb')

//Gọi countConnect() cách 1
const { countConnect } = require('./helpers/check.connect')
countConnect()

const { checkOverload } = require('./helpers/check.connect')
checkOverload()

// init discord bot (reply "hello" in channel)
require('./loggers/discord.log')

// init routes
app.use('/', require('./routes'))

// handling error
app.use((req, res, next) => {
    const error = new Error('Not found')
    error.status = 404
    next(error)
})

app.use((error, req, res, next) => {
    const statusCode = error.status || 500
    return res.status(statusCode).json({
        status: 'error',
        code: statusCode,
        stack: error.stack,
        message: error.message || 'Internal Server Error',
    })
})

// test pub/sub redis
// Đặt cuối file: Redis chỉ bắt đầu connect sau khi các module nặng đã require xong,
// tránh event loop bị chặn quá connectTimeout (5s) gây ConnectionTimeoutError
// Chỉ publish sau khi subscribe xong, nếu không message có thể bị mất
// (Redis Pub/Sub không lưu message cho subscriber đến sau)
// Chỉ chạy khi TEST_PUBSUB=true, để production không tự subscribe/publish và mở kết nối Redis
if (process.env.TEST_PUBSUB === 'true') {
    const inventoryTest = require('./test/inventory.test')
    const productTest = require('./test/product.test')

    console.log('inventoryTest.subscribed---1', inventoryTest.subscribed)
    inventoryTest.subscribed
        .then((result) => {
            console.log(`Subscribed ${result} xong, bắt đầu publish`)
            return productTest.purchaseProduct('product:001', 10)
        })
        .catch((err) => console.error('Redis Pub/Sub test error:', err))

    // Ctrl+C: đóng 2 kết nối Redis rồi mới thoát
    process.once('SIGINT', async () => {
        await require('./services/redisPubSub.service').close()
        process.exit(0)
    })
}

module.exports = app
