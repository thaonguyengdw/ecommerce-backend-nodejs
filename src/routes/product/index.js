// const express =require('express')
// const ProductController =require('../../controller/product.controller')
// const route= express.Router();
// const asyncHandler = require('../../helpers/asyncHandler');
// const { authenticationV2 } = require('../../auth/authUtils');

// route.get('/search/:keySearch',asyncHandler(ProductController.getListSearchProduct))
// route.get('',asyncHandler(ProductController.findAllProducts))
// route.get('/:product_id',asyncHandler(ProductController.findProduct))

// //authentication///
// route.use(authenticationV2)
// ///////////
// route.post('',asyncHandler(ProductController.createProduct))
// route.patch('/:productId',asyncHandler(ProductController.updateProduct))

// route.post('/publish/:id',asyncHandler(ProductController.publishProductbyShop))
// route.post('/unpublish/:id',asyncHandler(ProductController.unpublishProductbyShop))


// // QUERY //
// /**
//  * Đây là get all product for shop không phải user chưa đăng ký nên phải thông qua bước authentication để verify token
//  */
// route.get('/draf/all',asyncHandler(ProductController.getAllDrafForShop))
// route.get('/published/all',asyncHandler(ProductController.getAllPublishForShop))

// module.exports=route

'use strict'

const express = require('express')
const productController = require('../../controller/product.controller')
const router = express.Router()
const { asyncHandler } = require('../../helpers/asyncHandler')
const { authenticationV2 } = require('../../auth/authUtils')


router.get('/search/:keySearch', asyncHandler(productController.getListSearchProduct))
router.get('', asyncHandler(productController.findAllProducts))
router.get('/:product_id', asyncHandler(productController.findProduct))

//authentication
router.use(authenticationV2)

/////////////////////////////////////////////
router.post('', asyncHandler(productController.createProduct))
router.patch('/:productId', asyncHandler(productController.updateProduct))
router.post('/publish/:id', asyncHandler(productController.publishProductByShop))
router.post('/unpublish/:id', asyncHandler(productController.unPublishProductByShop))


// QUERY //
router.get('/drafts/all', asyncHandler(productController.getAllDraftsForShop))
router.get('/published/all', asyncHandler(productController.getAllPublishForShop))

module.exports = router