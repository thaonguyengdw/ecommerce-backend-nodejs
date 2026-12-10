'use strict'

const shopModel = require('../models/shop.model')
const KeyTokenService = require('../services/KeyToken.service')
const authUtils = require('../auth/authUtils')
const { getInfoData } = require('../utils/index')
const bcrypt = require('bcrypt')
const crypto = require('crypto')
const { BadRequestError, AuthFailureError, ForbiddenError } = require('../core/error.response')
const { findByEmail } = require('./shop.service')

const RoleShop = {
    SHOP: 'SHOP',
    WRITER: 'WRITER',
    EDITOR: 'EDITOR',
    ADMIN: 'ADMIN',
}

class AccessService {
    /*
        Check this token used?
    */

    static handlerRefreshTokenV2 = async ({ keyStore, user, refreshToken }) => {
        const { userId, email } = user

        if (keyStore.refreshTokenUsed.includes(refreshToken)) {
            await KeyTokenService.deleteKeyById(userId)
            throw new ForbiddenError('Something wrong happend !! Please relogin')
        }

        if (keyStore.refreshToken !== refreshToken)
            throw new AuthFailureError('Shop not registerd!')

        //Check userId
        const foundShop = await findByEmail({ email })
        if (!foundShop) throw new AuthFailureError('Shop not registerd!')

        //Create 1 cap moi
        const tokens = await authUtils.createTokenPair(
            { userId, email },
            keyStore.publicKey,
            keyStore.privateKey
        )

        //update tokens
        await keyStore.updateOne({
            $set: {
                refreshToken: tokens.refreshToken,
            },
            $addToSet: {
                refreshTokenUsed: refreshToken, //đã được sử dụng để lấy token mới rồi
            },
        })

        return {
            user,
            tokens,
        }
    }

    static handlerRefreshToken = async (refreshToken) => {
        // Check xem token này đã được sử dụng chưa
        const foundToken = await KeyTokenService.findByRefreshTokenUsed(refreshToken)

        //Nếu có
        if (foundToken) {
            //decode xem may la thang nao
            const { userId, email } = await authUtils.verifyJWT(refreshToken, foundToken.privateKey)
            console.log({ userId, email })

            //Xóa tất cả token trong keyStore
            await KeyTokenService.deleteKeyById(userId)
            throw new ForbiddenError('Something wrong happen !! Please relogin')
        }

        //No, quá ngon
        const holderToken = await KeyTokenService.findByRefreshToken(refreshToken)
        if (!holderToken) throw new AuthFailureError('Shop not registerd 1')

        //verifyToken
        const { userId, email } = await authUtils.verifyJWT(refreshToken, holderToken.privateKey)

        //Check userId
        const foundShop = await findByEmail({ email })
        if (!foundShop) throw new AuthFailureError('Shop not registerd 2')

        //Create 1 cap moi
        const tokens = await authUtils.createTokenPair(
            { userId, email },
            holderToken.publicKey,
            holderToken.privateKey
        )

        //update tokens
        await holderToken.updateOne({
            $set: {
                refreshToken: tokens.refreshToken,
            },
            $addToSet: {
                refreshTokenUsed: refreshToken, //đã được sử dụng để lấy token mới rồi
            },
        })

        return {
            user: { userId, email },
            tokens,
        }
    }

    static logout = async (keyStore) => {
        console.log('keyStore', keyStore._id)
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
    static login = async ({ email, password, refreshToken = null }) => {
        //1.
        const foundShop = await findByEmail({ email })
        if (!foundShop) throw new BadRequestError('Shop not registered')

        //2.
        const match = bcrypt.compare(password, foundShop.password)
        if (!match) throw new AuthFailureError('Authentication error')

        //3.
        // create privateKey, publicKey
        const privateKey = crypto.randomBytes(64).toString('hex')
        const publicKey = crypto.randomBytes(64).toString('hex')

        //4 - generate tokens
        const { _id: userId } = foundShop
        const tokens = await authUtils.createTokenPair({ userId, email }, publicKey, privateKey)

        await KeyTokenService.createKeyToken({
            refreshToken: tokens.refreshToken,
            privateKey,
            publicKey,
            userId,
        })
        return {
            shop: getInfoData({ fields: ['_id', 'name', 'email'], object: foundShop }),
            tokens,
        }
    }

    static signUp = async ({ name, email, password }) => {
        console.log('name, email, password', name, email, password)
        // try {
        // step 1: check email exists?
        //lean() trả về 1 object js thuần túy, giảm size của object moogoose trả về ban đầu ít nhất 30 lần
        const holderShop = await shopModel.findOne({ email }).lean()

        console.log('holderShop', holderShop)
        if (holderShop) {
            throw new BadRequestError('Error: Shop already registerd!')
        }

        //Hash password với độ phức tạp bằng 10
        const passwordHash = await bcrypt.hash(password, 10)
        console.log('passwordHash', passwordHash)
        const newShop = await shopModel.create({
            name,
            email,
            password: passwordHash,
            roles: [RoleShop.SHOP],
        })

        console.log('newShop', newShop)

        if (newShop) {
            //cách 2
            const privateKey = crypto.randomBytes(64).toString('hex')
            const publicKey = crypto.randomBytes(64).toString('hex')

            // Public key cryptoGraphy Standards !

            console.log('keyssssssssssssss', { privateKey, publicKey }) //save vào collection Keys
            const keyStore = await KeyTokenService.createKeyToken({
                userId: newShop._id,
                privateKey,
                publicKey,
            })

            if (!keyStore) {
                //throw new BadRequestError('Error: Shop already registerd!')
                return {
                    code: 'xxx',
                    message: 'publicKeyKeyString error',
                }
            }

            //Create token pair
            const tokens = await authUtils.createTokenPair(
                { userId: newShop._id, email },
                publicKey,
                privateKey
            )
            console.log(`Created Token Success::`, tokens)

            return {
                code: 201,
                metadata: {
                    shop: getInfoData({ fields: ['_id', 'name', 'email'], object: newShop }),
                    tokens,
                },
            }
        }

        return {
            code: 200,
            metadata: null,
        }
    }
}

module.exports = AccessService
