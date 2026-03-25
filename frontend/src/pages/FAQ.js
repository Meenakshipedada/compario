import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiChevronDown } from 'react-icons/fi';

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const faqs = [
    {
      question: 'How does Compario work?',
      answer: 'Simply upload a photo of any product, and our AI will identify it. We then search across 10+ major stores to find the best prices for that exact product.',
    },
    {
      question: 'Is Compario free to use?',
      answer: 'Yes! Compario is completely free for all users. We make money through affiliate commissions when you purchase through our links, at no extra cost to you.',
    },
    {
      question: 'Which stores do you compare?',
      answer: 'We compare prices from Amazon, Flipkart, Croma, Reliance Digital, Vijay Sales, Poorvika, and brand stores like Apple, Samsung, Mi, and OnePlus.',
    },
    {
      question: 'How accurate is the price comparison?',
      answer: 'We update prices in real-time to ensure accuracy. However, prices may change during checkout, so we recommend verifying before purchase.',
    },
    {
      question: 'Do I need to create an account?',
      answer: 'You can use basic comparison without an account. However, creating an account lets you save wishlists, set price alerts, and track price history.',
    },
    {
      question: 'How do I know which store has the best price?',
      answer: 'We highlight the lowest price and show you all options sorted by price. You can also see ratings, delivery options, and seller information.',
    },
    {
      question: 'Can I track price changes?',
      answer: 'Yes! Create an account and add products to your wishlist to get notifications when prices drop.',
    },
    {
      question: 'Is my data secure?',
      answer: 'Absolutely. We never share your personal information and use industry-standard encryption to protect your data.',
    },
  ];

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="container mx-auto max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Frequently Asked <span className="gradient-text">Questions</span>
          </h1>
          <p className="text-xl text-gray-600">
            Find answers to common questions about Compario
          </p>
        </motion.div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white rounded-xl shadow-lg overflow-hidden"
            >
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-gray-50 transition-colors"
              >
                <span className="font-semibold text-gray-800">{faq.question}</span>
                <FiChevronDown
                  className={`w-5 h-5 text-gray-500 transition-transform duration-300 ${
                    openIndex === index ? 'transform rotate-180' : ''
                  }`}
                />
              </button>
              
              <AnimatePresence>
                {openIndex === index && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="px-6 pb-4 text-gray-600">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>

        {/* Still have questions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-12 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-8 text-white text-center"
        >
          <h2 className="text-2xl font-bold mb-4">Still have questions?</h2>
          <p className="mb-6 opacity-90">
            Can't find the answer you're looking for? Please contact our support team.
          </p>
          <button className="bg-white text-indigo-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
            Contact Support
          </button>
        </motion.div>
      </div>
    </div>
  );
};

export default FAQ;