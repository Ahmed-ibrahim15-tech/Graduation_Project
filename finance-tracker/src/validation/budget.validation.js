import Joi from 'joi';

const messages = {
  'string.empty': '{#label} is required',
  'any.required': '{#label} is required',
  'number.base': '{#label} must be a number',
};

export const budgetSchema = Joi.object({
  categoryId: Joi.string().required().label('Category'),
  amount: Joi.number().greater(0).required().label('Budget amount').messages({
    'number.greater': 'Amount must be greater than 0',
  }),
  interval: Joi.string().valid('weekly', 'monthly', 'yearly').required().label('Interval'),
  startDate: Joi.string().allow('').optional().label('Start date'),
  endDate: Joi.string().allow('').optional().label('End date'),
  alertThreshold: Joi.number().min(1).max(100).default(80).label('Alert threshold').messages({
    'number.min': 'Threshold must be between 1 and 100',
    'number.max': 'Threshold must be between 1 and 100',
  }),
}).messages(messages);
