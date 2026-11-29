// const JWT = require('jsonwebtoken')
// const asyncHandler = require('../helpers/asyncHandler')
// const { AuthFailureError, NotFoundError } = require('../core/error.response')
// const { findByUserId } = require('../services/KeyToken.service')

// const HEADER={
//     API_KEY:'x-api-key',
//     AUTHORIZATION:'authorization',
//     CLIENT_ID:'x-client-id',
//     REFRESHTOKEN:'x-rtoken-id'
// }
// const createTokenPair= async(payload ,publicKey,privateKey) =>{
//     try {
//         const accessToken = await JWT.sign(payload,publicKey,{
//             expiresIn:'2 days'
//         })

//         const refreshToken = await JWT.sign(payload,privateKey,{
//             expiresIn:'2 days'
//         })

//         JWT.verify(accessToken,publicKey,(err,decode)=>{
//             if(err)
//             {
//                 console.error('error verify::',err)
//             }
//             else
//             {
//                 console.log('decode verify::' ,decode)
//             }
//         })
//         return {accessToken,refreshToken}
//     } catch (error) {
//         return error
//     }
// }
// /*  ----- authentication---------
//     1- kiểm tra userId có missing ?
//     2- get accestoken
//     3- verifytoken 
//     4- check user in dbs
//     5- check keyStore with this userId
//     6 if OKall -> return next
// */
// const authentication = asyncHandler( async(req,res,next) =>{
//     const userId = req.headers[HEADER.CLIENT_ID]
//     if(!userId) throw new AuthFailureError('Invalid Request')

//     const keyStore = await findByUserId( {userId} )
//     if(!keyStore) throw new NotFoundError('Not Found keystore')

//     const accessToken = req.headers[HEADER.AUTHORIZATION]
//     if(!accessToken) throw new AuthFailureError("Invalid Request")

//     try {
//         const decodeUser = JWT.verify(accessToken,keyStore.publicKey)
//         if(userId != decodeUser.UserId) throw new AuthFailureError("Invalid UserId")
//         req.keyStore=keyStore
//         return next()

//     } catch (error) {
//         throw error
//     }
// })
// const authenticationV2 = asyncHandler( async(req,res,next) =>{
//     const userId = req.headers[HEADER.CLIENT_ID]
//     if(!userId) throw new AuthFailureError('Invalid Request')

//     const keyStore = await findByUserId( {userId} )
//     if(!keyStore) throw new NotFoundError('Not Found keystore')

//     if(req.headers[HEADER.REFRESHTOKEN])
//     {
//         try {
//             const refreshToken = req.headers[HEADER.REFRESHTOKEN]
//             const decodeUser = JWT.verify(refreshToken,keyStore.privateKey)
//             if(userId != decodeUser.UserId) throw new AuthFailureError("Invalid UserId")
//             req.keyStore=keyStore
//             req.user=decodeUser
//             req.refreshToken=refreshToken // truyen vao middle ware

//             return next()
    
//         } catch (error) {
//             throw error
//         }
//     }
//     const accessToken = req.headers[HEADER.AUTHORIZATION]
//     if(!accessToken) throw new AuthFailureError("Invalid Request")

//     try {
//         const decodeUser = JWT.verify(accessToken,keyStore.publicKey)
//         if(userId != decodeUser.UserId) throw new AuthFailureError("Invalid UserId")
//         req.keyStore=keyStore
//         return next()

//     } catch (error) {
//         throw error
//     }
// })
// const verifyJWT = async (token , keySecret) =>{
//     return await JWT.verify(token,keySecret)
// }
// module.exports={
//     createTokenPair,
//     authentication,
//     verifyJWT,
//     authenticationV2
// }

'use strict'

const JWT = require('jsonwebtoken')
const { asyncHandler } = require('../helpers/asyncHandler')
const { findByUserId } = require('../services/KeyToken.service')
const { AuthFailureError, NotFoundError } = require('../core/error.response')

const HEADER = {
    API_KEY: 'x-api-key',
    CLIENT_ID: 'x-client-id',
    AUTHORIZATION: 'authorization',
    REFRESHTOKEN: 'x-rtoken-id'
}

const createTokenPair = async( payload, publicKey, privateKey ) => {
    try {

        console.log("{ payload, publicKey, privateKey }------", { payload, publicKey, privateKey })
        // accessToken
        const accessToken = await JWT.sign( payload, publicKey, {
            expiresIn: '2 days'
        })

        const refreshToken = await JWT.sign( payload, privateKey, {
            expiresIn: '7 days'
        })

        //Verify sử dụng publish token
        JWT.verify( accessToken, publicKey, (err, decode) => {
            if(err) {
                console.error(`error verify::`, err)
            }else {
                console.log(`decode verify::`, decode)
            }
        })
        console.log("accessToken----------", accessToken)
        console.log("refreshToken----------", refreshToken)
        return { accessToken, refreshToken }
    } catch (error) {

    }
}

const authentication = asyncHandler( async (req, res, next) => {
    /*
        1 - Check userId missing?
        2 - get accessToken
        3 - verifyToken
        4 - check user id in bds
        5 - check keyStore with this userId
        6 - ok all -> return next()
     */
    //1 
    const userId = req.headers[HEADER.CLIENT_ID]
    if(!userId) throw new AuthFailureError('Invalid Request')

    //2
    const keyStore = await findByUserId( userId )
    if(!keyStore) throw new NotFoundError('Not found keyStore')

    //3 
    const accessToken = req.headers[HEADER.AUTHORIZATION]
    if(!accessToken) throw new AuthFailureError('Inalid Request')

    try {
        const decodeUser = JWT.verify( accessToken, keyStore.publicKey)
        if(userId !== decodeUser.userId) throw new AuthFailureError('Invalid UserId')
        req.keyStore = keyStore
        req.user = decodeUser //{userId, email}
        return next()
    } catch (error) {
        throw error
    }

})

const authenticationV2 = asyncHandler( async (req, res, next) => {
    /*
        1 - Check userId missing?
        2 - get accessToken
        3 - verifyToken
        4 - check user id in bds
        5 - check keyStore with this userId
        6 - ok all -> return next()
     */
    //1 
    const userId = req.headers[HEADER.CLIENT_ID]
    if(!userId) throw new AuthFailureError('Invalid Request')

    //2
    const keyStore = await findByUserId( userId )
    if(!keyStore) throw new NotFoundError('Not found keyStore')

    //3
    if(req.headers[HEADER.REFRESHTOKEN]){
        try {
            const refreshToken = req.headers[HEADER.REFRESHTOKEN]
            const decodeUser = JWT.verify(refreshToken, keyStore.privateKey)
            if(userId !== decodeUser.userId) throw new AuthFailureError('Invalid UserId')
            req.keyStore = keyStore
            req.user = decodeUser
            req.refreshToken = refreshToken
            
            return next()
        } catch (error) {
            throw error
        }
    }

    const accessToken = req.headers[HEADER.AUTHORIZATION]
    if(!accessToken) throw new AuthFailureError('Invalid Request')
    
    try {
        const decodeUser = JWT.verify(accessToken, keyStore.publicKey)
        if(userId !== decodeUser.userId) throw new AuthFailureError('Invalid UserId')
        req.keyStore = keyStore
        req.user = decodeUser
        return next()
    } catch (error) {
        throw error
    }
})

const verifyJWT = async (token, keySecret) => {
    return await JWT.verify( token, keySecret)
}

module.exports = {
    createTokenPair,
    authentication,
    authenticationV2,
    verifyJWT
}