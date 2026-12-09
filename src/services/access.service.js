// // chỉ làm viec với service và model nên viết static cho lẹ
// const shopModel = require("../models/shop.model")
// const bcrypt = require("bcrypt")
// const crypto = require("crypto")
// const keyTokenService = require("./KeyToken.service")
// const {createTokenPair, verifyJWT} = require("../auth/authUtils")
// const { getInfoData } = require("../utils")
// const { BadRequest,ConflictRequestError, AuthFailureError, ForbiddenError } = require("../core/error.response")
// const { findByEmail } = require("./shop.service")
// const { verify } = require("crypto")
// const { keys } = require("lodash")
// const RoleShop = {
//     SHOP:'SHOP',
//     WRITER:'WRITER',
//     EDITOR:'EDITOR',
//     ADMIN:'ADMIN'
// }
// class AccessService
// {


//     /*
//         check this token used?
//     */
//     static handlerRefreshToken = async(refreshToken)=>{
//         const foundToken = await keyTokenService.findByRefreshTokenUsed(refreshToken)
//         if(foundToken)
//         {
//             // decode xem nó là ai có trong hệ thống k
//             const {userId,email} = await verifyJWT(refreshToken,foundToken.privateKey)
//             console.log({userId,email})
//             await keyTokenService.deleteKeyById(userId)
//             throw new ForbiddenError('Something wrong happen !! plz relogin')

//         }
//         const holdToken = await keyTokenService.findByRefreshToken(refreshToken)
//         if(!holdToken) throw new AuthFailureError("Shop is not registed")

//         // verify token
//         const {userId,email} = await verifyJWT(refreshToken,holdToken.privateKey)
//         console.log('[2]--',{userId,email})
//         //check userid 
//         const foundShop = await findByEmail({email})
//         if(!foundShop) throw new AuthFailureError("Shop is not registed")

//         const token = await createTokenPair({UserId:foundShop._id,email},holdToken.publicKey,holdToken.privateKey)
//         await holdToken.updateOne({
//             $set:{
//                 refreshToken:token.refreshToken
//             }
//             ,$addToSet:{
//                 refreshTokenUsed:refreshToken // da dc su dung de lay token moi roi 
//             }
//         })
//         return {
//             user:{userId,email},
//             token
//         }
//     }
//     static handlerRefreshTokenV2 = async({keyStore,user,refreshToken})=>{

//         const {userId,email}=user
//         if(keyStore.refreshTokenUsed.includes(refreshToken)){
//             await keyTokenService.deleteKeyById(userId)
//             throw new ForbiddenError('Something wrong happen !! plz relogin')

//         }
//         if(keyStore.refreshToken!=refreshToken)
//         {
//             throw new AuthFailureError("Shop is not registed ")
//         }
//         const foundShop = await findByEmail({email})
//         if(!foundShop) throw new AuthFailureError("Shop is not registed")

//         const token = await createTokenPair({UserId:foundShop._id,email},keyStore.publicKey,keyStore.privateKey)
//         await keyStore.updateOne({
//             $set:{
//                 refreshToken:token.refreshToken
//             }
//             ,$addToSet:{
//                 refreshTokenUsed:refreshToken // da dc su dung de lay token moi roi 
//             }
//         })
//         return {
//             user,
//             token
//         }

        
//     }
//     static logout = async(keyStore)=>
//     {   
//         const delKey = await keyTokenService.removeKeybyId(keyStore._id)
//         console.log({delKey})
//         return delKey
//     }
//     // - check mail in dbs 
//     // - match password
//     // - create AT vs RT and save   access token vs refresh token 
//     // - generate token 
//     // - get Data return login
//     static login = async ({email,password,refreshToken=null})=>{
//         // check email 
//         const foundShop = await findByEmail({email})
//         if(!foundShop) throw new BadRequest("Error : shop not registered")
//         //match password
//         const match = bcrypt.compare(password,foundShop.password)
//         if(!match) throw new AuthFailureError("Authentication error ")
//         // create token 
//         const privateKey=crypto.randomBytes(64).toString('hex')
//         const publicKey=crypto.randomBytes(64).toString('hex')
        
