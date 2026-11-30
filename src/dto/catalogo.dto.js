import { HttpError } from '../errors/HttpError.js';

const PATRON_CODIGO = /^[A-Z]{2}\d{3}$/;
const PATRON_ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function texto(valor) {
  return typeof valor === 'string' ? valor.trim() : '';
}

function validarObjeto(cuerpo) {
  if (!cuerpo || typeof cuerpo !== 'object' || Array.isArray(cuerpo)) {
    throw new HttpError(400, 'Debes enviar un objeto JSON.');
  }
}

function entero(valor) {
  if (valor === null || valor === undefined || valor === '') return null;
  const numero = Number(valor);
  return Number.isInteger(numero) ? numero : NaN;
}

export function crearCategoriaEntradaDto(cuerpo, esNueva) {
  validarObjeto(cuerpo);
  const datos = { nombre: texto(cuerpo.nombre), descripcion: texto(cuerpo.descripcion) };
  const errores = [];
  if (esNueva) {
    datos.id = texto(cuerpo.id).toLowerCase();
    if (!PATRON_ID.test(datos.id)) errores.push('El id debe tener solo minúsculas, números y guiones. Ej: taller-grupal.');
  }
  if (datos.nombre.length < 3 || datos.nombre.length > 60) errores.push('El nombre debe tener entre 3 y 60 caracteres.');
  if (datos.descripcion.length > 300) errores.push('La descripción no puede superar los 300 caracteres.');
  if (cuerpo.activo !== undefined) {
    if (typeof cuerpo.activo !== 'boolean') errores.push('El campo activo debe ser verdadero o falso.');
    else datos.activo = cuerpo.activo;
  }
  if (errores.length) throw new HttpError(400, 'Datos de la categoría inválidos.', errores);
  return datos;
}

export function crearServicioEntradaDto(cuerpo, esNuevo) {
  validarObjeto(cuerpo);
  const datos = {
    categoria: texto(cuerpo.categoria),
    nombre: texto(cuerpo.nombre),
    duracion: entero(cuerpo.duracion),
    modalidad: texto(cuerpo.modalidad),
    precio: entero(cuerpo.precio),
    precioOferta: entero(cuerpo.precioOferta),
    cupos: entero(cuerpo.cupos) ?? 0,
    descripcion: texto(cuerpo.descripcion)
  };
  const errores = [];
  if (esNuevo) {
    datos.codigo = texto(cuerpo.codigo).toUpperCase();
    if (!PATRON_CODIGO.test(datos.codigo)) errores.push('El código debe tener 2 letras y 3 números. Ej: CN006.');
  }
  if (datos.categoria === '') errores.push('La categoría es requerida.');
  if (datos.nombre.length < 3 || datos.nombre.length > 100) errores.push('El nombre debe tener entre 3 y 100 caracteres.');
  if (datos.modalidad === '') errores.push('La modalidad es requerida.');
  if (!Number.isInteger(datos.precio) || datos.precio <= 0) errores.push('El precio debe ser un entero mayor que 0.');
  if (datos.precioOferta !== null && (!Number.isInteger(datos.precioOferta) || datos.precioOferta <= 0 || datos.precioOferta >= datos.precio)) {
    errores.push('El precio de oferta debe ser un entero menor que el precio.');
  }
  if (datos.duracion !== null && (!Number.isInteger(datos.duracion) || datos.duracion <= 0)) errores.push('La duración debe ser un entero de minutos.');
  if (!Number.isInteger(datos.cupos) || datos.cupos < 0) errores.push('Los cupos deben ser un entero mayor o igual a 0.');
  if (datos.descripcion.length > 400) errores.push('La descripción no puede superar los 400 caracteres.');
  if (cuerpo.activo !== undefined) {
    if (typeof cuerpo.activo !== 'boolean') errores.push('El campo activo debe ser verdadero o falso.');
    else datos.activo = cuerpo.activo;
  }
  if (errores.length) throw new HttpError(400, 'Datos del servicio inválidos.', errores);
  return datos;
}

export function crearCategoriaSalidaDto(fila) {
  return { id: fila.id, nombre: fila.nombre, descripcion: fila.descripcion, activo: fila.activo };
}

export function crearServicioSalidaDto(fila) {
  return {
    codigo: fila.codigo,
    categoria: fila.categoria_id,
    nombre: fila.nombre,
    duracion: fila.duracion,
    modalidad: fila.modalidad,
    precio: fila.precio,
    precioOferta: fila.precio_oferta,
    cupos: fila.cupos,
    descripcion: fila.descripcion,
    activo: fila.activo
  };
}
