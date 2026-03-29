import { Router } from 'express';
import { userController } from '../config/container';
import { isAuthenticated } from '../config/container'
import { requirePermission } from '../middlewares/role.middleware';
import { PERMISSIONS } from '../config/permissions';

const router = Router();

router.use(isAuthenticated);

// LISTAR TODOS (ADMIN)
router.get(
  '/', 
  requirePermission(PERMISSIONS.USER_READ_ALL), 
  userController.index
);

// PERFIL PRÓPRIO
router.get(
  '/me', 
  requirePermission(PERMISSIONS.USER_READ_OWN),
  userController.show
);

// PERFIL DE OUTRO (ADMIN)
router.get(
  '/:id', 
  requirePermission(PERMISSIONS.USER_READ_ALL),
  userController.show
); 

// ALTERAR PERFIL PRÓPRIO
router.patch(
  '/me',
  requirePermission(PERMISSIONS.USER_UPDATE_OWN), 
  userController.update
); 

// ALTERAR PASSWORD
router.patch(
  '/me/password',
  requirePermission(PERMISSIONS.USER_UPDATE_OWN), 
  userController.changePassword
);

// ALTERAR PERFIL DE OUTRO (ADMIN)
router.patch(
  '/:id', 
  requirePermission(PERMISSIONS.USER_UPDATE_ALL), 
  userController.update
);

// APAGAR CONTA (APENAS ADMIN)
router.delete(
  '/:id', 
  requirePermission(PERMISSIONS.USER_BAN), 
  userController.delete
);

export default router;