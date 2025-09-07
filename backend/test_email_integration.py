import requests
import json

def test_order_with_email():
    """Test complete order flow including email receipt"""
    print("Testing Order with Email Receipt...")
    
    base_url = "http://localhost:5000/api"
    session_id = "email_test_session_789"
    
    # Step 1: Add items to cart
    print("1. Adding items to cart...")
    add_response = requests.post(f"{base_url}/cart/add", json={
        "session_id": session_id,
        "product_id": 1,
        "quantity": 2
    })
    
    if add_response.status_code != 200:
        print(f"FAILED: Could not add to cart - {add_response.status_code}")
        return False
    
    # Step 2: Place order with valid email
    print("2. Placing order with email receipt...")
    
    # Use a real email address for testing
    test_email = input("Enter your email address for testing: ").strip()
    if not test_email:
        test_email = "test@example.com"
    
    checkout_data = {
        "session_id": session_id,
        "customer_name": "Email Test Customer",
        "customer_email": test_email,
        "customer_phone": "0771234567",
        "delivery_address": "Test Address, Colombo, Sri Lanka",
        "payment_method": "card",
        "card_number": "4111111111111111",
        "card_expiry": "12/25",
        "card_cvv": "123",
        "notes": "Test order for email integration"
    }
    
    checkout_response = requests.post(f"{base_url}/checkout", json=checkout_data)
    
    if checkout_response.status_code == 200:
        order_data = checkout_response.json()
        order_number = order_data["order"]["order_number"]
        print(f"SUCCESS: Order created: {order_number}")
        
        # The frontend will handle email sending through EmailJS
        print(f"Email receipt should be sent to: {test_email}")
        print("Note: Email will be sent when order is placed through the frontend checkout process.")
        
        return True
    else:
        print(f"FAILED: Checkout failed - {checkout_response.status_code}")
        print(f"Response: {checkout_response.text}")
        return False

if __name__ == "__main__":
    print("Email Integration Test")
    print("=" * 40)
    
    try:
        success = test_order_with_email()
        
        print("\n" + "=" * 40)
        if success:
            print("✅ Order creation successful!")
            print("📧 To test email receipt:")
            print("   1. Open frontend at http://localhost:3001")
            print("   2. Add items to cart")
            print("   3. Go through checkout process")
            print("   4. Email receipt will be sent automatically")
            print("\n🔧 Email Template Setup:")
            print("   - Copy the HTML from 'emailjs-template-body.html'")
            print("   - Paste it in your EmailJS template body")
            print("   - Service ID: service_hkn6dgl")
            print("   - Template ID: template_el6h644")
            print("   - Public Key: ymsgiCcc5IzzRF8Nw")
        else:
            print("❌ Test failed - check the logs above")
            
    except Exception as e:
        print(f"❌ Test error: {e}")
        import traceback
        traceback.print_exc()