#!/bin/bash
# RenderCV Web App Startup Script

echo "🚀 Starting RenderCV Web Application..."

# Check if running from webapp directory
if [ ! -f "app.py" ]; then
    echo "❌ Error: Must run from webapp directory"
    exit 1
fi

# Check if dependencies are installed
python -c "import fastapi" 2>/dev/null
if [ $? -ne 0 ]; then
    echo "📦 Installing dependencies..."
    pip install -q -r requirements.txt
fi

# Set default values
HOST="${HOST:-0.0.0.0}"
PORT="${PORT:-8000}"
WORKERS="${WORKERS:-1}"

echo "📍 Host: $HOST"
echo "🔌 Port: $PORT"
echo "👥 Workers: $WORKERS"
echo ""
echo "🌐 Access the application at:"
echo "   Local:   http://localhost:$PORT"
echo "   Network: http://$HOST:$PORT"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

# Start the server
if [ "$WORKERS" -eq 1 ]; then
    # Development mode with reload
    uvicorn app:app --host "$HOST" --port "$PORT" --reload
else
    # Production mode with multiple workers
    uvicorn app:app --host "$HOST" --port "$PORT" --workers "$WORKERS"
fi
