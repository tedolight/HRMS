import bcrypt from 'bcryptjs';

export function matchesEmployeePassword(employee, password) {
  if (typeof password !== 'string') return false;
  return employee.passwordHash ? bcrypt.compareSync(password, employee.passwordHash) : Boolean(employee.password && employee.password === password);
}

export function upgradeEmployeePasswords(employees) {
  return (employees || []).map((account) => {
    if (!account.password && !account.temporaryPassword) return account;
    const { password, temporaryPassword, ...profile } = account;
    return { ...profile, passwordHash: profile.passwordHash || bcrypt.hashSync(password || temporaryPassword, 12) };
  });
}
