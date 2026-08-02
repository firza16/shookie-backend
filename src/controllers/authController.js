const bcrypt = require('bcryptjs');
const prisma = require('../lib/prisma');
const { signToken } = require('../lib/jwt');

function serializeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    address: user.address,
  };
}

async function register(req, res) {
  const { name, email, password, password_confirmation, phone, address } = req.body;

  if (!name || !email || !password) {
    return res.status(422).json({ message: 'Nama, email, dan password wajib diisi.' });
  }
  if (password !== password_confirmation) {
    return res.status(422).json({
      message: 'The given data was invalid.',
      errors: { password: ['Konfirmasi password tidak cocok.'] },
    });
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return res.status(422).json({
      message: 'The given data was invalid.',
      errors: { email: ['Email sudah terdaftar.'] },
    });
  }

  const hashed = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, email, password: hashed, phone, address },
  });

  const token = signToken({ userId: user.id });
  return res.status(201).json({ user: serializeUser(user), token });
}

async function login(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(422).json({ message: 'Email dan password wajib diisi.' });
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(422).json({
      message: 'The given data was invalid.',
      errors: { email: ['Email atau password salah.'] },
    });
  }

  const token = signToken({ userId: user.id });
  return res.json({ user: serializeUser(user), token });
}

async function logout(req, res) {
  return res.json({ message: 'Berhasil logout.' });
}

async function profile(req, res) {
  return res.json(serializeUser(req.user));
}

async function updateProfile(req, res) {
  const { name, phone, address, password, password_confirmation } = req.body;
  const data = {};

  if (name !== undefined) data.name = name;
  if (phone !== undefined) data.phone = phone;
  if (address !== undefined) data.address = address;

  if (password) {
    if (password !== password_confirmation) {
      return res.status(422).json({
        message: 'The given data was invalid.',
        errors: { password: ['Konfirmasi password tidak cocok.'] },
      });
    }
    data.password = await bcrypt.hash(password, 10);
  }

  const user = await prisma.user.update({ where: { id: req.user.id }, data });
  return res.json(serializeUser(user));
}

module.exports = { register, login, logout, profile, updateProfile };
