import { Router } from 'express';
import {
    createDraftProposal,
    deleteProposal,
    duplicateProposal,
    getProposalById,
    getProposals,
    resubmitProposal,
    submitProposal,
    updateProposal,
    withdrawProposal,
} from '../controllers/proposalController';
import { authorize, protect } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { saveDraftSchema, updateDraftSchema } from '../validators/proposalValidator';

const router = Router();

router.use(protect);

router.get('/', getProposals);
router.get('/:id', getProposalById);

router.post('/draft', authorize('STUDENT'), validate(saveDraftSchema), createDraftProposal);
router.patch('/:id', authorize('STUDENT'), validate(updateDraftSchema), updateProposal);
router.post('/:id/submit', authorize('STUDENT'), submitProposal);
router.post('/:id/duplicate', authorize('STUDENT'), duplicateProposal);
router.patch('/:id/withdraw', authorize('STUDENT'), withdrawProposal);
router.patch('/:id/resubmit', authorize('STUDENT'), resubmitProposal);
router.delete('/:id', authorize('STUDENT'), deleteProposal);

export default router;
