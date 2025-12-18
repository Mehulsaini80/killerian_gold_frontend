// Load cart from localStorage
function loadCart() {
    const savedCart = localStorage.getItem('perfumeCart');
    return savedCart ? JSON.parse(savedCart) : [];
}

// Display cart items in summary with quantity badge
function displayCartSummary() {
    const cart = loadCart();
    const summaryContainer = document.getElementById('cart-items-summary');
    
    if (cart.length === 0) {
        summaryContainer.innerHTML = `
            <div class="empty-cart">
                <div class="empty-cart-icon">🛒</div>
                <p class="empty-cart-text">Your cart is empty</p>
                <a href="index.html" class="btn btn-primary">Continue Shopping</a>
            </div>
        `;
        return;
    }

    summaryContainer.innerHTML = cart.map(item => `
        <div class="cart-item-summary">
            <div class="item-image-wrapper">
                <img src="${item.image}" alt="${item.name}" class="item-image">
                <span class="item-quantity-badge">${item.quantity}</span>
            </div>
            <div class="item-details">
                <h4 class="item-name">${item.name}</h4>
                <p class="item-size">50ml</p>
                <p class="item-price">₹${(item.price * item.quantity).toFixed(2)}</p>
            </div>
        </div>
    `).join('');

    // Calculate and display totals
    updateCartTotalWithShipping();
}

// Load user data if exists
function loadUserData() {
    const user = localStorage.getItem('userSession') || sessionStorage.getItem('userSession');
    if (user) {
        const userData = JSON.parse(user);
        const emailField = document.getElementById('email');
        if (emailField) {
            emailField.value = userData.email || '';
        }
    }
}

// Form validation
function validateForm() {
    let isValid = true;
    const form = document.getElementById('checkout-form');
    const inputs = form.querySelectorAll('input[required], select[required]');

    // Clear all existing errors first
    inputs.forEach(input => {
        input.classList.remove('error');
    });

    inputs.forEach(input => {
        // Skip email field for now, we'll validate it separately
        if (input.id === 'email') {
            return;
        }
        
        if (!input.value.trim()) {
            input.classList.add('error');
            isValid = false;
        }
    });

    // Validate email OR phone in the contact field
    const emailField = document.getElementById('email');
    if (emailField && emailField.value.trim()) {
        const emailValue = emailField.value.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phoneRegex = /^[6-9][0-9]{9}$/; // Indian phone number: starts with 6-9, total 10 digits
        
        // Check if it's either a valid email OR a valid phone number
        const isValidEmail = emailRegex.test(emailValue);
        const isValidPhone = phoneRegex.test(emailValue);
        
        if (!isValidEmail && !isValidPhone) {
            emailField.classList.add('error');
            isValid = false;
        }
    } else {
        // Email field is empty
        emailField.classList.add('error');
        isValid = false;
    }

    // Validate phone number field
    const phone = document.getElementById('phone');
    if (phone && phone.value.trim()) {
        const phoneValue = phone.value.trim();
        // Accept formats: 9166176611, +919166176611, 91-66176611, etc.
        const phoneValidationRegex = /^(\+91|91)?[6-9][0-9]{9}$/;
        const cleanPhone = phoneValue.replace(/[\s\-]/g, ''); // Remove spaces and dashes
        
        if (!phoneValidationRegex.test(cleanPhone)) {
            phone.classList.add('error');
            isValid = false;
        }
    }

    // Validate PIN code
    const pincode = document.getElementById('pincode');
    if (pincode && pincode.value.trim()) {
        const pincodeRegex = /^[0-9]{6}$/;
        if (!pincodeRegex.test(pincode.value.trim())) {
            pincode.classList.add('error');
            isValid = false;
        }
    }

    return isValid;
}

