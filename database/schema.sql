CREATE TABLE IF NOT EXISTS services (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE,
  price_label text NOT NULL,
  description text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS reservations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name text NOT NULL,
  last_name text NOT NULL,
  phone text NOT NULL,
  car_model text NOT NULL,
  service_id integer NOT NULL REFERENCES services(id),
  appointment_date date NOT NULL,
  appointment_time time NOT NULL,
  status text NOT NULL DEFAULT 'Në pritje'
    CHECK (status IN ('Në pritje', 'Pranuar', 'Refuzuar', 'Përfunduar')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS reservations_active_slot_unique
  ON reservations (appointment_date, appointment_time)
  WHERE status <> 'Refuzuar';

CREATE INDEX IF NOT EXISTS reservations_phone_lookup
  ON reservations (phone);

INSERT INTO services (name, price_label, description)
VALUES
  ('Larje e jashtme', 'nga 5 €', 'Larje e shpejtë dhe e kujdesshme e pjesëve të jashtme.'),
  ('Larje e plotë', 'nga 12 €', 'Larje e plotë e jashtme dhe pastrim bazë i brendshëm.'),
  ('Pastrim i brendshëm', 'nga 8 €', 'Thithje, pastrim i sipërfaqeve dhe kujdes për kabinën.')
ON CONFLICT (name) DO UPDATE
SET price_label = EXCLUDED.price_label,
    description = EXCLUDED.description,
    is_active = true;
