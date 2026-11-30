import { HttpError } from '../errors/HttpError.js';

function traducirError(error, mensajeDuplicado) {
  if (error.code === '23505') throw new HttpError(409, mensajeDuplicado);
  if (error.code === '23503') throw new HttpError(400, 'La categoría indicada no existe.');
  throw error;
}

export function crearCatalogoRepository(pool) {
  async function listarCategorias(incluirInactivas) {
    const donde = incluirInactivas ? '' : ' WHERE activo';
    const resultado = await pool.query('SELECT * FROM categorias' + donde + ' ORDER BY nombre');
    return resultado.rows;
  }

  async function buscarCategoria(id) {
    const resultado = await pool.query('SELECT * FROM categorias WHERE id = $1', [id]);
    return resultado.rows[0] || null;
  }

  async function crearCategoria(datos) {
    try {
      const resultado = await pool.query(
        'INSERT INTO categorias (id, nombre, descripcion) VALUES ($1, $2, $3) RETURNING *',
        [datos.id, datos.nombre, datos.descripcion]
      );
      return resultado.rows[0];
    } catch (error) {
      return traducirError(error, 'Ya existe una categoría con ese id.');
    }
  }

  async function actualizarCategoria(id, datos) {
    const resultado = await pool.query(
      'UPDATE categorias SET nombre = $2, descripcion = $3, activo = COALESCE($4, activo) WHERE id = $1 RETURNING *',
      [id, datos.nombre, datos.descripcion, datos.activo ?? null]
    );
    return resultado.rows[0] || null;
  }

  async function contarServiciosActivos(categoriaId) {
    const resultado = await pool.query('SELECT COUNT(*)::INT AS cantidad FROM servicios WHERE categoria_id = $1 AND activo', [categoriaId]);
    return resultado.rows[0].cantidad;
  }

  async function listarServicios(filtros) {
    const condiciones = [];
    const valores = [];
    if (!filtros.incluirInactivos) condiciones.push('activo');
    if (filtros.categoria) {
      valores.push(filtros.categoria);
      condiciones.push('categoria_id = $' + valores.length);
    }
    if (filtros.texto) {
      valores.push('%' + filtros.texto + '%');
      condiciones.push('(nombre ILIKE $' + valores.length + ' OR descripcion ILIKE $' + valores.length + ')');
    }
    const donde = condiciones.length ? ' WHERE ' + condiciones.join(' AND ') : '';
    const resultado = await pool.query('SELECT * FROM servicios' + donde + ' ORDER BY codigo', valores);
    return resultado.rows;
  }

  async function buscarServicio(codigo) {
    const resultado = await pool.query('SELECT * FROM servicios WHERE codigo = $1', [codigo]);
    return resultado.rows[0] || null;
  }

  async function crearServicio(datos) {
    try {
      const resultado = await pool.query(
        'INSERT INTO servicios (codigo, categoria_id, nombre, duracion, modalidad, precio, precio_oferta, cupos, descripcion) ' +
          'VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *',
        [datos.codigo, datos.categoria, datos.nombre, datos.duracion, datos.modalidad, datos.precio, datos.precioOferta, datos.cupos, datos.descripcion]
      );
      return resultado.rows[0];
    } catch (error) {
      return traducirError(error, 'Ya existe un servicio con ese código.');
    }
  }

  async function actualizarServicio(codigo, datos) {
    try {
      const resultado = await pool.query(
        'UPDATE servicios SET categoria_id = $2, nombre = $3, duracion = $4, modalidad = $5, precio = $6, precio_oferta = $7, cupos = $8, ' +
          'descripcion = $9, activo = COALESCE($10, activo) WHERE codigo = $1 RETURNING *',
        [codigo, datos.categoria, datos.nombre, datos.duracion, datos.modalidad, datos.precio, datos.precioOferta, datos.cupos, datos.descripcion, datos.activo ?? null]
      );
      return resultado.rows[0] || null;
    } catch (error) {
      return traducirError(error, 'Ya existe un servicio con ese código.');
    }
  }

  async function desactivarServicio(codigo) {
    const resultado = await pool.query('UPDATE servicios SET activo = FALSE WHERE codigo = $1', [codigo]);
    return resultado.rowCount > 0;
  }

  async function desactivarCategoria(id) {
    const resultado = await pool.query('UPDATE categorias SET activo = FALSE WHERE id = $1', [id]);
    return resultado.rowCount > 0;
  }

  return {
    listarCategorias: listarCategorias,
    buscarCategoria: buscarCategoria,
    crearCategoria: crearCategoria,
    actualizarCategoria: actualizarCategoria,
    desactivarCategoria: desactivarCategoria,
    contarServiciosActivos: contarServiciosActivos,
    listarServicios: listarServicios,
    buscarServicio: buscarServicio,
    crearServicio: crearServicio,
    actualizarServicio: actualizarServicio,
    desactivarServicio: desactivarServicio
  };
}
