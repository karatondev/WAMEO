const AuthToken = require('../models/AuthToken');
const Logger = require('../util/Logger');

const authMiddleware = async (req, res, next) => {
  Logger.info(null, `${req.method} request for '${req.url}'`);

  try {
    const authHeader = req.headers['authorization'];
    if (!authHeader) {
      return res.status(400).json({
        code: 40,
        message: 'Missing authorization token'
      });
    } 

    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.status(401).json({
        code: 41,
        message: 'Missing the bearer token'
      });
    } 
      
    const authToken = await AuthToken.findOne({ token: token });
    if (!authToken) return res.status(401).json({
      code: 41,
      message: `Invalid ${token} token`
    });

    const currentDateTime = new Date();
    if (currentDateTime > authToken.expiry) {
        return res.status(401).json({ 
          code: 41,
          message: `Token ${token} expired` 
        });
    }

    req.userData = authToken;
    next();

  } catch (err) {
    Logger.error(null, 'Error checking token expiry: ' + error);
    return res.status(500).json({ 
      code: 8,
      message: 'Internal server error' 
    });
  }
};

module.exports = authMiddleware;
