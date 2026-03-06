from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes.audio_routes import router as audio_router

app = FastAPI(title="App Silencio API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Incluir rutas
app.include_router(audio_router)

@app.get("/")
async def root():
    return {"message": "App Silencio API está funcionando"}