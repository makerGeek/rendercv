# Quick Start Guide - RenderCV Web App

Get started with the RenderCV web application in 5 minutes!

## Installation

### Option 1: Using the Startup Script (Recommended)

```bash
# Navigate to webapp directory
cd webapp

# Run the startup script
./start.sh
```

The script will:
- Check and install dependencies automatically
- Start the server on http://localhost:8000
- Enable auto-reload for development

### Option 2: Manual Installation

```bash
cd webapp

# Install dependencies
pip install -r requirements.txt

# Start the server
python app.py
```

### Option 3: Using Docker

```bash
cd webapp

# Build and run with docker-compose
docker-compose up -d

# View logs
docker-compose logs -f

# Stop the server
docker-compose down
```

### Option 4: Using Docker without Compose

```bash
cd webapp

# Build the image
docker build -t rendercv-webapp .

# Run the container
docker run -p 8000:8000 rendercv-webapp
```

## Usage

### Step 1: Access the Application

Open your browser and navigate to:
```
http://localhost:8000
```

### Step 2: Choose a Starting Point

You have three options:

**A. Load a Sample Theme**
- Select a theme from the dropdown menu (e.g., "Classic")
- The editor will populate with a complete example CV

**B. Upload Your YAML File**
- Click "📁 Upload YAML"
- Select your existing CV YAML file

**C. Start from Scratch**
- Begin typing in the editor
- Use the sample structure as reference

### Step 3: Edit Your CV

Edit the YAML content in the editor. Basic structure:

```yaml
cv:
  name: Your Name
  email: your.email@example.com
  sections:
    education:
      - institution: University Name
        degree: Your Degree
        start_date: 2020-09
        end_date: 2024-05

design:
  theme: classic
```

### Step 4: Generate Your CV

Click one of the generate buttons:
- **📄 Generate PDF** - For the final CV (recommended)
- **📝 Generate Typst** - For Typst source code
- **📋 Generate Markdown** - For text format
- **🌐 Generate HTML** - For web format

### Step 5: Download

Click the **📥 Download** button to save your CV!

## Troubleshooting

### Port Already in Use

If port 8000 is already in use:

```bash
PORT=8080 ./start.sh
```

Or edit the port in the script.

### Dependencies Not Found

Install all dependencies manually:

```bash
pip install fastapi uvicorn python-multipart "rendercv[full]"
```

### Import Errors

Make sure rendercv is installed with full dependencies:

```bash
cd ..  # Go to root directory
pip install -e ".[full]"
```

## Configuration

### Environment Variables

- `HOST` - Server host (default: 0.0.0.0)
- `PORT` - Server port (default: 8000)
- `WORKERS` - Number of workers for production (default: 1)

### Custom Configuration

```bash
# Run on custom port
PORT=3000 ./start.sh

# Run with multiple workers (production)
WORKERS=4 ./start.sh
```

## Tips

1. **Save Your Work**: Keep your YAML file backed up. Use Git to version control it.

2. **Experiment with Themes**: Try different themes to find your preferred style:
   - `classic` - Traditional academic CV
   - `moderncv` - Modern professional look
   - `sb2nov` - Clean and simple
   - `engineeringresumes` - Tech-focused resume
   - `engineeringclassic` - Classic engineering style

3. **Validation**: The app provides detailed error messages if your YAML has issues.

4. **Keyboard Shortcuts** (in editor):
   - `Ctrl+F` - Find
   - `Ctrl+H` - Replace
   - `Tab` - Indent
   - `Shift+Tab` - Outdent

## Next Steps

- Read the full [README.md](README.md) for detailed documentation
- Check out [RenderCV Documentation](https://docs.rendercv.com)
- Explore the [example YAML files](../examples/)
- Learn about [YAML syntax](https://yaml.org/spec/)

## Need Help?

- Check the [RenderCV Documentation](https://docs.rendercv.com)
- Open an issue on [GitHub](https://github.com/rendercv/rendercv/issues)
- Read the [User Guide](https://docs.rendercv.com/user_guide)

## License

MIT License - See [LICENSE](../LICENSE) for details.
