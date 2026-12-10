const redisPubSubService = require('../services/redisPubSub.service')

class InventoryServiceTest {
    constructor() {
        // Giữ lại promise để bên ngoài đợi subscribe xong rồi mới publish
        this.subscribed = redisPubSubService.subscribe('purchase_events', (message) => {
            console.log('Received message:', message)
            // message sai định dạng không được làm hỏng listener của redis client
            let order
            try {
                order = JSON.parse(message) //{ productId: 'product:001', quantity: 10 }
            } catch (err) {
                console.error('Invalid message on purchase_events:', message, err.message)
                return
            }
            InventoryServiceTest.updateInventory(order)
        })
    }
    static updateInventory({ productId, quantity }) {
        console.log(`[0001]: Updated inventory for Product ID ${productId}: Quantity ${quantity}`)
    }
}

module.exports = new InventoryServiceTest()
