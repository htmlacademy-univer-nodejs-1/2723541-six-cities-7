export const CreateUserValidationMessage = {
  name: {
    invalidFormat: 'Name must be a string',
    minLength: 'Minimum name length must be 1',
    maxLength: 'Maximum name length must be 15',
  },
  type: {
    invalid: 'User type must be обычный or pro',
  },
} as const;
