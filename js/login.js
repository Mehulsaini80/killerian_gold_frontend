        // Toggle password visibility
        document.getElementById('toggle-password').addEventListener('click', function() {
            const passwordInput = document.getElementById('password');
            const type = passwordInput.type === 'password' ? 'text' : 'password';
            passwordInput.type = type;
            this.textContent = type === 'password' ? '👁️' : '👁️‍🗨️';
        });

        // Login form submission
        document.getElementById('login-form').addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const remember = document.getElementById('remember').checked;
            
            // Get users from localStorage
            const users = JSON.parse(localStorage.getItem('users') || '[]');
            
            // Find user
            const user = users.find(u => u.email === email);
            
            if (!user) {
                showError('Email not found. Please sign up first.');
                return;
            }
            
            // Verify password (in production, use proper hashing)
            if (user.password !== hashPassword(password)) {
                showError('Incorrect password. Please try again.');
                return;
            }
            
            // Create session
            const sessionData = {
                userId: user.id,
                email: user.email,
                name: user.name,
                loginTime: new Date().toISOString()
            };
            
            // Store session
            if (remember) {
                localStorage.setItem('userSession', JSON.stringify(sessionData));
            } else {
                sessionStorage.setItem('userSession', JSON.stringify(sessionData));
            }
            
            // Redirect to home page
            window.location.href = 'index.html';
        });

        // Simple hash function (in production, use bcrypt or similar on backend)
        function hashPassword(password) {
            let hash = 0;
            for (let i = 0; i < password.length; i++) {
                const char = password.charCodeAt(i);
                hash = ((hash << 5) - hash) + char;
                hash = hash & hash;
            }
            return hash.toString();
        }

        // Show error message
        function showError(message) {
            const errorDiv = document.getElementById('error-message');
            errorDiv.textContent = message;
            errorDiv.style.display = 'block';
            
            setTimeout(() => {
                errorDiv.style.display = 'none';
            }, 5000);
        }

        // Social login (placeholder)
        function socialLogin(provider) {
            alert(`${provider} login is not implemented in this demo. In production, this would use OAuth.`);
        }

        // Check if already logged in
        if (localStorage.getItem('userSession') || sessionStorage.getItem('userSession')) {
            window.location.href = 'index.html';
        }
