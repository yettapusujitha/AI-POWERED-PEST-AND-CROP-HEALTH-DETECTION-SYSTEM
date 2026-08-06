document.addEventListener('DOMContentLoaded', function () {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'login.html';
        return;
    }

    const historyList = document.getElementById('historyList');

    // Fetch history
    fetchHistory();

    async function fetchHistory() {
        try {
            // Fetch all scans (or a reasonable limit like 50)
            const response = await fetch(`${API_BASE_URL}/scans?limit=50`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch history');
            }

            const data = await response.json();

            if (data.success) {
                renderHistory(data.scans);
            } else {
                historyList.innerHTML = '<div class="error-message">Failed to load history</div>';
            }
        } catch (error) {
            console.error('Error fetching history:', error);
            historyList.innerHTML = '<div class="error-message">Error loading history. Please try again later.</div>';
        }
    }

    function renderHistory(scans) {
        if (!scans || scans.length === 0) {
            historyList.innerHTML = `
                <div class="empty-state">
                    <p>No scan history found. Start your first scan!</p>
                </div>
            `;
            return;
        }

        historyList.innerHTML = '';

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

            // Determine icon and color based on status
            const statusIcon = isHealthy ?
                `<svg class="status-icon healthy" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                    <polyline points="20 6 9 17 4 12"></polyline>
                </svg>` :
                `<svg class="status-icon warning" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                    <line x1="12" y1="9" x2="12" y2="13"></line>
                    <line x1="12" y1="17" x2="12.01" y2="17"></line>
                </svg>`;

            scanEntry.innerHTML = `
                <div class="scan-icon-left">
                    <div class="tomato-icon-bg">
                        <div class="tomato-icon"></div>
                    </div>
                </div>
                <div class="scan-info">
                    <div class="scan-status">
                        ${statusIcon}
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
                    scanId: scan._id,
                    savedTreatmentPlan: scan.savedTreatmentPlan // Pass this along
                }));
                window.location.href = 'scan-result.html';
            });

            historyList.appendChild(scanEntry);
        });
    }
});
