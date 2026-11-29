//arg fn ở đây là 1 hàm async -> trả về 1 Promise -> handle được những err mà Express không bắt được
//next(err) được gọi → Express chuyển sang middleware xử lý lỗi tập trung
const asyncHandler = fn => {
    return (req, res, next) => {
        fn(req, res, next).catch(next)
    }
}

module.exports = { asyncHandler }