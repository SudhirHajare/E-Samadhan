/**
 * E-Samadhan Database Seed Script
 *
 * Creates:
 *   - 1 Admin
 *   - 5 Officers (assigned to wards)
 *   - 10 Citizens
 *   - 1200 Issues (randomly distributed)
 *   - Some ratings for resolved issues
 *
 * Run: npm run seed
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const User = require('../models/User');
const Issue = require('../models/Issue');
const Rating = require('../models/Rating');

// ── Seed data ──────────────────────────────────────────────

const WARDS = ['Ward-1', 'Ward-2', 'Ward-3', 'Ward-4', 'Ward-5'];

const DEPARTMENTS = [
  'Public Works',
  'Water Supply',
  'Electricity Board',
  'Sanitation',
  'Urban Development',
];

const CATEGORIES = [
  'road',
  'water',
  'electricity',
  'sanitation',
  'drainage',
  'streetlight',
  'garbage',
  'park',
  'building',
  'noise',
  'encroachment',
  'other',
];

const PRIORITIES = ['low', 'medium', 'high', 'critical'];
const STATUSES = ['pending', 'assigned', 'in-progress', 'resolved', 'rejected'];

const STREETS = [
  'MG Road', 'Station Road', 'Gandhi Nagar', 'Nehru Colony', 'Civil Lines',
  'Sadar Bazar', 'Mall Road', 'Ring Road', 'Tilak Nagar', 'Shastri Nagar',
  'Rajendra Nagar', 'Subhash Chowk', 'Lal Bagh', 'Indira Market', 'Vikas Nagar',
  'Patel Colony', 'Ambedkar Road', 'Jyoti Nagar', 'Govind Puri', 'Krishna Nagar',
];

const ISSUE_TEMPLATES = {
  road: [
    { title: 'Pothole on main road', desc: 'Large pothole causing accidents near {street}. Vehicles have been damaged.' },
    { title: 'Road caved in after rain', desc: 'The road surface has collapsed at {street} due to heavy rains. Urgent repair needed.' },
    { title: 'Speed breaker damaged', desc: 'Speed breaker near {street} is broken and causing vehicle damage.' },
    { title: 'Road divider broken', desc: 'The road divider at {street} junction is broken, causing traffic confusion.' },
    { title: 'Unpaved road needs attention', desc: 'The road at {street} is unpaved and becomes muddy during monsoon season.' },
  ],
  water: [
    { title: 'Water supply disruption', desc: 'No water supply for 3 days in {street}. Residents are suffering.' },
    { title: 'Contaminated water supply', desc: 'Water coming from taps in {street} is yellowish and has bad odor.' },
    { title: 'Water pipe leakage', desc: 'Major water pipe leaking at {street}. Water is being wasted continuously.' },
    { title: 'Low water pressure', desc: 'Extremely low water pressure at {street}. Upper floors not getting water.' },
    { title: 'Water meter malfunction', desc: 'Water meter at {street} showing incorrect readings. Bills are inflated.' },
  ],
  electricity: [
    { title: 'Power outage in area', desc: 'Frequent power cuts at {street}. No electricity for hours daily.' },
    { title: 'Transformer malfunction', desc: 'Transformer near {street} sparking and making loud noise. Very dangerous.' },
    { title: 'Electric pole tilting', desc: 'An electric pole at {street} is tilting dangerously and may fall.' },
    { title: 'Exposed wires hanging', desc: 'Low hanging exposed electrical wires at {street}. Extremely hazardous.' },
    { title: 'Voltage fluctuation issue', desc: 'Severe voltage fluctuations at {street} damaging household appliances.' },
  ],
  sanitation: [
    { title: 'Garbage not collected', desc: 'No garbage collection at {street} for a week. Trash piling up.' },
    { title: 'Open defecation problem', desc: 'Open defecation issue near {street} park. Health hazard for residents.' },
    { title: 'Public toilet not maintained', desc: 'Public toilet at {street} is in terrible condition. Needs cleaning and repair.' },
    { title: 'Stray animal menace', desc: 'Large number of stray dogs at {street}. Residents fear for children safety.' },
    { title: 'Dead animal on road', desc: 'Dead animal lying on {street} for days. No one is removing it. Foul smell.' },
  ],
  drainage: [
    { title: 'Blocked drain causing flooding', desc: 'Drain at {street} is blocked, causing water logging during rain.' },
    { title: 'Open drain near school', desc: 'Open drain near the school on {street}. Children at risk of falling in.' },
    { title: 'Sewage overflow on street', desc: 'Sewage overflowing on {street}. Unbearable smell and health hazard.' },
    { title: 'Manhole cover missing', desc: 'Manhole cover missing at {street}. Someone might fall in, very dangerous.' },
    { title: 'Drainage construction incomplete', desc: 'Drainage work at {street} started months ago but left incomplete.' },
  ],
  streetlight: [
    { title: 'Street lights not working', desc: 'All street lights at {street} are off. Area is completely dark at night.' },
    { title: 'Flickering street light', desc: 'Street light at {street} flickering continuously. Annoying and unsafe.' },
    { title: 'Broken street light pole', desc: 'Street light pole at {street} is broken and lying on footpath.' },
    { title: 'New street lights needed', desc: '{street} area has no street lights at all. Residents demand installation.' },
  ],
  garbage: [
    { title: 'Garbage dumping ground issue', desc: 'Unauthorized garbage dumping at {street}. Attracting mosquitoes and rats.' },
    { title: 'Overflowing garbage bin', desc: 'Garbage bin at {street} overflowing for days. No collection happening.' },
    { title: 'Construction debris on road', desc: 'Construction debris dumped at {street}. Blocking half the road.' },
    { title: 'Burning garbage creating pollution', desc: 'People burning garbage at {street}. Causing air pollution and breathing issues.' },
  ],
  park: [
    { title: 'Park playground equipment broken', desc: 'Swings and slides at {street} park are broken. Children getting hurt.' },
    { title: 'Park not maintained', desc: 'Park at {street} has overgrown grass, broken benches, and no lighting.' },
    { title: 'Park occupied by encroachers', desc: 'Local park at {street} being used for parking by commercial vehicles.' },
  ],
  building: [
    { title: 'Illegal construction in progress', desc: 'Illegal construction happening at {street} without any permits.' },
    { title: 'Building in dangerous condition', desc: 'Old building at {street} in dilapidated condition. Might collapse anytime.' },
    { title: 'Community hall needs repair', desc: 'Community hall at {street} roof leaking. Walls have large cracks.' },
  ],
  noise: [
    { title: 'Loud noise from factory', desc: 'Factory near {street} making excessive noise beyond permitted hours.' },
    { title: 'Late night DJ and loudspeakers', desc: 'Regular late night parties at {street} with extremely loud music.' },
    { title: 'Construction noise early morning', desc: 'Construction at {street} starting at 5 AM. Disturbing entire neighborhood.' },
  ],
  encroachment: [
    { title: 'Footpath encroachment by vendors', desc: 'Street vendors have encroached the entire footpath at {street}.' },
    { title: 'Public land encroachment', desc: 'Someone has encroached government land at {street} and built a structure.' },
    { title: 'Road encroachment by shop owners', desc: 'Shop owners at {street} extending shops onto the road. Traffic congestion.' },
  ],
  other: [
    { title: 'Stagnant water breeding mosquitoes', desc: 'Stagnant water at {street} breeding mosquitoes. Dengue cases reported.' },
    { title: 'Traffic signal not working', desc: 'Traffic signal at {street} junction not functioning. Causing accidents.' },
    { title: 'Missing signboards', desc: 'Road signboards missing at {street}. Visitors unable to find directions.' },
    { title: 'Pedestrian crossing needed', desc: 'Busy {street} junction needs a pedestrian crossing. Many near-miss incidents.' },
  ],
};

// ── Helper functions ───────────────────────────────────────

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomDate(daysBack) {
  const now = new Date();
  const past = new Date(now.getTime() - daysBack * 24 * 60 * 60 * 1000);
  return new Date(past.getTime() + Math.random() * (now.getTime() - past.getTime()));
}

function randomCoords() {
  // Random coords around a central Indian city (approx Jaipur area)
  return {
    lat: 26.85 + (Math.random() * 0.15 - 0.075),
    lng: 75.75 + (Math.random() * 0.15 - 0.075),
  };
}

// ── Main seed function ─────────────────────────────────────

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await Promise.all([
      User.deleteMany({}),
      Issue.deleteMany({}),
      Rating.deleteMany({}),
    ]);

    // ── 1. Create Admin ──
    console.log('👤 Creating admin...');
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@esamadhan.gov.in',
      password: 'admin123',
      phone: '9000000001',
      role: 'admin',
    });
    console.log(`   ✓ Admin: admin@esamadhan.gov.in / admin123`);

    // ── 2. Create Officers ──
    console.log('👮 Creating officers...');
    const officers = [];
    const officerData = [
      { name: 'Rajesh Kumar', email: 'rajesh.officer@esamadhan.gov.in' },
      { name: 'Priya Sharma', email: 'priya.officer@esamadhan.gov.in' },
      { name: 'Amit Singh', email: 'amit.officer@esamadhan.gov.in' },
      { name: 'Sunita Devi', email: 'sunita.officer@esamadhan.gov.in' },
      { name: 'Vikram Patel', email: 'vikram.officer@esamadhan.gov.in' },
    ];

    for (let i = 0; i < officerData.length; i++) {
      const officer = await User.create({
        name: officerData[i].name,
        email: officerData[i].email,
        password: 'officer123',
        phone: `90000000${i + 10}`,
        role: 'officer',
        ward: WARDS[i],
        department: DEPARTMENTS[i],
      });
      officers.push(officer);
      console.log(`   ✓ Officer: ${officer.email} / officer123 → ${WARDS[i]}`);
    }

    // ── 3. Create Citizens ──
    console.log('🧑 Creating citizens...');
    const citizens = [];
    const citizenData = [
      { name: 'Arjun Mehta', email: 'arjun@gmail.com' },
      { name: 'Sneha Reddy', email: 'sneha@gmail.com' },
      { name: 'Rahul Joshi', email: 'rahul@gmail.com' },
      { name: 'Meena Kumari', email: 'meena@gmail.com' },
      { name: 'Deepak Verma', email: 'deepak@gmail.com' },
      { name: 'Kavita Rani', email: 'kavita@gmail.com' },
      { name: 'Sanjay Gupta', email: 'sanjay@gmail.com' },
      { name: 'Anita Sharma', email: 'anita@gmail.com' },
      { name: 'Manoj Tiwari', email: 'manoj@gmail.com' },
      { name: 'Pooja Singh', email: 'pooja@gmail.com' },
    ];

    for (let i = 0; i < citizenData.length; i++) {
      const citizen = await User.create({
        name: citizenData[i].name,
        email: citizenData[i].email,
        password: 'citizen123',
        phone: `98765432${i.toString().padStart(2, '0')}`,
        role: 'citizen',
      });
      citizens.push(citizen);
    }
    console.log(`   ✓ ${citizens.length} citizens created (password: citizen123)`);

    // ── 4. Create Issues (1200) ──
    console.log('📋 Creating 1200 issues...');
    const issues = [];
    const batchSize = 100;

    for (let batch = 0; batch < 12; batch++) {
      const batchIssues = [];

      for (let i = 0; i < batchSize; i++) {
        const category = randomItem(CATEGORIES);
        const templates = ISSUE_TEMPLATES[category];
        const template = randomItem(templates);
        const street = randomItem(STREETS);
        const ward = randomItem(WARDS);
        const citizen = randomItem(citizens);
        const status = randomItem(STATUSES);
        const createdAt = randomDate(90); // issues from last 90 days

        // Find the officer for this ward
        const wardOfficer = officers.find((o) => o.ward === ward);

        const issueData = {
          title: template.title,
          description: template.desc.replace('{street}', street),
          category,
          priority: randomItem(PRIORITIES),
          status,
          ward,
          location: {
            address: `${street}, ${ward}, City`,
            coordinates: randomCoords(),
          },
          citizen: citizen._id,
          createdAt,
          updatedAt: createdAt,
        };

        // Assign officer for non-pending issues
        if (status !== 'pending' && wardOfficer) {
          issueData.assignedOfficer = wardOfficer._id;
        }

        // Set resolved date for resolved issues
        if (status === 'resolved') {
          const resolvedDate = new Date(
            createdAt.getTime() +
              randomInt(1, 15) * 24 * 60 * 60 * 1000
          );
          issueData.resolvedAt = resolvedDate;
        }

        // Add some remarks for non-pending issues
        if (status !== 'pending' && wardOfficer) {
          const remarkTexts = [
            'Team has been dispatched to inspect the site.',
            'Work order has been issued. Repair scheduled.',
            'Inspected the location. Issue verified.',
            'Work in progress. Expected completion in 3 days.',
            'Issue has been resolved. Please verify.',
            'Forwarded to the concerned department.',
            'Materials procured. Work to begin tomorrow.',
          ];
          const numRemarks = randomInt(1, 3);
          issueData.remarks = [];
          for (let r = 0; r < numRemarks; r++) {
            issueData.remarks.push({
              text: randomItem(remarkTexts),
              by: wardOfficer._id,
              createdAt: new Date(
                createdAt.getTime() + (r + 1) * 24 * 60 * 60 * 1000
              ),
            });
          }
        }

        // Add random upvotes
        const numUpvotes = randomInt(0, 5);
        const shuffledCitizens = [...citizens].sort(() => Math.random() - 0.5);
        issueData.upvotes = shuffledCitizens
          .slice(0, numUpvotes)
          .map((c) => c._id);

        batchIssues.push(issueData);
      }

      const created = await Issue.insertMany(batchIssues);
      issues.push(...created);
      process.stdout.write(`   ✓ Batch ${batch + 1}/12 (${(batch + 1) * batchSize} issues)\r`);
    }
    console.log(`\n   ✓ Total: ${issues.length} issues created`);

    // ── 5. Create Ratings for resolved issues ──
    console.log('⭐ Creating ratings for resolved issues...');
    const resolvedIssues = issues.filter(
      (i) => i.status === 'resolved' && i.assignedOfficer
    );
    let ratingCount = 0;

    for (const issue of resolvedIssues) {
      // ~70% chance of rating
      if (Math.random() < 0.7) {
        try {
          await Rating.create({
            issue: issue._id,
            citizen: issue.citizen,
            officer: issue.assignedOfficer,
            rating: randomInt(2, 5),
            feedback: randomItem([
              'Good work, resolved quickly!',
              'Took a bit long but resolved.',
              'Excellent service. Thank you!',
              'Satisfactory resolution.',
              'Could have been faster.',
              'Very responsive officer.',
              'Issue resolved but came back after a week.',
              'Great job! Keep it up.',
              'Average service.',
              'The officer was very helpful and courteous.',
            ]),
          });
          ratingCount++;
        } catch {
          // Skip duplicate ratings
        }
      }
    }
    console.log(`   ✓ ${ratingCount} ratings created`);

    // ── Summary ──
    console.log('\n═══════════════════════════════════════════');
    console.log('  🌱 SEED COMPLETE');
    console.log('═══════════════════════════════════════════');
    console.log(`  👤 Admin:    1  (admin@esamadhan.gov.in / admin123)`);
    console.log(`  👮 Officers: ${officers.length}  (password: officer123)`);
    console.log(`  🧑 Citizens: ${citizens.length} (password: citizen123)`);
    console.log(`  📋 Issues:   ${issues.length}`);
    console.log(`  ⭐ Ratings:  ${ratingCount}`);
    console.log('═══════════════════════════════════════════');
    console.log('\nLogin Credentials:');
    console.log('  Admin:   admin@esamadhan.gov.in / admin123');
    console.log('  Officer: rajesh.officer@esamadhan.gov.in / officer123');
    console.log('  Citizen: arjun@gmail.com / citizen123');
    console.log('═══════════════════════════════════════════\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
}

seed();
