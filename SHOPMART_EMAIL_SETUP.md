# 🛒 ShopMart Email Setup Guide

## 📧 EmailJS Template Configuration

### Step 1: Copy the Template Code
Copy this HTML code and paste it into your EmailJS template body section:

```html
<div style="font-family: system-ui, sans-serif, Arial; font-size: 12px">
  <div>Order receipt from ShopMart for {{name}}. Thank you for your purchase!</div>
  <div
    style="
      margin-top: 20px;
      padding: 15px 0;
      border-width: 1px 0;
      border-style: dashed;
      border-color: lightgrey;
    "
  >
    <table role="presentation">
      <tr>
        <td style="vertical-align: top">
          <div
            style="
              padding: 6px 10px;
              margin: 0 10px;
              background-color: #e8f4f8;
              border-radius: 5px;
              font-size: 26px;
            "
            role="img"
          >
            🛒
          </div>
        </td>
        <td style="vertical-align: top">
          <div style="color: #2c3e50; font-size: 16px">
            <strong>ShopMart Receipt for {{name}}</strong>
          </div>
          <div style="color: #cccccc; font-size: 13px">Order Date: {{time}}</div>
          <div style="font-size: 14px; margin-top: 10px; line-height: 1.5;">
            {{{message}}}
          </div>
        </td>
      </tr>
    </table>
  </div>
  <div style="margin-top: 15px; padding: 10px; background-color: #f8f9fa; border-radius: 5px; text-align: center;">
    <p style="margin: 0; font-size: 12px; color: #6c757d;">
      <strong>ShopMart</strong> - Your trusted grocery partner<br>
      For any questions about your order, please contact us.
    </p>
  </div>
</div>
```

### Step 2: EmailJS Template Settings

**Template Variables Used:**
- `{{title}}` - Email subject (e.g., "ShopMart Order Receipt - ORD-123")
- `{{toemail}}` - Customer email address
- `{{name}}` - Customer name
- `{{time}}` - Order date and time
- `{{{message}}}` - Complete HTML receipt content (note the triple braces)

**Your EmailJS Configuration:**
- **Service ID:** `service_hkn6dgl`
- **Template ID:** `template_el6h644`  
- **Public Key:** `ymsgiCcc5IzzRF8Nw`

### Step 3: Template Subject Settings

Set your email template subject to:
```
{{title}}
```

Set the "To Email" field to:
```
{{toemail}}
```

## 🧪 Testing Your Email Setup

### Option 1: Use Admin Panel Email Test
1. Open your application: `http://localhost:3001`
2. Go to Admin Panel → Email Test tab
3. Enter your email address and name
4. Click "Send Test Email"
5. Check your inbox for the test email

### Option 2: Place a Real Order
1. Add items to cart
2. Go to checkout
3. Fill in customer information with a valid email
4. Complete the order
5. You'll receive both PDF receipt and email receipt

## ✨ Features Included

### Email Receipt Contains:
- **ShopMart Branding** - Professional company identity
- **Order Confirmation** - Order number, date, payment method
- **Customer Info** - Name, delivery address, phone
- **Itemized List** - Products, quantities, prices, totals
- **Professional Styling** - Clean, responsive HTML design
- **Thank You Message** - Branded footer with company tagline

### Email Workflow:
1. **Order Placed** → Backend processes order
2. **Order Confirmed** → Frontend receives order details  
3. **Email Sent** → EmailJS sends formatted receipt
4. **PDF Generated** → Backup receipt downloaded
5. **Customer Notified** → Success message displayed

## 🔧 Troubleshooting

### If emails aren't sending:
1. **Check EmailJS Dashboard** - Verify service is active
2. **Check Browser Console** - Look for JavaScript errors
3. **Verify Template** - Ensure HTML is pasted correctly
4. **Test Service** - Use the admin panel email test
5. **Check Spam Folder** - Emails might be filtered

### Common Issues:
- **Template not found**: Verify template ID is correct
- **Service error**: Check service ID and public key
- **HTML not rendering**: Ensure you use `{{{message}}}` (triple braces)
- **Emails in spam**: Add your domain to trusted senders

## 📱 Email Preview

Your customers will receive beautifully formatted emails with:
- ShopMart logo (🛒) and branding
- Complete order details in a professional layout
- Itemized receipt with totals
- Contact information and thank you message

The email system is now fully integrated with ShopMart branding and ready for production use!

---

**ShopMart - Your trusted grocery partner** 🛒