const jwt = require('jsonwebtoken');
//Secret key for signing the tokens.
const SECRET_KEY = 'your_super_secret_key_here'; 

class TokenService {
    //Generates a new JWT token for a given user payload.
    static generateToken(payload) {
        return jwt.sign(payload, SECRET_KEY);
    }

    //Verifies the provided JWT token.
    static verifyToken(token) {
        try {
        return jwt.verify(token, SECRET_KEY);
        } catch (error) {
        //returns null if verification fails.
        return null;
        }
    }
}

module.exports = TokenService;