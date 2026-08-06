document.addEventListener('DOMContentLoaded', function () {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'login.html';
        return;
    }

    const startScanBtn = document.getElementById('startScanBtn');
    const recentScansList = document.getElementById('recentScansList');

    // Handle scan button click
    startScanBtn.addEventListener('click', function () {
        // Redirect to scan page
        window.location.href = 'scan.html';
    });

    // Handle view all link
    const viewAllLink = document.querySelector('.view-all-link');
    viewAllLink.addEventListener('click', function (e) {
        e.preventDefault();
        window.location.href = 'history.html';
    });

    // Fetch recent scans
    fetchRecentScans();

    async function fetchRecentScans() {
        try {
            // Fetch only 2 recent scans
            const response = await fetch(`${API_BASE_URL}/scans?limit=2`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch scans');
            }

            const data = await response.json();

            if (data.success) {
                renderScans(data.scans);
            } else {
                recentScansList.innerHTML = '<div class="error-message">Failed to load scans</div>';
            }
        } catch (error) {
            console.error('Error fetching scans:', error);
            recentScansList.innerHTML = '<div class="error-message">Error loading recent scans. Please try again later.</div>';
        }
    }

    function renderScans(scans) {
        if (!scans || scans.length === 0) {
            recentScansList.innerHTML = `
                <div class="empty-state">
                    <p>No scans yet. Start your first scan!</p>
                </div>
            `;
            return;
        }

        recentScansList.innerHTML = '';

        scans.forEach(scan => {
            const date = new Date(scan.createdAt);
            const formattedDate = date.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
            }) + ' - ' + date.toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit'
            });

            const isHealthy = scan.isHealthy;
            const diseaseName = isHealthy ? 'Healthy' : (scan.diseaseName || 'Unknown');
            const confidence = Math.round(scan.confidence || 0);

            const scanEntry = document.createElement('div');
            scanEntry.className = 'scan-entry';
            scanEntry.innerHTML = `
                <div class="scan-icon-left">
                    <div class="tomato-icon-bg">
                        <div class="tomato-icon"></div>
                    </div>
                </div>
                <div class="scan-info">
                    <div class="scan-status">
                        ${isHealthy ?
                    `<svg class="status-icon healthy" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                                <polyline points="20 6 9 17 4 12"></polyline>
                            </svg>` :
                    `<svg class="status-icon warning" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                                <line x1="12" y1="9" x2="12" y2="13"></line>
                                <line x1="12" y1="17" x2="12.01" y2="17"></line>
                            </svg>`
                }
                        <span class="status-text">${diseaseName}</span>
                    </div>
                    <p class="scan-date">${formattedDate}</p>
                </div>
                <div class="confidence-badge ${isHealthy ? 'healthy-badge' : 'warning-badge'}">${confidence}%</div>
            `;

            // Add click handler to view details
            scanEntry.addEventListener('click', function () {
                // Store scan result for the result page
                localStorage.setItem('currentScanResult', JSON.stringify({
                    isHealthy: scan.isHealthy,
                    diseaseName: scan.diseaseName,
                    confidence: scan.confidence,
                    scanId: scan._id
                }));
                window.location.href = 'scan-result.html';
            });

            recentScansList.appendChild(scanEntry);
        });
    }
});
