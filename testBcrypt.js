import bcrypt from 'bcrypt';
import { randomBytes } from 'node:crypto';

const password = randomBytes(16).toString('hex');
const hashPassword = await bcrypt.hash(password, 12);
const isMatch = await bcrypt.compare(password, hashPassword);
console.log("Hashed Password:", hashPassword);
console.log("Password Match:", isMatch);
