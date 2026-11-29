'use strict'

const { NotFoundError, BadRequestError } = require('../core/error.response')
/*
    Key feature of Cart Service
    - Add product to cart [User]
    - Reduce product quantity by one [User]
    - Increase product quantity by one [User]
    - Get cart [User]
    - Delete cart [User]
    - Delete cart item [User]
 */

const { cart } = require('../models/cart.model')
const { findOneAndUpdate, findOneAndDelete } = require('../models/keytoken.model')
const { getProductById } = require('../models/repositories/product.repo')
const { options } = require('../routes')

class CartService {
    //START REPO CART
    static async createUserCart({ userId, product }) {
        // Bước 1: Tìm cart của user
        const query = { cart_userId: userId, cart_state: 'active' },
            //Bước 2a: chưa có thì tạo cart, thêm product p1
            // Bước 2b: có cart rồi thì nếu thêm product là p1 vào -> ko thêm vì $addToSet check p1 {} trùng trong cart (trùng mọi field của {}), nếu thêm product là p2 vào -> [p1, p2]
            updateOrInsert = {
                $addToSet: {
                    cart_products: product,
                },
            },
            options = { upsert: true, new: true }

        return await cart.findOneAndUpdate(query, updateOrInsert, options)
    }

    static async updateUserCartItem({ userId, product }) {
        const { productId, quantity, price, name } = product
        console.log('12345', { productId, quantity, price, name })
        /* Nếu default body truyền đủ các fields
            updateSet = {
                $set: {
                    'cart_products.$.price': price,
                    'cart_products?.$.name': name,
                },
                $inc: {
                    'cart_products.$.quantity': quantity,
                },
            }*/

        //Chỉ thêm field nào có truyền vào body

        const query = {
            cart_userId: userId,
            'cart_products.productId': productId,
            cart_state: 'active',
        }

        const $set = {}
        if (price !== undefined) $set['cart_products.$.price'] = price
        if (name !== undefined) $set['cart_products.$.name'] = name

        //Chỉ update item đã có trong cart -> bỏ upsert
        const options = { new: true }

        const updateSet = {}
        //Check $set đã có giá trị nào được gán chưa
        if (Object.keys($set).length) updateSet.$set = $set

        console.log('updateUserCartItem-updateSet-1', updateSet)

        if (quantity !== undefined) updateSet.$inc = { 'cart_products.$.quantity': quantity }
        console.log('updateUserCartItem-updateSet-2', updateSet)

        const updatedCartItem = await cart.findOneAndUpdate(query, updateSet, options)
        return updatedCartItem
    }
    /// END REPO CART ///

    static async addToCart({ userId, product = {} }) {
        console.log('addToCart -{ userId, product = {} }', { userId, product })
        //Check xem cart có tồn tại không?
        const userCart = await cart.findOne({ cart_userId: userId })

        //Nếu chưa có cart
        if (!userCart) {
            //Create cart for user
            return await CartService.createUserCart({ userId, product })
        }

        console.log('addToCart - userCart', userCart)

        //Nếu có cart rồi nhưng chưa có sản phẩm
        if (!userCart.cart_products.length) {
            userCart.cart_products = [product]
            return await userCart.save()
        }

        //Nếu vừa có cart, vừa có sản phẩm product -> update quantity
        return await CartService.updateUserCartQuantity({ userId, product })
    }

