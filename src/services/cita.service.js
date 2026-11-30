import { HttpError } from '../errors/HttpError.js';

export function crearCitaService(citas, catalogo) {
  function filtroPara(solicitante) {
    if (solicitante.rol === 'paciente') return { pacienteId: solicitante.id };
    if (solicitante.rol === 'nutricionista') return { nutricionistaCodigo: solicitante.nutricionista_codigo };
    return {};
  }

  function esDueno(solicitante, cita) {
    if (solicitante.rol === 'administrador') return true;
    if (solicitante.rol === 'paciente') return cita.paciente_id === solicitante.id;
    return cita.nutricionista_codigo === solicitante.nutricionista_codigo;
  }

  async function buscar(solicitante, id) {
    const cita = await citas.buscarPorId(id);
    if (!cita) throw new HttpError(404, 'Cita no encontrada.');
    if (!esDueno(solicitante, cita)) throw new HttpError(403, 'No tienes permiso para ver una cita de otra persona.');
    return cita;
  }

  async function crear(solicitante, datos) {
    const servicios = [];
    for (const item of datos.servicios) {
      const servicio = await catalogo.buscarServicio(item.codigo);
      if (!servicio || !servicio.activo) {
        throw new HttpError(400, 'Datos de la cita inválidos.', ['El servicio ' + item.codigo + ' no existe o no está disponible.']);
      }
      servicios.push({ codigo: servicio.codigo, cantidad: item.cantidad, precio: servicio.precio_oferta || servicio.precio });
    }
    const total = servicios.reduce((suma, item) => suma + item.precio * item.cantidad, 0);
    return citas.crear({ ...datos, servicios: servicios, pacienteId: solicitante.id, total: total });
  }

  async function cambiarEstado(solicitante, id, estado) {
    const cita = await buscar(solicitante, id);
    if (solicitante.rol === 'paciente' && estado !== 'cancelada') {
      throw new HttpError(403, 'Un paciente solo puede cancelar sus citas.');
    }
    if (cita.estado === 'cancelada' && solicitante.rol === 'paciente') {
      throw new HttpError(409, 'La cita ya está cancelada.');
    }
    return citas.cambiarEstado(id, estado);
  }

  return {
    listar: (solicitante) => citas.listar(filtroPara(solicitante)),
    buscar: buscar,
    crear: crear,
    cambiarEstado: cambiarEstado
  };
}
