'use strict'

const { SuccessResponse } = require('../core/success.response')
const CartService = require('../services/cart.service')

class CartController {
    /**
     * @desc add to cart for user
     * @param {int} userId
     * @param {*} res
     * @param {*} next
     * @method POST
     * @url /v1/api/cart/user
     * @return {
     * }
     */

    addToCart = async (req, res, next) => {
        console.log('req.body----------', req.body)
        new SuccessResponse({
            message: 'Create new cart successfully!',
            metadata: await CartService.addToCart(req.body),
        }).send(res)
    }

    //Update + - product
    update = async (req, res, next) => {
        new SuccessResponse({
            message: 'Update cart successfully!',
            metadata: await CartService.addToCartV2(req.body),
        }).send(res)
    }

    delete = async (req, res, next) => {
        new SuccessResponse({
            message: 'Delete cart successfully!',
            metadata: await CartService.deleteUserCart(req.body),
        }).send(res)
    }

    listToCart = async (req, res, next) => {
        new SuccessResponse({
            message: 'List cart successfully!',
            metadata: await CartService.getListUserCart(req.query),
        }).send(res)
    }
}

module.exports = new CartController()

// const CartService = require("../services/cart.service")
// const {OK,CREATED,SuccessResponse}  = require("../core/success.response")

// class CartController {

//     /**
//      * @desc add to card for user
//      * @param {int} UserId
//      * @method POST
//      * @url v1/api/cart/api/....
//      * @return {
//      * }
//      */
//     addToCart = async (req,res,next) =>
//     {
//         new SuccessResponse({
//             message:'create new success',
//             metadata: await CartService.addToCard(req.body)
//         }).send(res)
//     }

//     // update + - sp
//     update = async (req,res,next) =>{
//         //
//         new SuccessResponse({
//             message:'create new success',
//             metadata:await CartService.addToCardV2(req.body)
//         }).send(res)
//     }

//     delete = async (req,res,next) =>{
//         //
//         new SuccessResponse({
//             message:'delete new success',
//             metadata:await CartService.deleteUserCart(req.body)
//         }).send(res)
//     }

//     list = async (req,res,next) =>{
//         //
//         new SuccessResponse({
//             message:'get list cart success',
//             metadata:await CartService.getListUserCart(req.query)
//         }).send(res)
//     }
// }

// module.exports = new CartController()
