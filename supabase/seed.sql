INSERT INTO public.safety_areas (city, area_name, geohash, safety_score, incident_count_30d)
VALUES
  ('Jaipur', 'C-Scheme & MI Road', 'tsj5e3', 84, 3),
  ('Bengaluru', 'Indiranagar 100ft Road', 'tdr1y9', 88, 2),
  ('Mumbai', 'Bandra West & Pali Hill', 'te7u2f', 91, 1)
ON CONFLICT DO NOTHING;

INSERT INTO public.data_retention_policies (purpose_code, retention_days, action)
VALUES
  ('safety_alerts', 730, 'anonymize'),
  ('sos_logs', 1095, 'delete'),
  ('trip_planning', 365, 'anonymize')
ON CONFLICT (purpose_code) DO NOTHING;
