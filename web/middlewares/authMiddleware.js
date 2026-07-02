const TokenService = require('../services/TokenService');
//Middleware checks for a valid JWT in the Authorization header.
const authMiddleware = (req, res, next) => {
  //Gets the token from the Authorization header .
  const authHeader = req.headers['authorization'];
  if (!authHeader) {
    return res.status(401).json({ error: 'Authorization header is missing' });
  }

  //extract the token.
  let token;
  if (authHeader.startsWith('Bearer ')) {
    //If it follows the standard "Bearer <token>" format.
    token = authHeader.split(' ')[1];
  } else {
    //If the frontend just sent the raw token without "Bearer "
    token = authHeader;
  }
  if (!token) {
    return res.status(401).json({ error: 'Token is missing' });
  }
  //Verify the token using TokenService.
  const decodedData = TokenService.verifyToken(token);
  if (!decodedData) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
  
  //Attach the decoded user data to the request object for use in controllers.
  req.user = decodedData;
  //proceed to the next middleware or controller.
  next();
};

module.exports = authMiddleware;