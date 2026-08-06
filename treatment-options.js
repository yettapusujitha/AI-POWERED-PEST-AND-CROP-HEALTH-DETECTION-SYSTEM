// Treatment data for diseases
const treatmentData = {
    'Late Blight': {
        organic: [
            {
                title: 'Baking Soda Spray',
                description: 'Mix 1 tablespoon baking soda with 1 gallon water and a few drops of liquid soap.',
                icon: '🧂'
            },
            {
                title: 'Improve Air Circulation',
                description: 'Space plants properly and prune lower branches to improve airflow.',
                icon: '💨'
            }
        ],
        chemical: [
            {
                title: 'Metalaxyl',
                description: 'Systemic fungicide effective against late blight. Apply at first sign of disease.',
                icon: '⚗️'
            }
        ]
    },
    'Early Blight': {
        organic: [
            {
                title: 'Copper Fungicide',
                description: 'Apply organic copper fungicide every 7-10 days to prevent spread.',
                icon: '🛡️'
            },
            {
                title: 'Mulching',
                description: 'Apply mulch around the base of plants to prevent soil spores from splashing onto leaves.',
                icon: '🍂'
            }
        ],
        chemical: [
            {
                title: 'Chlorothalonil',
                description: 'Apply protectant fungicide at first sign of disease. Repeat every 7-14 days.',
                icon: '🧪'
            },
            {
                title: 'Mancozeb',
                description: 'Broad-spectrum fungicide. Do not apply within 5 days of harvest.',
                icon: '⚠️'
            }
        ]
    },
    'Healthy': {
        organic: [
            {
                title: 'Regular Maintenance',
                description: 'Continue watering at the base and monitoring for pests.',
                icon: '💧'
            }
        ],
        chemical: []
    }
};

document.addEventListener('DOMContentLoaded', function () {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'login.html';
        return;
    }

    // Get disease name from localStorage
    const diseaseName = localStorage.getItem('currentDisease') || 'Late Blight';

    // Initialize view
    let currentType = 'organic';
    renderTreatments(diseaseName, currentType);

    // Toggle functionality
    const organicBtn = document.getElementById('organicBtn');
    const chemicalBtn = document.getElementById('chemicalBtn');

    organicBtn.addEventListener('click', () => {
        if (currentType !== 'organic') {
            currentType = 'organic';
            updateToggleUI();
            renderTreatments(diseaseName, currentType);
        }
    });

    chemicalBtn.addEventListener('click', () => {
        if (currentType !== 'chemical') {
            currentType = 'chemical';
            updateToggleUI();
            renderTreatments(diseaseName, currentType);
        }
    });

    function updateToggleUI() {
        if (currentType === 'organic') {
            organicBtn.classList.add('active');
            chemicalBtn.classList.remove('active');
        } else {
            chemicalBtn.classList.add('active');
            organicBtn.classList.remove('active');
        }
    }

    // Save button handler
    const saveBtn = document.getElementById('saveTreatmentBtn');
    saveBtn.addEventListener('click', async function () {
        const scanId = localStorage.getItem('currentScanId');

        if (!scanId) {
            alert('Cannot save treatment plan: No scan associated with this view.');
            return;
        }

        try {
            saveBtn.disabled = true;
            saveBtn.textContent = 'Saving...';

            // Get the specific treatments to save
            const treatmentsToSave = treatmentData[diseaseName]?.[currentType] || treatmentData['Late Blight'][currentType] || [];

            const response = await fetch(`${API_BASE_URL}/treatments/save`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    scanId: scanId,
                    diseaseName: diseaseName,
                    treatmentType: currentType,
                    treatmentContent: treatmentsToSave
                })
            });

            if (!response.ok) {
                throw new Error('Failed to save treatment plan');
            }

            const data = await response.json();

            if (data.success) {
                alert(`Successfully saved ${currentType} treatment plan to your history!`);
            } else {
                throw new Error(data.message || 'Failed to save');
            }
        } catch (error) {
            console.error('Error saving treatment:', error);
            alert('Error saving treatment plan. Please try again.');
        } finally {
            saveBtn.disabled = false;
            saveBtn.textContent = 'Save Treatment Plan';
        }
    });
});

function renderTreatments(diseaseName, type) {
    const listContainer = document.getElementById('treatmentList');
    listContainer.innerHTML = '';

    // Get treatments for the disease (default to Late Blight if not found)
    const treatments = treatmentData[diseaseName]?.[type] || treatmentData['Late Blight'][type];

    if (!treatments || treatments.length === 0) {
        listContainer.innerHTML = `
            <div class="treatment-card">
                <div class="card-content">
                    <p class="card-description">No specific ${type} treatments listed for this condition.</p>
                </div>
            </div>
        `;
        return;
    }

    treatments.forEach(item => {
        const card = document.createElement('div');
        card.className = 'treatment-card';
        card.innerHTML = `
            <div class="card-icon">${item.icon}</div>
            <div class="card-content">
                <h3 class="card-title">${item.title}</h3>
                <p class="card-description">${item.description}</p>
            </div>
        `;
        listContainer.appendChild(card);
    });
}
