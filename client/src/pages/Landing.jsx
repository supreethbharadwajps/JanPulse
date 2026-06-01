import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';

const Landing = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAppContext();

  const handleGetStarted = () => {
    if (isAuthenticated) {
      navigate('/dashboard');
    } else {
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-blue-900 text-white">
      {/* Navigation */}
      <nav className="container mx-auto px-4 py-6 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
            <span className="text-xl font-bold">JP</span>
          </div>
          <span className="text-2xl font-bold">JanPulse</span>
        </div>
        <div className="hidden md:flex space-x-8">
          <a href="#features" className="hover:text-blue-300 transition">Features</a>
          <a href="#how-it-works" className="hover:text-blue-300 transition">How It Works</a>
          <a href="#pricing" className="hover:text-blue-300 transition">Pricing</a>
          <a href="#contact" className="hover:text-blue-300 transition">Contact</a>
        </div>
        <button
          onClick={handleGetStarted}
          className="bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded-lg font-medium transition"
        >
          {isAuthenticated ? 'Dashboard' : 'Get Started'}
        </button>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 md:py-24 flex flex-col items-center text-center">
        <h1 className="text-4xl md:text-6xl font-bold max-w-3xl leading-tight">
          AI-Powered Political Intelligence Platform
        </h1>
        <p className="text-xl text-gray-300 mt-6 max-w-2xl">
          Real-time monitoring, sentiment analysis, and actionable insights for political campaigns and public affairs professionals.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row gap-4">
          <button
            onClick={handleGetStarted}
            className="bg-blue-600 hover:bg-blue-700 px-8 py-4 rounded-lg font-medium text-lg transition transform hover:scale-105"
          >
            Start Your Free Trial
          </button>
          <button className="bg-gray-800 hover:bg-gray-700 px-8 py-4 rounded-lg font-medium text-lg transition border border-gray-600">
            Watch Demo
          </button>
        </div>
        <div className="mt-16 w-full max-w-4xl rounded-xl overflow-hidden shadow-2xl border border-gray-700">
          <img
            src="https://placehold.co/800x400/1e293b/64748b?text=Dashboard+Preview"
            alt="JanPulse Dashboard"
            className="w-full h-auto"
          />
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="container mx-auto px-4 py-16 md:py-24">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold">Powerful Features for Political Intelligence</h2>
          <p className="text-gray-400 mt-4">
            Comprehensive tools to monitor, analyze, and respond to political discourse in real-time.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            {
              title: "Mention Intelligence Feed",
              description: "Aggregate mentions from Twitter/X, Reddit, RSS news feeds, and YouTube in one centralized feed.",
              icon: "📢"
            },
            {
              title: "Sentiment Analysis Engine",
              description: "AI-powered sentiment classification using advanced NLP to understand public opinion.",
              icon: "🧠"
            },
            {
              title: "Constituency Issue Radar",
              description: "NLP topic extraction and clustering to identify key issues in your constituency.",
              icon: "📍"
            },
            {
              title: "Viral Talk Tracker",
              description: "Detection of viral content with alert system to stay ahead of trending topics.",
              icon: "🔥"
            },
            {
              title: "Social Media Analytics",
              description: "Performance tracking for politician's own social accounts with engagement metrics.",
              icon: "📊"
            },
            {
              title: "Opposition & Party Monitor",
              description: "Comparison with rivals and party-level sentiment to understand the competitive landscape.",
              icon: "👁️"
            }
          ].map((feature, index) => (
            <div key={index} className="bg-gray-800 rounded-xl p-6 hover:bg-gray-750 transition">
              <div className="text-4xl mb-4">{feature.icon}</div>
              <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
              <p className="text-gray-400">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="container mx-auto px-4 py-16 md:py-24 bg-gray-800 rounded-3xl mx-4 md:mx-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold">How JanPulse Works</h2>
          <p className="text-gray-400 mt-4">
            Get started in minutes with our simple setup process.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              step: "01",
              title: "Connect Your Accounts",
              description: "Link your social media accounts and configure data sources in minutes."
            },
            {
              step: "02",
              title: "Real-time Monitoring",
              description: "Our AI continuously monitors and analyzes political discourse across platforms."
            },
            {
              step: "03",
              title: "Actionable Insights",
              description: "Receive alerts and insights to inform your campaign strategy."
            }
          ].map((step, index) => (
            <div key={index} className="text-center">
              <div className="w-16 h-16 rounded-full bg-blue-600 flex items-center justify-center text-xl font-bold mx-auto mb-4">
                {step.step}
              </div>
              <h3 className="text-xl font-bold mb-2">{step.title}</h3>
              <p className="text-gray-400">{step.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold">Trusted by Political Professionals</h2>
          <p className="text-gray-400 mt-4">
            Join thousands of political teams who rely on JanPulse for campaign intelligence.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <div className="bg-gray-800 rounded-xl p-6">
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold mr-4">
                JD
              </div>
              <div>
                <div className="font-bold">John Doe</div>
                <div className="text-gray-400 text-sm">Campaign Manager</div>
              </div>
            </div>
            <p className="text-gray-300 italic">
              "JanPulse has transformed how we monitor public sentiment. The real-time alerts have helped us respond to issues before they become crises."
            </p>
          </div>

          <div className="bg-gray-800 rounded-xl p-6">
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center text-white font-bold mr-4">
                AS
              </div>
              <div>
                <div className="font-bold">Alice Smith</div>
                <div className="text-gray-400 text-sm">Political Strategist</div>
              </div>
            </div>
            <p className="text-gray-300 italic">
              "The sentiment analysis engine is incredibly accurate. It's like having a team of analysts working 24/7 to understand public opinion."
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 py-16 md:py-24 text-center">
        <div className="max-w-3xl mx-auto bg-gradient-to-r from-blue-900 to-purple-900 rounded-3xl p-8 md:p-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Transform Your Political Strategy?</h2>
          <p className="text-gray-300 mb-8 max-w-2xl mx-auto">
            Join thousands of political professionals who use JanPulse to stay ahead of the conversation.
          </p>
          <button
            onClick={handleGetStarted}
            className="bg-white text-gray-900 hover:bg-gray-200 px-8 py-4 rounded-lg font-medium text-lg transition transform hover:scale-105"
          >
            Start Your Free Trial
          </button>
          <p className="text-gray-400 mt-4 text-sm">
            No credit card required. 14-day free trial.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-12 border-t border-gray-800">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                <span className="text-lg font-bold">JP</span>
              </div>
              <span className="text-xl font-bold">JanPulse</span>
            </div>
            <p className="text-gray-400">
              AI-powered political intelligence for modern campaigns.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-bold mb-4">Product</h3>
            <ul className="space-y-2 text-gray-400">
              <li><a href="#" className="hover:text-white transition">Features</a></li>
              <li><a href="#" className="hover:text-white transition">Pricing</a></li>
              <li><a href="#" className="hover:text-white transition">API</a></li>
              <li><a href="#" className="hover:text-white transition">Integrations</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-bold mb-4">Company</h3>
            <ul className="space-y-2 text-gray-400">
              <li><a href="#" className="hover:text-white transition">About</a></li>
              <li><a href="#" className="hover:text-white transition">Blog</a></li>
              <li><a href="#" className="hover:text-white transition">Careers</a></li>
              <li><a href="#" className="hover:text-white transition">Contact</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-bold mb-4">Legal</h3>
            <ul className="space-y-2 text-gray-400">
              <li><a href="#" className="hover:text-white transition">Privacy</a></li>
              <li><a href="#" className="hover:text-white transition">Terms</a></li>
              <li><a href="#" className="hover:text-white transition">Security</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-500">
          <p>© 2026 JanPulse. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;