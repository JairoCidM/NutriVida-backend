import { HttpError } from '../errors/HttpError.js';

const PATRON_FECHA = /^\d{4}-\d{2}-\d{2}$/;
const PATRON_HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
export const ESTADOS = ['pendiente', 'confirmada', 'atendida', 'inasistencia', 'cancelada'];

export const AGENDA = {
  NUT001: { dias: [1, 3, 5], desde: '09:00', hasta: '17:00' },
  NUT002: { dias: [2, 4, 6], desde: '09:00', hasta: '14:00' },
  NUT003: { dias: [1, 2, 3, 4, 5], desde: '08:00', hasta: '13:00' },
  NUT004: { dias: [2, 3, 4, 5], desde: '14:00', hasta: '19:00' }
};

function texto(valor) {
  return typeof valor === 'string' ? valor.trim() : '';
}

function fechaValida(fecha) {
  if (!PATRON_FECHA.test(fecha)) return false;
  const dia = new Date(fecha + 'T12:00:00Z');
  return !Number.isNaN(dia.getTime()) && dia.toISOString().slice(0, 10) === fecha;
}

export function crearCitaEntradaDto(cuerpo, hoy) {
  if (!cuerpo || typeof cuerpo !== 'object' || Array.isArray(cuerpo)) {
    throw new HttpError(400, 'Debes enviar un objeto JSON.');
  }
  const datos = {
    nutricionistaCodigo: texto(cuerpo.nutricionistaCodigo).toUpperCase(),
    fecha: texto(cuerpo.fecha),
    hora: texto(cuerpo.hora),
    motivo: texto(cuerpo.motivo)
  };
  const errores = [];
  const agenda = AGENDA[datos.nutricionistaCodigo];
  if (!agenda) errores.push('El nutricionista debe ser: ' + Object.keys(AGENDA).join(', ') + '.');
  const lista = Array.isArray(cuerpo.servicios) ? cuerpo.servicios : [];
  datos.servicios = lista.map((item) => ({
    codigo: texto(item && item.codigo).toUpperCase(),
    cantidad: item && item.cantidad !== undefined ? Number(item.cantidad) : 1
  }));
  if (datos.servicios.length === 0) errores.push('Debes elegir al menos un servicio.');
  if (datos.servicios.some((item) => item.codigo === '' || !Number.isInteger(item.cantidad) || item.cantidad < 1 || item.cantidad > 10)) {
    errores.push('Cada servicio debe tener un código y una cantidad entre 1 y 10.');
  }
  if (new Set(datos.servicios.map((item) => item.codigo)).size !== datos.servicios.length) errores.push('Un servicio no puede repetirse.');
  if (!fechaValida(datos.fecha)) errores.push('La fecha debe tener el formato AAAA-MM-DD.');
  else if (datos.fecha < hoy) errores.push('La fecha no puede ser anterior a hoy.');
  if (!PATRON_HORA.test(datos.hora)) errores.push('La hora debe tener el formato HH:MM.');
  if (agenda && fechaValida(datos.fecha) && PATRON_HORA.test(datos.hora)) {
    const diaSemana = new Date(datos.fecha + 'T12:00:00Z').getUTCDay();
    if (!agenda.dias.includes(diaSemana)) errores.push('El nutricionista no atiende ese día.');
    if (datos.hora < agenda.desde || datos.hora >= agenda.hasta) {
      errores.push('El nutricionista atiende de ' + agenda.desde + ' a ' + agenda.hasta + '.');
    }
  }
  if (datos.motivo.length > 300) errores.push('El motivo no puede superar los 300 caracteres.');
  if (errores.length) throw new HttpError(400, 'Datos de la cita inválidos.', errores);
  return datos;
}

export function crearEstadoEntradaDto(cuerpo) {
  const estado = cuerpo && typeof cuerpo === 'object' ? texto(cuerpo.estado) : '';
  if (!ESTADOS.includes(estado)) {
    throw new HttpError(400, 'Estado inválido.', ['El estado debe ser: ' + ESTADOS.join(', ') + '.']);
  }
  return estado;
}

export function crearCitaSalidaDto(fila) {
  return {
    id: fila.id,
    numero: 'NV-' + String(fila.id).padStart(4, '0'),
    pacienteId: fila.paciente_id,
    pacienteNombre: fila.paciente_nombre,
    pacienteCorreo: fila.paciente_correo,
    nutricionistaCodigo: fila.nutricionista_codigo,
    servicios: fila.servicios,
    fecha: fila.fecha,
    hora: fila.hora,
    motivo: fila.motivo,
    total: fila.total,
    estado: fila.estado
  };
}
