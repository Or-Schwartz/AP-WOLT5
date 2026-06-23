const User = require('../models/User');

class UserService {
  constructor(userRepository) {
    this.repo = userRepository;
  }

  //register a user to the userlist if he doesn't exist already.
  register(userDto) {
    //get all the users.
    const allUsers = this.repo.findAll();
    //we are trying to check if the username already exists in our userlist.
    const userExists = allUsers.find(u => u.username === userDto.username);
    //if the user exists we return null and the controllers will return an error.
    if(userExists) { return null; }
    
    //we create a new user using the User model.
    const newUser = new User(
      userDto.username, 
      userDto.password, 
      userDto.name, 
      userDto.phone, 
      userDto.address,
      userDto.displayName,
      userDto.profilePicture,
      userDto.role
    );
    return this.repo.save(newUser);
  }

  login(credsDto) {
    //get all the users.
    const allUsers = this.repo.findAll();
    //get the user from the userList that has the same username and password
    const user = allUsers.find(u => u.username === credsDto.username && u.password === credsDto.password);
    //if the user doesn't exist we return null
    if(!user) { return null; }
    
    //return the user
    return user
  }

  getById(id) {
    return this.repo.findById(id);
  }
}

module.exports = UserService;