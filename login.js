document.addEventListener('DOMContentLoaded', function() {
    const passwordInput = document.getElementById('password');
    const passwordToggle = document.getElementById('passwordToggle');
    const loginForm = document.getElementById('loginForm');
    
    // Password visibility toggle
    passwordToggle.addEventListener('click', function() {
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        
        // Update icon (simple toggle - you can enhance with eye-off icon)
        passwordToggle.querySelector('svg').style.opacity = type === 'password' ? '1' : '0.6';
    });
    
    // Form submission
    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const email = document.getElementById('email').value.trim().toLowerCase();
        const password = passwordInput.value;
        
        // Validation
        if (!email || !password) {
            showMessage('Please fill in all fields', 'error');
            return;
        }
        
        // Show loading state
        const signInBtn = document.querySelector('.sign-in-btn');
        const originalText = signInBtn.textContent;
        signInBtn.textContent = 'Signing in...';
        signInBtn.disabled = true;
        
        try {
            // Call API
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });
            
            const data = await response.json();
            
            if (data.success) {
                // Save token and user info
                localStorage.setItem('token', data.token);
                localStorage.setItem('currentUser', JSON.stringify(data.user));
                
                showMessage('Login successful!', 'success');
                
                // Redirect to home page
                setTimeout(function() {
                    window.location.href = 'home.html';
                }, 1000);
            } else {
                showMessage(data.message || 'Invalid email or password', 'error');
                signInBtn.textContent = originalText;
                signInBtn.disabled = false;
            }
        } catch (error) {
            console.error('Login error:', error);
            showMessage('Network error. Please check if the server is running.', 'error');
            signInBtn.textContent = originalText;
            signInBtn.disabled = false;
        }
    });
    
    // Show message function
    function showMessage(message, type) {
        // Remove existing message if any
        const existingMessage = document.querySelector('.message');
        if (existingMessage) {
            existingMessage.remove();
        }
        
        // Create message element
        const messageEl = document.createElement('div');
        messageEl.className = `message message-${type}`;
        messageEl.textContent = message;
        
        // Insert after form
        loginForm.parentNode.insertBefore(messageEl, loginForm.nextSibling);
        
        // Remove message after 3 seconds
        setTimeout(() => {
            messageEl.remove();
        }, 3000);
    }
});

