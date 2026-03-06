# 🔔 App Silencio

Sistema de reproducción automática de audio programado para CESFAM Marta Ugarte.

## Descripción

Permite reproducir un archivo de audio a intervalos regulares (15, 30 o 60 minutos) mediante una interfaz web. Ideal para señales horarias, timbres o avisos sonoros en un centro de salud.

## Estructura

```
appsilencio/
├── backend/          # API FastAPI (Python)
│   ├── main.py
│   ├── services/
│   │   └── audio_service.py
│   ├── routes/
│   │   └── audio_routes.py
│   ├── silencio.wav
│   └── requirements.txt
└── frontend/         # Panel de control (React + MUI)
    ├── src/
    │   ├── App.tsx
    │   ├── main.tsx
    │   └── index.css
    └── package.json
```

## Requisitos

- **Python** 3.10+
- **Node.js** 18+

## Instalación

### Backend

```bash
cd backend
pip install -r requirements.txt
```

### Frontend

```bash
cd frontend
npm install
```

## Ejecución

### Backend (Terminal 1)

```bash
cd backend
uvicorn main:app --reload
```

### Frontend (Terminal 2)

```bash
cd frontend
npm run dev
```

Abrir [http://localhost:5173](http://localhost:5173) en el navegador.

## Uso

| Acción           | Descripción                               |
| ---------------- | ----------------------------------------- |
| ▶ Play           | Reproduce el audio inmediatamente         |
| 15 / 30 / 60 min | Programa el audio en bucle cada N minutos |
| ⏹ Detener        | Detiene la reproducción y el bucle        |

## API Endpoints

| Método | Ruta                   | Descripción               |
| ------ | ---------------------- | ------------------------- |
| `GET`  | `/estado`              | Estado actual del sistema |
| `POST` | `/play-ahora`          | Reproducir audio ahora    |
| `POST` | `/programar/{minutos}` | Programar intervalo       |
| `POST` | `/detener`             | Detener todo              |

---

_Created by (framirezj) Unidad Informática — CESFAM Marta Ugarte_
