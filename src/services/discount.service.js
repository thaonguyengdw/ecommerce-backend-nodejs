'use strict'
const { BadRequest, NotFoundError, BadRequestError } = require('../core/error.response')
const { discount } = require('../models/discount.model')
const { convertToObjectIdMongoDb } = require('../utils/index')
const { findAllProducts } = require('../models/repositories/product.repo')
const {
    findAllDiscountCodesUnSelect,
    checkDiscountExists,
} = require('../models/repositories/discount.repo')

/**
 * Discount service
 * 1 - Generate discount code (Shop | Admin)
 * 2 - Get all discount codes (User | Shop)
 * 3 - Get all products by discount code (User)
 * 4 - Get discount amount (User)
 * 5 - Delete discount code (Admin | Shop)
 * 6 - Cancel discount code (User)
 */
class DiscountService {
    static async createDiscountCode(payload) {
        const {
            code,
            start_date,
            end_date,
            is_active,
            shopId,
            min_order_value,
            product_ids,
            applies_to,
            name,
            description,
            type,
            value,
            max_uses,
            uses_count,
            max_uses_per_user,
            users_used,
        } = payload

        // kiem tra
        const now = new Date()

        if (new Date(start_date) >= new Date(end_date)) {
            throw new BadRequestError('Start date must be before end_date code has expried!')
        }

        if (now < new Date(start_date)) throw new BadRequestError('Discount has not started yet')

        if (now > new Date(end_date)) {
            throw new BadRequestError('Discount code has expried')
        }

        // create index for discount code
        const foundDiscount = await discount
            .findOne({
                discount_code: code,
                discount_shopId: convertToObjectIdMongoDb(shopId),
            })
            .lean()

        if (foundDiscount && foundDiscount.discount_is_active) {
            throw new BadRequestError(`Discount exists!`)
        }

        const newDiscount = await discount.create({
            discount_name: name,
            discount_description: description,
            discount_type: type,
            discount_value: value,
            discount_code: code,
            discount_start_date: new Date(start_date),
            discount_end_date: new Date(end_date),
            discount_max_uses: max_uses,
            discount_uses_count: uses_count,
            discount_users_used: users_used,
            discount_max_uses_per_user: max_uses_per_user,
            discount_min_order_value: min_order_value || 0,
            discount_shopId: shopId,
            discount_is_active: is_active,
            discount_applies_to: applies_to,
            discount_product_ids: applies_to === 'all' ? [] : product_ids,
        })

        return newDiscount
    }

    static async updateDiscountCode() {
        // ..
    }

    /**
     * get all discount codes available with products
     */
    static async getAllDiscountCodesWithProduct({ code, shopId, limit, page }) {
        //create index for discount_code
        const foundDiscount = await discount
            .findOne({
                discount_code: code,
                discount_shopId: convertToObjectIdMongoDb(shopId),
            })
            .lean()
        if (!foundDiscount || !foundDiscount.discount_is_active) {
            throw new NotFoundError(`Discount not exists!`)
        }

        const { discount_applies_to, discount_product_ids } = foundDiscount

        let products
        if (discount_applies_to === 'all') {
            //get all product
            products = await findAllProducts({
                filter: {
                    product_shop: convertToObjectIdMongoDb(shopId),
                    isPublished: true,
                },
                limit: +limit,
                page: +page,
                sort: 'ctime',
                select: ['product_name'],
            })
            console.log('products----1', products)
        }

        if (discount_applies_to === 'specific') {
            // get the product ids
            console.log('discount_product_ids', discount_product_ids)
            products = await findAllProducts({
                filter: {
                    _id: { $in: discount_product_ids },
                    isPublished: true,
                },
                limit: +limit,
                page: +page,
                sort: 'ctime',
                select: ['product_name'],
            })
            console.log('products----2', products)
        }

        return products
    }

    /**
     * get all discount code of Shops
     */

