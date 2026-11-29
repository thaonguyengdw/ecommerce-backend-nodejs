/* const _ = require('lodash')
const {Types} = require("mongoose")
const convertToObjectIdMongoDb=id =>Types.ObjectId(id)
const getInfoData = ({filed=[],object={} })=>{
    return _.pick(object,filed)
}
// convert array to object 
// ['a','b'] => {a:1,b:1}

const getSelectData = (select = [])=>{
    return Object.fromEntries(select.map(el=>[el,1]))
}
// ['a','b'] => {a:0,b:0}

const getUnSelectData = (select = [])=>{
    return Object.fromEntries(select.map(el=>[el,0]))
}
const removeUndefinedObject = (obj) => {
    Object.keys(obj).forEach(key => {
        if (obj[key] && typeof obj[key] === 'object') removeUndefined(obj[key]);
        else if (obj[key] == null) delete obj[key];
    });
    return obj;
}
module.exports={
    getInfoData,
    getSelectData,
    getUnSelectData,
    removeUndefinedObject,
    convertToObjectIdMongoDb
} */

'use strict'
const _ = require('lodash')
const { Types } = require('mongoose')

//Convert a string -> objectId
const convertToObjectIdMongoDb = (id) => new Types.ObjectId(id)

const getInfoData = ({ fields = [], object = {} }) => {
    return _.pick(object, fields)
}

// ['a', 'b'] -> {a: 1, b: 1}
/*
['a', 'b'].map(el => [el, 1])
 → [['a', 1], ['b', 1]] 

Object.fromEntries([['a', 1], ['b', 1]])
 → { a: 1, b: 1 }
 */
const getSelectData = (select = []) => {
    return Object.fromEntries(select.map((el) => [el, 1]))
}
/*
['a', 'b'] -> {a: 0, b: 0}
['password', '__v'].map(el => [el, 0])
// → [['password', 0], ['__v', 0]]

Object.fromEntries([['password', 0], ['__v', 0]])
// → { password: 0, __v: 0 }
*/
const getUnSelectData = (select = []) => {
    return Object.fromEntries(select.map((el) => [el, 0]))
}

const removeUndefinedObject = (obj) => {
    Object.keys(obj).forEach((k) => {
        if (obj[k] == null) {
            delete obj[k]
        }
    })

    return obj
}

/*
    const a = {
        c: {
            d: 1
        }
    }

    db.collection.updateOne({
        `c.d`: 1
    })
 */

const updateNestedObjectParser = (obj) => {
    console.log(`[1]::`, obj)
    const final = {}
    Object.keys(obj).forEach((k) => {
        if (obj[k] !== null && typeof obj[k] === 'object' && !Array.isArray(obj[k])) {
            const response = updateNestedObjectParser(obj[k])
            Object.keys(response).forEach((a) => {
                final[`${k}.${a}`] = response[a]
            })
        } else {
            final[k] = obj[k]
        }
    })
    console.log(`[2]::`, final)
    return final
}

module.exports = {
    getInfoData,
    getSelectData,
    getUnSelectData,
    removeUndefinedObject,
    updateNestedObjectParser,
    convertToObjectIdMongoDb,
}
