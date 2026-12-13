import bcrypt from "bcryptjs";

export const isPasswordValid = (
  password: string,
  hashedPassword: string,
): boolean => {
  return bcrypt.compareSync(password, hashedPassword);
};
