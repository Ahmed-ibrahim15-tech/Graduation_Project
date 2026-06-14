import Joi from 'joi';

const messages = {
  'string.empty': '{#label} is required',
  'any.required': '{#label} is required',
};

export const accountSchema = Joi.object({
  accountName: Joi.string().trim().min(4).max(50).required().label('Account name').messages({
    'string.min': 'Account name must be at least 4 characters',
    'string.max': 'Account name must be at most 50 characters',
  }),
  accountType: Joi.string()
    .valid('wallet', 'checking', 'saving', 'credit', 'investment', 'loan')
    .required()
    .label('Account type'),
  balance: Joi.number().min(0).default(0).label('Starting balance').messages({
    'number.min': 'Balance cannot be negative',
  }),
  currency: Joi.string().valid('USD', 'EGP').default('EGP').label('Currency'),
  icon: Joi.string().allow('').optional(),
  color: Joi.string().allow('').optional(),
}).messages(messages);
