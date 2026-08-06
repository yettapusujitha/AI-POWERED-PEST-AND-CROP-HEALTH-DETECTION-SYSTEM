// Disease descriptions database
const diseaseDescriptions = {
    'Late Blight': {
        description: 'Late blight is caused by Phytophthora infestans and is one of the most destructive tomato diseases. It appears as water-soaked lesions that quickly turn brown and spread rapidly in cool, wet conditions.',
        treatment: 'Remove affected leaves, apply copper-based fungicides, improve air circulation, and avoid overhead watering.'
    },
    'Early Blight': {
        description: 'Early blight, caused by Alternaria solani, appears as dark brown spots with concentric rings on older leaves. It spreads quickly in warm, humid conditions and can cause significant yield loss.',
        treatment: 'Apply fungicides containing chlorothalonil or mancozeb, remove infected leaves, ensure proper spacing between plants, and water at the base of plants.'
    },
    'Septoria Leaf Spot': {
        description: 'Septoria leaf spot is caused by Septoria lycopersici and appears as small, circular spots with dark borders and light centers. It primarily affects lower leaves and spreads upward during warm, wet weather.',
        treatment: 'Remove infected leaves, apply fungicides, avoid overhead watering, ensure good air circulation, and rotate crops to prevent buildup of the pathogen.'
    },
    'Bacterial Spot': {
        description: 'Bacterial spot is caused by Xanthomonas species and appears as small, water-soaked spots that become brown with yellow halos. It spreads through water splashes and can cause defoliation.',
        treatment: 'Use copper-based bactericides, practice crop rotation, use disease-free seeds, and avoid overhead watering.'
    },
    'Leaf Mold': {
        description: 'Leaf mold is caused by Passalora fulva and appears as yellow-green spots on upper leaf surfaces with olive-green to brown mold on lower surfaces. It thrives in high humidity.',
        treatment: 'Improve air circulation, reduce humidity, apply fungicides, and remove infected leaves.'
    },
    'Spider Mites': {
        description: 'Spider mites are tiny pests that feed on plant sap, causing stippling, yellowing, and webbing on leaves. They thrive in hot, dry conditions.',
        treatment: 'Apply miticides, increase humidity, use insecticidal soaps, and introduce beneficial predators like ladybugs.'
    },
    'Target Spot': {
        description: 'Target spot, caused by Corynespora cassiicola, appears as circular spots with concentric rings and yellow halos. It can cause significant defoliation.',
        treatment: 'Apply fungicides, improve air circulation, remove infected leaves, and practice crop rotation.'
    },
    'Yellow Leaf Curl Virus': {
        description: 'Tomato Yellow Leaf Curl Virus causes yellowing, curling, and stunting of leaves. It is transmitted by whiteflies and can severely affect plant growth.',
        treatment: 'Control whitefly populations, use resistant varieties, remove infected plants, and use reflective mulches.'
    },
    'Mosaic Virus': {
        description: 'Tomato mosaic virus causes mottled, distorted leaves and reduced fruit quality. It spreads through contact and infected seeds.',
        treatment: 'Use virus-free seeds, control aphids, remove infected plants, and practice good sanitation.'
    },
    'Healthy': {
        description: 'Your tomato leaf appears to be healthy with no signs of disease. Continue monitoring your plants regularly and maintain good growing practices to prevent future issues.',
        treatment: 'Maintain proper watering, fertilization, and spacing. Monitor regularly for early signs of disease.'
    }
};

document.addEventListener('DOMContentLoaded', function () {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'login.html';
        return;
    }

    // Get scan result from localStorage (passed from scan page)
    const scanResult = JSON.parse(localStorage.getItem('currentScanResult') || '{}');

    if (!scanResult.diseaseName && !scanResult.isHealthy) {
        // No result found, redirect to scan page
        window.location.href = 'scan.html';
        return;
    }

    // Display result
    displayResult(scanResult);

    // We keep currentScanResult in localStorage so we can use it for navigation or other actions
    // localStorage.removeItem('currentScanResult');

    // Button handlers
    document.getElementById('newScanBtn').addEventListener('click', function () {
        window.location.href = 'scan.html';
    });

    document.getElementById('viewHistoryBtn').addEventListener('click', function () {
        window.location.href = 'history.html';
    });

    document.getElementById('treatmentBtn').addEventListener('click', function () {
        const diseaseName = scanResult.isHealthy ? 'Healthy' : scanResult.diseaseName;
        // Store disease name and scan ID for the treatment page
        localStorage.setItem('currentDisease', diseaseName);
        if (scanResult.scanId) {
            localStorage.setItem('currentScanId', scanResult.scanId);
        }
        window.location.href = 'treatment-options.html';
    });
});

function displayResult(result) {
    const resultIcon = document.getElementById('resultIcon');
    const resultTitle = document.getElementById('resultTitle');
    const confidenceBadge = document.getElementById('confidenceBadge');
    const confidenceText = document.getElementById('confidenceText');
    const resultDescription = document.getElementById('resultDescription');

    const isHealthy = result.isHealthy;
    const diseaseName = isHealthy ? 'Healthy' : result.diseaseName;
    const confidence = Math.round(result.confidence);

    // Set icon
    if (isHealthy) {
        resultIcon.className = 'result-icon healthy';
        resultIcon.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
        `;
    } else {
        resultIcon.className = 'result-icon warning';
        resultIcon.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="#ffc107" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                <line x1="12" y1="9" x2="12" y2="13" stroke="#333" stroke-width="2.5" stroke-linecap="round"></line>
                <circle cx="12" cy="17" r="1" fill="#333"></circle>
            </svg>
        `;
    }

    // Set title
    resultTitle.textContent = diseaseName;

    // Set confidence badge
    confidenceBadge.className = `confidence-badge ${isHealthy ? 'healthy' : 'warning'}`;
    confidenceText.textContent = `${confidence}%`;

    // Set description
    const info = diseaseDescriptions[diseaseName];
    if (info) {
        resultDescription.innerHTML = info.description;
    } else {
        resultDescription.textContent = 'Disease information not available.';
    }
}
