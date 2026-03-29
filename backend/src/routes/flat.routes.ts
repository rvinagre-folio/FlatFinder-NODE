import { Router } from 'express';
import { flatController, favoriteController } from '../config/container';
import { isAuthenticated } from '../config/container'
import { uploadMiddleware } from '../middlewares/upload.middleware';
import { requirePermission } from '../middlewares/role.middleware';
import { PERMISSIONS } from '../config/permissions';

const router = Router();

// LISTAR TODOS
router.get('/', flatController.getAll);

// LISTAR FLATS PRÓPRIOS
router.get('/my-flats', isAuthenticated, flatController.getMyFlats);

// LISTAR FLATS FAVORITOS
router.get('/favorites', isAuthenticated, flatController.getMyFavorites);

// LISTAR FLAT ESPECÍFICO
router.get('/:id', flatController.getSingleFlat);

router.use(isAuthenticated);

// CRIAR FLAT NOVO
router.post(
  '/', 
  requirePermission(PERMISSIONS.FLAT_CREATE), 
  flatController.create
);

// APAGAR FLAT
router.delete(
  '/:id',
  requirePermission([PERMISSIONS.FLAT_DELETE_OWN, PERMISSIONS.FLAT_DELETE_ALL]),
  flatController.delete
);

// ATIVAR/DESACTIVAR FAVORITOS
router.post('/:flatId/favorite', favoriteController.add);
router.delete('/:flatId/favorite', favoriteController.remove);

// UPLOAD IMAGENS 
router.post(
  '/:id/images', 
  requirePermission([PERMISSIONS.FLAT_UPDATE_OWN, PERMISSIONS.FLAT_UPDATE_ALL]), 
  uploadMiddleware.single('image'), 
  flatController.addImage
);

// ALTERAR FLAT
router.patch(
  '/:id',
  requirePermission([PERMISSIONS.FLAT_UPDATE_OWN, PERMISSIONS.FLAT_UPDATE_ALL]),
  flatController.update
);


export default router;