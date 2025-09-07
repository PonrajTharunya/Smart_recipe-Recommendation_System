import React, { useState } from 'react';
import { sendTestEmail } from '../services/emailService';

const EmailTestComponent: React.FC = () => {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<string>('');

  const handleSendTest = async () => {
    if (!email || !name) {
      setResult('Please fill in both email and name fields');
      return;
    }

    setSending(true);
    setResult('');

    try {
      const success = await sendTestEmail(email, name);
      if (success) {
        setResult('✅ Test email sent successfully!');
      } else {
        setResult('❌ Failed to send test email');
      }
    } catch (error) {
      setResult(`❌ Error: ${error}`);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-8 p-6 bg-white rounded-lg shadow-md">
      <h3 className="text-lg font-semibold mb-4">Email Service Test</h3>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Test Email Address
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter email to test"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Customer Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter customer name"
          />
        </div>

        <button
          onClick={handleSendTest}
          disabled={sending}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {sending ? 'Sending Test Email...' : 'Send Test Email'}
        </button>

        {result && (
          <div className={`p-3 rounded-md text-sm ${
            result.includes('✅') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
          }`}>
            {result}
          </div>
        )}
      </div>

      <div className="mt-6 p-4 bg-gray-50 rounded-md text-xs text-gray-600">
        <p className="font-medium mb-2">Note:</p>
        <p>This test uses EmailJS service with your configured template. Make sure:</p>
        <ul className="list-disc list-inside space-y-1 mt-2">
          <li>Your EmailJS service is properly configured</li>
          <li>Template ID: template_el6h644</li>
          <li>Service ID: service_hkn6dgl</li>
          <li>Public Key: ymsgiCcc5IzzRF8Nw</li>
        </ul>
      </div>
    </div>
  );
};

export default EmailTestComponent;