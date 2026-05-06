/**
 * Chatbot Component
 * Floating chatbot widget in bottom right corner
 * Provides information about products and features available on the page
 */

import { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hi! I'm your GreenKart assistant. I can help you learn about our eco-friendly products, sustainability features, and how to shop sustainably. What would you like to know?",
      sender: 'bot',
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const location = useLocation();

  // Auto-scroll to bottom when new messages are added
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Knowledge base for the chatbot
  const getBotResponse = (userMessage) => {
    const message = userMessage.toLowerCase();

    // Product-related questions
    if (message.includes('product') || message.includes('item') || message.includes('available')) {
      return "We offer a wide range of eco-friendly products including bottom wear (pants, trousers, skirts, jeans), top wear (coats, shirts, t-shirts, hoodies, jackets), and dresses. All our products come with detailed carbon footprint information and sustainability scores.";
    }

    // Sustainability questions
    if (message.includes('sustainab') || message.includes('eco') || message.includes('carbon') || message.includes('green')) {
      return "GreenKart focuses on sustainability! Each product shows its carbon footprint, eco-score (0-100), and impact level (Low/Medium/High). We calculate emissions based on materials, transport, and packaging. Look for products with low carbon impact and high eco-scores!";
    }

    // Shopping questions
    if (message.includes('buy') || message.includes('purchase') || message.includes('cart') || message.includes('checkout')) {
      return "To shop: 1) Browse products on the Products page, 2) Click 'Add to Cart' on items you like, 3) View your cart in the sidebar, 4) Go to Checkout to complete your purchase. We also show your total carbon savings!";
    }

    // Account questions
    if (message.includes('login') || message.includes('register') || message.includes('account') || message.includes('sign')) {
      return "You can create an account to track your purchases and carbon savings. Click 'Login' or 'Register' in the top navigation. Your purchase history helps us show your environmental impact over time!";
    }

    // Admin questions
    if (message.includes('admin') || message.includes('manage')) {
      return "Admin features are available for store management. Contact support if you need access to product management tools.";
    }

    // Payment questions
    if (message.includes('payment') || message.includes('pay') || message.includes('upi')) {
      return "We accept UPI payments for fast, secure transactions. During checkout, you'll see UPI payment options with QR codes for easy mobile payments.";
    }

    // Location/page specific responses
    if (location.pathname === '/products') {
      return "You're on our Products page! You can filter by category (bottom wear, top wear, dresses), sort by price or eco-score, and see detailed carbon information for each item. Click any product to learn more!";
    }

    if (location.pathname === '/product') {
      return "This is a product detail page. Here you can see the full product information, carbon footprint breakdown, sustainability features, and add the item to your cart.";
    }

    if (location.pathname === '/checkout') {
      return "Welcome to checkout! Here you can review your cart, enter shipping details, and complete your purchase. We'll show you the total carbon impact of your order.";
    }

    // Default responses
    if (message.includes('hello') || message.includes('hi') || message.includes('hey')) {
      return "Hello! Welcome to GreenKart. I'm here to help you shop sustainably. What would you like to know about our eco-friendly products?";
    }

    if (message.includes('help') || message.includes('what can you do')) {
      return "I can help you with: 🛍️ Product information and availability, 🌱 Sustainability and carbon footprint details, 🛒 Shopping guidance, 💳 Payment information, 👤 Account and login help. What specific question do you have?";
    }

    if (message.includes('thank')) {
      return "You're welcome! Happy shopping sustainably at GreenKart! 🌿";
    }

    // Fallback response
    return "I'm here to help with questions about GreenKart's products, sustainability features, and shopping. Could you please rephrase your question or ask about something specific like products, carbon footprint, or shopping?";
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    // Add user message
    const userMessage = {
      id: messages.length + 1,
      text: inputMessage,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);

    // Simulate typing delay
    setTimeout(() => {
      const botResponse = getBotResponse(inputMessage);
      const botMessage = {
        id: messages.length + 2,
        text: botResponse,
        sender: 'bot',
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMessage]);
      setIsTyping(false);
    }, 1000 + Math.random() * 1000); // Random delay between 1-2 seconds
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <>
      {/* Chatbot Icon - Bottom Right */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="bg-green-600 hover:bg-green-700 text-white p-4 rounded-full shadow-lg transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-4 focus:ring-green-300"
          aria-label="Open chatbot"
        >
          {isOpen ? (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          )}
        </button>
      </div>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-20 right-6 w-80 h-96 bg-white rounded-lg shadow-2xl z-50 flex flex-col border border-gray-200">
          {/* Header */}
          <div className="bg-green-600 text-white p-4 rounded-t-lg flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold">GreenKart Assistant</h3>
                <p className="text-xs opacity-90">Eco-friendly shopping help</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white hover:text-gray-200 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs px-4 py-2 rounded-lg ${
                    message.sender === 'user'
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  <p className="text-sm">{message.text}</p>
                  <p className={`text-xs mt-1 ${
                    message.sender === 'user' ? 'text-green-100' : 'text-gray-500'
                  }`}>
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-gray-100 px-4 py-2 rounded-lg">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="border-t border-gray-200 p-4">
            <div className="flex space-x-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me anything about GreenKart..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
                disabled={isTyping}
              />
              <button
                onClick={handleSendMessage}
                disabled={!inputMessage.trim() || isTyping}
                className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Chatbot;