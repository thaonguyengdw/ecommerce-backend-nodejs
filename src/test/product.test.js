const redisPubSubService = require('../services/redisPubSub.service')

class ProductServiceTest {
    purchaseProduct(productId, quantity) {
        const order = {
            productId,
            quantity,
        }
        console.log('productId----', productId)
        // return promise để nơi gọi bắt được lỗi publish (.catch ở app.js)
        return redisPubSubService.publish('purchase_events', JSON.stringify(order))
    }
}

module.exports = new ProductServiceTest()
