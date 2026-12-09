/* const express = require('express');

const router = express.routerr();
const { apiKey, permission } = require('../auth/checkAuth');
const {pushTologDiscord} = require('../middlewares')
// add log to discord routerr
router.use(pushTologDiscord)
//check APi
debugger
router.use(apiKey) //=> trỏ tới middleware (auth)
//check permission
router.use(permission('0000'))

router.use('/v1/api/checkout', require('./checkout/index'))
router.use('/v1/api/discount', require('./discount/index'))
router.use('/v1/api/cart', require('./cart/index'))
router.use('/v1/api/product', require('./product/index'))
router.use('/v1/api/comment', require('./comment/index'))

router.use('/v1/api', require('./access/index'))

//check permission

module.exports = router */

'use strict'

/* const express = require('express')
const routerr = express.routerr()

routerr.get('/', (req, res, next) => {
    return res.status(200).json({
        message: 'Welcom Fantipjs'
    })
})

module.exports = routerr */

'use strict'

const express = require('express')
const accessController = require('../controller/access.controller')
const { apiKey, permission } = require('../auth/checkAuth')
const router = express.Router()
const { pushToLogDiscord } = require('../middlewares/index')
//add log to discord
router.use(pushToLogDiscord)
//check apiKey
router.use(apiKey)

//check permission
router.use(permission('0000'))

router.use('/v1/api/checkout', require('./checkout'))
router.use('/v1/api/discount', require('./discount'))
router.use('/v1/api/product', require('./product'))
router.use('/v1/api/cart', require('./cart'))

// signUp
router.use('/v1/api', require('./access'))
// router.post('/shop/signup', asyncHandler(accessController.signUp))
// router.post("/shop/signin", asyncHandler(accessController.login));
// //authentication///
// // router.use(authenticationV2)
// /////
// router.post("/shop/logout", asyncHandler(accessController.logout));
// router.post(
//   "/shop/handlerRefreshToken",
//   asyncHandler(accessController.handlerRefreshToken),
// );

module.exports = router
