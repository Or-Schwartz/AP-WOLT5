const TokenService = require('../services/TokenService');
const authMiddleware = require('../middlewares/authMiddleware');

class AuthController {
  constructor(userService) {
    this.userService = userService;
  }

  registerRoutes(router){
    router.post('/users', this.register.bind(this));
    router.post('/tokens', this.login.bind(this));
    
    router.get('/users/me', authMiddleware, async (req, res) => {
      try {
        const user = await this.userService.getById(req.user.id);
        if (!user) return res.status(404).json({ error: 'User not found' });
        return res.status(200).json(user);
      } catch (error) {
        return res.status(500).json({ error: 'Server error' });
      }
    });
    router.get('/users/:id', authMiddleware, this.getUser.bind(this));
  }

  validateRegister(body) {
    const { username, password, name, phone, address, displayName, profilePicture } = body;
    const errors = [];
    if (!username || username.trim() === '') {
      errors.push('Username is required');
    }
    if (!password) {
      errors.push('Password is required');
    } else {
      if (password.length < 8) {
        errors.push('Password must be at least 8 characters');
      }
      if (!/[a-zA-Z]/.test(password)) {
        errors.push('Password must contain at least one letter');
      }
      if (!/[0-9]/.test(password)) {
        errors.push('Password must contain at least one digit');
      }
    }
    if (!name || name.trim() === '') {
      errors.push('Name is required');
    }
    if (!displayName || displayName.trim() === '') {
      errors.push('Display name is required');
    }
    if (!profilePicture || profilePicture.trim() === '') {
      errors.push('Profile picture is required');
    }
    if (!phone || phone.trim() === '') {
      errors.push('Phone is required');
    }
    if (!address || address.trim() === '') {
      errors.push('Address is required');
    }
    const validRoles = ['customer', 'restaurant_owner'];
    if (!body.role || !validRoles.includes(body.role)) {
      errors.push('Role must be either customer or restaurant_owner');
    }
    return errors;
  }

  async register(req, res){
    try {
      const validationErrors = this.validateRegister(req.body);
      if (validationErrors.length > 0) {
        return res.status(400).json({ error: validationErrors.join(', ') });
      }
      const userDto = req.body;
      
      const result = await this.userService.register(userDto);
      
      if(!result){
        return res.status(400).json({ error: "User already exists" });
      }
      return res.status(201).json(result);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Server error' });
    }
  }

  async getUser(req, res) {
    try {
      const id = req.params.id;
      const user = await this.userService.getById(id);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      return res.status(200).json(user);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Server error' });
    }
  }

  async login(req, res){
    try {
      const credsDto = req.body;
      const user = await this.userService.login(credsDto);
      
      if(!user) {
         return res.status(401).json({ error: "Invalid credentials" });
      }
      const payload = { id: user.id, username: user.username, role: user.role };
      const token = TokenService.generateToken(payload);
      
      return res.status(200).json({ 
          token: token, 
          user: {
              id: user.id,
              username: user.username,
              displayName: user.displayName,
              role: user.role
          }
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Server error' });
    }
  }
}

module.exports = AuthController;