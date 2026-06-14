import Joi from 'joi';

const messages = {
  'string.empty': '{#label} is required',
  'any.required': '{#label} is required',
  'number.base': '{#label} must be a number',
};

export const goalSchema = Joi.object({
  goalName: Joi.string().trim().min(4).max(100).required().label('Goal name').messages({
    'string.min': 'Goal name must be at least 4 characters',
    'string.max': 'Goal name must be at most 100 characters',
  }),
  targetAmount: Joi.number().greater(0).required().label('Target amount').messages({
    'number.greater': 'Target amount must be greater than 0',
  }),
  currentAmount: Joi.number().min(0).optional().label('Current amount'),
  targetDate: Joi.string().allow('').optional().label('Target date'),
  priority: Joi.string().valid('high', 'medium', 'low', 'optional').default('optional').label('Priority'),
}).messages(messages);

export const addFundsSchema = Joi.object({
  accountId: Joi.string().required().label('Account'),
  amount: Joi.number().greater(0).required().label('Amount').messages({
    'number.greater': 'Amount must be greater than 0',
  }),
}).messages(messages);
