import pygame
import threading
import time
import os
from datetime import datetime, timedelta

class AudioService:

    #constructor
    def __init__(self):
        pygame.mixer.init()
        self.archivo_audio = "./silencio.wav"
        self.estado = {
            "intervalo_minutos": 0,
            "proxima_ejecucion": None,
            "activo": False
        }
        self.lock = threading.Lock()

    def reproducir_audio(self):
        try:
            if not os.path.exists(self.archivo_audio):
                print(f"Error: {self.archivo_audio} no encontrado.")
                return False
            pygame.mixer.music.load(self.archivo_audio)
            pygame.mixer.music.play()
            return True
        except Exception as e:
            print(f"Error reproduciendo audio: {e}")
            return False

    def bucle_programado(self, minutos):
        intervalo = timedelta(minutes=minutos)
        
        with self.lock:
            proxima = datetime.now() + intervalo
            self.estado["proxima_ejecucion"] = proxima

        while True:
            ahora = datetime.now()
            sleep_time = (proxima - ahora).total_seconds()

            if sleep_time > 0:
                time.sleep(sleep_time)

            with self.lock:
                # Si el sistema ya no está activo o el intervalo cambió, terminamos este hilo
                if not self.estado["activo"] or self.estado["intervalo_minutos"] != minutos:
                    break

            self.reproducir_audio()

            # Calcular la siguiente ejecución sumando el intervalo a la hora programada anterior
            # Esto evita que se acumule el "drift" (desfase)
            proxima += intervalo

            with self.lock:
                self.estado["proxima_ejecucion"] = proxima

    def programar(self, minutos: int):
        with self.lock:
            self.estado["activo"] = True
            self.estado["intervalo_minutos"] = minutos
            
        thread = threading.Thread(target=self.bucle_programado, args=(minutos,), daemon=True)
        thread.start()
        return {"status": "programado", "intervalo": minutos}

    def detener(self):
        with self.lock:
            self.estado["activo"] = False
            self.estado["proxima_ejecucion"] = None
            pygame.mixer.music.stop()
        return {"status": "sistema detenido"}

    def get_estado(self):
        proxima_str = self.estado["proxima_ejecucion"].strftime("%H:%M:%S") if self.estado["proxima_ejecucion"] else "--:--:--"
        return {
            "activo": self.estado["activo"],
            "intervalo": self.estado["intervalo_minutos"],
            "proxima_hora": proxima_str
        }

audio_service = AudioService()
