import { Router } from 'express';
import { crearCategoriaEntradaDto, crearServicioEntradaDto, crearCategoriaSalidaDto, crearServicioSalidaDto } from '../dto/catalogo.dto.js';

function texto(valor) {
  return typeof valor === 'string' ? valor.trim() : '';
}

export function crearCategoriaRouter(service, seguridad) {
  const router = Router();
  const soloAdministrador = [seguridad.autenticar, seguridad.requerirRol('administrador')];

  router.get('/', async (req, res) => {
    const lista = await service.listarCategorias(req.query.incluirInactivas === 'true');
    res.json(lista.map(crearCategoriaSalidaDto));
  });

  router.get('/:id', async (req, res) => {
    res.json(crearCategoriaSalidaDto(await service.buscarCategoria(req.params.id)));
  });

  router.post('/', soloAdministrador, async (req, res) => {
    const creada = await service.crearCategoria(crearCategoriaEntradaDto(req.body, true));
    res.status(201).location('/api/v1/categorias/' + creada.id).json(crearCategoriaSalidaDto(creada));
  });

  router.put('/:id', soloAdministrador, async (req, res) => {
    const actualizada = await service.actualizarCategoria(req.params.id, crearCategoriaEntradaDto(req.body, false));
    res.json(crearCategoriaSalidaDto(actualizada));
  });

  router.delete('/:id', soloAdministrador, async (req, res) => {
    await service.desactivarCategoria(req.params.id);
    res.status(204).end();
  });

  return router;
}

export function crearServicioRouter(service, seguridad) {
  const router = Router();
  const soloAdministrador = [seguridad.autenticar, seguridad.requerirRol('administrador')];

  router.get('/', async (req, res) => {
    const lista = await service.listarServicios({
      categoria: texto(req.query.categoria),
      texto: texto(req.query.q),
      incluirInactivos: req.query.incluirInactivos === 'true'
    });
    res.json(lista.map(crearServicioSalidaDto));
  });

  router.get('/:codigo', async (req, res) => {
    res.json(crearServicioSalidaDto(await service.buscarServicio(req.params.codigo.toUpperCase())));
  });

  router.post('/', soloAdministrador, async (req, res) => {
    const creado = await service.crearServicio(crearServicioEntradaDto(req.body, true));
    res.status(201).location('/api/v1/servicios/' + creado.codigo).json(crearServicioSalidaDto(creado));
  });

  router.put('/:codigo', soloAdministrador, async (req, res) => {
    const actualizado = await service.actualizarServicio(req.params.codigo.toUpperCase(), crearServicioEntradaDto(req.body, false));
    res.json(crearServicioSalidaDto(actualizado));
  });

  router.delete('/:codigo', soloAdministrador, async (req, res) => {
    await service.desactivarServicio(req.params.codigo.toUpperCase());
    res.status(204).end();
  });

  return router;
}
