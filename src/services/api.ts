import type { 
  DashboardData, 
  Parcel, 
  WeatherAlert, 
  CropLog, 
  DiseaseDiagnostic, 
  AgriculturalAdvice, 
  TechnicianMessage,
  AuthUser,
  RhamnaLiveWeather,
} from '../types';

const API_BASE_URL = 'http://127.0.0.1:8000/api';

// Fallback cache helper
const getLocal = <T>(key: string, defaultValue: T): T => {
  try {
    const item = localStorage.getItem(`nabta_${key}`);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
};

const setLocal = <T>(key: string, data: T): void => {
  try {
    localStorage.setItem(`nabta_${key}`, JSON.stringify(data));
  } catch (err) {
    console.warn('Could not save to localStorage:', err);
  }
};

export const api = {
  // 1. Dashboard summary
  async getDashboardSummary(): Promise<DashboardData> {
    try {
      const res = await fetch(`${API_BASE_URL}/dashboard/summary`);
      if (!res.ok) throw new Error('Network error');
      const json = await res.json();
      setLocal('dashboard_summary', json.data);
      return json.data;
    } catch {
      return getLocal<DashboardData>('dashboard_summary', {
        metrics: {
          total_parcels: 4,
          total_area_ha: 17.7,
          active_sensors: 3,
          total_water_saved_m3: 312.5,
          total_water_used_m3: 588.0,
          global_savings_percent: 34.7,
          cost_saved_mad: 578.1,
          avg_ndvi: 0.72,
          active_alerts_count: 2,
        },
        parcels: [],
        today_recommendations: [],
        active_alerts: [],
        recent_operations: [],
        recent_diagnostics: [],
      });
    }
  },

  // 2. Parcels
  async getParcels(): Promise<Parcel[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/parcels`);
      if (!res.ok) throw new Error('Network error');
      const json = await res.json();
      setLocal('parcels', json.data);
      return json.data;
    } catch {
      return getLocal<Parcel[]>('parcels', []);
    }
  },

  async createParcel(data: Partial<Parcel>): Promise<Parcel> {
    const res = await fetch(`${API_BASE_URL}/parcels`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    return json.data;
  },

  async getParcelRecommendation(id: number) {
    const res = await fetch(`${API_BASE_URL}/parcels/${id}/recommendation`);
    const json = await res.json();
    return json.data;
  },

  // 3. Irrigation
  async logIrrigation(data: { parcel_id: number; actual_duration_min: number; actual_volume_m3: number; notes?: string }) {
    const res = await fetch(`${API_BASE_URL}/irrigation/logs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    return json.data;
  },

  // 4. Weather
  async getWeather() {
    try {
      const res = await fetch(`${API_BASE_URL}/weather/forecast`);
      if (!res.ok) throw new Error('Network error');
      const json = await res.json();
      setLocal('weather', json.data);
      return json.data;
    } catch {
      return getLocal('weather', null);
    }
  },

  async getWeatherAlerts(): Promise<WeatherAlert[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/weather/alerts`);
      if (!res.ok) throw new Error('Network error');
      const json = await res.json();
      setLocal('weather_alerts', json.data);
      return json.data;
    } catch {
      return getLocal<WeatherAlert[]>('weather_alerts', []);
    }
  },

  async broadcastAlertSimulation(alertId: number, channel: 'sms' | 'whatsapp' | 'both', douar?: string) {
    const res = await fetch(`${API_BASE_URL}/weather/alerts/send-simulation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ alert_id: alertId, channel, douar }),
    });
    return res.json();
  },

  // 5. Crop Logs (Carnet de culture)
  async getCropLogs(parcelId?: number): Promise<CropLog[]> {
    const url = parcelId ? `${API_BASE_URL}/crop-logs?parcel_id=${parcelId}` : `${API_BASE_URL}/crop-logs`;
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('Network error');
      const json = await res.json();
      setLocal('crop_logs', json.data);
      return json.data;
    } catch {
      return getLocal<CropLog[]>('crop_logs', []);
    }
  },

  async addCropLog(data: Partial<CropLog>): Promise<CropLog> {
    const res = await fetch(`${API_BASE_URL}/crop-logs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    return json.data;
  },

  async deleteCropLog(id: number): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/crop-logs/${id}`, {
      method: 'DELETE',
    });
    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.message || 'Impossible de supprimer cette intervention.');
    }

    const savedLogs = getLocal<CropLog[]>('crop_logs', []);
    setLocal('crop_logs', savedLogs.filter((log) => log.id !== id));
  },

  async getRhamnaLiveWeather(): Promise<RhamnaLiveWeather> {
    const params = new URLSearchParams({
      latitude: '32.238',
      longitude: '-7.954',
      current: 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,shortwave_radiation,uv_index',
      daily: 'temperature_2m_max,temperature_2m_min,precipitation_probability_max,et0_fao_evapotranspiration',
      timezone: 'Africa/Casablanca',
    });
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
    if (!res.ok) {
      throw new Error('La météo en direct de Rhamna est momentanément indisponible.');
    }

    const json = await res.json();
    const current = json.current;
    if (
      typeof current?.temperature_2m !== 'number'
      || typeof current?.apparent_temperature !== 'number'
      || typeof current?.relative_humidity_2m !== 'number'
      || typeof current?.wind_speed_10m !== 'number'
      || typeof current?.wind_direction_10m !== 'number'
      || typeof current?.wind_gusts_10m !== 'number'
      || typeof current?.shortwave_radiation !== 'number'
      || typeof current?.uv_index !== 'number'
      || typeof current?.weather_code !== 'number'
      || typeof current?.time !== 'string'
      || typeof json.daily?.temperature_2m_min?.[0] !== 'number'
      || typeof json.daily?.temperature_2m_max?.[0] !== 'number'
      || typeof json.daily?.precipitation_probability_max?.[0] !== 'number'
      || typeof json.daily?.et0_fao_evapotranspiration?.[0] !== 'number'
    ) {
      throw new Error('La réponse météo reçue pour Rhamna est invalide.');
    }

    const windDirections = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO'];
    const weatherConditions: Record<number, string> = {
      0: 'Ciel dégagé',
      1: 'Plutôt dégagé',
      2: 'Partiellement nuageux',
      3: 'Couvert',
      45: 'Brouillard',
      48: 'Brouillard givrant',
      51: 'Bruine légère',
      53: 'Bruine modérée',
      55: 'Bruine dense',
      61: 'Pluie faible',
      63: 'Pluie modérée',
      65: 'Pluie forte',
      71: 'Neige faible',
      73: 'Neige modérée',
      75: 'Neige forte',
      80: 'Averses faibles',
      81: 'Averses modérées',
      82: 'Averses fortes',
      95: 'Orage',
      96: 'Orage avec grêle faible',
      99: 'Orage avec grêle forte',
    };

    return {
      temperature: current.temperature_2m,
      feelsLike: current.apparent_temperature,
      tempMin: json.daily.temperature_2m_min[0],
      tempMax: json.daily.temperature_2m_max[0],
      humidity: current.relative_humidity_2m,
      windSpeed: current.wind_speed_10m,
      windDirection: windDirections[Math.round(current.wind_direction_10m / 22.5) % 16],
      windGusts: current.wind_gusts_10m,
      rainProbability: json.daily.precipitation_probability_max[0],
      etoMmDay: json.daily.et0_fao_evapotranspiration[0],
      uvIndex: current.uv_index,
      solarRadiation: current.shortwave_radiation,
      condition: weatherConditions[current.weather_code] || 'Conditions variables',
      observedAt: current.time,
    };
  },

  // 6. AI Disease Diagnostics
  async getDiagnostics(): Promise<DiseaseDiagnostic[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/diagnostics`);
      if (!res.ok) throw new Error('Network error');
      const json = await res.json();
      return json.data;
    } catch {
      return [];
    }
  },

  async runAiDiagnostic(data: { crop_name: string; preset_id?: string; symptoms_description?: string; parcel_id?: number }): Promise<DiseaseDiagnostic> {
    const res = await fetch(`${API_BASE_URL}/diagnostics`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    return json.data;
  },

  // 7. Agricultural Advices
  async getAdvices(): Promise<AgriculturalAdvice[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/advices`);
      if (!res.ok) throw new Error('Network error');
      const json = await res.json();
      return json.data;
    } catch {
      return [];
    }
  },

  // 8. Technician Messages
  async getTechnicianMessages(): Promise<TechnicianMessage[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/technicians/messages`);
      if (!res.ok) throw new Error('Network error');
      const json = await res.json();
      return json.data;
    } catch {
      return [];
    }
  },

  async sendTechnicianMessage(data: { farmer_name: string; farmer_phone?: string; douar?: string; message: string }) {
    const res = await fetch(`${API_BASE_URL}/technicians/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    return json.data;
  },

  // 9. Sustainability Report
  async getSustainabilityReport() {
    const res = await fetch(`${API_BASE_URL}/reports/sustainability`);
    const json = await res.json();
    return json.data;
  },

  // 10. Authentication
  async getDemoUsers(): Promise<AuthUser[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/demo-users`);
      if (!res.ok) throw new Error('Network error');
      const json = await res.json();
      return json.data;
    } catch {
      // Fallback offline demo accounts
      return [
        {
          id: 1,
          name: 'Haj Miloud Ben Salem',
          email: 'haj.miloud@nabta.ma',
          role: 'agriculteur',
          phone: '0661234567',
          douar: 'Douar Sidi Bou Othmane (Rhamna)',
          cin: 'EE452109',
          avatar: 'farmer'
        },
        {
          id: 2,
          name: 'Ing. Samir El Amrani',
          email: 'samir.onca@nabta.ma',
          role: 'conseiller',
          phone: '0662345678',
          douar: 'Centre ONCA Ben Guerir',
          cin: 'BK339012',
          avatar: 'advisor'
        },
        {
          id: 3,
          name: 'Dr. Fatima-Zahra Alami',
          email: 'fatima.um6p@nabta.ma',
          role: 'chercheur',
          phone: '0663456789',
          douar: 'Chaire Eau & Agronomie UM6P',
          cin: 'M981044',
          avatar: 'researcher'
        }
      ];
    }
  },

  async login(identifier: string, password: string, role: AuthUser['role']): Promise<AuthUser> {
    let res: Response;
    try {
      res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password, role }),
      });
    } catch {
      // Use demo accounts only when the authentication service is unreachable.
      const demoAccounts = await this.getDemoUsers();
      const match = demoAccounts.find(u => 
        (u.email.toLowerCase() === identifier.toLowerCase()
          || u.phone === identifier
          || u.role === identifier.toLowerCase())
        && u.role === role
      );
      if (match && (password === 'nabta2026' || password === 'password123' || !password)) {
        return {
          ...match,
          token: 'offline_token_' + Date.now()
        };
      }
      throw new Error('Identifiant, mot de passe ou rôle incorrect.');
    }

    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.message || 'Échec de connexion');
    }
    return json.data;
  }
};
