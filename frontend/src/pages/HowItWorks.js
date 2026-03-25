
import React from 'react';
import { motion } from 'framer-motion';
import { FiUpload, FiSearch, FiShoppingCart, FiCreditCard } from 'react-icons/fi';

const HowItWorks = () => {
  const steps = [
    {
      icon: <FiUpload className="w-8 h-8" />,
      title: 'Upload Product Image',
      desc: 'Take a photo or upload an image of the product you want to buy',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      icon: <FiSearch className="w-8 h-8" />,
      title: 'AI Recognition',
      desc: 'Our AI instantly identifies the brand and model of your product',
      color: 'from-purple-500 to-pink-500'
    },
    {
      icon: <FiShoppingCart className="w-8 h-8" />,
      title: 'Compare Prices',
      desc: 'We scan 10+ major stores to find the best prices for you',
      color: 'from-green-500 to-emerald-500'
    },
    {
      icon: <FiCreditCard className="w-8 h-8" />,
      title: 'Save Money',
      desc: 'Choose the best deal and save up to 40% on your purchase',
      color: 'from-orange-500 to-red-500'
    }
  ];

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="container mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            How It <span className="gradient-text">Works</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Save money in 4 simple steps
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {steps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="relative"
            >
              <div className="bg-white rounded-2xl shadow-xl p-8 text-center h-full">
                <div className={`w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-r ${step.color} flex items-center justify-center text-white`}>
                  {step.icon}
                </div>
                <h3 className="text-xl font-bold mb-3">{step.title}</h3>
                <p className="text-gray-600">{step.desc}</p>
              </div>
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-1/2 -right-4 text-2xl text-gray-400">→</div>
              )}
            </motion.div>
          ))}
        </div>

        {/* Video/Demo Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-12 text-white text-center"
        >
          <h2 className="text-3xl font-bold mb-4">Ready to start saving?</h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of smart shoppers who save money with Compario
          </p>
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="bg-white text-indigo-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
          >
            Try It Now
          </button>
        </motion.div>
      </div>
    </div>
  );
};

export default HowItWorks;