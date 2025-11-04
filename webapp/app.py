"""
RenderCV Web Application
A FastAPI-based web interface for RenderCV
"""

import io
import os
import pathlib
import tempfile
import uuid
from typing import Optional

from fastapi import FastAPI, File, HTTPException, Request, UploadFile
from fastapi.responses import FileResponse, HTMLResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

# Import RenderCV API functions
import sys
sys.path.insert(0, str(pathlib.Path(__file__).parent.parent / "src"))

from rendercv.api.functions import (
    create_a_pdf_from_a_yaml_string,
    create_contents_of_a_markdown_file_from_a_yaml_string,
    create_contents_of_a_typst_file_from_a_yaml_string,
    create_an_html_file_from_a_yaml_string,
)

app = FastAPI(title="RenderCV Web App", version="1.0.0")

# Mount static files
app.mount("/static", StaticFiles(directory="static"), name="static")

# Setup templates
templates = Jinja2Templates(directory="templates")

# Store generated files temporarily (in production, use proper storage)
TEMP_DIR = pathlib.Path(tempfile.gettempdir()) / "rendercv_webapp"
TEMP_DIR.mkdir(exist_ok=True)

# Available themes
THEMES = ["classic", "moderncv", "sb2nov", "engineeringresumes", "engineeringclassic"]


@app.get("/", response_class=HTMLResponse)
async def home(request: Request):
    """Render the main page"""
    return templates.TemplateResponse("index.html", {"request": request})


@app.get("/api/themes")
async def get_themes():
    """Get list of available themes"""
    return {"themes": THEMES}


@app.get("/api/sample/{theme}")
async def get_sample(theme: str):
    """Get sample YAML for a specific theme"""
    if theme not in THEMES:
        raise HTTPException(status_code=404, detail="Theme not found")

    # Map theme names to example files
    theme_files = {
        "classic": "John_Doe_ClassicTheme_CV.yaml",
        "moderncv": "John_Doe_ModerncvTheme_CV.yaml",
        "sb2nov": "John_Doe_Sb2novTheme_CV.yaml",
        "engineeringresumes": "John_Doe_EngineeringresumesTheme_CV.yaml",
        "engineeringclassic": "John_Doe_EngineeringclassicTheme_CV.yaml",
    }

    example_file = pathlib.Path(__file__).parent.parent / "examples" / theme_files[theme]

    if not example_file.exists():
        raise HTTPException(status_code=404, detail="Sample file not found")

    with open(example_file, "r") as f:
        content = f.read()

    return {"yaml": content}


@app.post("/api/render")
async def render_cv(request: Request):
    """Render CV from YAML content"""
    try:
        data = await request.json()
        yaml_content = data.get("yaml", "")
        output_format = data.get("format", "pdf")  # pdf, typst, markdown, html

        if not yaml_content:
            raise HTTPException(status_code=400, detail="No YAML content provided")

        # Generate unique ID for this render
        render_id = str(uuid.uuid4())
        output_dir = TEMP_DIR / render_id
        output_dir.mkdir(exist_ok=True)

        if output_format == "pdf":
            output_path = output_dir / "CV.pdf"
            errors = create_a_pdf_from_a_yaml_string(yaml_content, output_path)

            if errors:
                return JSONResponse(
                    status_code=400,
                    content={"error": "Validation failed", "details": errors}
                )

            return {
                "render_id": render_id,
                "filename": "CV.pdf",
                "format": "pdf"
            }

        elif output_format == "typst":
            result = create_contents_of_a_typst_file_from_a_yaml_string(yaml_content)

            if isinstance(result, list):
                return JSONResponse(
                    status_code=400,
                    content={"error": "Validation failed", "details": result}
                )

            output_path = output_dir / "CV.typ"
            with open(output_path, "w") as f:
                f.write(result)

            return {
                "render_id": render_id,
                "filename": "CV.typ",
                "format": "typst"
            }

        elif output_format == "markdown":
            result = create_contents_of_a_markdown_file_from_a_yaml_string(yaml_content)

            if isinstance(result, list):
                return JSONResponse(
                    status_code=400,
                    content={"error": "Validation failed", "details": result}
                )

            output_path = output_dir / "CV.md"
            with open(output_path, "w") as f:
                f.write(result)

            return {
                "render_id": render_id,
                "filename": "CV.md",
                "format": "markdown"
            }

        elif output_format == "html":
            output_path = output_dir / "CV.html"
            errors = create_an_html_file_from_a_yaml_string(yaml_content, output_path)

            if errors:
                return JSONResponse(
                    status_code=400,
                    content={"error": "Validation failed", "details": errors}
                )

            return {
                "render_id": render_id,
                "filename": "CV.html",
                "format": "html"
            }

        else:
            raise HTTPException(status_code=400, detail="Invalid format")

    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": str(e)}
        )


@app.get("/api/download/{render_id}/{filename}")
async def download_file(render_id: str, filename: str):
    """Download generated file"""
    file_path = TEMP_DIR / render_id / filename

    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found")

    # Determine media type based on extension
    media_types = {
        ".pdf": "application/pdf",
        ".typ": "text/plain",
        ".md": "text/markdown",
        ".html": "text/html",
    }

    extension = file_path.suffix
    media_type = media_types.get(extension, "application/octet-stream")

    return FileResponse(
        path=file_path,
        media_type=media_type,
        filename=filename
    )


@app.post("/api/upload")
async def upload_yaml(file: UploadFile = File(...)):
    """Upload a YAML file"""
    if not file.filename.endswith(('.yaml', '.yml')):
        raise HTTPException(status_code=400, detail="Only YAML files are allowed")

    content = await file.read()
    yaml_content = content.decode('utf-8')

    return {"yaml": yaml_content}


@app.get("/api/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
