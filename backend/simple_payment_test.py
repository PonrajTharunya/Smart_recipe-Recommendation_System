import requests
import json

# Simple test of the payment system
def test_payment():
    print("Testing Payment System...")
    
    base_url = "http://localhost:5000/api"
    session_id = "test_session_123"
    
    # Test 1: Add items to cart
    print("1. Adding items to cart...")
    
    response1 = requests.post(f"{base_url}/cart/add", json={
        "session_id": session_id,
        "product_id": 1,
        "quantity": 2
    })
    
    if response1.status_code == 200:
        print("SUCCESS: Added first product to cart")
    else:
        print("FAILED: Could not add first product to cart")
        print(f"Status: {response1.status_code}, Response: {response1.text}")
        return False
    
    # Test 2: Check cart
    print("2. Checking cart contents...")
    cart_response = requests.get(f"{base_url}/cart/{session_id}")
    
    if cart_response.status_code == 200:
        cart_data = cart_response.json()
        print(f"SUCCESS: Cart has {cart_data['total_items']} items, total: Rs. {cart_data['total_amount']}")
    else:
        print("FAILED: Could not get cart contents")
        return False
    
    # Test 3: Checkout
    print("3. Testing checkout...")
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
        "notes": "Test order"
    }
    
    checkout_response = requests.post(f"{base_url}/checkout", json=checkout_data)
    
    if checkout_response.status_code == 200:
        order_data = checkout_response.json()
        order_number = order_data["order"]["order_number"]
        print(f"SUCCESS: Order created: {order_number}")
        
        # Test 4: PDF Receipt
        print("4. Testing PDF receipt...")
        receipt_response = requests.get(f"{base_url}/orders/{order_number}/receipt")
        
        if receipt_response.status_code == 200:
            content_type = receipt_response.headers.get('content-type', '')
            if 'pdf' in content_type.lower():
                print("SUCCESS: PDF receipt generated")
                with open(f'receipt_{order_number}.pdf', 'wb') as f:
                    f.write(receipt_response.content)
                print(f"Receipt saved as: receipt_{order_number}.pdf")
                return True
            else:
                print(f"WARNING: Response is not PDF, content-type: {content_type}")
        else:
            print(f"FAILED: PDF generation failed with status {receipt_response.status_code}")
            print(f"Response: {receipt_response.text}")
    else:
        print(f"FAILED: Checkout failed with status {checkout_response.status_code}")
        print(f"Response: {checkout_response.text}")
        return False
    
    return True

# Test cash on delivery
def test_cash_on_delivery():
    print("\nTesting Cash on Delivery...")
    
    base_url = "http://localhost:5000/api"
    session_id = "test_cod_456"
    
    # Add item
    requests.post(f"{base_url}/cart/add", json={
        "session_id": session_id,
        "product_id": 1,
        "quantity": 1
    })
    
    # Checkout with COD
    checkout_data = {
        "session_id": session_id,
        "customer_name": "Jane Smith",
        "customer_email": "jane@example.com",
        "customer_phone": "0777654321",
        "delivery_address": "456 Galle Road, Mount Lavinia",
        "payment_method": "cash_on_delivery"
    }
    
    response = requests.post(f"{base_url}/checkout", json=checkout_data)
    
    if response.status_code == 200:
        order_data = response.json()
        order_number = order_data["order"]["order_number"]
        print(f"SUCCESS: COD order created: {order_number}")
        return True
    else:
        print(f"FAILED: COD checkout failed: {response.text}")
        return False

if __name__ == "__main__":
    print("=== Payment System Test ===")
    
    try:
        card_success = test_payment()
        cod_success = test_cash_on_delivery()
        
        print("\n=== TEST RESULTS ===")
        if card_success and cod_success:
            print("ALL TESTS PASSED! Payment system works correctly.")
        else:
            print("Some tests failed. Please check the issues above.")
            
    except Exception as e:
        print(f"Test failed with error: {e}")
        import traceback
        traceback.print_exc()