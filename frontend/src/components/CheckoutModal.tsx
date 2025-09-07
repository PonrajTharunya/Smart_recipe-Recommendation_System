import React, { useState } from 'react';
import { CartResponse } from '../services/api';
import { sendReceiptEmail } from '../services/emailService';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartData: CartResponse;
  sessionId: string;
  onOrderSuccess: (orderNumber: string) => void;
}

interface CustomerInfo {
  name: string;
  email: string;
  phone: string;
  address: string;
}

interface OrderRequest {
  session_id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  delivery_address: string;
  payment_method: 'card' | 'cash_on_delivery';
  notes?: string;
  card_number?: string;
  card_expiry?: string;
  card_cvv?: string;
}

const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  cartData,
  sessionId,
  onOrderSuccess
}) => {
  const [step, setStep] = useState<'customer_info' | 'payment'>('customer_info');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cash_on_delivery'>('cash_on_delivery');
  const [processing, setProcessing] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo>({
    name: '',
    email: '',
    phone: '',
    address: ''
  });
  const [cardDetails, setCardDetails] = useState({
    number: '',
    expiry: '',
    cvv: ''
  });
  const [notes, setNotes] = useState('');

  const handleCustomerInfoChange = (field: keyof CustomerInfo, value: string) => {
    setCustomerInfo(prev => ({ ...prev, [field]: value }));
  };

  const handleCardDetailsChange = (field: string, value: string) => {
    setCardDetails(prev => ({ ...prev, [field]: value }));
  };

  const validateCustomerInfo = () => {
    return customerInfo.name && customerInfo.email && customerInfo.phone && customerInfo.address;
  };

  const validateCardDetails = () => {
    if (paymentMethod === 'cash_on_delivery') return true;
    return cardDetails.number && cardDetails.expiry && cardDetails.cvv;
  };

  const handleNextStep = () => {
    if (validateCustomerInfo()) {
      setStep('payment');
    } else {
      alert('Please fill in all customer information fields.');
    }
  };

  const handleSubmitOrder = async () => {
    if (!validateCardDetails()) {
      alert('Please fill in all payment details.');
      return;
    }

    setProcessing(true);
    
    const orderData: OrderRequest = {
      session_id: sessionId,
      customer_name: customerInfo.name,
      customer_email: customerInfo.email,
      customer_phone: customerInfo.phone,
      delivery_address: customerInfo.address,
      payment_method: paymentMethod,
      notes: notes || undefined
    };

    if (paymentMethod === 'card') {
      orderData.card_number = cardDetails.number;
      orderData.card_expiry = cardDetails.expiry;
      orderData.card_cvv = cardDetails.cvv;
    }

    try {
      const response = await fetch('http://localhost:5000/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData)
      });

      if (response.ok) {
        const result = await response.json();
        
        // Send email receipt
        setSendingEmail(true);
        try {
          const emailSent = await sendReceiptEmail(result.order);
          
          if (emailSent) {
            alert(`Order placed successfully! Receipt has been sent to ${customerInfo.email} and is also available for download.`);
          } else {
            alert('Order placed successfully! PDF receipt is available for download. (Email sending failed - please check your email configuration)');
          }
        } catch (emailError) {
          console.error('Email sending error:', emailError);
          alert('Order placed successfully! PDF receipt is available for download. (Email sending failed)');
        } finally {
          setSendingEmail(false);
        }
        
        onOrderSuccess(result.order.order_number);
        onClose();
        
        // Reset form
        setStep('customer_info');
        setCustomerInfo({ name: '', email: '', phone: '', address: '' });
        setCardDetails({ number: '', expiry: '', cvv: '' });
        setNotes('');
        setPaymentMethod('cash_on_delivery');
      } else {
        const errorData = await response.json();
        alert(`Failed to place order: ${errorData.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Failed to place order. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] overflow-hidden">
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose}></div>
      
      <div 
        className="absolute inset-4 bg-white rounded-lg shadow-xl overflow-hidden max-w-2xl mx-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Checkout</h2>
              <p className="text-gray-600 mt-1">
                Step {step === 'customer_info' ? '1' : '2'} of 2 - {step === 'customer_info' ? 'Customer Information' : 'Payment'}
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {step === 'customer_info' ? (
              <div className="space-y-6">
                {/* Order Summary */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-3">Order Summary</h3>
                  <div className="space-y-2">
                    {cartData.cart_items.map((item) => (
                      <div key={item.id} className="flex justify-between items-center text-sm">
                        <span>{item.product.ingredient_product_name} x {item.quantity}</span>
                        <span>Rs. {(item.product.ingredient_product_price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                    <div className="border-t pt-2 mt-2">
                      <div className="flex justify-between items-center font-semibold">
                        <span>Total ({cartData.total_items} items)</span>
                        <span>Rs. {cartData.total_amount.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Customer Information Form */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-900">Customer Information</h3>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={customerInfo.name}
                      onChange={(e) => handleCustomerInfoChange('name', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="Enter your full name"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      value={customerInfo.email}
                      onChange={(e) => handleCustomerInfoChange('email', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="Enter your email"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      value={customerInfo.phone}
                      onChange={(e) => handleCustomerInfoChange('phone', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="Enter your phone number"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Delivery Address *
                    </label>
                    <textarea
                      value={customerInfo.address}
                      onChange={(e) => handleCustomerInfoChange('address', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                      rows={3}
                      placeholder="Enter your complete delivery address"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Special Instructions (Optional)
                    </label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                      rows={2}
                      placeholder="Any special instructions for delivery..."
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Payment Method Selection */}
                <div>
                  <h3 className="font-semibold text-gray-900 mb-4">Payment Method</h3>
                  <div className="space-y-3">
                    <label className="flex items-center space-x-3">
                      <input
                        type="radio"
                        name="payment_method"
                        value="cash_on_delivery"
                        checked={paymentMethod === 'cash_on_delivery'}
                        onChange={(e) => setPaymentMethod(e.target.value as 'card' | 'cash_on_delivery')}
                        className="text-primary-600"
                      />
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">Cash on Delivery</span>
                        <span className="text-sm text-gray-500">(Pay when you receive your order)</span>
                      </div>
                    </label>

                    <label className="flex items-center space-x-3">
                      <input
                        type="radio"
                        name="payment_method"
                        value="card"
                        checked={paymentMethod === 'card'}
                        onChange={(e) => setPaymentMethod(e.target.value as 'card' | 'cash_on_delivery')}
                        className="text-primary-600"
                      />
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">Credit/Debit Card</span>
                        <span className="text-sm text-gray-500">(Pay now securely online)</span>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Card Details (only if card payment selected) */}
                {paymentMethod === 'card' && (
                  <div className="space-y-4">
                    <h4 className="font-medium text-gray-900">Card Details</h4>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Card Number *
                      </label>
                      <input
                        type="text"
                        value={cardDetails.number}
                        onChange={(e) => handleCardDetailsChange('number', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                        placeholder="1234 5678 9012 3456"
                        maxLength={19}
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Expiry Date *
                        </label>
                        <input
                          type="text"
                          value={cardDetails.expiry}
                          onChange={(e) => handleCardDetailsChange('expiry', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                          placeholder="MM/YY"
                          maxLength={5}
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          CVV *
                        </label>
                        <input
                          type="text"
                          value={cardDetails.cvv}
                          onChange={(e) => handleCardDetailsChange('cvv', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                          placeholder="123"
                          maxLength={4}
                          required
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Order Summary */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-2">Final Order Summary</h4>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>Subtotal ({cartData.total_items} items)</span>
                      <span>Rs. {cartData.total_amount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Delivery Fee</span>
                      <span>Free</span>
                    </div>
                    <div className="border-t pt-1 mt-2">
                      <div className="flex justify-between font-semibold">
                        <span>Total</span>
                        <span>Rs. {cartData.total_amount.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="border-t p-6">
            <div className="flex justify-between items-center">
              {step === 'customer_info' ? (
                <>
                  <button
                    onClick={onClose}
                    className="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleNextStep}
                    className="bg-primary-600 text-white px-6 py-2 rounded-md hover:bg-primary-700"
                  >
                    Next: Payment
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => setStep('customer_info')}
                    className="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                  >
                    Back
                  </button>
                  <button
                    onClick={handleSubmitOrder}
                    disabled={processing || sendingEmail}
                    className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 disabled:opacity-50 flex items-center space-x-2"
                  >
                    {processing || sendingEmail ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span>{processing ? 'Processing Order...' : 'Sending Email...'}</span>
                      </>
                    ) : (
                      <span>Place Order - Rs. {cartData.total_amount.toFixed(2)}</span>
                    )}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutModal;