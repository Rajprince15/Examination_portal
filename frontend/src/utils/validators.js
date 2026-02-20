// Email validation
export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

// Password validation (min 6 characters)
export const validatePassword = (password) => {
  return password && password.length >= 6;
};

// Required field validation
export const validateRequired = (value) => {
  return value && value.toString().trim().length > 0;
};

// Number validation
export const validateNumber = (value) => {
  return !isNaN(parseFloat(value)) && isFinite(value);
};

// Positive number validation
export const validatePositiveNumber = (value) => {
  return validateNumber(value) && parseFloat(value) > 0;
};

// Form validation helper
export const validateForm = (fields, values) => {
  const errors = {};
  
  fields.forEach(field => {
    const value = values[field.name];
    
    if (field.required && !validateRequired(value)) {
      errors[field.name] = `${field.label} is required`;
      return;
    }
    
    if (field.type === 'email' && value && !validateEmail(value)) {
      errors[field.name] = 'Invalid email address';
    }
    
    if (field.type === 'password' && value && !validatePassword(value)) {
      errors[field.name] = 'Password must be at least 6 characters';
    }
    
    if (field.type === 'number' && value && !validateNumber(value)) {
      errors[field.name] = `${field.label} must be a valid number`;
    }
    
    if (field.min !== undefined && parseFloat(value) < field.min) {
      errors[field.name] = `${field.label} must be at least ${field.min}`;
    }
    
    if (field.max !== undefined && parseFloat(value) > field.max) {
      errors[field.name] = `${field.label} must be at most ${field.max}`;
    }
  });
  
  return errors;
};
