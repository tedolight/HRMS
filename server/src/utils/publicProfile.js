export const publicEmailPattern = /^[^\s@]+@[a-z\d](?:[a-z\d.-]*[a-z\d])?\.[a-z]{2,}$/i;
export const publicHelplinePattern = /^(?=(?:\D*\d){5,20}\D*$)\+?[\d ()-]+$/;

export function isPublicLogo(value) {
  const limit = 2 * 1024 * 1024;
  if (typeof value !== 'string' || value.length > 4 * Math.ceil(limit / 3) + 32) return false;
  const match = /^data:image\/(png|jpeg);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (!match || match[2].length % 4 !== 0) return false;
  const bytes = Buffer.from(match[2], 'base64');
  if (bytes.length > limit) return false;
  return match[1] === 'png'
    ? bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a'
    : bytes.subarray(0, 3).toString('hex') === 'ffd8ff';
}

function publicContact(value, pattern, length) {
  const text = typeof value === 'string' ? value.trim() : '';
  return text.length <= length && pattern.test(text) ? text : '';
}

export function publicProfile(settings) {
  return {
    companyName: typeof settings.companyName === 'string' ? settings.companyName.trim() || null : null,
    logoUrl: isPublicLogo(settings.logoUrl) ? settings.logoUrl : null,
    officeAddress: typeof settings.officeAddress === 'string' ? settings.officeAddress.trim() : 'Hossana, Hadiya Zone, Central Ethiopia Regional State',
    publicEmail: publicContact(settings.publicEmail ?? settings.email ?? 'contact@hadiyast.gov.et', publicEmailPattern, 254),
    publicHelpline: publicContact(settings.publicHelpline ?? settings.helpline ?? '+251 46 555 1234', publicHelplinePattern, 40),
  };
}