//         const token = await createTokenPair({UserId:foundShop._id,email},publicKey,privateKey)
//         await keyTokenService.createKeyToken({
//             userId:foundShop._id,
//             refreshToken:token.refreshToken,
//             privateKey,publicKey
//         })        
//         return {
//             shop:getInfoData({filed:['_id','name','email'],object:foundShop}),
//             token
//         }
//     }
//     static signUp = async ({name,email,password}) =>{
//         //try {
//             // check email exists?
//             const holderShop = await shopModel.findOne({email}).lean()// lean trả về object nhanh hơn 
//             if(holderShop)
//             {
//                 throw new BadRequest('Error: Shop already registed')
//             }
//             const passwordHash = await bcrypt.hash(password,10);
//             const newShop = await shopModel.create({
//                 name,email,password:passwordHash,role:[RoleShop.SHOP]
//             })
//             if(newShop){
//                 // create privateKey , publicKey
//                 // privateKey đẩy cho người dùng k lưu trong hệ thống
//                 // publickey thì lưu trong hệ thống  
//                 // publickey dùng để verify token
//                 // giả sử hacker hack được vào hệ thống của chúng ta lấy được publickey nhưng không dùng để sign token
//                 // nó chỉ có nvu verify nên phải biết được cả 2 dạng key

//                 // const {privateKey,publicKey} = crypto.generateKeyPairSync('rsa',{
//                 //     modulusLength:4096,
//                 //     publicKeyEncoding:  {
//                 //         type:'pkcs1',
//                 //         format:'pem'
//                 //     },
//                 //     privateKeyEncoding:  {
//                 //         type:'pkcs1',
//                 //         format:'pem'
//                 //     }
//                 // })
//                 const privateKey=crypto.randomBytes(64).toString('hex')
//                 const publicKey=crypto.randomBytes(64).toString('hex')

//                 // public key cryptography standards !

//                 console.log({privateKey,publicKey}) // save collection KeyStore
//                 const keyStore = await keyTokenService.createKeyToken({
//                     userId:newShop._id,
//                     publicKey,
//                     privateKey // lưu vào hàm createKeyToken
//                 })

//                 if(!keyStore)
//                 {
//                     return {
//                         code :'xxxx',
//                         message:'keyStore error'
//                     }
//                 }
//                 //const publickeyObject = crypto.createPublicKey(publicKeyString)
//                 //create token pair 
//                 const token = await createTokenPair({UserId:newShop._id,email},publicKey,privateKey)
//                 console.log('Createtoken Success  ',token)
//                 return {
//                     code :201,
//                     metaData:{
//                         shop:getInfoData({filed:['_id','name','email'],object:newShop}),
//                         token
//                     }
//                 }
//             }
//         // } catch (error) {
//         //     return {
//         //         code: '201',
//         //         message:error.message,
//         //         status:'error'
//         //     }
//         // }
//     }
// }

// module.exports=AccessService 

'use strict'

const shopModel = require("../models/shop.model")
const KeyTokenService = require('../services/KeyToken.service')
const authUtils = require('../auth/authUtils')
const { getInfoData } = require('../utils/index')
const bcrypt = require('bcrypt')
const crypto = require('crypto')
const { BadRequestError, AuthFailureError, ForbiddenError } = require("../core/error.response")
const { findByEmail } = require("./shop.service")


const RoleShop = {
    SHOP: 'SHOP',
    WRITER: 'WRITER',
    EDITOR: 'EDITOR',
    ADMIN: 'ADMIN'
}

class AccessService {

    /*
        Check this token used?
    */

        static handlerRefreshTokenV2 = async ({ keyStore, user, refreshToken }) => {
        const { userId, email } = user

        if(keyStore.refreshTokenUsed.includes(refreshToken)){
            await KeyTokenService.deleteKeyById(userId)
            throw new ForbiddenError('Something wrong happend !! Please relogin')
        }

        if(keyStore.refreshToken !== refreshToken) throw new AuthFailureError('Shop not registerd!')

        //Check userId
        const foundShop = await findByEmail({ email })
        if(!foundShop) throw new AuthFailureError('Shop not registerd!')

        //Create 1 cap moi
        const tokens = await authUtils.createTokenPair({ userId, email }, keyStore.publicKey, keyStore.privateKey)

        //update tokens
        await keyStore.updateOne({
            $set: {
                refreshToken: tokens.refreshToken
            },
            $addToSet: {
                refreshTokenUsed: refreshToken //đã được sử dụng để lấy token mới rồi
            }
        })

        return {
            user,
            tokens
        }
    }

