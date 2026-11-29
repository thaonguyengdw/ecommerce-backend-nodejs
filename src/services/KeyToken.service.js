// /* const keytokenModel = require("../models/keytoken.model")
// const { Types: { ObjectId } } = require('mongoose')
// class keyTokenService {
//     static createKeyToken = async ({userId,publicKey,privateKey,refreshToken})=>
//     {
//         try {
//             // lv 0
//             // const token = await keytokenModel.create({
//             //     userId,
//             //     publicKey,
//             //     privateKey
//             // })
//             // return token ? token.publicKey :null

//             // lv xxxrefreshToken
//             const filter = {user:userId},update = {
//                 publicKey,privateKey,refreshTokenUsed:[],refreshToken
//             }, options ={upsert:true,new:true}

//             const token =await keytokenModel.findOneAndUpdate(filter,update,options)
//             return token ? token.publicKey :null
//         } catch (error) {
//             return error
//         }
//     }

//     static findByUserId = async ({userId})=>{
//         return await keytokenModel.findOne({ user: new ObjectId(userId) });

//     }

//     static removeKeybyId = async(id)=>{
//         return await keytokenModel.deleteOne({ _id: new ObjectId(id) });
//     }

//     static findByRefreshTokenUsed = async(refreshToken)=>{
//         return await keytokenModel.findOne({refreshTokenUsed:refreshToken}).lean()
//     }

//     static findByRefreshToken = async(refreshToken)=>{
//         return await keytokenModel.findOne({refreshToken})
//     }

//     static deleteKeyById = async(userId)=>{
//         return await keytokenModel.findByIdAndDelete({user:userId})
//     }
// }

// module.exports=keyTokenService */

"use strict";
const keyTokenModel = require("../models/keytoken.model");
const { Types } = require('mongoose')

class KeyTokenService {
  static createKeyToken = async ({ userId, privateKey, publicKey, refreshToken }) => {
    console.log("{ userId, privateKey, publicKey, refreshToken }", { userId, privateKey, publicKey, refreshToken });
    try {
      //Level 0 - Tạo token từ userId và publicKey
      // const tokens = await keyTokenModel.create({
      //     user: userId,
      //     privateKey,
      //     publicKey
      // })

      // return tokens ? publicKeyString : null

      //level xxx
      const filter = { user: userId },
        update = {
          publicKey,
          privateKey,
          refreshTokenUsed: [],
          refreshToken,
        },
        options = { upsert: true, new: true };

      const tokens = await keyTokenModel.findOneAndUpdate(
        filter,
        update,
        options,
      );

      return tokens ? tokens.publicKey : null
    } catch (error) {
      return error;
    }
  };

  static findByUserId = async (userId) => {
    return await keyTokenModel.findOne({ user: new Types.ObjectId(userId)})
  }

  static removeKeyById = async (id) => {
    return await keyTokenModel.deleteOne({ _id: id })
  }

  static findByRefreshTokenUsed = async ( refreshToken ) => {
    return await keyTokenModel.findOne({ refreshTokenUsed: refreshToken }).lean()
  }

  static findByRefreshToken = async (refreshToken) => {
    return await keyTokenModel.findOne( { refreshToken })
  } 

  static deleteKeyById = async ( userId ) => {
    return await keyTokenModel.deleteOne({ user: userId })
  }
}

module.exports = KeyTokenService;
