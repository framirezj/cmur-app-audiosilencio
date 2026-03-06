from fastapi import APIRouter
from services.audio_service import audio_service

router = APIRouter()

@router.post("/programar/{minutos}")
async def programar(minutos: int):
    return audio_service.programar(minutos)

@router.post("/play-ahora")
async def play_ahora():
    success = audio_service.reproducir_audio()
    if not success:
        return {"status": "error", "message": "No se pudo reproducir el audio"}
    return {"status": "reproduciendo ahora"}

@router.get("/estado")
async def obtener_estado():
    return audio_service.get_estado()

@router.post("/detener")
async def detener():
    return audio_service.detener()
