// const ProductService = require("../services/product.service");
// const {OK,CREATED,SuccessResponse}  = require("../core/success.response")
// class ProductController {

//     createProduct = async (req,res,next)=>{
//         // new SuccessResponse({
//         //     message:'Create new product Success',
//         //     metadata: await ProductService.createProduct(req.body.product_type,{
//         //         ...req.body,
//         //         product_shop:req.user.UserId
//         //     })
//         // }).send(res)
//         new SuccessResponse({
//             message:'Create new product Success',
//             metadata: await ProductService.createProduct(req.body.product_type,{
//                 ...req.body,
//                 product_shop:req.user.UserId
//             })
//         }).send(res)
//     }

//     //update product 
//     updateProduct = async(req,res,next) =>{
//         new SuccessResponse({
//             message:'Update product success',
//             metadata: await ProductService.updateProduct(req.body.product_type,req.params.productId,{
//                 ...req.body,
//                 product_shop:req.user.UserId
                
//             })
//         }).send(res)
//     }

//     publishProductbyShop = async (req,res,next)=>{
//         new SuccessResponse({
//             message:'publishProductbyShop Success',
//             metadata: await ProductService.PulishProductByshop({
//                 product_id:req.params.id,
//                 product_shop:req.user.UserId
//             })
//         }).send(res)
//     }
//     unpublishProductbyShop = async (req,res,next)=>{
//         new SuccessResponse({
//             message:'unpublishProductbyShop Success',
//             metadata: await ProductService.unPulishProductByshop({
//                 product_id:req.params.id,
//                 product_shop:req.user.UserId
//             })
//         }).send(res)
//     }

//     /// query ///
//     /**
//      * @desc get all Draf for shop
//      * @param {Number} limit 
//      * @param {Number} skip
//      * @return { JSON }
//      */
//     getAllDrafForShop = async (req,res,next) =>
//     {
//         new SuccessResponse({
//             message:'Get List draf success!',
//             metadata: await ProductService.findAllDrafForShop({
//                 product_shop:req.user.UserId
//             })
//         }).send(res)
//     }

//     /**
//      * @desc get all publish for shop
//      * @param {Number} limit 
//      * @param {Number} skip
//      * @return { JSON }
//      */
//     getAllPublishForShop = async (req,res,next) =>
//     {
//         new SuccessResponse({
//             message:'Get List publish success!',
//             metadata: await ProductService.findAllPushlishForShop({
//                 product_shop:req.user.UserId
//             })
//         }).send(res)
//     }
//     getListSearchProduct = async (req,res,next) =>
//     {
//         new SuccessResponse({
//             message:'Get List search product success!',
//             metadata: await ProductService.searchProduct(req.params)
//         }).send(res)
//     }
//     findAllProducts = async (req,res,next) =>
//     {
//         new SuccessResponse({
//             message:'Find all products !',
//             metadata: await ProductService.findAllProduct(req.query)
//         }).send(res)
//     }

//     findProduct = async (req,res,next) =>
//     {
//         new SuccessResponse({
//             message:'findProduct  success !',
//             metadata: await ProductService.findProduct({
//                 product_id:req.params.product_id
//             })
//         }).send(res)
//     }
//     /// end query ///

// }

// module.exports= new ProductController();

'use strict'

const ProductServiceV2 = require("../services/product.service.xxx")
const { SuccessResponse } = require("../core/success.response")

class ProductController {
    
    createProduct = async (req, res, next) => {
        // new SuccessResponse({
        //     message: 'Create new Product success!',
        //     metadata: await ProductService.createProduct(req.body.product_type, { ...req.body, product_shop: req.user.userId })
        // }).send(res)

        new SuccessResponse({
            message: 'Create new Product success!',
            metadata: await ProductServiceV2.createProduct(req.body.product_type, { ...req.body, product_shop: req.user.userId })
        }).send(res)
    }

    //update Product
    updateProduct = async (req, res, next) => {
        new SuccessResponse({
            message: 'Update product successfully!',
            metadata: await ProductServiceV2.updateProduct(req.body.product_type, req.params.productId, {
                ...req.body,
                product_shop: req.user.userId
            })
        }).send(res)
    }

    publishProductByShop = async (req, res, next) => {
        new SuccessResponse({
            message: 'Publish a product by shop successfully!',
            metadata: await ProductServiceV2.publishProductByShop({
                product_shop: req.user.userId,
                product_id: req.params.id
            })
        }).send(res)
    }

    unPublishProductByShop = async (req, res, next) => {
        new SuccessResponse({
            message: 'Unpublish product by a shop successfully!',
            metadata: await ProductServiceV2.unPublishProductByShop({
                product_id: req.params.id,
                product_shop: req.user.userId
            })
        }).send(res)
    }

    getListSearchProduct = async (req, res, next) => {
        new SuccessResponse({
            message: "Get list search product successfully!",
            metadata: await ProductServiceV2.searchProduct(req.params)
        }).send(res)
    }

    findAllProducts = async (req, res, next) => {
        new SuccessResponse({
            message: 'Find all product successfully!',
            metadata: await ProductServiceV2.findAllProducts(req.query)
        }).send(res)
    }

    findProduct = async (req, res, next) => {
        new SuccessResponse({
            message: 'Find a product successfully!',
            metadata: await ProductServiceV2.findProduct({
                product_id: req.params.product_id
            })
        }).send(res)
    }

    //QUERY
    /**
     * @desc Get all drafts for shop
     * @param { Number } limit 
     * @param { Number } skip 
     * @return { JSON } 
     */
    getAllDraftsForShop = async (req, res, next) => {
        console.log(" req.user.userId",  req.user.userId)
        new SuccessResponse({
            message: 'Get draft list successfully!',
            metadata: await ProductServiceV2.findAllDraftsForShop({
                product_shop: req.user.userId
            })
        }).send(res)
    }
    // END QUERY

    getAllPublishForShop = async (req, res, next) => {
        new SuccessResponse({
            message: 'Get published list successfully!',
            metadata: await ProductServiceV2.findAllPublishForShop({
                product_shop: req.user.userId
            })
        }).send(res)
    }
}

module.exports = new ProductController()