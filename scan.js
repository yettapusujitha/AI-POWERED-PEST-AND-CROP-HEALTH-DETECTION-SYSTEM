let selectedFile = null;
let imageDataUrl = null;

// robustly determine API URL
const getApiUrl = () => (typeof API_BASE_URL !== 'undefined') ? API_BASE_URL : '/api';

document.addEventListener('DOMContentLoaded', function () {
    const takePhotoBtn = document.getElementById('takePhotoBtn');
    const uploadBtn = document.getElementById('uploadBtn');
    const fileInput = document.getElementById('fileInput');
    const initialView = document.getElementById('initialView');
    const previewView = document.getElementById('previewView');
    const previewImage = document.getElementById('previewImage');
    const closePreviewBtn = document.getElementById('closePreviewBtn');
    const analyzeBtn = document.getElementById('analyzeBtn');
    const analyzingView = document.getElementById('analyzingView');
    const blurredBackground = document.getElementById('blurredBackground');

    // Check if user is logged in
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'login.html';
        return;
    }

    // Take Photo button - opens camera
    takePhotoBtn.addEventListener('click', function () {
        fileInput.setAttribute('capture', 'environment'); // Use back camera on mobile
        fileInput.click();
    });

    // Upload from Gallery button
    uploadBtn.addEventListener('click', function () {
        fileInput.removeAttribute('capture'); // Remove capture attribute for gallery
        fileInput.click();
    });

    // Handle file selection
    fileInput.addEventListener('change', function (e) {
        const file = e.target.files[0];
        if (!file) {
            console.log('No file selected');
            return;
        }

        console.log('File selected:', file.name, file.type, file.size);

        // Validate file type
        if (!file.type.startsWith('image/')) {
            alert('Please select an image file');
            return;
        }

        // Validate file size (max 10MB)
        if (file.size > 10 * 1024 * 1024) {
            alert('Image size should be less than 10MB');
            return;
        }

        selectedFile = file;

        // Read and display the image
        const reader = new FileReader();
        reader.onload = function (event) {
            imageDataUrl = event.target.result;
            console.log('Image loaded, data URL length:', imageDataUrl.length);

            // Set image source
            previewImage.src = imageDataUrl;

            // Show preview view immediately, then wait for image to load
            initialView.style.display = 'none';
            previewView.style.display = 'block';

            // Wait for image to load
            previewImage.onload = function () {
                console.log('Preview image loaded successfully');
            };

            previewImage.onerror = function () {
                console.error('Error loading preview image');
                alert('Error loading image. Please try again.');
                // Reset to initial view on error
                previewView.style.display = 'none';
                initialView.style.display = 'block';
            };
        };

        reader.onerror = function () {
            console.error('Error reading file');
            alert('Error reading file. Please try again.');
        };

        reader.readAsDataURL(file);
    });

    // Close preview button - go back to initial view
    closePreviewBtn.addEventListener('click', function () {
        previewView.style.display = 'none';
        initialView.style.display = 'block';
        previewImage.src = '';
        selectedFile = null;
        imageDataUrl = null;
        fileInput.value = '';
    });

    // Analyze Image button
    analyzeBtn.addEventListener('click', async function () {
        if (!imageDataUrl) {
            alert('Please select an image first');
            return;
        }

        // Set blurred background image
        blurredBackground.src = imageDataUrl;

        // Show analyzing view, hide preview view
        previewView.style.display = 'none';
        analyzingView.style.display = 'block';

        try {
            // Simulate AI analysis (replace with actual API call)
            const analysisResult = await analyzeImage(imageDataUrl);

            // Save scan to database
            await saveScan(analysisResult, imageDataUrl);

            // Hide analyzing view
            analyzingView.style.display = 'none';

            // Store result in localStorage for result page
            localStorage.setItem('currentScanResult', JSON.stringify({
                isHealthy: analysisResult.isHealthy,
                diseaseName: analysisResult.diseaseName,
                confidence: analysisResult.confidence,
                scanId: analysisResult.scanId
            }));

            // Redirect to result page
            window.location.href = 'scan-result.html';

        } catch (error) {
            console.error('Error analyzing image:', error);
            analyzingView.style.display = 'none';
            previewView.style.display = 'block';

            // More detailed error message
            let errorMessage = 'Error analyzing image.\n\n';
            if (error.message.includes('Failed to fetch') ||
                error.message.includes('NetworkError') ||
                error.message.includes('not running')) {
                errorMessage += 'The ML service is not running.\n\n';
                errorMessage += 'Please start it by running:\n';
                errorMessage += 'python app.py\n\n';
                errorMessage += 'in a terminal window.';
            } else {
                errorMessage += error.message || 'Please try again.';
            }
            alert(errorMessage);
        }
    });
});

