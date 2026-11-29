/* 
const StatusCode = {
    FORBIDDEN:403,
    CONFLICT:409
}
const ReasonStatusCode = {
    FORBIDDEN:'Bad request error',
    CONFLICT:'Conflict error'
}
const {StatusCodes, ReasonPhrases} = require('../utils/httpStatusCode')
const statusCodes = require('../utils/statusCodes')
class ErorResponse extends Error
{
    constructor(message,status)
    {
        super(message)
        this.status=status
    }
}

class ConflictRequestError extends ErorResponse{
    constructor(message = ReasonStatusCode.CONFLICT,statusCode=StatusCode.CONFLICT)
    {
        super(message,statusCode)
    }
}

class BadRequest extends ErorResponse{
    constructor(message = ReasonStatusCode.FORBIDDEN,statusCode=StatusCode.FORBIDDEN)
    {
        super(message,statusCode)
    }
}
class AuthFailureError extends ErorResponse{
    constructor(message=ReasonPhrases.UNAUTHORIZED,statusCode= StatusCodes.UNAUTHORIZED)
    {
        super(message,statusCode)
    }
}
class NotFoundError extends ErorResponse{
    constructor(message=ReasonPhrases.NOT_FOUND,statusCode= StatusCodes.NOT_FOUND)
    {
        super(message,statusCode)
    }
}
class ForbiddenError extends ErorResponse{
    constructor(message=ReasonPhrases.FORBIDDEN,statusCode= StatusCodes.FORBIDDEN)
    {
        super(message,statusCode)
    }
}
module.exports={
    ConflictRequestError,
    BadRequest,
    NotFoundError,
    AuthFailureError,
    ForbiddenError
} */
'use strict'

const StatusCode = {
    FOBBIDEN: 403,
    CONFLICT: 409
}

const ReasonStatusCode = {
    FOBBIDEN: 'Bad request error',
    CONFLICT: 'Conflict error'
}

const {StatusCodes, ReasonPhrases} = require('../utils/httpStatusCode')

class ErrorResponse extends Error {
    constructor(message, status) { //là hàm khởi tạo, được gọi tự động khi bạn dùng new ErrorResponse(...).
        super(message) //Gọi đến constructor của class cha Error
        this.status = status
    }
}

class ConflictRequestError extends ErrorResponse {
    constructor( message = ReasonStatusCode.CONFLICT, statusCode = StatusCode.FOBBIDEN) {
        super(message, statusCode)
    }
}

class BadRequestError extends ErrorResponse {
    constructor(message = ReasonStatusCode.FOBBIDEN, statusCode = StatusCode.FOBBIDEN) {
        super(message, statusCode)
    }
}

class AuthFailureError extends ErrorResponse {
    constructor(message = ReasonPhrases.UNAUTHORIZED, statusCode = StatusCodes.UNAUTHORIZED) {
        super(message, statusCode)
    }
}

class NotFoundError extends ErrorResponse {
    constructor( message = ReasonPhrases.NOT_FOUND, statusCode = StatusCodes.NOT_FOUND) {
        super(message, statusCode)
    }
}

class ForbiddenError extends ErrorResponse {
    constructor( message = ReasonPhrases.FORBIDDEN, statusCode = StatusCodes.FORBIDDEN) {
        super(message, statusCode)
    }
}

module.exports = {
    ConflictRequestError,
    BadRequestError,
    AuthFailureError,
    NotFoundError,
    ForbiddenError
}