CREATE TABLE IF NOT EXISTS roles (
  id SMALLINT PRIMARY KEY,
  codigo VARCHAR(20) NOT NULL UNIQUE,
  nombre VARCHAR(40) NOT NULL
);

CREATE TABLE IF NOT EXISTS usuarios (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  run VARCHAR(9) NOT NULL UNIQUE,
  nombre VARCHAR(50) NOT NULL,
  apellidos VARCHAR(100) NOT NULL,
  correo VARCHAR(100) NOT NULL,
  contrasena_hash VARCHAR(100) NOT NULL,
  telefono VARCHAR(20) NOT NULL DEFAULT '',
  direccion VARCHAR(300) NOT NULL DEFAULT '',
  rol_id SMALLINT NOT NULL REFERENCES roles (id),
  nutricionista_codigo VARCHAR(6),
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS usuarios_correo_unico ON usuarios (LOWER(correo));

INSERT INTO roles (id, codigo, nombre) VALUES
  (1, 'administrador', 'Administrador'),
  (2, 'nutricionista', 'Nutricionista'),
  (3, 'paciente', 'Paciente')
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS categorias (
  id VARCHAR(40) PRIMARY KEY,
  nombre VARCHAR(60) NOT NULL,
  descripcion VARCHAR(300) NOT NULL DEFAULT '',
  activo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS servicios (
  codigo VARCHAR(5) PRIMARY KEY,
  categoria_id VARCHAR(40) NOT NULL REFERENCES categorias (id),
  nombre VARCHAR(100) NOT NULL,
  duracion SMALLINT,
  modalidad VARCHAR(40) NOT NULL,
  precio INTEGER NOT NULL CHECK (precio > 0),
  precio_oferta INTEGER CHECK (precio_oferta > 0),
  cupos SMALLINT NOT NULL DEFAULT 0 CHECK (cupos >= 0),
  descripcion VARCHAR(400) NOT NULL DEFAULT '',
  activo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS citas (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  paciente_id INTEGER NOT NULL REFERENCES usuarios (id),
  nutricionista_codigo VARCHAR(6) NOT NULL,
  fecha DATE NOT NULL,
  hora TIME NOT NULL,
  motivo VARCHAR(300) NOT NULL DEFAULT '',
  total INTEGER NOT NULL,
  estado VARCHAR(15) NOT NULL DEFAULT 'pendiente',
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS citas_horario_unico ON citas (nutricionista_codigo, fecha, hora) WHERE estado <> 'cancelada';

CREATE TABLE IF NOT EXISTS cita_servicios (
  cita_id INTEGER NOT NULL REFERENCES citas (id) ON DELETE CASCADE,
  servicio_codigo VARCHAR(5) NOT NULL REFERENCES servicios (codigo),
  precio INTEGER NOT NULL,
  cantidad SMALLINT NOT NULL DEFAULT 1 CHECK (cantidad > 0),
  PRIMARY KEY (cita_id, servicio_codigo)
);
