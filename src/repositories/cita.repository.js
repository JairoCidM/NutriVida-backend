import { HttpError } from '../errors/HttpError.js';

const COLUMNAS =
  "c.id, c.paciente_id, u.nombre || ' ' || u.apellidos AS paciente_nombre, u.correo AS paciente_correo, c.nutricionista_codigo, " +
  "TO_CHAR(c.fecha, 'YYYY-MM-DD') AS fecha, TO_CHAR(c.hora, 'HH24:MI') AS hora, c.motivo, c.total, c.estado, " +
  "(SELECT COALESCE(JSON_AGG(JSON_BUILD_OBJECT('codigo', cs.servicio_codigo, 'nombre', s.nombre, 'precio', cs.precio, 'cantidad', cs.cantidad) " +
  'ORDER BY cs.servicio_codigo), \'[]\') FROM cita_servicios cs JOIN servicios s ON s.codigo = cs.servicio_codigo WHERE cs.cita_id = c.id) AS servicios';
const DESDE = ' FROM citas c JOIN usuarios u ON u.id = c.paciente_id';

const HORARIO_OCUPADO = 'El nutricionista ya tiene una cita en ese horario. Elige otra hora.';

export function crearCitaRepository(pool) {
  async function listar(filtro) {
    const valores = [];
    let donde = '';
    if (filtro.pacienteId) {
      valores.push(filtro.pacienteId);
      donde = ' WHERE c.paciente_id = $1';
    } else if (filtro.nutricionistaCodigo) {
      valores.push(filtro.nutricionistaCodigo);
      donde = ' WHERE c.nutricionista_codigo = $1';
    }
    const resultado = await pool.query('SELECT ' + COLUMNAS + DESDE + donde + ' ORDER BY c.fecha, c.hora', valores);
    return resultado.rows;
  }

  async function buscarPorId(id) {
    const resultado = await pool.query('SELECT ' + COLUMNAS + DESDE + ' WHERE c.id = $1', [id]);
    return resultado.rows[0] || null;
  }

  async function crear(datos) {
    const cliente = await pool.connect();
    try {
      await cliente.query('BEGIN');
      const resultado = await cliente.query(
        'INSERT INTO citas (paciente_id, nutricionista_codigo, fecha, hora, motivo, total) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id',
        [datos.pacienteId, datos.nutricionistaCodigo, datos.fecha, datos.hora, datos.motivo, datos.total]
      );
      const id = resultado.rows[0].id;
      for (const item of datos.servicios) {
        await cliente.query(
          'INSERT INTO cita_servicios (cita_id, servicio_codigo, precio, cantidad) VALUES ($1, $2, $3, $4)',
          [id, item.codigo, item.precio, item.cantidad]
        );
      }
      await cliente.query('COMMIT');
      return buscarPorId(id);
    } catch (error) {
      await cliente.query('ROLLBACK');
      if (error.code === '23505') throw new HttpError(409, HORARIO_OCUPADO);
      throw error;
    } finally {
      cliente.release();
    }
  }

  async function cambiarEstado(id, estado) {
    try {
      await pool.query('UPDATE citas SET estado = $2 WHERE id = $1', [id, estado]);
      return buscarPorId(id);
    } catch (error) {
      if (error.code === '23505') throw new HttpError(409, HORARIO_OCUPADO);
      throw error;
    }
  }

  return { listar: listar, buscarPorId: buscarPorId, crear: crear, cambiarEstado: cambiarEstado };
}
