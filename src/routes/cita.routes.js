import { Router } from 'express';
import { HttpError } from '../errors/HttpError.js';
import { crearCitaEntradaDto, crearEstadoEntradaDto, crearCitaSalidaDto } from '../dto/cita.dto.js';

function leerId(valor) {
  const id = Number(valor);
  if (!Number.isInteger(id) || id <= 0) throw new HttpError(400, 'El id debe ser un número entero positivo.');
  return id;
}

function hoyEnChile() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santiago' }).format(new Date());
}

export function crearCitaRouter(service, seguridad) {
  const router = Router();
  router.use(seguridad.autenticar);

  router.get('/', async (req, res) => {
    const lista = await service.listar(req.usuario);
    res.json(lista.map(crearCitaSalidaDto));
  });

  router.get('/:id', async (req, res) => {
    res.json(crearCitaSalidaDto(await service.buscar(req.usuario, leerId(req.params.id))));
  });

  router.post('/', seguridad.requerirRol('paciente'), async (req, res) => {
    const creada = await service.crear(req.usuario, crearCitaEntradaDto(req.body, hoyEnChile()));
    res.status(201).location('/api/v1/citas/' + creada.id).json(crearCitaSalidaDto(creada));
  });

  router.put('/:id/estado', async (req, res) => {
    const actualizada = await service.cambiarEstado(req.usuario, leerId(req.params.id), crearEstadoEntradaDto(req.body));
    res.json(crearCitaSalidaDto(actualizada));
  });

  return router;
}
