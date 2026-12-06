from typing import Literal, Optional
from pydantic import BaseModel, Field

AstroChartType = Literal['natal', 'solar-return']

class BirthInput(BaseModel):
    name: Optional[str] = None
    gender: Optional[Literal['male','female','other']] = None
    year: int = Field(ge=1, le=3000)
    month: int = Field(ge=1, le=12)
    day: int = Field(ge=1, le=31)
    hour: int = Field(ge=0, le=23)
    minute: int = Field(ge=0, le=59)
    second: int = Field(default=0, ge=0, le=59)
    lat: float = Field(ge=-90, le=90)
    lng: float = Field(ge=-180, le=180)
    tzStr: str = Field(min_length=1)
    city: Optional[str] = None
    nation: Optional[str] = None
    houseSystem: str = 'Placidus'
    zodiac: str = 'Tropical'

class SolarReturnInput(BirthInput):
    returnYear: int = Field(ge=1, le=3000)
    returnLat: Optional[float] = Field(default=None, ge=-90, le=90)
    returnLng: Optional[float] = Field(default=None, ge=-180, le=180)
    returnTzStr: Optional[str] = None
    returnCity: Optional[str] = None
    returnNation: Optional[str] = None
    wheel: Literal['single', 'dual'] = 'single'

class AstroPlanet(BaseModel):
    name: str
    signVi: str
    degree: float
    absLon: float
    house: Optional[int] = None
    retrograde: bool = False

class AstroHouse(BaseModel):
    house: int
    signVi: str
    degree: float
    absLon: float

class AstroAspect(BaseModel):
    p1: str
    p2: str
    type: str
    orb: float
    applying: Optional[bool] = None

class AstroSubject(BaseModel):
    name: Optional[str] = None
    gender: Optional[Literal['male','female','other']] = None
    dateTimeText: str
    locationText: str
    tzStr: str

class AstroMeta(BaseModel):
    source: Literal['kerykeion'] = 'kerykeion'
    engineVersion: str
    chartType: AstroChartType
    zodiac: str
    houseSystem: str
    returnYear: Optional[int] = None
    wheel: Optional[str] = None

class AstroChartResponse(BaseModel):
    chartType: AstroChartType
    svg: str
    subject: AstroSubject
    planets: list[AstroPlanet]
    houses: list[AstroHouse]
    aspects: list[AstroAspect]
    meta: AstroMeta

class TimelineLocation(BaseModel):
    lat: float = Field(ge=-90, le=90)
    lng: float = Field(ge=-180, le=180)
    tzStr: str = Field(min_length=1)
    city: Optional[str] = None
    nation: Optional[str] = None

class SRTimelineRequest(BaseModel):
    natal: BirthInput
    srYear: int = Field(ge=1, le=3000)
    returnLat: Optional[float] = Field(default=None, ge=-90, le=90)
    returnLng: Optional[float] = Field(default=None, ge=-180, le=180)
    returnTzStr: Optional[str] = None
    returnCity: Optional[str] = None
    returnNation: Optional[str] = None
    transitLocation: TimelineLocation
    stepDays: int = Field(default=1, ge=1, le=3)
    maxOrb: float = Field(default=2.5, ge=0.5, le=6.0)
    limit: int = Field(default=24, ge=6, le=40)

class TimelineEvent(BaseModel):
    id: str
    date: str
    type: Literal['transit', 'progression']
    movingPoint: str
    targetPoint: str
    aspect: str
    orb: float
    movement: Optional[Literal['Applying', 'Separating']] = None
    score: float
    tags: list[str] = []
    note: Optional[str] = None

class TimelineSummary(BaseModel):
    total: int
    topEvents: list[TimelineEvent]
    byMonth: dict[str, int]

class SRTimelineResponse(BaseModel):
    srYear: int
    fromDate: str
    toDate: str
    transitLocation: TimelineLocation
    events: list[TimelineEvent]
    summary: TimelineSummary
    warnings: list[str] = []
