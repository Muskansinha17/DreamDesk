const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Job = require('./models/job');
const bcrypt = require('bcryptjs');

dotenv.config();

const sampleJobs = [
  {
    title: 'Frontend Developer',
    company: 'Meta',
    location: 'Menlo Park, CA',
    salary: '$100,000 - $150,000',
    description: 'Join our team to build the next generation of social experiences.',
    requirements: 'React, JavaScript, TypeScript, CSS, Redux',
  },
  {
    title: 'Backend Engineer',
    company: 'Amazon',
    location: 'Seattle, WA',
    salary: '$130,000 - $180,000',
    description: 'Build scalable backend systems for millions of users.',
    requirements: 'Node.js, Python, MongoDB, PostgreSQL, AWS',
  },
  {
    title: 'Full Stack Developer',
    company: 'Google',
    location: 'Mountain View, CA',
    salary: '$140,000 - $200,000',
    description: 'Work on cutting-edge web technologies and applications.',
    requirements: 'React, Node.js, MongoDB, Docker, Kubernetes',
  },
  {
    title: 'DevOps Engineer',
    company: 'Microsoft',
    location: 'Redmond, WA',
    salary: '$120,000 - $170,000',
    description: 'Manage and optimize our cloud infrastructure.',
    requirements: 'AWS, Azure, Docker, Kubernetes, CI/CD, Terraform',
  },
  {
    title: 'Data Scientist',
    company: 'Netflix',
    location: 'Los Gatos, CA',
    salary: '$150,000 - $220,000',
    description: 'Analyze user data to improve recommendations.',
    requirements: 'Python, Machine Learning, SQL, TensorFlow, Pandas',
  },
  {
    title: 'Mobile Developer',
    company: 'Apple',
    location: 'Cupertino, CA',
    salary: '$130,000 - $190,000',
    description: 'Build beautiful iOS applications.',
    requirements: 'Swift, Objective-C, iOS SDK, Xcode, REST APIs',
  },
  {
    title: 'UI/UX Designer',
    company: 'Adobe',
    location: 'San Jose, CA',
    salary: '$90,000 - $140,000',
    description: 'Design intuitive and beautiful user interfaces.',
    requirements: 'Figma, Sketch, Adobe XD, Prototyping, User Research',
  },
  {
    title: 'Product Manager',
    company: 'Spotify',
    location: 'New York, NY',
    salary: '$110,000 - $160,000',
    description: 'Lead product strategy for our music platform.',
    requirements: 'Product Strategy, Agile, Analytics, Communication',
  },
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected!');

    let recruiter = await User.findOne({ email: 'recruiter@dreamdesk.com' });
    
    if (!recruiter) {
      const hashedPassword = await bcrypt.hash('password123', 10);
      recruiter = await User.create({
        name: 'DreamDesk Recruiter',
        email: 'recruiter@dreamdesk.com',
        password: hashedPassword,
        role: 'recruiter',
      });
      console.log('Recruiter created!');
    }

    await Job.deleteMany({});
    console.log('Existing jobs cleared!');

    const jobs = sampleJobs.map(job => ({
      ...job,
      postedBy: recruiter._id,
    }));

    await Job.insertMany(jobs);
    console.log(`${sampleJobs.length} sample jobs added!`);

    console.log('\n✅ Database seeded successfully!');
    console.log('\nRecruiter Login:');
    console.log('Email: recruiter@dreamdesk.com');
    console.log('Password: password123');
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();