import { Router } from 'express';
import {
    addSubject,
    batchUpdateSubjects,
    createSemester,
    deleteSemester,
    deleteSubject,
    getSemesters,
    updateSemester,
} from '../controllers/cgpaController';
import { authorize, protect } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
    batchSubjectsSchema,
    createSemesterSchema,
    subjectInputSchema,
    updateSemesterSchema,
} from '../validators/cgpaValidator';

const router = Router();

router.use(protect, authorize('STUDENT'));

router.get('/semesters', getSemesters);
router.post('/semesters', validate(createSemesterSchema), createSemester);
router.patch('/semesters/:semesterId', validate(updateSemesterSchema), updateSemester);
router.delete('/semesters/:semesterId', deleteSemester);

router.post(
    '/semesters/:semesterId/subjects',
    validate(subjectInputSchema),
    addSubject
);
router.put(
    '/semesters/:semesterId/subjects',
    validate(batchSubjectsSchema),
    batchUpdateSubjects
);
router.delete('/semesters/:semesterId/subjects/:subjectId', deleteSubject);

export default router;
