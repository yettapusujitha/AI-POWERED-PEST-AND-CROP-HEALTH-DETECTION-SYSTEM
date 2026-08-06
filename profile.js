document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'login.html';
        return;
    }

    // Fetch user profile
    fetchUserProfile();

    // Sign out handler
    document.getElementById('signOutBtn').addEventListener('click', function() {
        localStorage.removeItem('token');
        localStorage.removeItem('user'); // If we stored user object separately
        window.location.href = 'login.html';
    });

    async function fetchUserProfile() {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/me`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                if (response.status === 401 || response.status === 403) {
                    // Token invalid/expired
                    localStorage.removeItem('token');
                    window.location.href = 'login.html';
                    return;
                }
                throw new Error('Failed to fetch profile');
            }

            const data = await response.json();
            
            if (data.success) {
                updateUI(data.user, data.totalScans);
            } else {
                alert('Failed to load profile data');
            }
        } catch (error) {
            console.error('Error fetching profile:', error);
            // Don't show alert immediately to avoid bad UX on transient errors
        }
    }

    function updateUI(user, totalScans) {
        // Update user info card
        document.getElementById('userName').textContent = user.fullName || 'User';
        document.getElementById('userEmailSmall').textContent = user.email || '';
        
        // Update stats
        document.getElementById('totalScans').textContent = totalScans || 0;
        
        // Update details card
        document.getElementById('userEmail').textContent = user.email || '';
        
        if (user.createdAt) {
            const date = new Date(user.createdAt);
            const formattedDate = date.toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric'
            });
            document.getElementById('memberSince').textContent = formattedDate;
        }
    }
});
