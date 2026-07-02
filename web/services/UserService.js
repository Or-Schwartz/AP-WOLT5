class UserService {
  constructor(userRepository) {
    this.repo = userRepository;
  }

  async register(userDto) {
    const existingUsers = await this.repo.filterBy('username', userDto.username);
    
    if (existingUsers.length > 0) { 
      return null; 
    }
    
    return await this.repo.save({
      username: userDto.username,
      password: userDto.password,
      name: userDto.name,
      phone: userDto.phone,
      address: userDto.address,
      displayName: userDto.displayName,
      profilePicture: userDto.profilePicture,
      role: userDto.role
    });
  }

  async login(credsDto) {
    const users = await this.repo.filterBy('username', credsDto.username);
    
    const user = users.find(u => u.password === credsDto.password);
    
    if (!user) { 
      return null; 
    }
    
    return user;
  }

  async getById(id) {
    return await this.repo.findById(id);
  }
}

module.exports = UserService;