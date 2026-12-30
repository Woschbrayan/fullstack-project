const bcrypt = require('bcrypt');

const ROUNDS = 10;

// Compared when the account does not exist, so both cases take similar time.
const unusableHash = bcrypt.hashSync('no account uses this password', ROUNDS);

const hashPassword = (password) => bcrypt.hash(password, ROUNDS);

const verifyPassword = (password, hash) => bcrypt.compare(password, hash ?? unusableHash);

module.exports = { hashPassword, verifyPassword };
