-- =============================================================================
-- HerRoute — Verified Indian Seed Data (seed.sql)
-- Destinations: Jaipur, Bengaluru, Mumbai, New Delhi, Manali
-- Resources: Verified 24/7 All-Women Police Desks, Major Hospitals, Transit Hubs
-- =============================================================================

-- 1. Curated Destinations with PostGIS Centroids
INSERT INTO public.destinations (id, name, state, country, center_coordinate, overview_text)
VALUES
  (
    '11111111-1111-1111-1111-111111111111',
    'Jaipur',
    'Rajasthan',
    'India',
    ST_SetSRID(ST_MakePoint(75.7873, 26.9124), 4326)::geography,
    'The Pink City. Major solo female travel corridor. High tourism police presence around MI Road, C-Scheme, and Hawa Mahal. Reliable pre-paid auto booths at Jaipur Junction.'
  ),
  (
    '22222222-2222-2222-2222-222222222222',
    'Bengaluru',
    'Karnataka',
    'India',
    ST_SetSRID(ST_MakePoint(77.5946, 12.9716), 4326)::geography,
    'India''s tech capital. Indiranagar, Koramangala, and Church Street offer excellent street lighting and 24/7 commercial activity. Safe Namma Metro with dedicated women''s coaches.'
  ),
  (
    '33333333-3333-3333-3333-333333333333',
    'Mumbai',
    'Maharashtra',
    'India',
    ST_SetSRID(ST_MakePoint(72.8777, 19.0760), 4326)::geography,
    'Extensive 24/7 commercial life, active night transit, and dedicated Western/Central Railway women''s compartments. Bandra West, Colaba, and Marine Drive feature high footfall and active patrolling.'
  ),
  (
    '44444444-4444-4444-4444-444444444444',
    'New Delhi',
    'Delhi NCR',
    'India',
    ST_SetSRID(ST_MakePoint(77.2090, 28.6139), 4326)::geography,
    'Extensive Delhi Metro network with front women-only coach. Connaught Place and Saket have dedicated help kiosks. Recommended to use verified app-based cabs or metro after 21:00.'
  ),
  (
    '55555555-5555-5555-5555-555555555555',
    'Manali',
    'Himachal Pradesh',
    'India',
    ST_SetSRID(ST_MakePoint(77.1887, 32.2396), 4326)::geography,
    'Popular backpacking destination in Kullu Valley. High community trust and active tourism police in Old Manali and Mall Road. HPTDC authorized taxis recommended for mountain transits.'
  )
ON CONFLICT (id) DO NOTHING;

-- 2. Official Sourced References for Destinations
INSERT INTO public.destination_sources (destination_id, source_name, source_url, published_at)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'Rajasthan Police Tourist Assistance', 'https://police.rajasthan.gov.in', '2024-01-15'),
  ('22222222-2222-2222-2222-222222222222', 'Bengaluru City Police Safety Guidelines', 'https://bcp.karnataka.gov.in', '2024-03-01'),
  ('33333333-3333-3333-3333-333333333333', 'Mumbai Police Helpline Portal', 'https://mumbaipolice.gov.in', '2024-02-10'),
  ('44444444-4444-4444-4444-444444444444', 'Delhi Police Special Police Unit for Women and Children (SPUWAC)', 'https://spuwac.delhipolice.gov.in', '2024-01-20'),
  ('55555555-5555-5555-5555-555555555555', 'Himachal Tourism Development Corporation Advisory', 'https://himachaltourism.gov.in', '2024-04-05')
ON CONFLICT (id) DO NOTHING;

-- 3. Verified Local Resources (Police, 24x7 Hospitals, Women Help Desks)
INSERT INTO public.local_resources (destination_id, name, resource_type, phone_primary, address, coordinates, is_open_24x7, verified_by_team)
VALUES
  -- Jaipur Resources
  (
    '11111111-1111-1111-1111-111111111111',
    'Jaipur Mahila Police Thana (East)',
    'women_help_desk',
    '0141-2741122',
    'Gandhi Nagar, Jaipur, Rajasthan 302015',
    ST_SetSRID(ST_MakePoint(75.8055, 26.8920), 4326)::geography,
    true,
    true
  ),
  (
    '11111111-1111-1111-1111-111111111111',
    'SMS Hospital (24/7 Emergency Trauma)',
    'hospital_24x7',
    '0141-2560291',
    'JLN Marg, Ashok Nagar, Jaipur, Rajasthan 302001',
    ST_SetSRID(ST_MakePoint(75.8143, 26.8988), 4326)::geography,
    true,
    true
  ),
  -- Bengaluru Resources
  (
    '22222222-2222-2222-2222-222222222222',
    'Parihar Women Help Desk (Police Commissioner Office)',
    'women_help_desk',
    '080-22943225',
    'Infantry Road, Bengaluru, Karnataka 560001',
    ST_SetSRID(ST_MakePoint(77.5986, 12.9818), 4326)::geography,
    true,
    true
  ),
  (
    '22222222-2222-2222-2222-222222222222',
    'Manipal Hospital 24/7 Emergency',
    'hospital_24x7',
    '080-25024444',
    '98 HAL Old Airport Rd, Kodihalli, Bengaluru, Karnataka 560017',
    ST_SetSRID(ST_MakePoint(77.6496, 12.9592), 4326)::geography,
    true,
    true
  ),
  -- Mumbai Resources
  (
    '33333333-3333-3333-3333-333333333333',
    'Bandra Police Station & Nirbhaya Squad',
    'police_station',
    '022-26422323',
    'Hill Road, Bandra West, Mumbai, Maharashtra 400050',
    ST_SetSRID(ST_MakePoint(72.8347, 19.0553), 4326)::geography,
    true,
    true
  ),
  (
    '33333333-3333-3333-3333-333333333333',
    'Lilavati Hospital & Research Centre 24/7',
    'hospital_24x7',
    '022-26751000',
    'A-791 Bandra Reclamation, Bandra West, Mumbai, Maharashtra 400050',
    ST_SetSRID(ST_MakePoint(72.8299, 19.0515), 4326)::geography,
    true,
    true
  )
ON CONFLICT (id) DO NOTHING;
