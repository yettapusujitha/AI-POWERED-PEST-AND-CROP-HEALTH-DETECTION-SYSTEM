const mongoose = require('mongoose');
require('dotenv').config();

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/TomatoGuardAI?directConnection=true';

// Import models
const User = require('./models/User');
const Scan = require('./models/Scan');

async function initializeDatabase() {
    try {
        console.log('🔄 Connecting to MongoDB...');
        
        // Connect to MongoDB
        await mongoose.connect(MONGODB_URI);
        
        console.log('✅ Connected to MongoDB');
        console.log(`📊 Database: ${mongoose.connection.db.databaseName}\n`);
        
        // Create collections explicitly
        console.log('🔄 Creating collections...');
        
        // Create Users collection
        try {
            await mongoose.connection.db.createCollection('users');
            console.log('✅ Created "users" collection');
        } catch (error) {
            if (error.code === 48) {
                console.log('ℹ️  "users" collection already exists');
            } else {
                throw error;
            }
        }
        
        // Create Scans collection
        try {
            await mongoose.connection.db.createCollection('scans');
            console.log('✅ Created "scans" collection');
        } catch (error) {
            if (error.code === 48) {
                console.log('ℹ️  "scans" collection already exists');
            } else {
                throw error;
            }
        }
        
        // Create indexes for better performance
        console.log('\n🔄 Creating indexes...');
        
        // User email index (already unique from schema, but let's ensure it exists)
        await User.collection.createIndex({ email: 1 }, { unique: true });
        console.log('✅ Created index on users.email (unique)');
        
        // Scan indexes
        await Scan.collection.createIndex({ userId: 1, createdAt: -1 });
        console.log('✅ Created index on scans (userId, createdAt)');
        
        // List all collections
        console.log('\n📋 Collections in database:');
        const collections = await mongoose.connection.db.listCollections().toArray();
        collections.forEach(collection => {
            console.log(`   - ${collection.name}`);
        });
        
        // Get collection stats
        console.log('\n📊 Collection Statistics:');
        const userCount = await User.countDocuments();
        const scanCount = await Scan.countDocuments();
        console.log(`   - users: ${userCount} documents`);
        console.log(`   - scans: ${scanCount} documents`);
        
        console.log('\n✅ Database initialization completed successfully!');
        
    } catch (error) {
        console.error('❌ Error initializing database:', error);
        process.exit(1);
    } finally {
        // Close connection
        await mongoose.connection.close();
        console.log('\n🔌 Database connection closed');
        process.exit(0);
    }
}

// Run initialization
initializeDatabase();