// Form submission - Razorpay Integration
document.getElementById('checkout-form').addEventListener('submit', async function(e) {
    e.preventDefault();

    if (!validateForm()) {
        alert('Please fill in all required fields correctly');
        return;
    }

    const submitBtn = document.getElementById('submit-btn');
    submitBtn.classList.add('btn-loading');
    submitBtn.textContent = '';

    // Get cart items
    const cart = loadCart();

    // Get selected shipping method
    const shippingMethod = document.querySelector('input[name="shipping"]:checked').value;
    const shippingCost = shippingMethod === 'express' ? 50 : 0;

    // Get payment method
    const paymentMethod = document.querySelector('input[name="payment"]:checked').value;

    // Calculate totals
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const total = subtotal + shippingCost - appliedDiscount;

    // Collect form data
    const orderData = {
        email: document.getElementById('email').value,
        country: document.getElementById('country').value,
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        address: document.getElementById('address').value,
        apartment: document.getElementById('apartment').value,
        city: document.getElementById('city').value,
        state: document.getElementById('state').value,
        pincode: document.getElementById('pincode').value,
        phone: document.getElementById('phone').value,
        shippingMethod: shippingMethod,
        shippingCost: shippingCost,
        paymentDetails: { method: paymentMethod },
        cartItems: cart,
        subtotal: subtotal,
        discount: appliedDiscount,
        total: total
    };

    try {
        // Create order in database first
        const orderResponse = await fetch('http://localhost:5000/api/orders/create', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderData)
        });

        const orderResult = await orderResponse.json();

        if (!orderResult.success) {
            throw new Error(orderResult.message || 'Failed to create order');
        }

        const orderId = orderResult.data.order_id;
        const orderNumber = orderResult.data.order_number;

        // If COD, just confirm and redirect
        if (paymentMethod === 'cod') {
            submitBtn.classList.remove('btn-loading');
            submitBtn.textContent = 'Complete order';
            
            setTimeout(() => {
                alert('Order placed successfully!\n\nOrder Number: ' + orderNumber + '\nTotal: ₹' + total + '\n\nPay with cash on delivery');
                localStorage.removeItem('perfumeCart');
                window.location.href = 'index.html';
            }, 500);
            return;
        }

        // If Online Payment - Open Razorpay
        await initiateRazorpayPayment(orderId, orderNumber, total, orderData);

    } catch (error) {
        console.error('Error:', error);
        alert('Failed to place order: ' + error.message);
        submitBtn.classList.remove('btn-loading');
        submitBtn.textContent = 'Complete order';
    }
});

// Razorpay Payment Integration
async function initiateRazorpayPayment(orderId, orderNumber, amount, customerData) {
    try {
        // Create Razorpay order
        const response = await fetch('http://localhost:5000/api/payment/create-order', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                amount: amount,
                currency: 'INR',
                receipt: orderNumber
            })
        });

        const result = await response.json();

        if (!result.success) {
            throw new Error('Failed to create payment order');
        }

        // Get Razorpay Key
        const keyResponse = await fetch('http://localhost:5000/api/payment/key');
        const keyResult = await keyResponse.json();

        // Open Razorpay Checkout
        const options = {
            key: keyResult.data.key,
            amount: result.data.order.amount,
            currency: result.data.order.currency,
            name: 'KILLERIAN GOLD',
            description: 'Perfume Purchase',
            order_id: result.data.order.id,
            handler: async function (response) {
                await verifyPayment(response, orderId);
            },
            prefill: {
                name: customerData.firstName + ' ' + customerData.lastName,
                email: customerData.email,
                contact: customerData.phone
            },
            theme: {
                color: '#3d5447'
            },
            modal: {
                ondismiss: function() {
                    alert('Payment cancelled. Your order is saved. You can complete payment later.');
                    window.location.href = 'index.html';
                }
            }
        };

        const razorpay = new Razorpay(options);
        razorpay.open();

    } catch (error) {
        console.error('Payment error:', error);
        alert('Failed to initiate payment: ' + error.message);
    }
}

// Verify Payment
async function verifyPayment(paymentResponse, orderId) {
    try {
        const response = await fetch('http://localhost:5000/api/payment/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                razorpay_order_id: paymentResponse.razorpay_order_id,
                razorpay_payment_id: paymentResponse.razorpay_payment_id,
                razorpay_signature: paymentResponse.razorpay_signature,
                order_id: orderId
            })
        });

        const result = await response.json();

        if (result.success) {
            alert('Payment successful! Order confirmed.');
            localStorage.removeItem('perfumeCart');
            window.location.href = 'index.html';
        } else {
            alert('Payment verification failed. Please contact support.');
        }

    } catch (error) {
        console.error('Verification error:', error);
        alert('Payment verification failed: ' + error.message);
    }
}

// Remove error class on input
document.querySelectorAll('.form-input, .form-select, .form-textarea').forEach(input => {
    input.addEventListener('input', function() {
        this.classList.remove('error');
    });
});

// Shipping method selection
document.querySelectorAll('.shipping-option').forEach(option => {
    option.addEventListener('click', function() {
        document.querySelectorAll('.shipping-option').forEach(opt => opt.classList.remove('selected'));
        this.classList.add('selected');
        this.querySelector('input[type="radio"]').checked = true;
        updateCartTotalWithShipping();
    });
});

// Payment option selection
document.querySelectorAll('.payment-option').forEach(option => {
    option.addEventListener('click', function() {
        document.querySelectorAll('.payment-option').forEach(opt => opt.classList.remove('selected'));
        this.classList.add('selected');
        this.querySelector('input[type="radio"]').checked = true;
    });
});

