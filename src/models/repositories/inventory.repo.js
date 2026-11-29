// const { convertToObjectIdMongoDb } = require("../../utils")
// const { inventory } = require("../inventory.model")
// const {Types} =require("mongoose")

// const insertInventory = async ({
//     productId, shopId, stock, location = 'unKnow'
// }) => {
//     return await inventory.create({
//         inven_productId: productId,
//         inven_stock: stock,
//         inven_location: location,
//         inven_shopId: shopId
//     })
// }

// // dat hang thi tru di ton kho
// const reservationInventory = async ({productId,quantity,cartId})=>{
//     const query= {
//         inven_productId:convertToObjectIdMongoDb(productId),
//         inven_stock:{$gte:quantity}
//     }, updateSet = {
//         $inc:{
//             inven_stock: - quantity
//         },
//         $push:{
//             inven_reservations:{
//                 quantity,
//                 cartId,
//                 createOn:new Date()

//             }
//         }
//     }, options ={upsert:true,new:true}
//     return await inventory.updateOne(query,updateSet)
// }

// module.exports={
//     insertInventory,
//     reservationInventory
// }

const { convertToObjectIdMongoDb } = require('../../utils')
const { inventory } = require('../inventory.model')

const insertInventory = async ({ productId, shopId, stock, location = 'unKnow' }) => {
    return await inventory.create({
        inventory_productId: productId,
        inven_stock: stock,
        inven_location: location,
        inven_shopId: shopId,
    })
}

//Chỗ update hàng trong kho khi người dùng đặt hàng
const reservationInventory = async ({ productId, quantity, cartId }) => {
    const query = {
            inven_productId: convertToObjectIdMongoDb(productId),
            inven_stock: { $gte: quantity },
        },
        updateSet = {
            $inc: {
                inven_stock: -quantity, //sô lượng sp đó còn lại trong kho
            },
            $push: {
                inven_reservations: {
                    quantity,
                    cartId,
                    createOn: new Date(),
                },
            },
        },
        options = { upsert: true, new: true } //upsert: có thì sửa, chưa có thì tạo (nếu ko tìm ra product, có thể tạo bản ghi vs quantity âm)

    return await inventory.updateOne(query, updateSet)
}

module.exports = {
    insertInventory,
    reservationInventory,
}
