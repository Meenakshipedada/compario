import React from 'react';
import { motion } from 'framer-motion';
import { FiUsers, FiAward, FiGlobe, FiHeart } from 'react-icons/fi';

const About = () => {
  const team = [
    {
      name: 'Alex Johnson',
      role: 'Founder & CEO',
      image: 'https://ui-avatars.com/api/?name=Alex+Johnson&background=4f46e5&color=fff',
    },
    {
      name: 'Sarah Chen',
      role: 'Head of Product',
      image: 'https://ui-avatars.com/api/?name=Sarah+Chen&background=7c3aed&color=fff',
    },
    {
      name: 'Mike Williams',
      role: 'Lead Developer',
      image: 'https://ui-avatars.com/api/?name=Mike+Williams&background=2563eb&color=fff',
    },
  ];

  const values = [
    {
      icon: <FiUsers className="w-6 h-6" />,
      title: 'Customer First',
      desc: 'We prioritize our users in every decision we make',
    },
    {
      icon: <FiAward className="w-6 h-6" />,
      title: 'Transparency',
      desc: 'No hidden fees, no misleading prices',
    },
    {
      icon: <FiGlobe className="w-6 h-6" />,
      title: 'Global Reach',
      desc: 'Comparing prices across the globe',
    },
    {
      icon: <FiHeart className="w-6 h-6" />,
      title: 'Passion',
      desc: 'We love helping people save money',
    },
  ];

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="container mx-auto max-w-6xl">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            About <span className="gradient-text">Compario</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            We're on a mission to make online shopping smarter and more affordable for everyone
          </p>
        </motion.div>

        {/* Story */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-white rounded-2xl shadow-xl p-8 md:p-12 mb-16"
        >
          <h2 className="text-3xl font-bold mb-6">Our Story</h2>
          <p className="text-gray-600 text-lg leading-relaxed mb-4">
            Founded in 2024, Compario was born from a simple idea: shopping shouldn't be complicated. 
            We realized that finding the best price for a product often meant visiting multiple websites, 
            comparing manually, and still missing out on better deals.
          </p>
          <p className="text-gray-600 text-lg leading-relaxed">
            That's why we built Compario - an AI-powered platform that does the hard work for you. 
            Just upload a photo of any product, and we'll instantly find the best prices across all 
            major stores. No more tab-hopping, no more second-guessing.
          </p>
        </motion.div>

        {/* Values */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-16"
        >
          <h2 className="text-3xl font-bold text-center mb-12">Our Values</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-xl shadow-lg p-6 text-center"
              >
                <div className="w-12 h-12 mx-auto mb-4 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600">
                  {value.icon}
                </div>
                <h3 className="text-xl font-bold mb-2">{value.title}</h3>
                <p className="text-gray-600">{value.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Team */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-16"
        >
          <h2 className="text-3xl font-bold text-center mb-12">Meet Our Team</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {team.map((member, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-xl shadow-lg p-6 text-center"
              >
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-32 h-32 mx-auto mb-4 rounded-full"
                />
                <h3 className="text-xl font-bold mb-1">{member.name}</h3>
                <p className="text-gray-600">{member.role}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default About;