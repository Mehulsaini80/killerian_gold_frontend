        // Product Data
        const productData = {
            id: 1,
            name: 'Gold in the Sky',
            price: 999,
            originalPrice: 1699,
            image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=800&q=80'
        };

        // Cart
        let cart = [];
        let quantity = 1;

        // Initialize
        document.addEventListener('DOMContentLoaded', function() {
            loadCartFromStorage();
            initializeEventListeners();
            loadProductData();
        });


        // Quantity Functions
        function updateQuantity(change) {
            quantity = Math.max(1, quantity + change);
            document.getElementById('quantity').textContent = quantity;
        }

        function addToCart() {
            const existingItem = cart.find(item => item.id === productData.id);
            
            if (existingItem) {
                existingItem.quantity += quantity;
            } else {
                cart.push({
                    id: productData.id,
                    name: productData.name,
                    price: productData.price,
                    image: productData.image,
                    quantity: quantity
                });
            }
            
            updateCart();
            saveCartToStorage();
            showNotification();
            
            // Reset quantity to 1 after adding
            quantity = 1;
            document.getElementById('quantity').textContent = quantity;
        }

        function removeFromCart(productId) {
            cart = cart.filter(item => item.id !== productId);
            updateCart();
            saveCartToStorage();
            
            // Keep cart open when removing items
            const cartSidebar = document.getElementById('cart-sidebar');
            if (cartSidebar && !cartSidebar.classList.contains('active')) {
                cartSidebar.classList.add('active');
            }
        } 

        
        function updateCart() {
            const cartItems = document.getElementById('cart-items');
            const cartCount = document.getElementById('cart-count');
            const cartTotal = document.getElementById('cart-total');
            
            // Calculate total items
            const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
            cartCount.textContent = totalItems;
            
            // Calculate total price (multiply price by quantity for each item)
            const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            cartTotal.textContent = `₹${total.toFixed(0)}`;
            
            // Display cart items
            if (cart.length === 0) {
                cartItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
            } else {
                cartItems.innerHTML = cart.map(item => `
                    <div class="cart-item">
                        <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                        <div class="cart-item-details">
                            <h4>${item.name}</h4>
                            <div class="cart-quantity-controls">
                                <button class="cart-qty-btn" onclick="updateCartQuantity(${item.id}, -1, event)">-</button>
                                <span class="cart-qty-value">${item.quantity}</span>
                                <button class="cart-qty-btn" onclick="updateCartQuantity(${item.id}, 1, event)">+</button>
                            </div>
                            <p>₹${item.price} × ${item.quantity} = ₹${(item.price * item.quantity).toFixed(0)}</p>
                        </div>
                        <button class="remove-item" onclick="removeFromCart(${item.id})">✕</button>
                    </div>
                `).join('');
            }
        }


       function updateCartQuantity(productId, change, event) {
            if (event) {
                event.stopPropagation();
            }
            
            const item = cart.find(item => item.id === productId);
            
            if (item) {
                item.quantity = Math.max(1, item.quantity + change);
                updateCart();
                saveCartToStorage();
            }
        }




        function saveCartToStorage() {
            localStorage.setItem('perfumeCart', JSON.stringify(cart));
        }

        function loadCartFromStorage() {
            const savedCart = localStorage.getItem('perfumeCart');
            if (savedCart) {
                cart = JSON.parse(savedCart);
                updateCart();
            }
        }

        function showNotification() {
            const notification = document.getElementById('notification');
            notification.classList.add('show');
            setTimeout(() => {
                notification.classList.remove('show');
            }, 3000);
        }

        function buyNow() {
            addToCart();
            setTimeout(() => {
                window.location.href = 'user_details.html';
            }, 300);
        } 

        // Event Listeners
        function initializeEventListeners() {
            // Quantity controls
            const increaseBtn = document.getElementById('increase-qty');
            const decreaseBtn = document.getElementById('decrease-qty');
            
            if (increaseBtn) {
                increaseBtn.addEventListener('click', () => updateQuantity(1));
            }
            if (decreaseBtn) {
                decreaseBtn.addEventListener('click', () => updateQuantity(-1));
            }

            // Cart actions
            const addToCartBtn = document.getElementById('add-to-cart');
            const buyNowBtn = document.getElementById('buy-now');
            
            if (addToCartBtn) {
                addToCartBtn.addEventListener('click', addToCart);
            }
            if (buyNowBtn) {
                buyNowBtn.addEventListener('click', buyNow);
            }

            // Cart sidebar
            const cartToggle = document.getElementById('cart-toggle');
            const closeCart = document.getElementById('close-cart');
            const cartSidebar = document.getElementById('cart-sidebar');
            
            if (cartToggle) {
                cartToggle.addEventListener('click', function(e) {
                    e.preventDefault();
                    cartSidebar.classList.add('active');
                });
            }

            if (closeCart) {
                closeCart.addEventListener('click', function() {
                    cartSidebar.classList.remove('active');
                });
            }

            // Close cart when clicking outside
            document.addEventListener('click', function(e) {
                if (cartSidebar && cartToggle) {
                    // Don't close if clicking quantity buttons
                    if (e.target.classList.contains('cart-qty-btn')) {
                        return;
                    }
                    
                    if (!cartSidebar.contains(e.target) && !cartToggle.contains(e.target)) {
                        cartSidebar.classList.remove('active');
                    }
                }
            });

            // Checkout
            const checkoutBtn = document.getElementById('checkout-btn');
                if (checkoutBtn) {
                    checkoutBtn.addEventListener('click', function() {
                        if (cart.length > 0) {
                            window.location.href = 'user_details.html';
                        } else {
                            alert('Your cart is empty!');
                        }
                    });
                } 
        }

        console.log('🌸 Product Page Loaded Successfully');



    // Get product ID from URL
        function getProductIdFromURL() {
            const urlParams = new URLSearchParams(window.location.search);
            return parseInt(urlParams.get('id')) || 1;
        }

        // Product data (same as in script.js)
        const productsData = [
            {
                id: 1,
                name: "IN THE SKY",
                subtitle: "Iconic Eau de Parfum",
                fullDescription: "Experience the ethereal elegance of Gold in the Sky, a captivating fragrance that blends fresh citrus top notes with a heart of delicate florals and warm woody undertones.",
                price: 699,
                originalPrice: 1076,
                discount: 35,
                image: "images/inthesky.png",
                reviews: 164,
                rating: 4,
                type: "Eau de Parfum",
                size: "50ML",
                gender: "Unisex",
                notes: "Rose Vanilla | Oud | Musk"
            },
            {
                id: 2,
                name: "7 HEAVEN",
                subtitle: "Luxurious Perfum",
                fullDescription: "Immerse yourself in the divine essence of 7 Heaven, where citrus freshness meets deep woody undertones, creating an unforgettable aromatic journey.",
                price: 799,
                originalPrice: 1229,
                discount: 35,
                image: "images/7heaven.png",
                reviews: 198,
                rating: 5,
                type: "Eau de Parfum",
                size: "50ML",
                gender: "Unisex",
                notes: "Rose Vanilla | Oud | Musk"
            },
            {
                id: 3,
                name: "ON LOOP",
                subtitle: "Premium Fragrance",
                fullDescription: "Discover the endless allure of Gold on Loop, a sophisticated blend that loops between fresh florals, sweet fruits, and warm woods in perfect harmony.",
                price: 699,
                originalPrice: 1076,
                discount: 35,
                image: "images/on_loop.jpg",
                reviews: 172,
                rating: 4,
                type: "Eau de Parfum",
                size: "50ML",
                gender: "Unisex",
                notes: "Chocolate | Vanilla | Honey"
            }
        ];

        // Load product data on page load
        function loadProductData() {
            const productId = getProductIdFromURL();
            const product = productsData.find(p => p.id === productId);
            
            if (!product) {
                window.location.href = 'index.html';
                return;
            }
            
            // Update page content
            document.querySelector('.product-title').textContent = product.name;
            document.querySelector('.product-subtitle').textContent = product.subtitle;
            // Update star rating
            const starsContainer = document.querySelector('.stars');
            if (starsContainer) {
                let starsHTML = '';
                for (let i = 0; i < 5; i++) {
                    if (i < product.rating) {
                        starsHTML += '★';
                    } else {
                        starsHTML += '☆';
                    }
                }
                starsContainer.textContent = starsHTML;
            }
            document.querySelector('.review-count').textContent = `${product.reviews} reviews`;
            document.querySelector('.price').innerHTML = `
                ₹${product.price}
                <span class="original-price">₹${product.originalPrice}</span>
                <span class="discount">SAVE ${product.discount}%</span>
            `;
            document.querySelector('.breadcrumb span').textContent = product.name;
            
            // Update image
            document.querySelector('.product-main-image').src = product.image;
            document.querySelector('.product-main-image').alt = product.name;
            
            // Update product info
            document.querySelectorAll('.info-value')[0].textContent = product.type;
            document.querySelectorAll('.info-value')[1].textContent = product.size;
            document.querySelectorAll('.info-value')[2].textContent = product.gender;
            document.querySelectorAll('.info-value')[3].textContent = product.notes;
            
            // Store current product for cart
            productData.id = product.id;
            productData.name = product.name;
            productData.price = product.price;
            productData.image = product.image;
        }

        // Call on page load
        window.addEventListener('DOMContentLoaded', loadProductData);
