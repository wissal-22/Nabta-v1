export type Language = 'fr' | 'darija';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: 'agriculteur' | 'conseiller' | 'chercheur' | 'admin';
  phone?: string;
  douar?: string;
  cin?: string;
  avatar?: string;
  token?: string;
}

export interface Parcel {
  id: number;
  name: string;
  douar: string;
  crop_type: string;
  area_ha: number;
  soil_type: string;
  irrigation_system: string;
  planting_date?: string;
  has_sensor: boolean;
  sensor_id?: string | null;
  moisture_20cm: number;
  moisture_40cm: number;
  soil_temp: number;
  ndvi_index: number;
  health_status: 'Excellente' | 'Bonne' | 'Stress Modéré' | 'Stress Hydrique Sévère';
  target_water_daily_m3: number;
  notes?: string;
  irrigation_logs?: IrrigationLog[];
  crop_logs?: CropLog[];
  created_at?: string;
}

export interface IrrigationLog {
  id: number;
  parcel_id: number;
  date: string;
  recommended_irrigate: boolean;
  recommended_duration_min: number;
  recommended_volume_m3: number;
  actual_duration_min: number;
  actual_volume_m3: number;
  water_saved_m3: number;
  savings_percent: number;
  status: 'completed' | 'scheduled' | 'skipped';
  recommendation_reason?: string;
  parcel?: Parcel;
}

export interface WeatherData {
  station: string;
  province: string;
  temperature: number;
  feels_like: number;
  temp_min: number;
  temp_max: number;
  humidity: number;
  wind_speed_kmh: number;
  wind_direction: string;
  wind_gusts_kmh: number;
  rain_probability: number;
  eto_mm_day: number;
  condition: string;
  icon: string;
  updated_at: string;
}

export interface RhamnaLiveWeather {
  temperature: number;
  feelsLike: number;
  tempMin: number;
  tempMax: number;
  humidity: number;
  windSpeed: number;
  windDirection: string;
  windGusts: number;
  rainProbability: number;
  etoMmDay: number;
  uvIndex: number;
  solarRadiation: number;
  condition: string;
  observedAt: string;
}

export interface ForecastDay {
  day: string;
  date: string;
  temp_max: number;
  temp_min: number;
  humidity: number;
  wind_kmh: number;
  eto_mm: number;
  rain_mm: number;
  condition: string;
  irrigation_risk: string;
}

export interface WeatherAlert {
  id: number;
  title: string;
  title_ar?: string;
  alert_type: string;
  severity: 'info' | 'warning' | 'danger';
  description: string;
  description_ar?: string;
  recommended_action: string;
  recommended_action_ar?: string;
  province: string;
  valid_until?: string;
  sms_sent: boolean;
  whatsapp_sent: boolean;
}

export interface CropLog {
  id: number;
  parcel_id: number;
  date: string;
  operation_type: 'semis' | 'irrigation' | 'fertilisation' | 'traitement' | 'taille' | 'desherbage' | 'recolte';
  title: string;
  product_used?: string;
  dosage?: string;
  observations?: string;
  technician_verified: boolean;
  parcel?: Parcel;
}

export interface DiseaseDiagnostic {
  id: number;
  parcel_id?: number | null;
  crop_name: string;
  disease_name: string;
  disease_name_ar?: string;
  pathogen?: string;
  confidence: number;
  severity: string;
  symptoms: string;
  symptoms_ar?: string;
  bio_treatment: string;
  bio_treatment_ar?: string;
  conventional_treatment: string;
  conventional_treatment_ar?: string;
  image_url?: string;
  created_at?: string;
  parcel?: Parcel;
}

export interface AgriculturalAdvice {
  id: number;
  season: string;
  category: string;
  title_fr: string;
  title_ar: string;
  content_fr: string;
  content_ar: string;
  content_darija?: string;
  source: string;
  priority: number;
}

export interface TechnicianMessage {
  id: number;
  farmer_name: string;
  farmer_phone?: string;
  douar?: string;
  message: string;
  reply?: string | null;
  technician_name?: string | null;
  status: 'pending' | 'answered';
  created_at?: string;
}

export interface DashboardMetrics {
  total_parcels: number;
  total_area_ha: number;
  active_sensors: number;
  total_water_saved_m3: number;
  total_water_used_m3: number;
  global_savings_percent: number;
  cost_saved_mad: number;
  avg_ndvi: number;
  active_alerts_count: number;
}

export interface TodayRecommendation {
  parcel_id: number;
  parcel_name: string;
  douar: string;
  crop_type: string;
  moisture_20cm: number;
  moisture_40cm: number;
  soil_temp: number;
  needs_water: boolean;
  recommended_duration_min: number;
  recommended_volume_m3: number;
  health_status: string;
  ndvi_index: number;
  advice: string;
}

export interface DashboardData {
  metrics: DashboardMetrics;
  parcels: Parcel[];
  today_recommendations: TodayRecommendation[];
  active_alerts: WeatherAlert[];
  recent_operations: CropLog[];
  recent_diagnostics: DiseaseDiagnostic[];
}
