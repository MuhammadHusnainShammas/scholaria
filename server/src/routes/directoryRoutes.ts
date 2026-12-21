import { Router } from 'express';
import {
    getDepartments,
    getSpecializations,
    getStudents,
    getTeacherById,
    getTeachers,
    updateMyPreferences,
} from '../controllers/directoryController';
import { protect } from '../middleware/auth';

const router = Router();

router.get('/teachers', protect, getTeachers);
router.get('/teachers/:teacherId', protect, getTeacherById);
router.get('/departments', protect, getDepartments);
router.get('/specializations', protect, getSpecializations);
router.get('/students', protect, getStudents);
router.patch('/users/me/preferences', protect, updateMyPreferences);

export default router;
