import emailjs from '@emailjs/browser';

// EmailJS configuration
const SERVICE_ID = 'service_hkn6dgl';
const TEMPLATE_ID = 'template_el6h644';
const PUBLIC_KEY = 'ymsgiCcc5IzzRF8Nw';

// Initialize EmailJS
emailjs.init(PUBLIC_KEY);

interface OrderDetails {
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  delivery_address: string;
  payment_method: string;
  payment_status: string;
  total_amount: number;
  order_items: Array<{
    product: {
      ingredient_product_name: string;
      ingredient_product_price: number;
    };
    quantity: number;
    total_price: number;
  }>;
  created_at: string;
}

export const sendReceiptEmail = async (orderDetails: OrderDetails): Promise<boolean> => {
  try {
    console.log('Sending receipt email for order:', orderDetails.order_number);
    console.log('Customer email:', orderDetails.customer_email);
    
    // Format order items for email
    const itemsHtml = orderDetails.order_items.map(item => 
      `<tr style="border-bottom: 1px solid #eee;">
        <td style="padding: 8px; text-align: left;">${item.product.ingredient_product_name}</td>
        <td style="padding: 8px; text-align: center;">${item.quantity}</td>
        <td style="padding: 8px; text-align: right;">Rs. ${item.product.ingredient_product_price.toFixed(2)}</td>
        <td style="padding: 8px; text-align: right;">Rs. ${item.total_price.toFixed(2)}</td>
      </tr>`
    ).join('');

    // Format the order date
    const orderDate = new Date(orderDetails.created_at).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    // Create the email content
    const emailContent = `
<div style="font-family: system-ui, sans-serif, Arial; font-size: 14px; max-width: 600px; margin: 0 auto;">
  <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px;">
    <h2 style="color: #2c3e50; text-align: center; margin-bottom: 20px;">🛒 ShopMart Order Receipt</h2>
    
    <div style="background-color: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
      <h3 style="color: #27ae60; margin-bottom: 15px;">Order Confirmation</h3>
      <p>Dear ${orderDetails.customer_name},</p>
      <p>Thank you for shopping with ShopMart! Your order has been successfully placed.</p>
      
      <table style="width: 100%; margin: 15px 0;">
        <tr>
          <td style="padding: 5px 0; font-weight: bold;">Order Number:</td>
          <td style="padding: 5px 0;">${orderDetails.order_number}</td>
        </tr>
        <tr>
          <td style="padding: 5px 0; font-weight: bold;">Order Date:</td>
          <td style="padding: 5px 0;">${orderDate}</td>
        </tr>
        <tr>
          <td style="padding: 5px 0; font-weight: bold;">Payment Method:</td>
          <td style="padding: 5px 0;">${orderDetails.payment_method === 'card' ? 'Card Payment' : 'Cash on Delivery'}</td>
        </tr>
        <tr>
          <td style="padding: 5px 0; font-weight: bold;">Payment Status:</td>
          <td style="padding: 5px 0; color: #27ae60;">${orderDetails.payment_status}</td>
        </tr>
      </table>
    </div>

    <div style="background-color: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
      <h3 style="color: #2c3e50; margin-bottom: 15px;">Delivery Address</h3>
      <p style="margin: 0; line-height: 1.5;">${orderDetails.delivery_address}</p>
      <p style="margin: 10px 0 0 0;"><strong>Phone:</strong> ${orderDetails.customer_phone}</p>
    </div>

    <div style="background-color: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
      <h3 style="color: #2c3e50; margin-bottom: 15px;">Order Items</h3>
      <table style="width: 100%; border-collapse: collapse;">
        <thead>
          <tr style="background-color: #f8f9fa;">
            <th style="padding: 12px 8px; text-align: left; border-bottom: 2px solid #dee2e6;">Item</th>
            <th style="padding: 12px 8px; text-align: center; border-bottom: 2px solid #dee2e6;">Qty</th>
            <th style="padding: 12px 8px; text-align: right; border-bottom: 2px solid #dee2e6;">Price</th>
            <th style="padding: 12px 8px; text-align: right; border-bottom: 2px solid #dee2e6;">Total</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
        <tfoot>
          <tr style="background-color: #f8f9fa; font-weight: bold;">
            <td colspan="3" style="padding: 12px 8px; text-align: right; border-top: 2px solid #dee2e6;">Grand Total:</td>
            <td style="padding: 12px 8px; text-align: right; border-top: 2px solid #dee2e6; color: #27ae60; font-size: 16px;">Rs. ${orderDetails.total_amount.toFixed(2)}</td>
          </tr>
        </tfoot>
      </table>
    </div>

    <div style="background-color: #e8f4f8; padding: 15px; border-radius: 8px; text-align: center;">
      <p style="margin: 0; color: #2c3e50;">
        <strong>Thank you for choosing ShopMart! 🙏</strong>
      </p>
      <p style="margin: 5px 0 0 0; font-size: 12px; color: #6c757d;">
        ShopMart - Your trusted grocery partner<br>
        If you have any questions about your order, please don't hesitate to contact us.
      </p>
    </div>
  </div>
</div>`;

    // Email template parameters
    const templateParams = {
      title: `ShopMart Order Receipt - ${orderDetails.order_number}`,
      toemail: orderDetails.customer_email,
      name: orderDetails.customer_name,
      time: orderDate,
      message: emailContent
    };

    console.log('Sending email with templateParams:', templateParams);

    // Send email
    const result = await emailjs.send(
      SERVICE_ID,
      TEMPLATE_ID,
      templateParams
    );

    console.log('EmailJS send result:', result);

    if (result.status === 200) {
      console.log('Receipt email sent successfully!');
      return true;
    } else {
      console.error('Failed to send email:', result);
      return false;
    }

  } catch (error) {
    console.error('Error sending receipt email:', error);
    return false;
  }
};

// Function to send a simple test email
export const sendTestEmail = async (toEmail: string, customerName: string): Promise<boolean> => {
  try {
    console.log('Sending test email with params:', {
      SERVICE_ID,
      TEMPLATE_ID,
      toEmail,
      customerName
    });

    const templateParams = {
      title: 'Test Email from ShopMart',
      toemail: toEmail,
      name: customerName,
      time: new Date().toLocaleString(),
      message: '<p>This is a test email from ShopMart to verify the email service is working correctly. 🛒</p><p><strong>ShopMart - Your trusted grocery partner</strong></p>'
    };

    console.log('Template params:', templateParams);

    const result = await emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams);
    
    console.log('EmailJS result:', result);
    
    if (result.status === 200) {
      console.log('Email sent successfully!');
      return true;
    } else {
      console.error('Email send failed with status:', result.status);
      return false;
    }
  } catch (error) {
    console.error('Error sending test email:', error);
    
    // More detailed error logging
    if (error instanceof Error) {
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
    }
    
    return false;
  }
};