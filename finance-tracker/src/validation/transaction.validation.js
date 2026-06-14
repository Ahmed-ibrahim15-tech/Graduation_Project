import Joi from 'joi';

const messages = {
  'string.empty': '{#label} is required',
  'any.required': '{#label} is required',
  'number.base': '{#label} must be a number',
};

export const transactionSchema = Joi.object({
  accountId: Joi.string().required().label('Account'),
  categoryId: Joi.string().when('transactionType', {
    is: 'transfer',
    then: Joi.optional().allow(''),
    otherwise: Joi.required(),
  }).label('Category'),
  toAccountId: Joi.string().when('transactionType', {
    is: 'transfer',
    then: Joi.required(),
    otherwise: Joi.optional().allow(''),
  }).label('Destination account'),
  amount: Joi.number().greater(0).required().label('Amount').messages({
    'number.greater': 'Amount must be greater than 0',
  }),
  transactionType: Joi.string().valid('income', 'expense', 'transfer').required().label('Type'),
  title: Joi.string().trim().min(1).max(100).required().label('Title'),
  shopName: Joi.string().trim().allow('').max(100).optional().label('Shop / payee'),
  note: Joi.string().trim().allow('').max(500).optional().label('Note'),
  date: Joi.string().required().label('Date'),
  status: Joi.string().valid('pending', 'completed', 'failed').optional().label('Status'),
}).messages(messages);
