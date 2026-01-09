from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()

api_router = APIRouter(prefix="/api")

# ===========================
#     EXISTING MODELS
# ===========================

class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")  
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str


@api_router.get("/")
async def root():
    return {"message": "Hello World"}


@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    await db.status_checks.insert_one(doc)
    return status_obj


@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    
    return status_checks


# ===========================
#     NEW FORM MODELS
# ===========================

class QuestionModel(BaseModel):
    id: str
    text: str
    type: str
    options: Optional[List[str]] = None
    required: bool = False


class SectionModel(BaseModel):
    id: str
    title: str
    questions: List[QuestionModel]


class FormModel(BaseModel):
    id: Optional[str] = None
    title: str
    sector: Optional[str] = None
    shareLink: Optional[str] = None
    sections: List[SectionModel]
    createdAt: Optional[datetime] = None


class ResponseModel(BaseModel):
    formId: str
    answers: Dict[str, Any]
    meta: Optional[dict] = None
    submittedAt: Optional[datetime] = None


# ===========================
#     NEW FORM ROUTES
# ===========================

@api_router.post("/forms", response_model=FormModel)
async def create_form(form: FormModel):
    new_id = str(uuid.uuid4())
    form.id = new_id
    form.createdAt = datetime.utcnow()
    form.shareLink = f"/f/{new_id}"

    doc = form.model_dump()
    await db.forms.insert_one(doc)

    return doc


@api_router.get("/forms/{form_id}", response_model=FormModel)
async def get_form(form_id: str):
    form = await db.forms.find_one({"id": form_id}, {"_id": 0})
    if not form:
        raise HTTPException(status_code=404, detail="Form not found")
    return form


@api_router.post("/forms/{form_id}/responses")
async def submit_response(form_id: str, resp: ResponseModel):
    form = await db.forms.find_one({"id": form_id})
    if not form:
        raise HTTPException(status_code=404, detail="Form not found")

    resp_dict = resp.model_dump()
    resp_dict["submittedAt"] = datetime.utcnow()

    await db.responses.insert_one(resp_dict)

    return {"status": "ok", "message": "Response saved"}


# ===========================
#       REGISTER ROUTER
# ===========================

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
