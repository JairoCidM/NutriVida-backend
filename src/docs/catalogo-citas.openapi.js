const error = (descripcion, mensaje) => ({
  description: descripcion,
  content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' }, example: { mensaje: mensaje, detalles: [] } } }
});

const json = (descripcion, esquema) => ({ description: descripcion, content: { 'application/json': { schema: esquema } } });
const ref = (nombre) => ({ $ref: '#/components/schemas/' + nombre });
const cuerpo = (nombre) => ({ required: true, content: { 'application/json': { schema: ref(nombre) } } });
const seguro = [{ bearerAuth: [] }];

const e401 = error('Sin token, token alterado o vencido', 'Debes iniciar sesión para acceder a este recurso.');
const e403 = error('El rol no tiene permiso o la cita es de otra persona', 'No tienes permiso para realizar esta acción.');

const codigo = { name: 'codigo', in: 'path', required: true, description: 'Código del servicio', schema: { type: 'string', example: 'CN001' } };
const categoriaId = { name: 'id', in: 'path', required: true, description: 'Id de la categoría', schema: { type: 'string', example: 'consulta' } };
const citaId = { name: 'id', in: 'path', required: true, description: 'Id de la cita', schema: { type: 'integer', minimum: 1, example: 1 } };

export const tagsCatalogoCitas = [
  { name: 'Categorías', description: 'Categorías del catálogo. Lectura pública, escritura solo administrador' },
  { name: 'Servicios', description: 'Servicios del catálogo. Lectura pública, escritura solo administrador' },
  { name: 'Citas', description: 'Reserva y seguimiento de citas. Cada persona ve solo las suyas' }
];

export const esquemasCatalogoCitas = {
  Categoria: {
    type: 'object',
    properties: {
      id: { type: 'string', example: 'consulta' },
      nombre: { type: 'string', example: 'Consulta' },
      descripcion: { type: 'string', example: 'Evaluaciones y controles con tu nutricionista.' },
      activo: { type: 'boolean', example: true }
    }
  },
  CategoriaEntrada: {
    type: 'object',
    required: ['nombre'],
    properties: {
      id: { type: 'string', description: 'Solo al crear. Minúsculas, números y guiones.', example: 'talleres-online' },
      nombre: { type: 'string', example: 'Talleres online' },
      descripcion: { type: 'string', example: 'Talleres por videollamada.' },
      activo: { type: 'boolean', example: true }
    }
  },
  Servicio: {
    type: 'object',
    properties: {
      codigo: { type: 'string', example: 'CN001' },
      categoria: { type: 'string', example: 'consulta' },
      nombre: { type: 'string', example: 'Primera consulta nutricional' },
      duracion: { type: 'integer', nullable: true, example: 50 },
      modalidad: { type: 'string', example: 'Presencial' },
      precio: { type: 'integer', example: 35000 },
      precioOferta: { type: 'integer', nullable: true, example: null },
      cupos: { type: 'integer', example: 12 },
      descripcion: { type: 'string', example: 'Evaluación inicial y diseño del primer plan alimenticio.' },
      activo: { type: 'boolean', example: true }
    }
  },
  ServicioEntrada: {
    type: 'object',
    required: ['categoria', 'nombre', 'modalidad', 'precio'],
    properties: {
      codigo: { type: 'string', description: 'Solo al crear. 2 letras y 3 números.', example: 'CN006' },
      categoria: { type: 'string', example: 'consulta' },
      nombre: { type: 'string', example: 'Consulta de nutrición geriátrica' },
      duracion: { type: 'integer', nullable: true, example: 40 },
      modalidad: { type: 'string', example: 'Presencial' },
      precio: { type: 'integer', example: 30000 },
      precioOferta: { type: 'integer', nullable: true, example: null },
      cupos: { type: 'integer', example: 6 },
      descripcion: { type: 'string', example: 'Evaluación y plan para adultos mayores.' },
      activo: { type: 'boolean', example: true }
    }
  },
  Cita: {
    type: 'object',
    properties: {
      id: { type: 'integer', example: 1 },
      numero: { type: 'string', example: 'NV-0001' },
      pacienteId: { type: 'integer', example: 6 },
      pacienteNombre: { type: 'string', example: 'Ana Pérez Soto' },
      pacienteCorreo: { type: 'string', example: 'ana.perez@correo.cl' },
      nutricionistaCodigo: { type: 'string', example: 'NUT001' },
      servicios: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            codigo: { type: 'string', example: 'CN001' },
            nombre: { type: 'string', example: 'Primera consulta nutricional' },
            precio: { type: 'integer', example: 35000 },
            cantidad: { type: 'integer', example: 1 }
          }
        }
      },
      fecha: { type: 'string', example: '2026-12-07' },
      hora: { type: 'string', example: '10:00' },
      motivo: { type: 'string', example: 'Quiero ordenar mis comidas.' },
      total: { type: 'integer', example: 35000 },
      estado: { type: 'string', enum: ['pendiente', 'confirmada', 'atendida', 'inasistencia', 'cancelada'], example: 'pendiente' }
    }
  },
  CitaEntrada: {
    type: 'object',
    required: ['nutricionistaCodigo', 'servicios', 'fecha', 'hora'],
    properties: {
      nutricionistaCodigo: { type: 'string', enum: ['NUT001', 'NUT002', 'NUT003', 'NUT004'], example: 'NUT001' },
      servicios: {
        type: 'array',
        description: 'Servicios de la solicitud. El precio y el total los calcula la API desde el catálogo.',
        items: { type: 'object', properties: { codigo: { type: 'string', example: 'CN001' }, cantidad: { type: 'integer', example: 1 } } }
      },
      fecha: { type: 'string', description: 'AAAA-MM-DD, desde hoy. Debe ser un día en que atiende el nutricionista.', example: '2026-12-07' },
      hora: { type: 'string', description: 'HH:MM dentro del horario del nutricionista.', example: '10:00' },
      motivo: { type: 'string', example: 'Quiero ordenar mis comidas.' }
    }
  },
  EstadoEntrada: {
    type: 'object',
    required: ['estado'],
    properties: { estado: { type: 'string', enum: ['pendiente', 'confirmada', 'atendida', 'inasistencia', 'cancelada'], example: 'cancelada' } }
  }
};

