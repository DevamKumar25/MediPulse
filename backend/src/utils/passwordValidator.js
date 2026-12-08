const BLOCKED_WORDS = ['password', 'admin', 'qwerty', 'welcome', 'nirog', 'nirogcare'];

const onlyDigits = (value) => String(value || '').replace(/\D/g, '');

const validatePassword = (password, userContext = {}) => {
  const errors = [];
  const value = typeof password === 'string' ? password : '';
  const lower = value.toLowerCase();

  if (value.length < 12) {
    errors.push('Password must be at least 12 characters');
  }
  if (value.length > 128) {
    errors.push('Password must be at most 128 characters');
  }

  if (BLOCKED_WORDS.some((word) => lower.includes(word))) {
    errors.push('Password cannot contain a common or blocked word');
  }

  const emailPrefix = String(userContext.email || '').toLowerCase().trim().split('@')[0] || '';
  const emailParts = emailPrefix.split(/[^a-z0-9]+/).filter((part) => part.length >= 3);
  if (emailPrefix.length >= 3) emailParts.push(emailPrefix);
  if (value && emailParts.some((part) => lower.includes(part))) {
    errors.push('Password cannot contain your email name');
  }

  const phoneDigits = onlyDigits(userContext.phone);
  const passwordDigits = onlyDigits(value);
  if (phoneDigits.length >= 6 && passwordDigits) {
    for (let i = 0; i <= phoneDigits.length - 6; i += 1) {
      if (passwordDigits.includes(phoneDigits.slice(i, i + 6))) {
        errors.push('Password cannot contain your phone number');
        break;
      }
    }
  }

  const nameParts = String(userContext.name || '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((part) => part.length >= 3);
  if (value && nameParts.some((part) => lower.includes(part))) {
    errors.push('Password cannot contain your name');
  }

  return { isValid: errors.length === 0, errors };
};

module.exports = { validatePassword };
