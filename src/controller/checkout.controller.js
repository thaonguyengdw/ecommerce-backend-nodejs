'use strict'

const CheckoutService = require('../services/checkout.service')
const { SuccessResponse } = require('../core/success.response')

class CheckountController {
    checkoutReview = async (req, res, next) => {
        new SuccessResponse({
            message: 'Checkout review',
            metadata: await CheckoutService.checkoutReview(req.body),
        }).send(res)
    }

    getOrdersByUser = async (req, res, next) => {
        new SuccessResponse({
            message: 'Get order by user',
            metadata: await CheckoutService.getOrdersByUser(req.query),
        }).send(res)
    }
}

module.exports = new CheckountController()
