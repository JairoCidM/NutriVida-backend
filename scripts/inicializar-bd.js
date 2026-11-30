import { readFile } from 'node:fs/promises';
import { crearPool } from '../src/db/pool.js';
import { generarHash } from '../src/security/contrasenas.js';
import { usuariosIniciales } from '../db/usuarios-iniciales.js';
import { categoriasIniciales, serviciosIniciales } from '../db/catalogo-inicial.js';

const pool = crearPool();

try {
  const esquema = await readFile(new URL('../db/esquema.sql', import.meta.url), 'utf8');
  await pool.query(esquema);
  console.log('Tablas roles, usuarios, categorias, servicios y citas listas.');

  let creados = 0;
  for (const usuario of usuariosIniciales) {
    const hash = await generarHash(usuario.contrasena);
    const resultado = await pool.query(
      'INSERT INTO usuarios (run, nombre, apellidos, correo, contrasena_hash, telefono, direccion, rol_id, nutricionista_codigo) ' +
        'SELECT $1, $2, $3, $4, $5, $6, $7, roles.id, $9 FROM roles WHERE roles.codigo = $8 ' +
        'ON CONFLICT DO NOTHING',
      [usuario.run, usuario.nombre, usuario.apellidos, usuario.correo, hash, usuario.telefono, usuario.direccion, usuario.rol, usuario.nutricionistaCodigo]
    );
    creados = creados + resultado.rowCount;
  }

  const total = await pool.query('SELECT COUNT(*)::INT AS cantidad FROM usuarios');
  console.log('Usuarios nuevos: ' + creados + '. Usuarios en la tabla: ' + total.rows[0].cantidad + '.');

  for (const categoria of categoriasIniciales) {
    await pool.query(
      'INSERT INTO categorias (id, nombre, descripcion) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING',
      [categoria.id, categoria.nombre, categoria.descripcion]
    );
  }
  for (const servicio of serviciosIniciales) {
    await pool.query(
      'INSERT INTO servicios (codigo, categoria_id, nombre, duracion, modalidad, precio, precio_oferta, cupos, descripcion) ' +
        'VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) ON CONFLICT DO NOTHING',
      [servicio.codigo, servicio.categoria, servicio.nombre, servicio.duracion, servicio.modalidad, servicio.precio, servicio.precioOferta, servicio.cupos, servicio.descripcion]
    );
  }
  const catalogo = await pool.query('SELECT (SELECT COUNT(*) FROM categorias)::INT AS categorias, (SELECT COUNT(*) FROM servicios)::INT AS servicios');
  console.log('Catálogo: ' + catalogo.rows[0].categorias + ' categorías y ' + catalogo.rows[0].servicios + ' servicios.');
} catch (error) {
  console.error('No fue posible inicializar la base de datos: ' + error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
