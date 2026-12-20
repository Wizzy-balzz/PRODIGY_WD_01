const { body, param, validationResult } = require('express-validator');

function handleValidationErrors(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const errors = result.array({ onlyFirstError: true }).map((err) => ({
      field: err.path,
      message: err.msg,
    }));
    return res.status(400).json({
      success: false,
      message: errors[0].message,
      errors,
    });
  }
  return next();
}

const strongPasswordRule = (fieldName = 'password') =>
  body(fieldName)
    .isString()
    .withMessage('Password is required.')
    .isLength({ min: 8, max: 128 })
    .withMessage('Password must be between 8 and 128 characters.')
    .matches(/[a-z]/)
    .withMessage('Password must contain at least one lowercase letter.')
    .matches(/[A-Z]/)
    .withMessage('Password must contain at least one uppercase letter.')
    .matches(/\d/)
    .withMessage('Password must contain at least one number.')
    .matches(/[^A-Za-z0-9]/)
    .withMessage('Password must contain at least one special character.');

const registerValidation = [
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required.')
    .isLength({ min: 2, max: 120 })
    .withMessage('Full name must be between 2 and 120 characters.'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required.')
    .isEmail()
    .withMessage('Please enter a valid email address.')
    .isLength({ max: 191 })
    .withMessage('Email address is too long.')
    .normalizeEmail({ gmail_remove_dots: false }),
  strongPasswordRule('password'),
  body('confirmPassword')
    .notEmpty()
    .withMessage('Please confirm your password.')
    .custom((value, { req }) => value === req.body.password)
    .withMessage('Passwords do not match.'),
  body('acceptTerms')
    .custom((value) => value === true || value === 'true')
    .withMessage('You must accept the terms of service to register.'),
  handleValidationErrors,
];

const loginValidation = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required.')
    .isEmail()
    .withMessage('Please enter a valid email address.')
    .normalizeEmail({ gmail_remove_dots: false }),
  body('password').isString().notEmpty().withMessage('Password is required.'),
  body('rememberMe').optional().isBoolean().withMessage('Invalid rememberMe flag.'),
  handleValidationErrors,
];

const forgotPasswordValidation = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required.')
    .isEmail()
    .withMessage('Please enter a valid email address.')
    .normalizeEmail({ gmail_remove_dots: false }),
  handleValidationErrors,
];

const resetPasswordValidation = [
  body('token')
    .isString()
    .trim()
    .isLength({ min: 32, max: 128 })
    .withMessage('Invalid or expired reset token.'),
  strongPasswordRule('password'),
  body('confirmPassword')
    .notEmpty()
    .withMessage('Please confirm your new password.')
    .custom((value, { req }) => value === req.body.password)
    .withMessage('Passwords do not match.'),
  handleValidationErrors,
];

const updateProfileValidation = [
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required.')
    .isLength({ min: 2, max: 120 })
    .withMessage('Full name must be between 2 and 120 characters.'),
  body('jobTitle')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 120 })
    .withMessage('Title must be 120 characters or fewer.'),
  body('bio')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 500 })
    .withMessage('Bio must be 500 characters or fewer.'),
  handleValidationErrors,
];

const changePasswordValidation = [
  body('currentPassword')
    .isString()
    .notEmpty()
    .withMessage('Current password is required.'),
  strongPasswordRule('newPassword'),
  body('confirmPassword')
    .notEmpty()
    .withMessage('Please confirm your new password.')
    .custom((value, { req }) => value === req.body.newPassword)
    .withMessage('New passwords do not match.'),
  handleValidationErrors,
];

const userIdParamValidation = [
  param('id').isInt({ min: 1 }).withMessage('Invalid user ID.'),
  handleValidationErrors,
];

const updateRoleValidation = [
  ...userIdParamValidation.slice(0, -1),
  body('role')
    .isIn(['USER', 'ADMIN'])
    .withMessage('Role must be either USER or ADMIN.'),
  handleValidationErrors,
];

const updateStatusValidation = [
  ...userIdParamValidation.slice(0, -1),
  body('status')
    .isIn(['ACTIVE', 'SUSPENDED'])
    .withMessage('Status must be either ACTIVE or SUSPENDED.'),
  handleValidationErrors,
];

module.exports = {
  handleValidationErrors,
  registerValidation,
  loginValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
  updateProfileValidation,
  changePasswordValidation,
  userIdParamValidation,
  updateRoleValidation,
  updateStatusValidation,
};
