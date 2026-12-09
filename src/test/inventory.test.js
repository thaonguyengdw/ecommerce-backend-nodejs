const redisPubSubService = require('../services/redisPubSub.service')

class InventoryServiceTest {
    constructor() {
        // Giữ lại promise để bên ngoài đợi subscribe xong rồi mới publish
        this.ready = redisPubSubService.subscribe('purchase_events', (message) => {
            console.log('Received message:', message)
            InventoryServiceTest.updateInventory(JSON.parse(message))
        })
    }
    static updateInventory({ productId, quantity }) {
        console.log(`[0001]: Updated inventory for Product ID ${productId}: Quantity ${quantity}`)
    }
}

module.exports = new InventoryServiceTest()
