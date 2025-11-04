# RenderCV Web Application

A modern, user-friendly web interface for [RenderCV](https://github.com/rendercv/rendercv) - the Typst-based CV/resume generator.

## Features

- **Interactive YAML Editor**: Edit your CV content with syntax highlighting powered by CodeMirror
- **Multiple Themes**: Choose from 5 professional CV themes:
  - Classic
  - Moderncv
  - Sb2nov
  - Engineering Resumes
  - Engineering Classic
- **Multiple Output Formats**: Generate your CV in PDF, Typst, Markdown, and HTML formats
- **Live Preview**: Preview your PDF and HTML output in the browser
- **File Upload**: Upload existing YAML files
- **Sample Templates**: Load pre-configured samples for each theme
- **Error Validation**: Get detailed validation errors with helpful suggestions
- **Responsive Design**: Works on desktop and mobile devices

## Tech Stack

**Backend:**
- FastAPI - Modern Python web framework
- RenderCV API - CV generation engine
- Uvicorn - ASGI server

**Frontend:**
- HTML5/CSS3
- Vanilla JavaScript
- CodeMirror - Code editor
- Responsive CSS Grid layout

## Installation

### Prerequisites

- Python 3.10 or higher
- pip or uv package manager

### Setup

1. **Navigate to the webapp directory:**
   ```bash
   cd webapp
   ```

2. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

   Or with uv:
   ```bash
   uv pip install -r requirements.txt
   ```

## Running the Application

### Development Mode

Run the FastAPI application with auto-reload:

```bash
python app.py
```

Or with uvicorn directly:

```bash
uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

The application will be available at:
- **Local**: http://localhost:8000
- **Network**: http://0.0.0.0:8000

### Production Mode

For production deployment with multiple workers:

```bash
uvicorn app:app --host 0.0.0.0 --port 8000 --workers 4
```

## Usage

### Basic Workflow

1. **Open the Application**: Navigate to http://localhost:8000 in your browser

2. **Choose a Starting Point**:
   - Select a theme from the dropdown to load a sample CV
   - Upload your existing YAML file
   - Start writing from scratch

3. **Edit Your CV**: Modify the YAML content in the editor
   - Use YAML syntax for structure
   - Use Markdown syntax for content

4. **Generate Your CV**: Click one of the generate buttons:
   - **Generate PDF** - Creates a professional PDF (recommended)
   - **Generate Typst** - Creates Typst source code
   - **Generate Markdown** - Creates a Markdown file
   - **Generate HTML** - Creates an HTML file

5. **Download**: Click the download button to save your generated CV

### YAML Structure

Here's a basic CV structure:

```yaml
cv:
  name: John Doe
  location: City, State
  email: john.doe@example.com
  phone: tel:+1-234-567-8900
  social_networks:
    - network: LinkedIn
      username: johndoe
    - network: GitHub
      username: johndoe

  sections:
    education:
      - institution: University Name
        area: Computer Science
        degree: PhD
        start_date: 2020-09
        end_date: 2024-05
        highlights:
          - Research in machine learning
          - Published 5 papers

    experience:
      - company: Tech Company
        position: Software Engineer
        start_date: 2024-06
        end_date: present
        highlights:
          - Developed key features
          - Led team of 5 engineers

design:
  theme: classic
```

## API Endpoints

### GET `/`
Returns the main web interface

### GET `/api/themes`
Returns list of available themes
```json
{
  "themes": ["classic", "moderncv", "sb2nov", "engineeringresumes", "engineeringclassic"]
}
```

### GET `/api/sample/{theme}`
Returns sample YAML for specified theme

**Parameters:**
- `theme` (path): Theme name

**Response:**
```json
{
  "yaml": "cv:\n  name: John Doe\n  ..."
}
```

### POST `/api/render`
Generates CV in specified format

**Request Body:**
```json
{
  "yaml": "cv:\n  name: John Doe\n  ...",
  "format": "pdf"
}
```

**Response (Success):**
```json
{
  "render_id": "uuid-string",
  "filename": "CV.pdf",
  "format": "pdf"
}
```

**Response (Validation Error):**
```json
{
  "error": "Validation failed",
  "details": [
    {
      "message": "Field required",
      "location": "cv.name",
      "input_value": null
    }
  ]
}
```

### POST `/api/upload`
Upload a YAML file

**Request:** multipart/form-data with file

**Response:**
```json
{
  "yaml": "cv:\n  name: John Doe\n  ..."
}
```

### GET `/api/download/{render_id}/{filename}`
Download generated file

**Parameters:**
- `render_id` (path): Unique render identifier
- `filename` (path): File name to download

**Response:** File download

### GET `/api/health`
Health check endpoint

**Response:**
```json
{
  "status": "healthy"
}
```

## Project Structure

```
webapp/
├── app.py                 # FastAPI application
├── requirements.txt       # Python dependencies
├── README.md             # This file
├── static/               # Static assets
│   ├── css/
│   │   └── style.css     # Application styles
│   └── js/
│       └── main.js       # Frontend JavaScript
├── templates/            # HTML templates
│   └── index.html        # Main page
└── uploads/              # Temporary file storage
```

## Deployment

### Docker

Create a `Dockerfile`:

```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]
```

Build and run:

```bash
docker build -t rendercv-webapp .
docker run -p 8000:8000 rendercv-webapp
```

### Environment Variables

You can configure the application using environment variables:

- `PORT` - Server port (default: 8000)
- `HOST` - Server host (default: 0.0.0.0)
- `TEMP_DIR` - Directory for temporary files

## Troubleshooting

### Port Already in Use

If port 8000 is already in use, specify a different port:

```bash
uvicorn app:app --port 8080
```

### Typst Compilation Errors

Ensure you have the `rendercv[full]` package installed, which includes the Typst compiler:

```bash
pip install "rendercv[full]"
```

### File Upload Issues

Make sure the `uploads/` directory exists and has write permissions:

```bash
mkdir -p uploads
chmod 755 uploads
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project follows the same license as RenderCV (MIT License).

## Links

- [RenderCV Repository](https://github.com/rendercv/rendercv)
- [RenderCV Documentation](https://docs.rendercv.com)
- [RenderCV Web App](https://rendercv.com)

## Support

For issues and questions:
- Check the [RenderCV Documentation](https://docs.rendercv.com)
- Open an issue on [GitHub](https://github.com/rendercv/rendercv/issues)
