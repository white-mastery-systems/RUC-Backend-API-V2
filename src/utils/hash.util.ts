import * as bcrypt from 'bcrypt';

/**
 * Compares a plain text password with a hashed password.
 * @param plainTextPassword - The user-entered password.
 * @param hashedPassword - The stored hashed password.
 * @returns A boolean indicating if the passwords match.
 **/
export async function comparePassword(
  plainTextPassword: string,
  hashedPassword: string,
): Promise<boolean> {
  try {
    // Use bcrypt.compare to check if passwords match
    return await bcrypt.compare(plainTextPassword, hashedPassword);
  } catch (error) {
    // Handle bcrypt errors if needed
    throw new Error('Error comparing passwords');
  }
}

/**
 * Hashes a plain text password with a given number of salt rounds.
 * @param saltRounds - The number of salt rounds to use in hashing.
 * @param plainTextPassword - The password to hash.
 * @returns The hashed password.
 **/
export async function passwordHash(
  saltRounds: number,
  plainTextPassword: string,
): Promise<string> {
  try {
    // Generate salt with the specified number of rounds
    const salt = await bcrypt.genSalt(saltRounds);
    // Hash the password with the generated salt
    return await bcrypt.hash(plainTextPassword, salt);
  } catch (error) {
    // Handle bcrypt errors if needed
    throw new Error('Error hashing password');
  }
}