    //Update cart
    /*
        shop_order_ids: [
            {
                shopId,
                item_products: [
                    {
                        quantity,
                        price,
                        shopId,
                        old_quantity
                        productId
                    }
                ]
            }
        ]
     */
    static async addToCartV2({ userId, shop_order_ids }) {
        const { productId, old_quantity, quantity, price, name } =
            shop_order_ids?.[0]?.item_products?.[0]

        if (!productId) throw BadRequestError(`Missing productId`)

        //Có quantity thì bắt buộc phải có olđ_quantity
        if (quantity !== undefined && old_quantity === undefined) {
            throw new BadRequestError(`Missing old_quantity`)
        }
        //Check product exist or not
        const foundProduct = await getProductById(productId)

        if (!foundProduct) throw new NotFoundError(`Product does not exist`)

        //Compare
        if (foundProduct.product_shop.toString() !== shop_order_ids[0]?.shopId) {
            throw new NotFoundError(`Product do not belong to the shop`)
        }

        if (quantity === 0) {
            //Delete
            return await deleteUserCart({ userId, productId })
        }

        return await CartService.updateUserCartItem({
            userId,
            product: {
                productId,
                quantity: quantity !== undeifined ? quantity - old_quantity : undefined,
                price: price,
                name: name,
            },
        })
    }

    static async deleteUserCart({ userId, productId }) {
        const query = { cart_userId: userId, cart_state: 'active' },
            updateSet = {
                $pull: {
                    cart_products: {
                        productId,
                    },
                },
            }

        const deleteCart = await cart.findOneAndUpdate(query, updateSet)
        return deleteCart
    }

    static async getListUserCart({ userId }) {
        return await cart
            .findOne({
                cart_userId: +userId, //ép kiểu giá trị sang Number
            })
            .lean()
    }
}

module.exports = CartService

/* const { cart } = require("../models/cart.model");
const {
    BadRequest,
    NotFoundError
} = require('../core/error.response');
const { getProductByid } = require("../models/repositories/product.repo");

class CartService {
    

    /// START REPO CART ///
    static async createUserCart({userId,product})
    {
        const query ={cart_userId:userId,cart_state:'active'},
        updateOrInsert ={
            $addToSet:{
                cart_products:product
            }
        },options = {upsert:true,new:true}
        return await cart.findOneAndUpdate(query,updateOrInsert,options)
    }

    static async updateUserCartQuantity({userId,product})
    {
        const {productId,quantity} = product
        const query = {
            cart_userId:userId,
            'cart_products.productId':productId,
            cart_state:'active'
        },updateSet = {
            $inc:{
                'cart_product.$.quantity':quantity
            }
        },options = {upsert:true,new:true}
        return await cart.findOneAndUpdate(query,updateOrInsert,options)
    }
    /// END REPO CART ///
    static async addToCard({userId,product={}})
    {
        // check cart tồn tại hay không 
        const userCart = await cart.findOne({
            cart_userId:userId
        })
        if(!userCart)
        {
            //create new card
            return await CartService.createUserCart({userId,product})

        }

        // neu co gio hang roi nhung chua co san pham

        if(!userCart.cart_products.length)
        {
            userCart.cart_products = [product]
            return await userCart.save()
        }

        // neu gio hang nay ton tai va khac rong thi update quantity 
        return await CartService.updateUserCartQuantity({userId,product})
    }


    static async addToCardV2({userId,product={} })
    {
        const {productId,quantity,old_quantity} = shop_order_ids[0]?.item_products[0]
        // check product
        const foundProduct = await getProductByid(productId)
        if(!foundProduct) throw new NotFoundError("Product not exists")

        // compare 
        if(foundProduct.product_shop.toString()!= shop_order_ids[0]?.shopId) {
            throw new NotFoundError("Product not exists")
        }
        
        if(quantity===0)
        {
            // deleted

        }

        return await CartService.updateUserCartQuantity({
            userId,
            product:{
                productId,
                quantity:quantity-old_quantity
            }
        })
    }

    static async deleteUserCart({userId,productId})
    {
        const query = { cart_userId:userId,cart_state:'active'},
        updateSet ={
            $pull:{
                cart_products :{
                    productId
                }
            }
        }
        const deleteCart = await cart.updateOne(query,updateSet)
        return deleteCart
    }

    static async getListUserCart({userId})
    {
        return await cart.findOne({
            cart_userId:+userId
        }).lean()
    }
}

module.exports= CartService */
