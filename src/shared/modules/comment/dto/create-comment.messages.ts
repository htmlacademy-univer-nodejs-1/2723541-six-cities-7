export const CreateCommentValidationMessage = {
  text: {
    invalidFormat: 'Comment text must be a string',
    minLength: 'Minimum comment text length must be 5',
    maxLength: 'Maximum comment text length must be 1024',
  },
  rating: {
    invalidFormat: 'Rating must be an integer',
    minValue: 'Minimum rating is 1',
    maxValue: 'Maximum rating is 5',
  },
  offerId: {
    invalidId: 'Offer ID must be a valid MongoDB ObjectId',
  },
} as const;
