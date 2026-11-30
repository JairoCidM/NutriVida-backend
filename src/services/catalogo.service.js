import { HttpError } from '../errors/HttpError.js';

export function crearCatalogoService(catalogo) {
  async function buscarCategoria(id) {
    const categoria = await catalogo.buscarCategoria(id);
    if (!categoria) throw new HttpError(404, 'Categoría no encontrada.');
    return categoria;
  }

  async function actualizarCategoria(id, datos) {
    const categoria = await catalogo.actualizarCategoria(id, datos);
    if (!categoria) throw new HttpError(404, 'Categoría no encontrada.');
    return categoria;
  }

  async function desactivarCategoria(id) {
    await buscarCategoria(id);
    if ((await catalogo.contarServiciosActivos(id)) > 0) {
      throw new HttpError(409, 'La categoría tiene servicios activos. Desactívalos o muévelos antes.');
    }
    await catalogo.desactivarCategoria(id);
  }

  async function buscarServicio(codigo) {
    const servicio = await catalogo.buscarServicio(codigo);
    if (!servicio) throw new HttpError(404, 'Servicio no encontrado.');
    return servicio;
  }

  async function actualizarServicio(codigo, datos) {
    const servicio = await catalogo.actualizarServicio(codigo, datos);
    if (!servicio) throw new HttpError(404, 'Servicio no encontrado.');
    return servicio;
  }

  async function desactivarServicio(codigo) {
    if (!(await catalogo.desactivarServicio(codigo))) throw new HttpError(404, 'Servicio no encontrado.');
  }

  return {
    listarCategorias: catalogo.listarCategorias,
    buscarCategoria: buscarCategoria,
    crearCategoria: catalogo.crearCategoria,
    actualizarCategoria: actualizarCategoria,
    desactivarCategoria: desactivarCategoria,
    listarServicios: catalogo.listarServicios,
    buscarServicio: buscarServicio,
    crearServicio: catalogo.crearServicio,
    actualizarServicio: actualizarServicio,
    desactivarServicio: desactivarServicio
  };
}