// AI image analysis using the ML model
async function analyzeImage(imageDataUrl) {
    try {
        console.log('Calling ML service...');

        // First, check if service is running
        try {
            const apiUrl = getApiUrl();
            const token = localStorage.getItem('token');
            const healthCheck = await fetch(`${apiUrl}/scans/ml-health`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });
            const healthData = await healthCheck.json();
            console.log('Service health check:', healthData);
            // Check for models_loaded (new) or model_loaded (old)
            if (!healthData.models_loaded && !healthData.model_loaded) {
                throw new Error('ML model is not loaded in the service');
            }
        } catch (healthError) {
            console.error('Health check failed:', healthError);
            throw new Error(`Cannot connect to ML service (Health Check: ${healthError.message}). Please make sure the backend is running and the ML service started (python app.py).`);
        }

        // Call the Python ML service via backend proxy
        const apiUrl = getApiUrl();
        const token = localStorage.getItem('token');
        const response = await fetch(`${apiUrl}/scans/predict`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                image: imageDataUrl
            })
        });

        console.log('Response status:', response.status);

        // Check content type first before trying to parse
        const contentType = response.headers.get('content-type') || '';
        console.log('Response content-type:', contentType);

        if (!response.ok) {
            // If response is not OK, check if it's JSON before parsing
            if (contentType.includes('application/json')) {
                const errorData = await response.json();
                throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
            } else {
                // If not JSON, get as text to see what we got
                const text = await response.text();
                console.error('Non-JSON error response:', text.substring(0, 300));
                throw new Error(`Server returned ${contentType || 'HTML'} error (status ${response.status}). Check console for details.`);
            }
        }

        // For successful responses, ensure it's JSON
        if (!contentType.includes('application/json')) {
            const text = await response.text();
            console.error('Non-JSON response received:', text.substring(0, 200));
            throw new Error(`Server returned ${contentType || 'unknown'} instead of JSON. This usually means the server encountered an error.`);
        }

        const data = await response.json();
        console.log('Response data:', data);

        if (data.success && data.result) {
            return {
                isHealthy: data.result.is_healthy,
                diseaseName: data.result.disease_name,
                confidence: data.result.confidence
            };
        } else {
            throw new Error(data.message || 'Prediction failed');
        }
    } catch (error) {
        console.error('Error calling ML service:', error);

        // Check if it's a network error (service not running or CORS issue)
        if (error.message.includes('Failed to fetch') ||
            error.message.includes('NetworkError') ||
            error.message.includes('Network request failed') ||
            error.name === 'TypeError') {

            // If opening file directly, suggest using a local server
            if (window.location.protocol === 'file:') {
                throw new Error('Cannot connect to ML service when opening file directly. Please use a local server (e.g., "python -m http.server" or Live Server extension) or make sure the service is running and accessible.');
            }

            throw new Error('Cannot connect to ML service. Please make sure it is running on http://localhost:5000. Start it with: python app.py');
        }

        // Re-throw other errors
        throw error;
    }
}

// Save scan to database
async function saveScan(analysisResult, imageDataUrl) {
    try {
        const token = localStorage.getItem('token');

        // For now, we'll use the data URL as the image URL
        // In production, upload image to server/storage (AWS S3, Cloudinary, etc.) first
        const imageUrl = imageDataUrl; // Replace with actual uploaded image URL in production

        const apiUrl = getApiUrl();
        const response = await fetch(`${apiUrl}/scans`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                imageUrl: imageUrl,
                isHealthy: analysisResult.isHealthy,
                diseaseName: analysisResult.diseaseName,
                confidence: analysisResult.confidence
            })
        });

        const contentType = response.headers.get('content-type') || '';
        if (!response.ok) {
            if (contentType.includes('application/json')) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to save scan');
            } else {
                const text = await response.text();
                console.error('Save scan error (non-JSON):', text.substring(0, 200));
                throw new Error(`Failed to save scan: Server returned ${response.status} ${response.statusText}`);
            }
        }

        const data = await response.json();

        if (data.success) {
            console.log('Scan saved successfully:', data.scan);
            return data.scan;
        } else {
            throw new Error(data.message || 'Failed to save scan');
        }
    } catch (error) {
        console.error('Error saving scan:', error);
        throw error;
    }
}