export const rutasCatalogoCitas = {
  '/api/v1/categorias': {
    get: {
      tags: ['Categorías'],
      summary: 'Lista las categorías activas (público)',
      parameters: [{ name: 'incluirInactivas', in: 'query', schema: { type: 'boolean' } }],
      responses: { 200: json('Lista de categorías', { type: 'array', items: ref('Categoria') }) }
    },
    post: {
      tags: ['Categorías'],
      summary: 'Crea una categoría (solo administrador)',
      security: seguro,
      requestBody: cuerpo('CategoriaEntrada'),
      responses: { 201: json('Categoría creada', ref('Categoria')), 400: error('Datos inválidos', 'Datos de la categoría inválidos.'), 401: e401, 403: e403, 409: error('Id repetido', 'Ya existe una categoría con ese id.') }
    }
  },
  '/api/v1/categorias/{id}': {
    get: { tags: ['Categorías'], summary: 'Ve una categoría (público)', parameters: [categoriaId], responses: { 200: json('Categoría', ref('Categoria')), 404: error('No existe', 'Categoría no encontrada.') } },
    put: {
      tags: ['Categorías'],
      summary: 'Modifica una categoría (solo administrador)',
      security: seguro,
      parameters: [categoriaId],
      requestBody: cuerpo('CategoriaEntrada'),
      responses: { 200: json('Categoría modificada', ref('Categoria')), 400: error('Datos inválidos', 'Datos de la categoría inválidos.'), 401: e401, 403: e403, 404: error('No existe', 'Categoría no encontrada.') }
    },
    delete: {
      tags: ['Categorías'],
      summary: 'Desactiva una categoría sin servicios activos (solo administrador)',
      security: seguro,
      parameters: [categoriaId],
      responses: { 204: { description: 'Categoría desactivada' }, 401: e401, 403: e403, 404: error('No existe', 'Categoría no encontrada.'), 409: error('Tiene servicios activos', 'La categoría tiene servicios activos. Desactívalos o muévelos antes.') }
    }
  },
  '/api/v1/servicios': {
    get: {
      tags: ['Servicios'],
      summary: 'Lista los servicios activos, con filtros (público)',
      parameters: [
        { name: 'categoria', in: 'query', schema: { type: 'string', example: 'consulta' } },
        { name: 'q', in: 'query', description: 'Busca en el nombre y la descripción', schema: { type: 'string', example: 'taller' } },
        { name: 'incluirInactivos', in: 'query', schema: { type: 'boolean' } }
      ],
      responses: { 200: json('Lista de servicios', { type: 'array', items: ref('Servicio') }) }
    },
    post: {
      tags: ['Servicios'],
      summary: 'Crea un servicio (solo administrador)',
      security: seguro,
      requestBody: cuerpo('ServicioEntrada'),
      responses: { 201: json('Servicio creado', ref('Servicio')), 400: error('Datos inválidos', 'Datos del servicio inválidos.'), 401: e401, 403: e403, 409: error('Código repetido', 'Ya existe un servicio con ese código.') }
    }
  },
  '/api/v1/servicios/{codigo}': {
    get: { tags: ['Servicios'], summary: 'Ve un servicio (público)', parameters: [codigo], responses: { 200: json('Servicio', ref('Servicio')), 404: error('No existe', 'Servicio no encontrado.') } },
    put: {
      tags: ['Servicios'],
      summary: 'Modifica un servicio (solo administrador)',
      security: seguro,
      parameters: [codigo],
      requestBody: cuerpo('ServicioEntrada'),
      responses: { 200: json('Servicio modificado', ref('Servicio')), 400: error('Datos inválidos', 'Datos del servicio inválidos.'), 401: e401, 403: e403, 404: error('No existe', 'Servicio no encontrado.') }
    },
    delete: {
      tags: ['Servicios'],
      summary: 'Desactiva un servicio (solo administrador)',
      description: 'No borra el registro, así las citas antiguas siguen mostrando su servicio.',
      security: seguro,
      parameters: [codigo],
      responses: { 204: { description: 'Servicio desactivado' }, 401: e401, 403: e403, 404: error('No existe', 'Servicio no encontrado.') }
    }
  },
  '/api/v1/citas': {
    get: {
      tags: ['Citas'],
      summary: 'Lista las citas según el rol',
      description: 'El paciente ve solo las suyas, el nutricionista solo las de su agenda y el administrador todas.',
      security: seguro,
      responses: { 200: json('Lista de citas', { type: 'array', items: ref('Cita') }), 401: e401 }
    },
    post: {
      tags: ['Citas'],
      summary: 'Reserva una cita (solo paciente)',
      description: 'Regla de negocio: un nutricionista no puede tener dos citas no canceladas a la misma fecha y hora. La base de datos lo asegura con un índice único, así que dos reservas simultáneas tampoco pueden quedar dobles.',
      security: seguro,
      requestBody: cuerpo('CitaEntrada'),
      responses: {
        201: json('Cita reservada', ref('Cita')),
        400: error('Datos inválidos, día u hora fuera de la agenda', 'Datos de la cita inválidos.'),
        401: e401,
        403: e403,
        409: error('Horario ocupado', 'El nutricionista ya tiene una cita en ese horario. Elige otra hora.')
      }
    }
  },
  '/api/v1/citas/{id}': {
    get: {
      tags: ['Citas'],
      summary: 'Ve una cita (solo su paciente, su nutricionista o el administrador)',
      security: seguro,
      parameters: [citaId],
      responses: { 200: json('Cita', ref('Cita')), 401: e401, 403: e403, 404: error('No existe', 'Cita no encontrada.') }
    }
  },
  '/api/v1/citas/{id}/estado': {
    put: {
      tags: ['Citas'],
      summary: 'Cambia el estado de una cita',
      description: 'El paciente solo puede cancelar sus citas. El nutricionista y el administrador pueden confirmar, marcar como atendida o inasistencia.',
      security: seguro,
      parameters: [citaId],
      requestBody: cuerpo('EstadoEntrada'),
      responses: { 200: json('Cita actualizada', ref('Cita')), 400: error('Estado inválido', 'Estado inválido.'), 401: e401, 403: e403, 404: error('No existe', 'Cita no encontrada.'), 409: error('Conflicto', 'La cita ya está cancelada.') }
    }
  }
};