    static async getAllDiscountCodesByShop({ limit, page, shopId }) {
        console.log('shopId------', shopId)
        const discounts = await findAllDiscountCodesUnSelect({
            limit: +limit,
            page: +page,
            filter: {
                discount_shopId: convertToObjectIdMongoDb(shopId),
                discount_is_active: true,
            },
            unSelect: ['__v', 'discount_shopId'],
            model: discount,
        })

        return discounts
    }

    /* 
        Apply Discount Code
        products = [
            {
                productId,
                shopId,
                quantity,
                name,
                price
            },
            {
                productId,
                shopId,
                quantity,
                name,
                price
            }
        ]
    */

    static async getDiscountAmount({ codeId, userId, shopId, products }) {
        console.log('{ codeId, userId, shopId, products }----------------- 1234', {
            codeId,
            userId,
            shopId,
            products,
        })
        const foundDiscount = await checkDiscountExists({
            model: discount,
            filter: {
                discount_code: codeId,
                discount_shopId: convertToObjectIdMongoDb(shopId),
            },
        })

        console.log('foundDiscount-----------', foundDiscount)

        if (!foundDiscount) throw new BadRequestError(`Discount doesn't exists`)

        const {
            discount_is_active,
            discount_max_uses,
            discount_max_uses_per_user,
            discount_uses_count,
            discount_min_order_value,
            discount_users_used,
            discount_start_date,
            discount_end_date,
            discount_type,
            discount_value,
        } = foundDiscount

        // 1. Trạng thái & số lượt còn lại
        if (!discount_is_active) throw new BadRequestError(`Discount is not active`)
        if (discount_uses_count >= discount_max_uses)
            throw new BadRequestError(`Discount has run out!`)

        // 2. Thời gian hiệu lực
        const now = new Date()

        if (now < new Date(discount_start_date))
            throw new BadRequestError('Discount has not started yet')

        if (now > new Date(discount_end_date)) {
            throw new BadRequestError('Discount code has expried')
        }

        // 3. Check xem có set giá trị tối thiểu hay không?
        let totalOrder = 0
        //get total
        totalOrder = products.reduce((acc, product) => {
            return acc + product.quantity * product.price
        }, 0)

        if (discount_min_order_value > 0 && totalOrder < discount_min_order_value) {
            throw new BadRequestError(
                `Discount required a minimum order value of ${discount_min_order_value}!`
            )
        }
        //4. Kiểm tra số lần user đã dùng mã
        if (discount_max_uses_per_user > 0) {
            console.log('discount_users_used---', discount_users_used)
            const usedDiscountCount = discount_users_used.filter(
                (usedUserId) => String(usedUserId) === String(userId)
            ).length
            if (usedDiscountCount >= discount_max_uses_per_user) {
                throw new BadRequestError(`You have reached the usage limit for this discount`)
            }
        }

        /*         //Cách của thầy
        // Check xem có set giá trị tối thiểu không
        let totalOrder = 0
        if (discount_min_order_value > 0) {
            totalOrder = products.reduce((acc, product) => {
                return acc + product.quantity * product.price
            }, 0)

            console.log('totalOrder----', totalOrder)

            if (totalOrder < discount_min_order_value) {
                throw new NotFoundError(
                    `Discount require a minimum order value of $${discount_min_order_value}`
                )
            }
        }

        //Kiểm tra số lần user đã dùng mã
        if (discount_max_uses_per_user > 0) {
            const usedDiscountCount = discount_users_used.find((user) => user.userId === userId)
            if (usedDiscountCount >= discount_max_uses_per_user) {
                throw new BadRequestError(`You have reach the usage limit for this discount`)
            }
        }  */

        //5. Tính số tiền được giảm
        const amount =
            discount_type === 'fixed_amount' ? discount_value : totalOrder * (discount_value / 100)

        return {
            totalOrder,
            discount: amount,
            totalPrice: totalOrder - amount,
        }
    }

