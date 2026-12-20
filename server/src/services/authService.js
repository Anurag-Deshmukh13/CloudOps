
import bcrypt from "bcryptjs";

// Hash a password before storing it
export const hashPassword = async (password) => {
  return bcrypt.hash(password, 12);
};

// Compare a plain password with its stored hash
export const comparePassword = async (password, hashedPassword) => {
  return bcrypt.compare(password, hashedPassword);
};
