const express = require('express')
const {
    createTask,
    getAllTask,
    getTaskByID,
    updateStatus,
    updateTask,
    deleteTask,
    getPendingTasks,
    getInprogressTasks,
    getCompletedTasks,
    getTasksBySelectedMonths,
    getTotalTasks,
    searchTasks,
    getLatestFiveTasks
} = require('../controllers/TaskController')
const {auth,admin} = require('../middleware/auth')

const router = express.Router()

router.post('/create',auth,admin,createTask)
router.get('/getAll',auth,getAllTask)
router.get('/getTask/:ID',auth,getTaskByID)
router.patch('/updateStatus/:ID',auth,updateStatus)
router.put('/updateTask/:ID',auth,admin,updateTask)
router.delete('/delete/:ID',auth,admin,deleteTask)
router.get('/pending',auth, getPendingTasks);
router.get('/in-progress', auth,getInprogressTasks);
router.get('/completed', auth,getCompletedTasks);
router.get('/getTotalTasks', auth,getTotalTasks);
router.get('/getTasksBySelectedMonths',auth,getTasksBySelectedMonths)
router.get('/search', searchTasks);
router.get("/latestFive", getLatestFiveTasks);

module.exports = router;


