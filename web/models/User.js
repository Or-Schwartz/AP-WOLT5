const { v4: uuidv4 } = require('uuid');

class User {
  // Add 'role' here as an argument
  constructor(username, password, name, phone, address, displayName, profilePicture, role) {
    this.id = uuidv4();
    this.username = username;
    this.password = password;
    this.name = name;
    this.phone = phone;
    this.address = address;
    this.displayName = displayName;
    this.profilePicture = profilePicture;
    this.role = role; 
  }
}

module.exports = User;