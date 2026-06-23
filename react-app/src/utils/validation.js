/* Client-side validation that mirrors AuthController.validateRegister */

export const validators = {
  username: (val) => {
    if (!val || val.trim() === '') return 'Username is required';
    if (val.trim().length < 3) return 'Username must be at least 3 characters';
    if (!/^[a-zA-Z0-9_]+$/.test(val.trim()))
      return 'Username can only contain letters, numbers, and underscores';
    return null;
  },

  password: (val) => {
    if (!val) return 'Password is required';
    if (val.length < 8) return 'Password must be at least 8 characters';
    if (!/[a-zA-Z]/.test(val)) return 'Password must contain at least one letter';
    if (!/[0-9]/.test(val)) return 'Password must contain at least one digit';
    return null;
  },

  confirmPassword: (val, password) => {
    if (!val) return 'Please confirm your password';
    if (val !== password) return 'Passwords do not match';
    return null;
  },

  name: (val) => {
    if (!val || val.trim() === '') return 'Full name is required';
    if (val.trim().length < 2) return 'Name must be at least 2 characters';
    return null;
  },

  displayName: (val) => {
    if (!val || val.trim() === '') return 'Display name is required';
    return null;
  },

  phone: (val) => {
    if (!val || val.trim() === '') return 'Phone number is required';
    if (!/^[\d\s\-+()]{7,15}$/.test(val.trim()))
      return 'Please enter a valid phone number';
    return null;
  },

  address: (val) => {
    if (!val || val.trim() === '') return 'Address is required';
    return null;
  },

  profilePicture: (val) => {
    if (!val || val.trim() === '') return 'Profile picture is required';
    return null;
  },

  role: (val) => {
  if (!val || val.trim() === '') return 'Please select a role';
  return null;
},

};

export function validateRegisterForm(fields) {
  return {
    username:        validators.username(fields.username),
    password:        validators.password(fields.password),
    confirmPassword: validators.confirmPassword(fields.confirmPassword, fields.password),
    name:            validators.name(fields.name),
    displayName:     validators.displayName(fields.displayName),
    phone:           validators.phone(fields.phone),
    address:         validators.address(fields.address),
    profilePicture:  validators.profilePicture(fields.profilePicture),
     role:            validators.role(fields.role), 
  };
}

export function validateLoginForm(fields) {
  return {
    username: fields.username?.trim() === '' ? 'Username is required' : null,
    password: !fields.password ? 'Password is required' : null,
  };
}

/* Returns true if no error values in the errors object */
export function isFormValid(errors) {
  return Object.values(errors).every(e => e === null);
}