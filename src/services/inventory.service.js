const { BadRequest } = require('../core/error.response')
const { inventory } = require('../models/inventory.model')
const { order } = require('../models/order.model')
const { getProductById } = require('../models/repositories/product.repo')

class InventoryService {
    static async addStocktoInvetory({ stock, productId, shopId, location = '91 Nguyen Hue, HCM' }) {
        const product = await getProductById(productId)
        if (!product) throw new BadRequest('The product doesnot exists!!!')

        const query = { inven_shopId: shopId, inven_productId: productId },
            updateSet = {
                $inc: {
                    inven_stock: stock,
                },
                $set: {
                    inven_location: location,
                },
            },
            options = { upsert: true, new: true }

        return await inventory.findOneAndUpdate(query, updateSet, options)
    }
}

module.exports = InventoryService
