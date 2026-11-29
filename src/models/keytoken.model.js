/* const {Schema,model} = require('mongoose'); // Erase if already required
const DOCUMENT_NAME='Key'
const COLLECTION_NAME ='Keys'
// Declare the Schema of the Mongo model
var keyTokenSchema = new Schema({
    user:{
        type:Schema.Types.ObjectId,
        require:true,
        ref:'Shop'
    },
    publicKey:{
        type:String,
        required:true,
    },
    privateKey:{
        type:String,
        required:true,
    },
    refreshTokenUsed:{
        type:Array,
        default:[]
    },
    refreshToken:{
        type:String,require:true
    }
},{
    collection:COLLECTION_NAME,
    timestamps:true
});

//Export the model
module.exports =model(DOCUMENT_NAME, keyTokenSchema); */

'use strict'
const DOCUMENT_NAME = 'Key'
const COLLECTION_NAME = 'Keys'

const { Schema, model } = require('mongoose')

//Declare the Schema of the Mongo model
var keyTokenSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        required: true,
        ref: 'Shop'
    },
    privateKey: {
        type: String, required: true
    },
    publicKey: {
        type: String,
        required: true,
    },
    refreshTokenUsed: {
        type: Array, default: [] //những RT đã được sử dụng
    },
    refreshToken: {
        type: String, required: true
    }
}, {
    collection: COLLECTION_NAME,
    timestamps: true
})

//Export the model
module.exports = model(DOCUMENT_NAME, keyTokenSchema)

//=> Nhiệm vụ của key token này là chứa publicKey của mỗi user -> publicKey này chứa [refreshToken] để sau này chúng ta nếu 
// phát hiện được token đã sử dụng rồi => nghi vấn => check arry này => đảm bảo tính bảo mật cho hệ thống