'use strict'
const { Schema, model } = require('mongoose') // Erase if already required
const DOCUMENT_NAME = 'Discount'
const COLLECTION_NAME = 'discounts'
// Declare the Schema of the Mongo model !dmbg
var discountsSchema = new Schema(
    {
        discount_name: { type: String, required: true },
        discount_description: { type: String, required: true },
        discount_type: { type: String, default: 'fixed_amount' }, // Mặc định là 'fixed_amount' (giảm số tiền cố định), loại còn lại là percentage (giảm theo %)
        discount_value: { type: Number, required: true }, // 10.000 nếu là tiền , 10 nếu là %
        discount_code: { type: String, required: true }, // discount code
        discount_start_date: { type: Date, required: true }, // ngày bắt đầu
        discount_end_date: { type: Date, required: true }, // ngày kết thúc
        discount_max_uses: { type: Number, required: true }, // số lượng discount được phép dùng
        discount_uses_count: { type: Number, required: true }, // số lượng discount đã được dùng
        discount_users_used: { type: Array, default: [] }, //Mảng lưu những user đã dùng mã, mặc định rỗng
        discount_max_uses_per_user: { type: Number, required: true }, //Số lần tối đa mỗi user được dùng mã này
        discount_min_order_value: { type: Number, required: true }, //Giá trị đơn hàng tối thiểu để áp dụng mã
        discount_shopId: { type: Schema.Types.ObjectId, ref: 'Shops' }, //ID của shop tạo mã, kiểu ObjectId, tham chiếu tới model Shops (dùng được .populate())
        discount_is_active: { type: Boolean, default: true }, //Mã có đang hoạt động không, mặc định true
        discount_applies_to: { type: String, required: true, enum: ['all', 'specific'] }, //Phạm vi áp dụng. Chỉ nhận 'all' (toàn bộ sản phẩm của shop) hoặc 'specific' (một số sản phẩm)
        discount_product_ids: { type: Array, default: [] }, //Danh sách ID sản phẩm được áp dụng disocunt. Chỉ dùng khi applies_to = 'specific'
    },
    {
        timestamps: true,
        collection: COLLECTION_NAME,
    }
)

//Export the model
module.exports = {
    discount: model(DOCUMENT_NAME, discountsSchema),
}
