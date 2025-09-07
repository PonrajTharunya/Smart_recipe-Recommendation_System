import React, { useState } from 'react';
import emailjs from '@emailjs/browser';

const EmailDebugTest: React.FC = () => {
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<string>('');

  // Your exact configuration
  const SERVICE_ID = 'service_hkn6dgl';
  const TEMPLATE_ID = 'template_el6h644';
  const PUBLIC_KEY = 'ymsgiCcc5IzzRF8Nw';

  const testBasicEmailJS = async () => {
    if (!email) {
      setResult('Please enter an email address');
      return;
    }

    setSending(true);
    setResult('Testing EmailJS configuration...');

    try {
      console.log('=== EmailJS Debug Test ===');
      console.log('Service ID:', SERVICE_ID);
      console.log('Template ID:', TEMPLATE_ID);
      console.log('Public Key:', PUBLIC_KEY);
      console.log('Target Email:', email);

      // Initialize EmailJS
      emailjs.init(PUBLIC_KEY);
      console.log('EmailJS initialized');

      // Prepare template parameters
      const templateParams = {
        title: 'Test Email from ShopMart - Debug',
        toemail: email,
        name: 'Debug Test User',
        time: new Date().toLocaleString(),
        message: 'This is a simple debug test email to verify EmailJS configuration is working correctly.'
      };

      console.log('Template Parameters:', templateParams);

      // Send email using direct emailjs.send
      const response = await emailjs.send(
        SERVICE_ID,
        TEMPLATE_ID,
        templateParams
      );

      console.log('EmailJS Response:', response);

      if (response.status === 200) {
        setResult(`✅ SUCCESS! Email sent successfully.\nStatus: ${response.status}\nText: ${response.text}`);
      } else {
        setResult(`❌ FAILED! Status: ${response.status}\nText: ${response.text}`);
      }

    } catch (error) {
      console.error('EmailJS Error:', error);
      
      let errorMessage = '❌ ERROR: ';
      if (error instanceof Error) {
        errorMessage += error.message;
        
        // Check for specific error types
        if (error.message.includes('401')) {
          errorMessage += '\n\n🔑 Authentication Error - Check your Public Key';
        } else if (error.message.includes('404')) {
          errorMessage += '\n\n📧 Template/Service Not Found - Check your Service ID and Template ID';
        } else if (error.message.includes('CORS')) {
          errorMessage += '\n\n🌐 CORS Error - Check your EmailJS domain settings';
        }
      } else {
        errorMessage += JSON.stringify(error);
      }
      
      setResult(errorMessage);
    } finally {
      setSending(false);
    }
  };

  const testWithJQueryMethod = async () => {
    if (!email) {
      setResult('Please enter an email address');
      return;
    }

    setSending(true);
    setResult('Testing with jQuery-style method...');

    try {
      // Test using the method from your example
      const data = {
        service_id: SERVICE_ID,
        template_id: TEMPLATE_ID,
        user_id: PUBLIC_KEY,
        template_params: {
          title: 'Test Email from ShopMart - jQuery Style',
          toemail: email,
          name: 'jQuery Test User',
          time: new Date().toLocaleString(),
          message: 'This is a test using the jQuery-style method you provided.'
        }
      };

      console.log('jQuery-style data:', data);

      const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
      });

      console.log('Fetch response:', response);

      if (response.ok) {
        const responseText = await response.text();
        setResult(`✅ SUCCESS with jQuery method!\nStatus: ${response.status}\nResponse: ${responseText}`);
      } else {
        const errorText = await response.text();
        setResult(`❌ FAILED with jQuery method!\nStatus: ${response.status}\nError: ${errorText}`);
      }

    } catch (error) {
      console.error('jQuery method error:', error);
      setResult(`❌ jQuery method error: ${error}`);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-8 p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-6 text-center">EmailJS Debug Test</h2>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Test Email Address
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter your email to test"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={testBasicEmailJS}
            disabled={sending}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            {sending ? 'Testing...' : 'Test Basic EmailJS'}
          </button>

          <button
            onClick={testWithJQueryMethod}
            disabled={sending}
            className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:opacity-50"
          >
            {sending ? 'Testing...' : 'Test jQuery Method'}
          </button>
        </div>

        {result && (
          <div className={`p-4 rounded-md text-sm whitespace-pre-wrap ${
            result.includes('✅') ? 'bg-green-50 text-green-700 border border-green-200' : 
            'bg-red-50 text-red-700 border border-red-200'
          }`}>
            {result}
          </div>
        )}

        <div className="mt-6 p-4 bg-gray-50 rounded-md text-xs text-gray-600">
          <h3 className="font-bold mb-2">Configuration Being Tested:</h3>
          <ul className="list-disc list-inside space-y-1">
            <li>Service ID: {SERVICE_ID}</li>
            <li>Template ID: {TEMPLATE_ID}</li>
            <li>Public Key: {PUBLIC_KEY}</li>
          </ul>
          <p className="mt-2 text-xs">
            <strong>Note:</strong> Check the browser console (F12) for detailed logs during testing.
          </p>
        </div>
      </div>
    </div>
  );
};

export default EmailDebugTest;