// Payment method selection handlers
document.querySelectorAll('.payment-method-option').forEach(option => {
    option.addEventListener('click', function() {
        document.querySelectorAll('.payment-method-option').forEach(opt => {
            opt.classList.remove('active');
        });
        
        this.classList.add('active');
        this.querySelector('input[type="radio"]').checked = true;
        
        // Hide all payment forms
        document.querySelectorAll('.payment-form').forEach(form => {
            form.style.display = 'none';
        });
        
        // Show selected payment form
        const method = this.dataset.method;
        const form = document.getElementById(`${method}-payment-form`);
        if (form) {
            form.style.display = 'block';
        }
    });
});

// Billing address selection
document.querySelectorAll('.billing-option').forEach(option => {
    option.addEventListener('click', function() {
        document.querySelectorAll('.billing-option').forEach(opt => opt.classList.remove('selected'));
        this.classList.add('selected');
        this.querySelector('input[type="radio"]').checked = true;
    });
});

// Card number formatting
const cardNumberInput = document.getElementById('cardNumber');
if (cardNumberInput) {
    cardNumberInput.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\s/g, '');
        let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
        e.target.value = formattedValue;
    });
}

// Card expiry formatting
const cardExpiryInput = document.getElementById('cardExpiry');
if (cardExpiryInput) {
    cardExpiryInput.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length >= 2) {
            value = value.slice(0, 2) + '/' + value.slice(2, 4);
        }
        e.target.value = value;
    });
}

// Discount code functionality
const discountCodes = {
    'SAVE10': 10,
    'SAVE20': 20,
    'FIRST50': 50,
    'WELCOME15': 15
};

let appliedDiscount = 0;

document.getElementById('apply-discount')?.addEventListener('click', function() {
    const discountCode = document.getElementById('discount-code').value.trim().toUpperCase();
    const messageDiv = document.getElementById('discount-message');
    const discountRow = document.getElementById('discount-row');
    
    if (!discountCode) {
        messageDiv.className = 'discount-message error';
        messageDiv.textContent = 'Please enter a discount code';
        return;
    }
    
    if (discountCodes[discountCode]) {
        appliedDiscount = discountCodes[discountCode];
        messageDiv.className = 'discount-message success';
        messageDiv.textContent = `✓ Discount code "${discountCode}" applied! You saved ₹${appliedDiscount}`;
        discountRow.style.display = 'flex';
        document.getElementById('discount-amount').textContent = `-₹${appliedDiscount}`;
        updateCartTotalWithShipping();
    } else {
        appliedDiscount = 0;
        messageDiv.className = 'discount-message error';
        messageDiv.textContent = 'Invalid discount code';
        discountRow.style.display = 'none';
        updateCartTotalWithShipping();
    }
});

function updateCartTotalWithShipping() {
    const cart = loadCart();
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Get shipping cost
    const shippingMethod = document.querySelector('input[name="shipping"]:checked');
    const shippingCost = shippingMethod && shippingMethod.value === 'express' ? 50 : 0;
    
    // Calculate total with discount (no tax)
    const totalBeforeDiscount = subtotal + shippingCost;
    const total = totalBeforeDiscount - appliedDiscount;

    document.getElementById('subtotal').textContent = `₹${subtotal}`;
    
    // Update shipping display
    const shippingDisplay = document.getElementById('shipping-display');
    if (shippingCost === 0) {
        shippingDisplay.textContent = 'FREE';
    } else {
        shippingDisplay.textContent = `₹${shippingCost}`;
    }
    
    document.getElementById('total').textContent = `₹${total}`;
}

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    displayCartSummary();
    loadUserData();
    
    // Set default shipping display
    const addressInput = document.getElementById('address');
    if (addressInput) {
        addressInput.addEventListener('input', function() {
            const shippingDisplay = document.getElementById('shipping-display');
            if (this.value.trim()) {
                const shippingMethod = document.querySelector('input[name="shipping"]:checked');
                const shippingCost = shippingMethod && shippingMethod.value === 'express' ? 50 : 0;
                shippingDisplay.textContent = shippingCost === 0 ? 'FREE' : `₹${shippingCost}`;
            } else {
                shippingDisplay.textContent = 'Enter shipping address';
            }
        });
    }
});

// Real-time validation for email/phone field
const emailInput = document.getElementById('email');
if (emailInput) {
    emailInput.addEventListener('input', function() {
        const value = this.value.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phoneRegex = /^[6-9][0-9]{9}$/;
        
        if (value.length > 0) {
            const isValidEmail = emailRegex.test(value);
            const isValidPhone = phoneRegex.test(value);
            
            if (isValidEmail || isValidPhone) {
                this.classList.remove('error');
            }
        }
    });
}

// Real-time validation for phone field
const phoneInput = document.getElementById('phone');
if (phoneInput) {
    phoneInput.addEventListener('input', function() {
        const value = this.value.trim();
        const cleanPhone = value.replace(/[\s\-]/g, '');
        const phoneRegex = /^(\+91|91)?[6-9][0-9]{9}$/;
        
        if (value.length > 0 && phoneRegex.test(cleanPhone)) {
            this.classList.remove('error');
        }
    });
}