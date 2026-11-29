/* const AccessService = require("../services/access.service");
const {OK,CREATED,SuccessResponse}  = require("../core/success.response")
class AccessController {

    handlerRefreshToken = async (req,res,next)=>{
        new SuccessResponse({
            message:'Get token success',
            metadata: await AccessService.handlerRefreshTokenV2({
                keyStore:req.keyStore,
                refreshToken:req.refreshToken,
                user:req.user
            })
        }).send(res)
    }

    logout = async (req,res,next)=>{
        new SuccessResponse({
            message:'Logout success',
            metadata: await AccessService.logout(req.keyStore)
        }).send(res)
    }

    login = async (req,res,next)=>{
        new SuccessResponse({
            metadata: await AccessService.login(req.body)
        }).send(res)
    }
    signUp = async (req,res,next)=>{

        new CREATED({
            message:'Registed',
            metadata :await AccessService.signUp(req.body)
        }).send(res)
 
    }
}

module.exports= new AccessController(); */

'use strict'
const { CREATED, SuccessResponse } = require("../core/success.response")
const AccessService = require("../services/access.service")

class AccessController {

    // handlerRefreshToken = async (req, res, next) => {
    //     new SuccessResponse({
    //         message: 'Get token success',
    //         metadata: await AccessService.handlerRefreshToken( req.body.refreshToken)
    //     }).send(res)
    // }

    //v2 fixed, no need accessToken
    handlerRefreshToken = async (req, res, next) => {
        console.log('reqqqqq-1', req.refreshToken)
        console.log('reqqqqq-2', req.user)
        console.log('reqqqqq-3', req.keyStore)

        new SuccessResponse({
            message: 'Get token success',
            metadata: await AccessService.handlerRefreshTokenV2({
                refreshToken: req.refreshToken,
                user: req.user,
                keyStore: req.keyStore

            })
        }).send(res)
    }

    logout = async (req, res, next) => {
        console.log('req.keyStore', req.keyStore)
        new SuccessResponse({
            message: "Logout success!",
            metadata: await AccessService.logout(req.keyStore)
        }).send(res)
    }

    login = async (req, res, next) => {
        new SuccessResponse({
            metadata: await AccessService.login(req.body)
        }).send(res)
    }

    signUp = async (req, res, next) => {
            console.log(`[P]::signup::`, req.body)
            // return res.status(201).json(await AccessService.signUp(req.body))
            new CREATED({
                message: 'Registerted OK',
                metadata: await AccessService.signUp(req.body),
                options: {
                    limit: 10
                }
            }).send(res)
    }
}

module.exports = new AccessController()