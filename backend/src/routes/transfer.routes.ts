import { Router } from 'express';
import { transferController } from '../controllers/transfer.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { upload } from '../config/multer';

const router = Router();

router.use(authMiddleware);

router.get('/', transferController.getTransfers);
router.get('/:id', transferController.getTransfer);
router.post('/', transferController.createTransfer);
router.put('/:id/steps/:stepId', transferController.updateStepStatus);
router.post('/:id/steps/:stepId/evidence', upload.single('file'), transferController.uploadEvidence);
router.delete('/:id/steps/:stepId/evidence/:evidenceId', transferController.deleteEvidence);

export { router as transferRoutes };
