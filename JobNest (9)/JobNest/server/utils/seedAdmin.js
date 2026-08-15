require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('\n✅ MongoDB connected');

    // Import AFTER connection
    const User = require('../models/User');

    const email    = (process.env.ADMIN_EMAIL    || 'admin@jobnest.com').toLowerCase().trim();
    const password =  process.env.ADMIN_PASSWORD || 'Admin@JobNest2024!';

    // 1. Nuke ALL old admin accounts
    const removed = await User.deleteMany({ role: 'admin' });
    if (removed.deletedCount > 0)
      console.log(`🗑️  Removed ${removed.deletedCount} old admin(s)`);

    // 2. Hash password manually (bypasses pre-save hook issues)
    const salt = await bcrypt.genSalt(12);
    const hash = await bcrypt.hash(password, salt);

    // 3. Insert raw — using insertOne so NO pre-save hook fires
    const col = mongoose.connection.collection('users');
    await col.insertOne({
      name:        'Super Admin',
      email,
      password:    hash,
      role:        'admin',
      isVerified:  true,
      isActive:    true,
      avatar:      '',
      resume:      '',
      skills:      [],
      experience:  '',
      location:    '',
      country:     '',
      bio:         '',
      companyName: '',
      companyLogo: '',
      companyWebsite: '',
      companySize: '',
      industry:    '',
      companyDescription: '',
      refreshToken: '',
      createdAt:   new Date(),
      updatedAt:   new Date()
    });

    // 4. Verify the hash works
    const verify = await bcrypt.compare(password, hash);
    if (!verify) {
      console.error('❌ CRITICAL: Hash verification failed!');
      process.exit(1);
    }

    // 5. Confirm admin in DB
    const saved = await col.findOne({ email, role: 'admin' });
    if (!saved) {
      console.error('❌ CRITICAL: Admin not found in DB after insert!');
      process.exit(1);
    }

    console.log('\n🎉 Admin ready!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📧 Email   :', email);
    console.log('🔑 Password:', password);
    console.log('🔗 URL     : http://localhost:5173/admin-sunset-river');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    process.exit(0);

  } catch (err) {
    console.error('\n❌ Seed error:', err.message);
    if (err.message?.includes('ECONNREFUSED'))
      console.error('   → Is MongoDB running? Run: mongod');
    process.exit(1);
  }
};

seedAdmin();
