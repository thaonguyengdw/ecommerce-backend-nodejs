'use strict'

const DiscountService = require('../services/discount.service')
const { OK, CREATED, SuccessResponse } = require('../core/success.response')

class DiscountController {
    createDiscountCode = async (req, res, next) => {
        new SuccessResponse({
            message: 'Generate code successfully!',
            metadata: await DiscountService.createDiscountCode({
                ...req.body,
                shopId: req.user.userId,
            }),
        }).send(res)
    }

    getAllDiscountCodes = async (req, res, next) => {
        console.log('req.user.userId', req.user.userId)
        new SuccessResponse({
            message: 'Get all discount code by shop successfully!',
            metadata: await DiscountService.getAllDiscountCodesByShop({
                ...req.query,
                // shopId: req.user.userId,
            }),
        }).send(res)
    }

    getDiscountAmount = async (req, res, next) => {
        new SuccessResponse({
            message: 'Get discount amount by user successully!',
            metadata: await DiscountService.getDiscountAmount({
                ...req.body,
            }),
        }).send(res)
    }

    getAllDiscountCodesWithProducts = async (req, res, next) => {
        new SuccessResponse({
            message: 'Found code successfully!',
            metadata: await DiscountService.getAllDiscountCodesWithProduct({
                ...req.query,
                // shopId: req.user.userId,
            }),
        }).send(res)
    }
}

module.exports = new DiscountController()
