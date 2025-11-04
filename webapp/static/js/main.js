// RenderCV Web App JavaScript

let editor;
let currentRenderId = null;

// Initialize CodeMirror editor
document.addEventListener('DOMContentLoaded', () => {
    // Initialize editor
    const textArea = document.getElementById('yamlEditor');
    editor = CodeMirror.fromTextArea(textArea, {
        mode: 'yaml',
        theme: 'monokai',
        lineNumbers: true,
        lineWrapping: true,
        indentUnit: 2,
        tabSize: 2,
        indentWithTabs: false,
    });

    // Set default placeholder content
    editor.setValue(`# Welcome to RenderCV!
# Select a theme from the dropdown above to load a sample CV
# Or start writing your own CV in YAML format

cv:
  name: Your Name
  location: Your Location
  email: your.email@example.com
  phone: tel:+1-234-567-8900
  social_networks:
    - network: LinkedIn
      username: your-username
    - network: GitHub
      username: your-username
  sections:
    summary:
      - "Write a brief summary about yourself here"

    education:
      - institution: University Name
        area: Your Major
        degree: Your Degree
        location: City, State
        start_date: 2020-09
        end_date: 2024-05
        highlights:
          - Achievement 1
          - Achievement 2

    experience:
      - company: Company Name
        position: Your Position
        location: City, State
        start_date: 2024-06
        end_date: present
        highlights:
          - Accomplishment 1
          - Accomplishment 2

design:
  theme: classic
`);

    // Load available themes
    loadThemes();

    // Setup event listeners
    setupEventListeners();
});

// Load themes from API
async function loadThemes() {
    try {
        const response = await fetch('/api/themes');
        const data = await response.json();

        const themeSelect = document.getElementById('themeSelect');
        data.themes.forEach(theme => {
            const option = document.createElement('option');
            option.value = theme;
            option.textContent = capitalizeFirstLetter(theme);
            themeSelect.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading themes:', error);
        showError('Failed to load themes');
    }
}

// Setup event listeners
function setupEventListeners() {
    // Theme selection
    document.getElementById('themeSelect').addEventListener('change', async (e) => {
        const theme = e.target.value;
        if (theme) {
            await loadSampleYaml(theme);
        }
    });

    // File upload
    document.getElementById('fileUpload').addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (file) {
            await uploadFile(file);
        }
    });

    // Generate buttons
    document.getElementById('generatePdf').addEventListener('click', () => generateCV('pdf'));
    document.getElementById('generateTypst').addEventListener('click', () => generateCV('typst'));
    document.getElementById('generateMarkdown').addEventListener('click', () => generateCV('markdown'));
    document.getElementById('generateHtml').addEventListener('click', () => generateCV('html'));

    // Clear preview
    document.getElementById('clearPreview').addEventListener('click', clearPreview);
}

// Load sample YAML for a theme
async function loadSampleYaml(theme) {
    try {
        showLoading();
        const response = await fetch(`/api/sample/${theme}`);
        const data = await response.json();

        if (data.yaml) {
            editor.setValue(data.yaml);
            hideLoading();
            showSuccess(`Loaded sample YAML for ${capitalizeFirstLetter(theme)} theme`);
        }
    } catch (error) {
        hideLoading();
        console.error('Error loading sample:', error);
        showError('Failed to load sample YAML');
    }
}

// Upload YAML file
async function uploadFile(file) {
    try {
        showLoading();
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch('/api/upload', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (data.yaml) {
            editor.setValue(data.yaml);
            hideLoading();
            showSuccess('YAML file uploaded successfully');
        }
    } catch (error) {
        hideLoading();
        console.error('Error uploading file:', error);
        showError('Failed to upload file');
    }
}

// Generate CV in specified format
async function generateCV(format) {
    try {
        showLoading();
        clearPreview();

        const yamlContent = editor.getValue();

        const response = await fetch('/api/render', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                yaml: yamlContent,
                format: format
            })
        });

        const data = await response.json();

        hideLoading();

        if (response.ok) {
            currentRenderId = data.render_id;
            displayResult(data, format);
            showSuccess(`${format.toUpperCase()} generated successfully!`);
        } else {
            if (data.error && data.details) {
                displayErrors(data.details);
            } else {
                showError(data.error || 'Failed to generate CV');
            }
        }
    } catch (error) {
        hideLoading();
        console.error('Error generating CV:', error);
        showError('An error occurred while generating the CV');
    }
}

// Display the result
function displayResult(data, format) {
    const previewContainer = document.getElementById('previewContainer');
    previewContainer.innerHTML = '';

    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.innerHTML = `
        <h3>✅ ${format.toUpperCase()} Generated Successfully!</h3>
        <p>Your CV has been generated and is ready for download.</p>
    `;
    previewContainer.appendChild(successDiv);

    // Download button
    const downloadUrl = `/api/download/${data.render_id}/${data.filename}`;
    const downloadLink = document.createElement('a');
    downloadLink.href = downloadUrl;
    downloadLink.className = 'download-link';
    downloadLink.innerHTML = `📥 Download ${data.filename}`;
    downloadLink.download = data.filename;
    previewContainer.appendChild(downloadLink);

    // For HTML and Markdown, show preview
    if (format === 'html') {
        const iframe = document.createElement('iframe');
        iframe.className = 'preview-iframe';
        iframe.src = downloadUrl;
        previewContainer.appendChild(iframe);
    } else if (format === 'pdf') {
        const iframe = document.createElement('iframe');
        iframe.className = 'preview-iframe';
        iframe.src = downloadUrl;
        previewContainer.appendChild(iframe);
    }
}

// Display validation errors
function displayErrors(errors) {
    const errorContainer = document.getElementById('errorContainer');
    const errorList = document.getElementById('errorList');

    errorList.innerHTML = '';

    errors.forEach(error => {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-item';

        let locationText = '';
        if (error.location) {
            locationText = `<div class="error-location">Location: ${error.location}</div>`;
        }

        errorDiv.innerHTML = `
            <div class="error-message">${error.message}</div>
            ${locationText}
            ${error.input_value ? `<div class="error-location">Input: ${JSON.stringify(error.input_value)}</div>` : ''}
        `;

        errorList.appendChild(errorDiv);
    });

    errorContainer.style.display = 'block';
}

// Clear preview
function clearPreview() {
    const previewContainer = document.getElementById('previewContainer');
    previewContainer.innerHTML = `
        <div class="preview-placeholder">
            <p>👈 Select a theme or start editing to preview your CV</p>
            <p class="help-text">Your generated CV will appear here</p>
        </div>
    `;

    const errorContainer = document.getElementById('errorContainer');
    errorContainer.style.display = 'none';
}

// Show loading overlay
function showLoading() {
    document.getElementById('loadingOverlay').style.display = 'flex';
}

// Hide loading overlay
function hideLoading() {
    document.getElementById('loadingOverlay').style.display = 'none';
}

// Show success message
function showSuccess(message) {
    // You can implement a toast notification here
    console.log('Success:', message);
}

// Show error message
function showError(message) {
    alert(`Error: ${message}`);
}

// Utility function to capitalize first letter
function capitalizeFirstLetter(string) {
    return string.charAt(0).toUpperCase() + string.slice(1);
}
