document.addEventListener('DOMContentLoaded', function() {
    const passwordInput = document.getElementById('password');
    const passwordToggle = document.getElementById('passwordToggle');
    const signupForm = document.getElementById('signupForm');
    
    // Password visibility toggle
    passwordToggle.addEventListener('click', function() {
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        
        // Update icon (simple toggle - you can enhance with eye-off icon)
        passwordToggle.querySelector('svg').style.opacity = type === 'password' ? '1' : '0.6';
    });
    
    // Form submission
    signupForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const fullName = document.getElementById('fullName').value.trim();
        const email = document.getElementById('email').value.trim().toLowerCase();
        const password = passwordInput.value;
        
        // Validation
        if (!fullName || !email || !password) {
            showMessage('Please fill in all fields', 'error');
            return;
        }
        
        if (password.length < 6) {
            showMessage('Password must be at least 6 characters', 'error');
            return;
        }
        
        // Show loading state
        const createBtn = document.querySelector('.sign-in-btn');
        const originalText = createBtn.textContent;
        createBtn.textContent = 'Creating account...';
        createBtn.disabled = true;
        
        try {
            // Call API
            const response = await fetch(`${API_BASE_URL}/auth/signup`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ fullName, email, password })
            });
            
            const data = await response.json();
            
            if (data.success) {
                // Save token and user info
                localStorage.setItem('token', data.token);
                localStorage.setItem('currentUser', JSON.stringify(data.user));
                
                showMessage('Account created successfully!', 'success');
                
                // Redirect to home page
                setTimeout(function() {
                    window.location.href = 'home.html';
                }, 1000);
            } else {
                showMessage(data.message || 'Signup failed. Please try again.', 'error');
                createBtn.textContent = originalText;
                createBtn.disabled = false;
            }
        } catch (error) {
            console.error('Signup error:', error);
            showMessage('Network error. Please check if the server is running.', 'error');
            createBtn.textContent = originalText;
            createBtn.disabled = false;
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
        signupForm.parentNode.insertBefore(messageEl, signupForm.nextSibling);
        
        // Remove message after 3 seconds
        setTimeout(() => {
            messageEl.remove();
        }, 3000);
    }
});