    static handlerRefreshToken = async (refreshToken) => {

        // Check xem token này đã được sử dụng chưa
        const foundToken = await KeyTokenService.findByRefreshTokenUsed(refreshToken)

        //Nếu có
        if(foundToken) {
            //decode xem may la thang nao
            const { userId, email } = await authUtils.verifyJWT( refreshToken, foundToken.privateKey )
            console.log({ userId, email })

            //Xóa tất cả token trong keyStore
            await KeyTokenService.deleteKeyById(userId)
            throw new ForbiddenError('Something wrong happen !! Please relogin')
        }

        //No, quá ngon
        const holderToken = await KeyTokenService.findByRefreshToken(refreshToken)
        if(!holderToken) throw new AuthFailureError('Shop not registerd 1')

        //verifyToken
        const { userId, email } = await authUtils.verifyJWT( refreshToken, holderToken.privateKey)

        //Check userId
        const foundShop = await findByEmail({ email })
        if(!foundShop) throw new AuthFailureError('Shop not registerd 2')

        //Create 1 cap moi
        const tokens = await authUtils.createTokenPair({ userId, email }, holderToken.publicKey, holderToken.privateKey)

        //update tokens
        await holderToken.updateOne({
            $set: {
                refreshToken: tokens.refreshToken
            },
            $addToSet: {
                refreshTokenUsed: refreshToken //đã được sử dụng để lấy token mới rồi
            }
        })

        return {
            user: { userId, email },
            tokens
        }
    }

    static logout = async( keyStore ) => {
        console.log("keyStore", keyStore._id)
        const delKey = await KeyTokenService.removeKeyById(keyStore._id)
        console.log({ delKey })
        return delKey
    }
    /*
        1 - check email in dbs
        2 - match password
        3 - create AT vs RT and save
        4 - get data return login 
     */
    static login = async ({ email, password, refreshToken = null}) => {
        //1.
        const foundShop = await findByEmail({ email })
        if(!foundShop) throw new BadRequestError('Shop not registered')

        //2.
        const match = bcrypt.compare(password, foundShop.password)
        if(!match) throw new AuthFailureError('Authentication error')

        //3. 
        // create privateKey, publicKey
        const privateKey = crypto.randomBytes(64).toString('hex')
        const publicKey = crypto.randomBytes(64).toString('hex')

        //4 - generate tokens
        const { _id: userId } = foundShop
        const tokens = await authUtils.createTokenPair({ userId, email }, publicKey, privateKey)

        await KeyTokenService.createKeyToken({
            refreshToken: tokens.refreshToken,
            privateKey, publicKey, userId
        })
        return {
            shop: getInfoData({ fields: ['_id', 'name', 'email'], object: foundShop}),
            tokens
        }
    }

    static signUp = async ({ name, email, password}) => {
        console.log("name, email, password", name, email, password)
        // try {
            // step 1: check email exists?
            //lean() trả về 1 object js thuần túy, giảm size của object moogoose trả về ban đầu ít nhất 30 lần
            const holderShop = await shopModel.findOne({ email }).lean()

            console.log("holderShop", holderShop)
            if(holderShop) {
                throw new BadRequestError('Error: Shop already registerd!')
            }

            //Hash password với độ phức tạp bằng 10
            const passwordHash = await bcrypt.hash(password, 10)
            console.log("passwordHash", passwordHash)
            const newShop = await shopModel.create({
                name, email, password: passwordHash, roles: [RoleShop.SHOP]
            })

            console.log("newShop", newShop)

            if(newShop) {
                //cách 2 
                const privateKey = crypto.randomBytes(64).toString('hex')
                const publicKey = crypto.randomBytes(64).toString('hex')


                // Public key cryptoGraphy Standards !

                console.log("keyssssssssssssss", { privateKey, publicKey}) //save vào collection Keys
                const keyStore = await KeyTokenService.createKeyToken({
                    userId: newShop._id,
                    privateKey,
                    publicKey
                })

                if(!keyStore) {
                    //throw new BadRequestError('Error: Shop already registerd!')
                    return {
                        code: 'xxx',
                        message: 'publicKeyKeyString error'
                    }
                }

                //Create token pair
                const tokens = await authUtils.createTokenPair({userId: newShop._id, email}, publicKey, privateKey)
                console.log(`Created Token Success::`, tokens)

                return {
                    code: 201,
                    metadata: {
                        shop: getInfoData({ fields: ['_id', 'name', 'email'], object: newShop }),
                        tokens
                    }
                }
            }

            return {
                code: 200,
                metadata: null
            }
        // } catch (error) {
        //     return {
        //         code: 'xxx',
        //         message: error.message,
        //         status: 'error'
        //     }
        // }   
    }
}

module.exports = AccessService



