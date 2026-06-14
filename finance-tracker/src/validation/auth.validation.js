import Joi from 'joi';

const messages = {
  'string.empty': '{#label} is required',
  'any.required': '{#label} is required',
  'string.email': 'Please enter a valid email address',
};

export const signupSchema = Joi.object({
  userName: Joi.string().trim().min(4).max(40).required().label('Username').messages({
    'string.min': 'Username must be at least 4 characters',
    'string.max': 'Username must be at most 40 characters',
  }),
  email: Joi.string().trim().lowercase().email({ tlds: false }).required().label('Email'),
  password: Joi.string().min(8).required().label('Password').messages({
    'string.min': 'Password must be at least 8 characters',
  }),
  confirmPassword: Joi.string().valid(Joi.ref('password')).required().label('Confirm password').messages({
    'any.only': 'Passwords do not match',
  }),
  phone: Joi.string().trim().allow('').optional().label('Phone'),
}).messages(messages);

export const loginSchema = Joi.object({
  email: Joi.string().trim().lowercase().email({ tlds: false }).required().label('Email'),
  password: Joi.string().required().label('Password'),
}).messages(messages);

export const confirmEmailSchema = Joi.object({
  email: Joi.string().trim().lowercase().email({ tlds: false }).required().label('Email'),
  code : Joi.string().trim().length(5).pattern(/^\d+$/).required().label('Verification code').messages({
    'string.length': 'Code must be 5 digits',
    'string.pattern.base': 'Code must contain numbers only',
  }),
}).messages(messages);

export const forgetPasswordSchema = Joi.object({
  email: Joi.string().trim().lowercase().email({ tlds: false }).required().label('Email'),
}).messages(messages);

export const resetPasswordSchema = Joi.object({
  email: Joi.string().trim().lowercase().email({ tlds: false }).required().label('Email'),
  otp: Joi.string().trim().length(5).pattern(/^\d+$/).required().label('Verification code').messages({
    'string.length': 'Code must be 5 digits',
    'string.pattern.base': 'Code must contain numbers only',
  }),
  password: Joi.string().min(8).required().label('New password').messages({
    'string.min': 'Password must be at least 8 characters',
  }),
  confirmPassword: Joi.string().valid(Joi.ref('password')).required().label('Confirm password').messages({
    'any.only': 'Passwords do not match',
  }),
}).messages(messages);

export const changePasswordSchema = Joi.object({
  oldPassword: Joi.string().required().label('Current password'),
  newPassword: Joi.string().min(8).required().label('New password').messages({
    'string.min': 'Password must be at least 8 characters',
  }),
  confirmPassword: Joi.string().valid(Joi.ref('newPassword')).required().label('Confirm password').messages({
    'any.only': 'Passwords do not match',
  }),
}).messages(messages);
