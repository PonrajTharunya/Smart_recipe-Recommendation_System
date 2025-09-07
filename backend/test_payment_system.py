import requests
import json

# Test the complete payment system
def test_payment_system():
    print("Testing Payment System...")
    
    base_url = "http://localhost:5000/api"
    
    # First, add some items to cart
    print("\n1. Adding items to cart...")
    session_id = "test_session_123"
    
    # Add first product to cart
    add_to_cart_response = requests.post(f"{base_url}/cart/add", json={
        "session_id": session_id,
        "product_id": 1,
        "quantity": 2
    })
    
    if add_to_cart_response.status_code == 200:
        print("✓ Added first product to cart")
    else:
        print("✗ Failed to add first product to cart")
        return
    
    # Add second product to cart
    add_to_cart_response2 = requests.post(f"{base_url}/cart/add", json={
        "session_id": session_id,
        "product_id": 2,
        "quantity": 1
    })
    
    if add_to_cart_response2.status_code == 200:
        print("✓ Added second product to cart")
    else:
        print("✗ Failed to add second product to cart")
        return
    
    # Check cart contents
    print("\n2. Checking cart contents...")
    cart_response = requests.get(f"{base_url}/cart/{session_id}")
    
    if cart_response.status_code == 200:
        cart_data = cart_response.json()
        print(f"✓ Cart has {cart_data['total_items']} items, total: Rs. {cart_data['total_amount']}")
    else:
        print("✗ Failed to get cart contents")
        return
    
    # Test checkout with card payment
    print("\n3. Testing checkout with card payment...")
    checkout_data = {
        "session_id": session_id,
        "customer_name": "John Doe",
        "customer_email": "john.doe@example.com",
        "customer_phone": "0771234567",
        "delivery_address": "123 Main Street, Colombo 07, Sri Lanka",
        "payment_method": "card",
        "card_number": "4111111111111111",
        "card_expiry": "12/25",
        "card_cvv": "123",
        "notes": "Test order - please handle with care"
    }
    
    checkout_response = requests.post(f"{base_url}/checkout", json=checkout_data)
    
    if checkout_response.status_code == 200:
        order_data = checkout_response.json()
        order_number = order_data["order"]["order_number"]
        print(f"✓ Order created successfully: {order_number}")
        
        # Test PDF receipt generation
        print("\n4. Testing PDF receipt generation...")
        receipt_response = requests.get(f"{base_url}/orders/{order_number}/receipt")
        
        if receipt_response.status_code == 200 and receipt_response.headers.get('content-type') == 'application/pdf':
            # Save the PDF to verify
            with open(f'test_receipt_{order_number}.pdf', 'wb') as f:
                f.write(receipt_response.content)
            print(f"✓ PDF receipt generated and saved: test_receipt_{order_number}.pdf")
            
            # Test order details endpoint
            print("\n5. Testing order details retrieval...")
            order_response = requests.get(f"{base_url}/orders/{order_number}")
            
            if order_response.status_code == 200:
                order_details = order_response.json()
                print(f"✓ Order details retrieved: {order_details['order']['customer_name']}")
                print(f"  - Status: {order_details['order']['order_status']}")
                print(f"  - Payment: {order_details['order']['payment_status']}")
                print(f"  - Total: Rs. {order_details['order']['total_amount']}")
                
                print("\n🎉 All tests passed! Payment system is working correctly.")
                return True
            else:
                print("✗ Failed to retrieve order details")
        else:
            print("✗ Failed to generate PDF receipt")
    else:
        print("✗ Checkout failed")
        if checkout_response.text:
            print(f"Error: {checkout_response.text}")
        return
    
    return False

# Test cash on delivery payment
def test_cash_on_delivery():
    print("\n\nTesting Cash on Delivery...")
    
    base_url = "http://localhost:5000/api"
    session_id = "test_session_cod_456"
    
    # Add item to cart
    add_to_cart_response = requests.post(f"{base_url}/cart/add", json={
        "session_id": session_id,
        "product_id": 1,
        "quantity": 1
    })
    
    if add_to_cart_response.status_code != 200:
        print("✗ Failed to add product to cart")
        return False
    
    # Test checkout with cash on delivery
    checkout_data = {
        "session_id": session_id,
        "customer_name": "Jane Smith",
        "customer_email": "jane.smith@example.com",
        "customer_phone": "0777654321",
        "delivery_address": "456 Galle Road, Mount Lavinia, Sri Lanka",
        "payment_method": "cash_on_delivery",
        "notes": "Cash on delivery test order"
    }
    
    checkout_response = requests.post(f"{base_url}/checkout", json=checkout_data)
    
    if checkout_response.status_code == 200:
        order_data = checkout_response.json()
        order_number = order_data["order"]["order_number"]
        print(f"✓ Cash on delivery order created: {order_number}")
        return True
    else:
        print("✗ Cash on delivery checkout failed")
        return False

if __name__ == "__main__":
    print("Payment System Test Suite")
    print("=" * 50)
    
    try:
        # Test card payment
        card_test_success = test_payment_system()
        
        # Test cash on delivery
        cod_test_success = test_cash_on_delivery()
        
        print("\n" + "=" * 50)
        if card_test_success and cod_test_success:
            print("🎉 ALL TESTS PASSED - Payment system is fully functional!")
        else:
            print("⚠️  Some tests failed - please check the system")
            
    except Exception as e:
        print(f"❌ Test failed with error: {str(e)}")
        import traceback
        traceback.print_exc()