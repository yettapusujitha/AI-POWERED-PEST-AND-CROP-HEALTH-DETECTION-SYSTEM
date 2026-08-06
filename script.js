document.addEventListener('DOMContentLoaded', function() {
    const splashScreen = document.querySelector('.splash-screen');
    
    // Hide splash screen after 3 seconds
    setTimeout(function() {
        splashScreen.classList.add('fade-out');
        
        // Redirect to login page after fade-out
        setTimeout(function() {
            splashScreen.style.display = 'none';
            window.location.href = 'login.html';
        }, 500); // Wait for fade-out animation to complete
    }, 3000);
});

