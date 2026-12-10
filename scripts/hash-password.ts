import crypto from "node:crypto";

const password = process.argv[2];
if (!password || password.length < 10) {
  console.error(
    "Usage: pnpm admin:hash-password \"<your-strong-password-at-least-10-chars>\""
  );
  process.exit(1);
}

const salt = crypto.randomBytes(16).toString("hex");
const derived = crypto.scryptSync(password, salt, 64).toString("hex");
console.log(`scrypt:${salt}:${derived}`);
