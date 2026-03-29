import { Router } from 'express';
import { messageController } from '../config/container';
import { isAuthenticated } from '../config/container'
import { requirePermission } from '../middlewares/role.middleware';
import { PERMISSIONS } from '../config/permissions';

const router = Router();

router.use(isAuthenticated);

// INBOX
router.get('/threads', messageController.indexThreads);

// ADMIN INBOX
router.get(
    '/threads/admin', 
    requirePermission(PERMISSIONS.MESSAGE_READ_ALL),
    messageController.indexAllThreads
);

// VER MENSAGENS DE UMA THREAD
router.get('/:threadId/messages', messageController.indexMessages);

// INICIAR THREAD (TENANT -> OWNER)
router.post('/:flatId/init', messageController.initiateThread);

// RESPONDER (OWNER/TENANT -> THREAD)
router.post('/:threadId/reply', messageController.reply);

export default router;