    // static async getDiscountAmount({ codeId, userId, shopId, products }) {
    //     const foundDiscount = await checkDiscountExists({
    //         model: discount,
    //         filter: {
    //             discount_code: codeId,
    //             discount_shopId: convertToObjectIdMongoDb(shopId),
    //         },
    //     })

    //     if (!foundDiscount) {
    //         throw new NotFoundError('Discount doesnt exists')
    //     }

    //     const {
    //         discount_is_active,
    //         discount_max_uses,
    //         discount_min_order_value,
    //         discount_users_used,
    //         discount_max_uses_per_user,
    //     } = foundDiscount

    //     if (!discount_is_active) throw new NotFoundError('Discount Expried!')
    //     if (!discount_max_uses) throw new NotFoundError('Discount are out!')
    //     if (
    //         new Date() < new Date(discount_start_date) ||
    //         new Date() > new Date(discount_end_date)
    //     ) {
    //         throw new NotFoundError('Discount ecode has Expried!')
    //     }
    //     // check xem co gia tri toi thieu hay khong
    //     let totalOrder = 0
    //     if (discount_min_order_value > 0) {
    //         // get total
    //         totalOrder = products.reduce((acc, product) => {
    //             return acc + product.quantity * product.price
    //         }, 0)

    //         if (totalOrder < discount_min_order_value) {
    //             throw new NotFoundError(
    //                 `discount requires a minium order value of  ${discount_min_order_value}!`
    //             )
    //         }
    //     }

    //     if (discount_max_uses_per_user > 0) {
    //         const userUsedDiscount = discount_users_used.find((user) => user.userId === userId)
    //         if (userUsedDiscount) {
    //         }
    //     }

    //     //check xem discount nay la fixed_amount
    //     const amount =
    //         discount_type === 'fixed_amount' ? discount_value : totalOrder * (discount_value / 100)

    //     return {
    //         totalOrder,
    //         discount: amount,
    //         totalPrice: totalOrder - amount,
    //     }
    // }

    static async deleteDiscountCode({ shopId, codeId }) {
        const deleted = await discount.findOne({
            discount_code: codeId,
            discount_shopId: convertToObjectIdMongoDb(shopId),
        })

        return deleted
    }

    /**
     *
     *  {cancel discount code}  
     */

    static async cancelDiscountCode({ codeId, shopId, userId }) {
        const foundDiscount = await checkDiscountExists({
            model: discount,
            filter: {
                discount_code: codeId,
                discount_shopId: convertToObjectIdMongoDb(shopId),
            },
        })

        if (!foundDiscount) throw new NotFoundError(`Discount doesn't exist`)

        const result = await discount.findOneAndUpdate(
            {
                _id: foundDiscount._id,
                discount_users_used: userId, // chỉ update nếu user đó đã thật sự dùng mã
                discount_uses_count: { $gt: 0 }, // ngăn không cho số lượt sử dụng mã xuống âm
            },
            {
                $pull: {
                    discount_users_used: userId,
                },
                $inc: {
                    discount_max_uses: +1, // -> vì user hủy nên trả lại cho discount code đó 1 lượt dùng code
                    discount_uses_count: -1,
                },
            },
            { new: true } //không có new: true mongoose sẽ trả về document trước khi update
        )

        return result
    }
    // static async cancelDiscountCode({ codeId, shopId, userId }) {
    //     const foundDiscount = await checkDiscountExists({
    //         model: discount,
    //         filter: {
    //             discount_code: codeId,
    //             discount_shopId: convertToObjectIdMongoDb(shopId),
    //         },
    //     })
    //     if (!foundDiscount) throw new NotFoundError('Discount doesnt exists')

    //     const result = await discount.findByIdAndUpdate(foundDiscount._id, {
    //         $pull: {
    //             discount_users_used: userId,
    //         },
    //         $inc: {
    //             discount_max_uses: 1,
    //             discount_uses_count: -1,
    //         },
    //     })

    //     return result
    // }
}

module.exports = DiscountService
